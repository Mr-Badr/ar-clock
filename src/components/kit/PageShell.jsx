import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdMultiplex from '@/components/ads/AdMultiplex';
import AdTopBanner from '@/components/ads/AdTopBanner';
import { JsonLd } from '@/components/seo/JsonLd';

import { getAdSlotIds, isCompactHero } from './block-registry';
import { Breadcrumbs } from './Breadcrumbs';
import KitToc from './KitToc.client';
import { PageHero } from './PageHero';
import ReadingProgress from './ReadingProgress.client';
import { buildPageSchema, getPageCrumbs } from './schema';
import styles from './Shell.module.css';

/**
 * PageShell: the frame every kit page shares.
 *   <JsonLd> (Article|WebPage + BreadcrumbList + FAQPage + extra, once) · reading progress ·
 *   <main>: AdTopBanner (first child) → breadcrumbs → hero (H1, promise, badges, answer chips,
 *   motif) → [top] → sticky chip TOC (< lg) → article column (+ sticky TOC rail ≥ lg) →
 *   AdMultiplex at the end.
 *
 * Props:
 *   page      page data (path, section, crumbs, kicker, h1, lead, updated, readingMinutes,
 *             answer.chips, motif, faq, extraSchema…); unknown fields are ignored
 *   toc       [[id, label], …]; fewer than 2 entries = no TOC, single column
 *   top       node under the hero, above the TOC (the answer box)
 *   schema    extra JSON-LD object(s) appended to the page graph
 *   progress  reading progress bar (default true)
 *   children  the article column
 */
export function PageShell({ page, toc = [], top = null, schema, progress = true, children }) {
  const slots = getAdSlotIds(page);
  const hasToc = Array.isArray(toc) && toc.length >= 2;
  return (
    <>
      <JsonLd data={buildPageSchema(page, { extra: schema })} />
      {progress ? <ReadingProgress /> : null}
      <AdLayoutWrapper>
        <main className={styles.main}>
          <AdTopBanner slotId={slots.top} />
          <div className={styles.container}>
            <Breadcrumbs crumbs={getPageCrumbs(page)} />
            <PageHero
              kicker={page.kicker}
              h1={page.h1}
              lead={page.lead}
              updated={page.updated}
              verified={page.verified}
              readingMinutes={page.readingMinutes}
              chips={page.answer?.chips}
              stats={page.stats}
              compact={isCompactHero(page)}
              section={page.section}
              motif={page.motif}
            />
            <div className={`${styles.grid} ${hasToc ? styles.gridWithToc : ''}`}>
              <div className={styles.article}>
                {top}
                {hasToc ? <KitToc items={toc} variant="chips" /> : null}
                {children}
              </div>
              {hasToc ? (
                <aside className={styles.rail}>
                  <KitToc items={toc} variant="rail" />
                </aside>
              ) : null}
            </div>
          </div>
          <AdMultiplex slotId={slots.multiplex} />
        </main>
      </AdLayoutWrapper>
    </>
  );
}
