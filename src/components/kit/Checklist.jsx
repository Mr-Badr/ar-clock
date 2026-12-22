import { Check, X } from '@phosphor-icons/react/ssr';

import styles from './Blocks.module.css';
import { BidiText } from './BidiText';

/**
 * Checklist with ✓ / ✕ marks. tone: 'do' | 'dont' | 'mixed' (mixed reads item.tone).
 * items: [{ text, tone? }]
 */
export function Checklist({ tone = 'do', items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.text);
  if (!list.length) return null;
  return (
    <ul className={styles.checklist}>
      {list.map((item, index) => {
        const itemTone = tone === 'mixed' ? (item.tone === 'dont' ? 'dont' : 'do') : tone === 'dont' ? 'dont' : 'do';
        const Mark = itemTone === 'dont' ? X : Check;
        return (
          <li key={index} className={styles.checkItem}>
            <span className={`${styles.checkMark} ${itemTone === 'dont' ? styles.markDont : styles.markDo}`}>
              <Mark size={16} weight="bold" aria-hidden="true" />
              <span className="sr-only">{itemTone === 'dont' ? 'تجنّب: ' : 'افعل: '}</span>
            </span>
            <span><BidiText text={item.text} /></span>
          </li>
        );
      })}
    </ul>
  );
}
