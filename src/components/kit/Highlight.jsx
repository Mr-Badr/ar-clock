import { resolveIcon } from './kit-icons';
import styles from './Visual.module.css';
import { BidiText } from './BidiText';

const TONES = [styles.highlightBlue, styles.highlightGreen, styles.highlightAmber];

/**
 * Highlight: one big number or date with a one-line meaning ("12 يناير" / "أول يوم تقديم").
 * items: [{ value, label, note?, source?: { label, url }, icon? }]  (1 item = full-width hero
 * number; 2–3 items sit side by side ≥ sm, 4 items make a 2×2 grid; all stack on a phone).
 */
export function Highlight({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.value && item.label).slice(0, 4);
  if (!list.length) return null;
  return (
    <ul className={`${styles.highlights} ${list.length > 1 ? styles.highlightsMulti : ''} ${list.length === 4 ? styles.highlightsFour : ''}`}>
      {list.map((item, index) => {
        const Icon = resolveIcon(item.icon || 'date');
        return (
          <li key={`${item.value}-${item.label}`} className={`${styles.highlight} ${TONES[index % TONES.length]}`}>
            <span className={`${styles.chip} ${styles.highlightIcon}`} aria-hidden="true">
              <Icon size={24} weight="duotone" />
            </span>
            <p className={styles.highlightText}>
              <strong className={styles.highlightValue}><bdi>{item.value}</bdi></strong>
              <span className={styles.highlightLabel}>{item.label}</span>
            </p>
            {item.note || item.source?.url ? (
              <p className={styles.highlightNote}>
                <BidiText text={item.note} />
                {item.source?.url ? (
                  <>
                    {item.note ? ' ' : ''}
                    <a className={`${styles.inlineSource} ${styles.noteSource}`} href={item.source.url} target="_blank" rel="noopener noreferrer">
                      المصدر: {item.source.label || 'الجهة الرسمية'}
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
