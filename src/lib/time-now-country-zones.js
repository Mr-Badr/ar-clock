/**
 * Time zones inside one country, for countries that have more than one
 * (US, Canada, Australia, Russia, Brazil, Mexico, Indonesia…).
 *
 * "كم الساعة الان في امريكا" has no single answer: Google's own box lists the
 * zones, and so do time.is / timeanddate. We group the country's listed cities
 * by their CURRENT UTC offset (so DST is always right), name each group, and
 * show its biggest cities. Pure function: cities + nowIso in, rows out.
 */
import { getOffsetStatus } from '@/lib/time-now-offset';

// Arabic zone names by IANA zone. Zones not listed fall back to "توقيت <largest city>".
const ZONE_NAME_AR = {
  'America/New_York': 'التوقيت الشرقي',
  'America/Detroit': 'التوقيت الشرقي',
  'America/Toronto': 'التوقيت الشرقي',
  'America/Indiana/Indianapolis': 'التوقيت الشرقي',
  'America/Kentucky/Louisville': 'التوقيت الشرقي',
  'America/Chicago': 'التوقيت المركزي',
  'America/Winnipeg': 'التوقيت المركزي',
  'America/Regina': 'التوقيت المركزي',
  'America/Denver': 'التوقيت الجبلي',
  'America/Phoenix': 'التوقيت الجبلي',
  'America/Edmonton': 'التوقيت الجبلي',
  'America/Los_Angeles': 'توقيت المحيط الهادئ',
  'America/Vancouver': 'توقيت المحيط الهادئ',
  'America/Anchorage': 'توقيت ألاسكا',
  'Pacific/Honolulu': 'توقيت هاواي',
  'America/Halifax': 'توقيت الأطلسي',
  'America/St_Johns': 'توقيت نيوفاوندلاند',
  'Australia/Sydney': 'التوقيت الشرقي الأسترالي',
  'Australia/Melbourne': 'التوقيت الشرقي الأسترالي',
  'Australia/Brisbane': 'التوقيت الشرقي الأسترالي',
  'Australia/Adelaide': 'التوقيت الأوسط الأسترالي',
  'Australia/Darwin': 'التوقيت الأوسط الأسترالي',
  'Australia/Perth': 'التوقيت الغربي الأسترالي',
  'Asia/Jakarta': 'توقيت إندونيسيا الغربي',
  'Asia/Pontianak': 'توقيت إندونيسيا الغربي',
  'Asia/Makassar': 'توقيت إندونيسيا الأوسط',
  'Asia/Jayapura': 'توقيت إندونيسيا الشرقي',
  'Europe/Moscow': 'توقيت موسكو',
};

// Zones with no city in our list but part of the country's answer.
const EXTRA_ZONES = {
  US: [
    { tz: 'America/Anchorage', nameAr: 'أنكوريج', population: 1 },
    { tz: 'Pacific/Honolulu', nameAr: 'هونولولو', population: 1 },
  ],
  CA: [{ tz: 'America/St_Johns', nameAr: 'سانت جونز', population: 1 }],
  AU: [{ tz: 'Australia/Darwin', nameAr: 'داروين', population: 1 }],
};

/**
 * @returns {Array<{offset:number, offsetLabel:string, zoneNameAr:string, tz:string,
 *   cities:Array<{slug:string|null, nameAr:string}>}>} east → west; empty when the
 *   country has a single current offset.
 */
export function buildCountryZoneGroups({ cities, nowIso, countryCode, maxCitiesPerZone = 4 }) {
  const list = Array.isArray(cities) ? cities : [];
  const entries = [
    ...list
      .filter((c) => c && c.timezone && c.city_slug)
      .map((c) => ({ tz: c.timezone, slug: c.city_slug, nameAr: c.name_ar || c.name_en, population: Number(c.population || 0) })),
    ...(EXTRA_ZONES[String(countryCode || '').toUpperCase()] || []).map((z) => ({ ...z, slug: null })),
  ];

  const groups = new Map();
  for (const entry of entries) {
    const status = getOffsetStatus(entry.tz, nowIso, { horizonDays: 0 });
    if (!status) continue;
    if (!groups.has(status.current)) {
      groups.set(status.current, { offset: status.current, offsetLabel: status.currentLabel, members: [] });
    }
    groups.get(status.current).members.push(entry);
  }
  if (groups.size < 2) return [];

  // A zone name already used by another offset group (Brisbane vs Sydney in the
  // Australian summer, Phoenix vs Denver in the US summer) falls back to the city name.
  const usedNames = new Set();
  return [...groups.values()]
    .sort((a, b) => b.offset - a.offset)
    .map((group) => {
      const members = group.members.sort((a, b) => b.population - a.population);
      const lead = members[0];
      const named = members.find((m) => ZONE_NAME_AR[m.tz] && !usedNames.has(ZONE_NAME_AR[m.tz]));
      const zoneNameAr = named ? ZONE_NAME_AR[named.tz] : `توقيت ${lead.nameAr}`;
      usedNames.add(zoneNameAr);
      return {
        offset: group.offset,
        offsetLabel: group.offsetLabel,
        tz: lead.tz,
        zoneNameAr,
        cities: members.slice(0, maxCitiesPerZone).map((m) => ({ slug: m.slug, nameAr: m.nameAr })),
      };
    });
}

/** Arabic count phrase: "منطقتان زمنيتان", "4 مناطق زمنية", "11 منطقة زمنية". */
export function zoneCountAr(count) {
  if (count === 2) return 'منطقتان زمنيتان';
  if (count >= 3 && count <= 10) return `${count} مناطق زمنية`;
  return `${count} منطقة زمنية`;
}
