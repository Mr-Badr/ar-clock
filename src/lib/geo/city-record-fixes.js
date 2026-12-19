/**
 * Record-level corrections for city snapshot entries that point at the wrong place.
 *
 * Found 2026-12-18 (audit via /api/cities-by-country): the geo import matched some big
 * cities to a same-named small town — e.g. "dallas" was Dallas, Georgia (Eastern time),
 * "las-vegas" was Las Vegas, New Mexico (Mountain time), "manhattan" was Manhattan,
 * Kansas. Pages for those cities showed the wrong local time, sunrise and prayer times.
 *
 * Each fix replaces coordinates/timezone (and name where needed) with the real city.
 * Applied in src/lib/db/queries/cities.ts when a record is normalized, so every server
 * page and /api/cities-by-country (which the client location picker merges last) get it.
 *
 * The real fix is the source data (public/geo + the DB). Remove an entry once the
 * snapshot carries the right record. Key: `${COUNTRY_CODE}:${city_slug}`.
 */
const CITY_RECORD_FIXES = {
  // United States — wrong homonym AND wrong time zone
  'US:philadelphia': { lat: 39.9526, lon: -75.1652, timezone: 'America/New_York' }, // was Philadelphia, MS
  'US:manhattan': { lat: 40.7834, lon: -73.9663, timezone: 'America/New_York' }, // was Manhattan, KS
  'US:dallas': { lat: 32.7767, lon: -96.797, timezone: 'America/Chicago' }, // was Dallas, GA
  'US:jacksonville': { lat: 30.3322, lon: -81.6557, timezone: 'America/New_York' }, // was Jacksonville, AL
  'US:nashville': { lat: 36.1627, lon: -86.7816, timezone: 'America/Chicago' }, // was Nashville, NC
  'US:portland': { lat: 45.5152, lon: -122.6784, timezone: 'America/Los_Angeles' }, // was Portland, TN
  'US:las-vegas': { lat: 36.1699, lon: -115.1398, timezone: 'America/Los_Angeles' }, // was Las Vegas, NM
  'US:memphis': { lat: 35.1495, lon: -90.049, timezone: 'America/Chicago', name_ar: 'ممفيس' }, // was Memphis, FL
  'US:fresno': { lat: 36.7378, lon: -119.7871, timezone: 'America/Los_Angeles' }, // was Fresno, TX
  'US:long-beach': { lat: 33.7701, lon: -118.1937, timezone: 'America/Los_Angeles' }, // was Long Beach, MS
  'US:oakland': { lat: 37.8044, lon: -122.2712, timezone: 'America/Los_Angeles' }, // was Oakland, TN
  'US:cleveland': { lat: 41.4993, lon: -81.6944, timezone: 'America/New_York' }, // was Cleveland, MS
  // United States — wrong homonym, same time zone (coordinates feed sunrise/prayer times)
  'US:arlington': { lat: 32.7357, lon: -97.1081, timezone: 'America/Chicago' }, // was Arlington, TN
  'US:brooklyn': { lat: 40.6501, lon: -73.9496, timezone: 'America/New_York' }, // was Brooklyn, MD
  'US:columbus': { lat: 39.9612, lon: -82.9988, timezone: 'America/New_York' }, // was Columbus, GA
  // Brazil
  'BR:campo-grande': { lat: -20.4697, lon: -54.6201, timezone: 'America/Campo_Grande' }, // was Campo Grande, RN (1 h off)
  'BR:boa-vista': { lat: 2.8235, lon: -60.6758, timezone: 'America/Boa_Vista' }, // was Boa Vista, PB (1 h off)
  'BR:belem': { lat: -1.4558, lon: -48.4902, timezone: 'America/Belem' }, // was Belém, PB
  // Germany
  'DE:essen': { lat: 51.4556, lon: 7.0116, timezone: 'Europe/Berlin' }, // was Essen (Oldenburg)
  // Indonesia
  'ID:depok': { lat: -6.4025, lon: 106.7942, timezone: 'Asia/Jakarta' }, // was Depok, Yogyakarta
  // Turkey
  'TR:bahcelievler': { lat: 41.0026, lon: 28.8597, timezone: 'Europe/Istanbul' }, // was Bahçelievler, Ankara
};

export function getCityRecordFix(countryCode, citySlug) {
  return CITY_RECORD_FIXES[`${String(countryCode || '').toUpperCase()}:${citySlug}`] || null;
}

export const CITY_RECORD_FIX_KEYS = Object.keys(CITY_RECORD_FIXES);

/**
 * Neighborhood records that duplicate their city (same time, same imsakiya).
 * Dropped from every city list/sitemap; next.config.js 301s their URLs to the city.
 */
export const CITY_MERGED_INTO = {
  'LB:ras-bayrut': 'beirut', // Ras Beirut, a Beirut district: duplicate of /lebanon/beirut
};

export function isMergedCity(countryCode, citySlug) {
  return Boolean(CITY_MERGED_INTO[`${String(countryCode || '').toUpperCase()}:${citySlug}`]);
}
