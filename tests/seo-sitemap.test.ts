import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NEXT_PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://miqatona.com';

import manifest from '@/data/holidays/generated/manifest.json';
import { GENERATED_ALIAS_META_BY_SLUG } from '@/lib/events/generated-aliases';
import holidaysSitemap from '@/app/holidays/sitemap';
import rootSitemap from '@/app/sitemap';
import timeDifferenceSitemap from '@/app/time-difference/sitemap';
import { GET as sitemapIndexRoute } from '@/app/sitemap-index.xml/route';
import { GET as dateSitemapIndexRoute } from '@/app/date/sitemap.xml/route';
import { GET as gregorianDateSitemapRoute } from '@/app/date/gregorian/sitemap.xml/route';
import { GET as hijriDateSitemapRoute } from '@/app/date/hijri/sitemap.xml/route';
import { GET as gregorianYearSitemapRoute } from '@/app/date/gregorian/sitemap/[year]/route';
import { GET as hijriYearSitemapRoute } from '@/app/date/hijri/sitemap/[year]/route';
import { GET as calendarDateSitemapRoute } from '@/app/date/sitemaps/calendars/route';
import robots from '@/app/robots';
import { convertDate } from '@/lib/date-adapter';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { ALL_CALCULATOR_SEO_ROUTES } from '@/lib/seo/calculator-route-manifest';
import { ABROAD_SEO_ROUTES } from '@/lib/abroad/routes';
import { LEARN_SEO_ROUTES } from '@/lib/learn/routes';
import { TESTS_SEO_ROUTES } from '@/lib/tests/routes';
import { CARDS_SEO_ROUTES } from '@/lib/cards/routes';
import { findSeoRouteFamily } from '@/lib/seo/site-architecture';
import {
  DATE_CALENDAR_INDEXING_WINDOW_YEARS,
  DATE_DAILY_SITEMAP_WINDOW_DAYS,
  GREGORIAN_CALENDAR_INDEXABLE_RANGE,
  HIJRI_CALENDAR_INDEXABLE_RANGE,
  getCurrentHijriSeoYear,
  getGregorianCalendarSeoBoundsForYear,
  getHijriCalendarSeoBoundsForYear,
  getHijriYearSitemapDays,
  isSeoIndexableGregorianDate,
  isSeoIndexableHijriDate,
} from '@/lib/seo/date-indexing';
import {
  GEO_ROUTE_INDEXING_POLICIES,
  SEO_PRIORITY_COUNTRY_SLUGS,
  selectSeoCountrySlugs,
} from '@/lib/seo/country-indexing';
import { getSiteUrl } from '@/lib/site-config';
import { COUNTRY_HUB_SLUGS } from '@/lib/holidays/country-hub-data';

test('holiday sitemap contains published canonical events and every country hub', async () => {
  const sitemap = await holidaysSitemap();
  const publishedCanonicalSlugs = (manifest.events || [])
    .filter((row: { publishStatus?: string; retired?: boolean }) => ['published', 'monitored'].includes(String(row.publishStatus)) && !row.retired)
    .map((row: { slug: string }) => row.slug)
    .sort();

  const sitemapPaths = sitemap
    .map((row) => String(row.url).split('/holidays/')[1])
    .filter(Boolean);

  // Canonical event pages and /holidays/country/[country] hubs are two distinct, intentional
  // route families in this same sitemap (added 2026-08-23 — the hubs existed live and were
  // internally linked but had never been sitemapped) — verify each family separately rather
  // than asserting the sitemap is canonical-events-only.
  const canonicalSitemapSlugs = sitemapPaths
    .filter((path) => !path.startsWith('country/'))
    .sort();
  assert.deepEqual(canonicalSitemapSlugs, publishedCanonicalSlugs);

  const countryHubSitemapSlugs = sitemapPaths
    .filter((path) => path.startsWith('country/'))
    .map((path) => path.replace('country/', ''))
    .sort();
  assert.deepEqual(countryHubSitemapSlugs, [...COUNTRY_HUB_SLUGS].sort());
});

test('holiday sitemap excludes alias routes so duplicates do not compete with canonicals', async () => {
  const sitemap = await holidaysSitemap();
  const urls = sitemap.map((row) => String(row.url));
  const aliasEntries = Object.entries(GENERATED_ALIAS_META_BY_SLUG || {});

  for (const [aliasSlug] of aliasEntries) {
    assert.equal(
      urls.some((url) => url.endsWith(`/holidays/${aliasSlug}`)),
      false,
      `alias slug ${aliasSlug} should not appear in sitemap`,
    );
  }
});

test('holiday sitemap urls use site base url and valid lastModified values', async () => {
  const sitemap = await holidaysSitemap();
  const base = getSiteUrl();

  for (const row of sitemap) {
    assert.ok(String(row.url).startsWith(`${base}/holidays/`));
    // lastModified is optional by design (canonical event rows omit it when no dateModified is
    // known, and country hub rows never carry one — see src/app/holidays/sitemap.js) — only
    // validate it's a real parseable date when the row actually provides one.
    if (row.lastModified !== undefined) {
      assert.equal(Number.isNaN(Date.parse(String(row.lastModified))), false);
    }
  }
});

test('root sitemap includes key static pages', async () => {
  const sitemap: Array<{ url: string }> = await rootSitemap();
  const base = getSiteUrl();
  const expectedPaths: string[] = [
    '/',
    '/time-now',
    '/holidays',
    '/time-difference',
    '/about',
    '/editorial-policy',
    '/terms',
    '/disclaimer',
    '/privacy',
    '/contact',
  ];
  for (const expectedPath of expectedPaths) {
    assert.equal(
      sitemap.some((row) => row.url === `${base}${expectedPath}`),
      true,
      `${expectedPath} should appear in the root sitemap`,
    );
  }
  assert.equal(
    sitemap.some((row) => row.url === `${base}/map`),
    false,
    '/map should not appear in the root sitemap because the route does not exist',
  );

  assert.equal(
    sitemap.some((row) => row.url.includes('/guides') || row.url.includes('/guide/')),
    false,
    'root sitemap should not include legacy article aliases',
  );
});

test('root sitemap promotes all calculator tools as first-class routes', async () => {
  const sitemap: Array<{ url: string }> = await rootSitemap();
  const base = getSiteUrl();
  const sitemapUrls = new Set(sitemap.map((row) => row.url));
  const expectedPaths = ALL_CALCULATOR_SEO_ROUTES.map((route) => route.path);

  for (const expectedPath of expectedPaths) {
    assert.equal(
      sitemapUrls.has(`${base}${expectedPath}`),
      true,
      `${expectedPath} should appear in the root sitemap as a promoted first-class route`,
    );
  }
});

test('root sitemap lists every live page of the kit sections (abroad, learn, tests, cards)', async () => {
  const sitemap: Array<{ url: string }> = await rootSitemap();
  const base = getSiteUrl();
  const sitemapUrls = new Set(sitemap.map((row) => row.url));
  const sections = [ABROAD_SEO_ROUTES, LEARN_SEO_ROUTES, TESTS_SEO_ROUTES, CARDS_SEO_ROUTES];
  for (const routes of sections) {
    assert.ok(routes.length > 1, 'each kit section has a hub and at least one page');
    for (const route of routes) {
      assert.equal(sitemapUrls.has(`${base}${route.path}`), true, `${route.path} should appear in the root sitemap`);
      assert.ok(findSeoRouteFamily(route.path), `${route.path} should belong to an SEO route family`);
    }
  }
  for (const prefix of ['/abroad/', '/learn/', '/tests/', '/cards/']) {
    assert.equal(findSeoRouteFamily(`${prefix}not-built-yet`)?.id, prefix.slice(1, -1));
  }
});

test('generated sitemaps omit synthetic lastModified values', async () => {
  const sitemaps = [
    await rootSitemap(),
    await timeDifferenceSitemap(),
  ];

  for (const sitemapRows of sitemaps) {
    for (const row of sitemapRows) {
      assert.equal(
        Object.prototype.hasOwnProperty.call(row, 'lastModified'),
        false,
        `${String(row.url)} should not claim a synthetic modification time`,
      );
    }
  }
});

test('sitemap index includes active sitemap entries', async () => {
  const base = getSiteUrl();
  const response = await sitemapIndexRoute();
  const xml = await response.text();

  assert.match(xml, new RegExp(`${base}/holidays/sitemap\\.xml`));
  assert.match(xml, new RegExp(`${base}/time-now/sitemap\\.xml`));
  assert.match(xml, new RegExp(`${base}/imsakiya/sitemap\\.xml`));
  assert.doesNotMatch(xml, new RegExp(`${base}/date/sitemap\\.xml`));
  assert.match(xml, new RegExp(`${base}/date/sitemaps/static`));
  assert.match(xml, new RegExp(`${base}/date/sitemaps/countries`));
  assert.match(xml, new RegExp(`${base}/date/sitemaps/calendars`));
  assert.match(xml, new RegExp(`${base}/date/gregorian/sitemap\\.xml`));
  assert.match(xml, new RegExp(`${base}/date/hijri/sitemap\\.xml`));
  assert.doesNotMatch(xml, new RegExp(`${base}/date/gregorian/sitemap/\\d{4}`));
  assert.doesNotMatch(xml, new RegExp(`${base}/date/hijri/sitemap/\\d{4}`));
  assert.doesNotMatch(xml, /<lastmod>/);
});

test('date sitemap index exposes compact rolling daily-date sitemaps', async () => {
  const base = getSiteUrl();
  const response = await dateSitemapIndexRoute();
  const xml = await response.text();

  assert.match(xml, new RegExp(`${base}/date/sitemaps/calendars`));
  assert.match(xml, new RegExp(`${base}/date/gregorian/sitemap\\.xml`));
  assert.match(xml, new RegExp(`${base}/date/hijri/sitemap\\.xml`));
  assert.doesNotMatch(xml, new RegExp(`${base}/date/gregorian/sitemap/\\d{4}`));
  assert.doesNotMatch(xml, new RegExp(`${base}/date/hijri/sitemap/\\d{4}`));
  assert.doesNotMatch(xml, /<lastmod>/);
  assert.equal([...xml.matchAll(/<sitemap>/g)].length, 5);
});

test('country date sitemap publishes every templated country page, not just priority markets', async () => {
  // `dateCountry` was deliberately moved from PRIORITY to ALL scope 2026-08-24 (see
  // country-indexing.ts's own comment on GEO_ROUTE_INDEXING_POLICIES.dateCountry): the page
  // renders the same genuinely useful generic content (local Gregorian + Hijri date, capital
  // timezone) for ANY valid country, so capping the sitemap to the curated priority set was an
  // unused ceiling, not a content-thinness guard — real coverage gap fixed, matching `timeNow`'s
  // already-ALL-scoped policy. This test used to assert the OLD curated-only behavior; updated
  // to assert the new one instead of the old ceiling regressing back in silently.
  const policy = GEO_ROUTE_INDEXING_POLICIES.dateCountry;
  const slugs = selectSeoCountrySlugs(
    [...SEO_PRIORITY_COUNTRY_SLUGS, 'afghanistan'],
    { scope: policy.countryScope },
  );

  assert.equal(policy.countryScope, 'all');
  assert.ok(slugs.length > 0);
  assert.equal(slugs.includes('saudi-arabia'), true);
  assert.equal(slugs.includes('united-states'), true);
  // ALL scope indexes any valid country slug, not just the curated priority set.
  assert.equal(slugs.includes('afghanistan'), true);
});

test('recent date sitemaps publish canonical Gregorian and Hijri day pages', async () => {
  const base = getSiteUrl();

  const gregorianXml = await (await gregorianDateSitemapRoute()).text();
  const hijriXml = await (await hijriDateSitemapRoute()).text();
  const expectedUrlCount = DATE_DAILY_SITEMAP_WINDOW_DAYS * 2 + 1;

  assert.match(gregorianXml, new RegExp(`${base}/date/\\d{4}/\\d{2}/\\d{2}`));
  assert.match(hijriXml, new RegExp(`${base}/date/hijri/\\d{4}/\\d{2}/\\d{2}`));
  assert.equal(
    [...gregorianXml.matchAll(/<url>/g)].length,
    expectedUrlCount,
    'Gregorian daily sitemap should use the rolling daily-date window only',
  );
  assert.equal(
    [...hijriXml.matchAll(/<url>/g)].length,
    expectedUrlCount,
    'Hijri daily sitemap should use the rolling daily-date window only',
  );
  assert.doesNotMatch(gregorianXml, /<lastmod>|<changefreq>|<priority>/);
  assert.doesNotMatch(hijriXml, /<lastmod>|<changefreq>|<priority>/);
});

test('calendar sitemap includes only current and near-term Gregorian and Hijri years', async () => {
  const base = getSiteUrl();
  const xml = await (await calendarDateSitemapRoute()).text();
  const now = new Date();
  const gregorianBounds = getGregorianCalendarSeoBoundsForYear(now.getUTCFullYear());
  const hijriBounds = getHijriCalendarSeoBoundsForYear(getCurrentHijriSeoYear(now));

  assert.match(
    xml,
    new RegExp(`${base}/date/calendar/${gregorianBounds.minYear}`),
  );
  assert.match(
    xml,
    new RegExp(`${base}/date/calendar/${gregorianBounds.maxYear}`),
  );
  assert.match(
    xml,
    new RegExp(`${base}/date/calendar/hijri/${hijriBounds.minYear}`),
  );
  assert.match(
    xml,
    new RegExp(`${base}/date/calendar/hijri/${hijriBounds.maxYear}`),
  );
  assert.doesNotMatch(
    xml,
    new RegExp(`${base}/date/calendar/${GREGORIAN_CALENDAR_INDEXABLE_RANGE.minYear}`),
  );
  assert.doesNotMatch(
    xml,
    new RegExp(`${base}/date/calendar/hijri/${HIJRI_CALENDAR_INDEXABLE_RANGE.minYear}`),
  );
  assert.equal(
    [...xml.matchAll(/<url>/g)].length,
    (DATE_CALENDAR_INDEXING_WINDOW_YEARS * 2 + 1) * 2,
  );
  assert.doesNotMatch(xml, /<lastmod>|<changefreq>|<priority>/);
});

test('Hijri year sitemap excludes invalid constrained dates', () => {
  const days = getHijriYearSitemapDays(1441);

  assert.equal(days.length, 355);
  assert.equal(
    days.some((day) => day.year === 1441 && day.month === 2 && day.day === 30),
    false,
  );
});

test('retired daily year sitemaps stay valid but expose only rolling-window URLs', async () => {
  const gregorianResponse = await gregorianYearSitemapRoute(
    new Request('https://miqatona.com/date/gregorian/sitemap/1924'),
    { params: Promise.resolve({ year: '1924' }) },
  );
  const hijriResponse = await hijriYearSitemapRoute(
    new Request('https://miqatona.com/date/hijri/sitemap/1441'),
    { params: Promise.resolve({ year: '1441' }) },
  );
  const xmlDocuments = [
    await gregorianResponse.text(),
    await hijriResponse.text(),
  ];

  for (const xml of xmlDocuments) {
    assert.doesNotMatch(xml, /<lastmod>/);
    assert.doesNotMatch(xml, /<changefreq>/);
    assert.doesNotMatch(xml, /<priority>/);
    assert.doesNotMatch(xml, /<url>/);
  }
});

test('daily date indexation helpers follow the rolling relevance window', () => {
  const now = new Date();
  const currentGregorianDate = {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
  };
  const currentIsoDate = [
    String(currentGregorianDate.year),
    String(currentGregorianDate.month).padStart(2, '0'),
    String(currentGregorianDate.day).padStart(2, '0'),
  ].join('-');
  const currentHijriDate = convertDate({
    date: currentIsoDate,
    toCalendar: 'hijri',
    method: 'umalqura',
  });

  assert.equal(isSeoIndexableGregorianDate(currentGregorianDate, now), true);
  assert.equal(isSeoIndexableGregorianDate({ year: 1924, month: 1, day: 1 }, now), false);
  assert.equal(
    isSeoIndexableHijriDate({
      year: currentHijriDate.year,
      month: currentHijriDate.month,
      day: currentHijriDate.day,
    }, now),
    true,
  );
  assert.equal(isSeoIndexableHijriDate({ year: 1343, month: 1, day: 1 }, now), false);
});

test('robots points crawlers to sitemap index', () => {
  const base = getSiteUrl();
  const data = robots();
  assert.equal(data.sitemap, `${base}/sitemap-index.xml`);
});

test('canonical metadata includes canonical and crawl directives', () => {
  const meta = buildCanonicalMetadata({
    title: 'عنوان تجريبي',
    description: 'وصف تجريبي',
    keywords: ['أ', 'ب'],
    url: 'https://example.com/holidays/demo',
  });

  assert.equal(meta.alternates?.canonical, 'https://example.com/holidays/demo');
  assert.equal(meta.robots?.index, true);
  assert.equal(meta.openGraph?.url, 'https://example.com/holidays/demo');
  assert.equal(meta.twitter?.card, 'summary_large_image');
});
