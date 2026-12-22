import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ageAr,
  ageCompletedOn,
  germanRetirementOptions,
  pensionStart,
  regularAge,
} from '../src/lib/calculators/retirement-age-germany.js';

test('Regelaltersgrenze follows SGB VI §235 / §35', () => {
  assert.deepEqual(regularAge(1958), { years: 66, months: 0 });
  assert.deepEqual(regularAge(1960), { years: 66, months: 4 });
  assert.deepEqual(regularAge(1963), { years: 66, months: 10 });
  assert.deepEqual(regularAge(1964), { years: 67, months: 0 });
  assert.deepEqual(regularAge(1990), { years: 67, months: 0 });
  assert.equal(regularAge(1957), null);
});

test('age is completed the day before the birthday (BGB §188)', () => {
  assert.equal(ageCompletedOn('1964-05-15', 67 * 12), '2031-05-14');
  assert.equal(ageCompletedOn('1964-01-01', 67 * 12), '2030-12-31');
  // Day missing in target month: last day of that month.
  assert.equal(ageCompletedOn('1963-07-31', 66 * 12 + 10), '2030-05-30');
  assert.equal(ageCompletedOn('1962-12-31', 66 * 12 + 8 + 2), '2029-10-30');
});

test('pension starts the month after the age is completed (§99)', () => {
  assert.equal(pensionStart('1964-05-15', { years: 67, months: 0 }), '2031-06-01');
  assert.equal(pensionStart('1964-05-02', { years: 67, months: 0 }), '2031-06-01');
  // Born on the 1st: one month earlier.
  assert.equal(pensionStart('1964-05-01', { years: 67, months: 0 }), '2031-05-01');
  assert.equal(pensionStart('1964-01-01', { years: 67, months: 0 }), '2031-01-01');
  assert.equal(pensionStart('1960-03-20', { years: 66, months: 4 }), '2026-08-01');
});

test('35-year pension: earliest 63, deduction 0.3% per month (14.4% for 1964+)', () => {
  const r = germanRetirementOptions({ birthIso: '1970-06-10', insuredYears: 38 });
  const long = r.options.find((o) => o.key === 'long-insured');
  assert.equal(long.earliestStart, '2033-07-01');
  assert.equal(long.deductionPct, 14.4);
  assert.equal(long.earlyMonths, 48);
  const born61 = germanRetirementOptions({ birthIso: '1961-02-10', insuredYears: 40 });
  assert.equal(born61.options.find((o) => o.key === 'long-insured').deductionPct, 12.6); // 66y6m − 63y = 42 months
});

test('45-year pension: 65 for 1964+, 64+months before, no deduction', () => {
  const r = germanRetirementOptions({ birthIso: '1966-09-20', insuredYears: 45 });
  const ls = r.options.find((o) => o.key === 'long-service');
  assert.deepEqual(ls.age, { years: 65, months: 0 });
  assert.equal(ls.start, '2031-10-01');
  assert.equal(ls.deductionPct, 0);
  const r62 = germanRetirementOptions({ birthIso: '1962-04-05', insuredYears: 46 });
  assert.deepEqual(r62.options.find((o) => o.key === 'long-service').age, { years: 64, months: 8 });
});

test('severe disability: 65 / earliest 62 with 10.8% for 1964+', () => {
  const r = germanRetirementOptions({ birthIso: '1975-11-30', insuredYears: 35, disabled: true });
  const d = r.options.find((o) => o.key === 'disabled');
  assert.deepEqual(d.age, { years: 65, months: 0 });
  assert.deepEqual(d.earliestAge, { years: 62, months: 0 });
  assert.equal(d.deductionPct, 10.8);
  assert.equal(r.options.some((o) => o.key === 'long-service'), false);
});

test('fewer than 5 years: no pension yet; invalid input returns null', () => {
  const r = germanRetirementOptions({ birthIso: '1985-03-03', insuredYears: 3 });
  assert.equal(r.options.length, 1);
  assert.equal(r.options[0].eligible, false);
  assert.equal(germanRetirementOptions({ birthIso: '1950-01-01', insuredYears: 40 }), null);
  assert.equal(germanRetirementOptions({ birthIso: '1985-02-30', insuredYears: 40 }), null);
});

test('Arabic age labels', () => {
  assert.equal(ageAr({ years: 67, months: 0 }), '67 سنة');
  assert.equal(ageAr({ years: 66, months: 2 }), '66 سنة وشهران');
  assert.equal(ageAr({ years: 66, months: 10 }), '66 سنة و10 أشهر');
});
