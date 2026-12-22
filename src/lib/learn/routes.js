/**
 * /learn registry: which pages exist, how to find them, and what goes into the sitemap and
 * discovery surfaces. Pages are data files in src/data/learn (drawn by the kit's PageRenderer).
 */
import { page as englishAlphabet } from '@/data/learn/english-alphabet';
import { page as frenchAlphabet } from '@/data/learn/french-alphabet';
import { page as frenchDaysOfTheWeek } from '@/data/learn/french-days-of-the-week';
import { page as frenchMonths } from '@/data/learn/french-months';
import { page as germanDaysOfTheWeek } from '@/data/learn/german-days-of-the-week';
import { page as germanNumbers } from '@/data/learn/german-numbers';

export const LEARN_LANGUAGES = Object.freeze({
  german: { slug: 'german', name: 'الألمانية', lang: 'de' },
  french: { slug: 'french', name: 'الفرنسية', lang: 'fr' },
  english: { slug: 'english', name: 'الإنجليزية', lang: 'en' },
});

/** Every published /learn page, in hub order. */
export const LEARN_PAGES = Object.freeze([
  germanDaysOfTheWeek,
  germanNumbers,
  frenchAlphabet,
  frenchDaysOfTheWeek,
  frenchMonths,
  englishAlphabet,
]);

const PAGE_BY_KEY = new Map(LEARN_PAGES.map((page) => [`${page.language}/${page.topic}`, page]));

/**
 * @param {string} language e.g. 'german'
 * @param {string} topic e.g. 'days-of-the-week'
 * @returns {object | null} the page data, or null (caller should notFound())
 */
export function getLearnPage(language, topic) {
  if (typeof language !== 'string' || typeof topic !== 'string') return null;
  return PAGE_BY_KEY.get(`${language}/${topic}`) ?? null;
}

/** For generateStaticParams of /learn/[language]/[topic]. */
export function listLearnParams() {
  return LEARN_PAGES.map((page) => ({ language: page.language, topic: page.topic }));
}

export const LEARN_SEO_ROUTES = Object.freeze([
  { path: '/learn', priority: 0.8, changeFrequency: 'weekly', websitePart: true },
  ...LEARN_PAGES.map((page) => ({
    path: page.path,
    priority: 0.78,
    changeFrequency: 'monthly',
    websitePart: true,
  })),
]);

/** Cards for search, homepage strips and related-links surfaces. */
export const LEARN_DISCOVERY_ITEMS = Object.freeze(
  LEARN_PAGES.map((page) => ({
    href: page.path,
    title: page.h1,
    description: page.lead,
    group: LEARN_LANGUAGES[page.language]?.name ?? '',
    section: 'learn',
  })),
);
