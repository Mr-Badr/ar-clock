'use client';

import { useEffect, useRef } from 'react';
import styles from './CardMaker.module.css';

const THUMB = 168;

function DesignThumb({ design }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(THUMB / 1080, 0, 0, THUMB / 1080, 0, 0);
    design.draw(ctx, 1080, 1080);
  }, [design]);
  return <canvas ref={ref} width={THUMB} height={THUMB} className={styles.thumbCanvas} aria-hidden="true" />;
}

/**
 * Horizontal design picker built on native radio inputs: arrow keys move between designs,
 * Tab enters/leaves the group, screen readers announce "n of m".
 */
export default function DesignPicker({ designs, value, onChange, name }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>التصميم</legend>
      <div className={styles.thumbRail}>
        {designs.map((design) => (
          <label key={design.id} className={styles.thumb} data-active={design.id === value || undefined}>
            <input
              type="radio"
              name={name}
              value={design.id}
              checked={design.id === value}
              onChange={() => onChange(design.id)}
              className={styles.srOnlyInput}
            />
            <DesignThumb design={design} />
            <span className={styles.thumbName}>{design.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
