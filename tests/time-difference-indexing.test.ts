import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getStrongTimeDifferencePairs,
  getTimeDifferencePairIndexing,
  isPreferredTimeDifferenceDirection,
} from '../src/lib/seo/time-difference-indexing.js';

// Every real pair is indexable; each pair has ONE preferred direction and the reverse
// canonicalises to it (2026-12-19). Pages without impressions are improved, never noindexed.
test('searched pairs keep the direction Google showed more; the reverse canonicalises to it', () => {
  assert.equal(isPreferredTimeDifferenceDirection('egypt-cairo', 'united-states-new-york-city'), true);
  assert.deepEqual(getTimeDifferencePairIndexing('united-states-new-york-city', 'egypt-cairo'), {
    indexable: true,
    canonicalFrom: 'egypt-cairo',
    canonicalTo: 'united-states-new-york-city',
  });
});

test('pairs without search data stay indexable, Arab side first', () => {
  assert.deepEqual(getTimeDifferencePairIndexing('cocos-islands-direction-island', 'morocco-rabat'), {
    indexable: true,
    canonicalFrom: 'morocco-rabat',
    canonicalTo: 'cocos-islands-direction-island',
  });
  // Two Arab countries: the one listed first in PRIORITY_COUNTRY_SLUGS (egypt before mauritania).
  assert.equal(isPreferredTimeDifferenceDirection('egypt-aswan', 'mauritania-nouadhibou'), true);
  assert.equal(isPreferredTimeDifferenceDirection('mauritania-nouadhibou', 'egypt-aswan'), false);
});

test('strong pairs are unique per unordered pair and all self-canonical', () => {
  const pairs = getStrongTimeDifferencePairs();
  const unordered = new Set(pairs.map((p) => [p.from, p.to].sort().join('|')));
  assert.equal(unordered.size, pairs.length);
  assert.ok(pairs.length > 500, `unexpected size ${pairs.length}`);
  for (const p of pairs) assert.equal(isPreferredTimeDifferenceDirection(p.from, p.to), true);
});

test('time-difference SEO indexing rejects self-pairs and empty segments', () => {
  for (const [a, b] of [['egypt-cairo', 'egypt-cairo'], ['', 'egypt-cairo'], ['egypt-cairo', ''], [undefined, undefined]]) {
    assert.equal(getTimeDifferencePairIndexing(a, b).indexable, false);
  }
});
