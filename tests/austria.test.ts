import assert from 'node:assert/strict';
import test from 'node:test';

import { getNextEventDate } from '../src/lib/holidays-engine.js';
import { SCHOOL_CALENDARS } from '../src/lib/holidays/school-calendars.js';

const periods = SCHOOL_CALENDARS.austria.periods as Array<{ region: string; kind: string; start: string; end: string }>;
const find = (region: string, kind: string, year: string) =>
  periods.find((p) => p.region === region && p.kind === kind && p.start.startsWith(year));

test('Austria 2026/27 matches the official Ferienkalender', () => {
  // Semesterferien Feb 2027: W/N week 1, B/K week 2, the rest week 3 (S/T/V moved by Verordnung).
  for (const r of ['W', 'N']) assert.deepEqual([find(r, 'semester', '2027')?.start, find(r, 'semester', '2027')?.end], ['2027-02-01', '2027-02-06']);
  for (const r of ['B', 'K']) assert.equal(find(r, 'semester', '2027')?.start, '2027-02-08');
  for (const r of ['O', 'St', 'S', 'T', 'V']) assert.equal(find(r, 'semester', '2027')?.start, '2027-02-15');
  // Summer 2027: east 3 Jul–5 Sep, west 10 Jul–12 Sep.
  for (const r of ['W', 'N', 'B']) assert.deepEqual([find(r, 'summer', '2027')?.start, find(r, 'summer', '2027')?.end], ['2027-07-03', '2027-09-05']);
  for (const r of ['O', 'St', 'K', 'S', 'T', 'V']) assert.deepEqual([find(r, 'summer', '2027')?.start, find(r, 'summer', '2027')?.end], ['2027-07-10', '2027-09-12']);
  assert.deepEqual([find('W', 'easter', '2027')?.start, find('W', 'easter', '2027')?.end], ['2027-03-20', '2027-03-29']);
  assert.deepEqual([find('W', 'pentecost', '2027')?.start, find('W', 'pentecost', '2027')?.end], ['2027-05-15', '2027-05-17']);
});

test('Austria 2027/28 follows the Schulzeitgesetz rules', () => {
  assert.equal(find('W', 'semester', '2028')?.start, '2028-02-07');
  assert.equal(find('S', 'semester', '2028')?.start, '2028-02-14');
  assert.equal(find('O', 'semester', '2028')?.start, '2028-02-21');
  assert.deepEqual([find('W', 'summer', '2028')?.start, find('W', 'summer', '2028')?.end], ['2028-07-01', '2028-09-03']);
  assert.deepEqual([find('T', 'summer', '2028')?.start, find('T', 'summer', '2028')?.end], ['2028-07-08', '2028-09-10']);
  assert.deepEqual([find('W', 'easter', '2028')?.start, find('W', 'easter', '2028')?.end], ['2028-04-08', '2028-04-17']);
});

const familienbeihilfe = {
  slug: 'familienbeihilfe-austria',
  type: 'monthly',
  day: 8,
  _countryCode: 'at',
  closedDays: ['01-01', '01-06', '05-01', '08-15', '10-26', '11-01', '12-08', '12-25', '12-26', 'easter+1', 'easter+39', 'easter+50', 'easter+60'],
};

test('monthly closedDays reproduce the official Familienbeihilfe 2026 dates', () => {
  // bundeskanzleramt.gv.at "Auszahlungstermine für die Familienbeihilfe im Jahr 2026".
  const official = [8, 6, 6, 8, 8, 8, 8, 7, 8, 8, 6, 7];
  official.forEach((day, month) => {
    const d = getNextEventDate(familienbeihilfe, {}, new Date(2026, month, 1).getTime());
    assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate()], [2026, month, day], `month ${month + 1}`);
  });
});

test('monthly knownDates (YYYY-MM) override the rule', () => {
  const ams = { slug: 'ams', type: 'monthly', day: 4, _countryCode: 'at', knownDates: { '2027-01': '2027-01-05' } };
  assert.equal(getNextEventDate(ams, {}, new Date(2027, 0, 2).getTime()).getDate(), 5);
  assert.equal(getNextEventDate(ams, {}, new Date(2027, 1, 1).getTime()).getDate(), 4);
});
