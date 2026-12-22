#!/usr/bin/env node
// Usage: npm run keywords:find -- "تأمين صحي المانيا" [--min=500] [--limit=50]
// Finds keywords containing ALL given words (after Arabic normalisation), highest volume first.
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => Number((args.find((a) => a.startsWith(`--${n}=`)) || '').split('=')[1] || d);
const words = args.filter((a) => !a.startsWith('--')).join(' ');
if (!words.trim()) { console.log('Usage: npm run keywords:find -- "<words>" [--min=500] [--limit=50]'); process.exit(1); }

const norm = (s) => s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .toLowerCase().replace(/\s+/g, ' ').trim();
const terms = norm(words).split(' ');
const db = new DatabaseSync(path.join(process.cwd(), 'keyword-research', 'keyword-intelligence', 'data', 'keyword_research.sqlite'), { readOnly: true });
const rows = db.prepare(`SELECT MIN(keyword_raw) k, MAX(avg_monthly_searches) v, MAX(bid_high) b, GROUP_CONCAT(DISTINCT competition) c, COUNT(DISTINCT source_sha256) f
  FROM keyword_records WHERE ${terms.map(() => 'keyword_norm LIKE ?').join(' AND ')} GROUP BY keyword_norm
  HAVING IFNULL(MAX(avg_monthly_searches),0) >= ? ORDER BY v DESC, b DESC LIMIT ?`)
  .all(...terms.map((t) => `%${t}%`), opt('min', 0), opt('limit', 50));
const band = (v) => ({ 50: '10–100', 500: '100–1K', 5000: '1K–10K', 50000: '10K–100K', 500000: '100K–1M', 5000000: '1M+' }[v] ?? v ?? '?');
console.log(`${rows.length} keyword(s) for "${words}"  (volume band | bid high MAD | competition | files)`);
for (const r of rows) console.log(`${String(band(r.v)).padEnd(9)} | ${String(r.b ?? '-').padEnd(7)} | ${String(r.c).padEnd(8)} | ${r.f} | ${r.k}`);
