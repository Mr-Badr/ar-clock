import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHOOL_CALENDARS, buildSchoolCalendarView } from '../src/lib/holidays/school-calendars.js';
import { getNextEventDate } from '../src/lib/holidays-engine.js';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

test('every period is well-formed and belongs to a known region', () => {
  for (const [country, cal] of Object.entries(SCHOOL_CALENDARS)) {
    const codes = new Set(cal.regions.map((r) => r.code));
    for (const p of cal.periods) {
      assert.ok(codes.has(p.region), `${country} region ${p.region}`);
      assert.match(p.start, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(cal.labels[p.kind], `${country} label ${p.kind}`);
      if (p.end) assert.ok(p.end >= p.start, `${country} ${p.kind} ${p.start}`);
    }
  }
});

// Official cells: rijksoverheid 2026-2027, enseignement.be, vlaanderen.be,
// data.education.gouv.fr (end = resume day − 1), MEB 2026-2027.
test('official dates as published', () => {
  const now = new Date(2026, 11, 20).getTime();
  const nl = buildSchoolCalendarView('netherlands', now, 2027)!;
  assert.equal(nl.regions.find((r) => r.code === 'zuid')!.summerAr, '24 يوليو – 5 سبتمبر 2027');
  const fr = buildSchoolCalendarView('france', now, 2027)!;
  const zoneC = fr.regions.find((r) => r.code === 'C')!;
  const winterC = zoneC.school.find((p) => p.kind === 'winter')!;
  assert.deepEqual([winterC.start, winterC.end], ['2027-02-06', '2027-02-21']);
  const tr = buildSchoolCalendarView('turkey', now, 2027)!;
  const semester = tr.regions[0].school.find((p) => p.kind === 'semester')!;
  assert.deepEqual([semester.start, semester.end], ['2027-01-23', '2027-02-07']);
  const summer = tr.regions[0].school.find((p) => p.kind === 'summer')!;
  assert.equal(summer.end, null);
  assert.equal(summer.periodAr, 'تبدأ 26 يونيو 2027');
});

test('only periods still ahead in the next 12 months are shown', () => {
  const now = new Date(2026, 11, 20).getTime();
  const be = buildSchoolCalendarView('belgium', now, 2027)!;
  const vl = be.regions.find((r) => r.code === 'vl')!;
  assert.equal(vl.school[0].kind, 'christmas'); // autumn 2026 already over
  assert.equal(vl.school[0].current, false); // starts 21.12.2026
});

test('knownDates override the yearly rule for estimated events', () => {
  const ev = { slug: 'x', type: 'estimated', month: 9, day: 1, date: '{{year}}-09-01', knownDates: { 2026: '2026-09-01', 2027: '2027-09-02' } };
  assert.equal(iso(getNextEventDate(ev, {}, new Date(2026, 11, 20).getTime())), '2027-09-02');
  assert.equal(iso(getNextEventDate(ev, {}, new Date(2026, 5, 1).getTime())), '2026-09-01');
  // past the last known date → falls back to the rule
  assert.equal(iso(getNextEventDate(ev, {}, new Date(2027, 9, 1).getTime())), '2028-09-01');
});
