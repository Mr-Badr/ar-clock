import { ChatCircleDots, Quotes } from '@phosphor-icons/react/ssr';

import styles from './Visual.module.css';
import { BidiText } from './BidiText';
import { FoldedText } from './MoreDetails';

/**
 * Tip: a friendly aside, written like a friend's message. Used by the `tip` block AND by
 * `callout` with tone 'tip' (both render identically). Props: text, title?, compact? (one sentence + «اعرف أكثر»)
 */
export function Tip({ title, text, compact = false }) {
  if (!text && !title) return null;
  return (
    <aside className={styles.tip} aria-label={title || 'نصيحة'}>
      <span className={`${styles.chip} ${styles.toneAmber}`} aria-hidden="true">
        <ChatCircleDots size={20} weight="duotone" />
      </span>
      <div className={styles.tipBubble}>
        {title ? <p className={styles.tipTitle}><BidiText text={title} /></p> : null}
        <FoldedText text={text} compact={compact} className={styles.tipText} />
      </div>
    </aside>
  );
}

/** Quote: one memorable sentence, centred. Props: text, cite? */
export function Quote({ text, cite }) {
  if (!text) return null;
  return (
    <figure className={styles.quote}>
      <Quotes size={28} weight="fill" aria-hidden="true" className={styles.quoteMark} />
      <blockquote className={styles.quoteBody}>
        <p className={styles.quoteText}><BidiText text={text} /></p>
      </blockquote>
      {cite ? <figcaption className={styles.quoteCite}>{cite}</figcaption> : null}
    </figure>
  );
}
