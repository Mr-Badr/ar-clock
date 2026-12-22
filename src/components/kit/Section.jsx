import { ArrowLeft } from '@phosphor-icons/react/ssr';

import styles from './Shell.module.css';
import { BidiText } from './BidiText';

/**
 * Section: one reader question per section.
 *   number  1-based, shown as a large numeral above the H2 (decorative)
 *   title   H2, a question or a promise written to the reader
 *   brief   "باختصار" line for long sections (one sentence)
 *   intro   optional paragraph
 *   next    { id, title } teaser link to the following section
 *   alt     alternate surface (tinted band) for rhythm
 *   compact app layout: tighter rhythm, short intro line (page.layout = 'app')
 */
export function Section({ id, number, title, brief, intro, next, alt = false, compact = false, children }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} className={`${styles.section} ${alt ? styles.sectionAlt : ''} ${compact ? styles.sectionCompact : ''}`} aria-labelledby={headingId}>
      {number ? (
        <span className={styles.sectionNum} aria-hidden="true">{String(number).padStart(2, '0')}</span>
      ) : null}
      {title ? (
        <h2 id={headingId} className={styles.sectionTitle}>{title}</h2>
      ) : null}
      {brief ? (
        <p className={styles.brief}>
          <span className={styles.briefTag}>باختصار</span>
          <BidiText text={brief} />
        </p>
      ) : null}
      {intro ? <p className={styles.sectionIntro}><BidiText text={intro} /></p> : null}
      <div className={styles.sectionBody}>{children}</div>
      {next?.id && next?.title ? (
        <a className={styles.nextTeaser} href={`#${next.id}`}>
          <span className={styles.nextLabel}>القسم التالي</span>
          <span className={styles.nextTitle}>{next.title}</span>
          <ArrowLeft size={18} aria-hidden="true" className={styles.nextArrow} />
        </a>
      ) : null}
    </section>
  );
}
