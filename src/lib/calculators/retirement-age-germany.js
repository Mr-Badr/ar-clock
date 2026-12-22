/**
 * German statutory pension ages (gesetzliche Rentenversicherung), from the law text:
 *  - Regelaltersgrenze: SGB VI §35 (67 from birth year 1964) + §235 Abs. 2 table (1947–1963).
 *  - Langjährig Versicherte (35 years): §36 (67, early from 63) + §236 (before 1964: = §235 table).
 *  - Schwerbehinderte (35 years, recognised): §37 (65, early from 62) + §236a table.
 *  - Besonders langjährig Versicherte (45 years): §38 (65) + §236b table (1953–1963). No early start.
 *  - Factor: §77 Abs. 2 — 0.003 lower per month taken early, 0.005 higher per month taken late.
 *  - Allgemeine Wartezeit 5 years for the Regelaltersrente: §50 Abs. 1.
 *  - Start: §99 Abs. 1 — from the calendar month after the requirements are met; age is completed
 *    on the day before the birthday (BGB §§187 Abs. 2, 188 Abs. 2), so people born on the 1st of a
 *    month reach the age one month earlier.
 * Verified 2026-12-21 on gesetze-im-internet.de. Birth years before 1958 are out of scope (already
 * retired; their tables have month-of-birth rows).
 */

export const MIN_BIRTH_YEAR = 1958;
export const EARLY_DEDUCTION_PER_MONTH = 0.3; // percent, §77 Abs. 2 Nr. 2a
export const LATE_BONUS_PER_MONTH = 0.5; // percent, §77 Abs. 2 Nr. 2b

/** Months above the base age for birth years 1958–1963 (same steps in §235, §236, §236a, §236b). */
const TRANSITION_MONTHS = Object.freeze({ 1958: 0, 1959: 2, 1960: 4, 1961: 6, 1962: 8, 1963: 10 });

function transition(year, baseYears, finalYears) {
  if (year >= 1964) return { years: finalYears, months: 0 };
  const extra = TRANSITION_MONTHS[year];
  if (extra === undefined) return null;
  return { years: baseYears, months: extra };
}

/** Regelaltersgrenze (also the normal age of the 35-year pension). */
export function regularAge(year) { return transition(year, 66, 67); }
/** Besonders langjährig Versicherte (45 years). */
export function longServiceAge(year) { return transition(year, 64, 65); }
/** Schwerbehinderte: normal age and earliest (with deduction). */
export function disabledAge(year) { return transition(year, 64, 65); }
export function disabledEarliestAge(year) { return transition(year, 61, 62); }
/** Langjährig Versicherte: earliest age is 63 for every birth year in scope. */
export const LONG_INSURED_EARLIEST = Object.freeze({ years: 63, months: 0 });

export function ageMonths(age) { return age.years * 12 + age.months; }

function parseIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return null;
  const y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

function toIso(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

/**
 * Day on which the age is completed (BGB §188 Abs. 2/3): the day before the same calendar day
 * `months` later; if that day does not exist in the target month, the last day of that month.
 */
export function ageCompletedOn(birthIso, months) {
  const b = parseIso(birthIso);
  if (!b) return null;
  const total = (b.m - 1) + months;
  const ty = b.y + Math.floor(total / 12);
  const tm = (total % 12) + 1;
  const dim = daysInMonth(ty, tm);
  if (b.d > dim) return toIso(ty, tm, dim);
  const t = new Date(Date.UTC(ty, tm - 1, b.d - 1));
  return toIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

/** Pension start (§99): first day of the month after the month the age is completed. */
export function pensionStart(birthIso, age) {
  const done = ageCompletedOn(birthIso, ageMonths(age));
  if (!done) return null;
  const { y, m } = parseIso(done);
  return m === 12 ? toIso(y + 1, 1, 1) : toIso(y, m + 1, 1);
}

export function roundPct(n) { return Math.round(n * 10) / 10; }

/**
 * Every old-age pension the person can qualify for, given birth date, insured years and
 * recognised severe disability. Returns null when the birth date is invalid or before 1958.
 * @param {{ birthIso: string, insuredYears: number, disabled?: boolean }} input
 */
export function germanRetirementOptions({ birthIso, insuredYears, disabled = false }) {
  const b = parseIso(birthIso);
  if (!b || b.y < MIN_BIRTH_YEAR) return null;
  const years = Math.max(0, Number(insuredYears) || 0);
  const regular = regularAge(b.y);
  const regularStart = pensionStart(birthIso, regular);
  const options = [];

  options.push({
    key: 'regular',
    eligible: years >= 5,
    minYears: 5,
    age: regular,
    start: regularStart,
    deductionPct: 0,
  });

  if (years >= 35) {
    const earliest = LONG_INSURED_EARLIEST;
    const early = ageMonths(regular) - ageMonths(earliest);
    options.push({
      key: 'long-insured',
      eligible: true,
      minYears: 35,
      age: regular,
      start: regularStart,
      earliestAge: earliest,
      earliestStart: pensionStart(birthIso, earliest),
      deductionPct: roundPct(early * EARLY_DEDUCTION_PER_MONTH),
      earlyMonths: early,
    });
  }

  if (years >= 35 && disabled) {
    const normal = disabledAge(b.y);
    const earliest = disabledEarliestAge(b.y);
    const early = ageMonths(normal) - ageMonths(earliest);
    options.push({
      key: 'disabled',
      eligible: true,
      minYears: 35,
      age: normal,
      start: pensionStart(birthIso, normal),
      earliestAge: earliest,
      earliestStart: pensionStart(birthIso, earliest),
      deductionPct: roundPct(early * EARLY_DEDUCTION_PER_MONTH),
      earlyMonths: early,
      // Before the Regelaltersgrenze, so the normal age of this pension is deduction-free only
      // because it is the "maßgebendes niedrigeres Rentenalter" (§77 Abs. 2 Nr. 1).
    });
  }

  if (years >= 45) {
    const age = longServiceAge(b.y);
    options.push({
      key: 'long-service',
      eligible: true,
      minYears: 45,
      age,
      start: pensionStart(birthIso, age),
      deductionPct: 0,
    });
  }

  return { birthYear: b.y, regular, regularStart, options };
}

/** Birth-year table for the page (1958 … 1964+). */
export function birthYearTable() {
  return [1958, 1959, 1960, 1961, 1962, 1963, 1964].map((y) => ({
    year: y,
    regular: regularAge(y),
    longService: longServiceAge(y),
    disabled: disabledAge(y),
    disabledEarliest: disabledEarliestAge(y),
  }));
}

/** "66 سنة و4 أشهر" style label. */
export function ageAr(age) {
  if (!age) return '';
  const y = `${age.years} سنة`;
  if (!age.months) return y;
  const m = age.months === 1 ? 'شهر' : age.months === 2 ? 'شهران' : age.months <= 10 ? `${age.months} أشهر` : `${age.months} شهراً`;
  return `${y} و${m}`;
}

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/** "1 مارس 2031". */
export function dateAr(iso) {
  const p = parseIso(iso);
  return p ? `${p.d} ${MONTHS_AR[p.m - 1]} ${p.y}` : '';
}

/** Whole months from `fromIso` to `toIso` (both first-of-month aware), floored, never negative. */
export function monthsUntil(fromIso, toIso) {
  const a = parseIso(fromIso); const b = parseIso(toIso);
  if (!a || !b) return null;
  let n = (b.y - a.y) * 12 + (b.m - a.m);
  if (b.d < a.d) n -= 1;
  return Math.max(0, n);
}
