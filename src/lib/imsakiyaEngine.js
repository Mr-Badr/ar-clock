/**
 * lib/imsakiyaEngine.js
 *
 * Generates a full Ramadan imsakiya (suhoor/iftar table) for a given city.
 * Uses convertDate (hijri↔gregorian) and calculatePrayerTimes (Adhan.js).
 *
 * All times returned as ISO strings. City data must include { lat, lon, timezone, country_code }.
 */
import { effectiveTimeZone } from '@/lib/tz-overrides';

import { convertDate } from '@/lib/date-adapter';
import { calculatePrayerTimes } from '@/lib/prayerEngine';
import { getMethodByCountry } from '@/lib/prayer-methods';

const HIJRI_MONTHS_AR = [
  '', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
  'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان',
  'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/**
 * Find the Hijri year whose Ramadan is upcoming (or current).
 * Today is 2026-06-24 → Hijri ~1447-12-29, so next Ramadan = 1448.
 */
export function getUpcomingRamadanHijriYear(referenceDate = new Date()) {
  const hijri = convertDate({ date: referenceDate, toCalendar: 'hijri' });
  // Past Ramadan (month > 9) → show next year's Ramadan
  // In Ramadan (month 9) or before → show current year
  return hijri.month > 9 ? hijri.year + 1 : hijri.year;
}

/**
 * Get the Gregorian start date for Ramadan of a given Hijri year.
 * Returns { year, month, day } (Gregorian).
 */
export function getRamadanGregorianStart(hijriYear) {
  return convertDate({
    date: `${hijriYear}-09-01`,
    toCalendar: 'gregorian',
  });
}

/**
 * Get the number of days in Ramadan for a given Hijri year (29 or 30).
 * Uses Umalqura calendar — same source as the rest of the app.
 */
export function getRamadanDayCount(hijriYear) {
  // Ramadan is month 9. Check day 30: if it converts cleanly, it's 30 days, else 29.
  try {
    const lastDay = convertDate({ date: `${hijriYear}-09-30`, toCalendar: 'gregorian' });
    return lastDay ? 30 : 29;
  } catch {
    return 29;
  }
}

/**
 * Format an ISO time string into HH:MM Arabic time in the city's timezone.
 */
export function formatTimeAr(isoString, timezone) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleTimeString('ar-SA-u-nu-latn', {
    timeZone: effectiveTimeZone(timezone),
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Format an ISO time string into HH:MM (12h) in the city's timezone.
 */
export function formatTime12h(isoString, timezone) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleTimeString('ar-SA-u-nu-latn', {
    timeZone: effectiveTimeZone(timezone),
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Compute fasting duration in hours and minutes between fajr and maghrib.
 */
export function fastingDuration(fajrIso, maghribIso) {
  if (!fajrIso || !maghribIso) return '—';
  const diff = (new Date(maghribIso) - new Date(fajrIso)) / 1000 / 60;
  const h = Math.floor(diff / 60);
  const m = Math.round(diff % 60);
  return `${h}س ${m > 0 ? m + 'د' : ''}`.trim();
}

/**
 * Generate the full imsakiya for a city.
 *
 * @param {object} city - { lat, lon, timezone, country_code }
 * @param {number} [hijriYear] - Hijri year to use; defaults to upcoming Ramadan year
 * @returns {{ hijriYear, ramadanStart, dayCount, days: Array }}
 */
export function generateImsakiya(city, hijriYear) {
  const resolvedHijriYear = hijriYear ?? getUpcomingRamadanHijriYear();
  const ramadanStart = getRamadanGregorianStart(resolvedHijriYear);
  const dayCount = getRamadanDayCount(resolvedHijriYear);

  // Build a JS Date for day 1 of Ramadan (noon UTC — timezone-safe)
  const startDate = new Date(Date.UTC(ramadanStart.year, ramadanStart.month - 1, ramadanStart.day, 12, 0, 0));

  const days = [];
  for (let i = 0; i < dayCount; i++) {
    const date = new Date(startDate.getTime() + i * 86400000);
    const times = calculatePrayerTimes({
      lat: city.lat,
      lon: city.lon,
      timezone: city.timezone,
      date,
      countryCode: city.country_code,
      cacheKey: `imsakiya::${city.lat}::${city.lon}::${date.toISOString().slice(0, 10)}`,
    });

    const gregDay = new Date(Date.UTC(ramadanStart.year, ramadanStart.month - 1, ramadanStart.day + i, 12, 0, 0));

    days.push({
      ramadanDay: i + 1,        // 1–30
      hijriDay: i + 1,          // same as ramadanDay within Ramadan
      hijriMonth: 9,
      hijriYear: resolvedHijriYear,
      gregYear: gregDay.getUTCFullYear(),
      gregMonth: gregDay.getUTCMonth() + 1,
      gregDay: gregDay.getUTCDate(),
      weekdayAr: DAYS_AR[gregDay.getUTCDay()],
      fajrIso: times?.fajr ?? null,
      maghribIso: times?.maghrib ?? null,
      suhoorAr: times?.fajr ? formatTimeAr(times.fajr, city.timezone) : '—',
      iftarAr: times?.maghrib ? formatTimeAr(times.maghrib, city.timezone) : '—',
      fastingHours: fastingDuration(times?.fajr, times?.maghrib),
      fastingMinutes: times?.fajr && times?.maghrib
        ? Math.round((new Date(times.maghrib) - new Date(times.fajr)) / 60000)
        : null,
    });
  }

  return {
    hijriYear: resolvedHijriYear,
    gregYear: ramadanStart.year,
    ramadanStart,
    dayCount,
    days,
  };
}

// Fajr/Isha angles of the Adhan.js presets we use, for the visible method line.
const PRESET_NOTES_AR = {
  MuslimWorldLeague: 'زاوية الفجر 18° والعشاء 17°',
  Egyptian: 'زاوية الفجر 19.5° والعشاء 17.5°',
  UmmAlQura: 'زاوية الفجر 18.5°، والعشاء بعد المغرب بـ90 دقيقة و120 دقيقة في رمضان',
  Dubai: 'زاوية الفجر 18.2° والعشاء 18.2°',
  Kuwait: 'زاوية الفجر 18° والعشاء 17.5°',
  Qatar: 'زاوية الفجر 18° والعشاء بعد المغرب بـ90 دقيقة',
  Turkey: 'زاوية الفجر 18° والعشاء 17°',
  Karachi: 'زاوية الفجر 18° والعشاء 18°',
  NorthAmerica: 'زاوية الفجر 15° والعشاء 15°',
  MoonsightingCommittee: 'زاوية الفجر 18° والعشاء 18° مع تعديل موسمي',
  Singapore: 'زاوية الفجر 20° والعشاء 18°',
  Tehran: 'زاوية الفجر 17.7° والعشاء 14°',
};

/** Body that defines each Adhan preset, and the countries whose own label already names it. */
const PRESET_OWNER_LABEL_AR = {
  MuslimWorldLeague: { label: 'رابطة العالم الإسلامي', owners: [] },
  Dubai: { label: 'هيئة الإمارات للمواصفات (طريقة دبي)', owners: ['AE'] },
  Egyptian: { label: 'الهيئة المصرية العامة للمساحة', owners: ['EG'] },
  Karachi: { label: 'جامعة العلوم الإسلامية — كراتشي', owners: ['PK'] },
  Turkey: { label: 'رئاسة الشؤون الدينية التركية (Diyanet)', owners: ['TR'] },
  Singapore: { label: 'مجلس علماء سنغافورة (MUIS)', owners: ['SG', 'MY', 'ID'] },
  NorthAmerica: { label: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)', owners: ['US', 'CA'] },
};

/** Method actually used for a country's times: { label, noteAr }. */
export function getImsakiyaMethodInfo(countryCode) {
  const info = getMethodByCountry(countryCode);
  // Non-official MWL defaults carry a country prefix in prayer-methods.js
  // (e.g. 'ألمانيا — رابطة العالم الإسلامي'), which reads like an official German
  // method. Pages name the method plainly instead.
  // Same for countries that borrow another body's preset (Oman → Dubai, Libya → Egyptian…):
  // name the body whose method is actually used, not the country.
  const code = String(countryCode || '').toUpperCase();
  const borrowed = PRESET_OWNER_LABEL_AR[info.name];
  const label = borrowed && !borrowed.owners.includes(code) ? borrowed.label : info.label;
  return {
    label,
    noteAr: info.methodNoteAr || PRESET_NOTES_AR[info.name] || '',
  };
}

const MAKKAH = { lat: 21.4225, lon: 39.8262, timezone: 'Asia/Riyadh' };

/** Fasting minutes in Makkah on the same Gregorian day, for the comparison line. */
export function getMakkahFastingMinutes(day) {
  if (!day) return null;
  const date = new Date(Date.UTC(day.gregYear, day.gregMonth - 1, day.gregDay, 12, 0, 0));
  const t = calculatePrayerTimes({ ...MAKKAH, countryCode: 'SA', date, cacheKey: 'imsakiya::makkah' });
  if (!t?.fajr || !t?.maghrib) return null;
  return Math.round((new Date(t.maghrib) - new Date(t.fajr)) / 60000);
}

/**
 * Duration for object/genitive positions ("تصوم ساعتين", "أطول بساعتين"):
 * 754 → "12 ساعة و34 دقيقة"; 600 → "10 ساعات"; 147 → "ساعتين و27 دقيقة".
 * Every sentence that uses it puts the duration after a verb or preposition.
 */
export function formatMinutesAr(total) {
  if (!Number.isFinite(total)) return '—';
  const abs = Math.abs(total);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const mins = m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? `${m} دقائق` : `${m} دقيقة`;
  if (h === 0) return mins;
  let hours = `${h} ساعة`;
  if (h === 1) hours = 'ساعة';
  else if (h === 2) hours = 'ساعتين';
  else if (h <= 10) hours = `${h} ساعات`;
  return m ? `${hours} و${mins}` : hours;
}

/** "بساعتين و27 دقيقة" / "بـ17 دقيقة": the preposition بـ joined correctly. */
export function withBaAr(phrase) {
  if (!phrase || phrase === '—') return phrase;
  return /^\d/.test(phrase) ? `بـ${phrase}` : `ب${phrase}`;
}

export const GREGORIAN_MONTHS_AR = [
  '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
