#!/usr/bin/env node
/**
 * Opportunity map: keywords → page candidates → subjects. `npm run keywords:opportunities`
 *
 * 1. Page candidate = keywords with the same CORE (match_key tokens minus function words and angle words).
 *    "افضل شركات التأمين الصحي في المانيا" and "شركات تامين صحي المانيا" → one page.
 * 2. Angle = what the searchers want from that page, read from the stripped words across its keywords
 *    (comparison, how-to, cost, resource guide, schedule/countdown, calculator, exam resources, explainer).
 * 3. Subject = parent tree: a page's parent is the highest-volume page whose core is its core minus 1–2 tokens.
 *    Root = subject. Roots with more than SPLIT pages are split one level down.
 * 4. Flags: risk (never build), brand/navigational, affiliate-likely category, maybe covered on the site.
 * 5. Demand: a page counts if its best keyword is ≥ 100/month (band 500+). Subjects with no such page and fewer
 *    than LONGTAIL long-tail pages are dropped (listed in dropped_subjects.csv for transparency).
 *
 * Outputs (keyword-intelligence/findings/): opportunity_pages.csv, opportunity_subjects.csv,
 * dropped_subjects.csv, subject_map.md. Volumes are Keyword Planner bands; never summed into "demand".
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { BRANDS, classify, countriesOf, liveOf, riskOf } from './keyword-taxonomy.mjs';

const ROOT = process.cwd();
const BASE = path.join(ROOT, 'keyword-research', 'keyword-intelligence');
const OUT = path.join(BASE, 'findings');
const SPLIT = 150;
const LONGTAIL = 12;
const db = new DatabaseSync(path.join(BASE, 'data', 'keyword_research.sqlite'), { readOnly: true });

const FUNCTION = new Set(('في من الي الى علي على عن مع او ام ما هو هي هل كم متى متي اين وين شو ايش ماذا لماذا ليش ' +
  'و ب ل ك يا ان أن الذي التي اللي هذا هذه ذلك كل بعد قبل عند بين حتى حتي مثل غير بدون جدا ' +
  'اليوم الان حاليا جديد جديده الجديد الجديده 2025 2026 2027 هـ').split(' '));
const ANGLES = [
  ['comparison', /^(افضل|احسن|ارخص|اغلي|اقوي|اسرع|مقارنه|ترتيب|اكبر|اشهر|اهم|top|best|vs)$/],
  ['how-to', /^(كيف|كيفيه|طريقه|طرق|خطوات|شروط|متطلبات|اوراق|مستندات|اجراءات|تقديم|التقديم|استخراج|تجديد|فتح|تسجيل|انشاء|عمل)$/],
  ['cost', /^(سعر|اسعار|تكلفه|تكاليف|رسوم|بكم|ثمن|راتب|رواتب)$/],
  ['resource-guide', /^(موقع|مواقع|تطبيق|تطبيقات|برنامج|برامج|تحميل|pdf|رابط|منصه|منصات|قناه|قنوات|كتاب|كتب|مجانا|مجاني|مجانيه|اون|لاين|online|بالعربي)$/],
  ['schedule', /^(موعد|مواعيد|تاريخ|جدول|متي|متى|اخر|قادم|القادمه|باقي|تقويم)$/],
  ['calculator', /^(حساب|حاسبه|احسب|حسبه|تحويل|محول)$/],
  ['exam-resources', /^(اسيله|سوال|امتحان|اختبار|نموذج|نماذج|حلول|تدريب)$/],
  ['explainer', /^(معني|تعريف|شرح|ما|انواع|نوع|فوايد|فايده|اضرار|مميزات|عيوب|حكم|الفرق)$/],
];
const ANGLE_WORDS = (t) => ANGLES.find(([, re]) => re.test(t))?.[0];
// Categories where an affiliate programme commonly exists [H]; real programmes are verified separately.
const AFFILIATE = new Set(['insurance-health', 'insurance-car', 'insurance-travel', 'insurance-other', 'banking', 'money-transfer',
  'hosting-web', 'flights-hotels-travel', 'language-learning', 'e-learning-courses', 'cyber-security', 'business-software',
  'ai-apps-software', 'payments-ecommerce-shipping', 'gold-investing', 'marketing', 'study-abroad-university']);
const BAND = { 50: '10–100', 500: '100–1K', 5000: '1K–10K', 50000: '10K–100K', 500000: '100K–1M', 5000000: '1M+' };
const band = (v) => BAND[v] ?? (v == null ? '?' : String(v));

// Site coverage: a page is "maybe covered" if one inventory line contains all its core tokens (≥3 letters).
const norm = (s) => s.toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/(^|\s)ال(?=\S{3,})/g, '$1');
const invPath = path.join(ROOT, 'docs', 'content-inventory.md');
const inventory = fs.existsSync(invPath) ? fs.readFileSync(invPath, 'utf8').split('\n').map(norm) : [];
const covered = (tokens) => {
  const t = tokens.filter((x) => x.length >= 3 && /[\u0600-\u06ff]/.test(x));
  return t.length > 0 && inventory.some((l) => t.every((x) => l.includes(x)));
};

// ── 1. pages ──
const rows = db.prepare(`SELECT match_key mk, MIN(keyword_raw) raw, MAX(avg_monthly_searches) v, MAX(bid_high) b, keyword_norm kn
  FROM keyword_records GROUP BY keyword_norm`).all();
const pages = new Map();
for (const r of rows) {
  const toks = r.mk.split(' ').filter(Boolean);
  const angles = new Set();
  const core = [...new Set(toks.filter((t) => {
    const a = ANGLE_WORDS(t);
    if (a) { angles.add(a); return false; }
    return !FUNCTION.has(t) && !/^\d+$/.test(t);
  }))].sort();
  if (!core.length) continue;
  const key = core.join(' ');
  let p = pages.get(key);
  if (!p) pages.set(key, (p = { key, core, kws: [], angles: new Map(), v: -1, b: null, head: '', risk: '' }));
  p.kws.push(r);
  for (const a of angles) p.angles.set(a, (p.angles.get(a) || 0) + 1);
  const v = r.v ?? -1;
  if (v > p.v || (v === p.v && (r.b ?? 0) > (p.b ?? 0))) { p.v = v; p.head = r.raw; }
  if (r.b != null && (p.b == null || r.b > p.b)) p.b = r.b;
  p.risk ||= riskOf(r.kn);
}

// ── 2. parent tree ──
const subsets = (core, drop) => {
  const out = [];
  const rec = (start, left, cur) => {
    if (!left) { if (cur.length) out.push(cur.join(' ')); return; }
    for (let i = start; i < core.length; i++) rec(i + 1, left - 1, cur.filter((t) => t !== core[i]));
  };
  rec(0, drop, core);
  return out;
};
for (const p of pages.values()) {
  let best = null;
  for (const drop of [1, 2]) {
    if (p.core.length <= drop) break;
    for (const k of subsets(p.core, drop)) {
      const q = pages.get(k);
      if (q && (!best || q.v > best.v || (q.v === best.v && q.kws.length > best.kws.length))) best = q;
    }
    if (best) break;
  }
  p.parent = best?.key ?? null;
}
const children = new Map();
for (const p of pages.values()) if (p.parent) (children.get(p.parent) || children.set(p.parent, []).get(p.parent)).push(p.key);
const descCount = new Map();
const countDesc = (k) => {
  if (descCount.has(k)) return descCount.get(k);
  descCount.set(k, 0);
  const n = (children.get(k) || []).reduce((s, c) => s + 1 + countDesc(c), 0);
  descCount.set(k, n);
  return n;
};
const subjectOf = new Map();
const assign = (k, subject) => { subjectOf.set(k, subject); for (const c of children.get(k) || []) assign(c, subject); };
const place = (k, depth) => {
  if (countDesc(k) > SPLIT && depth < 2) {
    subjectOf.set(k, k);
    for (const c of children.get(k) || []) place(c, depth + 1);
  } else assign(k, k);
};
for (const p of pages.values()) if (!p.parent) place(p.key, 0);

// ── 3. subjects ──
const subjects = new Map();
for (const p of pages.values()) {
  const sk = subjectOf.get(p.key);
  let s = subjects.get(sk);
  if (!s) subjects.set(sk, (s = { key: sk, pages: [] }));
  s.pages.push(p);
}
const pageRow = (p) => {
  const angles = [...p.angles.entries()].sort((a, b) => b[1] - a[1]).map(([a]) => a);
  return {
    page_core: p.key, head_keyword: p.head, volume_band: band(p.v), v: p.v, bid_high_mad: p.b ?? '',
    keywords: p.kws.length, keywords_100plus: p.kws.filter((k) => (k.v ?? 0) >= 500).length,
    angles: angles.slice(0, 3).join('|'), category: classify(norm(p.head)), countries: countriesOf(p.kws.map((k) => k.kn).join(' ')),
    live: liveOf(norm(p.head)) ? 1 : 0, brand_nav: BRANDS.test(p.kws.map((k) => k.kn).join(' ')) ? 1 : 0, risk: p.risk, maybe_covered: covered(p.core) ? 1 : 0,
    sample_keywords: p.kws.sort((a, b) => (b.v ?? -1) - (a.v ?? -1)).slice(0, 6).map((k) => k.raw).join(' · '),
  };
};
const kept = [], dropped = [];
for (const s of subjects.values()) {
  const pr = s.pages.map(pageRow).sort((a, b) => b.v - a.v || (+b.bid_high_mad || 0) - (+a.bid_high_mad || 0));
  const risky = pr.filter((p) => p.risk).length;
  const demand = pr.filter((p) => p.v >= 500 && !p.risk);
  const head = pr[0];
  const cats = {};
  for (const p of pr) cats[p.category] = (cats[p.category] || 0) + 1;
  const category = Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
  const row = {
    subject: s.key, head_keyword: head.head_keyword, best_band: head.volume_band, v: head.v, category,
    pages: pr.length, pages_100plus: demand.length, pages_1kplus: demand.filter((p) => p.v >= 5000).length,
    max_bid_mad: Math.max(0, ...pr.map((p) => +p.bid_high_mad || 0)) || '',
    affiliate_likely: AFFILIATE.has(category) ? 1 : 0, risk_share: (risky / pr.length).toFixed(2),
    brand_nav_share: (pr.filter((p) => p.brand_nav).length / pr.length).toFixed(2),
    maybe_covered_pages: pr.filter((p) => p.maybe_covered).length,
    live_share: (pr.filter((p) => p.live).length / pr.length).toFixed(2),
    top_angles: Object.entries(pr.flatMap((p) => p.angles.split('|').filter(Boolean)).reduce((m, a) => ((m[a] = (m[a] || 0) + 1), m), {}))
      .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a]) => a).join('|'),
    _pages: pr,
  };
  const longTail = pr.filter((p) => !p.risk).length >= LONGTAIL;
  if (risky / pr.length > 0.5) dropped.push({ ...row, reason: 'risk (piracy/adult/gambling/hacking)' });
  else if (!demand.length && !longTail) dropped.push({ ...row, reason: 'no demand (no page ≥100/month, < 12 long-tail pages)' });
  else kept.push(row);
}
const score = (s) => s.pages_1kplus * 10 + s.pages_100plus * 3 + Math.min(s.pages, 60) / 10 + (s.affiliate_likely ? 5 : 0) + Math.log10(1 + (+s.max_bid_mad || 0)) * 3;
kept.sort((a, b) => score(b) - score(a));

// ── 4. write ──
fs.mkdirSync(OUT, { recursive: true });
const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const writeCsv = (file, list, cols) => fs.writeFileSync(path.join(OUT, file), '\ufeff' + [cols.join(','), ...list.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n'));
const sCols = ['subject', 'live_share', 'head_keyword', 'best_band', 'category', 'pages', 'pages_100plus', 'pages_1kplus', 'max_bid_mad', 'affiliate_likely', 'top_angles', 'brand_nav_share', 'risk_share', 'maybe_covered_pages'];
writeCsv('opportunity_subjects.csv', kept.map((s, i) => ({ rank: i + 1, ...s })), ['rank', ...sCols]);
writeCsv('dropped_subjects.csv', dropped.sort((a, b) => b.v - a.v), [...sCols, 'reason']);
const pCols = ['subject', 'page_core', 'head_keyword', 'volume_band', 'bid_high_mad', 'keywords', 'keywords_100plus', 'angles', 'category', 'countries', 'brand_nav', 'live', 'risk', 'maybe_covered', 'sample_keywords'];
writeCsv('opportunity_pages.csv', kept.flatMap((s) => s._pages.filter((p) => !p.risk).map((p) => ({ subject: s.subject, ...p }))), pCols);

const md = [`# Subject map (generated ${new Date().toISOString().slice(0, 10)} by keywords:opportunities)`, '',
  `${kept.length} subjects kept, ${dropped.length} dropped (see dropped_subjects.csv). Bands: 10–100, 100–1K, 1K–10K… per month.`,
  'Angles come from the words searchers use; they are page-shape hints, not decisions. "covered?" = an existing page may already match.', ''];
for (const [i, s] of kept.slice(0, 250).entries()) {
  md.push(`## ${i + 1}. ${s.head_keyword} — ${s.category}${s.affiliate_likely ? ' · affiliate?' : ''}`,
    `${s.pages} pages · ${s.pages_100plus} at 100+/month · ${s.pages_1kplus} at 1K+ · max bid ${s.max_bid_mad || '—'} MAD · angles ${s.top_angles || '—'}${+s.brand_nav_share > 0.3 ? ` · brand/nav ${s.brand_nav_share}` : ''}${+s.live_share > 0.5 ? ` · LIVE DATA ${s.live_share}` : ''}`, '',
    '| Page (best keyword) | Band | Bid | Kw | Angles | Covered? |', '|---|---|---|---|---|---|');
  for (const p of s._pages.filter((x) => !x.risk).slice(0, 12)) md.push(`| ${p.head_keyword} | ${p.volume_band} | ${p.bid_high_mad || '—'} | ${p.keywords} | ${p.angles || '—'} | ${p.maybe_covered ? 'maybe' : ''} |`);
  md.push('');
}
fs.writeFileSync(path.join(OUT, 'subject_map.md'), md.join('\n'));
console.log(`pages ${pages.size} · subjects kept ${kept.length} · dropped ${dropped.length} (risk ${dropped.filter((d) => d.reason.startsWith('risk')).length})`);
for (const s of kept.slice(0, 60)) console.log(`${String(score(s).toFixed(0)).padStart(4)} ${s.best_band.padEnd(9)} p${String(s.pages).padStart(4)} 100+:${String(s.pages_100plus).padStart(3)} 1k+:${String(s.pages_1kplus).padStart(2)} bid ${String(s.max_bid_mad).padEnd(7)} ${s.category.padEnd(26)} ${s.head_keyword}`);
