import { CaretDown, Plus } from '@phosphor-icons/react/ssr';

import styles from './Deck.module.css';
import { BidiText } from './BidiText';
import { splitFirstSentence } from './text-density';

/**
 * MoreDetails: «اعرف أكثر». The section's longer explanation, one tap away. Native <details>,
 * so the text stays in the server HTML (search engines and find-in-page see it).
 * title: optional topic after the label («اعرف أكثر: لماذا zwo؟»).  children: the content.
 */
export function MoreDetails({ title, children }) {
  if (!children) return null;
  return (
    <details className={styles.more}>
      <summary>
        <Plus size={16} weight="bold" aria-hidden="true" />
        <span className={styles.moreTitle}>{title ? <BidiText text={`اعرف أكثر: ${title}`} /> : 'اعرف أكثر'}</span>
        <CaretDown size={16} aria-hidden="true" className={styles.moreCaret} />
      </summary>
      <div className={styles.moreBody}>{children}</div>
    </details>
  );
}

/**
 * FoldedText: one visible sentence + the rest one tap away (inline «اعرف أكثر» inside a card).
 * compact=false renders the whole text, so callers can pass the page's layout flag straight in.
 */
export function FoldedText({ text, compact = false, className }) {
  if (!text) return null;
  const [first, rest] = compact ? splitFirstSentence(text) : [text, ''];
  return (
    <>
      <p className={className}><BidiText text={first} /></p>
      {rest ? (
        <details className={styles.inlineMore}>
          <summary>
            اعرف أكثر
            <CaretDown size={14} aria-hidden="true" className={styles.moreCaret} />
          </summary>
          <p className={className}><BidiText text={rest} /></p>
        </details>
      ) : null}
    </>
  );
}
