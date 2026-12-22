// Pure schema builders for kit pages. No React, no CSS: safe to import from tests and
// generateMetadata. Rendered once per page by PageShell through <JsonLd>.
import { buildBreadcrumbList } from '@/lib/seo/breadcrumb-schema';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { SITE_BRAND, getSiteUrl } from '@/lib/site-config';

/** Crumbs for a page: page.crumbs + the page itself as the last crumb. */
export function getPageCrumbs(page) {
  const crumbs = Array.isArray(page?.crumbs) ? page.crumbs : [];
  const selfName = page?.h1 || page?.title;
  const last = crumbs[crumbs.length - 1];
  if (!selfName || (last && last.path === page.path)) return crumbs;
  return [...crumbs, { name: selfName, path: page.path }];
}

function plainText(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

/**
 * buildPageSchema(page) → [Article | WebPage, BreadcrumbList, FAQPage?]
 * - Article for content pages (default); pass page.schemaType = 'WebPage' for hubs/tools.
 * - FAQPage only when page.faq has entries with string answers (rendered once per page).
 * - page.extraSchema (array or object) and options.extra are appended as-is (e.g. a
 *   WebApplication for a quiz/tool page). Unknown page fields are ignored.
 * - page.webApplication { name, category } adds a WebApplication node (free, any OS, ar).
 */
export function buildPageSchema(page, { siteUrl = getSiteUrl(), extra } = {}) {
  if (!page || !page.path) throw new Error('buildPageSchema: page.path is required');
  const url = `${siteUrl}${page.path}`;
  const type = page.schemaType === 'WebPage' ? 'WebPage' : 'Article';

  const main = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#${type.toLowerCase()}`,
    url,
    inLanguage: 'ar',
    ...(type === 'Article' ? { headline: page.h1 || page.title } : { name: page.h1 || page.title }),
    description: page.description,
    ...(page.updated ? { dateModified: page.updated } : {}),
    ...(page.published || page.updated ? { datePublished: page.published || page.updated } : {}),
    mainEntityOfPage: url,
    isPartOf: { '@type': 'WebSite', name: SITE_BRAND, url: siteUrl },
    publisher: { '@type': 'Organization', name: SITE_BRAND, url: siteUrl },
    ...(type === 'Article' ? { author: { '@type': 'Organization', name: SITE_BRAND, url: siteUrl } } : {}),
  };

  const schemas = [main, buildBreadcrumbList(getPageCrumbs(page), { siteUrl })];

  const faq = (Array.isArray(page.faq) ? page.faq : [])
    .filter((item) => plainText(item?.question) && plainText(item?.answer));
  if (faq.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: plainText(item.question),
        acceptedAnswer: { '@type': 'Answer', text: plainText(item.answer) },
      })),
    });
  }

  const app = page.webApplication;
  if (app && typeof app === 'object' && app.name) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      '@id': `${url}#app`,
      name: app.name,
      url,
      applicationCategory: app.category || 'UtilitiesApplication',
      operatingSystem: 'Any',
      inLanguage: 'ar',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    });
  }

  const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
  for (const item of [...toList(page.extraSchema), ...toList(extra)]) {
    if (item && typeof item === 'object') schemas.push(item);
  }

  return schemas;
}

/** buildKitMetadata(page) → Next metadata via buildCanonicalMetadata (canonical = site + path). */
export function buildKitMetadata(page, { siteUrl = getSiteUrl() } = {}) {
  if (!page || !page.path) throw new Error('buildKitMetadata: page.path is required');
  return buildCanonicalMetadata({
    title: page.title,
    description: page.description,
    keywords: page.keywords || [],
    url: `${siteUrl}${page.path}`,
    ...(page.image ? { image: page.image, imageAlt: page.imageAlt || page.title } : {}),
  });
}
