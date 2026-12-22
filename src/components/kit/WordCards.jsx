import SpeakButton from './SpeakButton.client';
import styles from './Islands.module.css';
import { BidiText } from './BidiText';

/**
 * WordCards: vocabulary cards. The foreign word is LTR with its own lang attribute; meaning and
 * Arabic-script pronunciation are RTL. speak=true adds a speech button (client island, hidden
 * when the browser has no voice for the language).
 *
 * lang: 'de' | 'fr' | 'en' | …   items: [{ word, meaning, say, note?, chip? }]
 */
// Short single words with short notes (numbers, colours…) form a compact 2-up grid on a phone
// instead of a long column of near-empty full-width cards.
function isCompactList(list) {
  if (list.length < 6) return false;
  const longestWord = Math.max(...list.map((item) => String(item.word).length));
  const notes = list.map((item) => String(item.note || '').length);
  const averageNote = notes.reduce((sum, n) => sum + n, 0) / list.length;
  return longestWord <= 10 && averageNote <= 40 && Math.max(...notes) <= 90;
}

export function WordCards({ lang = 'en', items, speak = false }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.word);
  if (!list.length) return null;
  return (
    <ul className={`${styles.words} ${isCompactList(list) ? styles.wordsCompact : ''}`}>
      {list.map((item) => (
        <li key={item.word} className={styles.word}>
          <div>
            {item.chip ? <span className={styles.wordChip}><bdi>{item.chip}</bdi></span> : null}
            <p className={styles.wordTerm} lang={lang} dir="ltr">{item.word}</p>
          </div>
          <span className={styles.wordSpeak}>{speak ? <SpeakButton text={item.word} lang={lang} /> : null}</span>
          {item.meaning ? <p className={styles.wordMeaning}>{item.meaning}</p> : null}
          {item.say ? (
            <p className={styles.wordSay}>
              <span className="sr-only">النطق: </span>
              تُنطق: {item.say}
            </p>
          ) : null}
          {item.note ? <p className={styles.wordNote}><BidiText text={item.note} /></p> : null}
        </li>
      ))}
    </ul>
  );
}
