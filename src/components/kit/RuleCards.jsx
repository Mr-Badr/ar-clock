import { resolveIcon } from './kit-icons';
import styles from './Deck.module.css';
import { BidiText } from './BidiText';

/**
 * RuleCards: one rule per small card: icon chip, ONE short line, one example chip
 * («am Montag = يوم الاثنين»). Longer explanations go in a `more` block, not here.
 * lang: language of the example terms.  items: [{ icon?, text, example?: { term, meaning?, tone?: 'dont' } }]
 */
export function RuleCards({ items, lang = 'en' }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.text);
  if (!list.length) return null;
  return (
    <ul className={styles.rules}>
      {list.map((item) => {
        const Icon = resolveIcon(item.icon);
        const example = item.example;
        return (
          <li key={item.text} className={styles.rule}>
            <span className={styles.ruleIcon} aria-hidden="true">
              <Icon size={18} weight="duotone" />
            </span>
            <div className={styles.ruleBody}>
              <p className={styles.ruleText}><BidiText text={item.text} /></p>
              {example?.term ? (
                <p className={styles.ruleExample} data-tone={example.tone || 'do'}>
                  {example.tone === 'dont' ? <span className="sr-only">خطأ: </span> : null}
                  <span className={styles.ruleTerm} lang={lang} dir="ltr">{example.term}</span>
                  {example.meaning ? (
                    <>
                      <span className={styles.ruleEq}> أي </span>
                      <span className={styles.ruleMeaning}><BidiText text={example.meaning} /></span>
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
