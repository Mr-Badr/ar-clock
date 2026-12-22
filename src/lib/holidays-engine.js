/**
 * lib/holidays-engine.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure logic utilities · 7 categories · dynamic year resolution · schema helpers
 *
 * Event authoring now lives under src/data/holidays/events/ and is compiled
 * into runtime indexes consumed through src/lib/events/.
 * This file now contains only utility functions and re-exports ALL_EVENTS.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { HIJRI_MONTHS_AR as BASE_MONTHS } from '@/lib/hijri-utils';
import { getCachedEventMeta } from '@/lib/event-cache';
import { buildTemplateContext, resolveTemplate } from '@/lib/template-resolver';
import { getCountryByCode } from '@/lib/events/country-dictionary';
import { normalizeIslamicRichContentYears } from '@/lib/islamic-year-format';
import {
  buildFaqItems,
  buildFaqSchemaItems,
  pickFaqEntries,
} from '@/lib/holidays/faq-normalizer';
import { HOLIDAY_CATEGORIES } from '@/lib/holidays/taxonomy';
import { SITE_APP_NAME } from '@/lib/site-config';
export const HIJRI_MONTHS_AR = ['', ...BASE_MONTHS];
const GREG_MONTHS_AR = [
  '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const DAY_NAMES_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/**
 * Title tokens for recurring payments: {{dueMonth}} = "ديسمبر 2026" (month of the
 * next occurrence, what people type: "راتب ديسمبر"), {{dueDay}} = "الأحد 27 ديسمبر".
 * Local-date getters, same as nextMonthly() builds the date.
 */
export function buildDueDateTokens(targetDate) {
  const d = new Date(targetDate);
  if (Number.isNaN(d.getTime())) return { dueMonth: '', dueDay: '' };
  const month = GREG_MONTHS_AR[d.getMonth() + 1] || '';
  return {
    dueMonth: `${month} ${d.getFullYear()}`,
    dueDay: `${DAY_NAMES_AR[d.getDay()] || ''} ${d.getDate()} ${month}`,
  };
}

/* ══════════════════════════════════════════════════════════════════════════
 * YEAR UTILITIES — the core of the dynamic year system
 * ══════════════════════════════════════════════════════════════════════════ */

/** Gregorian year from a Date or ISO string. */
export function getEventYear(d) {
  return (d instanceof Date ? d : new Date(d)).getFullYear();
}

/**
 * Approximate Hijri year for a given Gregorian year.
 * Formula: H ≈ floor((G − 622) × 365.25 / 354.37) + 1
 * Accurate to ±1 year, sufficient for display labels.
 */
export function approxHijriYear(gregorianYear) {
  return Math.floor((gregorianYear - 622) * 365.25 / 354.37) + 1;
}

/**
 * Replace {{year}}, {{hijriYear}}, {{nextYear}} tokens.
 */
export function replaceTokens(str, gregorianYearOrContext, hijriYear) {
  if (!str) return str;
  const context =
    gregorianYearOrContext && typeof gregorianYearOrContext === 'object'
      ? buildTemplateContext(gregorianYearOrContext)
      : buildTemplateContext({ year: gregorianYearOrContext, hijriYear });
  return resolveTemplate(str, context);
}

/**
 * @deprecated Use replaceTokens(). Kept for backward compat during migration.
 */
export function replaceYears(str, gregorianYear, hijriYear) {
  let out = replaceTokens(str, gregorianYear, hijriYear);
  for (let y = new Date().getFullYear() - 1; y <= new Date().getFullYear() + 3; y++) {
    if (y !== gregorianYear)
      out = out.replace(new RegExp(`\\b${y}\\b`, 'g'), String(gregorianYear));
  }
  return out;
}

/**
 * Generate fresh, year-accurate SEO meta for any event.
 * Call this at annotation time with the resolved target date.
 * Returns: { seoTitle, description, keywords, year, hijriYear }
 *
 * This function now uses caching to prevent duplicate processing.
 */
export function resolveEventMeta(ev, targetDate, overrideHijriYear = null) {
  return getCachedEventMeta(ev, targetDate, overrideHijriYear);
}

/**
 * Internal function that performs the actual meta resolution.
 * This is called by the cache when needed.
 */
export function _resolveEventMetaInternal(ev, targetDate, overrideHijriYear = null) {
  const gr = getEventYear(targetDate);
  const hi = overrideHijriYear || approxHijriYear(gr);
  const greg = formatGregorianAr(targetDate);
  const dayName = DAY_NAMES_AR[new Date(targetDate).getDay()] || '';
  const country = getCountryByCode(ev._countryCode || ev.__aliasCountryCode || null);
  const hijriDate =
    ev.type === 'hijri' && ev.hijriDay && ev.hijriMonth
      ? `${ev.hijriDay} ${HIJRI_MONTHS_AR[ev.hijriMonth] || ''} ${hi} هـ`
      : '';
  const tokenContext = buildTemplateContext({
    ...ev,
    year: gr,
    hijriYear: hi,
    eventName: ev.name,
    formattedDate: greg,
    hijriDate,
    dayName,
    ...buildDueDateTokens(targetDate),
    countryCode: country?.code || ev._countryCode || '',
    countryName: country?.nameAr || '',
    countryOfficialName: country?.officialNameAr || '',
    authority: country?.authority || '',
    dateVarianceLabel: country?.dateVarianceLabel || '',
  });

  // Update stored rich strings — replaces old years with actual ones
  const seoTitle = replaceTokens(ev.seoTitle || `متى ${ev.name} ${gr} — عد تنازلي دقيق`, tokenContext);
  const description = replaceTokens(ev.description || `عد تنازلي دقيق لـ ${ev.name} — ${greg}.`, tokenContext);
  const keywords = (ev.keywords || [])
    .map(k => replaceTokens(k, tokenContext))
    .concat([
      `${ev.name} ${gr}`,
      `متى ${ev.name} ${gr}`,
      `عد تنازلي ${ev.name}`,
    ])
    .filter((v, i, a) => a.indexOf(v) === i); // dedupe

  // 🆕 Dynamic quickFacts: _dynamic flag drives computed values
  const quickFacts = Array.isArray(ev.quickFacts) ? ev.quickFacts.map(f => {
    let value = replaceTokens(f.value || '', tokenContext);
    if (f._dynamic === 'gregorian') value = greg;
    if (f._dynamic === 'hijri') value = hijriDate || `${ev.hijriDay || 1} ${HIJRI_MONTHS_AR[ev.hijriMonth] || ''} ${hi} هـ`;
    return { label: replaceTokens(f.label || '', tokenContext), value };
  }) : [];

  // Resolve tokens in all rich text content fields
  const rt = (s) => replaceTokens(s || '', tokenContext);

  const about = ev.about ? {
    heading: rt(ev.about.heading),
    paragraphs: (ev.about.paragraphs || []).map(rt),
  } : undefined;

  const significance = rt(ev.significance);
  const details      = rt(ev.details);
  const history      = rt(ev.history);

  const traditions = (ev.traditions || []).map(t => ({
    ...t,
    title: rt(t.title),
    description: rt(t.description),
  }));

  const timeline = (ev.timeline || []).map(t => ({
    ...t,
    phase: rt(t.phase),
    description: rt(t.description),
  }));

  const countryDates = (ev.countryDates || []).map(c => ({
    ...c,
    date: rt(c.date),
    note: rt(c.note),
  }));

  const howTo = ev.howTo ? {
    ...ev.howTo,
    title: rt(ev.howTo.title),
    summary: rt(ev.howTo.summary),
    steps: (ev.howTo.steps || []).map(s => ({
      ...s,
      name: rt(s.name),
      text: rt(s.text),
    })),
  } : undefined;

  // ── NEW AGENTS.md schema fields ──────────────────────────────────────────
  const answerSummary = rt(ev.answerSummary);

  // aboutEvent: { "ما هو ...": "...", "التاريخ والأصل": "..." }
  const aboutEvent = ev.aboutEvent
    ? Object.fromEntries(Object.entries(ev.aboutEvent).map(([k, v]) => [rt(k), rt(v)]))
    : undefined;

  // intentCards: array of card objects
  const intentCards = (ev.intentCards || []).map(c => ({
    ...c,
    title: rt(c.title),
    description: rt(c.description),
    ctaText: rt(c.ctaText),
  }));

  // engagementContent: array of shareable text items
  const engagementContent = (ev.engagementContent || []).map(item => ({
    ...item,
    text: rt(item.text),
  }));

  const faq = pickFaqEntries(ev).map((item) => ({
    question: rt(item.question),
    answer: rt(item.answer),
  }));
  const faqItems = buildFaqItems(faq);

  // seoMeta: resolved title tag, meta description, og fields
  const seoMeta = ev.seoMeta ? {
    ...ev.seoMeta,
    titleTag: rt(ev.seoMeta.titleTag),
    metaDescription: rt(ev.seoMeta.metaDescription),
    h1: rt(ev.seoMeta.h1),
    ogTitle: rt(ev.seoMeta.ogTitle),
    ogDescription: rt(ev.seoMeta.ogDescription),
    ogImageAlt: rt(ev.seoMeta.ogImageAlt),
    secondaryKeywords: (ev.seoMeta.secondaryKeywords || []).map(rt),
    longTailKeywords: (ev.seoMeta.longTailKeywords || []).map(rt),
  } : undefined;

  // recurringYears: context paragraph and source note for years table
  const recurringYears = ev.recurringYears ? {
    contextParagraph: rt(ev.recurringYears.contextParagraph),
    sourceNote: rt(ev.recurringYears.sourceNote),
    columns: ev.recurringYears.columns || ["السنة", "التاريخ", "ملاحظة"],
    highlightCurrentYear: ev.recurringYears.highlightCurrentYear !== false,
  } : undefined;

  // schemaData: JSON-LD fields for structured data
  const schemaData = ev.schemaData ? {
    eventName: rt(ev.schemaData.eventName),
    eventAlternateName: rt(ev.schemaData.eventAlternateName),
    startDate: rt(ev.schemaData.startDate),
    endDate: rt(ev.schemaData.endDate),
    eventDescription: rt(ev.schemaData.eventDescription),
    breadcrumbs: (ev.schemaData.breadcrumbs || []).map(b => ({
      name: rt(b.name),
      path: b.path,
    })),
    articleHeadline: rt(ev.schemaData.articleHeadline),
    faqSchemaItems: buildFaqSchemaItems(faq),
  } : undefined;

  const normalizedSeoContent =
    ev.category === 'islamic'
      ? normalizeIslamicRichContentYears(
          {
            seoTitle,
            description,
            seoMeta,
            schemaData,
          },
          {
            year: String(gr),
            hijriYear: String(hi),
            eventName: ev.name,
          },
        )
      : { seoTitle, description, seoMeta, schemaData };

  return {
    seoTitle: normalizedSeoContent.seoTitle,
    description: normalizedSeoContent.description,
    keywords,
    faqItems,
    faq,
    quickFacts, year: gr, hijriYear: hi,
    about, significance, details, history, traditions, timeline, countryDates, howTo,
    // New fields
    answerSummary, aboutEvent, intentCards, engagementContent,
    seoMeta: normalizedSeoContent.seoMeta,
    recurringYears,
    schemaData: normalizedSeoContent.schemaData,
  };
}

/**
 * Build a dynamic historical-dates table for any event.
 * Shows 2 past years, current year (highlighted), 1 future year.
 */
export function buildHistoricalDates(ev, targetDate) {
  const gr = getEventYear(targetDate);
  const hi = approxHijriYear(gr);

  if (ev.type === 'hijri') {
    return [
      { gregorian: `${gr - 2}م`, hijri: `${hi - 2} هـ`, note: 'ماضي' },
      { gregorian: `${gr - 1}م`, hijri: `${hi - 1} هـ`, note: 'ماضي' },
      { gregorian: `${gr}م`, hijri: `${hi} هـ`, note: 'السنة الحالية', current: true },
      { gregorian: `${gr + 1}م`, hijri: `${hi + 1} هـ`, note: 'تقديري — يتقدم ~11 يوماً' },
    ];
  }
  // Fixed / estimated events
  return [
    { gregorian: `${gr - 2}م`, note: 'ماضي' },
    { gregorian: `${gr - 1}م`, note: 'ماضي' },
    { gregorian: `${gr}م`, note: 'السنة الحالية', current: true },
    { gregorian: `${gr + 1}م`, note: ev.type === 'estimated' ? 'تقديري' : (ev.type === 'floating' || ev.type === 'weekday-in-range') ? 'متحرك وفق القاعدة السنوية' : 'ثابت' },
  ];
}

/* ══════════════════════════════════════════════════════════════════════════
 * CATEGORIES
 * ══════════════════════════════════════════════════════════════════════════ */
export const CATEGORIES = HOLIDAY_CATEGORIES;

/* ══════════════════════════════════════════════════════════════════════════
 * DATE HELPERS
 * ══════════════════════════════════════════════════════════════════════════ */

const VALID_CATEGORIES = new Set(CATEGORIES.map(c => c.id));

/** Enrich raw event object with defaults — no hardcoded years in defaults. */
export const enrichEvent = (raw) => {
  if (raw?.__enriched) return raw;
  const e = { ...raw, __enriched: true };
  if (!e.type) e.type = e.hijriMonth != null ? 'hijri' : e.date ? 'estimated' : 'fixed';
  if (e.type === 'hijri') {
    if (!('hijriMonth' in e) && 'month' in e) e.hijriMonth = e.month;
    if (!('hijriDay' in e) && 'day' in e) e.hijriDay = e.day;
  }
  ['hijriMonth', 'hijriDay', 'month', 'day', 'weekday', 'nth', 'offsetDays', 'startMonth', 'startDay', 'endMonth', 'endDay'].forEach(k => {
    if (e[k] != null) e[k] = Number(e[k]);
  });
  
  if (e.category && !VALID_CATEGORIES.has(e.category)) {
    console.warn(`[enrichEvent] Invalid category '${e.category}' on slug '${e.slug}'. Defaulting to 'islamic'.`);
    e.category = 'islamic';
  }
  if (!e.category) e.category = 'islamic';

  // NO hardcoded years in defaults — resolveEventMeta injects them at render time
  e.seoTitle ??= `متى ${e.name} — عد تنازلي دقيق بالأيام والساعات`;
  e.description ??= `عد تنازلي حي ودقيق لموعد ${e.name} بالأيام والساعات والدقائق والثواني.`;
  e.details ??= e.description;
  e.keywords ??= [
    `متى ${e.name}`, `موعد ${e.name}`,
    `كم باقي على ${e.name}`, `عد تنازلي ${e.name}`,
  ];
  if (pickFaqEntries(e).length === 0) {
    e.faq = [
      { question: `كم باقي على ${e.name}؟`, answer: e.description },
      { question: `كم يوماً تبقى على ${e.name}؟`, answer: 'تابع العد التنازلي الدقيق على هذه الصفحة.' },
      {
        question: `هل يتغير موعد ${e.name} كل عام؟`,
        answer:
          e.type === 'hijri'
            ? 'نعم، يتقدم ~11 يوماً سنوياً في التقويم الهجري.'
            : e.type === 'floating'
              ? `موعد ${e.name} يتحرك سنوياً وفق قاعدة تقويمية ثابتة مرتبطة بيوم الأسبوع داخل الشهر.`
              : e.type === 'weekday-in-range'
                ? `موعد ${e.name} يتحرك كل عام ضمن نافذة تاريخ ثابتة، لأنه اليوم المحدد (مثل السبت أو الاثنين) الواقع داخل هذه النافذة، لا تاريخاً ثابتاً من الشهر.`
                : `موعد ${e.name} ثابت كل عام.`,
      },
    ];
  }
  return e;
};

function buildEventDateError(ev, reason) {
  const slug = ev?.slug || ev?.id || '(missing slug)';
  const type = ev?.type || '(missing type)';
  return new Error(
    `[holidays-engine] ${reason}. slug="${slug}", type="${type}", date="${ev?.date || ''}", month="${ev?.month || ''}", day="${ev?.day || ''}".`,
  );
}

function hasMonthDay(ev) {
  return Number.isFinite(Number(ev?.month)) && Number.isFinite(Number(ev?.day));
}

function nextFixed(m, d, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  let t = new Date(n.getFullYear(), m - 1, d); t.setHours(0, 0, 0, 0);
  if (t < n) t = new Date(n.getFullYear() + 1, m - 1, d);
  return t;
}

/** First official date in core.knownDates on or after today (local), or null. */
function nextKnownDate(knownDates, now) {
  if (!knownDates || typeof knownDates !== 'object') return null;
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const dates = Object.values(knownDates)
    .map((iso) => /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso)))
    .filter(Boolean)
    .map(([, y, m, d]) => new Date(Number(y), Number(m) - 1, Number(d)))
    .sort((a, b) => a - b);
  return dates.find((d) => d >= today) || null;
}

function nextEstimated(iso, now, ev) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  const d = new Date(iso); d.setHours(0, 0, 0, 0);
  if (Number.isNaN(d.getTime())) {
    throw buildEventDateError(ev, `Invalid estimated event date "${iso}"`);
  }
  if (d < n) d.setFullYear(d.getFullYear() + 1);
  return d;
}
// Weekend days per country, as JS Date.getDay() values (0=Sun ... 6=Sat).
// Used only to shift a monthly payment date back to the last business day
// when the raw day-of-month falls on that country's weekend — the same rule
// already described in prose across salary/pension/support FAQ content.
// Verified 2026-07-21 (see event-creation-lessons.md + WebSearch confirmation
// per country); Fri+Sat is the Gulf/most-MENA norm, Sat+Sun is Western/
// Maghreb/Tunisia norm. Countries not listed here get no shift (unchanged
// legacy behavior) rather than a guessed mapping.
const MONTHLY_WEEKEND_DAYS_BY_COUNTRY = {
  sa: [5, 6], kw: [5, 6], bh: [5, 6], om: [5, 6], eg: [5, 6], jo: [5, 6], dz: [5, 6], iq: [5, 6],
  ae: [6, 0], qa: [6, 0], tn: [6, 0], ma: [6, 0],
  se: [6, 0], no: [6, 0], de: [6, 0], fr: [6, 0], ca: [6, 0], us: [6, 0], at: [6, 0],
};
// Per-event direction when the date lands on a weekend day: core.weekendShift
// maps a getDay() value to 'next' (move forward to the next business day);
// unlisted weekend days move back to the last business day (legacy default).
// Saudi programs differ (verified 2026-12-20, ajel.sa + almaal.org + fund
// announcements): salary 27 and Citizen Account 10 go Fri→Thu but Sat→Sun;
// housing support 24 goes Fri/Sat→Sun; pensions go Fri/Sat→Thu.
function shiftOffWeekend(date, weekendDays, weekendShift) {
  const d = new Date(date);
  if (!weekendDays.includes(d.getDay())) return d;
  const step = weekendShift?.[String(d.getDay())] === 'next' ? 1 : -1;
  while (weekendDays.includes(d.getDay())) {
    d.setDate(d.getDate() + step);
  }
  return d;
}
/**
 * core.closedDays: public holidays a monthly payment also skips, as 'MM-DD'
 * (fixed) or 'easter+N' (Easter Sunday offset). A payment day on one moves to
 * the previous business day, like a weekend (e.g. Austria's Familienbeihilfe
 * 'by the 8th': 8 Dec is a holiday → 7 Dec).
 */
function isClosedDay(date, closedDays) {
  if (!Array.isArray(closedDays) || !closedDays.length) return false;
  const mmdd = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const easter = easterSunday(date.getFullYear());
  return closedDays.some((entry) => {
    const m = /^easter([+-]\d+)$/.exec(String(entry));
    if (!m) return entry === mmdd;
    const e = new Date(easter); e.setDate(e.getDate() + Number(m[1]));
    return e.getMonth() === date.getMonth() && e.getDate() === date.getDate();
  });
}

/**
 * core.knownDates on a monthly event: { 'YYYY-MM': 'YYYY-MM-DD' } — the official
 * payment date published for that month (e.g. AMS's yearly table) wins over the rule.
 */
function monthlyPayDate(year, month, day, countryCode, weekendShift, closedDays, knownDates) {
  const weekendDays = MONTHLY_WEEKEND_DAYS_BY_COUNTRY[countryCode];
  const first = new Date(year, month, 1);
  const key = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}`;
  const known = knownDates && /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(knownDates[key] || ''));
  if (known) return new Date(Number(known[1]), Number(known[2]) - 1, Number(known[3]));
  let d = new Date(year, month, day); d.setHours(0, 0, 0, 0);
  if (d.getDate() !== day) d = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  if (!weekendDays) return d;
  d = shiftOffWeekend(d, weekendDays, weekendShift);
  // A closed day always moves back, then off any weekend it lands on.
  for (let guard = 0; guard < 7 && isClosedDay(d, closedDays); guard += 1) {
    d.setDate(d.getDate() - 1);
    d = shiftOffWeekend(d, weekendDays, null);
  }
  return d;
}

function nextMonthly(day, now, countryCode, weekendShift, closedDays, knownDates) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  const rawForMonth = (year, month) => monthlyPayDate(year, month, day, countryCode, weekendShift, closedDays, knownDates);

  let d = rawForMonth(n.getFullYear(), n.getMonth());
  // The weekend shift can pull this month's date backward past "now" (e.g.
  // "now" is itself one of the weekend days the payment already skipped
  // past) — in that case this month's occurrence is effectively behind us,
  // so roll to next month's date instead.
  if (d < n) d = rawForMonth(n.getFullYear(), n.getMonth() + 1);
  return d;
}
/** Nearest upcoming date among several fixed {month, day} pairs recurring every year (e.g. quarterly benefit-payment dates). */
function nextQuarterly(dates, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  const year = n.getFullYear();
  const candidates = [];
  for (const { month, day } of dates) {
    const thisYear = new Date(year, month - 1, day); thisYear.setHours(0, 0, 0, 0);
    const nextYear = new Date(year + 1, month - 1, day); nextYear.setHours(0, 0, 0, 0);
    candidates.push(thisYear, nextYear);
  }
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return candidates.find((c) => c.getTime() >= n.getTime()) || candidates[candidates.length - 1];
}
function nthWeekdayOfMonth(year, month, weekday, nth) {
  if ([year, month, weekday, nth].some((value) => value == null || Number.isNaN(Number(value)))) {
    return null;
  }
  // nth: -1 means "last occurrence" (last Sunday of March, etc). A plain
  // nth: 5 breaks in years where the month only has 4 of that weekday
  // (nthWeekdayOfMonth rolls into the next month and the null-check below
  // rejects it) — silently skipping that year's occurrence entirely.
  if (nth === -1) {
    const lastDayOfMonth = new Date(year, month, 0);
    const diff = (lastDayOfMonth.getDay() - weekday + 7) % 7;
    const date = new Date(year, month - 1, lastDayOfMonth.getDate() - diff);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  const first = new Date(year, month - 1, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  const dayOfMonth = 1 + offset + (nth - 1) * 7;
  const date = new Date(year, month - 1, dayOfMonth);
  date.setHours(0, 0, 0, 0);
  if (date.getMonth() !== month - 1) return null;
  return date;
}
function resolveFloatingDate(ev, year) {
  const base = nthWeekdayOfMonth(year, ev.month, ev.weekday, ev.nth);
  if (!base) return null;
  const date = new Date(base);
  date.setDate(date.getDate() + (ev.offsetDays || 0));
  date.setHours(0, 0, 0, 0);
  return date;
}
function nextFloating(ev, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  let d = resolveFloatingDate(ev, n.getFullYear());
  if (!d || d < n) d = resolveFloatingDate(ev, n.getFullYear() + 1);
  return d || n;
}
function easterSunday(yr) {
  const a = yr % 19, b = Math.floor(yr / 100), c = yr % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), dy = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(yr, mo - 1, dy);
}
function nextEasterOffset(offset = 0, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  let e = easterSunday(n.getFullYear());
  let t = new Date(e); t.setDate(t.getDate() + offset); t.setHours(0, 0, 0, 0);
  if (t < n) { e = easterSunday(n.getFullYear() + 1); t = new Date(e); t.setDate(t.getDate() + offset); }
  return t;
}
/** Orthodox (Julian-calendar) Easter Sunday, converted to Gregorian — Meeus' Julian algorithm + 13-day Julian→Gregorian offset (valid 1900-2099). Mirrors country-hub.js's orthodoxEasterSunday(). */
function orthodoxEasterSunday(year) {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + 13);
  return date;
}
function nextOrthodoxEasterOffset(offset = 0, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  let e = orthodoxEasterSunday(n.getFullYear());
  let t = new Date(e); t.setDate(t.getDate() + offset); t.setHours(0, 0, 0, 0);
  if (t < n) { e = orthodoxEasterSunday(n.getFullYear() + 1); t = new Date(e); t.setDate(t.getDate() + offset); }
  return t;
}
/** The single occurrence of `weekday` inside an inclusive Gregorian range within one year — mirrors country-hub.js's weekdayInRange. */
function weekdayInRange(year, weekday, startMonth, startDay, endMonth, endDay) {
  const start = new Date(year, startMonth - 1, startDay);
  const end = new Date(year, endMonth - 1, endDay);
  const offset = (weekday - start.getDay() + 7) % 7;
  const date = new Date(start);
  date.setDate(date.getDate() + offset);
  date.setHours(0, 0, 0, 0);
  return date.getTime() <= end.getTime() ? date : null;
}
function nextWeekdayInRange(ev, now) {
  const n = new Date(now); n.setHours(0, 0, 0, 0);
  let d = weekdayInRange(n.getFullYear(), ev.weekday, ev.startMonth, ev.startDay, ev.endMonth, ev.endDay);
  if (!d || d < n) d = weekdayInRange(n.getFullYear() + 1, ev.weekday, ev.startMonth, ev.startDay, ev.endMonth, ev.endDay);
  return d || n;
}
function roughHijri(hMonth, hDay, now) {
  const n = new Date(now);
  const EP = new Date('0622-07-19').getTime(), MSY = 354.37 * 86_400_000;
  let yr = Math.floor((n.getTime() - EP) / MSY);
  let t = new Date(EP + yr * MSY + (hMonth - 1) * 29.53 * 86_400_000 + (hDay - 1) * 86_400_000);

  // Guarantee a future date
  while (t <= n) {
    yr++;
    t = new Date(EP + yr * MSY + (hMonth - 1) * 29.53 * 86_400_000 + (hDay - 1) * 86_400_000);
  }
  return t;
}

export function getNextEventDate(rawEvent, resolvedMap = {}, nowMs = Date.now()) {
  const now = new Date(nowMs);
  const ev = enrichEvent(rawEvent);
  if (ev.type === 'hijri') {
    const r = resolvedMap[ev.slug];
    if (r?.isoString) { const d = new Date(r.isoString); d.setHours(0, 0, 0, 0); return d; }
    return roughHijri(ev.hijriMonth, ev.hijriDay, now);
  }
  if (ev.type === 'fixed') return nextFixed(ev.month, ev.day, now);
  if (ev.type === 'estimated') {
    // Officially published dates win over the yearly rule (e.g. France's
    // rentrée: 1 Sep 2026, Thu 2 Sep 2027). core.knownDates = { "2027": "2027-09-02" }.
    const known = nextKnownDate(ev.knownDates, now);
    if (known) return known;
    // Resolve {{year}} / {{nextYear}} tokens in the date string before parsing.
    // Without this, '{{year}}-06-11' would produce an invalid / year-2002 date.
    if (!ev.date && hasMonthDay(ev)) return nextFixed(ev.month, ev.day, now);
    if (!ev.date) {
      throw buildEventDateError(ev, 'Estimated event requires either a date template or month/day fields');
    }
    const yr = now.getFullYear();
    const resolvedDate = (ev.date || '')
      .replace(/\{\{year\}\}/g,     String(yr))
      .replace(/\{\{nextYear\}\}/g, String(yr + 1));
    return nextEstimated(resolvedDate, now, ev);
  }
  if (ev.type === 'monthly') return nextMonthly(ev.day, now, ev._countryCode, ev.weekendShift, ev.closedDays, ev.knownDates);
  if (ev.type === 'quarterly') return nextQuarterly(ev.quarterlyDates || [], now);
  if (ev.type === 'floating') return nextFloating(ev, now);
  if (ev.type === 'easter') return nextEasterOffset(ev.easterOffset || 0, now);
  if (ev.type === 'orthodox-easter') return nextOrthodoxEasterOffset(ev.easterOffset || 0, now);
  if (ev.type === 'weekday-in-range') return nextWeekdayInRange(ev, now);
  return now;
}

/**
 * Pay date of a monthly event for one calendar month (monthIndex 0–11, may overflow),
 * with the same weekend / closed-day / knownDates rules as getNextEventDate.
 * Returns null for non-monthly events.
 */
export function getMonthlyPayDate(rawEvent, year, monthIndex) {
  const ev = enrichEvent(rawEvent);
  if (ev.type !== 'monthly') return null;
  return monthlyPayDate(year, monthIndex, ev.day, ev._countryCode, ev.weekendShift, ev.closedDays, ev.knownDates);
}

/**
 * Returns 'today' | 'upcoming' | 'passed'.
 * Used to drive dynamic EventStatus schema and UI messaging.
 */
export function getEventState(targetDate, nowMs) {
  const today  = new Date(nowMs); today.setHours(0,0,0,0);
  const target = new Date(targetDate); target.setHours(0,0,0,0);
  const diff   = target.getTime() - today.getTime();
  if (diff === 0)  return 'today';
  if (diff > 0)    return 'upcoming';
  return 'passed'; // getNextEventDate already rolled over to next year
}

export function getTimeRemaining(target, nowMs) {
  if (nowMs === undefined) nowMs = 0; // never called without nowMs in prerenderable pages
  const total = (target instanceof Date ? target.getTime() : new Date(target).getTime()) - nowMs;
  if (total <= 0) return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    total,
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1_000),
  };
}

export function formatGregorianAr(date) {
  const d = date instanceof Date ? date : new Date(date);
  try {
    return new Intl.DateTimeFormat('ar', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      numberingSystem: 'latn',
    }).format(d);
  }
  catch { return `${d.getDate()} ${GREG_MONTHS_AR[d.getMonth() + 1]} ${d.getFullYear()}`; }
}
export function formatHijriDisplayAr(hd) {
  if (!hd?.day || !hd?.month || !hd?.year) return null;
  return `${hd.day} ${HIJRI_MONTHS_AR[hd.month] || ''} ${hd.year} هـ`;
}
export function getRelatedEvents(slug, all, n = 4) {
  const ev = all.find(e => e.slug === slug);
  if (!ev) return all.slice(0, n);
  const rest = all.filter(e => e.slug !== slug);
  const sameC = rest.filter(e => e._countryCode === ev._countryCode && e._countryCode);
  const sameCat = rest.filter(e => e.category === ev.category && !sameC.includes(e));
  return [...sameC, ...sameCat, ...rest.filter(e => !sameC.includes(e) && !sameCat.includes(e))].slice(0, n);
}

/* ══════════════════════════════════════════════════════════════════════════
 * SCHEMA HELPERS
 * ══════════════════════════════════════════════════════════════════════════ */
const COUNTRY_NAMES = {
  sa: 'المملكة العربية السعودية', eg: 'مصر', ma: 'المغرب', dz: 'الجزائر',
  ae: 'الإمارات العربية المتحدة', tn: 'تونس', kw: 'الكويت', qa: 'قطر',
  us: 'الولايات المتحدة الأمريكية',
};

function getSchemaLocationName(ev) {
  if (ev._countryCode) {
    return COUNTRY_NAMES[ev._countryCode] || 'العالم العربي';
  }

  if (ev.category === 'islamic') return 'العالم الإسلامي';
  if (ev.category === 'astronomy') return 'العالم';
  if (ev.category === 'social') return 'العالم';
  if (ev.category === 'business') return 'الأسواق العالمية';
  if (ev.category === 'school') return 'العالم العربي';
  return 'العالم العربي';
}

function getSchemaAudience(ev) {
  const audienceMap = {
    islamic: { type: 'المسلمون', area: 'العالم الإسلامي' },
    national: { type: 'الجمهور العام', area: 'العالم العربي' },
    school: { type: 'الطلاب وأولياء الأمور', area: 'العالم العربي' },
    holidays: { type: 'الجمهور العام', area: 'العالم العربي' },
    astronomy: { type: 'الجمهور العام', area: 'العالم' },
    social: { type: 'الجمهور العام', area: 'العالم' },
    business: { type: 'المتداولون والمستثمرون', area: 'الأسواق العالمية' },
    support: { type: 'المستفيدون', area: 'العالم العربي' },
  };
  return audienceMap[ev.category] || { type: 'الجمهور العام', area: 'العالم العربي' };
}

export function buildEventSchema(ev, date, siteUrl, eventState = 'upcoming') {
  const d = date instanceof Date ? date : new Date(date);
  const end = new Date(d.getTime() + 86_400_000);
  const imgBase = `${siteUrl}/holidays/${ev.slug}/opengraph-image`;
  const schemaData = ev.schemaData || {};
  const audience = getSchemaAudience(ev);
  
  const statusMap = {
    today:    'https://schema.org/EventInProgress',
    upcoming: 'https://schema.org/EventScheduled',
    passed:   'https://schema.org/EventScheduled',
  };

  return {
    '@context': 'https://schema.org', '@type': 'Event',
    name: schemaData.eventName || ev.seoTitle || ev.name,
    alternateName: schemaData.eventAlternateName || undefined,
    description: schemaData.eventDescription || ev.description,
    startDate: d.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
    eventStatus: statusMap[eventState] || statusMap.upcoming,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    inLanguage: 'ar',
    url: `${siteUrl}/holidays/${ev.slug}`,
    // Three aspect ratios — Google picks the best fit for its carousel
    image: [
      `${imgBase}?w=1200&h=1200`,
      `${imgBase}?w=1200&h=900`,
      `${imgBase}?w=1200&h=675`,
    ],
    location: {
      '@type': 'Place',
      name: getSchemaLocationName(ev),
      ...(ev._countryCode
        ? {
            address: {
              '@type': 'PostalAddress',
              addressCountry: ev._countryCode.toUpperCase(),
            },
          }
        : {}),
    },
    organizer: {
      '@type': 'Organization',
      name: SITE_APP_NAME,
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.png`,
    },
    performer: {
      '@type': 'Organization',
      name: schemaData.eventName || ev.name,
    },
    audience: {
      '@type': 'Audience',
      audienceType: audience.type,
      geographicArea: { '@type': 'AdministrativeArea', name: audience.area },
    },
  };
}
/** WebPage schema — critical for E-E-A-T freshness signal (dateModified). */
export function buildWebPageSchema(ev, date, siteUrl, nowIso) {
  const schemaData = ev.schemaData || {};
  const seoMeta = ev.seoMeta || {};
  const imageUrl = `${siteUrl}/holidays/${ev.slug}/opengraph-image?w=1200&h=675`;
  return {
    '@context': 'https://schema.org', '@type': 'WebPage',
    name: schemaData.articleHeadline || ev.seoTitle || ev.name,
    description: schemaData.eventDescription || ev.description,
    url: `${siteUrl}/holidays/${ev.slug}`,
    inLanguage: 'ar',
    dateModified: seoMeta.dateModified || nowIso || '2026-01-01T00:00:00Z',
    datePublished: seoMeta.datePublished || '2025-01-01T00:00:00Z',
    isPartOf: { '@type': 'WebSite', url: siteUrl, name: SITE_APP_NAME },
    about: { '@type': 'Thing', name: ev.name },
    author: { '@type': 'Organization', name: SITE_APP_NAME, url: siteUrl },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: imageUrl,
    },
    keywords: [
      ...(Array.isArray(ev.keywords) ? ev.keywords : []),
      ...(Array.isArray(seoMeta.secondaryKeywords) ? seoMeta.secondaryKeywords : []),
      ...(Array.isArray(seoMeta.longTailKeywords) ? seoMeta.longTailKeywords : []),
    ].join(', '),
  };
}

export function buildArticleSchema(ev, date, siteUrl, nowIso) {
  const schemaData = ev.schemaData || {};
  const seoMeta = ev.seoMeta || {};
  const imageUrl = `${siteUrl}/holidays/${ev.slug}/opengraph-image?w=1200&h=675`;
  const keywords = [
    ...(Array.isArray(ev.keywords) ? ev.keywords : []),
    ...(Array.isArray(seoMeta.secondaryKeywords) ? seoMeta.secondaryKeywords : []),
    ...(Array.isArray(seoMeta.longTailKeywords) ? seoMeta.longTailKeywords : []),
  ].filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: schemaData.articleHeadline || ev.seoTitle || ev.name,
    description: schemaData.eventDescription || ev.description,
    mainEntityOfPage: `${siteUrl}/holidays/${ev.slug}`,
    url: `${siteUrl}/holidays/${ev.slug}`,
    inLanguage: 'ar',
    datePublished: seoMeta.datePublished || '2025-01-01T00:00:00Z',
    dateModified: seoMeta.dateModified || nowIso || '2026-01-01T00:00:00Z',
    image: [imageUrl],
    author: {
      '@type': 'Organization',
      name: SITE_APP_NAME,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_APP_NAME,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/icons/icon-512.png`,
      },
    },
    about: {
      '@type': 'Thing',
      name: ev.name,
    },
    keywords: keywords.join(', '),
  };
}
export function buildFAQSchema(ev) {
  const validItems = buildFaqItems(pickFaqEntries(ev));
  if (validItems.length === 0) return null;
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: validItems.map(({ q, a }) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
export function buildBreadcrumbSchema(crumbs) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  };
}
/**
 * EventSeries schema — for recurring events (Islamic holidays, national days, etc.)
 * Helps search engines understand that this event repeats annually.
 */
export function buildEventSeriesSchema(ev, siteUrl) {
  // Only add EventSeries for recurring event types
  const recurringTypes = ['hijri', 'fixed', 'easter', 'orthodox-easter', 'monthly', 'quarterly', 'floating', 'weekday-in-range'];
  if (!recurringTypes.includes(ev.type)) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'EventSeries',
    name: ev.name,
    description: ev.description,
    url: `${siteUrl}/holidays/${ev.slug}`,
    inLanguage: 'ar',
    organizer: {
      '@type': 'Organization',
      name: SITE_APP_NAME,
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.png`,
    },
    eventSchedule: {
      '@type': 'Schedule',
      repeatFrequency: ev.type === 'hijri' ? 'P354D' : ev.type === 'monthly' ? 'P1M' : ev.type === 'quarterly' ? 'P3M' : 'P1Y',
      startDate: '2025-01-01',
    },
  };
}
/* ══════════════════════════════════════════════════════════════════════════
 * Backward-compat re-export — all existing consumers keep working
 * Event authoring lives in src/data/holidays/events/ and compiled runtime
 * records are consumed through src/lib/events/.
 * ══════════════════════════════════════════════════════════════════════════ */
import {
  ALL_EVENT_SLUGS,
  ALL_ROUTE_EVENT_SLUGS,
  ALL_RAW_EVENTS,
  resolveEventSlug as _resolveEventSlug,
  getEventBySlug as _getRawEventBySlug,
} from './events/index.js';
export const ALL_EVENTS = ALL_RAW_EVENTS.map(e => enrichEvent(e));
export { ALL_EVENT_SLUGS };
export { ALL_ROUTE_EVENT_SLUGS };
export function resolveEventSlug(slug) {
  return _resolveEventSlug(slug);
}
export function getEventBySlug(slug) {
  const raw = _getRawEventBySlug(slug);
  return raw ? enrichEvent(raw) : null;
}
const CANONICAL_CORE_EVENTS = ALL_EVENTS.filter((event) => !event._countryCode && !event.__aliasCountryCode);
export const RELIGIOUS_HOLIDAYS = CANONICAL_CORE_EVENTS.filter((event) => event.category === 'islamic');
export const SEASONAL_EVENTS = CANONICAL_CORE_EVENTS.filter((event) =>
  ['astronomy', 'school', 'holidays'].includes(event.category),
);
