import test from 'node:test';
import assert from 'node:assert/strict';

import { buildArabHijriToday, localDateIn, resolveCountryHijriDate } from '../src/lib/country-hijri-today';

test('announced month start shifts the date but keeps today’s weekday (Morocco, Rajab 1448)', () => {
  const ma = resolveCountryHijriDate('MA', '2026-12-17');
  const sa = resolveCountryHijriDate('SA', '2026-12-17');
  assert.equal(ma.announcedOffsetDays, 1);
  assert.equal(ma.hijri.day, 7);
  assert.equal(ma.hijri.month, 7);
  assert.equal(sa.hijri.day, 8);
  assert.equal(ma.hijri.dayNameAr, sa.hijri.dayNameAr);
  assert.equal(resolveCountryHijriDate('MA', '2027-02-08').announcedOffsetDays, 0, 'offset is per month');
});

test('local date follows each country’s time zone', () => {
  // 22:30 UTC on 17 Dec = already 18 Dec in Riyadh, still 17 Dec in Casablanca.
  assert.equal(localDateIn('Asia/Riyadh', '2026-12-17T22:30:00.000Z'), '2026-12-18');
  assert.equal(localDateIn('Africa/Casablanca', '2026-12-17T22:30:00.000Z'), '2026-12-17');
});

test('Arab table has every listed country and flags the announced one', () => {
  const rows = buildArabHijriToday('2026-12-17T10:00:00.000Z');
  assert.equal(rows.length, 19);
  const announced = rows.filter((r) => r.announced).map((r) => r.code);
  assert.deepEqual(announced, ['MA']);
});
