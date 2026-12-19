---
paths:
  - src/app/time-now/**
  - src/app/imsakiya/**
  - public/geo/**
  - scripts/audit-geo-snapshots.ts
---

# Geo Page Quality Rules — Empty Page Prevention

## The Problem
City pages (time-now, imsakiya) can appear blank (just navbar + footer) if:
- City record has invalid/null timezone → `Intl.DateTimeFormat` throws during calculation
- City record has wrong lat/lon (e.g. pointing to a different city with the same name)
- City record has `lat: 0, lon: 0` (DB default for missing data)

Google indexes these pages, users click through, and see empty content. This destroys CTR and trust.

## The Three-Layer Fix

### Layer 1 — CI gate: `npm run validate:geo`
Runs `scripts/audit-geo-snapshots.ts` — validates ALL city JSON files in `public/geo/cities/`.
**Added to `ci:check`** — the build fails if any city has:
- Invalid or missing timezone (checked with `new Intl.DateTimeFormat(...)`)
- `lat` outside -90..90 or `lon` outside -180..180
- `lat === 0 && lon === 0` (equator/prime meridian default)
- Missing city_slug or city name

### Layer 2 — Runtime guard: `isRenderableCityData(city)`
Exported from `@/lib/route-param-validation`. Call it in every city page after resolving the city from the DB/snapshot. If it returns false, call `notFound()`.

```js
import { isRouteSlug, isRenderableCityData } from '@/lib/route-param-validation';

// After: if (!city) notFound();
if (!isRenderableCityData(city)) notFound();
```

**Active in:**
- `src/app/time-now/[country]/[city]/page.jsx`
- `src/app/imsakiya/[country]/[city]/page.jsx`

Add to ANY new city page you create.

### Layer 3 — Fix the snapshot directly
When a city has bad data, fix `public/geo/cities/<country>.json` directly. The snapshot is the source of truth when `ENABLE_LIVE_GEO_DB` is not set. Also fix the DB record if possible.

## Known Fixed Issues
| Page | City | Was | Fixed to |
|---|---|---|---|
| /time-now/united-states/philadelphia | Philadelphia | lat 32.77, lon -89.11, tz America/Chicago (Philadelphia, MS) | lat 39.95, lon -75.16, tz America/New_York (Philadelphia, PA) |

**2026-12-18 — homonym audit (21 records).** The Philadelphia fix above had only reached
`public/geo/cities/united-states.json`; the SERVER reads `public/geo/city-search-index.json`, so the
page still showed Mississippi. Audit via `/api/cities-by-country` found 20 more same-name-town records
(Dallas GA, Las Vegas NM, Manhattan KS, Memphis FL, Fresno TX, Oakland TN, Long Beach MS, Cleveland MS,
Nashville NC, Portland TN, Jacksonville AL, Brooklyn MD, Columbus GA, Arlington TN; Brazil Campo
Grande/Boa Vista/Belém; Essen; Depok; Bahçelievler). Now:
- Source of truth for corrections: `src/lib/geo/city-record-fixes.js` (applied at runtime in
  `src/lib/db/queries/cities.ts`, live-DB path included).
- `node scripts/geo/apply-city-record-fixes.mjs` writes the same table into BOTH snapshot files
  (per-country + search index). Run it after any `geo:snapshot` rebuild.
- `validate:geo` cannot catch this class (right country, wrong town). Audit by eye: a big city whose
  coordinates or zone don't match where it really is.

## When You Add a New City Page Type
1. Add `isRenderableCityData(city)` guard right after `if (!city) notFound()`
2. Import from `@/lib/route-param-validation` — never copy the function locally
3. Verify `npm run validate:geo` passes before pushing

## When the Geo Snapshot Needs Updating
1. Edit `public/geo/cities/<country>.json` directly with the correct data
2. Run `npm run validate:geo` to confirm it passes
3. Run `npm run ci:check` before pushing

## Cities vs Countries
Country pages (e.g. `/time-now/[country]`) don't need `isRenderableCityData` since they use capital city data which is more reliable. Apply the guard to leaf city routes only.

## Prerendering priority is global, not per-country (found 2026-07-05)

`generateStaticParams` on `time-now/[country]/[city]` calls `getPriorityCityParams(24)`, which ranks
cities by *global* population/capital status. For a small-but-important market like Saudi Arabia (13
total cities), only Riyadh makes the global top 24 — Jeddah, Makkah, Madinah, Dammam, etc. never get
build-time SSG even though Saudi is the site's #1 revenue market. Use
`getPriorityCountriesCityParams(perCountryLimit)` (in `src/lib/db/queries/cities.ts`) alongside
`getPriorityCityParams` in any new city-leaf `generateStaticParams` — it guarantees every
`PRIORITY_COUNTRY_SLUGS` country gets its own top cities prerendered regardless of global rank. Dedup
by `` `${country}::${city}` `` key when merging the two lists. `getBridgeCityParams` looks like it was
meant to solve this but is dead code (never called anywhere) and wouldn't fully fix it anyway (its
"extra" tier is still globally sorted).

## Sibling-city internal linking (found 2026-07-05)

`/time-now/[country]/[city]/page.jsx` links to ~8 sibling same-country cities via `CountryCitiesGrid` +
`getTopCitiesByCountry` — every new geo leaf page should link sideways to sibling cities in the same
country, not just up to the country hub.
