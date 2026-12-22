import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import { CARD_DESIGNS, FONT_KEYS, OCCASION_IDS, designsForOccasion } from '../src/lib/cards/designs.js';
import { CARD_OCCASION_CONFIG, CARD_OCCASION_IDS } from '../src/lib/cards/occasions-config.js';
import { balanceLines, buildGreetingText, cleanText, composeName, fitText, wrapLines } from '../src/lib/cards/render.js';
import { CARDS_SEO_ROUTES, getCardPage, listCardParams } from '../src/lib/cards/routes.js';
import { CARD_PAGES, RELATED_EVENT_SLUGS, cardsHubPage } from '../src/data/cards/occasions.js';
import { buildPersonalLink, parsePersonalLink } from '../src/components/cards/card-actions.js';

// Fake measure: every character is 0.5em wide.
const measureAt = (s: string, size: number) => Array.from(s).length * size * 0.5;

test('designs registry: unique ids, valid occasions, fonts and drawing functions', () => {
  const ids = CARD_DESIGNS.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(CARD_DESIGNS.length >= 10);
  for (const d of CARD_DESIGNS) {
    assert.ok(d.occasions.length > 0, d.id);
    for (const o of d.occasions) assert.ok(OCCASION_IDS.includes(o), `${d.id}: ${o}`);
    for (const role of ['headline', 'name', 'body'] as const) assert.ok(FONT_KEYS.includes(d.type[role]), d.id);
    assert.equal(typeof d.draw, 'function');
    for (const [w, h] of [[1080, 1080], [1080, 1920]]) {
      const s = d.safeArea(w, h);
      assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.width <= w && s.y + s.height <= h, `${d.id} safe ${w}x${h}`);
      assert.ok(s.height > h * 0.25, `${d.id} safe area too short ${w}x${h}`);
    }
  }
});

test('each Eid occasion has at least 6 designs dedicated to Eid', () => {
  for (const id of ['eid-al-fitr', 'eid-al-adha']) {
    const eidOnly = CARD_DESIGNS.filter((d) => d.occasions.includes(id) && d.id !== 'typographic');
    assert.ok(eidOnly.length >= 6, `${id}: ${eidOnly.length}`);
  }
});

test('occasion config: designIds exist and suit the occasion; every page has a config', () => {
  for (const id of CARD_OCCASION_IDS) {
    const cfg = CARD_OCCASION_CONFIG[id];
    assert.ok(cfg.headlines.length >= 3, id);
    assert.equal(cfg.messages.length, 3, id);
    for (const designId of cfg.designIds) {
      const d = CARD_DESIGNS.find((x) => x.id === designId);
      assert.ok(d, `${id}: missing design ${designId}`);
      assert.ok(d.occasions.includes(id), `${id}: ${designId} not tagged for it`);
    }
    assert.ok(designsForOccasion(id, cfg.designIds).length >= 5, id);
  }
  for (const slug of Object.keys(CARD_PAGES)) assert.ok(CARD_OCCASION_CONFIG[slug], slug);
});

test('wrapLines and fitText', () => {
  assert.deepEqual(
    wrapLines('كل عام وأنت بخير', 240, (s) => measureAt(s, 40)),
    ['كل عام وأنت', 'بخير'],
  );
  // Fits on one line at the max size.
  assert.deepEqual(fitText('عيد مبارك', { maxWidth: 1000, maxSize: 100, minSize: 40, maxLines: 2 }, measureAt), {
    size: 100,
    lines: ['عيد مبارك'],
    overflow: false,
  });
  // Prefers one line at >= 70% of max over a bigger two-line orphan.
  const one = fitText('كل عام وأنت بخير', { maxWidth: 560, maxSize: 100, minSize: 40, maxLines: 2 }, measureAt);
  assert.equal(one.lines.length, 1);
  assert.ok(one.size >= 70 && measureAt(one.lines[0], one.size) <= 560);
  // Body text (preferRatio 1) keeps the largest size and wraps.
  const body = fitText('كل عام وأنت بخير', { maxWidth: 560, maxSize: 100, minSize: 40, maxLines: 3, preferRatio: 1 }, measureAt);
  assert.equal(body.size, 100);
  assert.ok(body.lines.length > 1);
  // Overflow: shrinks to min and ellipsises within maxLines.
  const long = fitText('كلمة '.repeat(60), { maxWidth: 300, maxSize: 60, minSize: 40, maxLines: 2 }, measureAt);
  assert.equal(long.overflow, true);
  assert.equal(long.size, 40);
  assert.equal(long.lines.length, 2);
  assert.ok(long.lines[1].endsWith('…'));
  assert.ok(long.lines.every((l) => measureAt(l, 40) <= 300));
  assert.deepEqual(fitText('  ', { maxWidth: 100, maxSize: 50, minSize: 20 }, measureAt).lines, []);
});

test('balanceLines avoids a one-word orphan line', () => {
  const measure = (str: string) => measureAt(str, 40);
  const text = 'أسأل الله أن يجعل أيامك كلها أفراحاً ومسرات وأن يحفظك لأهلك';
  const greedy = wrapLines(text, 700, measure);
  const balanced = balanceLines(text, 700, measure);
  assert.equal(balanced.length, greedy.length);
  assert.equal(balanced.join(' '), text);
  assert.ok(balanced.every((l) => measure(l) <= 700));
  const spread = (lines: string[]) => Math.max(...lines.map(measure)) - Math.min(...lines.map(measure));
  assert.ok(spread(balanced) <= spread(greedy));
});

test('names, cleaning and greeting text', () => {
  assert.equal(cleanText('  سارة   أحمد ', 40), 'سارة أحمد');
  assert.equal(Array.from(cleanText('أ'.repeat(80), 40)).length, 40);
  assert.equal(composeName('العلي', true), 'عائلة العلي');
  assert.equal(composeName('عائلة العلي', true), 'عائلة العلي');
  assert.equal(composeName('آل سالم', true), 'آل سالم');
  assert.equal(composeName('سارة', false), 'سارة');
  assert.equal(
    buildGreetingText({ headline: 'عيدكم مبارك', name: 'العلي', family: true, message: '', sender: 'خالد', senderPrefix: 'مع تحيات' }),
    'عيدكم مبارك، عائلة العلي\nمع تحيات خالد',
  );
});

test('personal link round-trips and ignores links without a name', () => {
  const limits = { name: 40, sender: 40, message: 160 };
  const url = buildPersonalLink('https://miqatona.com', '/cards/eid-al-fitr', {
    name: 'محمد',
    family: true,
    designId: 'mosque-dusk',
    headlineIndex: 2,
    sender: 'سارة',
    message: 'عيد سعيد',
  });
  assert.ok(url.startsWith('https://miqatona.com/cards/eid-al-fitr#'));
  assert.equal(new URL(url).search, '');
  assert.deepEqual(parsePersonalLink(new URL(url).hash, limits), {
    name: 'محمد',
    family: true,
    designId: 'mosque-dusk',
    headlineIndex: 2,
    sender: 'سارة',
    message: 'عيد سعيد',
  });
  assert.equal(parsePersonalLink('#d=zellige', limits), null);
  assert.equal(parsePersonalLink('#n=x&h=-3', limits)?.headlineIndex, 0);
  assert.equal(parsePersonalLink('', limits), null);
});

test('page shape: title, description, FAQ, islands, sections', () => {
  for (const page of [...Object.values(CARD_PAGES), cardsHubPage]) {
    const label = page.path;
    assert.equal(page.section, 'cards', label);
    assert.ok(page.title.length >= 20 && page.title.length <= 80, `${label} title ${page.title.length}`);
    assert.ok(
      page.description.length >= 90 && page.description.length <= 175,
      `${label} description ${page.description.length}`,
    );
    assert.ok(page.faq.length >= 5, `${label} faq`);
    assert.match(page.updated, /^\d{4}-\d{2}-\d{2}$/);
    // The maker comes first (first screen); optional feature points may follow it.
    assert.deepEqual(page.sections[0].blocks[0], { type: 'island', name: 'cardMaker' }, label);
    // Feature points are short icon cards: a title and one line each (owner: no walls of text).
    for (const b of page.sections[0].blocks.slice(1) as { type: string; items: { icon: string; title: string; text: string }[] }[]) {
      assert.equal(b.type, 'cards', label);
      for (const item of b.items) {
        assert.ok(item.icon && item.title.length <= 24 && item.text.length <= 60, `${label}: ${item.title}`);
      }
    }
    assert.equal(page.answer, undefined, `${label}: no hero answer box, the maker is the answer`);
    for (const s of page.sections) assert.ok(s.id && s.title && s.blocks.length, `${label} section`);
    for (const s of page.sections) for (const b of s.blocks) assert.notEqual(b.type, 'table', `${label}: no tables`);
    assert.ok(page.related.length >= 3, `${label} related`);
  }
});

test('greetings: original, grouped, Eid pages have 20+', () => {
  const seen = new Set<string>();
  for (const [slug, page] of Object.entries(CARD_PAGES)) {
    const items = page.greetingGroups.flatMap((g: { items: string[] }) => g.items);
    const min = slug.startsWith('eid-') ? 20 : 10;
    assert.ok(items.length >= min, `${slug}: ${items.length}`);
    assert.ok(page.greetingGroups.length >= 3, slug);
    for (const text of items) {
      assert.ok(!seen.has(text) || text.length < 25, `duplicate greeting: ${text}`);
      seen.add(text);
      assert.ok(!/[\u06D6-\u06ED]/.test(text), `${slug}: Quranic marks in greeting`);
    }
  }
});

test('related holiday events exist and are linked', () => {
  for (const [slug, eventSlug] of Object.entries(RELATED_EVENT_SLUGS)) {
    assert.ok(existsSync(join('src/data/holidays/events', eventSlug, 'package.json')), eventSlug);
    assert.ok(CARD_PAGES[slug].related.some((r: { href: string }) => r.href === `/holidays/${eventSlug}`), slug);
  }
});

test('routes: params, lookup, sitemap entries', () => {
  assert.deepEqual(
    listCardParams().map((p) => p.slug).sort(),
    Object.keys(CARD_PAGES).sort(),
  );
  assert.equal(getCardPage('eid-al-fitr')?.path, '/cards/eid-al-fitr');
  assert.equal(getCardPage('constructor'), null);
  assert.equal(getCardPage('nope'), null);
  const paths = CARDS_SEO_ROUTES.map((r) => r.path);
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes('/cards'));
  for (const page of Object.values(CARD_PAGES)) assert.ok(paths.includes(page.path));
});
