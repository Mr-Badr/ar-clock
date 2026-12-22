import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStaticOffsetSummary,
  getOffsetStatus,
  describeNextChangeAr,
  parseOffsetMinutes,
  formatOffsetLabel,
} from '@/lib/time-now-offset';

test('offset labels round-trip', () => {
  assert.equal(parseOffsetMinutes('GMT+2'), 120);
  assert.equal(parseOffsetMinutes('GMT+5:30'), 330);
  assert.equal(parseOffsetMinutes('GMT-3'), -180);
  assert.equal(parseOffsetMinutes('GMT'), 0);
  assert.equal(formatOffsetLabel(330), 'GMT+5:30');
  assert.equal(formatOffsetLabel(0), 'GMT+0');
});

test('static summary is season-neutral', () => {
  assert.equal(getStaticOffsetSummary('Africa/Cairo')?.label, 'GMT+2 شتاءً وGMT+3 صيفاً');
  assert.equal(getStaticOffsetSummary('Asia/Riyadh')?.label, 'GMT+3');
  assert.equal(getStaticOffsetSummary('Asia/Riyadh')?.hasChange, false);
  // Morocco: permanent GMT+0 since 20 Sep 2026 (corrected even on stale runtimes)
  assert.equal(getStaticOffsetSummary('Africa/Casablanca')?.label, 'GMT+0');
});

test('Cairo in December is on winter time and moves forward in late April', () => {
  const s = getOffsetStatus('Africa/Cairo', '2026-12-15T10:00:00Z');
  assert.equal(s?.currentLabel, 'GMT+2');
  assert.equal(s?.seasonLabel, 'التوقيت الشتوي');
  // Egypt: last Friday of April → 30 April 2027
  assert.equal(s?.nextChange?.iso, '2027-04-30');
  assert.equal(s?.nextChange?.toLabel, 'GMT+3');
  assert.match(describeNextChangeAr(s) || '', /^تتقدم الساعة ساعة واحدة يوم/);
});

test('Cairo in summer is on summer time and moves back in October', () => {
  const s = getOffsetStatus('Africa/Cairo', '2027-07-01T10:00:00Z');
  assert.equal(s?.currentLabel, 'GMT+3');
  assert.equal(s?.seasonLabel, 'التوقيت الصيفي');
  assert.equal(s?.nextChange?.direction, 'back');
  assert.equal(s?.nextChange?.iso.slice(0, 7), '2027-10');
});

test('fixed zones report no change', () => {
  const s = getOffsetStatus('Asia/Riyadh', '2026-12-15T10:00:00Z');
  assert.equal(s?.hasChange, false);
  assert.equal(s?.nextChange, null);
  assert.equal(s?.seasonLabel, null);
});

test('bad input returns null', () => {
  assert.equal(getOffsetStatus('', '2026-12-15T10:00:00Z'), null);
  assert.equal(getOffsetStatus('Africa/Cairo', 'not-a-date'), null);
});

test('Morocco is on GMT+0 with no clock change ahead', () => {
  const s = getOffsetStatus('Africa/Casablanca', '2026-12-15T10:00:00Z');
  assert.equal(s?.currentLabel, 'GMT+0');
  assert.equal(s?.hasChange, false);
  assert.equal(s?.nextChange, null);
});
