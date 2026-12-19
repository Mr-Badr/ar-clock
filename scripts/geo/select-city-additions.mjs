#!/usr/bin/env node
/**
 * Picks the cities to add to the public geo snapshot from the full import CSV on the VPS
 * (/opt/miqatona/imports/cities.csv, 63,982 rows; the snapshot only carried 1,389, so e.g. Algeria
 * had 3 cities while "امساكية رمضان سطيف 2026" is a live Google suggestion).
 *
 *   node scripts/geo/select-city-additions.mjs --input=D:/MiqatonaDev/geo/cities.csv
 *
 * Output: src/lib/geo/data/city-additions.json (review it), plus a reject report on stdout.
 * Then: node scripts/geo/apply-city-additions.mjs  (folds the file into public/geo).
 *
 * Rules
 *  - thresholds by Arabic search demand (COUNTRY_RULES);
 *  - no neighbourhoods: a candidate within RADIUS(km) of a bigger city already kept is dropped
 *    (radius grows with the bigger city's size: Bab Ezzouar → Algiers, Dubai Marina → Dubai,
 *    Paris arrondissements, London boroughs, Istanbul districts);
 *  - Arabic names: diacritics / direction marks stripped, admin prefixes removed, NAME_OVERRIDES
 *    applied, machine transliterations and Latin-script names rejected.
 */
import fs from 'node:fs';
import path from 'node:path';

import {
  ADMIN_NAME, EXCLUDE, FORCE_INCLUDE, LATIN, MACHINE, NAME_OVERRIDES,
  absorbRadiusKm, cleanArabic, km, readCsv,
} from './lib/city-data.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'src/lib/geo/data/city-additions.json');
const INDEX = path.join(ROOT, 'public/geo/city-search-index.json');

const ARAB_LARGE = ['DZ', 'EG', 'MA', 'SA', 'IQ', 'SD', 'SY', 'TN', 'LY'];
const ARAB_SMALL = ['AE', 'KW', 'QA', 'BH', 'OM', 'JO', 'LB', 'YE', 'MR', 'PS'];
const COUNTRY_RULES = new Map([
  ...ARAB_LARGE.map((cc) => [cc, 50000]),
  ...ARAB_SMALL.map((cc) => [cc, 20000]),
  ['FR', 50000],
  ...['DE', 'ES', 'IT', 'GB', 'BE', 'NL', 'SE', 'AT', 'CH', 'DK', 'NO', 'TR', 'US', 'CA', 'AU'].map((cc) => [cc, 100000]),
  ['MY', 200000],
]);


const inputArg = process.argv.find((a) => a.startsWith('--input='));
if (!inputArg) {
  console.error('Usage: node scripts/geo/select-city-additions.mjs --input=/path/to/cities.csv');
  process.exit(1);
}

const csv = readCsv(inputArg.slice('--input='.length));
// Baseline = the snapshot WITHOUT this script's own earlier output, so a re-run re-selects the same
// cities (and picks up rule changes) instead of seeing them as "already there" and writing [].
const previousAdditions = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : [];
const previousKeys = new Set(previousAdditions.map((c) => `${c.country_code}:${c.city_slug}`));
const index = JSON.parse(fs.readFileSync(INDEX, 'utf8'))
  .filter((c) => !previousKeys.has(`${c.country_code}:${c.city_slug}`));
const have = new Set(index.map((c) => `${c.country_code}:${c.city_slug}`));
const countryMeta = new Map();
for (const c of index) {
  if (!countryMeta.has(c.country_code)) {
    countryMeta.set(c.country_code, {
      country_slug: c.country_slug, country_name_ar: c.country_name_ar, country_name_en: c.country_name_en,
    });
  }
}

const additions = [];
const rejects = { neighbourhood: [], name: [], duplicateName: [] };

for (const [cc, minPop] of COUNTRY_RULES) {
  const meta = countryMeta.get(cc);
  if (!meta) continue;
  // Everything kept so far for this country (existing cities count as "bigger" anchors).
  const kept = index.filter((c) => c.country_code === cc)
    .map((c) => ({ lat: Number(c.lat), lon: Number(c.lon), population: Number(c.population || 0), slug: c.city_slug, nameAr: c.city_name_ar }));
  const usedNames = new Set(kept.map((c) => c.nameAr));
  const candidates = csv
    .filter((r) => r.country_code === cc && Number(r.population) >= minPop && !have.has(`${cc}:${r.city_slug}`))
    .sort((a, b) => Number(b.population) - Number(a.population));

  for (const r of candidates) {
    const point = { lat: Number(r.lat), lon: Number(r.lon) };
    if (EXCLUDE.has(`${cc}:${r.city_slug}`)) continue;
    const anchor = FORCE_INCLUDE.has(`${cc}:${r.city_slug}`) ? null : kept.find((k) => k.population >= Number(r.population) && km(point, k) < absorbRadiusKm(k.population));
    if (anchor) { rejects.neighbourhood.push(`${cc}:${r.city_slug} → ${anchor.slug}`); continue; }

    const key = `${cc}:${r.city_slug}`;
    const nameAr = NAME_OVERRIDES[key] || cleanArabic(r.name_ar);
    if (!NAME_OVERRIDES[key] && (!nameAr || LATIN.test(nameAr) || MACHINE.test(nameAr) || ADMIN_NAME.test(nameAr))) {
      rejects.name.push(`${key}=${r.name_ar}`);
      continue;
    }
    if (usedNames.has(nameAr)) { rejects.duplicateName.push(`${key}=${nameAr}`); continue; }

    usedNames.add(nameAr);
    kept.push({ ...point, population: Number(r.population), slug: r.city_slug, nameAr });
    additions.push({
      city_slug: r.city_slug,
      city_name_ar: nameAr,
      city_name_en: r.name_en || null,
      country_slug: meta.country_slug,
      country_code: cc,
      country_name_ar: meta.country_name_ar,
      country_name_en: meta.country_name_en,
      timezone: r.timezone,
      lat: Number(r.lat),
      lon: Number(r.lon),
      is_capital: false,
      priority: Number(r.priority || r.population || 0),
      population: Number(r.population || 0),
    });
  }
}

additions.sort((a, b) => a.country_code.localeCompare(b.country_code) || b.population - a.population);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `[\n${additions.map((r) => `  ${JSON.stringify(r)}`).join(',\n')}\n]\n`);

const perCountry = {};
for (const a of additions) perCountry[a.country_code] = (perCountry[a.country_code] || 0) + 1;
console.log(`additions: ${additions.length} → ${path.relative(ROOT, OUT)}`);
console.log(Object.entries(perCountry).map(([k, v]) => `${k}:${v}`).join(' '));
console.log(`rejected — neighbourhood: ${rejects.neighbourhood.length}, name: ${rejects.name.length}, duplicate name: ${rejects.duplicateName.length}`);
if (process.argv.includes('--verbose')) {
  for (const [kind, list] of Object.entries(rejects)) console.log(`\n${kind}:\n${list.join('\n')}`);
}
