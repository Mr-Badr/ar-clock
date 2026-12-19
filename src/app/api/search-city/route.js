import { z } from 'zod';

import { getCityBySlug, searchCities as dbSearchCities } from '@/lib/db/queries/cities';
import { searchCatalog } from '@/lib/geo/catalog.server';
import { logGeoDemand } from '@/lib/geo/demand-log.server';

import { json, parseSearchParams, withApiHandler } from '@/lib/api/route-utils';

const querySchema = z.object({
  q: z.string().trim().max(80).optional().default(''),
  limit: z.coerce.number().int().min(1).max(10).optional().default(10),
});

const CITY_SEARCH_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
};

function citySearchJson(data) {
  return json(data, {
    headers: CITY_SEARCH_CACHE_HEADERS,
  });
}

function normalizeCity(city, extra = {}) {
  return {
    city_slug: city.city_slug,
    // Server city records carry name_ar/name_en; snapshot-shaped rows carry city_name_*.
    city_name_ar: city.city_name_ar || city.name_ar,
    city_name_en: city.city_name_en || city.name_en || null,
    country_slug: city.country_slug || city.countries?.country_slug || city.country_code,
    country_code: city.country_code,
    country_name_ar: city.country_name_ar || city.countries?.name_ar || '',
    timezone: city.timezone,
    lat: city.lat,
    lon: city.lon,
    is_capital: city.is_capital,
    population: city.population || 0,
    is_published: city.is_published !== false,
    match_typo: Boolean(city.match_typo) || undefined,
    ...extra,
  };
}

/**
 * City search for the picker. Published cities first (same ranking as the browser), then the
 * catalog of unpublished cities, so a town without a page yet still answers the search (its page
 * renders noindex) and the search is logged as demand for publishing it. District names resolve
 * to their city ("مدينة نصر" → القاهرة).
 */
export const GET = withApiHandler(
  '/api/search-city',
  async ({ request }) => {
    const { q: query, limit } = parseSearchParams(request, querySchema);

    if (!query || query.length < 2) {
      return citySearchJson([]);
    }

    const published = await dbSearchCities(query, limit);
    // Real name matches first, then catalog matches, then published typo-only matches
    // ("فرندة" must find Frenda before Girona/جرندة).
    const results = published.filter((city) => !city.match_typo).map((city) => normalizeCity(city));
    const typoResults = published.filter((city) => city.match_typo).map((city) => normalizeCity(city));
    const seen = new Set(published.map((city) => `${city.country_code}:${city.city_slug}`));
    const catalogKeys = [];

    if (results.length < limit && query.length >= 3) {
      const hits = await searchCatalog(query, { limit: limit - results.length + 2 });
      for (const hit of hits) {
        if (results.length >= limit) break;
        let row = null;
        if (hit.city) {
          row = normalizeCity(hit.city);
        } else if (hit.district) {
          const parent = await getCityBySlug(hit.district.countryCode, hit.district.parentSlug);
          if (parent) row = normalizeCity(parent, { via_name_ar: hit.district.nameAr });
        }
        if (!row) continue;
        const key = `${row.country_code}:${row.city_slug}`;
        if (seen.has(key) && !row.via_name_ar) continue;
        seen.add(key);
        results.push(row);
        catalogKeys.push(row.via_name_ar ? `${key}<${hit.district.nameAr}` : key);
      }
    }

    const strongPublished = published.length - typoResults.length;
    if (strongPublished === 0 || catalogKeys.length > 0) {
      logGeoDemand({ type: 'search', q: query, published: strongPublished, catalog: catalogKeys });
    }

    const resultKeys = new Set(results.map((city) => `${city.country_code}:${city.city_slug}:${city.via_name_ar || ''}`));
    const tail = typoResults.filter((city) => !resultKeys.has(`${city.country_code}:${city.city_slug}:`));
    return citySearchJson([...results, ...tail].slice(0, limit));
  },
  {
    rateLimit: {
      key: 'search-city',
      limit: 120,
      windowMs: 60_000,
    },
  },
);
