// Official statutory minimum wages for the diaspora minimum-wage pages
// (/tools/international-benefits/minimum-wage-*). Every figure here is the legal number from the
// cited source — never an estimate or a forecast. Pages pick "current" and "next" from today's
// date, so a figure that is already enacted (e.g. Germany 2027) switches on its own on 1 January.
//
// Yearly upkeep:
// - Germany: the Mindestlohnkommission decides by 30 June every two years (next: June 2027, for
//   2028+); the government then issues a Mindestlohnanpassungsverordnung. Add the new entries to
//   DE_MIN_WAGE and DE_MINIJOB_LIMIT (limit = hourly × 130 / 3, rounded up, SGB IV §8(1a)).
// - Turkey: the Asgari Ücret Tespit Komisyonu announces in late December (sometimes also July).
//   Add the entry to TR_MIN_WAGE from the Resmî Gazete / ÇSGB table and clear TR_PENDING.

/** Germany, gross € per hour, MiLoG + Mindestlohnanpassungsverordnungen (MiLoV 1–5). */
export const DE_MIN_WAGE = Object.freeze([
  { from: '2015-01-01', hourly: 8.5 },
  { from: '2017-01-01', hourly: 8.84 },
  { from: '2019-01-01', hourly: 9.19 },
  { from: '2020-01-01', hourly: 9.35 },
  { from: '2021-01-01', hourly: 9.5 },
  { from: '2021-07-01', hourly: 9.6 },
  { from: '2022-01-01', hourly: 9.82 },
  { from: '2022-07-01', hourly: 10.45 },
  { from: '2022-10-01', hourly: 12.0 },
  { from: '2024-01-01', hourly: 12.41 },
  { from: '2025-01-01', hourly: 12.82 },
  { from: '2026-01-01', hourly: 13.9 },
  { from: '2027-01-01', hourly: 14.6 },
]);

/** Minijob monthly earnings limit (Geringfügigkeitsgrenze), € — tied to the minimum wage since Oct 2022. */
export const DE_MINIJOB_LIMIT = Object.freeze([
  { from: '2022-10-01', monthly: 520 },
  { from: '2024-01-01', monthly: 538 },
  { from: '2025-01-01', monthly: 556 },
  { from: '2026-01-01', monthly: 603 },
  { from: '2027-01-01', monthly: 633 },
]);

/** Midijob (Übergangsbereich) upper limit, € per month (unchanged since 2023). */
export const DE_MIDIJOB_UPPER = 2000;

/** Turkey, TL per month (gross = brüt, net = after 14% SGK + 1% unemployment; income + stamp tax exempt since 2022). */
export const TR_MIN_WAGE = Object.freeze([
  { from: '2023-01-01', gross: 10008.0, net: 8506.8 },
  { from: '2023-07-01', gross: 13414.5, net: 11402.32 },
  { from: '2024-01-01', gross: 20002.5, net: 17002.12 },
  { from: '2025-01-01', gross: 26005.5, net: 22104.67 },
  { from: '2026-01-01', gross: 33030.0, net: 28075.5 },
]);

/**
 * The figure being negotiated right now, or null. While set, the Turkey page says the new
 * figure is not announced yet (the commission met on 9 and 15 Dec 2026).
 */
export const TR_PENDING = Object.freeze({ year: 2027, expected: 'قبل نهاية ديسمبر 2026' });

/** Employee deductions on the Turkish minimum wage (SGK işçi payı 14% + işsizlik 1%). */
export const TR_EMPLOYEE_DEDUCTION_RATE = 0.15;

/** Turkish practice: daily wage = monthly / 30, hourly = monthly / 225 (45-hour week × 30/7 ≈ 225 h). */
export const TR_DAYS_PER_MONTH = 30;
export const TR_HOURS_PER_MONTH = 225;

/**
 * Netherlands, gross € per hour by age (wettelijk minimumloon; hourly-only since 1 Jan 2024).
 * Indexed twice a year, 1 January and 1 July (rijksoverheid.nl "Bedragen minimumloon <year>").
 * Pre-2026 entries carry the 21+ figure only (history chart).
 */
export const NL_MIN_WAGE = Object.freeze([
  { from: '2024-01-01', bands: { '21+': 13.27 } },
  { from: '2024-07-01', bands: { '21+': 13.68 } },
  { from: '2025-01-01', bands: { '21+': 14.06 } },
  { from: '2025-07-01', bands: { '21+': 14.4 } },
  { from: '2026-01-01', bands: { '21+': 14.71, 20: 11.77, 19: 8.83, 18: 7.36, 17: 5.81, 16: 5.07, 15: 4.41 } },
  { from: '2026-07-01', bands: { '21+': 14.99, 20: 11.99, 19: 8.99, 18: 7.5, 17: 5.92, 16: 5.17, 15: 4.5 } },
  { from: '2027-01-01', bands: { '21+': 15.29, 20: 13.38, 19: 11.47, 18: 9.56, 17: 7.65, 16: 6.12, 15: 4.59 } },
]);

/**
 * United Kingdom, £ per hour by age band (National Living Wage = 21+ since April 2024; before
 * that 23+). Changes every 1 April (gov.uk/national-minimum-wage-rates; April 2027 rates
 * announced 28 Oct 2026). Pre-2025 entries carry the NLW only (history chart).
 */
export const UK_MIN_WAGE = Object.freeze([
  { from: '2021-04-01', bands: { '21+': 8.91 } },
  { from: '2022-04-01', bands: { '21+': 9.5 } },
  { from: '2023-04-01', bands: { '21+': 10.42 } },
  { from: '2024-04-01', bands: { '21+': 11.44 } },
  { from: '2025-04-01', bands: { '21+': 12.21, '18-20': 10.0, '16-17': 7.55, apprentice: 7.55 } },
  { from: '2026-04-01', bands: { '21+': 12.71, '18-20': 10.85, '16-17': 8.0, apprentice: 8.0 } },
  { from: '2027-04-01', bands: { '21+': 13.21, '18-20': 11.27, '16-17': 8.31, apprentice: 8.31 } },
]);

/** Average weeks per month (52 / 12), the standard German conversion from weekly hours. */
export const WEEKS_PER_MONTH = 52 / 12;

function isoDay(nowMs) {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** { current, next, previous } entries of a dated table for a given moment. */
export function pickByDate(table, nowMs) {
  const today = isoDay(nowMs);
  let currentIndex = -1;
  table.forEach((entry, index) => {
    if (entry.from <= today) currentIndex = index;
  });
  return {
    current: currentIndex >= 0 ? table[currentIndex] : null,
    previous: currentIndex > 0 ? table[currentIndex - 1] : null,
    next: table[currentIndex + 1] || null,
    today,
  };
}

export function yearOf(entry) {
  return entry ? Number(entry.from.slice(0, 4)) : null;
}

/** Round to cents (half away from zero) without float drift. */
export function roundCents(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Monthly gross for an hourly wage and weekly hours (52/12 weeks a month). */
export function monthlyFromHourly(hourly, weeklyHours) {
  return roundCents(hourly * weeklyHours * WEEKS_PER_MONTH);
}

/** Maximum weekly hours on a Minijob at a given hourly wage without passing the monthly limit. */
export function minijobMaxWeeklyHours(hourly, monthlyLimit) {
  return Math.floor((monthlyLimit / (hourly * WEEKS_PER_MONTH)) * 10) / 10;
}

/** Germany job type for a monthly gross: minijob | midijob | regular. */
export function germanJobType(monthlyGross, minijobLimit, midijobUpper = DE_MIDIJOB_UPPER) {
  if (monthlyGross <= minijobLimit) return 'minijob';
  if (monthlyGross <= midijobUpper) return 'midijob';
  return 'regular';
}

/** Turkish net from gross (minimum-wage case only: no income or stamp tax). Truncated to the kuruş, as in the official tables. */
export function turkeyNetFromGross(gross) {
  return Math.floor(gross * (1 - TR_EMPLOYEE_DEDUCTION_RATE) * 100 + 1e-6) / 100;
}

/** Percentage change between two figures, one decimal. */
export function percentChange(from, to) {
  if (!from) return null;
  return Math.round(((to - from) / from) * 1000) / 10;
}

/** "10 ساعات" / "20 ساعة" — Arabic noun agreement for a count of hours (3–10 plural, else singular). */
export function hoursAr(n) {
  const whole = Number.isInteger(n);
  return `${n} ${whole && n >= 3 && n <= 10 ? 'ساعات' : 'ساعة'}`;
}

/** "2,530.67" — Latin digits, comma thousands, always two decimals. */
export function formatMoney(value) {
  return Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Year shown in the Turkey title: the pending year while negotiations run, else the latest figure. */
export function turkeyHeadlineYear() {
  return TR_PENDING ? TR_PENDING.year : yearOf(TR_MIN_WAGE[TR_MIN_WAGE.length - 1]);
}

/** Year shown in the Germany title: the latest enacted figure. */
export function germanyHeadlineYear() {
  return yearOf(DE_MIN_WAGE[DE_MIN_WAGE.length - 1]);
}
