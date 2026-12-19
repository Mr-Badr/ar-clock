import { compactPlaceText, normalizePlaceText } from './search-normalize';

/**
 * Ranked place search used by the city picker (browser, over the published index) and by
 * /api/search-city (server, published + catalog). Entries are prepared once with `preparePlace`.
 *
 * Score tiers (highest wins per entry): exact name, name prefix, word prefix ("جديدة" finds
 * "القاهرة الجديدة"), space-insensitive match ("ابوظبي"), substring, then a typo match
 * (one edit for 4–7 letters, two for 8+, compared with the start of the name, so "الاسكندريه",
 * "اسكندرية" and "alexandira" still land). Population and capital break ties inside a tier.
 * A country named in the query ("طرابلس ليبيا", "tripoli lebanon") narrows the results to it.
 */

const TIER = {
  exact: 1000,
  prefix: 800,
  compact: 700,
  wordPrefix: 600,
  substring: 400,
  typo: 250,
};

/**
 * @template T
 * @param {T} ref
 * @param {{ names?: Array<string | null | undefined>, countryCode?: string, population?: number, isCapital?: boolean }} [options]
 * @returns {{ ref: T, keys: string[], compact: string[], cc: string, pop: number, capital: boolean }}
 */
export function preparePlace(ref, { names = [], countryCode = '', population = 0, isCapital = false } = {}) {
  const keys = [];
  const compact = [];
  for (const name of names) {
    const key = normalizePlaceText(name);
    if (!key || keys.includes(key)) continue;
    keys.push(key);
    compact.push(key.replace(/\s+/g, ''));
  }
  return { ref, keys, compact, cc: String(countryCode || '').toUpperCase(), pop: Number(population) || 0, capital: Boolean(isCapital) };
}

// Optimal string alignment distance with an early exit once it passes `max`.
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j += 1) prev2[j] = prev[j];
    prev = cur;
  }
  return prev[b.length];
}

// Short names are too close to each other for typo matching ("سطيف" is one letter from "قطيف"):
// typos are allowed from 5 letters, two of them from 9.
function typoBudget(length) {
  if (length >= 9) return 2;
  if (length >= 5) return 1;
  return 0;
}

// Typo hits score below every real name match (max typo score + tie-break stays under this).
export const TYPO_SCORE_CEILING = 380;
const STRONG_HITS_BEFORE_TYPO = 3;

function scoreKeys(entry, q, qCompact, allowTypo) {
  let best = 0;
  for (let i = 0; i < entry.keys.length; i += 1) {
    const key = entry.keys[i];
    const keyCompact = entry.compact[i];
    let s = 0;
    if (key === q || keyCompact === qCompact) s = TIER.exact;
    else if (key.startsWith(q)) s = TIER.prefix;
    else if (qCompact.length >= 3 && keyCompact.startsWith(qCompact)) s = TIER.compact;
    else if (key.includes(` ${q}`)) s = TIER.wordPrefix;
    else if (q.length >= 3 && key.includes(q)) s = TIER.substring;
    else if (allowTypo) {
      const budget = typoBudget(qCompact.length);
      if (budget > 0) {
        // Compare with the whole name and with its start (the user may still be typing).
        const whole = editDistance(qCompact, keyCompact, budget);
        const head = keyCompact.length > qCompact.length
          ? editDistance(qCompact, keyCompact.slice(0, qCompact.length), budget)
          : whole;
        const d = Math.min(whole, head);
        if (d <= budget) s = TIER.typo - d * 40;
      }
    }
    // Earlier keys are the primary names; aliases score a little lower.
    if (s > 0) s -= i === 0 ? 0 : 5;
    if (s > best) best = s;
  }
  return best;
}

function tieBreak(entry) {
  return Math.log10(entry.pop + 10) * 12 + (entry.capital ? 25 : 0);
}

/**
 * Detects a trailing/leading country in the query. `countries` is a list of
 * `{ code, keys: string[] }` with normalised names (Arabic, English, short forms).
 */
/**
 * @param {string} query
 * @param {Array<{ code: string, keys: string[] }>} [countries]
 * @returns {{ q: string, countryCode: string | null }}
 */
export function splitCountryFromQuery(query, countries = []) {
  const q = normalizePlaceText(query);
  if (!q.includes(' ') || !countries.length) return { q, countryCode: null };
  let best = null;
  for (const country of countries) {
    for (const key of country.keys) {
      if (!key) continue;
      if (q.endsWith(` ${key}`) || q.startsWith(`${key} `)) {
        if (!best || key.length > best.key.length) best = { key, code: country.code };
      }
    }
  }
  if (!best) return { q, countryCode: null };
  const rest = (q.endsWith(` ${best.key}`) ? q.slice(0, -best.key.length) : q.slice(best.key.length)).trim();
  return rest.length >= 2 ? { q: rest, countryCode: best.code } : { q, countryCode: null };
}

/**
 * @template T
 * @param {Array<{ ref: T, keys: string[], compact: string[], cc: string, pop: number, capital: boolean }>} entries
 * @param {string} query raw user text
 * @param {{ limit?: number, countries?: Array<{ code: string, keys: string[] }>, countryCode?: string | null, typo?: boolean }} [options]
 * @returns {Array<{ ref: T, score: number, typo: boolean }>} best first
 */
export function rankPlaces(entries, query, { limit = 10, countries = [], countryCode = null, typo = true } = {}) {
  const split = splitCountryFromQuery(query, countries);
  const q = split.q;
  if (!q || q.length < 2) return [];
  const restrict = (countryCode || split.countryCode || '').toUpperCase() || null;
  const qCompact = compactPlaceText(q);

  const run = (allowTypo) => {
    const hits = [];
    for (const entry of entries) {
      if (restrict && entry.cc !== restrict) continue;
      const s = scoreKeys(entry, q, qCompact, allowTypo);
      if (s > 0) hits.push({ ref: entry.ref, score: s + tieBreak(entry) });
    }
    return hits;
  };

  // Typo matching only runs when real name matching found (almost) nothing.
  let hits = run(false);
  if (typo && hits.length < Math.min(limit, STRONG_HITS_BEFORE_TYPO)) {
    const seen = new Set(hits.map((h) => h.ref));
    for (const h of run(true)) if (!seen.has(h.ref)) hits.push(h);
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit).map((h) => ({ ...h, typo: h.score < TYPO_SCORE_CEILING }));
}
