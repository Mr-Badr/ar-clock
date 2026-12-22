import { splitBidiRuns } from './bidi';
import styles from './BidiText.module.css';

// Runs up to this length stay on one line (see BidiText.module.css).
const KEEP_TOGETHER = 24;

/**
 * BidiText: Arabic display text with every Latin run isolated in <bdi> (see bidi.js), so lists,
 * equations and terms like "21 = einundzwanzig" or "(Nulla Osta)" keep their own order inside
 * an RTL line. Non-strings pass through unchanged. Display only: schema text uses the raw data.
 */
export function BidiText({ text }) {
  if (typeof text !== 'string') return text ?? null;
  const parts = splitBidiRuns(text);
  if (!parts.some((part) => part.latin)) return text;
  return parts.map((part, index) =>
    part.latin ? (
      <bdi key={index} className={part.text.length <= KEEP_TOGETHER ? styles.keep : undefined}>
        {part.text}
      </bdi>
    ) : (
      part.text
    ),
  );
}
