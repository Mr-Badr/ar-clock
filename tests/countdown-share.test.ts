import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCountdownSharePath,
  decodeCountdownCode,
  encodeCountdownCode,
} from '@/lib/countdown/share-code';
import {
  formatCountdownDates,
  getWaitProgress,
  resolveCountdownState,
  splitDuration,
} from '@/lib/countdown/occurrence';
import { convertDate } from '@/lib/date-adapter';

const DAY = 86_400_000;
const RIYADH = -180; // Date#getTimezoneOffset() for UTC+3

// Midnight 2027-03-14 in Riyadh = 2027-03-13T21:00Z
const WEDDING_MS = Date.UTC(2027, 2, 13, 21, 0);

function basePayload(overrides: Record<string, unknown> = {}) {
  return {
    title: 'زفاف سارة وأحمد',
    targetMs: WEDDING_MS,
    tzOffset: RIYADH,
    template: 'wedding',
    theme: 'rose',
    message: 'ألف مبروك',
    yearly: false,
    hijriYearly: false,
    createdMs: Date.UTC(2026, 11, 1),
    ...overrides,
  };
}

test('share code round-trips Arabic title, options and stays URL-safe', () => {
  const code = encodeCountdownCode(basePayload({ yearly: true, hijriYearly: true }));
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  const decoded = decodeCountdownCode(code);
  assert.ok(decoded);
  assert.equal(decoded.title, 'زفاف سارة وأحمد');
  assert.equal(decoded.targetMs, WEDDING_MS);
  assert.equal(decoded.tzOffset, RIYADH);
  assert.equal(decoded.template, 'wedding');
  assert.equal(decoded.theme, 'rose');
  assert.equal(decoded.message, 'ألف مبروك');
  assert.equal(decoded.yearly, true);
  assert.equal(decoded.hijriYearly, true);
  assert.equal(decoded.createdMs, Date.UTC(2026, 11, 1));
  assert.equal(buildCountdownSharePath(basePayload()).startsWith('/countdown/c/'), true);
});

test('share code rejects garbage, unknown keys and impossible dates without throwing', () => {
  assert.equal(decodeCountdownCode(''), null);
  assert.equal(decodeCountdownCode('not base64 !!'), null);
  assert.equal(decodeCountdownCode('eyJ0IjoiIn0'), null); // {"t":""}
  assert.equal(decodeCountdownCode(encodeCountdownCode(basePayload({ targetMs: Date.UTC(2300, 0, 1) }))), null);
  assert.equal(decodeCountdownCode('a'.repeat(5000)), null);

  const tampered = decodeCountdownCode(encodeCountdownCode(basePayload({ template: 'nope', theme: 'neon' })));
  assert.ok(tampered);
  assert.equal(tampered.template, '');
  assert.equal(tampered.theme, '');
});

test('dates are shown in the creator frame, not the server UTC frame', () => {
  const dates = formatCountdownDates(WEDDING_MS, RIYADH);
  assert.equal(dates.isoDate, '2027-03-14'); // UTC would say 2027-03-13
  assert.equal(dates.time, ''); // midnight = all-day
  assert.match(dates.gregorian, /14/);
  assert.equal(dates.hijri, '6 شوال 1448 هـ'); // exactly one "هـ"
});

test('one-off countdown: countdown → celebrate (24h) → since (count up)', () => {
  const payload = basePayload();
  assert.equal(resolveCountdownState(payload, WEDDING_MS - DAY).phase, 'countdown');
  assert.equal(resolveCountdownState(payload, WEDDING_MS + 3_600_000).phase, 'celebrate');
  const since = resolveCountdownState(payload, WEDDING_MS + 3 * DAY);
  assert.equal(since.phase, 'since');
  assert.equal(splitDuration(since.targetMs - (WEDDING_MS + 3 * DAY)).days, 3);
});

test('Gregorian yearly countdown rolls to the same local date next year', () => {
  // Birthday 1995-07-20 at midnight Riyadh
  const birth = Date.UTC(1995, 6, 19, 21, 0);
  const payload = basePayload({ targetMs: birth, yearly: true });
  const now = Date.UTC(2026, 11, 20, 9, 0);
  const state = resolveCountdownState(payload, now);
  assert.equal(state.phase, 'countdown');
  assert.equal(formatCountdownDates(state.targetMs, RIYADH).isoDate, '2027-07-20');
  assert.equal(state.occurrenceIndex, 32);

  // On the day itself → celebrate, not next year
  const onTheDay = resolveCountdownState(payload, Date.UTC(2027, 6, 20, 6, 0));
  assert.equal(onTheDay.phase, 'celebrate');
});

test('Hijri yearly countdown follows the Hijri date (Umm al-Qura)', () => {
  // A countdown created for 1 Ramadan 1447 at midnight Riyadh.
  const greg = convertDate({ date: '1447-09-01', toCalendar: 'gregorian' });
  const target = Date.UTC(greg.year, greg.month - 1, greg.day) + RIYADH * 60_000;
  const payload = basePayload({ targetMs: target, yearly: true, hijriYearly: true });

  const now = Date.UTC(2026, 11, 20, 9, 0); // after 1 Ramadan 1447, before 1 Ramadan 1448
  const state = resolveCountdownState(payload, now);
  assert.equal(state.phase, 'countdown');
  const next = formatCountdownDates(state.targetMs, RIYADH);
  const nextHijri = convertDate({ date: next.isoDate, toCalendar: 'hijri' });
  assert.equal(nextHijri.year, 1448);
  assert.equal(nextHijri.month, 9);
  assert.equal(nextHijri.day, 1);
  assert.equal(next.isoDate, '2027-02-08');
});

test('Hijri yearly on the 30th falls back to the 29th in a 29-day month', () => {
  const hasDay30 = (y: number, m: number) => {
    try {
      convertDate({ date: `${y}-${String(m).padStart(2, '0')}-30`, toCalendar: 'gregorian' });
      return true;
    } catch {
      return false;
    }
  };
  // Find a month that has a 30th in one year and only 29 days in a later year.
  let found: { month: number; longYear: number; shortYear: number } | null = null;
  for (let month = 1; month <= 12 && !found; month += 1) {
    for (let y = 1440; y <= 1445 && !found; y += 1) {
      if (!hasDay30(y, month)) continue;
      for (let later = y + 1; later <= 1452; later += 1) {
        if (!hasDay30(later, month)) {
          found = { month, longYear: y, shortYear: later };
          break;
        }
      }
    }
  }
  assert.ok(found, 'engine should have both 29- and 30-day months');

  const mm = String(found.month).padStart(2, '0');
  const start = convertDate({ date: `${found.longYear}-${mm}-30`, toCalendar: 'gregorian' });
  const target = Date.UTC(start.year, start.month - 1, start.day) + RIYADH * 60_000;
  const payload = basePayload({ targetMs: target, yearly: true, hijriYearly: true });

  // "now" = the 1st of that month in the short year → next occurrence is in the same month.
  const first = convertDate({ date: `${found.shortYear}-${mm}-01`, toCalendar: 'gregorian' });
  const now = Date.UTC(first.year, first.month - 1, first.day, 12);
  const state = resolveCountdownState(payload, now);
  assert.equal(state.phase, 'countdown');
  const hijri = convertDate({ date: formatCountdownDates(state.targetMs, RIYADH).isoDate, toCalendar: 'hijri' });
  assert.equal(hijri.year, found.shortYear);
  assert.equal(hijri.month, found.month);
  assert.equal(hijri.day, 29);
});

test('wait progress is measured from creation and clamped', () => {
  const created = Date.UTC(2026, 0, 1);
  const target = Date.UTC(2026, 0, 11);
  assert.equal(getWaitProgress(created, target, Date.UTC(2026, 0, 6)), 50);
  assert.equal(getWaitProgress(created, target, Date.UTC(2025, 11, 1)), 0);
  assert.equal(getWaitProgress(created, target, Date.UTC(2027, 0, 1)), 100);
  assert.equal(getWaitProgress(0, target, Date.UTC(2026, 0, 6)), null);
});

test('countAr: no "1 يوم", dual and genitive dual are natural Arabic', async () => {
  const { countAr } = await import('@/lib/countdown/arabic');
  assert.equal(countAr(1, 'day'), 'يوم');
  assert.equal(countAr(1, 'hour'), 'ساعة');
  assert.equal(countAr(2, 'month'), 'شهران');
  assert.equal(countAr(2, 'month', { genitive: true }), 'شهرين');
  assert.equal(countAr(2, 'hour', { genitive: true }), 'ساعتين');
  assert.equal(countAr(5, 'day'), '5 أيام');
  assert.equal(countAr(15, 'day'), '15 يوماً');
  assert.equal(countAr(100, 'day'), '100 يوم');
});

/* ── Creator display options (display.js) ── */
import { DEFAULT_DISPLAY, splitDurationForUnits } from '@/lib/countdown/display';

test('display options round-trip and stay out of the code when default', () => {
  const base = { title: 'تصميم', targetMs: Date.UTC(2027, 0, 1), tzOffset: RIYADH };
  const plainCode = encodeCountdownCode({ ...base, display: DEFAULT_DISPLAY });
  assert.equal(plainCode, encodeCountdownCode(base));
  assert.deepEqual(decodeCountdownCode(plainCode)?.display, DEFAULT_DISPLAY);

  const custom = { unitsMask: 3, hiddenMask: 2 | 8, digitStyle: 'accent', align: 'center' };
  assert.deepEqual(decodeCountdownCode(encodeCountdownCode({ ...base, display: custom }))?.display, custom);
});

test('display options reject garbage and never allow zero units', () => {
  const raw = (obj: object) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const d = decodeCountdownCode(raw({ t: 'x', d: 1_800_000_000, u: 0, x: 999, v: 'zz', a: 'q' }))?.display;
  assert.deepEqual(d, DEFAULT_DISPLAY);
});

test('hidden units roll into the next visible unit', () => {
  const ms = 49 * DAY + 4 * 3_600_000 + 15 * 60_000 + 10_000;
  assert.deepEqual(splitDurationForUnits(ms, DEFAULT_DISPLAY), { days: 49, hours: 4, minutes: 15, seconds: 10 });
  // no days → all hours
  assert.deepEqual(splitDurationForUnits(ms, { unitsMask: 2 | 4 }), { hours: 1180, minutes: 15 });
  // days only
  assert.deepEqual(splitDurationForUnits(ms, { unitsMask: 1 }), { days: 49 });
});
