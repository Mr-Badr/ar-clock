import assert from 'node:assert/strict';
import test from 'node:test';

import { KIT_BLOCK_TYPES } from '../src/components/kit/block-registry.js';
import { hub } from '../src/data/learn/hub.js';
import {
  MAX_NUMBER,
  frenchNumberToWords,
  germanNumberToWords,
  germanYearToWords,
} from '../src/lib/learn/number-words.js';
import {
  LEARN_DISCOVERY_ITEMS,
  LEARN_PAGES,
  LEARN_SEO_ROUTES,
  getLearnPage,
  listLearnParams,
} from '../src/lib/learn/routes.js';

// ── German ───────────────────────────────────────────────────────────────────

const GERMAN: Array<[number, string]> = [
  [0, 'null'], [1, 'eins'], [2, 'zwei'], [3, 'drei'], [6, 'sechs'], [7, 'sieben'], [10, 'zehn'],
  [11, 'elf'], [12, 'zwölf'], [13, 'dreizehn'], [16, 'sechzehn'], [17, 'siebzehn'], [19, 'neunzehn'],
  [20, 'zwanzig'], [21, 'einundzwanzig'], [22, 'zweiundzwanzig'], [30, 'dreißig'], [31, 'einunddreißig'],
  [47, 'siebenundvierzig'], [60, 'sechzig'], [66, 'sechsundsechzig'], [70, 'siebzig'], [77, 'siebenundsiebzig'],
  [99, 'neunundneunzig'], [100, 'hundert'], [101, 'hunderteins'], [111, 'hundertelf'], [116, 'hundertsechzehn'],
  [121, 'hunderteinundzwanzig'], [200, 'zweihundert'], [365, 'dreihundertfünfundsechzig'],
  [999, 'neunhundertneunundneunzig'], [1000, 'tausend'], [1001, 'tausendeins'],
  [1100, 'tausendeinhundert'], [1234, 'tausendzweihundertvierunddreißig'], [2000, 'zweitausend'],
  [2026, 'zweitausendsechsundzwanzig'], [3450, 'dreitausendvierhundertfünfzig'], [10000, 'zehntausend'],
  [21000, 'einundzwanzigtausend'], [21001, 'einundzwanzigtausendeins'], [100000, 'hunderttausend'],
  [101000, 'hunderteintausend'], [101101, 'hunderteintausendeinhunderteins'],
  [5432, 'fünftausendvierhundertzweiunddreißig'],
  [999999, 'neunhundertneunundneunzigtausendneunhundertneunundneunzig'],
];

test('germanNumberToWords: known values', () => {
  for (const [n, expected] of GERMAN) assert.equal(germanNumberToWords(n), expected, String(n));
});

test('germanNumberToWords: explicitOne gives einhundert / eintausend', () => {
  assert.equal(germanNumberToWords(100, { explicitOne: true }), 'einhundert');
  assert.equal(germanNumberToWords(1000, { explicitOne: true }), 'eintausend');
  assert.equal(germanNumberToWords(1101, { explicitOne: true }), 'eintausendeinhunderteins');
  assert.equal(germanNumberToWords(100000, { explicitOne: true }), 'einhunderttausend');
});

test('germanNumberToWords: one word, never "einsund", never "eins" before tausend', () => {
  for (let n = 0; n <= MAX_NUMBER; n += 37) {
    const word = germanNumberToWords(n);
    assert.ok(!/\s/.test(word), `${n} has a space`);
    assert.ok(!word.includes('einsund') && !word.includes('einstausend') && !word.includes('einshundert'), String(n));
    if (n % 100 === 1) assert.ok(word.endsWith('eins'), String(n));
    else if (n % 10 === 1 && n % 100 > 20) assert.ok(/einund\p{L}+[zß]ig$/u.test(word), String(n));
  }
});

test('germanYearToWords: hundreds for 1100–1999, plain numbers from 2000', () => {
  assert.equal(germanYearToWords(1989), 'neunzehnhundertneunundachtzig');
  assert.equal(germanYearToWords(1995), 'neunzehnhundertfünfundneunzig');
  assert.equal(germanYearToWords(1900), 'neunzehnhundert');
  assert.equal(germanYearToWords(1100), 'elfhundert');
  assert.equal(germanYearToWords(2000), 'zweitausend');
  assert.equal(germanYearToWords(2026), 'zweitausendsechsundzwanzig');
});

// ── French ───────────────────────────────────────────────────────────────────

const FRENCH: Array<[number, string]> = [
  [0, 'zéro'], [1, 'un'], [10, 'dix'], [11, 'onze'], [16, 'seize'], [17, 'dix-sept'], [19, 'dix-neuf'],
  [20, 'vingt'], [21, 'vingt et un'], [22, 'vingt-deux'], [31, 'trente et un'], [41, 'quarante et un'],
  [51, 'cinquante et un'], [61, 'soixante et un'], [69, 'soixante-neuf'], [70, 'soixante-dix'],
  [71, 'soixante et onze'], [72, 'soixante-douze'], [77, 'soixante-dix-sept'], [79, 'soixante-dix-neuf'],
  [80, 'quatre-vingts'], [81, 'quatre-vingt-un'], [88, 'quatre-vingt-huit'], [90, 'quatre-vingt-dix'],
  [91, 'quatre-vingt-onze'], [97, 'quatre-vingt-dix-sept'], [99, 'quatre-vingt-dix-neuf'],
  [100, 'cent'], [101, 'cent un'], [180, 'cent quatre-vingts'], [200, 'deux cents'], [201, 'deux cent un'],
  [280, 'deux cent quatre-vingts'], [321, 'trois cent vingt et un'], [999, 'neuf cent quatre-vingt-dix-neuf'],
  [1000, 'mille'], [1001, 'mille un'], [1200, 'mille deux cents'], [1635, 'mille six cent trente-cinq'],
  [1990, 'mille neuf cent quatre-vingt-dix'], [2000, 'deux mille'], [2026, 'deux mille vingt-six'],
  [21000, 'vingt et un mille'], [80000, 'quatre-vingt mille'], [80080, 'quatre-vingt mille quatre-vingts'],
  [100000, 'cent mille'], [200000, 'deux cent mille'], [200200, 'deux cent mille deux cents'],
  [180000, 'cent quatre-vingt mille'], [71071, 'soixante et onze mille soixante et onze'],
  [999999, 'neuf cent quatre-vingt-dix-neuf mille neuf cent quatre-vingt-dix-neuf'],
];

test('frenchNumberToWords: traditional spelling', () => {
  for (const [n, expected] of FRENCH) assert.equal(frenchNumberToWords(n), expected, String(n));
});

test('frenchNumberToWords: 1990 rectifications hyphenate every element', () => {
  const cases: Array<[number, string]> = [
    [21, 'vingt-et-un'], [71, 'soixante-et-onze'], [81, 'quatre-vingt-un'], [80, 'quatre-vingts'],
    [101, 'cent-un'], [200, 'deux-cents'], [201, 'deux-cent-un'], [1000, 'mille'], [2000, 'deux-mille'],
    [1635, 'mille-six-cent-trente-cinq'], [21602, 'vingt-et-un-mille-six-cent-deux'],
    [80000, 'quatre-vingt-mille'], [200000, 'deux-cent-mille'],
  ];
  for (const [n, expected] of cases) assert.equal(frenchNumberToWords(n, { reform1990: true }), expected, String(n));
  // reformed spelling = traditional spelling with spaces turned into hyphens
  for (let n = 0; n <= MAX_NUMBER; n += 53) {
    assert.equal(frenchNumberToWords(n, { reform1990: true }), frenchNumberToWords(n).replace(/ /g, '-'), String(n));
  }
});

test('frenchNumberToWords: no "et" with 81/91, no plural before mille', () => {
  for (let n = 0; n <= MAX_NUMBER; n += 41) {
    const word = frenchNumberToWords(n);
    assert.ok(!word.includes('quatre-vingt et'), String(n));
    assert.ok(!/(cents|vingts) mille/.test(word), String(n));
    assert.ok(!word.startsWith('un mille'), String(n));
  }
});

test('number words reject out-of-range input', () => {
  for (const bad of [-1, 1_000_000, 1.5, Number.NaN]) {
    assert.throws(() => germanNumberToWords(bad), RangeError);
    assert.throws(() => frenchNumberToWords(bad), RangeError);
  }
});

// ── Page data ────────────────────────────────────────────────────────────────

const BLOCK_TYPES = new Set<string>(KIT_BLOCK_TYPES);

test('learn pages follow the kit contract', () => {
  assert.ok(LEARN_PAGES.length >= 4);
  for (const page of LEARN_PAGES as any[]) {
    const where = page.path;
    assert.equal(page.section, 'learn', where);
    assert.equal(page.path, `/learn/${page.language}/${page.topic}`, where);
    assert.ok(page.title.length >= 20 && page.title.length <= 80, `${where} title ${page.title.length}`);
    assert.ok(page.description.length >= 90 && page.description.length <= 175, `${where} description ${page.description.length}`);
    assert.ok(page.h1 && page.lead && page.kicker, where);
    assert.match(page.updated, /^\d{4}-\d{2}-\d{2}$/, where);
    assert.ok(page.faq.length >= 4, `${where} faq`);
    for (const item of page.faq) assert.ok(item.question && item.answer, where);
    assert.ok(page.sources.length >= 3, `${where} sources`);
    for (const source of page.sources) assert.match(source.url, /^https:\/\//, where);
    for (const link of page.related) assert.match(link.href, /^\/[a-z]/, where);

    const ids = page.sections.map((s: any) => s.id);
    assert.equal(new Set(ids).size, ids.length, `${where} duplicate section ids`);

    let quizCount = 0;
    const quizSections: number[] = [];
    page.sections.forEach((section: any, index: number) => {
      if (section.blocks.some((b: any) => b.type === 'quiz')) quizSections.push(index);
    });
    // a quiz mid-page as a hook, and one at the end
    assert.ok(quizSections.length >= 2 && quizSections[0] < page.sections.length / 2, `${where} needs a mid-page quiz`);
    assert.equal(quizSections[quizSections.length - 1], page.sections.length - 1, `${where} ends with a quiz`);
    // app layout: the first block of the first section is the word deck; no long answer box
    assert.equal(page.layout, 'app', `${where} uses the app layout`);
    assert.equal(page.sections[0].blocks[0].type, 'deck', `${where} starts with the word deck`);
    assert.ok(!page.answer?.points?.length, `${where} moves the answer points into «اعرف أكثر»`);
    assert.ok(Array.isArray(page.stats) && page.stats.length >= 2 && page.stats.length <= 3, `${where} hero stat chips`);
    assert.ok(page.lead.length <= 110, `${where} lead is one short line (${page.lead.length})`);
    for (const section of page.sections) {
      assert.ok(section.intro && section.intro.length <= 90, `${where}#${section.id} needs a one-line intro (${section.intro?.length})`);
      assert.ok(section.title, `${where}#${section.id}`);
      for (const block of section.blocks) {
        assert.ok(BLOCK_TYPES.has(block.type), `${where}#${section.id} unknown block ${block.type}`);
        if (block.type === 'rules') {
          for (const rule of block.items) assert.ok(rule.text.length <= 60, `${where} rule too long: ${rule.text}`);
        }
        if (block.type === 'wordList' || block.type === 'deck') {
          assert.ok(['de', 'fr', 'en'].includes(block.lang), where);
          for (const item of block.items) assert.ok(item.word && item.meaning && item.say, `${where} ${item.word}`);
        }
        if (block.type === 'table') {
          for (const row of block.rows) {
            for (const col of block.columns) assert.ok(row[col.key] !== undefined && row[col.key] !== '', `${where} table ${col.key}`);
          }
        }
        if (block.type === 'quiz') {
          quizCount += block.items.length;
          for (const q of block.items) {
            assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where} quiz: ${q.question}`);
            assert.equal(new Set(q.options).size, q.options.length, `${where} quiz duplicate options: ${q.question}`);
          }
        }
      }
    }
    assert.ok(quizCount >= 8, `${where} quiz count ${quizCount}`);
  }
});

test('german numbers page exposes the converter island and computed tables', () => {
  const page: any = getLearnPage('german', 'numbers');
  assert.ok(page);
  const blocks = page.sections.flatMap((s: any) => s.blocks);
  assert.ok(blocks.some((b: any) => b.type === 'island' && b.name === 'numberToWords'));
  const json = JSON.stringify(page);
  assert.ok(json.includes('einundzwanzigtausend'));
  assert.ok(json.includes('neunzehnhundertneunundachtzig'));
});

test('routes: lookup, params, sitemap and discovery stay in sync', () => {
  assert.equal(getLearnPage('german', 'days-of-the-week')?.path, '/learn/german/days-of-the-week');
  assert.equal(getLearnPage('german', 'nope'), null);
  assert.equal(getLearnPage(undefined as any, 'numbers'), null);
  const params = listLearnParams();
  assert.equal(params.length, LEARN_PAGES.length);
  assert.ok(params.some((p) => p.language === 'french' && p.topic === 'months'));
  const paths = LEARN_SEO_ROUTES.map((r) => r.path);
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes('/learn'));
  assert.equal(LEARN_DISCOVERY_ITEMS.length, LEARN_PAGES.length);
});

test('hub links only to built pages; planned items carry no href', () => {
  const live = new Set(LEARN_PAGES.map((p: any) => p.path));
  const items = [...hub.featured, ...hub.groups.flatMap((g: any) => g.items)] as any[];
  for (const item of items) assert.ok(live.has(item.href), `hub links to unbuilt ${item.href}`);
  for (const item of hub.groups.flatMap((g: any) => g.planned ?? []) as any[]) {
    assert.equal(item.status, 'planned');
    assert.equal(item.href, undefined, item.title);
    assert.ok(!live.has(item.path), `${item.path} is built; move it to items`);
  }
  for (const p of live) assert.ok(items.some((i) => i.href === p), `hub misses ${p}`);
  assert.ok(hub.faq.length >= 4);
  assert.ok(hub.description.length >= 90 && hub.description.length <= 175);
});

test('alphabet pages: 26 letter tiles A–Z with name, sound and an example', () => {
  for (const language of ['english', 'french']) {
    const page: any = getLearnPage(language, 'alphabet');
    assert.ok(page, language);
    const deck = page.sections[0].blocks[0];
    assert.equal(deck.type, 'deck');
    assert.equal(deck.lang, language === 'english' ? 'en' : 'fr');
    assert.equal(deck.items.length, 26, language);
    deck.items.forEach((item: any, index: number) => {
      const upper = String.fromCharCode(65 + index);
      assert.equal(item.word, `${upper} ${upper.toLowerCase()}`, `${language} letter ${index}`);
      assert.ok(item.meaning && item.say.startsWith('صوته: '), `${language} ${upper}`);
      assert.ok(item.example && item.exampleMeaning && item.chip, `${language} ${upper} example`);
    });
    // every tile names the letter in Arabic script only
    for (const item of deck.items) assert.ok(!/[A-Za-z]/.test(item.meaning), `${language} ${item.word} name`);
  }
  assert.ok(LEARN_PAGES.some((p: any) => p.language === 'english'));
});

test('alphabet pages: vowel counts match the dictionaries (EN 5, FR 6 with y)', () => {
  const count = (language: string) =>
    getLearnPage(language, 'alphabet')!.sections[0].blocks[0].items.filter((i: any) => i.chip === 'حرف متحرك').length;
  assert.equal(count('english'), 5);
  assert.equal(count('french'), 6);
});
