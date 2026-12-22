// /cards route registry: sitemap entries, discovery items (nav/search/hub links), page lookup.
import { CARD_PAGES, cardsHubPage } from '../../data/cards/occasions.js';

export const CARDS_SEO_ROUTES = Object.freeze([
  { path: '/cards', priority: 0.85, changeFrequency: 'weekly', websitePart: true },
  ...Object.values(CARD_PAGES).map((page) => ({
    path: page.path,
    priority: page.path.startsWith('/cards/eid-') ? 0.88 : 0.8,
    changeFrequency: 'weekly',
    websitePart: true,
  })),
]);

export const CARDS_DISCOVERY_ITEMS = Object.freeze([
  { href: cardsHubPage.path, title: cardsHubPage.h1, description: cardsHubPage.lead, section: 'cards' },
  ...Object.values(CARD_PAGES).map((page) => ({
    href: page.path,
    title: page.h1,
    description: page.description,
    section: 'cards',
  })),
]);

/** Page object for /cards/[slug], or null (→ notFound()). */
export function getCardPage(slug) {
  return Object.prototype.hasOwnProperty.call(CARD_PAGES, slug) ? CARD_PAGES[slug] : null;
}

/** generateStaticParams for /cards/[slug]. */
export function listCardParams() {
  return Object.keys(CARD_PAGES).map((slug) => ({ slug }));
}
