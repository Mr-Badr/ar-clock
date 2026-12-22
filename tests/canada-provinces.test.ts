import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildCanadaProvincesView,
  getCanadaCommonHolidays,
  getCanadaRegionHolidays,
} from '../src/lib/holidays/canada-provinces.js';

// Official totals (employment-standards law of each jurisdiction, checked 2026-12-20).
const OFFICIAL_COUNTS: Record<string, number> = {
  ON: 9, QC: 8, BC: 11, AB: 9, MB: 9, SK: 10, NS: 6, NB: 8, NL: 6, PE: 8, NT: 11, YT: 11, NU: 11, FED: 10,
};

test('each jurisdiction has its official number of statutory holidays', () => {
  for (const [code, count] of Object.entries(OFFICIAL_COUNTS)) {
    assert.equal(getCanadaRegionHolidays(code, 2027).length, count, code);
  }
});

test('five holidays are common to every jurisdiction', () => {
  assert.deepEqual(
    getCanadaCommonHolidays().map((h) => h.key),
    ['new-year', 'good-friday', 'canada-day', 'labor-day', 'christmas'],
  );
});

test('rule-based dates for 2027', () => {
  const on = Object.fromEntries(getCanadaRegionHolidays('ON', 2027).map((h) => [h.key, h.iso]));
  assert.equal(on['family-day'], '2027-02-15');
  assert.equal(on['good-friday'], '2027-03-26');
  assert.equal(on['victoria-day'], '2027-05-24');
  assert.equal(on['labor-day'], '2027-09-06');
  assert.equal(on['thanksgiving'], '2027-10-11');
  const yt = Object.fromEntries(getCanadaRegionHolidays('YT', 2027).map((h) => [h.key, h.iso]));
  assert.equal(yt['discovery-day'], '2027-08-16');
  const bc = Object.fromEntries(getCanadaRegionHolidays('BC', 2027).map((h) => [h.key, h.iso]));
  assert.equal(bc['civic-holiday'], '2027-08-02');
});

test('Quebec and Alberta move Canada Day to 2 July when 1 July is a Sunday', () => {
  // 1 July 2029 is a Sunday.
  const iso = (code: string) => getCanadaRegionHolidays(code, 2029).find((h) => h.key === 'canada-day')?.iso;
  assert.equal(iso('QC'), '2029-07-02');
  assert.equal(iso('AB'), '2029-07-02');
  assert.equal(iso('ON'), '2029-07-01');
});

test('view: next holiday looks into the current year during December rollover', () => {
  const now = new Date(2026, 11, 20, 12).getTime();
  const view = buildCanadaProvincesView(now, 2027, { christmas: 'christmas-canada', 'victoria-day': 'victoria-day-canada' });
  const on = view.find((r) => r.code === 'ON')!;
  assert.equal(on.next?.nameAr, 'عيد الميلاد');
  assert.match(on.next!.dateAr, /25 ديسمبر 2026/);
  assert.ok(on.notStatutory.includes('يوم الذكرى'));
  const qc = view.find((r) => r.code === 'QC')!;
  // Quebec's "Journée des patriotes" has its own name: no link to the Victoria Day page.
  assert.equal(qc.holidays.find((h) => h.key === 'victoria-day')?.eventSlug, null);
  assert.equal(on.holidays.find((h) => h.key === 'victoria-day')?.eventSlug, 'victoria-day-canada');
});
