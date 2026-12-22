// Pure content-freshness checks for kit pages (no React, no "now": callers pass todayIso).
// Used by scripts/content-freshness.mjs and tests/kit.test.ts.

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function isoDay(value) {
  const day = String(value || '').slice(0, 10);
  return ISO.test(day) ? day : null;
}

/** Every block of a page, including blocks nested in tabs / accordion / timeline details / «اعرف أكثر». */
export function collectBlocks(page) {
  const out = [];
  const visit = (blocks, where) => {
    (Array.isArray(blocks) ? blocks : []).forEach((block, index) => {
      if (!block || typeof block !== 'object') return;
      const at = `${where}[${index}]`;
      out.push({ block, at });
      if (Array.isArray(block.blocks)) visit(block.blocks, `${at} › more`);
      for (const item of Array.isArray(block.items) ? block.items : []) {
        if (Array.isArray(item?.blocks)) visit(item.blocks, `${at} › ${item.label || item.title || 'item'}`);
        if (Array.isArray(item?.details?.blocks)) visit(item.details.blocks, `${at} › ${item.title || 'step'}`);
      }
    });
  };
  (Array.isArray(page?.sections) ? page.sections : []).forEach((section, index) => {
    visit(section?.blocks, `section ${section?.id || index}`);
    if (Array.isArray(section?.more?.blocks)) visit(section.more.blocks, `section ${section?.id || index} › more`);
  });
  return out;
}

/**
 * auditPageFreshness(page, todayIso) → issues[]
 *   { kind: 'review-due',        path, detail }  page.reviewBy is today or past
 *   { kind: 'source-unchecked',  path, detail }  a source (page.sources or a fact/highlight source) has no `checked`
 *   { kind: 'next-date-expired', path, detail }  a nextDate block whose every date is before today
 */
export function auditPageFreshness(page, todayIso) {
  const today = isoDay(todayIso);
  if (!page || !today) return [];
  const path = page.path || '(no path)';
  const issues = [];

  const reviewBy = isoDay(page.reviewBy);
  if (reviewBy && reviewBy <= today) {
    issues.push({ kind: 'review-due', path, detail: `reviewBy ${reviewBy}` });
  }

  for (const source of Array.isArray(page.sources) ? page.sources : []) {
    if (source && source.url && !isoDay(source.checked)) {
      issues.push({ kind: 'source-unchecked', path, detail: source.label || source.url });
    }
  }

  for (const { block, at } of collectBlocks(page)) {
    if (block.type === 'nextDate') {
      const days = (Array.isArray(block.dates) ? block.dates : []).map((d) => isoDay(d?.iso)).filter(Boolean);
      if (days.length && days.every((day) => day < today)) {
        issues.push({ kind: 'next-date-expired', path, detail: `${at}: last date ${days.sort().at(-1)}` });
      }
    }
  }

  return issues;
}

/** Pages worth auditing: plain objects with a string path (deduped by path). */
export function collectPages(values) {
  const seen = new Map();
  const visit = (value, depth) => {
    if (!value || typeof value !== 'object' || depth > 3) return;
    if (Array.isArray(value)) {
      value.forEach((item) => visit(item, depth + 1));
      return;
    }
    if (typeof value.path === 'string' && value.path.startsWith('/') && (value.h1 || value.sections)) {
      if (!seen.has(value.path)) seen.set(value.path, value);
      return;
    }
    Object.values(value).forEach((item) => visit(item, depth + 1));
  };
  visit(values, 0);
  return [...seen.values()];
}
