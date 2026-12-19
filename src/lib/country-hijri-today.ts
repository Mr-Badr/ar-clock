/**
 * lib/country-hijri-today.ts
 *
 * Today's Hijri date as each country reads it: Umm al-Qura for the Gulf, the
 * astronomical calendar elsewhere, and any officially announced month start that
 * differs from Umm al-Qura (src/lib/hijri-country-offsets.js) on top.
 *
 * Pure functions of (countryCode, date): no 'use cache', safe for any page.
 */
import { convertDate, type ConversionMethod, type ConvertDateResult } from '@/lib/date-adapter';
import { getHijriCountryOffset, shiftIsoDate } from '@/lib/hijri-country-offsets';
import { effectiveTimeZone } from '@/lib/tz-overrides';

export const GLOBAL_HIJRI_METHOD: ConversionMethod = 'astronomical';

export const COUNTRY_HIJRI_METHOD_OVERRIDES: Partial<Record<string, ConversionMethod>> = {
  SA: 'umalqura',
  AE: 'umalqura',
  KW: 'umalqura',
  QA: 'umalqura',
  BH: 'umalqura',
  OM: 'umalqura',
};

export interface CountryHijriResult {
  hijri: ConvertDateResult;
  method: ConversionMethod;
  /** Days the official month start differs from Umm al-Qura (0 = none announced). */
  announcedOffsetDays: number;
}

/** Hijri date for a country on a local ISO date (YYYY-MM-DD). Throws on invalid dates. */
export function resolveCountryHijriDate(countryCode: string, localDateIso: string): CountryHijriResult {
  const code = String(countryCode || '').toUpperCase();
  const method = COUNTRY_HIJRI_METHOD_OVERRIDES[code] ?? GLOBAL_HIJRI_METHOD;

  let announcedOffsetDays = 0;
  let uq: ConvertDateResult | null = null;
  try {
    uq = convertDate({ date: localDateIso, toCalendar: 'hijri', method: 'umalqura' });
    announcedOffsetDays = getHijriCountryOffset(code, uq.year, uq.month);
  } catch {
    announcedOffsetDays = 0;
  }

  if (announcedOffsetDays && uq) {
    // A month that started N days later locally = the Umm al-Qura date N days earlier.
    const shifted = convertDate({
      date: shiftIsoDate(localDateIso, -announcedOffsetDays),
      toCalendar: 'hijri',
      method: 'umalqura',
    });
    // The shifted lookup carries the earlier day's weekday: keep today's.
    return { hijri: { ...shifted, dayNameAr: uq.dayNameAr, dayNameEn: uq.dayNameEn }, method: 'umalqura', announcedOffsetDays };
  }

  return { hijri: convertDate({ date: localDateIso, toCalendar: 'hijri', method }), method, announcedOffsetDays: 0 };
}

/**
 * Reference clock for the general "today" pages (/date/today, /hijri, /gregorian):
 * Mecca time. Most of the audience is UTC+2..+4; the UTC day was wrong for Gulf
 * visitors every night from 21:00 UTC. Visitors elsewhere get the client notice.
 */
export const DATE_REFERENCE_TZ = 'Asia/Riyadh';
export const DATE_REFERENCE_LABEL_AR = 'بتوقيت مكة المكرمة';

/** Noon UTC of the current Mecca calendar day, so UTC getters return that day. */
export function referenceDayDate(nowIso: string): Date {
  return new Date(`${localDateIn(DATE_REFERENCE_TZ, nowIso)}T12:00:00Z`);
}

/** Local calendar date (YYYY-MM-DD) in `timezone` at `nowIso`. */
export function localDateIn(timezone: string, nowIso: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: effectiveTimeZone(timezone),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(nowIso));
    const get = (t: string) => parts.find((p) => p.type === t)?.value;
    const y = get('year');
    const m = get('month');
    const d = get('day');
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    /* fall through */
  }
  return nowIso.slice(0, 10);
}

/** Arab countries shown in the "today in each country" table, Gulf first. */
export const ARAB_DATE_COUNTRIES = [
  { code: 'SA', slug: 'saudi-arabia', nameAr: 'السعودية', tz: 'Asia/Riyadh' },
  { code: 'AE', slug: 'united-arab-emirates', nameAr: 'الإمارات', tz: 'Asia/Dubai' },
  { code: 'KW', slug: 'kuwait', nameAr: 'الكويت', tz: 'Asia/Kuwait' },
  { code: 'QA', slug: 'qatar', nameAr: 'قطر', tz: 'Asia/Qatar' },
  { code: 'BH', slug: 'bahrain', nameAr: 'البحرين', tz: 'Asia/Bahrain' },
  { code: 'OM', slug: 'oman', nameAr: 'عُمان', tz: 'Asia/Muscat' },
  { code: 'EG', slug: 'egypt', nameAr: 'مصر', tz: 'Africa/Cairo' },
  { code: 'MA', slug: 'morocco', nameAr: 'المغرب', tz: 'Africa/Casablanca' },
  { code: 'DZ', slug: 'algeria', nameAr: 'الجزائر', tz: 'Africa/Algiers' },
  { code: 'TN', slug: 'tunisia', nameAr: 'تونس', tz: 'Africa/Tunis' },
  { code: 'LY', slug: 'libya', nameAr: 'ليبيا', tz: 'Africa/Tripoli' },
  { code: 'IQ', slug: 'iraq', nameAr: 'العراق', tz: 'Asia/Baghdad' },
  { code: 'SY', slug: 'syria', nameAr: 'سوريا', tz: 'Asia/Damascus' },
  { code: 'JO', slug: 'jordan', nameAr: 'الأردن', tz: 'Asia/Amman' },
  { code: 'LB', slug: 'lebanon', nameAr: 'لبنان', tz: 'Asia/Beirut' },
  { code: 'PS', slug: 'palestinian-territory', nameAr: 'فلسطين', tz: 'Asia/Hebron' },
  { code: 'YE', slug: 'yemen', nameAr: 'اليمن', tz: 'Asia/Aden' },
  { code: 'SD', slug: 'sudan', nameAr: 'السودان', tz: 'Africa/Khartoum' },
  { code: 'MR', slug: 'mauritania', nameAr: 'موريتانيا', tz: 'Africa/Nouakchott' },
] as const;

export interface ArabHijriTodayRow {
  code: string;
  slug: string;
  nameAr: string;
  hijriAr: string;
  hijriDay: number;
  announced: boolean;
}

/** One row per Arab country: today's Hijri date there, at `nowIso`. */
export function buildArabHijriToday(nowIso: string): ArabHijriTodayRow[] {
  const rows: ArabHijriTodayRow[] = [];
  for (const c of ARAB_DATE_COUNTRIES) {
    try {
      const { hijri, announcedOffsetDays } = resolveCountryHijriDate(c.code, localDateIn(c.tz, nowIso));
      rows.push({
        code: c.code,
        slug: c.slug,
        nameAr: c.nameAr,
        hijriAr: hijri.formatted.ar,
        hijriDay: hijri.day,
        announced: announcedOffsetDays !== 0,
      });
    } catch {
      /* skip a country rather than fail the page */
    }
  }
  return rows;
}

/**
 * Same rows for a fixed calendar date (day pages /date/Y/M/D): every country is
 * on that date, so only the calendar method and any announced month start differ.
 */
export function buildArabHijriForDate(isoDate: string): ArabHijriTodayRow[] {
  const rows: ArabHijriTodayRow[] = [];
  for (const c of ARAB_DATE_COUNTRIES) {
    try {
      const { hijri, announcedOffsetDays } = resolveCountryHijriDate(c.code, isoDate);
      rows.push({
        code: c.code,
        slug: c.slug,
        nameAr: c.nameAr,
        hijriAr: hijri.formatted.ar,
        hijriDay: hijri.day,
        announced: announcedOffsetDays !== 0,
      });
    } catch {
      /* skip a country rather than fail the page */
    }
  }
  return rows;
}

const GREGORIAN_MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

/**
 * Reverse view for Hijri day pages: on which Gregorian date each Arab country
 * reads hijri (y/m/d). Searches ±2 days around the Umm al-Qura date
 * (`umalquraIso`). Rows reuse the ArabHijriTodayRow shape so CountryHijriToday
 * can group them: `hijriAr` carries the Gregorian label here.
 */
export function buildArabGregorianForHijri(
  hijriYear: number,
  hijriMonth: number,
  hijriDay: number,
  umalquraIso: string,
): ArabHijriTodayRow[] {
  const rows: ArabHijriTodayRow[] = [];
  for (const c of ARAB_DATE_COUNTRIES) {
    for (const delta of [0, 1, -1, 2, -2]) {
      try {
        const candidate = shiftIsoDate(umalquraIso, delta);
        const { hijri, announcedOffsetDays } = resolveCountryHijriDate(c.code, candidate);
        if (hijri.year !== hijriYear || hijri.month !== hijriMonth || hijri.day !== hijriDay) continue;
        const [gy, gm, gd] = candidate.split('-').map(Number);
        rows.push({
          code: c.code,
          slug: c.slug,
          nameAr: c.nameAr,
          hijriAr: `${hijri.dayNameAr ?? ''} ${gd} ${GREGORIAN_MONTHS_AR[gm - 1]} ${gy}`.trim(),
          hijriDay: gd,
          announced: announcedOffsetDays !== 0,
        });
        break;
      } catch {
        /* try the next candidate */
      }
    }
  }
  return rows;
}
