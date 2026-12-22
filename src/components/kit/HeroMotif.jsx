import { SECTION_MOTIFS } from './kit-icon-names';
import { resolveIcon } from './kit-icons';
import styles from './Shell.module.css';

/**
 * HeroMotif: the hero's visual anchor, drawn in code (no images, no gradients): a dotted
 * orbit with three icon chips. Decorative only (aria-hidden). Icons come from page.motif
 * (3 icon names) or the section default.
 */
export function HeroMotif({ section, icons }) {
  const names = Array.isArray(icons) && icons.length ? icons.slice(0, 3) : SECTION_MOTIFS[section] || SECTION_MOTIFS.default;
  const [A, B, C] = names.map((name) => resolveIcon(name));
  return (
    <div className={styles.motif} aria-hidden="true">
      <svg className={styles.motifOrbit} viewBox="0 0 200 200" focusable="false">
        <circle cx="100" cy="100" r="92" className={styles.orbitOuter} />
        <circle cx="100" cy="100" r="62" className={styles.orbitInner} />
        <circle cx="100" cy="100" r="34" className={styles.orbitCore} />
        <circle cx="100" cy="8" r="3" className={styles.orbitDot} />
        <circle cx="192" cy="100" r="3" className={styles.orbitDot} />
        <circle cx="35" cy="165" r="3" className={styles.orbitDot} />
      </svg>
      <span className={`${styles.motifChip} ${styles.motifMain}`}>{A ? <A size={40} weight="duotone" /> : null}</span>
      <span className={`${styles.motifChip} ${styles.motifTop}`}>{B ? <B size={22} weight="duotone" /> : null}</span>
      <span className={`${styles.motifChip} ${styles.motifBottom}`}>{C ? <C size={22} weight="duotone" /> : null}</span>
    </div>
  );
}
