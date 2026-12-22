"use client";

import { Children, useEffect, useId, useRef, useState } from 'react';

import styles from './Visual.module.css';

/**
 * Tabs: switch between server-rendered panels. The server HTML is identical to the hydrated
 * first render (tab list + first panel open), so nothing moves when JS arrives (no CLS).
 * Inactive panels use hidden="until-found": the text stays in the HTML, search engines read it,
 * and the browser's find-in-page opens the matching tab (beforematch → activate it).
 * Keyboard: ←/→ (RTL-aware), Home/End, per the WAI-ARIA tabs pattern.
 * labels: string[]   children: one panel node per label
 */
export default function Tabs({ labels, children }) {
  const panels = Children.toArray(children);
  const tabLabels = (Array.isArray(labels) ? labels : []).slice(0, panels.length);
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef([]);
  const panelRefs = useRef([]);

  useEffect(() => {
    const nodes = panelRefs.current.slice();
    const handlers = nodes.map((node, index) => {
      if (!node) return null;
      const handler = () => setActive(index);
      node.addEventListener('beforematch', handler);
      return handler;
    });
    return () => nodes.forEach((node, index) => node && handlers[index] && node.removeEventListener('beforematch', handlers[index]));
  }, [tabLabels.length]);

  if (!tabLabels.length) return null;

  function focusTab(index) {
    const next = (index + tabLabels.length) % tabLabels.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(event) {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    if (event.key === 'ArrowLeft') focusTab(active + (rtl ? 1 : -1));
    else if (event.key === 'ArrowRight') focusTab(active + (rtl ? -1 : 1));
    else if (event.key === 'Home') focusTab(0);
    else if (event.key === 'End') focusTab(tabLabels.length - 1);
    else return;
    event.preventDefault();
  }

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist" onKeyDown={onKeyDown}>
        {tabLabels.map((label, index) => (
          <button
            key={label}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={active === index}
            aria-controls={`${baseId}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {tabLabels.map((label, index) => (
        <div
          key={label}
          ref={(node) => {
            panelRefs.current[index] = node;
          }}
          id={`${baseId}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${index}`}
          hidden={active === index ? undefined : 'until-found'}
          tabIndex={0}
          className={styles.tabPanel}
        >
          {panels[index]}
        </div>
      ))}
    </div>
  );
}
