/**
 * True sunrise / sunset / solar noon for a place and a local calendar date.
 *
 * NOAA / Wikipedia "sunrise equation" (complete form), standard altitude
 * -0.833° (refraction + solar disc). Accuracy is about one minute at the
 * latitudes the site serves. Deliberately independent of the prayer engine:
 * Maghrib carries per-country precautionary minutes, sunset does not.
 *
 * Pure and deterministic: (lat, lon, timezone, isoDate) → same output.
 */
import { effectiveTimeZone } from './tz-overrides.js';
import { formatArabicHoursMinutes, formatArabicCount } from './arabic-count.js';

const DEG = Math.PI / 180;
const J2000 = 2451545.0;
const UNIX_EPOCH_JD = 2440587.5;
const DAY_MS = 86_400_000;

function jdToMs(jd) {
  return (jd - UNIX_EPOCH_JD) * DAY_MS;
}

/** Days since J2000 at 12:00 UTC of the given ISO date (an integer). */
function dayNumber(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d, 12) / DAY_MS + UNIX_EPOCH_JD - J2000);
}

/**
 * @returns {{ sunriseMs: number|null, sunsetMs: number|null, noonMs: number,
 *   dayLengthMinutes: number, polar: null|'day'|'night' }}
 */
export function computeSunTimes(lat, lon, isoDate) {
  const n = dayNumber(isoDate);
  const jStar = n - lon / 360;
  const M = ((357.5291 + 0.98560028 * jStar) % 360 + 360) % 360;
  const C = 1.9148 * Math.sin(M * DEG) + 0.02 * Math.sin(2 * M * DEG) + 0.0003 * Math.sin(3 * M * DEG);
  const lambda = (M + C + 180 + 102.9372) % 360;
  const jTransit = J2000 + jStar + 0.0053 * Math.sin(M * DEG) - 0.0069 * Math.sin(2 * lambda * DEG);
  const sinDec = Math.sin(lambda * DEG) * Math.sin(23.4397 * DEG);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosOmega = (Math.sin(-0.833 * DEG) - Math.sin(lat * DEG) * sinDec) / (Math.cos(lat * DEG) * cosDec);
  const noonMs = jdToMs(jTransit);

  if (cosOmega < -1) return { sunriseMs: null, sunsetMs: null, noonMs, dayLengthMinutes: 1440, polar: 'day' };
  if (cosOmega > 1) return { sunriseMs: null, sunsetMs: null, noonMs, dayLengthMinutes: 0, polar: 'night' };

  const omega = Math.acos(cosOmega) / DEG;
  const sunriseMs = jdToMs(jTransit - omega / 360);
  const sunsetMs = jdToMs(jTransit + omega / 360);
  return {
    sunriseMs,
    sunsetMs,
    noonMs,
    dayLengthMinutes: (sunsetMs - sunriseMs) / 60_000,
    polar: null,
  };
}

function formatClock(ms, timezone) {
  if (ms == null || !Number.isFinite(ms)) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: effectiveTimeZone(timezone),
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(ms));
}

function shiftIso(isoDate, days) {
  const t = Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

const WEEKDAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/** Local calendar date (YYYY-MM-DD) in `timezone` at `nowIso`. */
export function localIsoDate(timezone, nowIso) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: effectiveTimeZone(timezone),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(nowIso));
    const get = (type) => parts.find((p) => p.type === type)?.value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  } catch {
    return String(nowIso).slice(0, 10);
  }
}

/** One labelled day: what the tables and fact grids render. */
export function getSunDay({ lat, lon, timezone, isoDate }) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || typeof timezone !== 'string') return null;
  const sun = computeSunTimes(lat, lon, isoDate);
  const [y, m, d] = isoDate.split('-').map(Number);
  return {
    isoDate,
    weekdayAr: WEEKDAYS_AR[new Date(Date.UTC(y, m - 1, d)).getUTCDay()],
    dateAr: `${d} ${MONTHS_AR[m - 1]}`,
    sunriseLabel: formatClock(sun.sunriseMs, timezone),
    sunsetLabel: formatClock(sun.sunsetMs, timezone),
    noonLabel: formatClock(sun.noonMs, timezone),
    dayLengthMinutes: sun.dayLengthMinutes,
    // Compact h:mm for table cells on phones ("10:09").
    dayLengthClock: sun.polar
      ? (sun.polar === 'day' ? '24:00' : '0:00')
      : `${Math.floor(Math.round(sun.dayLengthMinutes) / 60)}:${String(Math.round(sun.dayLengthMinutes) % 60).padStart(2, '0')}`,
    dayLengthLabel: sun.polar === 'day'
      ? 'نهار متواصل'
      : sun.polar === 'night'
        ? 'ليل متواصل'
        : formatArabicHoursMinutes(sun.dayLengthMinutes),
    polar: sun.polar,
  };
}

/**
 * Today + the next `days - 1` local days, plus the year's extremes and the
 * change against yesterday. Everything a city "sun" section needs.
 */
export function getSunOutlook({ lat, lon, timezone, nowIso, days = 7 }) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || typeof timezone !== 'string') return null;
  const todayIso = localIsoDate(timezone, nowIso);
  const rows = [];
  for (let i = 0; i < days; i += 1) {
    const row = getSunDay({ lat, lon, timezone, isoDate: shiftIso(todayIso, i) });
    if (row) rows.push(row);
  }
  if (!rows.length) return null;

  const yesterday = computeSunTimes(lat, lon, shiftIso(todayIso, -1));
  const deltaMinutes = Math.round(rows[0].dayLengthMinutes - yesterday.dayLengthMinutes);

  const year = todayIso.slice(0, 4);
  const june = getSunDay({ lat, lon, timezone, isoDate: `${year}-06-21` });
  const december = getSunDay({ lat, lon, timezone, isoDate: `${year}-12-21` });
  const [longest, shortest] = june.dayLengthMinutes >= december.dayLengthMinutes
    ? [june, december]
    : [december, june];

  // After the preposition the dual takes its genitive form: "بدقيقتين".
  const byMinutes = (n) => (n === 1 ? 'بدقيقة واحدة' : n === 2 ? 'بدقيقتين' : `بـ${formatArabicCount(n, 'minute')}`);
  let trendAr = 'طول النهار اليوم مثل أمس تقريباً.';
  if (deltaMinutes > 0) trendAr = `النهار اليوم أطول من أمس ${byMinutes(deltaMinutes)}.`;
  if (deltaMinutes < 0) trendAr = `النهار اليوم أقصر من أمس ${byMinutes(-deltaMinutes)}.`;

  return {
    today: rows[0],
    rows,
    deltaMinutes,
    trendAr,
    longest: { dateAr: longest.dateAr, dayLengthLabel: longest.dayLengthLabel },
    shortest: { dateAr: shortest.dateAr, dayLengthLabel: shortest.dayLengthLabel },
  };
}
