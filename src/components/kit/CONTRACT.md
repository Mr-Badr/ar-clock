# Page kit contract (sections /abroad, /learn, /cards, /tests — 2026-12-21, v2)

One mobile-first component kit for every new section. Pages are **data** (`src/data/<section>/*.js`) drawn by
`<PageRenderer page={...} />`. A new page = a new data file, no new layout code. Interactive tools are client
islands that sit inside the same page shell, between blocks. Import everything from `@/components/kit`.

## Reader experience (why the kit exists)
1. The first screen answers the search: H1 + one-line promise + 2–4 big answer chips. No scrolling for the core answer.
2. Every next section answers the reader's next question; section titles are questions or promises, written to the
   reader ("هل تحتاج امتحاناً أصلاً؟"), never labels ("معلومات عامة"). Long sections open with a one-line "باختصار".
3. Rhythm pulls the reader down: numbered sections, alternating surfaces, "القسم التالي" teaser, sticky chip TOC.
4. Facts are visual and scannable (highlight, cards, timeline, compare); tables are the last resort.
5. Mobile 375px first: one column, nothing hidden, no sideways scroll, tap targets ≥ 44px. Desktop adds a TOC rail.
6. Trust: "آخر تحديث" badge, sources panel, honest limits ("هذه معلومات وليست استشارة قانونية" where YMYL).

## Page data shape
```js
export const page = {
  section: 'abroad',                 // abroad | learn | cards | tests
  path: '/abroad/italy/work-contracts',
  title: 'عقود عمل إيطاليا: مواعيد التقديم وكيف تحصل على عقد حقيقي', // <title>, 20–80 chars
  description: '...',                // 90–175 chars
  keywords: ['...'],                 // optional, metadata only
  kicker: 'المغتربون · إيطاليا',      // small line above H1
  h1: 'عقود عمل إيطاليا',
  lead: 'one-line promise that answers the search directly',
  updated: '2026-12-21',             // ISO, last edit → schema dateModified; badge «آخر تحديث» only if ≠ verified
  verified: '2026-12-21',            // ISO, last time the facts were checked → hero badge «آخر تحقق» (falls back to updated)
  reviewBy: '2027-03-01',            // ISO, internal reminder for scripts/content-freshness.mjs; NEVER rendered
  readingMinutes: 6,
  layout: 'app',                     // optional: app layout (see "App layout" below)
  hero: 'compact',                   // optional: 'compact' | 'full' (default: compact for layout app/tool, webApplication, /cards, /tests)
  stats: [{ icon: 'book', label: '21 رقماً أساسياً' }], // optional: up to 3 small hero chips (string or { label, icon })
  crumbs: [{ name: 'المغتربون', path: '/abroad' }, { name: 'إيطاليا', path: '/abroad/italy' }],
  answer: {                                                           // optional
    chips: [{ label: 'أول يوم تقديم', value: '12 يناير', icon: 'date' }], // 2–4 big hero chips
    title: 'الخلاصة في 30 ثانية', points: ['...', '...'],              // answer box under the hero
  },
  motif: ['plane', 'passport', 'place'],  // optional hero icon motif (3 icon names); default per section
  sections: [
    {
      id: 'dates', title: 'متى أيام التقديم؟',
      brief: 'optional one-sentence "باختصار" line',
      intro: 'optional paragraph',
      tocLabel: 'optional short label for the TOC chips',
      teaser: true,                  // false hides the "القسم التالي" link
      more: { title: 'optional', text: '...' /* or blocks: [...] */ }, // «اعرف أكثر» fold at the section end
      blocks: [ /* blocks */ ],
    },
  ],
  faq: [{ question: '...', answer: '...' }],      // ≥ 4, rendered once + FAQPage schema once
  faqTitle: 'optional',
  sources: [{
    label: '...', url: 'https://...', description: 'optional',
    published: '2026-11-30',         // optional: the source's own date → «تاريخ المصدر: …»
    checked: '2026-12-21',           // last time we verified it → «تحققنا منه: …» (missing = flagged by the script)
  }],
  related: [{ href: '/learn/german/days-of-the-week', title: '...' }],
  disclaimer: 'optional (YMYL pages)',
  extraSchema: [ /* optional extra JSON-LD objects */ ],
  webApplication: { name: '...', category: 'DesignApplication' }, // optional → WebApplication node (free, any OS, ar)
  schemaType: 'Article',             // or 'WebPage' (hubs/tools)
  // Any other field (language, topic, route keys…) is ignored by the kit.
};
```

## Blocks (`type` → component)
Tables are the last resort: reach for highlight / cards / timeline / compare / tabs / accordion first.
Nested content (`text` = string | string[]; `blocks` = any kit blocks) stays in the server HTML even when folded.

| type | fields | renders |
|---|---|---|
| `paragraphs` | `items: string[]` | prose, max 3 short paragraphs per block |
| `highlight` | `items: [{ value, label, note?, source?: {label,url}, icon? }]` | one big number/date + one-line meaning; 2–3 side by side ≥ sm, 4 = 2×2 grid (max 4) |
| `cards` | `items: [{ icon?, title, text?, href?, more? }]` | IconCards: who / what / where grid, rotating chip colours |
| `timeline` | `items: [{ icon, title, body, when?, details? }]`, `detailsLabel?` | vertical journey with icon nodes; `details` (text or `{ blocks }`) folds into `<details>` |
| `steps` | `items: [{ title, body, when? }]` | StepTimeline: numbered vertical timeline |
| `compare` | `items: [{ title, badge?, tone: 'good' or 'warn' or 'neutral', points: string[], icon?, summary? }]` | 2–3 choice cards side by side, stacked on a phone |
| `tabs` | `items: [{ label, text?, blocks? }]` | Tabs (client): server HTML = hydrated HTML (no CLS); inactive panels `hidden="until-found"` (in the HTML, find-in-page opens them), ARIA + arrow keys |
| `accordion` | `items: [{ title, text?, blocks? }]`, `exclusive?` | native `<details>` list, smooth open/close |
| `tip` | `text`, `title?` | friendly aside (chat bubble). `callout` with `tone: 'tip'` renders identically |
| `quote` | `text`, `cite?` | one memorable sentence, centred |
| `facts` | `items: [{ label, value, note?, source?: {label,url} }]` | FactGrid: 1 col mobile, 2–3 cols ≥ sm |
| `table` | `columns: [{key,label}]`, `rows: object[]`, `caption?` | CardTable: real `<table>` ≥ md; < md each row is a card titled by column 1, other columns as label/value; every column visible |
| `checklist` | `tone: 'do' / 'dont' / 'mixed'`, `items: [{ text, tone? }]` | Checklist with ✓ / ✕ marks |
| `callout` | `tone: 'info' / 'tip' / 'warn'`, `title?`, `text` | tinted box + icon chip (tip → Tip bubble) |
| `resources` | `items: [{ name, url, description, badges?: ['رسمي','مجاني','بالعربية'] }]` | ResourceList (external links, official first) |
| `nextDate` | `dates: [{ label, iso: 'YYYY-MM-DD', time?: 'HH:MM', timeZone? }]`, `localZones?: [{label, timeZone}]`, `title?`, `zoneLabel?` | NextDateCard: live ticking countdown (client) + static list of all dates (server) |
| `wordList` | `lang: 'de' / 'fr' / 'en' / …`, `items: [{ word, meaning, say, note?, chip? }]`, `speak?: true` | WordCards (word LTR with lang attr, wraps anywhere); speech button only when a matching voice exists |
| `deck` | `lang`, `items: [{ word, meaning, say, badge?, example?, exampleMeaning?, note?, chip?, speak? }]` (`item.speak` = text read aloud instead of `word`, e.g. "A" for the tile "A a"), `speak?`, `label?`; `lang` may be a full tag (`en-GB`) to prefer that voice | WordDeck (client, SSR): 2-up tappable tiles (numeral `badge`, word fitted to the tile, Arabic meaning, Arabic-script pronunciation, speak button); tap flips to the back (example + memory trick); «بطاقات» toggle = one flashcard at a time (tap/Space/Enter flips, ←/→, swipe, prev/next buttons, progress bar). Every face is in the HTML |
| `rules` | `lang`, `items: [{ icon?, text, example?: { term, meaning?, tone?: 'dont' } }]` | RuleCards: icon chip + ONE line (≤ 60 chars) + one example chip (term over meaning) |
| `more` | `title?`, `text?`, `blocks?` | MoreDetails: «اعرف أكثر» native `<details>`; longer explanations live here, still in the HTML |
| `quiz` | `items: [{ question, options: string[], answer: number, explain? }]`, `title?` | server preview of Q1; interactive QuizCard lazy-loaded near the viewport; big options, instant feedback, progress bar, result badge + per-question dots (motion only without reduced-motion) |
| `island` | `name`, `props?` | section-specific client component from `islands={{ name: <Comp/> }}` (element or component) |

Icons are named (`KIT_ICON_NAMES` in `kit-icon-names.js`, a pure module safe in tests): plane, flight, bank, book,
work, office, calendar, date, car, chat, check, clock, euro, exam, document, gift, globe, graduation, heart, home, id,
info, idea, bolt, checklist, place, moon, money, passport, phone, question, law, seal, official, shield, sparkle, star,
student, language, trophy, person, people, warning, wallet. Unknown names fall back to a neutral icon.

Unknown block types and unregistered islands throw (no silent drops).

## App layout (`layout: 'app'`, /learn and /abroad articles)
A phone-app reading rhythm with ~half the visible text; every word of SEO depth stays in the HTML.
- Compact hero: H1, ONE short lead line (≤ 110 chars), up to 3 `stats` chips. No long answer box on /learn (its points go into a section `more`).
- Sections: no big numbers, no "القسم التالي" teaser, no alternating bands; title + one-line intro (≤ 90 chars on /learn).
- Visible budget: ≤ 2 short lines per card. Rules = `rules` cards; vocabulary = `deck`; detail = `more` / section `more`.
- Automatic density in this layout: `paragraphs` shows paragraph 1 and folds the rest; `timeline` shows the first sentence of each body and folds the rest with `details` under «اعرف أكثر»; `tip`/`callout` show the first sentence + inline «اعرف أكثر» (`splitFirstSentence` in `text-density.js`).
- Keep the primary keyword phrase visible in the H1, the lead, the first section title and the FAQ.

## Components (src/components/kit/, all exported from `@/components/kit`)
- `PageRenderer({ page, islands?, schema? })`
- `PageShell({ page, toc?, top?, schema?, progress?, children })`: top ad first in `<main>`, breadcrumbs, hero,
  sticky mobile chip TOC (< lg, scroll-spy, edge fade mask where more chips hide), sticky rail TOC (≥ lg), AdInArticle after sections 2 and 4 (only if
  another section follows), AdMultiplex at the end, reading-progress bar.
- `PageHero` (kicker, H1, promise, updated + reading-time badges, answer chips, drawn icon motif) · `AnswerBox` ·
  `Section` (number, question title, باختصار line, next-section teaser, alternating surface) · block components.
- `KitFaq` (native `<details>`; answers stay in the HTML) · `KitSources` (SourcesPanel) · `KitRelated`
  (SiteRelatedCardGrid) · `ShareBar.client` (WhatsApp, copy with feedback, native share).
- `HubPage({ hub, islands? })`: hero + featured cards (each with a CTA pill: `item.cta`, default per section: ابدأ الاختبار / صمّم بطاقتك / ابدأ الدرس / اقرأ الدليل) + dot-list groups (tools first, "المقالات" last). Group
  `planned: [{ title, path?, status: 'planned' }]` renders as a muted, unlinked "قريباً" list, not counted; groups
  with no live item are hidden.
- Breadcrumbs (visible + schema) = home › `page.crumbs` › the page itself; `crumbs: []` gives "الرئيسية › {h1}".
  `KitSources`, `KitFaq`, `KitRelated` render nothing when their list is empty or missing.
- Schema: `buildPageSchema(page, { extra? })` → `[Article|WebPage, BreadcrumbList, FAQPage?, WebApplication?, ...page.extraSchema, ...extra]`.
  `buildBreadcrumbList(crumbs)` in `src/lib/seo/breadcrumb-schema.js` (home first, absolute URLs).
- Metadata: `buildKitMetadata(page)` → `buildCanonicalMetadata({ title, description, keywords: page.keywords, url })`.

## Rendering, performance, SEO
- Server Components by default; client islands only: Tabs, NextDateLive, QuizCard (lazy), SpeakButton, WordDeck, KitToc,
  ReadingProgress, ShareBar. All SEO text (tab panels, accordion bodies, FAQ answers, all dates) is in the server HTML.
- Zero layout shift: islands render a same-size server preview or reserved min-height; ad slots reserve their space.
- No `new Date()` in server render; "now" exists only in the browser (useSyncExternalStore, null on the server).

## Freshness
- Hero shows «آخر تحقق: …» (`verified`, else `updated`); sources show «تاريخ المصدر» / «تحققنا منه» (Arabic dates in `<bdi>`).
- `reviewBy` is never shown to readers (no promises about future updates).
- When every `nextDate` date has passed, the card shows «انتهت مواعيد هذه الدورة؛ ننشر المواعيد الجديدة فور إعلانها
  رسمياً» and no countdown. Replace the dates as soon as the next round is announced.
- `npx tsx scripts/content-freshness.mjs [--strict] [--today=YYYY-MM-DD]` loads every page via
  `src/lib/{abroad,learn,tests,cards}/routes.js` + `src/data/<section>/**` and lists: pages with `reviewBy` ≤ today,
  sources without `checked`, `nextDate` blocks whose dates are all past. Exit 0 (report) or 1 with `--strict` when any
  issue exists. Pure logic: `src/components/kit/freshness.js` (`auditPageFreshness`, `collectBlocks`, `collectPages`).

## Style rules
CSS Modules inside the kit (works outside /tools layouts). Only semantic tokens `var(--…)` from the global theme;
no hex, no gradients, no decorative border stripes, no letter-spacing on Arabic, logical properties only,
`<bdi>`/`dir="auto"` for mixed-direction text. Calm, generous spacing; one accent colour per page; numbers and dates
large and readable. Alternate section surfaces for rhythm. Motion only under `prefers-reduced-motion: no-preference`
(smooth `<details>` via `::details-content`, tab fade, slow motif orbit).

## Arabic copy rules
Write TO the reader (أنت/لك), like a well-informed friend; short sentences; no filler openings; never mention
"keywords", "research" or "search intent"; every number has a source in `sources` or the fact's `source`;
mark uncertainty honestly ("تحقق من مركز الامتحان"). No em dashes in UI copy.

## Spacing and separation (owner rule, 2026-12-22)

- Sections are separated by **white space only**: never a line (`border-top/bottom`, `<hr>`) between
  sections or between rows of a list. Lists (FAQ, sources, accordion, date lists) are soft tinted cards
  (`--bg-subtle`, `--radius-lg`) with a 8–12px gap. Data tables keep their row lines.
- Rhythm, three tiers: between sections 80px phone / 112px desktop (section padding `--space-10` /
  `--space-14`) > between blocks 24–32px (`--space-6` / `--space-8`) > paragraph spacing.
- Check every new page at 375 and 1440 in screenshots before calling it done; apply
  `ui-ux-pro-max:ui-ux-pro-max` with `impeccable`.
