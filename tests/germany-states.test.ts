import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GERMANY_STATES,
  getStatePublicHolidays,
  getStateSchoolHolidays,
} from '../src/lib/holidays/germany-states.js';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const find = (code: string, kind: string, start: string) =>
  getStateSchoolHolidays(code).find((p) => p.kind === kind && p.start === start);

test('16 states, unique slugs', () => {
  assert.equal(GERMANY_STATES.length, 16);
  assert.equal(new Set(GERMANY_STATES.map((s) => s.slug)).size, 16);
});

// Cells checked against KMK "Ferien im Schuljahr 2026/2027" and "2027/2028" (Stand 09.10.2025).
test('school holidays parse with the right calendar years', () => {
  assert.equal(find('NW', 'summer', '2027-07-19')?.end, '2027-08-31');
  assert.equal(find('HH', 'christmas', '2026-12-21')?.end, '2027-01-01'); // crosses New Year
  assert.equal(find('SL', 'christmas', '2026-12-21')?.end, '2026-12-31'); // ends in December
  assert.equal(find('BY', 'winter', '2027-02-08')?.end, '2027-02-12'); // Bavarian Frühjahrsferien
  assert.equal(find('BY', 'spring', '2027-03-22')?.end, '2027-04-02');
  assert.equal(find('SL', 'winter', '2028-02-21')?.end, '2028-02-29'); // leap year
  assert.equal(find('BW', 'summer', '2030-07-25')?.end, '2030-09-07'); // long-term table
  assert.equal(find('NW', 'summer', '2027-07-19')?.days, 44);
});

test('every state has a summer holiday each year 2026–2030', () => {
  for (const { code } of GERMANY_STATES) {
    for (const year of [2026, 2027, 2028, 2029, 2030]) {
      assert.ok(getStateSchoolHolidays(code).some((p) => p.kind === 'summer' && p.start.startsWith(String(year))), `${code} ${year}`);
    }
  }
});

test('rule-based public holidays', () => {
  const sn2026 = getStatePublicHolidays('SN', 2026);
  assert.equal(iso(sn2026.find((h) => h.key === 'repentance')!.date), '2026-11-18');
  assert.equal(iso(getStatePublicHolidays('SN', 2027).find((h) => h.key === 'repentance')!.date), '2027-11-17');
  assert.equal(iso(getStatePublicHolidays('NW', 2027).find((h) => h.key === 'corpus-christi')!.date), '2027-05-27');
  assert.equal(getStatePublicHolidays('BE', 2027).some((h) => h.key === 'womens-day'), true);
  assert.equal(getStatePublicHolidays('NW', 2027).some((h) => h.key === 'reformation'), false);
  // 9 nationwide + state extras: Bavaria 12 statewide (+ Assumption partial), Berlin 10
  assert.equal(getStatePublicHolidays('BY', 2027).filter((h) => !h.partial).length, 12);
  assert.equal(getStatePublicHolidays('BE', 2027).length, 10);
});
