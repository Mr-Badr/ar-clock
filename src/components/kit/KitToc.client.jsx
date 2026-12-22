"use client";

import { useEffect, useRef, useState } from 'react';

import styles from './Shell.module.css';

// Active = the last section whose top has passed the reading line (just under the navbar and the
// sticky chip bar). Scroll-position based, so jumping straight to the FAQ/sources or the page end
// still highlights the right chip (an IntersectionObserver band kept a stale chip there).
const READING_LINE = 200;

function useActiveSection(ids) {
  const [activeId, setActiveId] = useState(ids[0]);
  const key = ids.join('|');

  useEffect(() => {
    const elements = key.split('|').map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = elements[0];
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= READING_LINE) current = element;
        else break;
      }
      setActiveId(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [key]);

  return activeId;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * KitToc: table of contents with scroll-spy (server HTML has every link; JS only highlights).
 *   variant 'rail'  sticky numbered list in the desktop side rail (≥ lg)
 *   variant 'chips' sticky, horizontally scrollable chip bar for phones/tablets; the active
 *                   chip scrolls itself into view
 * items: [[id, label], ...]
 */
export default function KitToc({ items, variant = 'rail' }) {
  const list = Array.isArray(items) ? items.filter((item) => Array.isArray(item) && item[0]) : [];
  const activeId = useActiveSection(list.map(([id]) => id));
  const barRef = useRef(null);

  useEffect(() => {
    if (variant !== 'chips' || !barRef.current) return;
    const bar = barRef.current;
    const chip = bar.querySelector(`[data-toc-id="${CSS.escape(activeId || '')}"]`);
    if (!chip || bar.scrollWidth <= bar.clientWidth) return;
    // Scroll only the chip strip. scrollIntoView() would also scroll the document (it jumped the
    // page on load and fought the reader's own scrolling). Rect maths works in RTL and LTR.
    const barRect = bar.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const delta = (chipRect.left + chipRect.width / 2) - (barRect.left + barRect.width / 2);
    if (Math.abs(delta) < 2) return;
    bar.scrollBy({ left: delta, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [activeId, variant]);

  // Edge fades show there is more to scroll: data-start/data-end = 'true' when that edge is reached.
  useEffect(() => {
    if (variant !== 'chips' || !barRef.current) return undefined;
    const bar = barRef.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = bar.scrollWidth - bar.clientWidth;
      const offset = Math.abs(bar.scrollLeft); // RTL scrollLeft runs 0 → negative
      bar.dataset.start = offset <= 2 ? 'true' : 'false';
      bar.dataset.end = max <= 2 || offset >= max - 2 ? 'true' : 'false';
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    bar.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      bar.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [variant]);

  if (list.length < 2) return null;

  if (variant === 'chips') {
    return (
      <nav className={styles.chipBar} aria-label="أقسام الصفحة">
        <ol className={styles.chipScroll} ref={barRef} data-start="true" data-end="false">
          {list.map(([id, label], index) => (
            <li key={id} data-toc-id={id} className={activeId === id ? styles.chipActive : undefined}>
              <a href={`#${id}`} aria-current={activeId === id ? 'location' : undefined}>
                <span className={styles.chipNum} aria-hidden="true">{index + 1}</span>
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  return (
    <nav aria-label="محتويات الصفحة">
      <p className={styles.tocHead}>في هذه الصفحة</p>
      <ol className={styles.tocList}>
        {list.map(([id, label], index) => (
          <li key={id} className={activeId === id ? styles.tocActive : undefined}>
            <a href={`#${id}`} aria-current={activeId === id ? 'location' : undefined}>
              <span className={styles.tocNum} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
