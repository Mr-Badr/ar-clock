import { getSiteUrl } from '@/lib/site-config';

const HOME_NAME = 'الرئيسية';

function toAbsoluteUrl(siteUrl, path) {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? `${siteUrl}/` : `${siteUrl}${normalized}`;
}

/**
 * buildBreadcrumbList — schema.org BreadcrumbList for any page.
 *
 * crumbs: Array<{ name: string, path?: string }> WITHOUT the home crumb (it is always added
 * first as 'الرئيسية'). The last crumb is normally the current page; give it a `path` so Google
 * gets an `item` URL for it too. Crumbs with no name are dropped. All URLs are absolute and built
 * from getSiteUrl() (canonical host guard), never hardcoded.
 *
 * @param {Array<{ name: string, path?: string }>} crumbs
 * @param {{ siteUrl?: string }} [options]
 */
export function buildBreadcrumbList(crumbs = [], { siteUrl = getSiteUrl() } = {}) {
  const safeCrumbs = (Array.isArray(crumbs) ? crumbs : [])
    .filter((crumb) => crumb && typeof crumb.name === 'string' && crumb.name.trim())
    // A caller may pass home explicitly; never emit it twice.
    .filter((crumb) => !(crumb.path === '/' || crumb.name.trim() === HOME_NAME));

  const all = [{ name: HOME_NAME, path: '/' }, ...safeCrumbs];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((crumb, index) => {
      const item = toAbsoluteUrl(siteUrl, crumb.path);
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name.trim(),
        ...(item ? { item } : {}),
      };
    }),
  };
}
