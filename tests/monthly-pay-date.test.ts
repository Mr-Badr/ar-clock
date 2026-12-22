import assert from 'node:assert/strict';
import test from 'node:test';

import { getMonthlyPayDate, getNextEventDate } from '../src/lib/holidays-engine.js';

const iso = (d: Date | null) =>
  d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null;

// Kuwait: salary on the 1st, Fri/Sat weekend moves back to Thursday.
const kuwaitSalary = { slug: 't-kw', name: 't', type: 'monthly', day: 1, _countryCode: 'kw' };
// Saudi salary: the 27th, Fri → Thu but Sat → Sun.
const saudiSalary = { slug: 't-sa', name: 't', type: 'monthly', day: 27, _countryCode: 'sa', weekendShift: { 6: 'next' } };

test('getMonthlyPayDate: January 2027 Kuwait salary is paid Thursday 31 Dec 2026', () => {
  assert.equal(iso(getMonthlyPayDate(kuwaitSalary, 2027, 0)), '2026-12-31');
  assert.equal(iso(getMonthlyPayDate(kuwaitSalary, 2026, 12)), '2026-12-31'); // month overflow
});

test('getMonthlyPayDate agrees with getNextEventDate', () => {
  const now = new Date(2027, 1, 2).getTime(); // 2 Feb 2027
  assert.equal(iso(getNextEventDate(saudiSalary, {}, now)), iso(getMonthlyPayDate(saudiSalary, 2027, 1)));
  assert.equal(iso(getMonthlyPayDate(saudiSalary, 2027, 1)), '2027-02-28'); // 27 Feb 2027 is a Saturday → Sunday
});

test('getMonthlyPayDate returns null for non-monthly events', () => {
  assert.equal(getMonthlyPayDate({ slug: 'x', name: 'x', type: 'fixed', month: 1, day: 1 }, 2027, 0), null);
});
