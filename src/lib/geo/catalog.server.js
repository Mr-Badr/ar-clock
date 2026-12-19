import 'server-only';

import countries from '../../../public/geo/countries.json';
import { preparePlace, rankPlaces } from './search-engine';
import { normalizePlaceText } from './search-normalize';
import { readServerJson } from '@/lib/server-json-store';

/**
 * The search CATALOG: usable cities from the VPS import that are not published (see
 * scripts/geo/build-geo-catalog.mjs). Never read by sitemaps, lists or internal links; only by
 * the site search, by on-demand city pages (rendered noindex) and by the demand log.
 *
 * Works without the database: the data is a file shipped with the server, read from disk on the
 * first catalog lookup (pages that never touch the catalog never load it), then kept in memory
 * once for the whole process.
 */

const countryByCode = new Map(countries.map((c) => [String(c.country_code).toUpperCase(), c]));

// Memory (2026-12-19): read from disk and shared through globalThis, so the whole process holds
// ONE parsed catalog. A dynamic import() compiled the 4.7 MB file into a chunk per React layer,
// each keeping its own source string and its own rows. Shipped via outputFileTracingIncludes.
const CATALOG_KEY = Symbol.for('miqatona.geoCatalog.v1');

async function loadCatalog() {
  if (!globalThis[CATALOG_KEY]) {
    globalThis[CATALOG_KEY] = Promise.resolve()
      .then(() => {
        const data = readServerJson('src/data/geo/catalog.json');
        const tz = Array.isArray(data.tz) ? data.tz : [];
        const rows = [];
        const byKey = new Map();
        for (const line of String(data.rows || '').split('\n')) {
          if (!line) continue;
          const [cc, slug, nameAr, nameEn, lat, lon, tzIdx, population, parent] = line.split('\t');
          const row = {
            cc, slug, nameAr, nameEn,
            lat: Number(lat), lon: Number(lon),
            timezone: tz[Number(tzIdx)] || '',
            population: Number(population) || 0,
            parent: parent || null,
          };
          rows.push(row);
          byKey.set(`${cc}:${slug}`, row);
        }
        return { rows, byKey, entries: null };
      })
      .catch((error) => {
        globalThis[CATALOG_KEY] = null;
        throw error;
      });
  }
  return globalThis[CATALOG_KEY];
}

function toCity(row) {
  const country = countryByCode.get(row.cc);
  if (!country) return null;
  return {
    id: 0,
    country_code: row.cc,
    city_slug: row.slug,
    name_ar: row.nameAr,
    name_en: row.nameEn || null,
    lat: row.lat,
    lon: row.lon,
    timezone: row.timezone,
    population: row.population,
    priority: row.population,
    is_capital: false,
    is_published: false,
    country_slug: country.country_slug,
    country_name_ar: country.name_ar || '',
    country_name_en: country.name_en || '',
    countries: { country_slug: country.country_slug, name_ar: country.name_ar || '', name_en: country.name_en || '' },
  };
}

/** A catalog city that can have its own (noindex) page. Districts return null. */
export async function getCatalogCity(countryCode, citySlug) {
  try {
    const { byKey } = await loadCatalog();
    const row = byKey.get(`${String(countryCode || '').toUpperCase()}:${citySlug}`);
    if (!row || row.parent) return null;
    return toCity(row);
  } catch {
    return null;
  }
}

// Country names as the search engine expects them, for "طرابلس ليبيا"-style queries.
let countryKeys = null;
export function getCountrySearchKeys() {
  if (!countryKeys) {
    countryKeys = countries.map((c) => ({
      code: String(c.country_code).toUpperCase(),
      keys: [c.name_ar, c.name_en].map((n) => normalizePlaceText(n || '')).filter(Boolean),
    }));
  }
  return countryKeys;
}

/**
 * Ranked catalog matches. District hits come back as `via` on their parent city when the parent
 * is in the catalog, or as `{ parentSlug }` for the caller to resolve against published cities.
 */
export async function searchCatalog(query, { limit = 6, countryCode = null } = {}) {
  let catalog;
  try {
    catalog = await loadCatalog();
  } catch {
    return [];
  }
  if (!catalog.entries) {
    catalog.entries = catalog.rows.map((row, i) => preparePlace(i, {
      names: [row.nameAr, row.nameEn],
      countryCode: row.cc,
      population: row.population,
    }));
  }
  // Catalog names are machine-cleaned, so no typo matching here: only real name matches surface.
  const hits = rankPlaces(catalog.entries, query, {
    limit, countryCode, countries: getCountrySearchKeys(), typo: false,
  });
  return hits.map(({ ref, score }) => {
    const row = catalog.rows[ref];
    return {
      score,
      city: row.parent ? null : toCity(row),
      district: row.parent ? { nameAr: row.nameAr, countryCode: row.cc, parentSlug: row.parent } : null,
    };
  });
}
