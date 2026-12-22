import { getSiteUrl } from '@/lib/site-config';
import { ALL_CALCULATOR_SEO_ROUTES } from '@/lib/seo/calculator-route-manifest';
import { ABROAD_SEO_ROUTES } from '@/lib/abroad/routes';
import { LEARN_SEO_ROUTES } from '@/lib/learn/routes';
import { TESTS_SEO_ROUTES } from '@/lib/tests/routes';
import { CARDS_SEO_ROUTES } from '@/lib/cards/routes';

function normalizePath(path) {
  const value = String(path || '').trim();
  if (!value || value === '/') return '/';
  return value.replace(/\/+$/, '');
}

function dedupeRoutes(routes) {
  const seen = new Set();
  return routes.filter((route) => {
    const path = normalizePath(route?.path);
    if (!path || seen.has(path)) return false;
    seen.add(path);
    return true;
  });
}

export const ROOT_SITEMAP_ROUTES = Object.freeze(dedupeRoutes([
  { path: '/', priority: 1.0, changeFrequency: 'daily', websitePart: true },
  { path: '/countdown', priority: 0.9, changeFrequency: 'weekly', websitePart: true },
  { path: '/time-now', priority: 0.93, changeFrequency: 'daily', websitePart: true },
  { path: '/imsakiya', priority: 0.9, changeFrequency: 'monthly', websitePart: true },
  { path: '/holidays', priority: 0.92, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/saudi-arabia', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/kuwait', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/uae', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/qatar', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/bahrain', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/oman', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/germany', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/sweden', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/morocco', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/france', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/turkey', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/usa', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/canada', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/algeria', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/tunisia', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/jordan', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/egypt', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/iraq', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/libya', priority: 0.85, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/syria', priority: 0.85, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/yemen', priority: 0.85, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/palestine', priority: 0.85, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/lebanon', priority: 0.88, changeFrequency: 'daily', websitePart: true },
  // uk/netherlands/spain found missing from this list 2026-08-09 — real pages
  // (COUNTRY_HUBS in country-hub-data.js has 26 entries, generateStaticParams prerenders all of
  // them, but only 23 were ever registered here) — added while wiring the new /holidays
  // country-selector section, which links to all 26.
  { path: '/holidays/country/uk', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/netherlands', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/spain', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  // australia/belgium/italy found missing 2026-08-23 — same class of bug as the uk/netherlands/spain
  // note above: COUNTRY_HUBS in country-hub-data.js grew to 29 entries (added 2026-08-12) but this
  // hand-curated list was never updated. This list has now drifted twice from the same root cause —
  // `/holidays/sitemap.js` was changed the same day to derive its own country-hub entries directly
  // from COUNTRY_HUB_SLUGS instead of a hand-kept list, so a future addition here is only a priority-
  // tuning miss, not a total sitemap miss.
  { path: '/holidays/country/australia', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/belgium', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/italy', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/holidays/country/austria', priority: 0.86, changeFrequency: 'daily', websitePart: true },
  { path: '/time-difference', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/time-difference/converter', priority: 0.87, changeFrequency: 'weekly', websitePart: true },
  { path: '/date', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/date/today', priority: 0.9, changeFrequency: 'daily', websitePart: true },
  { path: '/date/converter', priority: 0.88, changeFrequency: 'weekly', websitePart: true },
  { path: '/date/gregorian-to-hijri', priority: 0.86, changeFrequency: 'weekly', websitePart: true },
  { path: '/date/hijri-to-gregorian', priority: 0.86, changeFrequency: 'weekly', websitePart: true },
  { path: '/date/hijri-months', priority: 0.87, changeFrequency: 'daily', websitePart: true },
  { path: '/date/calendar', priority: 0.86, changeFrequency: 'weekly', websitePart: true },
  { path: '/date/calendar/hijri', priority: 0.86, changeFrequency: 'weekly', websitePart: true },
  { path: '/date/country', priority: 0.84, changeFrequency: 'weekly', websitePart: true },
  // /tools routes are deliberately promoted into the root sitemap too (test:
  // tests/seo-sitemap.test.ts "root sitemap promotes all calculator tools as first-class routes")
  // — an earlier, intentional fix for the same "Google reads this site as mostly time/date"
  // problem: putting tools directly in the primary /sitemap.xml signals they're first-class, not
  // buried behind an extra indirection hop. 2026-08-18 added a SEPARATE, ALSO-dedicated
  // /tools/sitemap.js (src/app/tools/sitemap.js) so /tools also gets its own trackable per-family
  // sitemap like holidays/time-now/date/imsakiya — this is deliberate duplication across two
  // sitemap files (harmless; Google doesn't penalize overlapping sitemap entries), not a bug.
  ...ALL_CALCULATOR_SEO_ROUTES.map((route) => ({
    ...route,
    websitePart: route.websitePart ?? true,
  })),
  // Kit sections (2026-12-21): every live page of /abroad, /learn, /tests, /cards.
  ...[...ABROAD_SEO_ROUTES, ...LEARN_SEO_ROUTES, ...TESTS_SEO_ROUTES, ...CARDS_SEO_ROUTES].map((route) => ({
    ...route,
    websitePart: route.websitePart ?? true,
  })),
  { path: '/about', priority: 0.44, changeFrequency: 'monthly', websitePart: true },
  { path: '/editorial-policy', priority: 0.44, changeFrequency: 'monthly', websitePart: true },
  { path: '/author/badr', priority: 0.42, changeFrequency: 'monthly', websitePart: true },
  { path: '/contact', priority: 0.38, changeFrequency: 'monthly', websitePart: true },
  { path: '/privacy', priority: 0.28, changeFrequency: 'monthly', websitePart: false },
  { path: '/terms', priority: 0.28, changeFrequency: 'monthly', websitePart: false },
  { path: '/disclaimer', priority: 0.28, changeFrequency: 'monthly', websitePart: false },
]).map((route) => ({
  ...route,
  path: normalizePath(route.path),
})));

export const ROOT_SITEMAP_PATHS = Object.freeze(ROOT_SITEMAP_ROUTES.map((route) => route.path));

export const WEBSITE_ARCHITECTURE_PATHS = Object.freeze(
  ROOT_SITEMAP_ROUTES
    .filter((route) => route.websitePart)
    .map((route) => route.path),
);

export const SITEMAP_INDEX_PATHS = Object.freeze([
  '/sitemap.xml',
  '/tools/sitemap.xml',
  '/holidays/sitemap.xml',
  '/time-difference/sitemap.xml',
  '/time-now/sitemap.xml',
  '/imsakiya/sitemap.xml',
  '/date/sitemaps/static',
  '/date/sitemaps/countries',
  '/date/sitemaps/calendars',
  '/date/gregorian/sitemap.xml',
  '/date/hijri/sitemap.xml',
]);

const FEATURE_ROUTE_FAMILIES = Object.freeze([
  {
    id: 'site',
    label: 'Site architecture',
    exactPaths: ROOT_SITEMAP_PATHS,
    prefixPaths: [],
    crawlScope: 'architecture',
  },
  {
    id: 'holidays',
    label: 'Holidays and countdowns',
    exactPaths: ['/holidays'],
    prefixPaths: ['/holidays/'],
    crawlScope: 'canonical-and-aliases',
  },
  {
    id: 'time-now',
    label: 'Current time',
    exactPaths: ['/time-now'],
    prefixPaths: ['/time-now/'],
    crawlScope: 'priority-countries-and-cities',
  },
  {
    id: 'imsakiya',
    label: 'Ramadan imsakiya',
    exactPaths: ['/imsakiya'],
    prefixPaths: ['/imsakiya/'],
    crawlScope: 'priority-countries-and-cities',
  },
  {
    id: 'time-difference',
    label: 'Time difference',
    exactPaths: ['/time-difference'],
    prefixPaths: ['/time-difference/'],
    crawlScope: 'popular-pairs',
  },
  {
    id: 'date',
    label: 'Date tools',
    exactPaths: ['/date'],
    prefixPaths: ['/date/'],
    crawlScope: 'mixed-static-country-calendar',
  },
  {
    id: 'tools',
    label: 'Tools',
    exactPaths: ['/tools'],
    prefixPaths: ['/tools/'],
    crawlScope: 'full',
  },
  {
    id: 'abroad',
    label: 'Arabs abroad guides',
    exactPaths: ['/abroad'],
    prefixPaths: ['/abroad/'],
    crawlScope: 'full',
  },
  {
    id: 'learn',
    label: 'Language basics',
    exactPaths: ['/learn'],
    prefixPaths: ['/learn/'],
    crawlScope: 'full',
  },
  {
    id: 'tests',
    label: 'Personality tests',
    exactPaths: ['/tests'],
    prefixPaths: ['/tests/'],
    crawlScope: 'full',
  },
  {
    id: 'cards',
    label: 'Greeting cards',
    exactPaths: ['/cards'],
    prefixPaths: ['/cards/'],
    crawlScope: 'full',
  },
  {
    id: 'author',
    label: 'Author profiles',
    exactPaths: ['/author'],
    prefixPaths: ['/author/'],
    crawlScope: 'architecture',
  },
]);

export const SEO_ROUTE_FAMILIES = FEATURE_ROUTE_FAMILIES;

export function buildRootSitemapEntries({ base = getSiteUrl() } = {}) {
  return ROOT_SITEMAP_ROUTES.map((route) => ({
    url: `${base}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

export function getSitemapIndexUrls(base = getSiteUrl()) {
  return SITEMAP_INDEX_PATHS.map((path) => `${base}${path}`);
}

export function findSeoRouteFamily(path) {
  const normalizedPath = normalizePath(path);

  for (const family of SEO_ROUTE_FAMILIES) {
    if (family.exactPaths.includes(normalizedPath)) return family;
    if (family.prefixPaths.some((prefix) => normalizedPath.startsWith(prefix))) return family;
  }

  return null;
}

export function isPathCoveredBySeoArchitecture(path) {
  return Boolean(findSeoRouteFamily(path));
}
