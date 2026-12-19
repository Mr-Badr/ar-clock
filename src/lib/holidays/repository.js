/**
 * Central runtime repository for holiday/event data.
 *
 * Why this exists:
 * - authored event packages already live in one place:
 *   `src/data/holidays/events/<slug>/`
 * - runtime previously consumed separate generated "events" and "content"
 *   layers, which makes a future CDN/VPS/Postgres move harder
 * - this repository exposes one normalized read boundary now, while keeping
 *   the existing compatibility helpers alive for current callers
 *
 * Current storage mode:
 * - local generated JSON bundle in `src/data/holidays/generated/`
 *
 * Planned future modes:
 * - CDN/VPS-hosted JSON
 * - PostgreSQL-backed delivery
 */

// Memory note (2026-12-16, production OOM investigation): only
// `runtime-records-by-slug.json` is imported for event bodies. `events:build`
// (scripts/generate-events-index.ts) writes every record there with the SAME
// core/content/meta objects it also writes to events-by-slug.json,
// content-by-slug.json and event-meta-by-slug.json. Importing those three as
// well inlined a second ~18 MB copy of all event content into every server
// chunk that touches this module. Measured on the production commit: four
// such chunks loaded at startup, about 51 MB of retained source string each
// plus about 105 MB of parsed JSON per React layer, which pushed the idle heap
// to ~389 MB of the 512 MB --max-old-space-size and let crawler bursts OOM the
// process. Do not re-add those imports here; read through the runtime records.
import generatedAliases from '@/data/holidays/generated/aliases.json';
import generatedAliasMeta from '@/data/holidays/generated/alias-meta.json';
import generatedCanonicalToAliases from '@/data/holidays/generated/canonical-to-aliases.json';
import generatedManifest from '@/data/holidays/generated/manifest.json';
import generatedPublishedEventsBySlug from '@/data/holidays/generated/published-events-by-slug.json';
import { parseRichContent } from '@/lib/event-content/schema';
import { loadSharedJson } from '@/lib/server-json-store';
import { featureFlags } from '@/lib/feature-flags';
import { getHolidayCountryByCode } from '@/lib/holidays/taxonomy';

const PROTECTED_FIELDS = new Set([
  'category',
  '_countryCode',
  'type',
  'slug',
  'id',
  'hijriMonth',
  'hijriDay',
  'month',
  'day',
  'date',
  '__enriched',
]);

const OVERLAY_FIELDS = new Set([
  'seoTitle',
  'description',
  'keywords',
  'quickFacts',
  'countryDates',
  'sources',
  'seoMeta',
]);

const COUNTRY_DISCOVERY_ALIAS_CATEGORIES = new Set([
  'islamic',
  'school',
  'support',
  'business',
]);

function normalizeObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function hasOwnKeys(value) {
  return Object.keys(normalizeObject(value)).length > 0;
}

function mergeKeywords(baseKeywords, overlayKeywords) {
  const merged = [
    ...(Array.isArray(baseKeywords) ? baseKeywords : []),
    ...(Array.isArray(overlayKeywords) ? overlayKeywords : []),
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

  return Array.from(new Set(merged));
}

function applyCountryOverlay(content, countryCode) {
  if (!countryCode) return content;

  const variant = content?.countrySeoVariants?.[countryCode];
  const overlay = content?.countryOverrides?.[countryCode];
  if (!variant && (!overlay || typeof overlay !== 'object')) return content;

  const merged = { ...content };

  if (variant && typeof variant === 'object') {
    if (variant.seoTitle) merged.seoTitle = variant.seoTitle;
    if (variant.description) merged.description = variant.description;
    if (variant.keywords) merged.keywords = mergeKeywords(merged.keywords, variant.keywords);
    if (variant.seoMeta && typeof variant.seoMeta === 'object') {
      merged.seoMeta = {
        ...(merged.seoMeta || {}),
        ...variant.seoMeta,
      };
    }
    if (variant.quickFacts && !overlay?.quickFacts) {
      merged.quickFacts = variant.quickFacts;
    }
  }

  if (overlay && typeof overlay === 'object') {
    for (const key of Object.keys(overlay)) {
      if (!OVERLAY_FIELDS.has(key)) continue;

      if (key === 'keywords') {
        merged.keywords = mergeKeywords(merged.keywords, overlay[key]);
        continue;
      }

      if (key === 'seoMeta' && overlay[key] && typeof overlay[key] === 'object') {
        merged.seoMeta = {
          ...(merged.seoMeta || {}),
          ...overlay[key],
        };
        continue;
      }

      merged[key] = overlay[key];
    }
  }

  return merged;
}

const MANIFEST_EVENTS = Array.isArray(generatedManifest?.events)
  ? generatedManifest.events
  : [];

const MANIFEST_BY_SLUG = new Map(
  MANIFEST_EVENTS
    .filter((row) => row?.slug)
    .map((row) => [row.slug, row]),
);

// Memory fix 2 (2026-12-19): the runtime records (~20 MB, every event body) are no longer
// imported. A static import compiled them into four 20 MB server chunks, each with its own parsed
// copy in the heap. They are now read from disk once per process and shared by every bundle
// (src/lib/server-json-store.js; shipped via outputFileTracingIncludes in next.config.js).
const RAW_RUNTIME_RECORDS_BY_SLUG = normalizeObject(
  loadSharedJson('src/data/holidays/generated/runtime-records-by-slug.json'),
);

function normalizeRuntimeRecord(slug, value) {
  const record = normalizeObject(value);
  const manifestEntry = MANIFEST_BY_SLUG.get(slug) || null;

  return {
    slug,
    core: normalizeObject(record.core),
    content: normalizeObject(record.content),
    meta: normalizeObject(record.meta),
    source: hasOwnKeys(record.source)
      ? record.source
      : manifestEntry
        ? {
            canonicalPath: manifestEntry.canonicalPath || `/holidays/${slug}`,
            canonicalSource: manifestEntry.canonicalSource || 'internal',
            sourceAuthority: manifestEntry.sourceAuthority || null,
            queueOrder: manifestEntry.queueOrder || null,
            authoring: {
              eventDir: manifestEntry.eventDir || null,
              packageFile: manifestEntry.packageFile || null,
              researchFile: manifestEntry.researchFile || null,
              qaFile: manifestEntry.qaFile || null,
            },
            generated: {
              coreBundle: manifestEntry.generatedCoreBundle || null,
              contentBundle: manifestEntry.generatedContentBundle || null,
              runtimeBundle: manifestEntry.generatedRuntimeBundle || null,
            },
            hasResearch: Boolean(manifestEntry.hasResearch),
            hasQa: Boolean(manifestEntry.hasQa),
            lastModified: manifestEntry.lastModified || generatedManifest?.generatedAt || null,
          }
        : {
            canonicalPath: `/holidays/${slug}`,
            canonicalSource: 'internal',
            sourceAuthority: null,
            queueOrder: null,
            authoring: {
              eventDir: null,
              packageFile: null,
              researchFile: null,
              qaFile: null,
            },
            generated: {
              coreBundle: null,
              contentBundle: null,
              runtimeBundle: null,
            },
            hasResearch: false,
            hasQa: false,
            lastModified: generatedManifest?.generatedAt || null,
          },
  };
}

const NORMALIZED_RUNTIME_RECORDS_BY_SLUG = Object.fromEntries(
  Object.entries(RAW_RUNTIME_RECORDS_BY_SLUG)
    .map(([slug, value]) => [slug, normalizeRuntimeRecord(slug, value)]),
);

const PUBLISHED_CANONICAL_SLUG_SET = new Set(
  Object.keys(normalizeObject(generatedPublishedEventsBySlug)),
);

export const ALL_CANONICAL_HOLIDAY_RECORDS = Object.values(NORMALIZED_RUNTIME_RECORDS_BY_SLUG);
export const ACTIVE_CANONICAL_HOLIDAY_RECORDS = featureFlags.eventsPublishedOnly
  ? ALL_CANONICAL_HOLIDAY_RECORDS.filter((record) => PUBLISHED_CANONICAL_SLUG_SET.has(record.slug))
  : ALL_CANONICAL_HOLIDAY_RECORDS;

const ACTIVE_CANONICAL_RECORDS_BY_SLUG = Object.fromEntries(
  ACTIVE_CANONICAL_HOLIDAY_RECORDS.map((record) => [record.slug, record]),
);

export const ALL_CANONICAL_HOLIDAY_EVENTS = ALL_CANONICAL_HOLIDAY_RECORDS
  .map((record) => record.core)
  .filter((value) => value?.slug);

export const ACTIVE_CANONICAL_HOLIDAY_EVENTS = ACTIVE_CANONICAL_HOLIDAY_RECORDS
  .map((record) => record.core)
  .filter((value) => value?.slug);

export const ALL_CANONICAL_HOLIDAY_SLUGS = ALL_CANONICAL_HOLIDAY_EVENTS.map((event) => event.slug);
export const ACTIVE_CANONICAL_HOLIDAY_SLUGS = ACTIVE_CANONICAL_HOLIDAY_EVENTS.map((event) => event.slug);

const ALIAS_TO_CANONICAL = normalizeObject(generatedAliases);
const ALIAS_META_BY_SLUG = normalizeObject(generatedAliasMeta);
const CANONICAL_TO_ALIASES = normalizeObject(generatedCanonicalToAliases);

export const ALL_ALIAS_HOLIDAY_SLUGS = Object.keys(ALIAS_TO_CANONICAL).filter((slug) => {
  const canonicalSlug = ALIAS_TO_CANONICAL?.[slug];
  return Boolean(canonicalSlug && ACTIVE_CANONICAL_RECORDS_BY_SLUG[canonicalSlug]);
});

export const ALL_ROUTE_HOLIDAY_SLUGS = [
  ...ACTIVE_CANONICAL_HOLIDAY_SLUGS,
  ...ALL_ALIAS_HOLIDAY_SLUGS,
];

export function getHolidayAliasMeta(slug) {
  return ALIAS_META_BY_SLUG?.[slug] || null;
}

export function getAliasesForCanonicalHoliday(slug) {
  return CANONICAL_TO_ALIASES?.[slug] || [];
}

export function resolveHolidaySlug(slug) {
  if (!slug) return null;

  if (ACTIVE_CANONICAL_RECORDS_BY_SLUG[slug]) {
    return {
      requestedSlug: slug,
      canonicalSlug: slug,
      isAlias: false,
      countryCode: null,
    };
  }

  const canonicalSlug = ALIAS_TO_CANONICAL?.[slug];
  if (!canonicalSlug) return null;

  const aliasMeta = getHolidayAliasMeta(slug);
  const canonicalAvailable =
    ACTIVE_CANONICAL_RECORDS_BY_SLUG[canonicalSlug] ||
    NORMALIZED_RUNTIME_RECORDS_BY_SLUG[canonicalSlug] ||
    null;
  if (!canonicalAvailable) return null;

  return {
    requestedSlug: slug,
    canonicalSlug,
    isAlias: true,
    countryCode: aliasMeta?.countryCode || null,
  };
}

export function getHolidayMeta(slug) {
  const resolved = resolveHolidaySlug(slug);
  const canonicalSlug = resolved?.canonicalSlug || slug;
  return NORMALIZED_RUNTIME_RECORDS_BY_SLUG?.[canonicalSlug]?.meta || null;
}

export function getCanonicalHolidayRecord(slug) {
  return NORMALIZED_RUNTIME_RECORDS_BY_SLUG?.[slug] || null;
}

export function getHolidaySource(slug) {
  const resolved = resolveHolidaySlug(slug);
  const canonicalSlug = resolved?.canonicalSlug || slug;
  return NORMALIZED_RUNTIME_RECORDS_BY_SLUG?.[canonicalSlug]?.source || null;
}

function getCanonicalRawRichContent(slug) {
  const generatedContent = NORMALIZED_RUNTIME_RECORDS_BY_SLUG?.[slug]?.content || null;
  if (featureFlags.eventsShardIndex && generatedContent) return generatedContent;
  return generatedContent || {};
}

export function getHolidayRichContent(slug) {
  const resolved = resolveHolidaySlug(slug);
  const canonicalSlug = resolved?.canonicalSlug || slug;
  const raw = getCanonicalRawRichContent(canonicalSlug);
  if (!raw || typeof raw !== 'object') return {};

  const parsed = featureFlags.holidaysNewContentResolver
    ? parseRichContent(slug, raw)
    : { content: raw, flags: { hasHardcodedYear: false, isValid: true } };

  const withOverlay = applyCountryOverlay(parsed.content, resolved?.countryCode || null);
  const safe = { ...withOverlay, __contentFlags: parsed.flags };
  for (const field of PROTECTED_FIELDS) {
    delete safe[field];
  }
  delete safe.countryOverrides;
  delete safe.countrySeoVariants;
  return safe;
}

export function getHolidayCoreEventBySlug(slug) {
  const resolved = resolveHolidaySlug(slug);
  if (!resolved) return null;

  const base =
    ACTIVE_CANONICAL_RECORDS_BY_SLUG[resolved.canonicalSlug]?.core ||
    NORMALIZED_RUNTIME_RECORDS_BY_SLUG[resolved.canonicalSlug]?.core ||
    null;
  if (!base) return null;

  return {
    ...base,
    __requestedSlug: resolved.requestedSlug,
    __canonicalSlug: resolved.canonicalSlug,
    __isAlias: resolved.isAlias,
    __aliasCountryCode: resolved.countryCode,
  };
}

export function getHolidayRuntimeRecord(slug) {
  const resolved = resolveHolidaySlug(slug);
  if (!resolved) return null;

  const canonicalRecord =
    ACTIVE_CANONICAL_RECORDS_BY_SLUG[resolved.canonicalSlug] ||
    NORMALIZED_RUNTIME_RECORDS_BY_SLUG[resolved.canonicalSlug] ||
    null;
  if (!canonicalRecord?.core) return null;

  return {
    requestedSlug: resolved.requestedSlug,
    canonicalSlug: resolved.canonicalSlug,
    isAlias: resolved.isAlias,
    countryCode: resolved.countryCode,
    aliases: getAliasesForCanonicalHoliday(resolved.canonicalSlug),
    core: canonicalRecord.core,
    content: getHolidayRichContent(slug),
    meta: canonicalRecord.meta || null,
    source: canonicalRecord.source || null,
  };
}

function buildRouteEvent(baseEvent, routeSlug, countryCode = null) {
  return {
    ...baseEvent,
    slug: routeSlug,
    __requestedSlug: routeSlug,
    __canonicalSlug: baseEvent.slug,
    __isAlias: routeSlug !== baseEvent.slug,
    __aliasCountryCode: routeSlug !== baseEvent.slug ? countryCode : null,
    _countryCode: routeSlug !== baseEvent.slug
      ? countryCode
      : (baseEvent._countryCode || null),
  };
}

function shouldIncludeCountryAliasInDiscovery(event, options) {
  if (options?.includeCountrySeoAliases) return true;
  return COUNTRY_DISCOVERY_ALIAS_CATEGORIES.has(event?.category || '');
}

export function getListableHolidayEvents(options = {}) {
  const requestedCountryCode = String(options.countryCode || '').trim().toLowerCase();
  if (!requestedCountryCode || requestedCountryCode === 'all') {
    return ACTIVE_CANONICAL_HOLIDAY_EVENTS.map((event) => (
      buildRouteEvent(event, event.slug, event._countryCode || null)
    ));
  }

  const validCountryCode = getHolidayCountryByCode(requestedCountryCode)?.code || requestedCountryCode;
  const results = [];
  const seen = new Set();

  const pushUnique = (event) => {
    if (!event?.slug || seen.has(event.slug)) return;
    seen.add(event.slug);
    results.push(event);
  };

  for (const event of ACTIVE_CANONICAL_HOLIDAY_EVENTS) {
    if (event._countryCode) {
      if (event._countryCode === validCountryCode) {
        pushUnique(buildRouteEvent(event, event.slug, event._countryCode));
      }
      continue;
    }

    const aliasSlug = getAliasesForCanonicalHoliday(event.slug).find(
      (slug) => getHolidayAliasMeta(slug)?.countryCode === validCountryCode,
    );

    if (aliasSlug) {
      if (shouldIncludeCountryAliasInDiscovery(event, options)) {
        pushUnique(buildRouteEvent(event, aliasSlug, validCountryCode));
      }
    }
  }

  return results;
}
