"use client";

import { useEffect, useRef } from 'react';

import styles from './Shell.module.css';

/**
 * ReadingProgress: thin bar under the navbar showing how far the reader is. Writes a CSS
 * variable from a rAF-throttled scroll listener (no React re-render per scroll, transform only,
 * so no layout work). Decorative: aria-hidden.
 */
export default function ReadingProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      element.style.setProperty('--kit-progress', ratio.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className={styles.progress} aria-hidden="true">
      <div ref={ref} className={styles.progressBar} />
    </div>
  );
}
