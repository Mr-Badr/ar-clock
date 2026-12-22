import { CheckCircle, Lightning } from '@phosphor-icons/react/ssr';

import styles from './Shell.module.css';
import { BidiText } from './BidiText';

/**
 * AnswerBox: the short answer right under the hero ("الخلاصة في 30 ثانية").
 * points: string[] (3–5 short sentences).
 */
export function AnswerBox({ title = 'الخلاصة في 30 ثانية', points }) {
  const list = (Array.isArray(points) ? points : []).filter(Boolean);
  if (!list.length) return null;
  return (
    <section className={styles.answer} aria-labelledby="kit-answer-title">
      <h2 id="kit-answer-title" className={styles.answerHead}>
        <span className={styles.chip} aria-hidden="true">
          <Lightning size={18} weight="duotone" />
        </span>
        {title}
      </h2>
      <ul className={styles.answerList}>
        {list.map((point, index) => (
          <li key={index}>
            <CheckCircle size={18} weight="fill" aria-hidden="true" />
            <span><BidiText text={point} /></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
