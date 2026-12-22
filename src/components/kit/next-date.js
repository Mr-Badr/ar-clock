// Pure date logic for NextDateCard. No React, no "now" of its own: callers pass nowMs, so the
// server never computes "upcoming" (no hydration mismatch) and tests are deterministic.

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const HH_MM = /^(\d{1,2}):(\d{2})$/;
const DAY_MS = 86400000;

export function parseIsoDate(iso) {
  const match = ISO_DATE.exec(String(iso || ''));
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return { year: y, month: m, day: d };
}

/** Offset (ms) of timeZone at instant utcMs: wall-clock(timeZone) − UTC. */
export function getTimeZoneOffsetMs(timeZone, utcMs) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/**
 * Epoch ms of a wall-clock date/time in timeZone (default UTC). Two-pass offset resolution
 * handles DST transitions correctly for real-world times.
 */
export function zonedDateTimeToUtcMs(iso, time = '00:00', timeZone = 'UTC') {
  const date = parseIsoDate(iso);
  if (!date) return Number.NaN;
  const t = HH_MM.exec(String(time || '00:00'));
  const hours = t ? Number(t[1]) : 0;
  const minutes = t ? Number(t[2]) : 0;
  const naive = Date.UTC(date.year, date.month - 1, date.day, hours, minutes);
  const first = naive - getTimeZoneOffsetMs(timeZone, naive);
  return naive - getTimeZoneOffsetMs(timeZone, first);
}

/** Calendar date (YYYY-MM-DD) of instant utcMs as seen in timeZone. */
export function isoDateInZone(utcMs, timeZone = 'UTC') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function dayNumber(iso) {
  const d = parseIsoDate(iso);
  return d ? Date.UTC(d.year, d.month - 1, d.day) / DAY_MS : Number.NaN;
}

/**
 * getNextDate(dates, nowMs) → the next date whose calendar day (in its own timeZone) has not
 * ended yet, or null when every date is past/invalid.
 *
 * dates: [{ label, iso: 'YYYY-MM-DD', time?: 'HH:MM', timeZone?: 'Europe/Rome' }]
 * returns { index, entry, startMs, daysLeft, isToday, hasTime, timeZone }
 *   daysLeft = whole calendar days between today and the date, both in the date's timeZone.
 */
export function getNextDate(dates, nowMs) {
  const list = Array.isArray(dates) ? dates : [];
  let best = null;

  list.forEach((entry, index) => {
    const timeZone = entry?.timeZone || 'UTC';
    if (!parseIsoDate(entry?.iso)) return;
    const startMs = zonedDateTimeToUtcMs(entry.iso, entry.time || '00:00', timeZone);
    const todayIso = isoDateInZone(nowMs, timeZone);
    const daysLeft = dayNumber(entry.iso) - dayNumber(todayIso);
    if (!Number.isFinite(startMs) || daysLeft < 0) return;
    if (!best || startMs < best.startMs) {
      best = {
        index,
        entry,
        startMs,
        daysLeft,
        isToday: daysLeft === 0,
        hasTime: Boolean(entry.time && HH_MM.test(entry.time)),
        timeZone,
      };
    }
  });

  return best;
}

const ARABIC_LOCALE = 'ar-u-ca-gregory-nu-latn';

/** Long Arabic date for an ISO day (timezone-free: formatted in UTC so it never shifts). */
export function formatIsoDateAr(iso, { weekday = true } = {}) {
  const d = parseIsoDate(iso);
  if (!d) return '';
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone: 'UTC',
    ...(weekday ? { weekday: 'long' } : {}),
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(d.year, d.month - 1, d.day)));
}

/** Instant formatted in a zone: "الثلاثاء 3 مارس، 09:00". */
export function formatInstantInZone(utcMs, timeZone) {
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(utcMs));
}

/** "اليوم" / "غداً" / "بعد يومين" / "بعد 5 أيام" / "بعد 12 يوماً". */
export function daysLeftLabel(daysLeft) {
  if (daysLeft === 0) return 'اليوم';
  if (daysLeft === 1) return 'غداً';
  if (daysLeft === 2) return 'بعد يومين';
  if (daysLeft >= 3 && daysLeft <= 10) return `بعد ${daysLeft} أيام`;
  return `بعد ${daysLeft} يوماً`;
}

/** Split a positive duration into whole days/hours/minutes/seconds; null when ≤ 0. */
export function splitCountdown(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
