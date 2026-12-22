import test from 'node:test';
import assert from 'node:assert/strict';
import { effectiveTimeZone, __setRuntimeStaleForTests } from '@/lib/tz-overrides';
import { formatTimeAr } from '@/lib/imsakiyaEngine';
import { getSafeTimezone } from '@/lib/country-utils';

test('Moroccan zones format as GMT+0 regardless of the runtime tzdata', () => {
  // 18:30 UTC must read 18:30 in Casablanca (permanent GMT+0 since 20 Sep 2026)
  assert.equal(formatTimeAr('2027-02-08T18:30:00Z', 'Africa/Casablanca'), '18:30');
  const label = new Intl.DateTimeFormat('en', {
    timeZone: effectiveTimeZone('Africa/Casablanca'),
    timeZoneName: 'shortOffset',
  }).formatToParts(new Date('2027-01-15T12:00:00Z')).find((p) => p.type === 'timeZoneName')?.value;
  assert.ok(label === 'GMT' || label === 'GMT+0', String(label));
});

test('override switches off on a fresh runtime and never touches other zones', () => {
  __setRuntimeStaleForTests(false);
  assert.equal(effectiveTimeZone('Africa/Casablanca'), 'Africa/Casablanca');
  __setRuntimeStaleForTests(true);
  assert.equal(effectiveTimeZone('Africa/Casablanca'), 'Etc/GMT');
  assert.equal(effectiveTimeZone('Africa/El_Aaiun'), 'Etc/GMT');
  assert.equal(effectiveTimeZone('Africa/Cairo'), 'Africa/Cairo');
  assert.equal(effectiveTimeZone('Africa/Algiers'), 'Africa/Algiers');
  assert.equal(effectiveTimeZone(''), '');
  assert.equal(getSafeTimezone('Asia/Riyadh'), 'Asia/Riyadh');
  __setRuntimeStaleForTests(undefined);
});
