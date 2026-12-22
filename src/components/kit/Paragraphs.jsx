import styles from './Blocks.module.css';
import { BidiText } from './BidiText';
import { MoreDetails } from './MoreDetails';

/**
 * Prose block: up to 3 short paragraphs, ~65ch line length.
 * compact (app layout): the first paragraph shows, the rest folds into «اعرف أكثر» (still in the HTML).
 */
export function Paragraphs({ items, compact = false }) {
  const list = (Array.isArray(items) ? items : []).filter(Boolean);
  if (!list.length) return null;
  const [first, ...rest] = list;
  if (compact && rest.length) {
    return (
      <div className={styles.prose}>
        <p><BidiText text={first} /></p>
        <MoreDetails>
          {rest.map((text, index) => (
            <p key={index}><BidiText text={text} /></p>
          ))}
        </MoreDetails>
      </div>
    );
  }
  return (
    <div className={styles.prose}>
      {list.map((text, index) => (
        <p key={index}><BidiText text={text} /></p>
      ))}
    </div>
  );
}
