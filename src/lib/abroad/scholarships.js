// Pure status logic for the scholarship calendar. No React and no "now" of its own: callers pass
// nowMs (the browser clock), so server HTML never claims a programme is open or closed.

import { zonedDateTimeToUtcMs } from '../../components/kit/next-date.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// An unconfirmed next cycle reads as "expected soon" this many days before its expected start.
export const EXPECTED_LEAD_DAYS = 60;

export const SCHOLARSHIP_STATES = Object.freeze({
  open: { label: 'مفتوحة الآن', tone: 'green' },
  soon: { label: 'تفتح قريباً', tone: 'blue' },
  expected: { label: 'متوقعة قريباً', tone: 'amber' },
  closed: { label: 'مغلقة الآن', tone: 'neutral' },
});

function windowBounds(window) {
  if (!window) return null;
  const zone = window.timeZone || 'UTC';
  const opensMs = zonedDateTimeToUtcMs(window.opens, window.opensTime || '00:00', zone);
  const closesMs = zonedDateTimeToUtcMs(window.closes, window.closesTime || '23:59', zone);
  if (!Number.isFinite(opensMs) || !Number.isFinite(closesMs)) return null;
  return { opensMs, closesMs };
}

function expectedStartMs(next) {
  if (!next) return Number.NaN;
  const iso = next.opens || (typeof next.month === 'string' ? `${next.month}-01` : '');
  return zonedDateTimeToUtcMs(iso, '00:00', 'UTC');
}

/**
 * getScholarshipStatus(program, nowMs) → { state, closesMs?, opensMs?, daysLeft? } | null
 *   open      now is inside the confirmed `current` window (daysLeft = whole days to the deadline)
 *   soon      the confirmed window has not opened yet
 *   expected  no confirmed window ahead, and the expected next cycle starts within EXPECTED_LEAD_DAYS
 *   closed    everything else
 */
export function getScholarshipStatus(program, nowMs) {
  if (!program || !Number.isFinite(nowMs)) return null;
  const current = windowBounds(program.current);
  if (current) {
    if (nowMs < current.opensMs) return { state: 'soon', opensMs: current.opensMs, closesMs: current.closesMs };
    if (nowMs < current.closesMs) {
      return {
        state: 'open',
        closesMs: current.closesMs,
        daysLeft: Math.max(0, Math.floor((current.closesMs - nowMs) / DAY_MS)),
      };
    }
  }
  const start = expectedStartMs(program.next);
  if (Number.isFinite(start) && nowMs >= start - EXPECTED_LEAD_DAYS * DAY_MS) return { state: 'expected' };
  return { state: 'closed' };
}

/** "باقي 24 يوماً" style line for an open window. */
export function daysLeftText(daysLeft) {
  if (!Number.isFinite(daysLeft)) return '';
  if (daysLeft === 0) return 'آخر يوم';
  if (daysLeft === 1) return 'باقي يوم واحد';
  if (daysLeft === 2) return 'باقي يومان';
  if (daysLeft <= 10) return `باقي ${daysLeft} أيام`;
  return `باقي ${daysLeft} يوماً`;
}
