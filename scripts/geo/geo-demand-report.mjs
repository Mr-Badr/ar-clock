#!/usr/bin/env node
/**
 * Which unpublished (catalog) cities do people actually want? Combines two demand sources and,
 * on request, promotes the winners into the published set.
 *
 *   npm run geo:demand -- --logs=geo-demand.log --gsc=Queries.csv [--min=3] [--promote]
 *
 *   --logs  lines from the server log:  docker logs <app> --since 720h 2>&1 | grep '\[geo-demand\]'
 *           (in-app searches that found the city in the catalog, picker selections, page renders)
 *   --gsc   Search Console "Queries" export: queries mentioning a catalog city by its Arabic or
 *           English name (whole words), weighted by impressions
 *   --min   minimum score to list (default 3)
 *   --promote  append the listed cities to src/lib/geo/data/city-promotions.json (kept apart from
 *           the rule-based city-additions.json, which select-city-additions.mjs rewrites); then run
 *           `node scripts/geo/apply-city-additions.mjs` and `npm run geo:catalog -- --input=…`
 *
 * Score = 1 per in-app search hit + 3 per selection + 1 per page render + impressions / 20.
 * Districts count towards their city. Review the Arabic names before promoting: they are
 * machine-cleaned, and the published name is what Google shows.
 */
import fs from 'node:fs';
import path from 'node:path';

import { normalizePlaceText } from '../../src/lib/geo/search-normalize.js';
import { readCsv } from './lib/city-data.mjs';

const ROOT = process.cwd();
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const minScore = Number(arg('min') || 3);

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/geo/catalog.json'), 'utf8'));
const countries = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/geo/countries.json'), 'utf8'));
const countryByCode = new Map(countries.map((c) => [c.country_code.toUpperCase(), c]));

const rows = new Map();
for (const line of String(catalog.rows || '').split('\n')) {
  if (!line) continue;
  const [cc, slug, nameAr, nameEn, lat, lon, tzIdx, population, parent] = line.split('\t');
  rows.set(`${cc}:${slug}`, { cc, slug, nameAr, nameEn, lat: Number(lat), lon: Number(lon), timezone: catalog.tz[Number(tzIdx)], population: Number(population), parent: parent || null });
}
// Credit a district to its city when that city is itself in the catalog.
const cityKeyOf = (key) => {
  const row = rows.get(key);
  if (!row) return null;
  return row.parent ? (rows.has(`${row.cc}:${row.parent}`) ? `${row.cc}:${row.parent}` : null) : key;
};

const demand = new Map();
const bump = (key, field, amount = 1) => {
  const cityKey = cityKeyOf(key);
  if (!cityKey) return;
  const d = demand.get(cityKey) || { searches: 0, selects: 0, pages: 0, impressions: 0, queries: new Set() };
  d[field] += amount;
  demand.set(cityKey, d);
  return d;
};

const logsPath = arg('logs');
if (logsPath) {
  for (const line of fs.readFileSync(logsPath, 'utf8').split(/\r?\n/)) {
    const at = line.indexOf('[geo-demand] ');
    if (at === -1) continue;
    let event;
    try { event = JSON.parse(line.slice(at + 13)); } catch { continue; }
    if (event.type === 'search') {
      for (const hit of event.catalog || []) bump(String(hit).split('<')[0], 'searches')?.queries.add(event.q);
    } else if (event.type === 'select' && event.published === false) {
      bump(event.key, 'selects')?.queries.add(event.q || '');
    } else if (event.type === 'page') {
      bump(event.key, 'pages');
    }
  }
}

const gscPath = arg('gsc');
if (gscPath) {
  // name → keys (only names of 3+ letters, so common words don't match everything)
  const byName = new Map();
  for (const [key, row] of rows) {
    for (const name of [row.nameAr, row.nameEn]) {
      const n = normalizePlaceText(name || '');
      if (n.replace(/\s/g, '').length < 3) continue;
      const list = byName.get(n) || [];
      list.push(key);
      byName.set(n, list);
    }
  }
  for (const r of readCsv(gscPath)) {
    const query = r['Top queries'] || r.Query || r.query || '';
    const impressions = Number(String(r.Impressions || r.impressions || 0).replace(/,/g, '')) || 0;
    const words = normalizePlaceText(query).split(' ');
    const matched = new Set();
    for (let size = 4; size >= 1; size -= 1) {
      for (let i = 0; i + size <= words.length; i += 1) {
        for (const key of byName.get(words.slice(i, i + size).join(' ')) || []) matched.add(key);
      }
    }
    for (const key of matched) bump(key, 'impressions', impressions)?.queries.add(query);
  }
}

const ranked = [...demand.entries()]
  .map(([key, d]) => ({ key, ...d, score: d.searches + d.selects * 3 + d.pages + d.impressions / 20 }))
  .filter((r) => r.score >= minScore)
  .sort((a, b) => b.score - a.score);

if (!ranked.length) {
  console.log(`No catalog city reached score ${minScore}.${logsPath || gscPath ? '' : ' Pass --logs and/or --gsc.'}`);
  process.exit(0);
}

console.log('score  searches selects pages impr.  city');
for (const r of ranked) {
  const row = rows.get(r.key);
  console.log(`${r.score.toFixed(1).padStart(5)}  ${String(r.searches).padStart(8)} ${String(r.selects).padStart(7)} ${String(r.pages).padStart(5)} ${String(r.impressions).padStart(6)}  ${r.key} ${row.nameAr} / ${row.nameEn}  [${[...r.queries].filter(Boolean).slice(0, 3).join(' | ')}]`);
}

if (process.argv.includes('--promote')) {
  const file = path.join(ROOT, 'src/lib/geo/data/city-promotions.json');
  const additions = JSON.parse(fs.readFileSync(file, 'utf8'));
  const have = new Set(additions.map((a) => `${a.country_code}:${a.city_slug}`));
  let added = 0;
  for (const r of ranked) {
    if (have.has(r.key)) continue;
    const row = rows.get(r.key);
    const country = countryByCode.get(row.cc);
    if (!country) continue;
    additions.push({
      city_slug: row.slug,
      city_name_ar: row.nameAr,
      city_name_en: row.nameEn || null,
      country_slug: country.country_slug,
      country_code: row.cc,
      country_name_ar: country.name_ar,
      country_name_en: country.name_en,
      timezone: row.timezone,
      lat: row.lat,
      lon: row.lon,
      is_capital: false,
      priority: row.population,
      population: row.population,
    });
    added += 1;
  }
  additions.sort((a, b) => a.country_code.localeCompare(b.country_code) || b.population - a.population);
  fs.writeFileSync(file, `[\n${additions.map((a) => `  ${JSON.stringify(a)}`).join(',\n')}\n]\n`);
  console.log(`\npromoted ${added} cities → ${path.relative(ROOT, file)}. Next: node scripts/geo/apply-city-additions.mjs, then rebuild the catalog.`);
}
