/**
 * Where is a personal countdown right now?
 *
 *   'countdown'  — the moment is ahead
 *   'celebrate'  — the moment arrived less than 24h ago (show the message + celebration)
 *   'since'      — a one-off moment passed more than 24h ago (count UP: "مضى على …")
 *
 * Yearly countdowns never reach 'since': after the 24h celebration window they
 * roll to the next occurrence — by the Gregorian date, or by the Hijri date
 * (Umm al-Qura) when the creator entered a Hijri date, so a Hijri birthday or
 * anniversary moves ~11 days earlier each Gregorian year, as it should.
 *
 * All wall-clock math happens in the CREATOR's frame (payload.tzOffset), so
 * the server (UTC) and every viewer agree on the event's local date.
 */

import { convertDate } from '@/lib/date-adapter';

export const CELEBRATION_WINDOW_MS = 24 * 60 * 60 * 1000;
const DAY_MS = 86_400_000;

/** Wall-clock parts of an instant in the creator's frame. */
export function getCreatorLocalParts(instantMs, tzOffset) {
  const shifted = new Date(instantMs - tzOffset * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    minutesOfDay: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

function instantFromCreatorLocal(year, month, day, minutesOfDay, tzOffset) {
  return Date.UTC(year, month - 1, day) + (minutesOfDay + tzOffset) * 60_000;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function hijriPartsOf(instantMs, tzOffset) {
  const { year, month, day } = getCreatorLocalParts(instantMs, tzOffset);
  const hijri = convertDate({ date: `${year}-${pad2(month)}-${pad2(day)}`, toCalendar: 'hijri' });
  return { year: hijri.year, month: hijri.month, day: hijri.day };
}

function hijriOccurrence(hijriYear, hijriMonth, hijriDay, minutesOfDay, tzOffset) {
  // A 30th day does not exist in every Hijri month — fall back to the 29th.
  const candidates = hijriDay === 30 ? [30, 29] : [hijriDay];
  for (const day of candidates) {
    try {
      const greg = convertDate({ date: `${hijriYear}-${pad2(hijriMonth)}-${pad2(day)}`, toCalendar: 'gregorian' });
      return instantFromCreatorLocal(greg.year, greg.month, greg.day, minutesOfDay, tzOffset);
    } catch {
      // try the next candidate
    }
  }
  return NaN;
}

/** Occurrences of a yearly countdown around `nowMs`, oldest first. */
function yearlyOccurrences(payload, nowMs) {
  const { targetMs, tzOffset, hijriYearly } = payload;
  const base = getCreatorLocalParts(targetMs, tzOffset);
  const list = [];

  if (hijriYearly) {
    let baseHijri;
    let nowHijri;
    try {
      baseHijri = hijriPartsOf(targetMs, tzOffset);
      nowHijri = hijriPartsOf(nowMs, tzOffset);
    } catch {
      return [targetMs];
    }
    for (let hy = nowHijri.year - 1; hy <= nowHijri.year + 2; hy += 1) {
      if (hy < baseHijri.year) continue;
      const at = hijriOccurrence(hy, baseHijri.month, baseHijri.day, base.minutesOfDay, tzOffset);
      if (Number.isFinite(at)) list.push(at);
    }
  } else {
    const nowYear = getCreatorLocalParts(nowMs, tzOffset).year;
    for (let y = nowYear - 1; y <= nowYear + 1; y += 1) {
      if (y < base.year) continue;
      list.push(instantFromCreatorLocal(y, base.month, base.day, base.minutesOfDay, tzOffset));
    }
  }

  if (!list.length || list[0] > targetMs) list.unshift(targetMs);
  return Array.from(new Set(list.filter((at) => at >= targetMs))).sort((a, b) => a - b);
}

/**
 * @returns {{ phase: 'countdown'|'celebrate'|'since', targetMs: number,
 *            occurrenceIndex: number }}
 *   targetMs = the instant the UI should count toward (countdown) or from
 *   (celebrate / since). occurrenceIndex = 0 for the first time, 1 for the
 *   first yearly repeat… (used for "the 3rd anniversary" style labels).
 */
export function resolveCountdownState(payload, nowMs) {
  if (!payload.yearly) {
    if (nowMs < payload.targetMs) return { phase: 'countdown', targetMs: payload.targetMs, occurrenceIndex: 0 };
    if (nowMs - payload.targetMs < CELEBRATION_WINDOW_MS) {
      return { phase: 'celebrate', targetMs: payload.targetMs, occurrenceIndex: 0 };
    }
    return { phase: 'since', targetMs: payload.targetMs, occurrenceIndex: 0 };
  }

  const occurrences = yearlyOccurrences(payload, nowMs);
  for (let i = 0; i < occurrences.length; i += 1) {
    const at = occurrences[i];
    if (nowMs < at) return { phase: 'countdown', targetMs: at, occurrenceIndex: countYearsBetween(payload, at) };
    if (nowMs - at < CELEBRATION_WINDOW_MS) {
      return { phase: 'celebrate', targetMs: at, occurrenceIndex: countYearsBetween(payload, at) };
    }
  }
  // Fallback — should not happen (list always spans next year), but never show nonsense.
  const last = occurrences[occurrences.length - 1] ?? payload.targetMs;
  return { phase: 'countdown', targetMs: last + 365 * DAY_MS, occurrenceIndex: 0 };
}

function countYearsBetween(payload, occurrenceMs) {
  const span = occurrenceMs - payload.targetMs;
  if (span <= 0) return 0;
  const yearMs = payload.hijriYearly ? 354.367 * DAY_MS : 365.2425 * DAY_MS;
  return Math.round(span / yearMs);
}

/** {days, hours, minutes, seconds, total} between two instants (absolute). */
export function splitDuration(ms) {
  const total = Math.max(0, Math.abs(ms));
  return {
    total,
    days: Math.floor(total / DAY_MS),
    hours: Math.floor((total % DAY_MS) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1_000),
  };
}

/**
 * Share of the wait already behind you, 0–100, measured from when the
 * countdown was created (or null when unknown / not meaningful).
 */
export function getWaitProgress(createdMs, targetMs, nowMs) {
  if (!createdMs || createdMs >= targetMs) return null;
  const pct = ((nowMs - createdMs) / (targetMs - createdMs)) * 100;
  if (!Number.isFinite(pct)) return null;
  return Math.max(0, Math.min(100, pct));
}

/** Gregorian + Hijri labels for an instant, in the creator's frame. */
export function formatCountdownDates(instantMs, tzOffset) {
  const shifted = new Date(instantMs - tzOffset * 60_000);
  const gregorian = new Intl.DateTimeFormat('ar', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    numberingSystem: 'latn', timeZone: 'UTC',
  }).format(shifted);

  const { year, month, day, minutesOfDay } = getCreatorLocalParts(instantMs, tzOffset);
  let hijri = '';
  try {
    // formatted.ar already ends in " هـ" (the old page appended a second one).
    hijri = convertDate({ date: `${year}-${pad2(month)}-${pad2(day)}`, toCalendar: 'hijri' }).formatted.ar;
  } catch {
    hijri = '';
  }

  const time = minutesOfDay === 0
    ? ''
    : new Intl.DateTimeFormat('ar', {
      hour: 'numeric', minute: '2-digit', hour12: true, numberingSystem: 'latn', timeZone: 'UTC',
    }).format(shifted);

  return { gregorian, hijri, time, isoDate: `${year}-${pad2(month)}-${pad2(day)}` };
}
