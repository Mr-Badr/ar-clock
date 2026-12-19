#!/usr/bin/env node
/**
 * Builds the time-difference index set from a Search Console "Pages" export filtered to
 * /time-difference/ (Performance → Pages → Export → Pages.csv).
 *
 *   node scripts/seo/build-time-difference-search-pairs.mjs --input=/path/to/Pages.csv
 *
 * Output: src/lib/seo/data/time-difference-search-pairs.json
 *   - pairs: [from, to, impressions] — one direction per city pair (the one Google showed more),
 *            only cities that exist in public/geo/city-search-index.json.
 *   - hubs:  { countrySlug: segment } — one city per country that appears in the export: the
 *            capital, unless another city got more than twice its impressions (Dubai, Istanbul,
 *            New York, Casablanca...).
 *
 * Re-run with a fresh export every few months; pairs that start earning impressions join the set.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const inputArg = process.argv.find((a) => a.startsWith('--input='));
if (!inputArg) {
  console.error('Usage: node scripts/seo/build-time-difference-search-pairs.mjs --input=Pages.csv');
  process.exit(1);
}
const inputPath = inputArg.slice('--input='.length);

// Segments folded into another city (keep in step with CITY_MERGED_INTO in
// src/lib/geo/city-record-fixes.js — their old URLs 301 to the target).
const MERGED_SEGMENTS = { 'lebanon-ras-bayrut': 'lebanon-beirut' };

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/geo/city-search-index.json'), 'utf8'));
const citiesBySegment = new Map(index.map((c) => [`${c.country_slug}-${c.city_slug}`, c]));

const lines = fs.readFileSync(inputPath, 'utf8').trim().split(/\r?\n/).slice(1);
const directed = new Map();
let skipped = 0;
for (const line of lines) {
  const [url, , impressions] = line.split(',');
  const m = url?.match(/\/time-difference\/([^/?#]+)\/([^/?#]+)\/?$/);
  if (!m) continue;
  const from = MERGED_SEGMENTS[m[1]] || m[1];
  const to = MERGED_SEGMENTS[m[2]] || m[2];
  if (from === to || !citiesBySegment.has(from) || !citiesBySegment.has(to)) {
    skipped += 1;
    continue;
  }
  const key = `${from}/${to}`;
  directed.set(key, (directed.get(key) || 0) + (Number(impressions) || 0));
}

// One direction per unordered pair: the one with more impressions (the other canonicalises to it).
const byPair = new Map();
for (const [key, imp] of directed) {
  const [from, to] = key.split('/');
  const unordered = [from, to].sort().join('|');
  const current = byPair.get(unordered);
  const total = (current?.total || 0) + imp;
  if (!current || imp > current.imp) byPair.set(unordered, { from, to, imp, total });
  else current.total = total;
}
const pairs = [...byPair.values()]
  .sort((a, b) => b.total - a.total)
  .map(({ from, to, total }) => [from, to, total]);

// Hub city per country.
const cityImpressions = new Map();
for (const [key, imp] of directed) {
  for (const seg of key.split('/')) cityImpressions.set(seg, (cityImpressions.get(seg) || 0) + imp);
}
const byCountry = new Map();
for (const [seg, imp] of cityImpressions) {
  const city = citiesBySegment.get(seg);
  const list = byCountry.get(city.country_slug) || [];
  list.push({ seg, imp, isCapital: Boolean(city.is_capital) });
  byCountry.set(city.country_slug, list);
}
const hubs = {};
for (const [country, list] of [...byCountry].sort(([a], [b]) => a.localeCompare(b))) {
  list.sort((a, b) => b.imp - a.imp);
  const top = list[0];
  const capital = list.find((c) => c.isCapital);
  hubs[country] = capital && capital.imp * 2 >= top.imp ? capital.seg : top.seg;
}

const out = {
  source: path.basename(inputPath),
  generatedFrom: 'Search Console Pages export filtered to /time-difference/',
  pairs,
  hubs,
};
const outPath = path.join(ROOT, 'src/lib/seo/data/time-difference-search-pairs.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const body = [
  '{',
  `  "source": ${JSON.stringify(out.source)},`,
  `  "generatedFrom": ${JSON.stringify(out.generatedFrom)},`,
  '  "pairs": [',
  pairs.map((p) => `    ${JSON.stringify(p)}`).join(',\n'),
  '  ],',
  `  "hubs": ${JSON.stringify(hubs, null, 4).replace(/\n}/, '\n  }')}`,
  '}',
].join('\n');
fs.writeFileSync(outPath, `${body}\n`);
console.log(`pairs: ${pairs.length} (from ${directed.size} directed URLs, ${skipped} skipped) · hubs: ${Object.keys(hubs).length}`);
console.log(Object.entries(hubs).map(([c, s]) => `${c}→${s}`).join('  '));
