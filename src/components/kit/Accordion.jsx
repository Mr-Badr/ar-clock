import { CaretDown } from '@phosphor-icons/react/ssr';

import styles from './Visual.module.css';
import { BidiText } from './BidiText';

/**
 * Accordion: long details one tap away. Native <details>, so every panel is in the server
 * HTML and searchable with find-in-page; smooth open/close in CSS where supported.
 * items: [{ title, content: ReactNode }]   exclusive: only one open at a time
 */
export function Accordion({ items, exclusive = false, name }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.title);
  if (!list.length) return null;
  return (
    <ul className={styles.accordion}>
      {list.map((item, index) => (
        <li key={`${index}-${item.title}`}>
          <details className={styles.accItem} name={exclusive ? name || 'kit-accordion' : undefined}>
            <summary>
              <span><BidiText text={item.title} /></span>
              <CaretDown size={18} aria-hidden="true" className={styles.caret} />
            </summary>
            <div className={styles.accBody}>{item.content}</div>
          </details>
        </li>
      ))}
    </ul>
  );
}
