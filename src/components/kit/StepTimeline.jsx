import styles from './Blocks.module.css';
import { BidiText } from './BidiText';

/**
 * StepTimeline: numbered vertical timeline.
 * items: [{ title, body, when? }]
 */
export function StepTimeline({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.title);
  if (!list.length) return null;
  return (
    <ol className={styles.steps}>
      {list.map((item, index) => (
        <li key={`${index}-${item.title}`} className={styles.step}>
          <span className={styles.stepNum} aria-hidden="true">{index + 1}</span>
          <div className={styles.stepBody}>
            {item.when ? <span className={styles.stepWhen}>{item.when}</span> : null}
            <h3 className={styles.stepTitle}>
              <span className="sr-only">الخطوة {index + 1}: </span>
              {item.title}
            </h3>
            {item.body ? <p className={styles.stepText}><BidiText text={item.body} /></p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
