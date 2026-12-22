import test from 'node:test';
import assert from 'node:assert/strict';

import { getMethodByCountry } from '../src/lib/prayer-methods.js';
import { calculatePrayerTimes } from '../src/lib/prayerEngine.js';
import { formatMinutesAr, getImsakiyaMethodInfo, withBaAr } from '../src/lib/imsakiyaEngine.js';

// Official angles verified 2026-12-17 against AlAdhan /v1/methods + ITL docs.
test('country-official custom methods carry the verified angles', () => {
  assert.deepEqual(getMethodByCountry('MA').custom, { fajrAngle: 19, ishaAngle: 17, adjustments: { dhuhr: 5, maghrib: 5 } });
  assert.deepEqual(getMethodByCountry('DZ').custom, { fajrAngle: 18, ishaAngle: 17, adjustments: { maghrib: 3 } });
  assert.deepEqual(getMethodByCountry('TN').custom, { fajrAngle: 18, ishaAngle: 18 });
  assert.deepEqual(getMethodByCountry('JO').custom, { fajrAngle: 18, ishaAngle: 18, adjustments: { maghrib: 5 } });
});

const minutesBetween = (a: string, b: string) => Math.round((new Date(a).getTime() - new Date(b).getTime()) / 60000);
const DAY = new Date(Date.UTC(2027, 1, 8, 12));

test('custom methods shift times relative to plain MWL as configured', () => {
  const rabat = { lat: 34.0209, lon: -6.8416, timezone: 'Africa/Casablanca', date: DAY };
  const ma = calculatePrayerTimes({ ...rabat, countryCode: 'MA', cacheKey: 't::ma' });
  const mwl = calculatePrayerTimes({ ...rabat, method: 'MuslimWorldLeague', cacheKey: 't::ma-mwl' });
  assert.ok(ma && mwl);
  assert.equal(minutesBetween(ma.maghrib, mwl.maghrib), 5);
  assert.ok(minutesBetween(mwl.fajr, ma.fajr) >= 4, 'Fajr 19° is earlier than 18°');

  const amman = { lat: 31.9539, lon: 35.9106, timezone: 'Asia/Amman', date: DAY };
  const jo = calculatePrayerTimes({ ...amman, countryCode: 'JO', cacheKey: 't::jo' });
  const joMwl = calculatePrayerTimes({ ...amman, method: 'MuslimWorldLeague', cacheKey: 't::jo-mwl' });
  assert.ok(jo && joMwl);
  assert.equal(minutesBetween(jo.maghrib, joMwl.maghrib), 5);
  assert.equal(minutesBetween(jo.fajr, joMwl.fajr), 0);

  const tunis = { lat: 36.8065, lon: 10.1815, timezone: 'Africa/Tunis', date: DAY };
  const tn = calculatePrayerTimes({ ...tunis, countryCode: 'TN', cacheKey: 't::tn' });
  const tnMwl = calculatePrayerTimes({ ...tunis, method: 'MuslimWorldLeague', cacheKey: 't::tn-mwl' });
  assert.ok(tn && tnMwl);
  assert.ok(minutesBetween(tn.isha, tnMwl.isha) >= 4, 'Isha 18° is later than 17°');
});

test('method label never implies an official method for MWL-default countries', () => {
  assert.equal(getImsakiyaMethodInfo('DE').label, 'رابطة العالم الإسلامي');
  assert.match(getImsakiyaMethodInfo('MA').noteAr, /19°/);
});

test('Arabic fasting durations and بـ joining', () => {
  assert.equal(formatMinutesAr(754), '12 ساعة و34 دقيقة');
  assert.equal(formatMinutesAr(600), '10 ساعات');
  assert.equal(formatMinutesAr(147), 'ساعتين و27 دقيقة');
  assert.equal(formatMinutesAr(65), 'ساعة و5 دقائق');
  assert.equal(formatMinutesAr(122), 'ساعتين ودقيقتين');
  assert.equal(formatMinutesAr(1), 'دقيقة');
  assert.equal(formatMinutesAr(17), '17 دقيقة');
  assert.equal(formatMinutesAr(Number.NaN), '—');
  assert.equal(withBaAr('ساعتين و27 دقيقة'), 'بساعتين و27 دقيقة');
  assert.equal(withBaAr('17 دقيقة'), 'بـ17 دقيقة');
  assert.equal(withBaAr('—'), '—');
});

test('borrowed presets name the body that defines them, not the country', () => {
  assert.equal(getImsakiyaMethodInfo('OM').label, 'هيئة الإمارات للمواصفات (طريقة دبي)');
  assert.equal(getImsakiyaMethodInfo('LY').label, 'الهيئة المصرية العامة للمساحة');
  assert.equal(getImsakiyaMethodInfo('EG').label, 'الهيئة المصرية العامة للمساحة');
  assert.equal(getImsakiyaMethodInfo('AE').label, 'هيئة الإمارات للمواصفات — دبي');
  assert.equal(getImsakiyaMethodInfo('MA').label, 'وزارة الأوقاف والشؤون الإسلامية المغربية');
});
