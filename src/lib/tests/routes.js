// /tests route registry. Only live tests are indexable / discoverable; planned ones stay out
// of the sitemap and out of navigation until their page ships.
import { TESTS_CATALOG } from '@/data/tests/hub';

const LIVE_TESTS = TESTS_CATALOG.filter((t) => t.status === 'live');

/** Sitemap / seo:validate entries (same shape as STATIC_CALCULATOR_SEO_ROUTES). */
export const TESTS_SEO_ROUTES = Object.freeze([
  { path: '/tests', priority: 0.8, changeFrequency: 'weekly', websitePart: true },
  ...LIVE_TESTS.map((t) => ({ path: t.path, priority: 0.85, changeFrequency: 'monthly', websitePart: true })),
]);

/** Search / related-card entries for live tests. */
export const TESTS_DISCOVERY_ITEMS = Object.freeze(
  LIVE_TESTS.map((t) => ({ href: t.path, title: t.title, description: t.description, section: 'tests' })),
);

/** Planned tests (for the hub's "قريباً" list; never rendered as links). */
export const TESTS_PLANNED = Object.freeze(
  TESTS_CATALOG.filter((t) => t.status === 'planned').map(({ slug, title, description }) => ({ slug, title, description })),
);
