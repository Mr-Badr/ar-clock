import { CheckCircle, Info, WarningCircle } from '@phosphor-icons/react/ssr';

import { resolveIcon } from './kit-icons';
import styles from './Visual.module.css';
import { BidiText } from './BidiText';

const TONES = {
  good: { chip: styles.toneGreen, card: styles.optionGood, Point: CheckCircle, point: styles.pointGood, icon: 'check' },
  warn: { chip: styles.toneAmber, card: styles.optionWarn, Point: WarningCircle, point: styles.pointWarn, icon: 'warning' },
  neutral: { chip: styles.toneBlue, card: '', Point: Info, point: styles.pointNeutral, icon: 'info' },
};

/**
 * Compare: 2–3 side-by-side choice cards that stack on a phone.
 * items: [{ title, badge?, tone: 'good'|'warn'|'neutral', points: string[], icon?, summary? }]
 * `badge` is a small label on the card ("الأسرع", "الأنسب لأغلب الناس").
 */
export function Compare({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.title).slice(0, 3);
  if (!list.length) return null;
  return (
    <ul className={`${styles.compare} ${list.length === 3 ? styles.compare3 : styles.compare2}`}>
      {list.map((item) => {
        const tone = TONES[item.tone] || TONES.neutral;
        const Icon = resolveIcon(item.icon || tone.icon);
        const Point = tone.Point;
        return (
          <li key={item.title} className={`${styles.option} ${tone.card}`}>
            <div className={styles.optionHead}>
              <span className={`${styles.chip} ${tone.chip}`} aria-hidden="true">
                <Icon size={20} weight="duotone" />
              </span>
              <h3 className={styles.optionTitle}>{item.title}</h3>
            </div>
            {item.badge ? <span className={`${styles.optionTag} ${tone.chip}`}>{item.badge}</span> : null}
            {item.summary ? <p className={styles.optionSummary}>{item.summary}</p> : null}
            {item.points?.length ? (
              <ul className={styles.optionList}>
                {item.points.map((text) => (
                  <li key={text} className={tone.point}>
                    <Point size={16} weight="fill" aria-hidden="true" />
                    <span><BidiText text={text} /></span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
