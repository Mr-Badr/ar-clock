/**
 * Applies src/lib/geo/city-record-fixes.js to the static geo snapshot
 * (public/geo/cities/<country>.json + public/geo/city-search-index.json), so the
 * client-side readers (location picker, search) get the same corrected records as
 * the server, which already applies the fixes at runtime (src/lib/db/queries/cities.ts).
 *
 * Usage: node scripts/geo/apply-city-record-fixes.mjs [--dry]
 * Prints counts only. Idempotent. Keeps each file's existing indentation.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dry = process.argv.includes('--dry');
const { getCityRecordFix, CITY_RECORD_FIX_KEYS } = await import(
  pathToFileURL(path.join(root, 'src/lib/geo/city-record-fixes.js')).href
);
const countries = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/db/fallback/countries.json'), 'utf8'));
const slugByCode = new Map(countries.map((c) => [String(c.country_code).toUpperCase(), c.country_slug || c.slug]));

function patchFile(file) {
  if (!fs.existsSync(file)) return { file, missing: true, changed: 0 };
  const text = fs.readFileSync(file, 'utf8');
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : null;
  if (!list) return { file, skipped: 'not an array', changed: 0 };
  let changed = 0;
  for (const city of list) {
    const code = String(city.country_code || '').toUpperCase();
    const fix = getCityRecordFix(code, city.city_slug);
    if (!fix) continue;
    const before = JSON.stringify([city.lat, city.lon, city.timezone]);
    city.lat = fix.lat;
    city.lon = fix.lon;
    city.timezone = fix.timezone;
    if (fix.name_ar) {
      if ('city_name_ar' in city) city.city_name_ar = fix.name_ar;
      if ('name_ar' in city) city.name_ar = fix.name_ar;
    }
    if (JSON.stringify([city.lat, city.lon, city.timezone]) !== before || fix.name_ar) changed += 1;
  }
  if (changed && !dry) {
    const indentMatch = text.match(/^\[\s*\n(\s+)/);
    const indent = indentMatch ? indentMatch[1].length : 0;
    fs.writeFileSync(file, JSON.stringify(list, null, indent || undefined) + (text.endsWith('\n') ? '\n' : ''));
  }
  return { file: path.relative(root, file), changed };
}

const countryFiles = new Set(
  CITY_RECORD_FIX_KEYS.map((key) => slugByCode.get(key.split(':')[0])).filter(Boolean),
);
const results = [
  ...[...countryFiles].map((slug) => patchFile(path.join(root, 'public/geo/cities', `${slug}.json`))),
  patchFile(path.join(root, 'public/geo/city-search-index.json')),
];
for (const r of results) console.log(`${dry ? '[dry] ' : ''}${r.file}: ${r.missing ? 'missing' : r.skipped || `${r.changed} record(s) fixed`}`);
