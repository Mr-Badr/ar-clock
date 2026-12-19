#!/usr/bin/env node
/**
 * Writes public/geo/search-index.v2.json: the compact index the city picker downloads.
 *
 *   node scripts/geo/build-search-index.mjs
 *
 * Same cities as public/geo/city-search-index.json (published only), with the display-name fixes
 * and search aliases already applied, and without the fields search never uses (coordinates,
 * repeated country names). About a fifth of the old file's size, so search opens fast on phones.
 *
 * Shape: { v: 2, countries: [[slug, code, nameAr, nameEn]], tz: [...],
 *          cities: [[slug, countryIndex, nameAr, nameEn, tzIndex, population, isCapital(0|1), aliases[]?]] }
 * Decoded by src/lib/location-picker.client.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { fixCityNameAr } from '../../src/lib/geo/city-name-fixes.js';
import { getCityRecordFix, isMergedCity } from '../../src/lib/geo/city-record-fixes.js';
import { PLACE_ALIASES } from '../../src/lib/geo/place-aliases.js';

const RETIRED_COUNTRY_SLUGS = new Set(['israel']);

export function buildSearchIndex(root = process.cwd()) {
  const geo = path.join(root, 'public/geo');
  const cities = JSON.parse(fs.readFileSync(path.join(geo, 'city-search-index.json'), 'utf8'));
  const countries = JSON.parse(fs.readFileSync(path.join(geo, 'countries.json'), 'utf8'))
    .filter((c) => !RETIRED_COUNTRY_SLUGS.has(c.country_slug));

  const countryIndex = new Map();
  const countryRows = [];
  for (const c of countries) {
    countryIndex.set(c.country_slug, countryRows.length);
    countryRows.push([c.country_slug, c.country_code, c.name_ar || '', c.name_en || '']);
  }

  const tz = [];
  const tzIndex = new Map();
  const seen = new Set();
  const cityRows = [];
  for (const c of cities) {
    const cc = String(c.country_code || '').toUpperCase();
    if (!c.city_slug || !countryIndex.has(c.country_slug) || isMergedCity(cc, c.city_slug)) continue;
    const key = `${cc}:${c.city_slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const fix = getCityRecordFix(cc, c.city_slug);
    const timezone = fix?.timezone || c.timezone;
    if (!tzIndex.has(timezone)) { tzIndex.set(timezone, tz.length); tz.push(timezone); }
    const nameAr = fix?.name_ar || fixCityNameAr(cc, c.city_slug, c.city_name_ar || c.city_name_en || c.city_slug);
    const row = [
      c.city_slug, countryIndex.get(c.country_slug), nameAr, c.city_name_en || '',
      tzIndex.get(timezone), Number(c.population || 0), c.is_capital ? 1 : 0,
    ];
    if (PLACE_ALIASES[key]?.length) row.push(PLACE_ALIASES[key]);
    cityRows.push(row);
  }

  const out = path.join(geo, 'search-index.v2.json');
  fs.writeFileSync(out, `${JSON.stringify({ v: 2, countries: countryRows, tz, cities: cityRows })}\n`);
  return { out, cities: cityRows.length, countries: countryRows.length, bytes: fs.statSync(out).size };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const r = buildSearchIndex();
  console.log(`search-index.v2.json: ${r.cities} cities, ${r.countries} countries, ${(r.bytes / 1024).toFixed(0)} KB`);
}
