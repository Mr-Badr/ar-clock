# miqatona.com — Claude Session Bootstrap

## What This App Is

Arabic-first (RTL) time, date, holiday and utilities site at **https://miqatona.com**, earning from
AdSense. Audiences by revenue: Arabs in Europe/N. America (highest RPM), Gulf, then the wider Arab world.
- **Current time** (`/time-now`) · **Time difference** (`/time-difference`) · **Dates/Hijri** (`/date`)
- **Holidays/events** (`/holidays`, `/holidays/country/[country]`): ~444 published events + country hubs
- **Tools** (`/tools/<category>/<tool>`): calculators, pay dates, benefits, guides
- **Ramadan imsakiya** (`/imsakiya`, parked for new work) · **Search** (`/search`)

Retired (hard 404, don't resurrect or link): `/mwaqit-al-salat`, `/blog`, `/fahras`, `/guides`;
`/calculators` → 301s to `/tools/*`.

## How we work (owner directive 2026-12-21)

Claude is a strategic partner, not a task executor: challenge weak ideas, research before deciding,
prefer value over activity, label facts vs hypotheses, never invent numbers.
Full model and approval boundaries: `.claude/strategy/operating-model.md`.
Before building any page/tool/event: skill `opportunity-evaluation`.

## Session Start Routine (load only what the task needs)

1. This file (auto-loaded).
2. `.claude/strategy/README.md`: knowledge index. `.claude/session-notes.md`: current state + handoff.
3. Strategic task → `strategy/roadmap.md` (what's next). Engineering task → `.claude/PROJECT_CONTEXT.md`
   (routes → files, gotchas, commands) and the matching `.claude/rules/*.md`.
4. Open source files only after that. End of a meaningful session: replace `session-notes.md` (template inside).

## Tech Stack

Next.js 16 · React 19 · TypeScript 5.9 · Tailwind v4 · shadcn/ui (new-york) · Radix UI · Phosphor icons
Prisma 7 + PostgreSQL (geo) · Adhan · Puppeteer + Cheerio (research scraping)
Hetzner VPS + Nginx, blue/green containers · GitHub Actions CI

## Critical npm Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (auto-runs `events:build`). Windows: `npx next dev --webpack -p 3000` if it crashes |
| `npm run build` | events:build + prisma:generate + seo:validate + next build + seo:audit:rendered |
| `npm run ci:check` | lint + typecheck + test:unit + seo:validate + validate:holidays (Windows: run steps individually, see PROJECT_CONTEXT §5) |
| `npm run events:build` | Compile holiday JSON → `src/data/holidays/generated/` (MUST run after editing any event JSON) |
| `npm run events:sync -- --slug <slug>` | Build + validate + publish one holiday event |
| `npm run events:new -- --slug <s> --name "<n>" --type fixed --category <c>` | Scaffold new event |
| `npm run validate:holidays[:strict]` | Validate holiday content quality |
| `npm run seo:validate` | Validate SEO architecture (gates the build) |
| `npm run content:inventory -- --check "<Arabic name>"` | Duplicate check before building anything |
| `npm run gsc:report` | Live Search Console report (read-only API) |
| `npm run growth:ctr -- --input=<gsc.csv>` | Search Console CTR triage |
| `npm run ads:readiness` | Google Ads landing page simulation |
| `npm run health:routes` | Route health check (add `--base=https://miqatona.com` for live) |

## Architecture — Data Flow

**Geo**: PostgreSQL → static snapshot `public/geo/` (default) → live DB only when `ENABLE_LIVE_GEO_DB=true`.
**Holidays**: author `src/data/holidays/events/<slug>/{package,research,qa}.json` → `npm run events:build`
→ `src/data/holidays/generated/` → runtime reads only through `src/lib/holidays/repository.js`.
Never edit `generated/` directly.
**SEO content is server-rendered**: Server Components for copy, FAQs, schema, metadata. Client
Components only for live state, forms, calculators, interactive UI.

## Key Architectural Rules

- Ads are LIVE: `ADSENSE_CLIENT_ID=ca-pub-5421885011942418`, `GOOGLE_CERTIFIED_CMP_ENABLED=true`.
  Manual slot IDs in `src/lib/ads/manual-config.js`. Don't move/remove slots without an ads task.
- Canonical host `https://miqatona.com` (no www, no localhost in production output).
- No `force-dynamic` or `new Date()` in sitemaps — deterministic only.
- Never call `headers()` or IP lookup in hot SSR paths (time-now, homepage).
- No `"use client"` on layouts or page wrappers without concrete reason.
- Always `await params` and `await searchParams`.
- Never remove existing SEO metadata — only extend or improve. Ask before changing shared
  title/metadata templates, URLs, redirects, noindex or sitemaps.

## Git — hard rule (owner)

- **Never commit or push to a branch.** No feature, release or PR branches, not even when the work is done.
- Finish the work, verify it (lint, typecheck, tests, build as relevant), then commit and push **only to `main`**.
- Commit only the files of that task; never stage the owner's own uncommitted work.
- A push to `main` runs CI only. Production deploys follow `docs/ci-cd/production-blue-green-runbook.md`
  after CI is green, and only with the owner.

## Editing Workflow

1. Shared copy → `src/lib/...` domain helpers · 2. Single route → `src/app/.../page.*`
3. Visual/UI → `src/components/...` (skill `impeccable`, `DESIGN.md`)
4. Holiday event → `src/data/holidays/events/<slug>/package.json`, then `events:build`
5. Deployment/infra → `infra/`, `scripts/` (only when the task is about them)

## Never Read

`.next/` · `node_modules/` · `src/generated/` · `src/data/holidays/generated/` · `package-lock.json` ·
`tsconfig.tsbuildinfo` · `public/geo/cities/` · `infra/backup-*.tar.gz` · `out/` · `reports/`

## Path-Scoped Rules (load automatically when touching relevant files)

`.claude/rules/`: `ads-system` · `page-structures` · `content-pipeline` · `event-creation-lessons` ·
`seo-metadata` · `arabic-rtl` · `database-api` · `nextjs-patterns` · `calculator-ui-standards` ·
`geo-page-quality` · `dev-storage` (disk check before Docker builds; artifacts on `D:\MiqatonaDev`) ·
`tools-hub-pattern` (dot-list hub layout, "المقالات" group last). Which rule for which task:
`PROJECT_CONTEXT.md` §3.
