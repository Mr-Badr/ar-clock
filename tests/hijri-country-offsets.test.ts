import test from 'node:test';
import assert from 'node:assert/strict';
import { getHijriCountryOffset, shiftIsoDate, HIJRI_COUNTRY_OFFSETS } from '@/lib/hijri-country-offsets';

test('Morocco Rajab 1448 starts one day after Umm al-Qura (official Habous announcement)', () => {
  assert.equal(getHijriCountryOffset('ma', 1448, 7), 1);
  assert.equal(getHijriCountryOffset('MA', 1448, 7), 1);
  // 27 Rajab: Umm al-Qura Tue 5 Jan 2027 → Morocco Wed 6 Jan 2027
  assert.equal(shiftIsoDate('2027-01-05', getHijriCountryOffset('ma', 1448, 7)), '2027-01-06');
});

test('no offset is inferred for other months, years or countries', () => {
  assert.equal(getHijriCountryOffset('ma', 1448, 8), 0); // Sha'ban not announced yet
  assert.equal(getHijriCountryOffset('ma', 1449, 7), 0);
  assert.equal(getHijriCountryOffset('sa', 1448, 7), 0);
  assert.equal(getHijriCountryOffset(undefined, 1448, 7), 0);
});

test('shiftIsoDate crosses month and year boundaries without timezone drift', () => {
  assert.equal(shiftIsoDate('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftIsoDate('2027-03-01', -1), '2027-02-28');
  assert.equal(shiftIsoDate('2027-01-05', 0), '2027-01-05');
});

test('every offset entry is a small whole number of days', () => {
  for (const table of Object.values(HIJRI_COUNTRY_OFFSETS)) {
    for (const [key, days] of Object.entries(table)) {
      assert.match(key, /^\d{4}-(?:[1-9]|1[0-2])$/);
      assert.ok(Number.isInteger(days) && Math.abs(days) <= 2, `${key}: ${days}`);
    }
  }
});
