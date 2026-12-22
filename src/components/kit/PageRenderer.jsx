import { getSiteUrl } from '@/lib/site-config';

import { AnswerBox } from './AnswerBox';
import { KitFaq } from './KitFaq';
import { KitSections } from './KitBlock';
import { KitRelated } from './KitRelated';
import { KitSources } from './KitSources';
import { PageShell } from './PageShell';
import ShareBar from './ShareBar.client';
import styles from './Shell.module.css';

export function buildToc(page) {
  const items = (Array.isArray(page?.sections) ? page.sections : [])
    .filter((section) => section?.id && section?.title)
    .map((section) => [section.id, section.tocLabel || section.title]);
  if (Array.isArray(page?.faq) && page.faq.length) items.push(['faq', 'أسئلة شائعة']);
  return items;
}

/**
 * PageRenderer: draws a whole page from data (see CONTRACT.md "Page data shape").
 *   islands  { [name]: ReactElement | Component } for `{ type: 'island', name }` blocks
 *   schema   extra JSON-LD object(s) (same as page.extraSchema)
 * Order: hero (+ answer chips) → answer points → sections (ads after 2 and 4) → FAQ →
 * disclaimer → sources → share → related. Unknown block types throw.
 */
export function PageRenderer({ page, islands = {}, schema }) {
  if (!page || !page.path || !page.h1) throw new Error('[kit] PageRenderer needs page.path and page.h1');
  const url = `${getSiteUrl()}${page.path}`;
  const points = page.answer?.points;
  return (
    <PageShell
      page={page}
      toc={buildToc(page)}
      schema={schema}
      top={points?.length ? <AnswerBox title={page.answer.title} points={points} /> : null}
    >
      <KitSections page={page} sections={page.sections} islands={islands} />
      <KitFaq items={page.faq} title={page.faqTitle} />
      {page.disclaimer ? <p className={styles.disclaimer}>{page.disclaimer}</p> : null}
      <KitSources items={page.sources} />
      <div className={styles.endBlock}>
        <ShareBar url={url} title={page.h1} />
      </div>
      <KitRelated items={page.related} title={page.relatedTitle} />
    </PageShell>
  );
}
