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
  // 2026-12-19: names Arab readers search for (missing article, diacritics, Persian letters,
  // archaic forms). Found while these cities became link labels on every pair page.
  'EG:suez': 'السويس',
  'SD:khartoum': 'الخرطوم',
  'JO:zarqa': 'الزرقاء',
  'SY:latakia': 'اللاذقية',
  'IQ:basrah': 'البصرة',
  'LY:tripoli': 'طرابلس',
  'KW:al-ahmadi': 'الأحمدي',
  'AE:sharjah': 'الشارقة',
  'OM:seeb': 'السيب',
  'DE:koeln': 'كولونيا',
  'IN:hyderabad': 'حيدر آباد',
  'BR:salvador': 'سالفادور',
  'IT:palermo': 'باليرمو',
  'TR:gaziantep': 'غازي عنتاب',
};

// Wikipedia-style disambiguation suffixes leaked into some names ("ممفيس (توضيح)").
const DISAMBIGUATION_RE = /\s*\(توضيح\)\s*$/;

export function fixCityNameAr(countryCode, citySlug, nameAr) {
  const fixed = CITY_NAME_AR_FIXES[`${String(countryCode || '').toUpperCase()}:${citySlug}`] || nameAr;
  return typeof fixed === 'string' ? fixed.replace(DISAMBIGUATION_RE, '') : fixed;
}
