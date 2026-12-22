import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRamadanSeasonTimeline, RAMADAN_SEASON_SLUGS } from '@/lib/holidays/season-timeline';

test('Ramadan season timeline for 1448 matches Umm al-Qura dates', () => {
  const rows = buildRamadanSeasonTimeline(1448);
  const byKey = Object.fromEntries(rows.map((row: any) => [row.key, row]));

  assert.equal(rows.length, 8);
  assert.equal(byKey['shaban-start'].iso, '2027-01-09');
  assert.equal(byKey['ramadan-sighting'].iso, '2027-02-06'); // evening of 29 Sha'ban
  assert.equal(byKey.ramadan.iso, '2027-02-08');
  assert.equal(byKey.ramadan.weekday, 'الاثنين');
  assert.equal(byKey['night-27'].iso, '2027-03-05'); // evening of 26 Ramadan
  assert.equal(byKey['eid-al-fitr'].iso, '2027-03-09');
});

test('Ramadan season timeline rows are chronological and night rows are evenings', () => {
  const rows = buildRamadanSeasonTimeline(1448);
  for (let i = 1; i < rows.length; i += 1) {
    assert.ok(rows[i].iso > rows[i - 1].iso, `${rows[i].key} should follow ${rows[i - 1].key}`);
  }
  const evenings = rows.filter((row: any) => row.evening).map((row: any) => row.key);
  assert.deepEqual(evenings, ['nisf-shaban', 'ramadan-sighting', 'last-ten-nights', 'night-27', 'shawwal-sighting']);
});

test('Ramadan season timeline rejects invalid years instead of throwing', () => {
  assert.deepEqual(buildRamadanSeasonTimeline(Number.NaN), []);
  assert.deepEqual(buildRamadanSeasonTimeline(2027), []);
  assert.deepEqual(buildRamadanSeasonTimeline(undefined), []);
});

test('every timeline link points at a season slug', () => {
  const rows = buildRamadanSeasonTimeline(1448);
  for (const row of rows) {
    if (row.slug) assert.ok(RAMADAN_SEASON_SLUGS.includes(row.slug), `${row.slug} not in season slugs`);
  }
});
