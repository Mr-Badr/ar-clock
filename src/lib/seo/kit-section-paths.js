// Every live path of the kit sections (/abroad, /learn, /tests, /cards), for the proxy's route
// gate. Their dynamic segments cannot use dynamicParams=false (cacheComponents), and a notFound()
// thrown after streaming starts answers 200, so unknown slugs are rejected before rendering.
import { ABROAD_SEO_ROUTES } from '@/lib/abroad/routes';
import { CARDS_SEO_ROUTES } from '@/lib/cards/routes';
import { LEARN_SEO_ROUTES } from '@/lib/learn/routes';
import { TESTS_SEO_ROUTES } from '@/lib/tests/routes';

export const KIT_SECTION_ROOTS = Object.freeze(['abroad', 'learn', 'tests', 'cards']);

export const KIT_SECTION_PATHS = new Set(
  [...ABROAD_SEO_ROUTES, ...LEARN_SEO_ROUTES, ...TESTS_SEO_ROUTES, ...CARDS_SEO_ROUTES].map((route) => route.path),
);

/** true when `segments` (path split, no empty parts) is a kit-section path that does not exist. */
export function isUnknownKitSectionPath(segments) {
  if (!Array.isArray(segments) || !KIT_SECTION_ROOTS.includes(segments[0])) return false;
  return !KIT_SECTION_PATHS.has(`/${segments.join('/')}`);
}
