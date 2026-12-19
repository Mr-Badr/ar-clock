/**
 * Indexing + preferred direction for time-difference pair pages.
 *
 * Every pair of two real, distinct cities is indexable (owner rule 2026-12-19: pages without
 * impressions get improved, not noindexed). What we DO consolidate is direction: A→B and B→A are
 * the same answer, and a Search Console export (Sep–Dec 2026, /time-difference/) showed 187 pairs
 * indexed in both directions competing for one query (Cairo→New York 15.7k impressions vs New
 * York→Cairo 4.2k). So each pair has one preferred direction; the other canonicalises to it.
 *
 * Preferred direction:
 *   1. pairs with search data (`data/time-difference-search-pairs.json`, built by
 *      scripts/seo/build-time-difference-search-pairs.mjs): the direction Google showed more;
 *   2. otherwise the Arab side first; between two Arab countries, the one listed first in
 *      PRIORITY_COUNTRY_SLUGS; otherwise alphabetical.
 *
 * The searched pairs + one hub pair per two countries with demand form the "strong" set: listed
 * first in the sitemap, prerendered at build time.
 */
import searchPairs from './data/time-difference-search-pairs.json';
import { PRIORITY_COUNTRY_SLUGS } from '@/lib/db/constants';

const PRIORITY_RANK = new Map(PRIORITY_COUNTRY_SLUGS.map((slug, index) => [slug, index]));

function normalize(segment) {
  return String(segment || '').trim().toLowerCase();
}

function priorityRankOfSegment(segment) {
  for (const [slug, rank] of PRIORITY_RANK) {
    if (segment.startsWith(`${slug}-`)) return rank;
  }
  return null;
}

/** Rule-based direction for pairs without search data: true when `a` should come first. */
function ruleSaysFirst(a, b) {
  const rankA = priorityRankOfSegment(a);
  const rankB = priorityRankOfSegment(b);
  if (rankA !== null && rankB === null) return true;
  if (rankA === null && rankB !== null) return false;
  if (rankA !== null && rankB !== null && rankA !== rankB) return rankA < rankB;
  return a <= b;
}

function buildStrongPairs() {
  const ordered = [];
  const keys = new Set();
  const unordered = new Set();
  const add = (from, to) => {
    if (!from || !to || from === to) return;
    const u = [from, to].sort().join('|');
    if (unordered.has(u)) return;
    unordered.add(u);
    keys.add(`${from}/${to}`);
    ordered.push({ from, to });
  };

  for (const [from, to] of Array.isArray(searchPairs?.pairs) ? searchPairs.pairs : []) add(from, to);

  const hubs = Object.values(searchPairs?.hubs || {});
  for (let i = 0; i < hubs.length; i += 1) {
    for (let j = i + 1; j < hubs.length; j += 1) {
      const a = hubs[i];
      const b = hubs[j];
      if (priorityRankOfSegment(a) === null && priorityRankOfSegment(b) === null) continue;
      if (ruleSaysFirst(a, b)) add(a, b);
      else add(b, a);
    }
  }
  return { ordered, keys };
}

const STRONG = buildStrongPairs();

/**
 * @returns {{ indexable: boolean, canonicalFrom: string, canonicalTo: string }}
 *   `canonicalFrom/To` differ from the input only when the reverse direction is the preferred one.
 */
export function getTimeDifferencePairIndexing(fromSegment, toSegment) {
  const from = normalize(fromSegment);
  const to = normalize(toSegment);
  if (!from || !to || from === to) return { indexable: false, canonicalFrom: from, canonicalTo: to };
  if (STRONG.keys.has(`${from}/${to}`)) return { indexable: true, canonicalFrom: from, canonicalTo: to };
  if (STRONG.keys.has(`${to}/${from}`)) return { indexable: true, canonicalFrom: to, canonicalTo: from };
  return ruleSaysFirst(from, to)
    ? { indexable: true, canonicalFrom: from, canonicalTo: to }
    : { indexable: true, canonicalFrom: to, canonicalTo: from };
}

/** True when this exact direction is the preferred (self-canonical) page for its pair. */
export function isPreferredTimeDifferenceDirection(fromSegment, toSegment) {
  const from = normalize(fromSegment);
  const to = normalize(toSegment);
  const { indexable, canonicalFrom } = getTimeDifferencePairIndexing(from, to);
  return indexable && canonicalFrom === from;
}

/** The strong set (searched pairs, then hub pairs), preferred direction. Deterministic. */
export function getStrongTimeDifferencePairs() {
  return STRONG.ordered.slice();
}

/** The preferred direction for a pair. */
export function getPreferredTimeDifferenceDirection(fromSegment, toSegment) {
  const { canonicalFrom, canonicalTo } = getTimeDifferencePairIndexing(fromSegment, toSegment);
  return { from: canonicalFrom, to: canonicalTo };
}
