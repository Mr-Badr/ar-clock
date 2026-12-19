#!/usr/bin/env node
/**
 * Folds src/lib/geo/data/city-additions.json (select-city-additions.mjs) and city-promotions.json
 * (geo-demand-report.mjs --promote) into the static
 * geo snapshot that production serves (public/geo/city-search-index.json, public/geo/cities/<country>.json,
 * public/geo/manifest.json cityCount), and writes an idempotent SQL file so the VPS `cities` table
 * can carry the same rows:
 *
 *   node scripts/geo/apply-city-additions.mjs [--sql=D:/MiqatonaDev/geo/city-additions.sql]
 *
 * Re-running is safe: rows already in a file (same city_slug) are left as they are.
 * The snapshot generator (scripts/generate-geo-snapshot.ts) also reads city-additions.json, so a
 * later `npm run geo:snapshot` keeps these cities.
 */
import fs from 'node:fs';
import path from 'node:path';

import { buildSearchIndex } from './build-search-index.mjs';

const ROOT = process.cwd();
const GEO = path.join(ROOT, 'public/geo');
// Rule-based picks (select-city-additions.mjs) + demand-based promotions (geo-demand-report.mjs).
const readList = (name) => {
  const file = path.join(ROOT, 'src/lib/geo/data', name);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};
const additions = [...readList('city-additions.json'), ...readList('city-promotions.json')];

// Same order as generate-geo-snapshot.ts sortCities.
function sortCities(a, b) {
  return Number(Boolean(b.is_capital)) - Number(Boolean(a.is_capital))
    || (b.priority || 0) - (a.priority || 0)
    || (b.population || 0) - (a.population || 0)
    || String(a.city_name_ar || a.city_slug).localeCompare(String(b.city_name_ar || b.city_slug), 'ar');
}

function readJson(file) {
  const text = fs.readFileSync(file, 'utf8');
  return { data: JSON.parse(text), trailingNewline: text.endsWith('\n') };
}

function writeJson(file, data, trailingNewline = true) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + (trailingNewline ? '\n' : ''));
}

function mergeInto(list, rows) {
  const have = new Set(list.map((c) => `${c.country_code}:${c.city_slug}`));
  const fresh = rows.filter((r) => !have.has(`${r.country_code}:${r.city_slug}`));
  return { merged: [...list, ...fresh].sort(sortCities), added: fresh.length };
}

// 1. Search index
const indexFile = path.join(GEO, 'city-search-index.json');
const index = readJson(indexFile);
const indexResult = mergeInto(index.data, additions);
writeJson(indexFile, indexResult.merged, index.trailingNewline);

// 2. Per-country files
const byCountry = new Map();
for (const row of additions) {
  const list = byCountry.get(row.country_slug) || [];
  list.push(row);
  byCountry.set(row.country_slug, list);
}
let countryAdded = 0;
for (const [countrySlug, rows] of byCountry) {
  const file = path.join(GEO, 'cities', `${countrySlug}.json`);
  const current = fs.existsSync(file) ? readJson(file) : { data: [], trailingNewline: true };
  const result = mergeInto(current.data, rows);
  countryAdded += result.added;
  writeJson(file, result.merged, current.trailingNewline);
}

// 3. Manifest count
const manifestFile = path.join(GEO, 'manifest.json');
const manifest = readJson(manifestFile);
manifest.data.cityCount = indexResult.merged.length;
writeJson(manifestFile, manifest.data, manifest.trailingNewline);

// 4. SQL for the VPS DB (no unique key on (country_code, city_slug), so guard with NOT EXISTS).
const sqlArg = process.argv.find((a) => a.startsWith('--sql='));
if (sqlArg) {
  const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
  const lines = ['BEGIN;'];
  for (const r of additions) {
    lines.push(
      'INSERT INTO cities (country_code, city_slug, name_en, name_ar, lat, lon, timezone, population, priority, is_capital) '
      + `SELECT ${q(r.country_code)}, ${q(r.city_slug)}, ${q(r.city_name_en)}, ${q(r.city_name_ar)}, ${Number(r.lat)}, ${Number(r.lon)}, `
      + `${q(r.timezone)}, ${Math.round(r.population)}, ${Math.round(r.priority)}, ${r.is_capital ? 'TRUE' : 'FALSE'} `
      + `WHERE NOT EXISTS (SELECT 1 FROM cities WHERE country_code = ${q(r.country_code)} AND city_slug = ${q(r.city_slug)});`,
    );
  }
  lines.push('COMMIT;', '');
  const sqlFile = sqlArg.slice('--sql='.length);
  fs.mkdirSync(path.dirname(sqlFile), { recursive: true });
  fs.writeFileSync(sqlFile, lines.join('\n'));
  console.log(`sql: ${additions.length} guarded inserts → ${sqlFile}`);
}

// 5. Compact browser search index (public/geo/search-index.v2.json)
const compact = buildSearchIndex(ROOT);
console.log(`search-index.v2.json: ${compact.cities} cities`);

console.log(`search index: +${indexResult.added} (total ${indexResult.merged.length}); country files: +${countryAdded} across ${byCountry.size} countries`);
