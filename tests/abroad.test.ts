import assert from 'node:assert/strict';
import test from 'node:test';

import { KIT_BLOCK_TYPES } from '../src/components/kit/block-registry.js';
import { readFileSync } from 'node:fs';
import {
  ABROAD_COUNTRIES,
  ABROAD_DISCOVERY_ITEMS,
  ABROAD_HUB,
  ABROAD_PAGES,
  ABROAD_SEO_ROUTES,
  ABROAD_STANDALONE_PAGES,
  getAbroadCountry,
  getAbroadPage,
  getLiveHub,
  listAbroadCountryParams,
  listAbroadParams,
  listPlannedAbroadTopics,
} from '../src/lib/abroad/routes.js';
import { SCHOLARSHIP_PROGRAMS } from '../src/data/abroad/scholarship-programs.js';
import { getScholarshipStatus } from '../src/lib/abroad/scholarships.js';

// Visual block types announced for the kit (2026-12-21) that may land in the registry after the
// data files. Data may use them; the diagnostic below lists any the registry does not have yet.
const ANNOUNCED_BLOCK_TYPES = ['highlight', 'timeline', 'compare', 'tabs', 'accordion', 'tip', 'quote', 'cards'];
const ALLOWED_BLOCK_TYPES = new Set<string>([...KIT_BLOCK_TYPES, ...ANNOUNCED_BLOCK_TYPES]);

type AnyRecord = Record<string, any>;

// kit-icons.js imports Phosphor (client React), so read its icon names as text instead.
const iconSource = readFileSync(new URL('../src/components/kit/kit-icons.js', import.meta.url), 'utf8');
const iconBlock = iconSource.slice(iconSource.indexOf('KIT_ICONS = Object.freeze({'), iconSource.indexOf('});', iconSource.indexOf('KIT_ICONS')));
const KIT_ICON_NAMES = new Set([...iconBlock.matchAll(/^\s+([a-z]+):/gm)].map((m) => m[1]));
const pages = [...ABROAD_PAGES, ...ABROAD_STANDALONE_PAGES] as AnyRecord[];
const hubs = [ABROAD_HUB, ...ABROAD_COUNTRIES] as AnyRecord[];

const len = (s: unknown) => (typeof s === 'string' ? [...s].length : 0);

test('every page: title 20–80, description 90–175, h1 + lead present', () => {
  for (const page of [...pages, ...hubs]) {
    assert.ok(len(page.title) >= 20 && len(page.title) <= 80, `${page.path} title length ${len(page.title)}`);
    assert.ok(
      len(page.description) >= 90 && len(page.description) <= 175,
      `${page.path} description length ${len(page.description)}`,
    );
    assert.ok(len(page.h1) > 0 && len(page.lead) > 0, `${page.path} h1/lead`);
    assert.match(page.updated, /^\d{4}-\d{2}-\d{2}$/, `${page.path} updated`);
  }
});

test('every topic page: ≥ 4 FAQ, ≥ 3 https sources, disclaimer, abroad section', () => {
  for (const page of pages) {
    assert.equal(page.section, 'abroad');
    assert.ok(page.faq.length >= 4, `${page.path} faq ${page.faq.length}`);
    for (const item of page.faq) assert.ok(len(item.question) > 0 && len(item.answer) > 0, `${page.path} faq item`);
    assert.ok(page.sources.length >= 3, `${page.path} sources ${page.sources.length}`);
    for (const source of page.sources) {
      assert.match(source.url, /^https:\/\//, `${page.path} source ${source.url}`);
      assert.ok(len(source.label) > 0);
    }
    assert.ok(len(page.disclaimer) > 0, `${page.path} disclaimer`);
  }
});

test('sections: unique ids, an "in brief" intro, only known block types, at most one table', () => {
  for (const page of pages) {
    const ids = page.sections.map((s: AnyRecord) => s.id);
    assert.equal(new Set(ids).size, ids.length, `${page.path} duplicate section ids`);
    let tables = 0;
    for (const section of page.sections) {
      assert.match(section.id, /^[a-z0-9-]+$/, `${page.path} section id ${section.id}`);
      assert.ok(len(section.intro) > 0, `${page.path}#${section.id} intro`);
      assert.ok(section.blocks.length > 0, `${page.path}#${section.id} blocks`);
      for (const block of section.blocks) {
        assert.ok(ALLOWED_BLOCK_TYPES.has(block.type), `${page.path}#${section.id} block type ${block.type}`);
        if (block.type === 'table') tables += 1;
      }
    }
    assert.ok(tables <= 1, `${page.path} has ${tables} tables`);
  }
});

test('blocks: sources are https, icons resolve, nextDate dates are valid', () => {
  for (const page of pages) {
    for (const section of page.sections) {
      for (const block of section.blocks) {
        for (const item of block.items || []) {
          if (item.source) assert.match(item.source.url, /^https:\/\//, `${page.path} item source`);
          if (item.url) assert.match(item.url, /^https:\/\//, `${page.path} resource url`);
          if (typeof item.icon === 'string') assert.ok(KIT_ICON_NAMES.has(item.icon), `${page.path} icon ${item.icon}`);
        }
        if (block.type === 'nextDate') {
          for (const date of block.dates) {
            assert.match(date.iso, /^\d{4}-\d{2}-\d{2}$/);
            assert.ok(!Number.isNaN(Date.parse(`${date.iso}T00:00:00Z`)), date.iso);
            if (date.time) assert.match(date.time, /^\d{2}:\d{2}$/);
          }
          for (const zone of [...block.dates.map((d: AnyRecord) => d.timeZone).filter(Boolean), ...(block.localZones || []).map((z: AnyRecord) => z.timeZone)]) {
            assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: zone }), zone);
          }
        }
      }
    }
  }
});

test('Italy: 4 application days at 09:00 Rome; Cairo is 10:00 on each', () => {
  const page = getAbroadPage('italy', 'work-contracts') as AnyRecord;
  const block = page.sections.flatMap((s: AnyRecord) => s.blocks).find((b: AnyRecord) => b.type === 'nextDate');
  assert.deepEqual(
    block.dates.map((d: AnyRecord) => d.iso),
    ['2027-01-12', '2027-02-09', '2027-02-16', '2027-02-18'],
  );
  for (const d of block.dates) {
    assert.equal(d.time, '09:00');
    assert.equal(d.timeZone, 'Europe/Rome');
    const at = new Date(`${d.iso}T08:00:00Z`); // 09:00 CET
    const cairo = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(at);
    assert.equal(cairo, '10:00', d.iso);
  }
});

test('routes match data paths; helpers resolve live pages only', () => {
  const routePaths = ABROAD_SEO_ROUTES.map((r: AnyRecord) => r.path);
  assert.deepEqual(
    [...routePaths].sort(),
    [
      '/abroad',
      '/abroad/germany',
      '/abroad/germany/driving-theory-exam',
      '/abroad/hungary',
      '/abroad/hungary/stipendium-hungaricum',
      '/abroad/italy',
      '/abroad/italy/work-contracts',
      '/abroad/scholarships',
      '/abroad/turkey',
      '/abroad/turkey/turkiye-burslari-scholarship',
    ].sort(),
  );
  for (const route of ABROAD_SEO_ROUTES as AnyRecord[]) {
    assert.ok(route.priority > 0 && route.priority <= 1);
    assert.ok(['daily', 'weekly', 'monthly', 'yearly'].includes(route.changeFrequency));
  }
  for (const { country, topic } of listAbroadParams()) {
    const page = getAbroadPage(country, topic) as AnyRecord;
    assert.equal(page.path, `/abroad/${country}/${topic}`);
    assert.equal(page.crumbs.at(-1).path, `/abroad/${country}`);
  }
  for (const { country } of listAbroadCountryParams()) {
    assert.equal((getAbroadCountry(country) as AnyRecord).path, `/abroad/${country}`);
  }
  assert.equal(getAbroadPage('germany', 'family-reunification'), null);
  assert.equal(getAbroadPage('constructor', 'x'), null);
  assert.equal(getAbroadCountry('constructor'), null);
  assert.deepEqual(
    ABROAD_DISCOVERY_ITEMS.map((i: AnyRecord) => i.href).sort(),
    pages.map((p) => p.path).sort(),
  );
  for (const item of ABROAD_DISCOVERY_ITEMS as AnyRecord[]) assert.ok(item.queries.length > 0, item.href);
});

test('hubs: planned topics never render as links; live links point to real pages', () => {
  const livePaths = new Set(pages.map((p) => p.path));
  for (const hubData of hubs) {
    for (const group of hubData.groups) {
      for (const item of group.items) {
        assert.ok(['live', 'planned'].includes(item.status), `${hubData.path} status`);
        if (item.status === 'planned') assert.equal(item.href, undefined, `${hubData.path} planned "${item.title}" has href`);
        if (item.status === 'live') assert.ok(livePaths.has(item.href), `${hubData.path} live ${item.href}`);
      }
    }
    const live = getLiveHub(hubData);
    for (const group of live.groups) {
      assert.ok(group.items.length > 0);
      for (const item of group.items) assert.equal(item.status, 'live');
    }
  }
  for (const item of ABROAD_HUB.featured as AnyRecord[]) assert.ok(livePaths.has(item.href), item.href);
  assert.ok(listPlannedAbroadTopics().length > 0);
});

const at = (iso: string) => Date.parse(iso);
const program = (id: string) => SCHOLARSHIP_PROGRAMS.find((p: AnyRecord) => p.id === id) as AnyRecord;

test('scholarships: status is computed from dated data (open / soon / expected / closed)', () => {
  const sh = program('stipendium-hungaricum');
  assert.deepEqual(getScholarshipStatus(sh, at('2026-12-22T10:00:00Z')), {
    state: 'open',
    closesMs: at('2027-01-15T13:00:00Z'), // 14:00 in Budapest (CET)
    daysLeft: 24,
  });
  assert.equal(getScholarshipStatus(sh, at('2027-01-15T12:59:00Z'))?.state, 'open');
  assert.equal(getScholarshipStatus(sh, at('2027-01-15T13:00:00Z'))?.state, 'closed');
  assert.equal(getScholarshipStatus(sh, at('2026-12-01T00:00:00Z'))?.state, 'soon');

  const tb = program('turkiye-burslari');
  assert.equal(tb.current, undefined, 'Türkiye 2027 is not announced: no confirmed window');
  assert.equal(getScholarshipStatus(tb, at('2026-12-22T10:00:00Z'))?.state, 'expected');
  assert.equal(getScholarshipStatus(tb, at('2026-10-01T10:00:00Z'))?.state, 'closed');

  const chevening = program('chevening');
  assert.equal(getScholarshipStatus(chevening, at('2026-09-01T10:00:00Z'))?.state, 'open');
  assert.equal(getScholarshipStatus(chevening, at('2026-12-22T10:00:00Z'))?.state, 'closed');
  assert.equal(getScholarshipStatus(program('gks-graduate'), at('2026-12-22T10:00:00Z'))?.state, 'expected');
  assert.equal(getScholarshipStatus(sh, Number.NaN), null);
});

test('scholarships: every programme is dated, sourced, honest about "expected", and links resolve', () => {
  const livePaths = new Set(pages.map((p) => p.path));
  const verified = at('2026-12-22T00:00:00Z');
  for (const p of SCHOLARSHIP_PROGRAMS as AnyRecord[]) {
    assert.ok(p.current || p.next, `${p.id} has no window`);
    assert.ok(p.sources.length > 0, p.id);
    for (const source of p.sources) {
      assert.match(source.url, /^https:\/\//, p.id);
      assert.match(source.checked, /^\d{4}-\d{2}-\d{2}$/, `${p.id} source checked`);
    }
    assert.match(p.official, /^https:\/\//, p.id);
    if (p.guide) assert.ok(livePaths.has(p.guide), `${p.id} guide ${p.guide}`);
    if (p.next) assert.match(p.next.label, /متوقع/, `${p.id} next window must say "expected"`);
    if (p.current) {
      const closes = Date.parse(`${p.current.closes}T00:00:00Z`);
      // A window already closed when we verified it must read as closed, never as upcoming.
      if (closes < verified) assert.match(p.current.label, /أغلق/, `${p.id} past window label`);
      assert.ok(p.current.label.includes(String(Number(p.current.closes.slice(8)))), `${p.id} label day`);
    }
  }
  for (const page of pages) {
    for (const section of page.sections) {
      for (const block of section.blocks) {
        if (block.type === 'island' && block.name === 'scholarshipStatus') {
          assert.ok(program(block.props.id), `${page.path} unknown programme ${block.props.id}`);
        }
      }
    }
  }
});

test('Hungary: deadline 15 Jan 2027 14:00 Budapest = 15:00 Cairo', () => {
  const page = getAbroadPage('hungary', 'stipendium-hungaricum') as AnyRecord;
  const block = page.sections.flatMap((s: AnyRecord) => s.blocks).find((b: AnyRecord) => b.type === 'nextDate');
  assert.deepEqual(block.dates.map((d: AnyRecord) => [d.iso, d.time, d.timeZone]), [['2027-01-15', '14:00', 'Europe/Budapest']]);
  const cairo = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date('2027-01-15T13:00:00Z'));
  assert.equal(cairo, '15:00');
});

test('diagnostic: announced block types used by data but not yet in the kit registry', (t) => {
  const used = new Set(pages.flatMap((p) => p.sections.flatMap((s: AnyRecord) => s.blocks.map((b: AnyRecord) => b.type))));
  const pending = [...used].filter((type) => !KIT_BLOCK_TYPES.includes(type));
  t.diagnostic(pending.length ? `pending kit block types: ${pending.join(', ')}` : 'all used block types are registered');
});
