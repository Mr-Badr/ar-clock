import Link from 'next/link';
import { ArrowLeft } from '@phosphor-icons/react/ssr';

import { resolveIcon } from './kit-icons';
import styles from './Visual.module.css';
import { BidiText } from './BidiText';

/**
 * IconCards: "who / what / where" grid. 1 col phone, 2 cols ≥ 560px. Chip colour rotates.
 * items: [{ icon?, title, text?, href?, more? }]  (href makes the whole card a link)
 */
export function IconCards({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.title);
  if (!list.length) return null;
  return (
    <ul className={styles.cards}>
      {list.map((item) => {
        const Icon = resolveIcon(item.icon);
        const inner = (
          <>
            <span className={styles.chip} aria-hidden="true">
              <Icon size={20} weight="duotone" />
            </span>
            <h3 className={styles.cardTitle}>{item.title}</h3>
            {item.text ? <p className={styles.cardText}><BidiText text={item.text} /></p> : null}
            {item.href ? (
              <span className={styles.cardMore}>
                {item.more || 'اقرأ التفاصيل'}
                <ArrowLeft size={14} aria-hidden="true" />
              </span>
            ) : null}
          </>
        );
        return (
          <li key={item.title}>
            {item.href ? (
              item.href.startsWith('http') ? (
                <a className={styles.card} href={item.href} target="_blank" rel="noopener noreferrer">{inner}</a>
              ) : (
                <Link className={styles.card} href={item.href}>{inner}</Link>
              )
            ) : (
              <div className={styles.card}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
