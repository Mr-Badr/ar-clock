/**
 * src/lib/event-cache.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Centralized caching for event meta resolution
 * Prevents duplicate processing of the same event across multiple components.
 *
 * NOTE: TTL-based expiry via Date.now() is intentionally omitted here.
 * Next.js 15+ forbids calling Date.now() in a Server Component before
 * accessing dynamic data (headers/cookies/fetch), which would trigger a
 * prerender error. Page-level freshness is handled by ISR revalidation
 * instead. This cache acts as a per-request deduplication store only.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { _resolveEventMetaInternal } from './holidays-engine';
import { logEvent } from '@/lib/observability';

// In-memory dedup cache for event meta (no TTL — ISR handles freshness).
//
// Bounded LRU (2026-12-16, production OOM investigation): this Map lives for
// the whole server process, not one request. Unbounded, it kept one fully
// token-resolved content object (~13K chars on average) per holiday route and
// per target date, about 79 MB for a crawl of all 3,204 holiday routes, and it
// never shrank. 500 entries still covers every event the /holidays index
// annotates in a single render; an evicted entry is only recomputed (pure
// function), never wrong.
const EVENT_META_CACHE_MAX_ENTRIES = 500;
const eventMetaCache = new Map();

function rememberEventMeta(cacheKey, meta) {
  eventMetaCache.set(cacheKey, meta);
  while (eventMetaCache.size > EVENT_META_CACHE_MAX_ENTRIES) {
    eventMetaCache.delete(eventMetaCache.keys().next().value);
  }
}

/**
 * Get cached event meta or compute and cache it
 * @param {Object} event - The event object
 * @param {Date} targetDate - The target date for the event
 * @param {number|null} overrideHijriYear - Optional Hijri year override
 * @returns {Object} The resolved event meta
 */
export function getCachedEventMeta(event, targetDate, overrideHijriYear = null) {
  const requestedSlug = event?.__requestedSlug || event?.slug || 'unknown';
  const canonicalSlug = event?.__canonicalSlug || event?.slug || 'unknown';
  const countryCode = event?.__aliasCountryCode || event?._countryCode || 'global';
  const cacheKey = `${requestedSlug}|${canonicalSlug}|${countryCode}|${targetDate.getTime()}-${overrideHijriYear || 'auto'}`;

  // Return cached result if available
  if (eventMetaCache.has(cacheKey)) {
    logEvent('event-meta-cache-hit', { slug: event.slug });
    const cached = eventMetaCache.get(cacheKey);
    // Refresh recency so the LRU evicts the least recently used entry.
    eventMetaCache.delete(cacheKey);
    eventMetaCache.set(cacheKey, cached);
    return cached;
  }

  // Compute the meta using the internal function
  logEvent('event-meta-cache-miss', { slug: event.slug });
  const meta = _resolveEventMetaInternal(event, targetDate, overrideHijriYear);

  // Cache the result (bounded)
  rememberEventMeta(cacheKey, meta);

  return meta;
}

/**
 * Clear the entire event meta cache
 * Useful for testing or when data changes
 */
export function clearEventMetaCache() {
  eventMetaCache.clear();
}

/**
 * Clear cache for a specific event
 * @param {string} slug - The event slug
 */
export function clearEventCache(slug) {
  for (const key of eventMetaCache.keys()) {
    const [requestedSlug, canonicalSlug] = String(key).split('|');
    if (requestedSlug === slug || canonicalSlug === slug) {
      eventMetaCache.delete(key);
    }
  }
}

/**
 * Get cache statistics
 * @returns {Object} Cache statistics
 */
export function getCacheStats() {
  return {
    size: eventMetaCache.size,
    keys: Array.from(eventMetaCache.keys())
  };
}
