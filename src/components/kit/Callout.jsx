import { Info, Lightbulb, WarningCircle } from '@phosphor-icons/react/ssr';

import styles from './Blocks.module.css';
import { Tip } from './Tip';
import { FoldedText } from './MoreDetails';

const TONES = {
  info: { Icon: Info, box: styles.calloutInfo, chip: styles.toneBlue, label: 'معلومة' },
  tip: { Icon: Lightbulb, box: styles.calloutTip, chip: styles.toneGreen, label: 'نصيحة' },
  warn: { Icon: WarningCircle, box: styles.calloutWarn, chip: styles.toneAmber, label: 'انتبه' },
};

/** Callout: tinted box + icon chip. tone: 'info' | 'tip' | 'warn'. compact: first sentence + «اعرف أكثر». */
export function Callout({ tone = 'info', title, text, compact = false }) {
  if (!text && !title) return null;
  // tone 'tip' renders exactly like the tip block (friendly aside).
  if (tone === 'tip') return <Tip title={title} text={text} compact={compact} />;
  const config = TONES[tone] || TONES.info;
  const { Icon } = config;
  return (
    <aside className={`${styles.callout} ${config.box}`} aria-label={title || config.label}>
      <span className={`${styles.chip} ${config.chip}`} aria-hidden="true">
        <Icon size={20} weight="duotone" />
      </span>
      <div>
        {title ? <p className={styles.calloutTitle}>{title}</p> : null}
        <FoldedText text={text} compact={compact} className={styles.calloutText} />
      </div>
    </aside>
  );
}
