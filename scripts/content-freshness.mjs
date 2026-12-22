#!/usr/bin/env node
// Content freshness report for the kit sections (/abroad, /learn, /tests, /cards).
//
//   npx tsx scripts/content-freshness.mjs            report, exit 0
//   npx tsx scripts/content-freshness.mjs --strict   exit 1 when any issue is found
//   ... --today=2027-01-15                           pretend today is another day
//
// Run through tsx: the routes helpers use the "@/…" path alias.
// Flags: pages whose reviewBy is today or past, sources without `checked`, and nextDate blocks
// whose every date is already past (an expired deadline shown as upcoming).
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

import { auditPageFreshness, collectPages } from '../src/components/kit/freshness.js';

const SECTIONS = ['abroad', 'learn', 'tests', 'cards'];
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const todayArg = args.find((arg) => arg.startsWith('--today='));
const today = todayArg ? todayArg.slice('--today='.length) : new Date().toISOString().slice(0, 10);

function listJs(dir) {
  let out = [];
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(listJs(full));
    else if (/\.(m?js|ts)$/.test(name)) out.push(full);
  }
  return out;
}

const modules = [];
const loadErrors = [];
for (const section of SECTIONS) {
  const files = [join('src', 'lib', section, 'routes.js'), ...listJs(join('src', 'data', section))];
  for (const file of files) {
    try {
      modules.push(await import(pathToFileURL(join(process.cwd(), file)).href));
    } catch (error) {
      loadErrors.push(`${relative(process.cwd(), file)}: ${error?.message?.split('\n')[0]}`);
    }
  }
}

const pages = collectPages(modules.map((mod) => ({ ...mod })));
const issues = pages.flatMap((page) => auditPageFreshness(page, today));

const LABELS = {
  'review-due': 'review due',
  'source-unchecked': 'source not checked',
  'next-date-expired': 'all dates past',
};

console.log(`content-freshness · today ${today} · ${pages.length} pages · ${issues.length} issue(s)`);
if (issues.length) {
  const rows = issues.map((issue) => [LABELS[issue.kind] || issue.kind, issue.path, issue.detail]);
  const widths = [0, 1].map((col) => Math.max(...rows.map((row) => row[col].length), col ? 4 : 5));
  console.log(`${'issue'.padEnd(widths[0])}  ${'page'.padEnd(widths[1])}  detail`);
  for (const row of rows) console.log(`${row[0].padEnd(widths[0])}  ${row[1].padEnd(widths[1])}  ${row[2]}`);
}
if (loadErrors.length) {
  console.log(`\n${loadErrors.length} module(s) could not be loaded (skipped):`);
  for (const line of loadErrors) console.log(`  ${line}`);
}

process.exit(strict && issues.length ? 1 : 0);
