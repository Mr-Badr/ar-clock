/**
 * UTC-offset facts that stay true across seasons.
 *
 * Why this exists: time-now pages used to compute the offset at a fixed summer
 * date (2025-06-01), so every DST city stated its summer offset all year
 * (Cairo read "GMT+3" in December). Static output (metadata, prerendered shell)
 * must not depend on "now", so it uses getStaticOffsetSummary(), which describes
 * every offset the zone uses in a reference year. Sections that already receive
 * the cached `nowIso` use getOffsetStatus() for the real current offset and the
 * next clock change.
 *
 * Sampling is daily at 12:00 UTC, which lands after every real-world transition
 * hour (they all happen between 00:00 and 03:00 local), so the reported change
 * date is the local calendar day the new offset starts.
 */
import { effectiveTimeZone } from '@/lib/tz-overrides';

const DAY_MS = 86_400_000;
// Fixed reference year for static labels: deterministic, no `new Date()`.
const STATIC_REFERENCE_YEAR = 2026;
// Morocco (Africa/Casablanca) has been on permanent GMT+0 since 20 Sep 2026,
// so it no longer has a Ramadan clock change; stale runtimes are corrected by
// effectiveTimeZone() in tz-overrides.js.

const formatterCache = new Map();
function offsetFormatter(timezone) {
  let fmt = formatterCache.get(timezone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en', { timeZone: effectiveTimeZone(timezone), timeZoneName: 'shortOffset' });
    formatterCache.set(timezone, fmt);
  }
  return fmt;
}

/** "GMT+2" / "GMT+5:30" / "GMT" → minutes east of UTC. */
export function parseOffsetMinutes(label) {
  if (!label || label === 'GMT' || label === 'UTC') return 0;
  const m = /^(?:GMT|UTC)([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(label);
  if (!m) return null;
  const minutes = Number(m[2]) * 60 + Number(m[3] || 0);
  return m[1] === '-' ? -minutes : minutes;
}

/** minutes → "GMT+2" / "GMT+5:30" / "GMT+0". */
export function formatOffsetLabel(minutes) {
  if (!Number.isFinite(minutes)) return '';
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const mm = abs % 60;
  return `GMT${sign}${h}${mm ? `:${String(mm).padStart(2, '0')}` : ''}`;
}

function offsetAt(timezone, date) {
  try {
    const label = offsetFormatter(timezone).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value;
    return parseOffsetMinutes(label ?? '');
  } catch {
    return null;
  }
}

/**
 * Deterministic description of a zone's offsets over a reference year.
 * label: "GMT+2" for fixed zones, "GMT+2 شتاءً وGMT+3 صيفاً" for DST zones.
 */
export function getStaticOffsetSummary(timezone, year = STATIC_REFERENCE_YEAR) {
  if (!timezone) return null;
  const start = Date.UTC(year, 0, 1, 12);
  const seen = new Set();
  for (let d = 0; d < 365; d += 1) {
    const off = offsetAt(timezone, new Date(start + d * DAY_MS));
    if (off === null) return null;
    seen.add(off);
  }
  const offsets = [...seen].sort((a, b) => a - b);
  const standard = offsets[0];
  const daylight = offsets[offsets.length - 1];
  const hasChange = offsets.length > 1;
  let label = formatOffsetLabel(standard);
  if (hasChange) {
    label = `${formatOffsetLabel(standard)} شتاءً و${formatOffsetLabel(daylight)} صيفاً`;
  }
  return {
    standard,
    daylight,
    hasChange,
    label,
  };
}

function formatLocalDateAr(timezone, date) {
  try {
    return new Intl.DateTimeFormat('ar-u-nu-latn', {
      timeZone: effectiveTimeZone(timezone), weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

/**
 * Current offset + season + next clock change, relative to `nowIso`.
 * Returns null when the zone or reference date is unusable.
 */
export function getOffsetStatus(timezone, nowIso, { horizonDays = 400 } = {}) {
  const now = new Date(nowIso);
  if (!timezone || Number.isNaN(now.getTime())) return null;
  const current = offsetAt(timezone, now);
  if (current === null) return null;
  const summary = getStaticOffsetSummary(timezone);

  // Walk forward day by day (12:00 UTC) until the offset differs.
  let nextChange = null;
  const firstNoon = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12);
  let prev = current;
  for (let d = 0; d <= horizonDays; d += 1) {
    const at = new Date(firstNoon + d * DAY_MS);
    if (at.getTime() <= now.getTime()) continue;
    const off = offsetAt(timezone, at);
    if (off === null) break;
    if (off !== prev) {
      nextChange = {
        iso: at.toISOString().slice(0, 10),
        dateAr: formatLocalDateAr(timezone, at),
        fromOffset: prev,
        toOffset: off,
        toLabel: formatOffsetLabel(off),
        direction: off > prev ? 'forward' : 'back',
        minutes: Math.abs(off - prev),
      };
      break;
    }
    prev = off;
  }

  const hasChange = Boolean(summary?.hasChange || nextChange);
  let seasonLabel = null;
  if (hasChange) {
    const high = Math.max(summary?.daylight ?? current, nextChange?.toOffset ?? current, current);
    seasonLabel = current >= high ? 'التوقيت الصيفي' : 'التوقيت الشتوي';
  }

  return {
    current,
    currentLabel: formatOffsetLabel(current),
    hasChange,
    seasonLabel,
    nextChange,
    staticLabel: summary?.label || formatOffsetLabel(current),
  };
}

/** One-line Arabic sentence about the next clock change, or null. */
export function describeNextChangeAr(status) {
  const next = status?.nextChange;
  if (!next) return null;
  const amount = next.minutes === 60 ? 'ساعة واحدة' : `${next.minutes} دقيقة`;
  const verb = next.direction === 'forward' ? 'تتقدم' : 'تتأخر';
  return `${verb} الساعة ${amount} يوم ${next.dateAr}، فيصبح التوقيت ${next.toLabel}.`;
}
