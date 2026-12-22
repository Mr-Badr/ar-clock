#!/usr/bin/env node
/**
 * Keyword intelligence analysis over keyword-research/keyword-intelligence/data/keyword_research.sqlite
 * (built by keyword-ingest.mjs). Re-runnable; overwrites its own outputs only.
 *
 * Outputs:
 *   data/exports/keywords_master.csv     one row per normalised keyword (max metrics across occurrences,
 *                                        occurrence count, conflict flag, category, intent, country, brand flag)
 *   data/exports/category_summary.csv    per category: keyword counts by volume band, bid medians, top keywords
 *   reports/data_quality_report.md       duplicates, conflicts, nulls, volume buckets, limits
 *
 * Volumes are Keyword Planner buckets (no ad spend): 50≈10–100, 500≈100–1K, 5000≈1K–10K, 50000≈10K–100K…
 * Never sum volumes across similar keywords as "demand"; category tables count keywords per band instead.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const BASE = path.join(process.cwd(), 'keyword-research', 'keyword-intelligence');
const db = new DatabaseSync(path.join(BASE, 'data', 'keyword_research.sqlite'));

// Categories are matched on keyword_norm (ا for أإآ, ي for ى, ه for ة, no harakat). First match wins.
import { CATEGORIES, BRANDS, classify, intentOf, countriesOf } from './keyword-taxonomy.mjs';

const rows = db.prepare(`
  SELECT keyword_norm k, MIN(keyword_raw) raw, COUNT(*) occ, COUNT(DISTINCT source_sha256) files,
         MAX(avg_monthly_searches) vol, MIN(avg_monthly_searches) vol_min, MAX(bid_low) bid_low, MAX(bid_high) bid_high,
         MAX(competition_index) comp_idx, GROUP_CONCAT(DISTINCT competition) comp,
         COUNT(DISTINCT avg_monthly_searches) vols, MIN(yoy_change) yoy, MIN(three_month_change) m3
  FROM keyword_records GROUP BY keyword_norm`).all();

const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const master = rows.map((r) => ({
  keyword: r.raw, keyword_norm: r.k, category: classify(r.k), intent: intentOf(r.k), countries: countriesOf(r.k),
  brand_or_site: BRANDS.test(r.k) ? 1 : 0, avg_monthly_searches: r.vol, vol_conflict: r.vols > 1 ? `${r.vol_min}–${r.vol}` : '',
  bid_low_mad: r.bid_low, bid_high_mad: r.bid_high, competition: r.comp, competition_index: r.comp_idx,
  occurrences: r.occ, files: r.files, yoy: r.yoy, three_month: r.m3,
}));
const cols = Object.keys(master[0]);
const exp = path.join(BASE, 'data', 'exports');
fs.mkdirSync(exp, { recursive: true });
fs.writeFileSync(path.join(exp, 'keywords_master.csv'), '\ufeff' + [cols.join(','), ...master
  .sort((a, b) => (b.avg_monthly_searches ?? -1) - (a.avg_monthly_searches ?? -1) || (b.bid_high_mad ?? 0) - (a.bid_high_mad ?? 0))
  .map((m) => cols.map((c) => esc(m[c])).join(','))].join('\n'));

// Category summary: counts per volume band + bid medians on keywords with ≥500 (≈100+ searches/month).
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : +((s[m - 1] + s[m]) / 2).toFixed(2); };
const cats = {};
for (const m of master) {
  const c = (cats[m.category] ||= { n: 0, b50k: 0, b5k: 0, b500: 0, brand: 0, bids: [], top: [] });
  c.n++; if (m.brand_or_site) c.brand++;
  const v = m.avg_monthly_searches ?? 0;
  if (v >= 50000) c.b50k++; else if (v >= 5000) c.b5k++; else if (v >= 500) c.b500++;
  if (v >= 500 && m.bid_high_mad != null && !m.brand_or_site) c.bids.push(m.bid_high_mad);
  if (v >= 500 && !m.brand_or_site) c.top.push(m);
}
const sumCols = ['category', 'keywords', 'vol_50k_plus', 'vol_5k', 'vol_500', 'brand_share', 'median_bid_high_mad_nonbrand_500plus', 'top_nonbrand_keywords'];
const sumRows = Object.entries(cats).map(([k, c]) => [k, c.n, c.b50k, c.b5k, c.b500, (c.brand / c.n).toFixed(2), median(c.bids),
  c.top.sort((a, b) => b.avg_monthly_searches - a.avg_monthly_searches || (b.bid_high_mad ?? 0) - (a.bid_high_mad ?? 0)).slice(0, 12)
    .map((t) => `${t.keyword} (${t.avg_monthly_searches}/${t.bid_high_mad ?? '-'})`).join(' · ')])
  .sort((a, b) => (b[2] * 100 + b[3] * 10 + b[4]) - (a[2] * 100 + a[3] * 10 + a[4]));
fs.writeFileSync(path.join(exp, 'category_summary.csv'), '\ufeff' + [sumCols.join(','), ...sumRows.map((r) => r.map(esc).join(','))].join('\n'));

// Data quality report
const q = (s) => db.prepare(s).get();
const tot = q('SELECT COUNT(*) n, COUNT(DISTINCT keyword_norm) d, SUM(avg_monthly_searches IS NULL) nulls, SUM(bid_high IS NULL) nobid FROM keyword_records');
const dup = q(`WITH g AS (SELECT keyword_norm, COUNT(*) occ, COUNT(DISTINCT avg_monthly_searches) v FROM keyword_records GROUP BY keyword_norm HAVING occ > 1) SELECT COUNT(*) d, SUM(v > 1) c FROM g`);
const exactDupRows = q(`SELECT COUNT(*) - COUNT(DISTINCT keyword_raw || '|' || IFNULL(avg_monthly_searches,'') || '|' || IFNULL(bid_high,'')) n FROM keyword_records`).n;
const src = q(`SELECT COUNT(*) n, SUM(status = 'processed') ok, SUM(status = 'needs-review') rev, SUM(status = 'duplicate') dupf FROM sources`);
const buckets = db.prepare('SELECT avg_monthly_searches v, COUNT(*) n FROM keyword_records GROUP BY v ORDER BY v DESC').all();
fs.writeFileSync(path.join(BASE, 'findings', 'data_quality_report.md'), `# Data quality report (generated ${new Date().toISOString().slice(0, 10)})

- Source files: ${src.n} (processed ${src.ok}, needs review ${src.rev ?? 0}, duplicate files ${src.dupf ?? 0}).
- Keyword records: ${tot.n}; distinct normalised keywords: ${tot.d}; uncategorised: ${cats.uncategorised?.n ?? 0}.
- Same keyword in more than one file: ${dup.d} keywords; ${dup.c} with **different** volumes (kept as conflicts, never summed;
  master export shows the range).
- Records identical in keyword + volume + bid (repeat appearances across seed runs): ${exactDupRows}.
- Volume missing: ${tot.nulls}; top-of-page bid missing: ${tot.nobid}.
- Volume buckets (Keyword Planner without ad spend rounds to bands; read 50 as 10–100, 500 as 100–1K, 5000 as 1K–10K):
${buckets.map((b) => `  - ${b.v ?? 'null'}: ${b.n}`).join('\n')}
- Currency: MAD for all bids. Date range: Dec 1, 2025 – Nov 30, 2026 for all files.
- **Location and language are not in the exports** → stored as \`unknown\`. Record them in
  \`control/source_labels.json\` ({"<file name or sha256>": {"location": "...", "language": "ar"}}) and re-run.

## Limits
- Volumes are order-of-magnitude bands; bids (MAD) are the finer signal of commercial value.
- Seed runs overlap; a keyword's appearance count is not demand.
- Categories come from regex rules in \`scripts/research/keyword-analyze.mjs\` (first match wins); spot-check before decisions.
`);
console.log('categories:'); for (const r of sumRows) console.log(String(r[0]).padEnd(28), 'n', String(r[1]).padStart(6), ' 50k+', r[2], ' 5k', r[3], ' 500', r[4], ' brand', r[5], ' bid', r[6]);
