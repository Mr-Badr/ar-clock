import styles from './Blocks.module.css';
import { BidiText } from './BidiText';

/**
 * FactGrid: scannable facts. 1 col mobile, 2 cols ≥ sm, 3 cols on wide screens when there are
 * 3, 6 or 9 facts. Each fact may carry its own source link.
 * items: [{ label, value, note?, source?: { label, url } }]
 */
export function FactGrid({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.label && item.value);
  if (!list.length) return null;
  const threeUp = list.length % 3 === 0 && list.length % 2 !== 0;
  return (
    <ul className={`${styles.facts} ${threeUp ? styles.facts3 : ''}`}>
      {list.map((item) => (
        <li key={item.label} className={styles.fact}>
          <p className={styles.factLabel}>{item.label}</p>
          <p className={styles.factValue}><bdi>{item.value}</bdi></p>
          {item.note ? <p className={styles.factNote}><BidiText text={item.note} /></p> : null}
          {item.source?.url ? (
            <a className={styles.sourceLink} href={item.source.url} target="_blank" rel="noopener noreferrer">
              المصدر: {item.source.label || new URL(item.source.url).hostname}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
