/**
 * Arabic display-name corrections for city records whose snapshot/DB name is wrong.
 * Applied in src/lib/db/queries/cities.ts when a record is normalized, so every page
 * (titles, time-now, imsakiya, time-difference) shows the corrected name.
 *
 * The real fix is the source data (public/geo/cities/<country>.json + the DB). Remove an
 * entry once the snapshot carries the right name. Key: `${COUNTRY_CODE}:${city_slug}`.
 */
const CITY_NAME_AR_FIXES = {
  // Snapshot says "رباط"; the capital's name is "الرباط" (DATA_CONCLUSIONS F5, 2026-12-16).
  'MA:rabat': 'الرباط',
};

export function fixCityNameAr(countryCode, citySlug, nameAr) {
  return CITY_NAME_AR_FIXES[`${String(countryCode || '').toUpperCase()}:${citySlug}`] || nameAr;
}
