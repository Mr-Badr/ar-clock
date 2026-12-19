#!/usr/bin/env node
/**
 * Builds the search CATALOG: every usable city in the VPS import that is not published.
 *
 *   node scripts/geo/build-geo-catalog.mjs --input=D:/MiqatonaDev/geo/cities.csv
 *
 * Published cities (public/geo snapshot) have indexed pages and sitemap entries. Catalog cities do
 * not: they are found by the site search and open a page rendered on demand with noindex, and every
 * search hit / visit is logged as demand. Cities with demand get promoted into the published set
 * (scripts/geo/geo-demand-report.mjs → select/apply), so the site only publishes what people look for.
 *
 * Output (server-only, loaded lazily, never shipped to the browser):
 *   src/data/geo/catalog.json        { tz: [...], rows: "<tsv lines>" }
 *       line = cc \t slug \t nameAr \t nameEn \t lat \t lon \t tzIndex \t population \t parentSlug
 *       parentSlug set = a district of a bigger city (Nasr City → Cairo): search sends it to the parent
 *   src/data/geo/catalog-keys.json   { countrySlug: "slug slug …" }  (proxy route whitelist)
 */
import fs from 'node:fs';
import path from 'node:path';

import { EXCLUDE, FORCE_INCLUDE, absorbRadiusKm, km, readCsv, resolveArabicName } from './lib/city-data.mjs';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'src/data/geo');
const RETIRED_COUNTRY_CODES = new Set(['IL']);
const CELL = 0.5; // degrees; absorb radii are ≤ 30 km, so a 3×3 cell neighbourhood is enough

const inputArg = process.argv.find((a) => a.startsWith('--input='));
if (!inputArg) {
  console.error('Usage: node scripts/geo/build-geo-catalog.mjs --input=/path/to/cities.csv');
  process.exit(1);
}

const csv = readCsv(inputArg.slice('--input='.length));
const countries = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/geo/countries.json'), 'utf8'));
const published = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/geo/city-search-index.json'), 'utf8'));

const slugByCode = new Map(countries.map((c) => [c.country_code.toUpperCase(), c.country_slug]));
const publishedKeys = new Set(published.map((c) => `${c.country_code}:${c.city_slug}`));

const cellKey = (lat, lon) => `${Math.floor(lat / CELL)}:${Math.floor(lon / CELL)}`;
function addToGrid(grid, item) {
  const key = cellKey(item.lat, item.lon);
  const list = grid.get(key) || [];
  list.push(item);
  grid.set(key, list);
}
function findAnchor(grid, point, population) {
  const ci = Math.floor(point.lat / CELL);
  const cj = Math.floor(point.lon / CELL);
  let best = null;
  for (let i = ci - 1; i <= ci + 1; i += 1) {
    for (let j = cj - 1; j <= cj + 1; j += 1) {
      for (const anchor of grid.get(`${i}:${j}`) || []) {
        if (anchor.population < population) continue;
        const d = km(point, anchor);
        if (d < absorbRadiusKm(anchor.population) && (!best || anchor.population > best.population)) best = anchor;
      }
    }
  }
  return best;
}

const byCountry = new Map();
for (const row of csv) {
  const cc = String(row.country_code || '').toUpperCase();
  if (RETIRED_COUNTRY_CODES.has(cc) || !slugByCode.has(cc)) continue;
  const list = byCountry.get(cc) || [];
  list.push(row);
  byCountry.set(cc, list);
}

const tz = [];
const tzIndex = new Map();
const lines = [];
const keys = {};
const stats = { cities: 0, districts: 0, badName: 0, excluded: 0 };

for (const [cc, rows] of [...byCountry.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  const countrySlug = slugByCode.get(cc);
  const grid = new Map();
  for (const c of published.filter((p) => p.country_code === cc)) {
    addToGrid(grid, { lat: Number(c.lat), lon: Number(c.lon), population: Number(c.population || 0), slug: c.city_slug });
  }

  rows.sort((a, b) => Number(b.population) - Number(a.population));
  for (const r of rows) {
    const key = `${cc}:${r.city_slug}`;
    if (publishedKeys.has(key)) continue;
    if (EXCLUDE.has(key)) { stats.excluded += 1; continue; }
    const lat = Number(r.lat);
    const lon = Number(r.lon);
    const population = Number(r.population) || 0;
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !r.timezone) continue;

    const nameAr = resolveArabicName(cc, r.city_slug, r.name_ar);
    if (!nameAr) { stats.badName += 1; continue; }

    const anchor = FORCE_INCLUDE.has(key) ? null : findAnchor(grid, { lat, lon }, population);
    if (!tzIndex.has(r.timezone)) { tzIndex.set(r.timezone, tz.length); tz.push(r.timezone); }
    const clean = (v) => String(v ?? '').replace(/[\t\n\r]/g, ' ').trim();
    lines.push([
      cc, r.city_slug, clean(nameAr), clean(r.name_en), lat.toFixed(4), lon.toFixed(4),
      tzIndex.get(r.timezone), population, anchor ? anchor.slug : '',
    ].join('\t'));

    if (anchor) {
      stats.districts += 1;
    } else {
      stats.cities += 1;
      addToGrid(grid, { lat, lon, population, slug: r.city_slug });
      keys[countrySlug] = keys[countrySlug] ? `${keys[countrySlug]} ${r.city_slug}` : r.city_slug;
    }
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'catalog.json'), `${JSON.stringify({ tz, rows: lines.join('\n') })}\n`);
fs.writeFileSync(path.join(OUT_DIR, 'catalog-keys.json'), `${JSON.stringify(keys)}\n`);

const size = (f) => `${(fs.statSync(path.join(OUT_DIR, f)).size / 1024 / 1024).toFixed(2)} MB`;
console.log(`catalog: ${stats.cities} cities + ${stats.districts} districts (→ parent city); skipped ${stats.badName} unusable names, ${stats.excluded} excluded`);
console.log(`catalog.json ${size('catalog.json')}, catalog-keys.json ${size('catalog-keys.json')}`);
