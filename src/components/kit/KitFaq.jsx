import { CaretDown } from '@phosphor-icons/react/ssr';

import styles from './Shell.module.css';
import { BidiText } from './BidiText';

/**
 * KitFaq: FAQ as native <details> so every answer is in the server HTML (the site's Radix
 * SiteFaqAccordion unmounts closed answers). Same visual language: rows divided by a hairline,
 * no cards. Smooth open/close via CSS where supported. Schema is emitted once by buildPageSchema.
 * items: [{ question, answer }]
 */
export function KitFaq({ items, title = 'أسئلة يطرحها الناس كثيراً', id = 'faq' }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.question && item.answer);
  if (!list.length) return null;
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>{title}</h2>
      <ul className={styles.faqList}>
        {list.map((item, index) => (
          <li key={item.question}>
            <details className={styles.faqItem} name={`${id}-group`} open={index === 0}>
              <summary>
                <span>{item.question}</span>
                <CaretDown size={18} aria-hidden="true" className={styles.faqCaret} />
              </summary>
              <p className={styles.faqAnswer}><BidiText text={item.answer} /></p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
