import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { getCityBySlug, searchCities } from '@/lib/db/queries/cities';
import { getCatalogCity, searchCatalog } from '@/lib/geo/catalog.server';
import { isMergedCity } from '@/lib/geo/city-record-fixes';
import { normalizePlaceText } from '@/lib/geo/search-normalize';

const topKeys = async (query: string, n = 1) =>
  (await searchCities(query, 5)).slice(0, n).map((c) => `${c.country_code}:${c.city_slug}`);

test('Arabic spelling variants normalise to the same text', () => {
  assert.equal(normalizePlaceText('الإسكندرية'), normalizePlaceText('اسكندريه'));
  assert.equal(normalizePlaceText('مكّة المكرّمة'), normalizePlaceText('مكه المكرمه'));
  assert.equal(normalizePlaceText('Fès'), 'fes');
  assert.equal(normalizePlaceText('گيلان'), normalizePlaceText('كيلان'));
});

test('published search: aliases, no-space forms, typos, English, country in query', async () => {
  assert.deepEqual(await topKeys('كازابلانكا'), ['MA:casablanca']);
  assert.deepEqual(await topKeys('ابوظبي'), ['AE:abu-dhabi']);
  assert.deepEqual(await topKeys('الاسكندريا'), ['EG:alexandria']);
  assert.deepEqual(await topKeys('new york'), ['US:new-york-city']);
  assert.deepEqual(await topKeys('سطيف'), ['DZ:setif']);
  assert.deepEqual(await topKeys('طرابلس ليبيا'), ['LY:tripoli']);
  assert.deepEqual(await topKeys('طرابلس لبنان'), ['LB:tripoli']);
  assert.deepEqual(await topKeys('مكة'), ['SA:makkah']);
});

test('published cities resolve as published; catalog cities resolve unpublished; districts do not get pages', async () => {
  const setif = await getCityBySlug('DZ', 'setif');
  assert.equal(setif?.is_published, true);

  const catalogRow = JSON.parse(readFileSync('src/data/geo/catalog.json', 'utf8')).rows
    .split('\n')
    .map((line: string) => line.split('\t'))
    .find((cols: string[]) => cols[0] === 'DZ' && !cols[8]);
  assert.ok(catalogRow, 'catalog has an Algerian city');
  const catalogCity = await getCityBySlug('DZ', catalogRow[1]);
  assert.equal(catalogCity?.is_published, false);
  assert.equal(catalogCity?.name_ar, catalogRow[2]);

  assert.equal(await getCatalogCity('DZ', 'bab-ezzouar'), null, 'Bab Ezzouar is a district of Algiers');
  assert.equal(await getCityBySlug('XX', 'not-a-city'), null);
});

test('catalog search sends a district to its city', async () => {
  const hits = await searchCatalog('باب الزوار', { limit: 3 });
  const district = hits.find((h) => h.district);
  assert.equal(district?.district?.parentSlug, 'algiers');
});

test('compact browser index lists every published city', () => {
  const full = JSON.parse(readFileSync('public/geo/city-search-index.json', 'utf8'));
  const compact = JSON.parse(readFileSync('public/geo/search-index.v2.json', 'utf8'));
  const expected = full.filter((c: { country_code: string; city_slug: string; country_slug: string }) =>
    c.country_slug !== 'israel' && !isMergedCity(c.country_code, c.city_slug)).length;
  assert.equal(compact.v, 2);
  assert.equal(compact.cities.length, expected);
});
