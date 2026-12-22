import test from 'node:test';
import assert from 'node:assert/strict';

import { buildBreadcrumbList } from '@/lib/seo/breadcrumb-schema';
import { buildKitMetadata, buildPageSchema, getPageCrumbs } from '@/components/kit/schema';
import {
  KIT_BLOCK_TYPES,
  assertBlockType,
  assertIsland,
  getAdSlotIds,
  getPageSlug,
  isCompactHero,
  planSections,
} from '@/components/kit/block-registry';
import { splitFirstSentence } from '@/components/kit/text-density';
import { collectBlocks } from '@/components/kit/freshness';
import {
  daysLeftLabel,
  formatIsoDateAr,
  getNextDate,
  isoDateInZone,
  zonedDateTimeToUtcMs,
} from '@/components/kit/next-date';

const SITE = 'https://miqatona.com';

const PAGE = {
  section: 'abroad',
  path: '/abroad/italy/work-contracts',
  title: 'عقود عمل إيطاليا: مواعيد التقديم وكيف تحصل على عقد حقيقي',
  description: 'وصف تجريبي للصفحة يشرح مواعيد التقديم وخطوات الحصول على عقد عمل في إيطاليا من البداية حتى التأشيرة.',
  h1: 'عقود عمل إيطاليا',
  updated: '2026-12-21',
  crumbs: [
    { name: 'المغتربون', path: '/abroad' },
    { name: 'إيطاليا', path: '/abroad/italy' },
  ],
  faq: [
    { question: 'متى أيام التقديم؟', answer: 'في الأيام المعلنة في المرسوم.' },
    { question: 'هل أحتاج كفيلاً؟', answer: 'نعم، صاحب عمل في إيطاليا.' },
  ],
  sections: [],
};

test('buildBreadcrumbList puts home first with absolute URLs', () => {
  const list = buildBreadcrumbList([{ name: 'المغتربون', path: '/abroad' }, { name: 'إيطاليا', path: '/abroad/italy' }], { siteUrl: SITE });
  assert.equal(list['@type'], 'BreadcrumbList');
  assert.equal(list.itemListElement.length, 3);
  assert.deepEqual(list.itemListElement[0], { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE}/` });
  assert.equal(list.itemListElement[2].item, `${SITE}/abroad/italy`);
  assert.equal(list.itemListElement[2].position, 3);
});

test('buildBreadcrumbList never duplicates home and drops empty crumbs', () => {
  const list = buildBreadcrumbList([{ name: 'الرئيسية', path: '/' }, { name: '' }, { name: 'تعلم', path: '/learn' }], { siteUrl: SITE });
  assert.deepEqual(list.itemListElement.map((item: { name: string }) => item.name), ['الرئيسية', 'تعلم']);
});

test('buildBreadcrumbList uses getSiteUrl by default (no localhost/www)', () => {
  const list = buildBreadcrumbList([{ name: 'تعلم', path: '/learn' }]);
  assert.match(list.itemListElement[1].item, /^https:\/\/[^/]+\/learn$/);
});

test('getPageCrumbs appends the page itself once', () => {
  const crumbs = getPageCrumbs(PAGE);
  assert.equal(crumbs.length, 3);
  assert.deepEqual(crumbs[2], { name: 'عقود عمل إيطاليا', path: PAGE.path });
  assert.equal(getPageCrumbs({ ...PAGE, crumbs }).length, 3);
});

test('buildPageSchema returns Article + BreadcrumbList + FAQPage', () => {
  const [article, breadcrumb, faq] = buildPageSchema(PAGE, { siteUrl: SITE });
  assert.equal(article['@type'], 'Article');
  assert.equal(article.headline, 'عقود عمل إيطاليا');
  assert.equal(article.inLanguage, 'ar');
  assert.equal(article.dateModified, '2026-12-21');
  assert.equal(article.url, `${SITE}${PAGE.path}`);
  assert.equal(breadcrumb['@type'], 'BreadcrumbList');
  assert.equal(breadcrumb.itemListElement.at(-1).item, `${SITE}${PAGE.path}`);
  assert.equal(faq['@type'], 'FAQPage');
  assert.equal(faq.mainEntity.length, 2);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, 'في الأيام المعلنة في المرسوم.');
});

test('buildPageSchema: WebPage for hubs and no FAQPage without faq', () => {
  const schemas = buildPageSchema({ ...PAGE, schemaType: 'WebPage', faq: [] }, { siteUrl: SITE });
  assert.equal(schemas.length, 2);
  assert.equal(schemas[0]['@type'], 'WebPage');
  assert.equal(schemas[0].name, 'عقود عمل إيطاليا');
  assert.throws(() => buildPageSchema({ ...PAGE, path: '' }));
});

test('buildKitMetadata sets canonical = site + path', () => {
  const meta = buildKitMetadata(PAGE, { siteUrl: SITE });
  assert.equal(meta.title, PAGE.title);
  assert.equal(meta.description, PAGE.description);
  assert.equal(meta.alternates.canonical, `${SITE}${PAGE.path}`);
  assert.equal(meta.openGraph.url, `${SITE}${PAGE.path}`);
  assert.equal(meta.robots.index, true);
});

test('block registry accepts every contract type and throws on unknown ones', () => {
  for (const type of KIT_BLOCK_TYPES) assert.equal(assertBlockType({ type }), type);
  assert.throws(() => assertBlockType({ type: 'paragraph' }), /Unknown block type "paragraph"/);
  assert.throws(() => assertBlockType({}), /Unknown block type/);
  assert.throws(() => assertBlockType(null), /Unknown block type/);
  assert.throws(() => assertBlockType({ type: 'tabel' }, '/x › section "a"'), /in \/x › section "a"/);
});

test('assertIsland throws when the page did not register the island', () => {
  const marker = { kind: 'element' };
  assert.equal(assertIsland({ type: 'island', name: 'calc' }, { calc: marker }), marker);
  assert.throws(() => assertIsland({ type: 'island', name: 'calc' }, {}), /not registered/);
});

test('ad slot ids are unique per page', () => {
  assert.equal(getPageSlug(PAGE), 'italy-work-contracts');
  assert.equal(getPageSlug({ section: 'learn', path: '/learn' }), 'hub');
  assert.deepEqual(getAdSlotIds(PAGE), {
    top: 'top-abroad-italy-work-contracts',
    inArticle1: 'abroad-italy-work-contracts-1',
    inArticle2: 'abroad-italy-work-contracts-2',
    multiplex: 'multiplex-abroad-italy-work-contracts',
  });
});

test('zonedDateTimeToUtcMs handles zones and DST', () => {
  // Rome is UTC+1 in winter, UTC+2 in summer.
  assert.equal(zonedDateTimeToUtcMs('2026-02-12', '09:00', 'Europe/Rome'), Date.UTC(2026, 1, 12, 8, 0));
  assert.equal(zonedDateTimeToUtcMs('2026-07-01', '09:00', 'Europe/Rome'), Date.UTC(2026, 6, 1, 7, 0));
  assert.equal(zonedDateTimeToUtcMs('2026-07-01', '09:00'), Date.UTC(2026, 6, 1, 9, 0));
  assert.ok(Number.isNaN(zonedDateTimeToUtcMs('2026-02-30')));
  assert.equal(isoDateInZone(Date.UTC(2026, 0, 1, 23, 30), 'Asia/Riyadh'), '2026-01-02');
});

test('getNextDate picks the next upcoming date and counts calendar days in its zone', () => {
  const dates = [
    { label: 'اليوم الأول', iso: '2026-02-12', time: '09:00', timeZone: 'Europe/Rome' },
    { label: 'اليوم الثاني', iso: '2026-02-16', time: '09:00', timeZone: 'Europe/Rome' },
    { label: 'اليوم الثالث', iso: '2026-02-18', time: '09:00', timeZone: 'Europe/Rome' },
  ];
  const now = Date.UTC(2026, 1, 10, 12, 0);
  const next = getNextDate(dates, now);
  assert.ok(next);
  assert.equal(next.index, 0);
  assert.equal(next.daysLeft, 2);
  assert.equal(next.hasTime, true);
  assert.equal(next.startMs, Date.UTC(2026, 1, 12, 8, 0));

  // Same calendar day after the start time: still "today", not skipped.
  const sameDay = getNextDate(dates, Date.UTC(2026, 1, 12, 15, 0));
  assert.equal(sameDay?.index, 0);
  assert.equal(sameDay?.isToday, true);

  // Next day: moves on.
  assert.equal(getNextDate(dates, Date.UTC(2026, 1, 13, 0, 0))?.index, 1);

  // All past, empty or invalid → null.
  assert.equal(getNextDate(dates, Date.UTC(2026, 2, 1)), null);
  assert.equal(getNextDate([], now), null);
  assert.equal(getNextDate([{ label: 'x', iso: 'bad' }], now), null);
});

test('getNextDate respects the date zone at the day boundary', () => {
  // 23:30 UTC on Jan 1 is already Jan 2 in Riyadh, so a Riyadh Jan 1 date is past.
  const dates = [{ label: 'a', iso: '2026-01-01', timeZone: 'Asia/Riyadh' }];
  assert.equal(getNextDate(dates, Date.UTC(2026, 0, 1, 23, 30)), null);
  assert.equal(getNextDate(dates, Date.UTC(2026, 0, 1, 20, 0))?.isToday, true);
});

test('Arabic labels', () => {
  assert.equal(daysLeftLabel(0), 'اليوم');
  assert.equal(daysLeftLabel(1), 'غداً');
  assert.equal(daysLeftLabel(2), 'بعد يومين');
  assert.equal(daysLeftLabel(5), 'بعد 5 أيام');
  assert.equal(daysLeftLabel(30), 'بعد 30 يوماً');
  assert.match(formatIsoDateAr('2026-02-12'), /12/);
  assert.equal(formatIsoDateAr('nope'), '');
});

// ── v2 additions ─────────────────────────────────────────────
import { readFileSync } from 'node:fs';
import { planSections } from '@/components/kit/block-registry';
import { splitCountdown } from '@/components/kit/next-date';
import { KIT_ICON_NAMES, SECTION_MOTIFS, isKitIconName } from '@/components/kit/kit-icon-names';
import { orderHubGroups, HUB_ARTICLES_LABEL } from '@/components/kit/hub-groups';

test('new visual block types are registered', () => {
  for (const type of ['highlight', 'timeline', 'compare', 'tabs', 'accordion', 'tip', 'quote', 'cards']) {
    assert.equal(assertBlockType({ type }), type);
  }
});

test('app-layout learning blocks are registered (deck, rules, more)', () => {
  for (const type of ['deck', 'rules', 'more']) assert.equal(assertBlockType({ type }), type);
});

test('splitFirstSentence keeps one visible sentence; times and decimals never split', () => {
  assert.deepEqual(splitFirstSentence('الحصص توزع حسب ترتيب الوصول.'), ['الحصص توزع حسب ترتيب الوصول.', '']);
  assert.deepEqual(splitFirstSentence('يبدأ 9:00 صباحاً. والباقي هنا.'), ['يبدأ 9:00 صباحاً.', 'والباقي هنا.']);
  assert.deepEqual(splitFirstSentence('الرسوم 24.99 يورو؟ نعم. ثابتة.'), ['الرسوم 24.99 يورو؟', 'نعم. ثابتة.']);
  assert.deepEqual(splitFirstSentence(''), ['', '']);
});

test('app layout: compact hero, no alternating bands; tool sections compact by default', () => {
  assert.equal(isCompactHero({ layout: 'app' }), true);
  assert.equal(isCompactHero({ section: 'tests' }), true);
  assert.equal(isCompactHero({ section: 'cards', hero: 'full' }), false);
  assert.equal(isCompactHero({ section: 'abroad' }), false);
  const plan = planSections({ ...PAGE, layout: 'app', sections: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] });
  assert.ok(plan.every((s: { alt: boolean }) => !s.alt));
});

test('collectBlocks visits «اعرف أكثر» blocks (section.more and more blocks)', () => {
  const page = {
    sections: [
      { id: 'x', blocks: [{ type: 'more', blocks: [{ type: 'facts', items: [] }] }], more: { blocks: [{ type: 'table', rows: [] }] } },
    ],
  };
  const types = collectBlocks(page).map((entry: { block: { type: string } }) => entry.block.type);
  assert.deepEqual(types.sort(), ['facts', 'more', 'table']);
});

test('buildPageSchema appends page.extraSchema and the extra option, ignores unknown fields', () => {
  const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'x' };
  const schemas = buildPageSchema({ ...PAGE, language: 'de', topic: 'numbers', extraSchema: [app] }, { siteUrl: SITE, extra: { '@type': 'HowTo' } });
  assert.deepEqual(schemas.map((s: { '@type': string }) => s['@type']), ['Article', 'BreadcrumbList', 'FAQPage', 'WebApplication', 'HowTo']);
  const meta = buildKitMetadata({ ...PAGE, language: 'de', routeKey: 'x' }, { siteUrl: SITE });
  assert.equal(meta.alternates.canonical, `${SITE}${PAGE.path}`);
});

test('planSections numbers, alternates, teases the next section and places 2 ads max', () => {
  const sections = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, title: `t-${id}` }));
  const plan = planSections({ ...PAGE, sections });
  assert.deepEqual(plan.map((p) => p.number), [1, 2, 3, 4, 5]);
  assert.deepEqual(plan.map((p) => p.alt), [false, true, false, true, false]);
  assert.deepEqual(plan[0].next, { id: 'b', title: 't-b' });
  assert.equal(plan[4].next, null);
  assert.deepEqual(plan.map((p) => p.adSlotId), [null, 'abroad-italy-work-contracts-1', null, 'abroad-italy-work-contracts-2', null]);
  // 4 sections: no ad after the last one.
  assert.equal(planSections({ ...PAGE, sections: sections.slice(0, 4) })[3].adSlotId, null);
});

test('splitCountdown', () => {
  assert.deepEqual(splitCountdown(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), { days: 2, hours: 3, minutes: 4, seconds: 5 });
  assert.equal(splitCountdown(0), null);
  assert.equal(splitCountdown(-5), null);
});

test('icon names: pure list matches the Phosphor map in kit-icons.js', () => {
  const source = readFileSync('src/components/kit/kit-icons.js', 'utf8');
  const mapBody = source.slice(source.indexOf('export const KIT_ICONS'), source.indexOf('});', source.indexOf('export const KIT_ICONS')));
  const keys = [...mapBody.matchAll(/^\s+([a-z]+):\s+[A-Z]\w+,/gm)].map((m) => m[1]);
  assert.deepEqual([...keys].sort(), [...KIT_ICON_NAMES].sort());
  for (const names of Object.values(SECTION_MOTIFS)) for (const name of names) assert.ok(isKitIconName(name), name);
});

test('orderHubGroups: tools first, articles last as المقالات, planned not counted, empty groups dropped', () => {
  const groups = orderHubGroups([
    { title: 'مقالات أ', kind: 'articles', items: [{ href: '/a', title: 'A' }] },
    { title: 'أدوات', items: [{ href: '/t', title: 'T' }], planned: [{ title: 'P', path: '/p', status: 'planned' }] },
    { title: 'فارغة', items: [], planned: [{ title: 'Q', status: 'planned' }] },
    { title: 'مقالات ب', kind: 'articles', items: [{ title: 'B soon', status: 'planned' }] },
  ]);
  assert.deepEqual(groups.map((g) => g.title), ['أدوات', HUB_ARTICLES_LABEL]);
  assert.equal(groups[0].items.length, 1);
  assert.deepEqual(groups[0].planned.map((p: { title: string }) => p.title), ['P']);
  assert.deepEqual(groups[1].items.map((i: { title: string }) => i.title), ['A']);
  assert.deepEqual(groups[1].planned.map((p: { title: string }) => p.title), ['B soon']);
});

test('webApplication adds a WebApplication node; empty crumbs still give home › page', () => {
  const schemas = buildPageSchema({ ...PAGE, crumbs: [], greetingGroups: [1], webApplication: { name: 'بطاقات العيد', category: 'DesignApplication' } }, { siteUrl: SITE });
  const app = schemas.find((s: { '@type': string }) => s['@type'] === 'WebApplication');
  assert.equal(app.name, 'بطاقات العيد');
  assert.equal(app.applicationCategory, 'DesignApplication');
  assert.equal(app.operatingSystem, 'Any');
  assert.equal(app.inLanguage, 'ar');
  assert.equal(app.offers.price, '0');
  const crumbs = getPageCrumbs({ ...PAGE, crumbs: [] });
  assert.deepEqual(crumbs, [{ name: PAGE.h1, path: PAGE.path }]);
  const list = schemas.find((s: { '@type': string }) => s['@type'] === 'BreadcrumbList');
  assert.deepEqual(list.itemListElement.map((i: { name: string }) => i.name), ['الرئيسية', PAGE.h1]);
});

import { auditPageFreshness, collectBlocks, collectPages } from '@/components/kit/freshness';

test('auditPageFreshness flags due reviews, unchecked sources and expired nextDate blocks', () => {
  const page = {
    path: '/abroad/x',
    h1: 'x',
    reviewBy: '2026-12-22',
    sources: [
      { label: 'checked', url: 'https://a.example', checked: '2026-12-01' },
      { label: 'unchecked', url: 'https://b.example' },
    ],
    sections: [
      { id: 's1', blocks: [{ type: 'nextDate', dates: [{ label: 'a', iso: '2026-01-01' }, { label: 'b', iso: '2026-02-01' }] }] },
      {
        id: 's2',
        blocks: [{ type: 'tabs', items: [{ label: 't', blocks: [{ type: 'nextDate', dates: [{ label: 'c', iso: '2027-01-12' }] }] }] }],
      },
    ],
  };
  const issues = auditPageFreshness(page, '2026-12-22');
  assert.deepEqual(issues.map((i: { kind: string }) => i.kind), ['review-due', 'source-unchecked', 'next-date-expired']);
  assert.match(issues[2].detail, /last date 2026-02-01/);
  assert.equal(collectBlocks(page).length, 3);
  // reviewBy in the future, all checked, future dates → clean.
  assert.deepEqual(auditPageFreshness({ ...page, reviewBy: '2027-06-01', sources: [page.sources[0]], sections: [page.sections[1]] }, '2026-12-22'), []);
});

test('collectPages finds page objects inside module exports, deduped by path', () => {
  const a = { path: '/learn/a', h1: 'A' };
  const pages = collectPages([{ LIST: [a, { path: '/learn/b', h1: 'B' }] }, { page: a }, { other: { path: 'x' } }]);
  assert.deepEqual(pages.map((p: { path: string }) => p.path), ['/learn/a', '/learn/b']);
});

test('splitBidiRuns isolates Latin runs; Arabic punctuation and the final period stay outside', async () => {
  const { splitBidiRuns, hasLatinRun } = await import('@/components/kit/bidi');
  const show = (text: string) =>
    splitBidiRuns(text).map((p: { text: string; latin: boolean }) => (p.latin ? `[${p.text}]` : p.text)).join('');
  // A Latin list: one run, the final period outside.
  assert.equal(show('من 0 إلى 12 كلمات تُحفظ: null, eins, zwei, zehn, elf, zwölf.'), 'من 0 إلى 12 كلمات تُحفظ: [null, eins, zwei, zehn, elf, zwölf].');
  // Equation with a number: the number joins the run.
  assert.equal(show('فـ 21 = einundzwanzig أي "واحد وعشرون".'), 'فـ [21 = einundzwanzig] أي "واحد وعشرون".');
  // + before Arabic and the Arabic comma stay outside; a number in parentheses joins the word.
  assert.equal(show('من 13 إلى 19: الرقم + zehn، مثل dreizehn (13).'), 'من 13 إلى 19: الرقم + [zehn]، مثل [dreizehn (13)].');
  // A parenthesised term keeps its parentheses (also with a no-break space inside).
  assert.equal(show('طلب تصريح العمل (Nulla\u00A0Osta) باسمك'), 'طلب تصريح العمل [(Nulla\u00A0Osta)] باسمك');
  // Quotes stay outside the run; times and plain numbers are not runs.
  assert.equal(show('ظرفاً: "Ich gehe montags" أي'), 'ظرفاً: "[Ich gehe montags]" أي');
  assert.equal(hasLatinRun('الساعة 9:00 بتوقيت إيطاليا، 12 يناير'), false);
  // A string with no Arabic is one run, final period included.
  assert.equal(show('Ich arbeite am Montag.'), '[Ich arbeite am Montag.]');
  assert.deepEqual(splitBidiRuns(undefined), []);
});
