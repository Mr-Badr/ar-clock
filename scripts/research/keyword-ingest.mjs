#!/usr/bin/env node
/**
 * Keyword Planner ingestion: keyword-research-input/ → keyword-research/keyword-intelligence/
 *
 * Restartable, file-by-file:
 *   1. inventory + SHA-256 of every pending file
 *   2. parse one file (UTF-16LE or UTF-8, Keyword Planner header block, TSV or CSV)
 *   3. insert every row with provenance (source, sha, row number) into SQLite (node:sqlite)
 *   4. write a per-source UTF-8 CSV, validate (row counts, non-empty keywords, DB count)
 *   5. copy original into archive/processed (or archive/needs-review), verify checksum, then remove
 *      it from the inbox. Original bytes are never deleted without a verified archive copy.
 *   6. update control/source_manifest.csv, control/processing_state.json, control/processing_log.md
 *
 * Location/language are NOT stored in Keyword Planner exports: they are recorded as "unknown" unless
 * control/source_labels.json maps a file name or sha256 to { location, language, label }.
 *
 * Usage: node scripts/research/keyword-ingest.mjs [--dry-run] [--report]
 */
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const INBOX = path.join(ROOT, 'keyword-research-input');
const BASE = path.join(ROOT, 'keyword-research', 'keyword-intelligence');
const DIRS = {
  control: path.join(BASE, 'control'),
  data: path.join(BASE, 'data'),
  perSource: path.join(BASE, 'data', 'per_source'),
  exports: path.join(BASE, 'data', 'exports'),
  reports: path.join(BASE, 'findings'),
  processed: path.join(BASE, 'archive', 'processed'),
  review: path.join(BASE, 'archive', 'needs-review'),
};
const STATE_FILE = path.join(DIRS.control, 'processing_state.json');
const MANIFEST = path.join(DIRS.control, 'source_manifest.csv');
const LOG = path.join(DIRS.control, 'processing_log.md');
const LABELS = path.join(DIRS.control, 'source_labels.json');
const DB_FILE = path.join(DIRS.data, 'keyword_research.sqlite');
const DRY = process.argv.includes('--dry-run');

for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });

const now = () => new Date().toISOString();
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const log = (line) => {
  console.log(line);
  if (!DRY) fs.appendFileSync(LOG, `- ${now()} ${line}\n`);
};

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
const state = loadJson(STATE_FILE, { version: 1, files: {} }); // keyed by sha256
const labels = loadJson(LABELS, {});
const saveState = () => { if (!DRY) fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2)); };

// ── Arabic normalisation (research/matching only; raw keyword is never changed) ──
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export function normWhitespace(s) {
  return s.replace(/[\u200c-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}
export function normArabic(s) {
  let t = normWhitespace(s).toLowerCase();
  t = t.replace(/[\u064b-\u065f\u0670\u0640]/g, ''); // harakat, superscript alef, tatweel
  t = t.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  t = t.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
  t = t.replace(/[؟?!.,،:;"'()«»]/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}
/** Looser key: drops "ال" prefixes and a trailing/leading year so "افضل بنك في المانيا 2026" ≈ "افضل بنك في ألمانيا". */
export function matchKey(s) {
  return normArabic(s)
    .split(' ')
    .filter((w) => !/^(19|20)\d\d$/.test(w))
    .map((w) => (w.length > 3 && w.startsWith('ال') ? w.slice(2) : w))
    .join(' ');
}
const hasArabic = (s) => /[\u0600-\u06ff]/.test(s);

// ── parsing ──
function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return { text: buf.subarray(2).toString('utf16le'), encoding: 'utf-16le' };
  if (buf[0] === 0xfe && buf[1] === 0xff) {
    const swapped = Buffer.from(buf.subarray(2));
    swapped.swap16();
    return { text: swapped.toString('utf16le'), encoding: 'utf-16be' };
  }
  const t = buf.toString('utf8');
  return { text: t.replace(/^\ufeff/, ''), encoding: 'utf-8' };
}

function splitLine(line, delim) {
  if (delim === '\t') return line.split('\t');
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out;
}

function parseFile(buf) {
  const { text, encoding } = decode(buf);
  const lines = text.split(/\r?\n/);
  const headerIdx = lines.findIndex((l) => /^"?Keyword"?[\t,]/.test(l));
  if (headerIdx < 0) throw new Error('no "Keyword" header row found');
  const delim = lines[headerIdx].includes('\t') ? '\t' : ',';
  const meta = lines.slice(0, headerIdx).map((l) => l.replace(/^"|"$/g, '').trim()).filter(Boolean);
  const header = splitLine(lines[headerIdx], delim).map((h) => h.trim());
  const MONTHS = /(January|February|March|April|May|June|July|August|September|October|November|December)/;
  const dateRange = meta.find((m) => MONTHS.test(m) && /\d{4}/.test(m)) || null;
  const rows = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cells = splitLine(lines[i], delim);
    const rec = {};
    header.forEach((h, j) => { rec[h] = (cells[j] ?? '').trim(); });
    rows.push({ fileRow: i + 1, rec, cellCount: cells.length });
  }
  return { encoding, delim, meta, header, dateRange, rows };
}

const num = (v) => {
  if (v == null || v === '' || v === '--') return null;
  const n = Number(String(v).replace(/[,\s%]/g, ''));
  return Number.isFinite(n) ? n : null;
};

// ── database ──
const db = DRY ? new DatabaseSync(':memory:') : new DatabaseSync(DB_FILE);
db.exec(`
CREATE TABLE IF NOT EXISTS sources (
  sha256 TEXT PRIMARY KEY, original_name TEXT, ext TEXT, size_bytes INTEGER, encoding TEXT, delimiter TEXT,
  title TEXT, date_range TEXT, header_json TEXT, location TEXT, language TEXT, label TEXT,
  data_rows INTEGER, processed_at TEXT, status TEXT, duplicate_of TEXT, archive_path TEXT, warnings TEXT
);
CREATE TABLE IF NOT EXISTS keyword_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_sha256 TEXT NOT NULL, source_name TEXT NOT NULL, file_row INTEGER NOT NULL,
  keyword_raw TEXT NOT NULL, keyword_ws TEXT, keyword_norm TEXT, match_key TEXT, is_arabic INTEGER,
  currency TEXT, avg_monthly_searches INTEGER, three_month_change TEXT, yoy_change TEXT,
  competition TEXT, competition_index INTEGER, bid_low REAL, bid_high REAL,
  monthly_json TEXT, extra_json TEXT, raw_json TEXT,
  location TEXT, language TEXT, date_range TEXT,
  UNIQUE (source_sha256, file_row)
);
CREATE INDEX IF NOT EXISTS ix_kr_norm ON keyword_records(keyword_norm);
CREATE INDEX IF NOT EXISTS ix_kr_match ON keyword_records(match_key);
`);

const KNOWN = new Set(['Keyword', 'Currency', 'Avg. monthly searches', 'Three month change', 'YoY change', 'Competition',
  'Competition (indexed value)', 'Top of page bid (low range)', 'Top of page bid (high range)']);

function processOne(file) {
  const abs = path.join(INBOX, file);
  const buf = fs.readFileSync(abs);
  const sha = sha256(buf);
  const ext = path.extname(file).toLowerCase();
  const prior = state.files[sha];
  if (prior?.status === 'processed' || prior?.status === 'duplicate') {
    // Same bytes already ingested: archive this copy as a duplicate (never re-ingest).
    return archive(abs, file, sha, 'duplicate', { duplicate_of: prior.original_name, size: buf.length, ext });
  }
  state.files[sha] = { original_name: file, status: 'processing', started_at: now() };
  saveState();

  const warnings = [];
  let parsed;
  try {
    if (!['.csv', '.tsv', '.txt'].includes(ext)) throw new Error(`unsupported extension ${ext}`);
    parsed = parseFile(buf);
  } catch (e) {
    warnings.push(String(e.message || e));
    return archive(abs, file, sha, 'needs-review', { warnings, size: buf.length, ext });
  }

  const lab = labels[sha] || labels[file] || {};
  const location = lab.location || 'unknown';
  const language = lab.language || 'unknown';
  const monthlyCols = parsed.header.filter((h) => /^Searches:/.test(h));
  const extraCols = parsed.header.filter((h) => !KNOWN.has(h) && !monthlyCols.includes(h));

  const insert = db.prepare(`INSERT OR IGNORE INTO keyword_records
    (source_sha256, source_name, file_row, keyword_raw, keyword_ws, keyword_norm, match_key, is_arabic, currency,
     avg_monthly_searches, three_month_change, yoy_change, competition, competition_index, bid_low, bid_high,
     monthly_json, extra_json, raw_json, location, language, date_range)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

  const perSourceRows = [];
  let empty = 0; let badCells = 0;
  db.exec('BEGIN');
  try {
    for (const { fileRow, rec, cellCount } of parsed.rows) {
      const kw = rec.Keyword ?? '';
      if (!kw.trim()) { empty++; continue; }
      if (cellCount !== parsed.header.length) badCells++;
      const monthly = Object.fromEntries(monthlyCols.map((c) => [c.replace('Searches: ', ''), num(rec[c])]));
      const extra = Object.fromEntries(extraCols.map((c) => [c, rec[c]]).filter(([, v]) => v !== ''));
      const row = {
        keyword_raw: kw, keyword_ws: normWhitespace(kw), keyword_norm: normArabic(kw), match_key: matchKey(kw),
        is_arabic: hasArabic(kw) ? 1 : 0, currency: rec.Currency || null,
        avg: num(rec['Avg. monthly searches']), m3: rec['Three month change'] || null, yoy: rec['YoY change'] || null,
        comp: rec.Competition || null, compIdx: num(rec['Competition (indexed value)']),
        bidLow: num(rec['Top of page bid (low range)']), bidHigh: num(rec['Top of page bid (high range)']),
      };
      insert.run(sha, file, fileRow, row.keyword_raw, row.keyword_ws, row.keyword_norm, row.match_key, row.is_arabic,
        row.currency, row.avg, row.m3, row.yoy, row.comp, row.compIdx, row.bidLow, row.bidHigh,
        JSON.stringify(monthly), JSON.stringify(extra), JSON.stringify(rec), location, language, parsed.dateRange);
      perSourceRows.push([fileRow, row.keyword_raw, row.keyword_norm, row.currency, row.avg, row.comp, row.compIdx,
        row.bidLow, row.bidHigh, row.m3, row.yoy]);
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    warnings.push(`insert failed: ${e.message}`);
    return archive(abs, file, sha, 'needs-review', { warnings, size: buf.length, ext });
  }

  // validation
  const expected = parsed.rows.length - empty;
  const inDb = db.prepare('SELECT COUNT(*) n FROM keyword_records WHERE source_sha256 = ?').get(sha).n;
  if (empty) warnings.push(`${empty} empty keyword rows skipped`);
  if (badCells) warnings.push(`${badCells} rows with cell count ≠ header`);
  const ok = inDb === expected && expected > 0;
  if (!ok) warnings.push(`validation: expected ${expected}, in DB ${inDb}`);

  const csvEsc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const outCsv = path.join(DIRS.perSource, `${sha.slice(0, 12)}__${file.replace(/[^\w.-]+/g, '_')}`);
  if (!DRY) {
    fs.writeFileSync(outCsv, '\ufeff' + [['file_row', 'keyword', 'keyword_norm', 'currency', 'avg_monthly_searches',
      'competition', 'competition_index', 'bid_low', 'bid_high', 'three_month_change', 'yoy_change'], ...perSourceRows]
      .map((r) => r.map(csvEsc).join(',')).join('\n'));
  }
  return archive(abs, file, sha, ok ? 'processed' : 'needs-review', {
    warnings, size: buf.length, ext, parsed, location, language, label: lab.label || null, dataRows: expected,
    perSource: path.relative(BASE, outCsv),
  });
}

function archive(abs, file, sha, status, info) {
  const destDir = status === 'needs-review' ? DIRS.review : status === 'duplicate' ? path.join(DIRS.processed, 'duplicates') : DIRS.processed;
  fs.mkdirSync(destDir, { recursive: true });
  let dest = path.join(destDir, file);
  if (fs.existsSync(dest) && sha256(fs.readFileSync(dest)) !== sha) dest = path.join(destDir, `${sha.slice(0, 12)}__${file}`);
  if (!DRY) {
    fs.copyFileSync(abs, dest);
    const check = sha256(fs.readFileSync(dest));
    if (check !== sha) throw new Error(`archive checksum mismatch for ${file}; original left in inbox`);
    fs.unlinkSync(abs); // move completes only after the verified copy exists
  }
  const p = info.parsed;
  if (!DRY) {
    db.prepare(`INSERT OR REPLACE INTO sources VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      sha + (status === 'duplicate' ? `#dup:${file}` : ''), file, info.ext, info.size, p?.encoding ?? null, p?.delim === '\t' ? 'tab' : p ? 'comma' : null,
      p?.meta?.[0] ?? null, p?.dateRange ?? null, p ? JSON.stringify(p.header) : null, info.location ?? 'unknown',
      info.language ?? 'unknown', info.label ?? null, info.dataRows ?? 0, now(), status, info.duplicate_of ?? null,
      path.relative(BASE, dest), (info.warnings || []).join(' | ') || null);
  }
  if (status !== 'duplicate') state.files[sha] = { original_name: file, status, finished_at: now(), rows: info.dataRows ?? 0, archive: path.relative(BASE, dest), per_source: info.perSource ?? null, warnings: info.warnings || [] };
  else (state.duplicates ||= []).push({ original_name: file, sha256: sha, duplicate_of: info.duplicate_of, archive: path.relative(BASE, dest), at: now() });
  saveState();
  log(`${status.toUpperCase()} ${file} sha=${sha.slice(0, 12)} rows=${info.dataRows ?? 0}${info.warnings?.length ? ` warnings=${info.warnings.join('; ')}` : ''}`);
  return status;
}

function writeManifest() {
  const rows = db.prepare('SELECT * FROM sources ORDER BY original_name').all();
  const cols = ['original_name', 'ext', 'size_bytes', 'sha256', 'processed_at', 'encoding', 'date_range', 'location', 'language',
    'label', 'data_rows', 'status', 'duplicate_of', 'archive_path', 'warnings', 'header_json'];
  const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  fs.writeFileSync(MANIFEST, '\ufeff' + [cols.join(','), ...rows.map((r) => cols.map((c) => esc(c === 'sha256' ? r.sha256.split('#')[0] : r[c])).join(','))].join('\n'));
}

// ── main ──
if (!fs.existsSync(INBOX)) { console.log('No inbox folder; nothing to do.'); process.exit(0); }
const pending = fs.readdirSync(INBOX, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => path.relative(INBOX, path.join(d.parentPath ?? d.path, d.name))).sort();
// Interrupted run: anything left in "processing" restarts cleanly (INSERT OR IGNORE keeps rows unique).
for (const [sha, f] of Object.entries(state.files)) if (f.status === 'processing') log(`RESUME ${f.original_name} (${sha.slice(0, 12)}) was interrupted; reprocessing`);
log(`RUN start: ${pending.length} pending file(s)${DRY ? ' (dry run)' : ''}`);
const tally = {};
for (const f of pending) { const s = processOne(f); tally[s] = (tally[s] || 0) + 1; }
if (!DRY) writeManifest();
const total = db.prepare('SELECT COUNT(*) n FROM keyword_records').get().n;
log(`RUN end: ${JSON.stringify(tally)}; keyword_records in DB = ${total}`);
