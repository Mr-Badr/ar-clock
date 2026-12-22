import Link from 'next/link';
import { ArrowUpLeft } from '@phosphor-icons/react/ssr';

import { formatUpdated } from './PageHero';
import styles from './Shell.module.css';

function SourceMeta({ description, published, checked }) {
  const publishedLabel = formatUpdated(published);
  const checkedLabel = formatUpdated(checked);
  if (!description && !publishedLabel && !checkedLabel) return null;
  return (
    <>
      {description}
      {publishedLabel || checkedLabel ? (
        <span className={styles.sourceDates}>
          {publishedLabel ? (
            <span>
              تاريخ المصدر: <bdi><time dateTime={String(published).slice(0, 10)}>{publishedLabel}</time></bdi>
            </span>
          ) : null}
          {checkedLabel ? (
            <span>
              تحققنا منه: <bdi><time dateTime={String(checked).slice(0, 10)}>{checkedLabel}</time></bdi>
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  );
}

/**
 * KitSources: numbered sources with the source's own date and our last check. Renders nothing for
 * an empty list. Own markup (not the site SourcesPanel): that panel's lead talks about
 * "estimated results" of calculators, which is wrong on an article page.
 * items: [{ label, url, description?, published?: ISO (the source's own date), checked?: ISO (last verified) }]
 */
export function KitSources({ items, title = 'المصادر', id = 'sources' }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.label && item.url);
  if (!list.length) return null;
  return (
    <section id={id} className={styles.endBlock} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.endTitle}>{title}</h2>
      <p className={styles.sourcesLead}>
        الأرقام والمواعيد في هذه الصفحة مأخوذة من المصادر التالية. قبل أي قرار مهم، راجع الجهة الرسمية بنفسك.
      </p>
      <ol className={styles.sourceList}>
        {list.map((item, index) => (
          <li key={item.url + index}>
            <a className={styles.sourceLink} href={item.url} target="_blank" rel="noopener noreferrer nofollow">
              <span className={styles.sourceNum} aria-hidden="true">{index + 1}</span>
              <span className={styles.sourceCopy}>
                <span className={styles.sourceLabel}>{item.label}</span>
                <span className={styles.sourceDesc}>
                  <SourceMeta description={item.description} published={item.published} checked={item.checked} />
                </span>
              </span>
              <ArrowUpLeft className={styles.sourceArrow} size={16} aria-hidden="true" />
              <span className="sr-only"> (يفتح في نافذة جديدة)</span>
            </a>
          </li>
        ))}
      </ol>
      <p className={styles.sourcesNote}>
        وجدت خطأً أو معلومة تحتاج تحديثاً؟ <Link href="/contact">أرسل لنا تصحيحاً</Link>
      </p>
    </section>
  );
}
