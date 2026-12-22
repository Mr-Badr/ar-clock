/**
 * lib/holidays/ramadan-fasting-hours.js
 *
 * Fasting length (Fajr → Maghrib) on the first and last day of Ramadan for a
 * fixed set of Arab and diaspora cities, computed with the same engine and
 * per-country method as each city's imsakiya page, so the numbers here always
 * match the page the row links to.
 *
 * Pure for a given Hijri year (no `new Date()`), cheap: 2 calculations per city.
 */
import { calculatePrayerTimes } from '@/lib/prayerEngine';
import { getRamadanDayCount, getRamadanGregorianStart } from '@/lib/imsakiyaEngine';
import { getCityBySlug } from '@/lib/db/queries/cities';

/** [countrySlug, countryCode, citySlug, group] — group drives the two table blocks. */
export const FASTING_HOURS_CITIES = Object.freeze([
  ['saudi-arabia', 'SA', 'makkah', 'arab'],
  ['saudi-arabia', 'SA', 'riyadh', 'arab'],
  ['united-arab-emirates', 'AE', 'dubai', 'arab'],
  ['kuwait', 'KW', 'kuwait-city', 'arab'],
  ['qatar', 'QA', 'doha', 'arab'],
  ['egypt', 'EG', 'cairo', 'arab'],
  ['jordan', 'JO', 'amman', 'arab'],
  ['iraq', 'IQ', 'baghdad', 'arab'],
  ['algeria', 'DZ', 'algiers', 'arab'],
  ['tunisia', 'TN', 'tunis', 'arab'],
  ['morocco', 'MA', 'casablanca', 'arab'],
  ['turkey', 'TR', 'istanbul', 'world'],
  ['germany', 'DE', 'berlin', 'world'],
  ['france', 'FR', 'paris', 'world'],
  ['belgium', 'BE', 'brussels', 'world'],
  ['the-netherlands', 'NL', 'amsterdam', 'world'],
  ['united-kingdom', 'GB', 'london', 'world'],
  ['sweden', 'SE', 'stockholm', 'world'],
  ['united-states', 'US', 'new-york-city', 'world'],
  ['canada', 'CA', 'toronto', 'world'],
]);

function fastingMinutesOn(city, dateUtcNoon) {
  const times = calculatePrayerTimes({
    lat: city.lat,
    lon: city.lon,
    timezone: city.timezone,
    date: dateUtcNoon,
    countryCode: city.country_code,
    cacheKey: `imsakiya::${city.lat}::${city.lon}::${dateUtcNoon.toISOString().slice(0, 10)}`,
  });
  if (!times?.fajr || !times?.maghrib) return null;
  return Math.round((new Date(times.maghrib) - new Date(times.fajr)) / 60000);
}

/** "13:05" style, for compact table cells. */
export function formatHoursClock(minutes) {
  if (!Number.isFinite(minutes)) return '—';
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * @returns {Promise<{ hijriYear: number, dayCount: number, rows: Array<{
 *   key: string, nameAr: string, href: string, group: 'arab'|'world',
 *   firstDayMinutes: number, lastDayMinutes: number }> }|null>}
 */
export async function getRamadanFastingHours(hijriYear) {
  const year = Number(hijriYear);
  if (!Number.isInteger(year)) return null;

  let start;
  let dayCount;
  try {
    start = getRamadanGregorianStart(year);
    dayCount = getRamadanDayCount(year);
  } catch {
    return null;
  }
  const firstDay = new Date(Date.UTC(start.year, start.month - 1, start.day, 12));
  const lastDay = new Date(firstDay.getTime() + (dayCount - 1) * 86_400_000);

  const settled = await Promise.all(FASTING_HOURS_CITIES.map(async ([countrySlug, countryCode, citySlug, group]) => {
    try {
      const city = await getCityBySlug(countryCode, citySlug);
      if (!city || city.is_published === false) return null;
      const firstDayMinutes = fastingMinutesOn(city, firstDay);
      const lastDayMinutes = fastingMinutesOn(city, lastDay);
      if (firstDayMinutes == null || lastDayMinutes == null) return null;
      return {
        key: `${countrySlug}/${citySlug}`,
        nameAr: city.city_name_ar || city.name_ar || citySlug,
        href: `/imsakiya/${countrySlug}/${citySlug}`,
        group,
        firstDayMinutes,
        lastDayMinutes,
      };
    } catch {
      return null;
    }
  }));

  const rows = settled.filter(Boolean);
  return rows.length ? { hijriYear: year, dayCount, rows } : null;
}
