// /abroad section registry: pages, hubs, sitemap routes and discovery items.
// Pure data helpers (no React) so sitemaps, search and tests can import them.

import { hub } from '../../data/abroad/hub.js';
import { country as germany } from '../../data/abroad/countries/germany.js';
import { country as italy } from '../../data/abroad/countries/italy.js';
import { page as germanyDrivingTheoryExam } from '../../data/abroad/germany-driving-theory-exam.js';
import { page as italyWorkContracts } from '../../data/abroad/italy-work-contracts.js';

/** Live topic pages, keyed by "<country>/<topic>". */
const PAGES = Object.freeze({
  'italy/work-contracts': italyWorkContracts,
  'germany/driving-theory-exam': germanyDrivingTheoryExam,
});

const COUNTRIES = Object.freeze({ italy, germany });

export const ABROAD_HUB = hub;
export const ABROAD_PAGES = Object.freeze(Object.values(PAGES));
export const ABROAD_COUNTRIES = Object.freeze(Object.values(COUNTRIES));

/** getAbroadPage('italy', 'work-contracts') → page data, or null for anything not live. */
export function getAbroadPage(country, topic) {
  if (typeof country !== 'string' || typeof topic !== 'string') return null;
  return PAGES[`${country}/${topic}`] || null;
}

/** getAbroadCountry('italy') → country hub data, or null. */
export function getAbroadCountry(slug) {
  if (typeof slug !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(COUNTRIES, slug) ? COUNTRIES[slug] : null;
}

/** Params for generateStaticParams of /abroad/[country]/[topic]. */
export function listAbroadParams() {
  return Object.keys(PAGES).map((key) => {
    const [country, topic] = key.split('/');
    return { country, topic };
  });
}

/** Params for generateStaticParams of /abroad/[country]. */
export function listAbroadCountryParams() {
  return Object.keys(COUNTRIES).map((country) => ({ country }));
}

function isLive(item) {
  return item && item.status === 'live' && typeof item.href === 'string' && item.href.startsWith('/abroad/');
}

/**
 * getLiveHub(hubData) → a copy safe for <HubPage>: planned topics removed, empty groups removed.
 * Planned topics are roadmap data only; they must never render as links.
 */
export function getLiveHub(hubData) {
  const groups = (Array.isArray(hubData?.groups) ? hubData.groups : [])
    .map((group) => ({ ...group, items: (group.items || []).filter(isLive) }))
    .filter((group) => group.items.length > 0);
  return { ...hubData, groups };
}

/** Every planned topic across the section hub (for roadmap tooling, never for rendering). */
export function listPlannedAbroadTopics() {
  return (hub.groups || []).flatMap((group) =>
    (group.items || []).filter((item) => item.status === 'planned').map((item) => ({ country: group.country, ...item })),
  );
}

export const ABROAD_SEO_ROUTES = Object.freeze([
  { path: hub.path, priority: 0.8, changeFrequency: 'weekly' },
  ...ABROAD_COUNTRIES.map((c) => ({ path: c.path, priority: 0.75, changeFrequency: 'weekly' })),
  ...ABROAD_PAGES.map((p) => ({ path: p.path, priority: 0.8, changeFrequency: 'monthly' })),
]);

const DISCOVERY_QUERIES = Object.freeze({
  '/abroad/italy/work-contracts': [
    'عقود عمل إيطاليا',
    'عقد عمل إيطاليا',
    'موعد عقود عمل إيطاليا',
    'كليك داي إيطاليا',
    'Decreto Flussi',
    'عقود العمل الموسمية في إيطاليا',
  ],
  '/abroad/germany/driving-theory-exam': [
    'اسئلة السواقة النظري في المانيا',
    'امتحان السواقة النظري في ألمانيا بالعربي',
    'امتحان رخصة القيادة ألمانيا',
    'Führerschein Theorieprüfung Arabisch',
    'استبدال رخصة القيادة في ألمانيا',
  ],
});

export const ABROAD_DISCOVERY_ITEMS = Object.freeze(
  ABROAD_PAGES.map((p) => ({
    href: p.path,
    title: p.h1,
    description: p.description,
    queries: DISCOVERY_QUERIES[p.path] || [],
  })),
);
