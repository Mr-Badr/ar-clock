import 'server-only'
import type { City, CityParams } from '@/lib/db/types'
import fallback from '@/lib/db/fallback/cities-index.json'
import snapshot from '../../../../public/geo/city-search-index.json'
import { logger } from '@/lib/logger'
import { fixCityNameAr } from '@/lib/geo/city-name-fixes'
import { getCityRecordFix, isMergedCity } from '@/lib/geo/city-record-fixes'
import { PRIORITY_COUNTRY_SLUGS } from '@/lib/db/constants'
import { getCatalogCity } from '@/lib/geo/catalog.server'
import { PLACE_ALIASES } from '@/lib/geo/place-aliases'
import { preparePlace, rankPlaces } from '@/lib/geo/search-engine'
import { normalizePlaceText } from '@/lib/geo/search-normalize'
import countriesSnapshot from '../../../../public/geo/countries.json'
import {
  isLiveGeoDbEnabled,
  loadAllCityParams,
  loadBridgeCityParams,
  loadCitiesByCountry,
  loadCityBySlug,
  loadPriorityCityParams,
  searchCitiesViaLiveSource,
  type LiveSearchableCity,
} from '@/lib/db/live-geo-source'

type SearchResultCountryMeta = {
  country_slug: string
  name_ar: string
  name_en: string
}

type CityParamRow = {
  city_slug: string | null
  country_code: string | null
  countries: { country_slug: string | null } | Array<{ country_slug: string | null }> | null
}

type SearchableCity = LiveSearchableCity & {
  countries?: SearchResultCountryMeta
  country_slug?: string
  country_name_ar?: string
  country_name_en?: string
}

type SnapshotCity = {
  city_slug?: string | null
  city_name_ar?: string | null
  city_name_en?: string | null
  country_slug?: string | null
  country_code?: string | null
  country_name_ar?: string | null
  country_name_en?: string | null
  timezone?: string | null
  lat?: number | string | null
  lon?: number | string | null
  is_capital?: boolean | null
  priority?: number | null
  population?: number | null
}

function normalizeSearchableCity(city: Partial<SearchableCity | SnapshotCity>): SearchableCity | null {
  const snapshotCity = city as Partial<SnapshotCity>
  const searchableCity = city as Partial<SearchableCity>
  const citySlug = String(city.city_slug || '').trim()
  const countryCode = String(city.country_code || '').trim().toUpperCase()
  const countrySlug = String(city.country_slug || '').trim()
  if (isMergedCity(countryCode, citySlug)) return null

  if (!citySlug || !countryCode || !countrySlug) return null

  const nameAr = fixCityNameAr(countryCode, citySlug, String(
    snapshotCity.city_name_ar
    || searchableCity.name_ar
    || snapshotCity.city_name_en
    || searchableCity.name_en
    || citySlug,
  ).trim())
  const nameEn = String(
    snapshotCity.city_name_en
    || searchableCity.name_en
    || '',
  ).trim() || null
  const countryNameAr = String(city.country_name_ar || '').trim()
  const countryNameEn = String(city.country_name_en || '').trim()
  const recordFix = getCityRecordFix(countryCode, citySlug)

  return {
    id: Number((city as SearchableCity).id || 0),
    country_code: countryCode,
    city_slug: citySlug,
    name_ar: recordFix?.name_ar || nameAr,
    name_en: nameEn,
    lat: recordFix ? recordFix.lat : Number(city.lat || 0),
    lon: recordFix ? recordFix.lon : Number(city.lon || 0),
    timezone: recordFix ? recordFix.timezone : String(city.timezone || '').trim(),
    population: Number(city.population || 0),
    priority: Number(city.priority || city.population || 0),
    is_capital: Boolean(city.is_capital),
    // Snapshot rows are the published set: indexed pages, sitemaps, internal links.
    is_published: true,
    country_slug: countrySlug,
    country_name_ar: countryNameAr,
    country_name_en: countryNameEn,
    countries: {
      country_slug: countrySlug,
      name_ar: countryNameAr,
      name_en: countryNameEn,
    },
  }
}

const fallbackCities = [
  ...(snapshot as SnapshotCity[])
    .map(normalizeSearchableCity)
    .filter((city): city is SearchableCity => Boolean(city?.city_slug)),
  ...(fallback as SearchableCity[])
    .map(normalizeSearchableCity)
    .filter((city): city is SearchableCity => Boolean(city?.city_slug)),
]
const GEO_DB_FALLBACK_ENABLED = isLiveGeoDbEnabled()

// Live-DB rows skip normalizeSearchableCity, so the record fixes are applied here too.
function withRecordFix<T extends { country_code?: string | null; city_slug?: string | null }>(city: T): T {
  const fix = city ? getCityRecordFix(city.country_code, city.city_slug) : null
  if (!fix) return city
  return { ...city, lat: fix.lat, lon: fix.lon, timezone: fix.timezone, ...(fix.name_ar ? { name_ar: fix.name_ar } : {}) }
}

function getCityCountrySlug(city: Partial<SearchableCity>) {
  return city.country_slug || city.country_code?.toLowerCase() || ''
}

function sortCities(a: SearchableCity, b: SearchableCity) {
  return Number(Boolean(b.is_capital)) - Number(Boolean(a.is_capital))
    || (b.priority || 0) - (a.priority || 0)
    || (b.population || 0) - (a.population || 0)
    || String(a.name_ar || a.name_en || a.city_slug).localeCompare(
      String(b.name_ar || b.name_en || b.city_slug),
      'ar',
    )
}

function mergeCities(rows: SearchableCity[], countryCode?: string) {
  const normalizedCountryCode = countryCode?.toUpperCase() || null
  const merged = new Map<string, SearchableCity>()

  for (const city of fallbackCities) {
    if (normalizedCountryCode && city.country_code?.toUpperCase() !== normalizedCountryCode) continue
    if (city.city_slug) merged.set(city.city_slug, city)
  }

  for (const city of rows) {
    if (normalizedCountryCode && city.country_code?.toUpperCase() !== normalizedCountryCode) continue
    if (city.city_slug && !isMergedCity(city.country_code, city.city_slug)) merged.set(city.city_slug, withRecordFix(city))
  }

  return Array.from(merged.values()).sort(sortCities)
}

// Kept in sync with RETIRED_COUNTRY_SLUGS in src/lib/db/queries/countries.ts — country-level
// resolution already blocks 'israel', but city-level static params are assembled independently
// here, so the same exclusion needs to be repeated at this funnel too.
const RETIRED_COUNTRY_SLUGS_FOR_CITIES = new Set(['israel'])

function mergeCityParams(rows: CityParams[]) {
  const seen = new Set<string>()
  const merged: CityParams[] = []

  for (const row of rows) {
    const key = `${row.country}::${row.city}`
    if (!row.country || !row.city || seen.has(key) || RETIRED_COUNTRY_SLUGS_FOR_CITIES.has(row.country)) continue
    seen.add(key)
    merged.push(row)
  }

  return merged
}

function getFallbackCitiesByCountry(countryCode: string) {
  return mergeCities([], countryCode)
}

function getFallbackCityBySlug(countryCode: string, citySlug: string) {
  return fallbackCities.find((city) => (
    city.country_code?.toUpperCase() === countryCode.toUpperCase()
    && city.city_slug === citySlug
  )) ?? null
}

function buildFallbackSearchMeta(city: SearchableCity) {
  return {
    country_slug: getCityCountrySlug(city),
    name_ar: city.country_name_ar || '',
    name_en: city.country_name_en || '',
  }
}

async function fetchCitiesByCountryFromDb(countryCode: string) {
  return loadCitiesByCountry(countryCode) as Promise<SearchableCity[]>
}

async function fetchCityBySlugFromDb(countryCode: string, citySlug: string) {
  return loadCityBySlug(countryCode, citySlug) as Promise<SearchableCity | null>
}

async function fetchAllCityParamsFromDb(): Promise<CityParams[]> {
  return loadAllCityParams()
}

function warnCityQueryFallback(reason: string, context: Record<string, unknown>) {
  logger.warn('city-query-fallback', {
    reason,
    ...context,
  })
}

export async function getCitiesByCountry(countryCode: string): Promise<City[]> {
  if (countryCode && countryCode.toUpperCase() === 'IL') return []

  const fallbackRows = getFallbackCitiesByCountry(countryCode)

  if (!GEO_DB_FALLBACK_ENABLED) {
    return fallbackRows as City[]
  }

  try {
    const dbRows = await fetchCitiesByCountryFromDb(countryCode)
    if (dbRows.length > 0) {
      return mergeCities(dbRows, countryCode) as City[]
    }
  } catch (error) {
    warnCityQueryFallback('getCitiesByCountry-error', {
      countryCode,
      error: error instanceof Error ? error.message : String(error),
    })
  }

  return fallbackRows as City[]
}

export async function getTopCitiesByCountry(countryCode: string, limit = 20): Promise<City[]> {
  const cities = await getCitiesByCountry(countryCode)
  return cities.slice(0, limit)
}

/**
 * Resolves a city for a page. Order: published snapshot (no DB needed, fastest), then the live DB
 * when enabled, then the search catalog (src/data/geo/catalog.json). Anything not in the snapshot
 * comes back with `is_published: false`: the page renders for the visitor who searched for it, but
 * with noindex and outside sitemaps/lists, until demand promotes it (scripts/geo/geo-demand-report.mjs).
 */
export async function getCityBySlug(countryCode: string, citySlug: string): Promise<City | null> {
  if (countryCode && countryCode.toUpperCase() === 'IL') return null

  const published = getFallbackCityBySlug(countryCode, citySlug)
  if (published) return published as City

  if (isMergedCity(countryCode, citySlug)) return null

  if (GEO_DB_FALLBACK_ENABLED) {
    try {
      const city = await fetchCityBySlugFromDb(countryCode, citySlug)
      if (city) return { ...(withRecordFix(city) as City), is_published: false } as City
    } catch (error) {
      warnCityQueryFallback('getCityBySlug-error', {
        countryCode,
        citySlug,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  return (await getCatalogCity(countryCode, citySlug)) as City | null
}

export async function getCapitalCity(countryCode: string): Promise<City | null> {
  if (GEO_DB_FALLBACK_ENABLED) {
    try {
      const dbCities = await fetchCitiesByCountryFromDb(countryCode)
      if (dbCities.length > 0) {
        return mergeCities(dbCities, countryCode).find((city) => city.is_capital) as City ?? dbCities[0] as City ?? null
      }
    } catch (error) {
      warnCityQueryFallback('getCapitalCity-error', {
        countryCode,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  const fallbackCapital = getFallbackCitiesByCountry(countryCode).find((city) => city.is_capital)
  if (fallbackCapital) return fallbackCapital as City
  const fallbackFirst = getFallbackCitiesByCountry(countryCode)[0]
  if (fallbackFirst) return fallbackFirst as City
  return null
}

export async function getAllCityParams(): Promise<CityParams[]> {
  const fallbackParams = fallbackCities.map((city) => ({
    country: getCityCountrySlug(city),
    city: city.city_slug,
  }))

  if (!GEO_DB_FALLBACK_ENABLED) {
    return mergeCityParams(fallbackParams)
  }

  try {
    const dbParams = await fetchAllCityParamsFromDb()
    if (dbParams.length > 0) {
      return mergeCityParams(dbParams)
    }
  } catch (error) {
    warnCityQueryFallback('getAllCityParams-error', {
      error: error instanceof Error ? error.message : String(error),
    })
  }

  return mergeCityParams(fallbackParams)
}

export async function getPriorityCityParams(limit = 10): Promise<CityParams[]> {
  if (GEO_DB_FALLBACK_ENABLED) {
    try {
      const dbParams = await loadPriorityCityParams(limit)
      if (dbParams.length > 0) {
        return mergeCityParams(dbParams)
      }
    } catch (error) {
      warnCityQueryFallback('getPriorityCityParams-error', {
        limit,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  const fallbackParams = [...fallbackCities]
    .sort(sortCities)
    .map((city) => ({
      country: getCityCountrySlug(city),
      city: city.city_slug,
    }))

  return mergeCityParams(fallbackParams).slice(0, limit)
}

export async function getBridgeCityParams(extraLimit = 100): Promise<CityParams[]> {
  if (GEO_DB_FALLBACK_ENABLED) {
    try {
      const dbParams = await loadBridgeCityParams(extraLimit)
      if (dbParams.length > 0) {
        return mergeCityParams(dbParams)
      }
    } catch (error) {
      warnCityQueryFallback('getBridgeCityParams-error', {
        extraLimit,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  const capitals = fallbackCities
    .filter((city) => city.is_capital)
    .sort(sortCities)
    .map((city) => ({
      country: getCityCountrySlug(city),
      city: city.city_slug,
    }))

  const extra = fallbackCities
    .filter((city) => !city.is_capital)
    .sort(sortCities)
    .slice(0, extraLimit)
    .map((city) => ({
      country: getCityCountrySlug(city),
      city: city.city_slug,
    }))

  return mergeCityParams([...capitals, ...extra])
}

// Global population/capital-based prerendering (getPriorityCityParams, getBridgeCityParams)
// starves small-but-important Arab/Islamic markets: Saudi Arabia has only 13 cities total, but
// only Riyadh ranks in the global top 24, so Jeddah/Makkah/Madinah/Dammam/etc. never get
// build-time SSG. This guarantees every PRIORITY_COUNTRY_SLUGS country gets its own top cities
// prerendered regardless of global population ranking.
export async function getPriorityCountriesCityParams(perCountryLimit = 15): Promise<CityParams[]> {
  const prioritySlugs = new Set(PRIORITY_COUNTRY_SLUGS)
  const byCountry = new Map<string, SearchableCity[]>()

  for (const city of fallbackCities) {
    const slug = getCityCountrySlug(city)
    if (!prioritySlugs.has(slug)) continue
    const list = byCountry.get(slug)
    if (list) {
      list.push(city)
    } else {
      byCountry.set(slug, [city])
    }
  }

  const params: CityParams[] = []
  for (const [slug, cities] of Array.from(byCountry.entries())) {
    const top = [...cities].sort(sortCities).slice(0, perCountryLimit)
    for (const city of top) {
      params.push({ country: slug, city: city.city_slug })
    }
  }

  return mergeCityParams(params)
}

function normalizeSearchQuery(query: string) {
  return query
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ؤئ]/g, 'ء')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()\[\]"'?:؛،؟]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

type PreparedPlace = { ref: number; keys: string[]; compact: string[]; cc: string; pop: number; capital: boolean }
let publishedSearchEntries: PreparedPlace[] | null = null
let publishedSearchRows: SearchableCity[] = []
let countrySearchKeys: Array<{ code: string; keys: string[] }> | null = null

function getCountrySearchKeys() {
  if (!countrySearchKeys) {
    countrySearchKeys = (countriesSnapshot as Array<{ country_code: string; name_ar?: string; name_en?: string }>)
      .map((c) => ({
        code: String(c.country_code || '').toUpperCase(),
        keys: [c.name_ar, c.name_en].map((n) => normalizePlaceText(n || '')).filter(Boolean),
      }))
  }
  return countrySearchKeys
}

function getPublishedSearchEntries() {
  if (!publishedSearchEntries) {
    const seen = new Set<string>()
    publishedSearchRows = fallbackCities.filter((city) => {
      const key = `${city.country_code}:${city.city_slug}`
      if (seen.has(key) || RETIRED_COUNTRY_SLUGS_FOR_CITIES.has(getCityCountrySlug(city))) return false
      seen.add(key)
      return true
    })
    publishedSearchEntries = publishedSearchRows.map((city, i) => preparePlace(i, {
      names: [
        city.name_ar,
        city.name_en || '',
        ...(PLACE_ALIASES[`${city.country_code}:${city.city_slug}` as keyof typeof PLACE_ALIASES] || []),
      ],
      countryCode: city.country_code,
      population: city.population,
      isCapital: city.is_capital,
    }))
  }
  return { entries: publishedSearchEntries, rows: publishedSearchRows }
}

/** Ranked published cities (shared engine with the browser picker). */
function searchFallbackCities(query: string, limit = 80) {
  if (!query || query.trim().length < 2) return []
  const { entries, rows } = getPublishedSearchEntries()
  return rankPlaces(entries, query, { limit, countries: getCountrySearchKeys() })
    .map(({ ref, typo }) => ({
      ...rows[ref],
      countries: buildFallbackSearchMeta(rows[ref]),
      // Typo-only match: ranked after exact catalog matches by /api/search-city.
      match_typo: typo,
    }))
}

function mergeSearchCityResults(
  primaryRows: SearchableCity[],
  supplementalRows: SearchableCity[],
  limit: number,
) {
  const merged: SearchableCity[] = []
  const seen = new Set<string>()

  for (const row of [...primaryRows, ...supplementalRows]) {
    const key = `${row.country_code}:${row.city_slug}`
    if (!row.city_slug || !row.country_code || seen.has(key)) continue
    seen.add(key)
    merged.push(row)
    if (merged.length >= limit) break
  }

  return merged
}

// Dynamic search — DB-first, with local snapshot support only as a supplement or explicit fallback.
// Published cities first (ranked by the shared engine); live-DB rows only fill the remaining
// slots and are marked unpublished, so search never promotes an unreviewed DB row above a page.
export async function searchCities(query: string, limit = 10): Promise<City[]> {
  const localMatches = searchFallbackCities(query, limit)

  if (!GEO_DB_FALLBACK_ENABLED || localMatches.length >= limit) {
    return localMatches.slice(0, limit) as City[]
  }

  const q = normalizeSearchQuery(query)
  if (q.length < 3) {
    return localMatches as City[]
  }

  const qStripped = q.replace(/(^|\s)\u0627\u0644/g, '$1').trim()

  try {
    const liveRows = await searchCitiesViaLiveSource(q, qStripped, limit)
    const published = new Set(localMatches.map((city) => `${city.country_code}:${city.city_slug}`))
    const extra = (liveRows as SearchableCity[])
      .filter((row) => !published.has(`${row.country_code}:${row.city_slug}`) && !getFallbackCityBySlug(row.country_code, row.city_slug))
      .map((row) => ({ ...row, is_published: false }))
    return mergeSearchCityResults(localMatches, extra, limit) as City[]
  } catch (error) {
    warnCityQueryFallback('searchCities-error', {
      query,
      normalizedQuery: q,
      limit,
      error: error instanceof Error ? error.message : String(error),
    })
  }

  return localMatches.slice(0, limit) as City[]
}
