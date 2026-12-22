import test from 'node:test';
import assert from 'node:assert/strict';

import { buildCountryZoneGroups, zoneCountAr } from '../src/lib/time-now-country-zones.js';
import { getCityRecordFix } from '../src/lib/geo/city-record-fixes.js';
import { fixCityNameAr } from '../src/lib/geo/city-name-fixes.js';

const usCities = [
  { city_slug: 'new-york-city', name_ar: 'نيويورك', timezone: 'America/New_York', population: 8804190 },
  { city_slug: 'chicago', name_ar: 'شيكاغو', timezone: 'America/Chicago', population: 2664452 },
  { city_slug: 'denver', name_ar: 'دنفر', timezone: 'America/Denver', population: 729019 },
  { city_slug: 'phoenix', name_ar: 'فينيكس', timezone: 'America/Phoenix', population: 1650070 },
  { city_slug: 'los-angeles', name_ar: 'لوس أنجلوس', timezone: 'America/Los_Angeles', population: 3820914 },
];

test('US winter: 6 zones east to west, Alaska and Hawaii included', () => {
  const groups = buildCountryZoneGroups({ cities: usCities, nowIso: '2026-12-18T15:00:00Z', countryCode: 'US' });
  assert.deepEqual(groups.map((g) => g.offsetLabel), ['GMT-5', 'GMT-6', 'GMT-7', 'GMT-8', 'GMT-9', 'GMT-10']);
  assert.equal(groups[0].zoneNameAr, 'التوقيت الشرقي');
  // Phoenix (no DST) shares GMT-7 with Denver in winter.
  assert.deepEqual(groups[2].cities.map((c) => c.slug), ['phoenix', 'denver']);
  assert.equal(groups[2].zoneNameAr, 'التوقيت الجبلي');
});

test('US summer: Phoenix joins the Pacific offset, zone names never repeat', () => {
  const groups = buildCountryZoneGroups({ cities: usCities, nowIso: '2027-07-01T15:00:00Z', countryCode: 'US' });
  const pacific = groups.find((g) => g.offsetLabel === 'GMT-7');
  assert.deepEqual(pacific?.cities.map((c) => c.slug), ['los-angeles', 'phoenix']);
  assert.equal(pacific?.zoneNameAr, 'توقيت المحيط الهادئ');
  const names = groups.map((g) => g.zoneNameAr);
  assert.equal(new Set(names).size, names.length);
});

test('single-zone country renders nothing', () => {
  const groups = buildCountryZoneGroups({
    cities: [{ city_slug: 'rabat', name_ar: 'الرباط', timezone: 'Africa/Casablanca', population: 1 }],
    nowIso: '2026-12-18T15:00:00Z',
    countryCode: 'MA',
  });
  assert.deepEqual(groups, []);
});

test('zone count agreement', () => {
  assert.equal(zoneCountAr(2), 'منطقتان زمنيتان');
  assert.equal(zoneCountAr(6), '6 مناطق زمنية');
  assert.equal(zoneCountAr(11), '11 منطقة زمنية');
});

test('record fixes point big US cities at the right zone', () => {
  assert.equal(getCityRecordFix('US', 'dallas')?.timezone, 'America/Chicago');
  assert.equal(getCityRecordFix('us', 'las-vegas')?.timezone, 'America/Los_Angeles');
  assert.equal(getCityRecordFix('US', 'chicago'), null);
});

test('disambiguation suffix is stripped from city names', () => {
  assert.equal(fixCityNameAr('CA', 'halifax', 'هاليفاكس (توضيح)'), 'هاليفاكس');
  assert.equal(fixCityNameAr('MA', 'rabat', 'رباط'), 'الرباط');
});
