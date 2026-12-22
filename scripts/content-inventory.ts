/**
 * content-inventory — one greppable list of everything Miqatona already publishes,
 * so nobody (human or agent) builds a page that already exists.
 *
 *   npm run content:inventory          → writes docs/content-inventory.md
 *   npm run content:inventory -- --check "رواتب"   → prints matches only (no write)
 *
 * Sources: holiday event packages (name, status, type, country, primary + secondary
 * keywords) and every /tools page (route + title from its metadata). Matching in
 * --check is on normalized Arabic (alef/ya/ta-marbuta folded), so "راتب" finds
 * "رواتب" pages only if the word itself appears — search several forms.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EVENTS_DIR = path.join(ROOT, 'src/data/holidays/events');
const TOOLS_DIR = path.join(ROOT, 'src/app/tools');
const OUT = path.join(ROOT, 'docs/content-inventory.md');

type Row = { section: string; path: string; name: string; meta: string; keywords: string };

function readJson(file: string): any {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function strip(text: unknown): string {
  return String(text ?? '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/[|\n\r]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function eventRows(): Row[] {
  const rows: Row[] = [];
  for (const slug of fs.readdirSync(EVENTS_DIR).sort()) {
    const pkg = readJson(path.join(EVENTS_DIR, slug, 'package.json'));
    if (!pkg?.core) continue;
    const core = pkg.core;
    const seo = pkg.richContent?.seoMeta || {};
    const country = core._countryCode ? core._countryCode.toUpperCase() : 'عام';
    const when =
      core.type === 'monthly'
        ? `شهري يوم ${core.day}`
        : core.type === 'hijri'
          ? `هجري ${core.hijriMonth ?? ''}/${core.hijriDay ?? ''}`
          : core.type === 'fixed'
            ? `ثابت ${core.month ?? ''}/${core.day ?? ''}`
            : String(core.type || '');
    rows.push({
      section: 'events',
      path: `/holidays/${slug}`,
      name: strip(core.name),
      meta: `${pkg.publishStatus || '?'} · ${core.category || '-'} · ${country} · ${when}`,
      keywords: [seo.primaryKeyword, ...(seo.secondaryKeywords || []).slice(0, 4)]
        .map(strip)
        .filter(Boolean)
        .join('، '),
    });
  }
  return rows;
}

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/^page\.(jsx|tsx|js)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function toolRows(): Row[] {
  const rows: Row[] = [];
  for (const file of walk(TOOLS_DIR).sort()) {
    const rel = path.relative(path.join(ROOT, 'src/app'), path.dirname(file)).split(path.sep).join('/');
    const src = fs.readFileSync(file, 'utf8');
    const title =
      src.match(/\btitle:\s*['"`]([^'"`]{6,})['"`]/)?.[1] ||
      src.match(/const\s+(?:PAGE_)?TITLE\s*=\s*['"`]([^'"`]+)['"`]/)?.[1] ||
      src.match(/<h1[^>]*>\s*([^<{]{4,})/)?.[1] ||
      '';
    const parts = rel.split('/');
    rows.push({
      section: 'tools',
      path: `/${rel}`,
      name: strip(title) || '(عنوان من ملف محتوى مشترك)',
      meta: parts.length <= 2 ? 'hub' : parts[1],
      keywords: '',
    });
  }
  return rows;
}

/**
 * Kit sections (/abroad, /learn, /tests, /cards; 2026-12-21): pages are data files, so read
 * their registries (sitemap routes + discovery titles) instead of scraping page.jsx.
 */
async function kitRows(): Promise<Row[]> {
  const sections = [
    ['abroad', await import('../src/lib/abroad/routes.js')],
    ['learn', await import('../src/lib/learn/routes.js')],
    ['tests', await import('../src/lib/tests/routes.js')],
    ['cards', await import('../src/lib/cards/routes.js')],
  ] as const;
  const rows: Row[] = [];
  for (const [section, mod] of sections) {
    const m = mod as Record<string, any>;
    const key = section.toUpperCase();
    const routes: Array<{ path: string }> = m[`${key}_SEO_ROUTES`] || [];
    const items: Array<{ href: string; title: string; queries?: string[] }> = m[`${key}_DISCOVERY_ITEMS`] || [];
    for (const route of routes) {
      const item = items.find((i) => i.href === route.path);
      rows.push({
        section,
        path: route.path,
        name: strip(item?.title) || (route.path.split('/').length <= 2 ? `(${section} hub)` : '(hub)'),
        meta: route.path.split('/').length <= 2 ? 'hub' : section,
        keywords: (item?.queries || []).slice(0, 4).map(strip).join('، '),
      });
    }
  }
  return rows;
}

const FOLD: Array<[RegExp, string]> = [
  [/[إأآا]/g, 'ا'],
  [/ى/g, 'ي'],
  [/ة/g, 'ه'],
  [/[\u064B-\u0652\u0640]/g, ''],
];
function fold(text: string): string {
  return FOLD.reduce((acc, [re, to]) => acc.replace(re, to), text.toLowerCase());
}

const RETIRED_NOTE =
  'RETIRED (do not rebuild): /mwaqit-al-salat (prayer times), /calculators/*, /blog, /fahras, Qibla and Zakat tools.';

/** Every non-/tools route in src/app, read from disk so no route family is ever missed. */
function appRoutes(): string[] {
  const appDir = path.join(ROOT, 'src/app');
  return walk(appDir)
    .map((file) => '/' + path.relative(appDir, path.dirname(file)).split(path.sep).join('/'))
    .map((route) => (route === '/' ? '/' : route.replace(/\/$/, '')))
    .filter((route) => !route.startsWith('/tools'))
    .sort();
}

async function main() {
  const args = process.argv.slice(2);
  const checkIdx = args.indexOf('--check');
  const rows = [...eventRows(), ...toolRows(), ...(await kitRows())];

  if (checkIdx >= 0) {
    const terms = args.slice(checkIdx + 1).map(fold).filter(Boolean);
    if (!terms.length) {
      console.error('usage: npm run content:inventory -- --check "<كلمة>" ["<كلمة>" …]');
      process.exit(2);
    }
    const routeHits = appRoutes().filter((route) => terms.some((t) => fold(route).includes(t)));
    for (const route of routeHits) console.log(`ROUTE ${route}`);
    const hits = rows.filter((r) => {
      const hay = fold(`${r.path} ${r.name} ${r.keywords}`);
      return terms.some((t) => hay.includes(t));
    });
    for (const r of hits) console.log(`${r.path}  —  ${r.name}  [${r.meta}]${r.keywords ? `  {${r.keywords}}` : ''}`);
    console.log(`\n${hits.length} match(es) for: ${args.slice(checkIdx + 1).join(' | ')}`);
    return;
  }

  const events = rows.filter((r) => r.section === 'events');
  const tools = rows.filter((r) => r.section === 'tools');
  const kit = rows.filter((r) => !['events', 'tools'].includes(r.section));
  const lines = [
    '# Content inventory (generated, do not edit by hand)',
    '',
    `Generated by \`npm run content:inventory\`. ${events.length} events, ${tools.length} tool/guide pages.`,
    'Before building any page: `npm run content:inventory -- --check "<كلمة>" "<صيغة أخرى>"` and grep this file',
    'for the Arabic program/event name, not only the slug (see the sand-payment-saudi / saned-saudi duplicate).',
    '',
    '## Every route (from src/app; [param] = one page per country/city/date/event)',
    '',
    ...appRoutes().map((route) => `- ${route}`),
    '',
    `- ${RETIRED_NOTE}`,
    '- /holidays/country/[country] = "العطل الرسمية في {الدولة} {السنة}" list pages (one per country, already ranking).',
    '',
    `## Events (${events.length})`,
    '',
    '| Path | Name | Status · category · country · date rule | Primary + secondary keywords |',
    '|---|---|---|---|',
    ...events.map((r) => `| ${r.path} | ${r.name} | ${r.meta} | ${r.keywords} |`),
    '',
    `## Tools and guides (${tools.length})`,
    '',
    '| Path | Title | Category |',
    '|---|---|---|',
    ...tools.map((r) => `| ${r.path} | ${r.name} | ${r.meta} |`),
    '',
    `## Cards, tests, learn, abroad (${kit.length})`,
    '',
    '| Path | Title | Section | Search queries |',
    '|---|---|---|---|',
    ...kit.map((r) => `| ${r.path} | ${r.name} | ${r.meta} | ${r.keywords} |`),
    '',
  ];
  fs.writeFileSync(OUT, lines.join('\n'), 'utf8');
  console.log(`[content:inventory] wrote ${path.relative(ROOT, OUT)} (${events.length} events, ${tools.length} tools)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
