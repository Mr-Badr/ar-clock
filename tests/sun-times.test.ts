import test from 'node:test';
import assert from 'node:assert/strict';
import { getSunDay, getSunOutlook } from '../src/lib/sun-times.js';

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

test('sunrise/sunset within 2 minutes of published values (19 Dec 2026)', () => {
  const cases: Array<[number, number, string, string, string]> = [
    [51.5074, -0.1278, 'Europe/London', '08:03', '15:52'],
    [30.0444, 31.2357, 'Africa/Cairo', '06:44', '16:58'],
    [-33.8688, 151.2093, 'Australia/Sydney', '05:40', '20:04'],
  ];
  for (const [lat, lon, timezone, rise, set] of cases) {
    const day = getSunDay({ lat, lon, timezone, isoDate: '2026-12-19' });
    assert.ok(day, timezone);
    assert.ok(Math.abs(toMin(day.sunriseLabel) - toMin(rise)) <= 2, `${timezone} sunrise ${day.sunriseLabel}`);
    assert.ok(Math.abs(toMin(day.sunsetLabel) - toMin(set)) <= 2, `${timezone} sunset ${day.sunsetLabel}`);
  }
});

test('polar night and the 7-day outlook', () => {
  const tromso = getSunDay({ lat: 69.6492, lon: 18.9553, timezone: 'Europe/Oslo', isoDate: '2026-12-19' });
  assert.equal(tromso?.polar, 'night');
  const outlook = getSunOutlook({ lat: 30.0444, lon: 31.2357, timezone: 'Africa/Cairo', nowIso: '2026-12-19T10:00:00Z' });
  assert.equal(outlook?.rows.length, 7);
  assert.equal(outlook?.longest.dateAr, '21 يونيو');
});
