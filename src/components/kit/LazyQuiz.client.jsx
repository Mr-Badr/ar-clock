"use client";

import { Suspense, lazy, useEffect, useRef, useState } from 'react';

const QuizCard = lazy(() => import('./QuizCard.client'));

/**
 * LazyQuiz: keeps the quiz's JavaScript off the critical path. Shows the server-rendered
 * preview (`fallback`, same box size, so no layout shift) until the reader scrolls within
 * ~400px, then loads the interactive QuizCard.
 */
export default function LazyQuiz({ items, title, fallback }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      const id = setTimeout(() => setActive(true), 0);
      return () => clearTimeout(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {active ? (
        <Suspense fallback={fallback}>
          <QuizCard items={items} title={title} />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
