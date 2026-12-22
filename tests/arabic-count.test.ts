import test from 'node:test';
import assert from 'node:assert/strict';
import { formatArabicCount, formatArabicHoursMinutes, formatArabicCountGenitive } from '../src/lib/arabic-count.js';

test('Arabic count agreement for time units', () => {
  assert.equal(formatArabicCount(1, 'hour'), '1 ساعة');
  assert.equal(formatArabicCount(2, 'hour'), 'ساعتان');
  assert.equal(formatArabicCount(9, 'hour'), '9 ساعات');
  assert.equal(formatArabicCount(13, 'hour'), '13 ساعة');
  assert.equal(formatArabicCount(15, 'day'), '15 يوماً');
  assert.equal(formatArabicCount(100, 'day'), '100 يوم');
  assert.equal(formatArabicCount(103, 'day'), '103 أيام');
  assert.equal(formatArabicHoursMinutes(598), '9 ساعات و58 دقيقة');
  assert.equal(formatArabicHoursMinutes(180), '3 ساعات');
});

test('genitive dual after بعد/خلال', () => {
  assert.equal(formatArabicCountGenitive(2, 'day'), 'يومين');
  assert.equal(formatArabicCountGenitive(2, 'hour'), 'ساعتين');
  assert.equal(formatArabicCountGenitive(4, 'day'), '4 أيام');
  assert.equal(formatArabicCountGenitive(15, 'day'), '15 يوماً');
});
