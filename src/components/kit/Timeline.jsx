import { CaretDown } from '@phosphor-icons/react/ssr';

import { resolveIcon } from './kit-icons';
import styles from './Visual.module.css';
import { BidiText } from './BidiText';
import { splitFirstSentence } from './text-density';

const TONES = [styles.toneBlue, styles.toneGreen, styles.toneAmber, styles.toneRed];

/**
 * Timeline: a vertical journey with icon nodes and short labels.
 * items: [{ icon, title, body, when?, details? }]   icon = a KIT_ICON_NAMES name
 * `body` shows under the title; optional `details` (ReactNode, built by KitBlock from a string,
 * string[] or nested blocks) folds into a native <details>: in the server HTML, one tap away.
 * compact (app layout): only the first sentence of `body` shows; the rest joins the fold («اعرف أكثر»).
 */
export function Timeline({ items, detailsLabel, compact = false }) {
  const label = detailsLabel || (compact ? 'اعرف أكثر' : 'التفاصيل');
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.title);
  if (!list.length) return null;
  return (
    <ol className={styles.timeline}>
      {list.map((item, index) => {
        const Icon = item.icon ? resolveIcon(item.icon, null) : null;
        const [summary, rest] = compact ? splitFirstSentence(item.body) : [item.body, ''];
        const hasFold = Boolean(rest || item.details);
        return (
          <li key={`${index}-${item.title}`} className={styles.tlItem}>
            <span className={`${styles.chip} ${styles.tlNode} ${TONES[index % TONES.length]}`} aria-hidden="true">
              {Icon ? <Icon size={20} weight="duotone" /> : <strong>{index + 1}</strong>}
            </span>
            <div className={styles.tlBody}>
              {item.when ? <span className={styles.tlWhen}>{item.when}</span> : null}
              <h3 className={styles.tlTitle}>
                <span className="sr-only">الخطوة {index + 1}: </span>
                {item.title}
              </h3>
              {summary ? <p className={styles.tlSummary}><BidiText text={summary} /></p> : null}
              {hasFold ? (
                <details className={styles.disclosure}>
                  <summary>
                    {label}
                    <CaretDown size={16} aria-hidden="true" className={styles.caret} />
                  </summary>
                  <div className={styles.disclosureBody}>
                    {rest ? <p><BidiText text={rest} /></p> : null}
                    {item.details}
                  </div>
                </details>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
