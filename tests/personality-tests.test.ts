import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BIG_FIVE_FACTORS,
  BIG_FIVE_FACTOR_INFO,
  BIG_FIVE_ITEMS,
  BIG_FIVE_SCALE,
} from '@/data/tests/big-five-items';
import { BAND_LABELS, BIG_FIVE_RESULTS } from '@/data/tests/big-five-results';
import { PORTRAIT_POLES } from '@/data/tests/big-five-portraits';
import { page } from '@/data/tests/personality';
import { hub, TESTS_CATALOG } from '@/data/tests/hub';
import {
  bandFor,
  decodeResultHash,
  encodeResultHash,
  getPortrait,
  keyedValue,
  percentsOf,
  scoreBigFive,
} from '@/lib/tests/big-five';
import { TESTS_DISCOVERY_ITEMS, TESTS_PLANNED, TESTS_SEO_ROUTES } from '@/lib/tests/routes';
import { KIT_BLOCK_TYPES } from '@/components/kit/block-registry';

type Answers = Record<number, number>;

function answerAll(fn: (item: (typeof BIG_FIVE_ITEMS)[number]) => number): Answers {
  return Object.fromEntries(BIG_FIVE_ITEMS.map((item) => [item.id, fn(item)]));
}

test('IPIP-50: 50 items, ids 1–50, 10 per factor, keys + / -', () => {
  assert.equal(BIG_FIVE_ITEMS.length, 50);
  assert.deepEqual(
    BIG_FIVE_ITEMS.map((i) => i.id),
    Array.from({ length: 50 }, (_, i) => i + 1),
  );
  for (const factor of BIG_FIVE_FACTORS) {
    const items = BIG_FIVE_ITEMS.filter((i) => i.factor === factor);
    assert.equal(items.length, 10, factor);
  }
  for (const item of BIG_FIVE_ITEMS) {
    assert.ok(item.key === '+' || item.key === '-', `item ${item.id} key`);
    assert.ok(item.ar.trim().length > 5, `item ${item.id} Arabic text`);
    assert.ok(item.en.trim().length > 5, `item ${item.id} English source`);
  }
  // Official keying counts (newBigFive5broadKey.htm): E 5/5, A 6/4, C 6/4, ES 2/8, I 7/3.
  const plusCount = (f: string) => BIG_FIVE_ITEMS.filter((i) => i.factor === f && i.key === '+').length;
  assert.deepEqual(BIG_FIVE_FACTORS.map(plusCount), [5, 6, 6, 2, 7]);
  // Administration order rotates the five factors.
  BIG_FIVE_ITEMS.forEach((item, i) => assert.equal(item.factor, BIG_FIVE_FACTORS[i % 5]));
  assert.deepEqual(BIG_FIVE_SCALE.map((o) => o.value), [1, 2, 3, 4, 5]);
});

test('reverse keying: 6 − answer for "-" items', () => {
  assert.equal(keyedValue(5, '+'), 5);
  assert.equal(keyedValue(5, '-'), 1);
  assert.equal(keyedValue(2, '-'), 4);
  assert.throws(() => keyedValue(0, '+'), RangeError);
  assert.throws(() => keyedValue(6, '-'), RangeError);
});

test('all 3s → every factor sum 30, 50%, mid band', () => {
  const result = scoreBigFive(answerAll(() => 3));
  assert.equal(result.complete, true);
  assert.equal(result.answered, 50);
  for (const factor of BIG_FIVE_FACTORS) {
    assert.deepEqual(result.factors[factor], { sum: 30, answered: 10, percent: 50, band: 'mid' });
  }
});

test('extremes: keyed-max answers → 50 / 100% high; keyed-min → 10 / 0% low', () => {
  const max = scoreBigFive(answerAll((item) => (item.key === '+' ? 5 : 1)));
  const min = scoreBigFive(answerAll((item) => (item.key === '+' ? 1 : 5)));
  for (const factor of BIG_FIVE_FACTORS) {
    assert.equal(max.factors[factor].sum, 50);
    assert.equal(max.factors[factor].percent, 100);
    assert.equal(max.factors[factor].band, 'high');
    assert.equal(min.factors[factor].sum, 10);
    assert.equal(min.factors[factor].percent, 0);
    assert.equal(min.factors[factor].band, 'low');
  }
});

test('reverse keys matter: answering 5 to everything is not "high" on every factor', () => {
  const result = scoreBigFive(answerAll(() => 5));
  // Emotional Stability has 2 "+" and 8 "-" items: 2×5 + 8×1 = 18 → 20% → low.
  assert.equal(result.factors.emotionalStability.sum, 18);
  assert.equal(result.factors.emotionalStability.band, 'low');
  // Extraversion 5 "+" / 5 "-": 25 + 5 = 30 → mid.
  assert.equal(result.factors.extraversion.sum, 30);
  assert.equal(result.factors.extraversion.band, 'mid');
  // Intellect 7 "+" / 3 "-": 35 + 3 = 38 → 70% → high.
  assert.equal(result.factors.intellect.sum, 38);
  assert.equal(result.factors.intellect.percent, 70);
});

test('band thresholds: <40 low, 40–60 mid, >60 high (sum 25/26/34/35)', () => {
  assert.equal(bandFor(37.5), 'low');
  assert.equal(bandFor(40), 'mid');
  assert.equal(bandFor(60), 'mid');
  assert.equal(bandFor(62.5), 'high');
  // Sum 25 (mean 2.5) → 38% low; sum 35 → 63% high.
  const ext = BIG_FIVE_ITEMS.filter((i) => i.factor === 'extraversion');
  const sum25 = Object.fromEntries(ext.map((item, i) => [item.id, keyedBack(i < 5 ? 3 : 2, item.key)]));
  assert.equal(scoreBigFive(sum25).factors.extraversion.sum, 25);
  assert.equal(scoreBigFive(sum25).factors.extraversion.band, 'low');
  const sum35 = Object.fromEntries(ext.map((item, i) => [item.id, keyedBack(i < 5 ? 4 : 3, item.key)]));
  assert.equal(scoreBigFive(sum35).factors.extraversion.sum, 35);
  assert.equal(scoreBigFive(sum35).factors.extraversion.band, 'high');
});

function keyedBack(keyed: number, key: string) {
  return key === '-' ? 6 - keyed : keyed;
}

test('partial / invalid answers are skipped; empty factor is null', () => {
  const result = scoreBigFive({ 1: 5, 2: 9, 3: 'x' as unknown as number });
  assert.equal(result.complete, false);
  assert.equal(result.answered, 1);
  assert.equal(result.factors.extraversion.percent, 100);
  assert.equal(result.factors.agreeableness.percent, null);
  assert.equal(result.factors.agreeableness.band, null);
});

test('share hash round-trips and rejects malformed input', () => {
  const percents = { extraversion: 62, agreeableness: 80, conscientiousness: 45, emotionalStability: 0, intellect: 100 };
  const hash = encodeResultHash(percents);
  assert.equal(hash, 'r=62-80-45-0-100');
  assert.deepEqual(decodeResultHash(`#${hash}`), percents);
  assert.equal(decodeResultHash('#r=1-2-3-4'), null);
  assert.equal(decodeResultHash('#r=1-2-3-4-101'), null);
  assert.equal(decodeResultHash('#r=1-2-3-4-x'), null);
  assert.equal(decodeResultHash('#other'), null);
  assert.throws(() => encodeResultHash({ ...percents, intellect: 101 }), RangeError);
  const fromScore = percentsOf(scoreBigFive(answerAll(() => 3)));
  assert.equal(encodeResultHash(fromScore), 'r=50-50-50-50-50');
});

test('type portrait: two most distinctive traits, balanced fallback', () => {
  const organisedCalm = getPortrait({
    extraversion: 55, agreeableness: 50, conscientiousness: 90, emotionalStability: 80, intellect: 45,
  });
  assert.equal(organisedCalm.name, 'المنظّم الهادئ');
  assert.deepEqual(organisedCalm.factors, ['conscientiousness', 'emotionalStability']);
  assert.ok(organisedCalm.tagline.endsWith('.'));

  const quiet = getPortrait({
    extraversion: 10, agreeableness: 50, conscientiousness: 50, emotionalStability: 50, intellect: 75,
  });
  assert.equal(quiet.name, 'المُنصت المبدع');

  const balanced = getPortrait({
    extraversion: 52, agreeableness: 48, conscientiousness: 55, emotionalStability: 45, intellect: 50,
  });
  assert.equal(balanced.name, 'المتوازن');
  assert.deepEqual(balanced.factors, []);
});

test('result copy: every factor × band has the full text set; every pole has portrait words', () => {
  for (const factor of BIG_FIVE_FACTORS) {
    assert.ok(BIG_FIVE_FACTOR_INFO[factor].name);
    assert.ok(BIG_FIVE_FACTOR_INFO[factor].color);
    for (const band of ['low', 'mid', 'high'] as const) {
      const text = BIG_FIVE_RESULTS[factor][band];
      assert.ok(BAND_LABELS[band]);
      assert.ok(text.title && text.summary && text.atWork && text.inRelationships, `${factor}.${band}`);
      assert.ok(text.strengths.length >= 2 && text.watchOuts.length >= 2, `${factor}.${band} lists`);
    }
    for (const pole of ['low', 'high'] as const) {
      const p = PORTRAIT_POLES[factor][pole];
      assert.ok(p.noun && p.adjective && p.phrase, `${factor}.${pole}`);
    }
  }
});

test('page data: contract shape, lengths, FAQ, island after the lead, no tables', () => {
  assert.equal(page.section, 'tests');
  assert.equal(page.path, '/tests/personality');
  assert.ok(page.title.length >= 20 && page.title.length <= 80, `title ${page.title.length}`);
  assert.ok(page.description.length >= 90 && page.description.length <= 175, `description ${page.description.length}`);
  assert.ok(page.faq.length >= 6);
  assert.ok(page.faq.some((f) => f.question.includes('MBTI')));
  assert.ok(page.sources.length >= 3);
  assert.deepEqual(page.sections[0].blocks[0], { type: 'island', name: 'personalityTest' });
  for (const section of page.sections) {
    for (const block of section.blocks) {
      assert.ok(KIT_BLOCK_TYPES.includes(block.type), `${section.id}: ${block.type}`);
      assert.notEqual(block.type, 'table', `${section.id} uses a table`);
    }
  }
  const text = JSON.stringify(page);
  assert.ok(!/[—–]/.test(text.replace(/\d–\d/g, '')), 'no em/en dashes in Arabic copy');
});

test('hub + routes: only live tests are linked, planned ones are not', () => {
  assert.ok(hub.title.length >= 20 && hub.title.length <= 80);
  assert.ok(hub.description.length >= 90 && hub.description.length <= 175, `hub description ${hub.description.length}`);
  assert.ok(hub.faq.length >= 4);
  assert.deepEqual(
    TESTS_SEO_ROUTES.map((r) => r.path),
    ['/tests', '/tests/personality'],
  );
  assert.deepEqual(TESTS_DISCOVERY_ITEMS.map((i) => i.href), ['/tests/personality']);
  assert.deepEqual(
    TESTS_PLANNED.map((t) => t.slug).sort(),
    ['career-interests', 'four-preferences', 'introvert-extrovert', 'love-languages'],
  );
  for (const planned of TESTS_PLANNED) assert.ok(!('path' in planned));
  assert.equal(TESTS_CATALOG.filter((t) => t.status === 'live').length, 1);
});
