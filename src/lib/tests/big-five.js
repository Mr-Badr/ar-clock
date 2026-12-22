// Big Five (IPIP-50) scoring. Pure functions: no React, no DOM, no Date.
//
// Method (IPIP scoring instructions, https://ipip.ori.org/newScoringInstructions.htm):
//   answers 1–5; '+' items count as answered, '-' items are reversed (6 − answer);
//   each factor = sum of its 10 items → 10–50.
// Display: percent of the possible range, (sum − 10) / 40 × 100. This is NOT a percentile:
// we have no norm group (the Arabic wording has never been normed), so the number only says
// where you sit between the lowest and highest possible answer on that factor.
//
// Bands (documented in the page copy; change both together):
//   low  : percent < 40   (average item answer below 2.6 → sum 10–25)
//   mid  : 40 – 60        (average 2.6 – 3.4           → sum 26–34)
//   high : percent > 60   (average above 3.4           → sum 35–50)
// The middle band is deliberately wide: "بين بين" (3) on every item lands exactly at 50%.
import { BIG_FIVE_FACTORS, BIG_FIVE_ITEMS } from '@/data/tests/big-five-items';
import { BALANCED_PORTRAIT, PORTRAIT_POLES } from '@/data/tests/big-five-portraits';

export const BAND_LOW_BELOW = 40;
export const BAND_HIGH_ABOVE = 60;
export const ITEMS_PER_FACTOR = 10;

/** true for an integer answer 1–5. */
export function isValidAnswer(value) {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

/** Keyed value of one answer: '+' as is, '-' reversed. */
export function keyedValue(answer, key) {
  if (!isValidAnswer(answer)) throw new RangeError(`Answer must be an integer 1–5, got ${answer}`);
  return key === '-' ? 6 - answer : answer;
}

/** percent (0–100, any number) → 'low' | 'mid' | 'high'. */
export function bandFor(percent) {
  if (percent < BAND_LOW_BELOW) return 'low';
  if (percent > BAND_HIGH_ABOVE) return 'high';
  return 'mid';
}

/**
 * scoreBigFive(answers, items?) → { complete, answered, factors: { [factor]: { sum, answered, percent, band } } }
 * `answers`: object or Map keyed by item id → 1–5. Unanswered / invalid answers are skipped.
 * A factor with no answers gets sum/percent/band = null. `percent` is computed from the mean of
 * the answered items so a partly answered factor still lands on the same 0–100 range.
 */
export function scoreBigFive(answers, items = BIG_FIVE_ITEMS) {
  const get = (id) => (answers instanceof Map ? answers.get(id) : answers?.[id]);
  const totals = Object.fromEntries(BIG_FIVE_FACTORS.map((f) => [f, { sum: 0, answered: 0 }]));
  let answered = 0;

  for (const item of items) {
    const value = get(item.id);
    if (!isValidAnswer(value) || !totals[item.factor]) continue;
    totals[item.factor].sum += keyedValue(value, item.key);
    totals[item.factor].answered += 1;
    answered += 1;
  }

  const factors = {};
  for (const factor of BIG_FIVE_FACTORS) {
    const { sum, answered: n } = totals[factor];
    if (n === 0) {
      factors[factor] = { sum: null, answered: 0, percent: null, band: null };
      continue;
    }
    const percent = Math.round(((sum / n - 1) / 4) * 100);
    factors[factor] = { sum, answered: n, percent, band: bandFor(percent) };
  }

  return { complete: answered === items.length, answered, factors };
}

/** { factor: percent } from a scoreBigFive result (null where unanswered). */
export function percentsOf(result) {
  return Object.fromEntries(BIG_FIVE_FACTORS.map((f) => [f, result?.factors?.[f]?.percent ?? null]));
}

// ── Share hash ──────────────────────────────────────────────────────────────────────────
// "#r=62-80-45-30-71" (percents in BIG_FIVE_FACTORS order). Nothing leaves the browser.

const HASH_PREFIX = 'r=';

/** { factor: percent } → "r=62-80-45-30-71" (without '#'). Throws on a missing/invalid value. */
export function encodeResultHash(percents) {
  const parts = BIG_FIVE_FACTORS.map((f) => {
    const value = percents?.[f];
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      throw new RangeError(`encodeResultHash: ${f} must be an integer 0–100`);
    }
    return String(value);
  });
  return `${HASH_PREFIX}${parts.join('-')}`;
}

/** "#r=62-80-45-30-71" | "r=…" → { factor: percent } or null when malformed. */
export function decodeResultHash(hash) {
  if (typeof hash !== 'string') return null;
  const raw = hash.replace(/^#/, '');
  if (!raw.startsWith(HASH_PREFIX)) return null;
  const parts = raw.slice(HASH_PREFIX.length).split('-');
  if (parts.length !== BIG_FIVE_FACTORS.length) return null;
  const out = {};
  for (let i = 0; i < parts.length; i += 1) {
    if (!/^\d{1,3}$/.test(parts[i])) return null;
    const value = Number(parts[i]);
    if (value > 100) return null;
    out[BIG_FIVE_FACTORS[i]] = value;
  }
  return out;
}

// ── Type portrait ───────────────────────────────────────────────────────────────────────
// The two traits furthest from 50 (ties → IPIP factor order) name the portrait.
// A trait must sit at least PORTRAIT_MIN_DISTANCE from 50 to count; if fewer than two do,
// the strongest one pairs with the next furthest anyway, and if none do → "المتوازن".

export const PORTRAIT_MIN_DISTANCE = 10;

/** { factor: percent } → { name, tagline, factors: [f1, f2] | [], poles: ['high'|'low', …] } */
export function getPortrait(percents) {
  const ranked = BIG_FIVE_FACTORS.filter((f) => Number.isFinite(percents?.[f]))
    .map((f, order) => ({ factor: f, order, distance: Math.abs(percents[f] - 50) }))
    .sort((a, b) => b.distance - a.distance || a.order - b.order);

  if (ranked.length < 2 || ranked[0].distance < PORTRAIT_MIN_DISTANCE) {
    return { ...BALANCED_PORTRAIT, factors: [], poles: [] };
  }
  const [first, second] = ranked;
  const pole = (f) => (percents[f] >= 50 ? 'high' : 'low');
  const p1 = PORTRAIT_POLES[first.factor][pole(first.factor)];
  const p2 = PORTRAIT_POLES[second.factor][pole(second.factor)];
  return {
    name: `${p1.noun} ${p2.adjective}`,
    tagline: `${p1.phrase}، و${p2.phrase}.`,
    factors: [first.factor, second.factor],
    poles: [pole(first.factor), pole(second.factor)],
  };
}
