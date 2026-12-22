import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCityDifferenceRows,
  describeDiffVsCityAr,
  formatDurationWithBaAr,
  formatSignedHours,
} from '../src/lib/time-now-city-differences.js';

const byName = (rows: Array<{ nameAr: string }>) => Object.fromEntries(rows.map((r) => [r.nameAr, r]));

test('Arabic duration after بـ uses the genitive dual and digit form', () => {
  assert.equal(formatDurationWithBaAr(60), 'بساعة');
  assert.equal(formatDurationWithBaAr(-120), 'بساعتين');
  assert.equal(formatDurationWithBaAr(180), 'بـ3 ساعات');
  assert.equal(formatDurationWithBaAr(210), 'بـ3 ساعات و30 دقيقة');
  assert.equal(formatDurationWithBaAr(30), 'بـ30 دقيقة');
});

test('signed labels and sentences', () => {
  assert.equal(formatSignedHours(0), '0');
  assert.equal(formatSignedHours(120), '+2');
  assert.equal(formatSignedHours(-60), '−1');
  assert.equal(formatSignedHours(330), '+5:30');
  assert.equal(describeDiffVsCityAr(60, 'القاهرة'), 'تسبق القاهرة بساعة');
  assert.equal(describeDiffVsCityAr(-120, 'القاهرة'), 'تتأخر عن القاهرة بساعتين');
  assert.equal(describeDiffVsCityAr(0, 'القاهرة'), 'نفس توقيت القاهرة');
});

test('Cairo in December: Gulf ahead, Europe behind, Berlin change on 28 March', () => {
  const rows = byName(buildCityDifferenceRows({
    timezone: 'Africa/Cairo', nowIso: '2026-12-17T12:00:00Z', selfSegment: 'egypt-cairo',
  }) as Array<{ nameAr: string }>) as Record<string, any>;
  assert.equal(rows['القاهرة'], undefined, 'the city itself is excluded');
  assert.equal(rows['دبي'].diff, 120);
  assert.equal(rows['الرياض ومكة'].diff, 60);
  assert.equal(rows['برلين'].diff, -60);
  assert.equal(rows['الرباط'].diff, -120, 'Morocco is GMT+0 since 20 Sep 2026');
  assert.equal(rows['برلين'].change.iso, '2027-03-28');
  assert.equal(rows['برلين'].change.diffAfter, 0);
  assert.equal(rows['نيويورك'].change.iso, '2027-03-14');
});

test('Berlin rows: same-time cities and no change rows for cities that move together', () => {
  const rows = byName(buildCityDifferenceRows({
    timezone: 'Europe/Berlin', nowIso: '2027-03-20T12:00:00Z', selfSegment: 'germany-berlin',
  }) as Array<{ nameAr: string }>) as Record<string, any>;
  assert.equal(rows['باريس'].diff, 0);
  assert.equal(rows['باريس'].change, null, 'Paris and Berlin change on the same day');
  assert.equal(rows['القاهرة'].change.diffAfter, 0);
  assert.equal(rows['نيويورك'].diff, -300, 'US already on summer time from 14 March');
});

test('invalid input returns no rows', () => {
  assert.deepEqual(buildCityDifferenceRows({ timezone: '', nowIso: '2026-12-17T12:00:00Z' }), []);
  assert.deepEqual(buildCityDifferenceRows({ timezone: 'Africa/Cairo', nowIso: 'not-a-date' }), []);
});
