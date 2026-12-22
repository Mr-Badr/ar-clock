import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextEventDate } from '../src/lib/holidays-engine.js';
import { getHolidayCoreEventBySlug } from '../src/lib/holidays/repository.js';

// Expected dates from published schedules (almaal.org salary table; real-estate fund
// housing-support announcements via ajel.sa), checked 2026-12-20.
function next(slug: string, fromIso: string) {
  const core = getHolidayCoreEventBySlug(slug);
  assert.ok(core, `missing core for ${slug}`);
  const d = getNextEventDate(core, {}, new Date(`${fromIso}T08:00:00`).getTime());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

test('Saudi salary: Friday 27 → Thursday, Saturday 27 → Sunday', () => {
  assert.equal(next('salary-day-saudi', '2026-11-01'), '2026-11-26'); // 27 Nov = Fri
  assert.equal(next('salary-day-saudi', '2027-02-01'), '2027-02-28'); // 27 Feb = Sat
  assert.equal(next('salary-day-saudi', '2027-08-01'), '2027-08-26'); // 27 Aug = Fri
  assert.equal(next('salary-day-saudi', '2027-01-01'), '2027-01-27'); // Wed, no shift
});

test('Saudi housing support: Friday/Saturday 24 → Sunday', () => {
  assert.equal(next('housing-support-saudi', '2026-04-01'), '2026-04-26'); // 24 Apr = Fri
  assert.equal(next('housing-support-saudi', '2026-10-01'), '2026-10-25'); // 24 Oct = Sat
  assert.equal(next('housing-support-saudi', '2026-12-01'), '2026-12-24'); // Thu
});

test('Saudi pension keeps the earlier-Thursday rule', () => {
  assert.equal(next('pension-day-saudi', '2026-12-02'), '2026-12-31'); // 1 Jan 2027 = Fri
});
