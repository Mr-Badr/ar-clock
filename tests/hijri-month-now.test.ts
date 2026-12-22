import test from 'node:test';
import assert from 'node:assert/strict';
import { getHijriMonthNow } from '@/lib/holidays/hijri-month-now';

test('rajab-start shows the running month on 2026-12-15 (6 Rajab 1448)', () => {
  const state: any = getHijriMonthNow('rajab-start', '2026-12-15T09:00:00.000Z');
  assert.ok(state);
  assert.equal(state.hijriYear, 1448);
  assert.equal(state.dayOfMonth, 6);
  assert.equal(state.start.iso, '2026-12-10');
  assert.equal(state.monthLength, 30);
  assert.equal(state.daysLeft, 24);
  assert.equal(state.upcoming[0].slug, 'isra-miraj');
  assert.equal(state.upcoming[0].iso, '2027-01-04'); // evening of 26 Rajab
  assert.equal(state.upcoming[0].label, 'ليلة الإسراء والمعراج');
  assert.equal(state.after.slug, 'shaban-start');
  assert.equal(state.after.iso, '2027-01-09');
  assert.equal(state.after.label, 'بداية شعبان');
});

test('ramadan shows day of month and next milestones during Ramadan 1448', () => {
  const state: any = getHijriMonthNow('ramadan', '2027-02-20T12:00:00.000Z');
  assert.ok(state);
  assert.equal(state.dayOfMonth, 13);
  assert.deepEqual(state.upcoming.map((m: any) => m.slug), ['last-ten-nights-ramadan', 'laylat-al-qadr']);
  assert.equal(state.after.slug, 'eid-al-fitr');
  assert.equal(state.after.iso, '2027-03-09');
});

test('returns null outside the month and for non month-start pages', () => {
  assert.equal(getHijriMonthNow('ramadan', '2026-12-15T00:00:00.000Z'), null);
  assert.equal(getHijriMonthNow('isra-miraj', '2026-12-15T00:00:00.000Z'), null);
  assert.equal(getHijriMonthNow('rajab-start', undefined), null);
});
