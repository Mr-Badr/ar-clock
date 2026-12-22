'use client';

// One statement + five answers, as an ARIA radio group with roving tabindex.
// Click / Enter / Space / keys 1–5 choose AND advance; arrow keys only move between answers
// (so a keyboard user can browse options without jumping to the next statement).
import { useEffect, useRef } from 'react';
import styles from './PersonalityTest.module.css';

// Encouragement per quarter of the test (0–25%, 25–50%, 50–75%, 75–100%).
const MILESTONES = [
  'أول ما يخطر لك هو غالباً الأصدق.',
  'ربع الطريق خلفك. استمر بنفس الصدق.',
  'نصف الاختبار انتهى! نتيجتك تتشكل الآن.',
  'اقتربت جداً، بقيت أسئلة قليلة.',
];

export default function QuestionStep({ item, index, total, value, scale, onAnswer, onBack, onNext }) {
  const optionRefs = useRef([]);
  const questionRef = useRef(null);
  // Set by touch / mouse. After a tap the next statement must not show a focus ring on answer 1:
  // on a phone that reads as a pre-selected answer and nudges the reply (questionnaire integrity).
  const pointerRef = useRef(false);
  const questionId = `big5-q-${item.id}`;
  const selectedIndex = scale.findIndex((o) => o.value === value);
  const focusIndex = selectedIndex >= 0 ? selectedIndex : 0;

  // Any key press (1–5 shortcut, Tab) switches back to keyboard mode.
  useEffect(() => {
    const onKey = () => {
      pointerRef.current = false;
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // New statement → focus its group so screen readers announce the statement (aria-labelledby).
  useEffect(() => {
    if (pointerRef.current) questionRef.current?.focus({ preventScroll: true });
    else optionRefs.current[focusIndex]?.focus({ preventScroll: true });
    // Only when the statement changes, not on every answer (focusIndex deliberately omitted).
  }, [item.id]);

  function onOptionKeyDown(event, i) {
    let next = null;
    // RTL: visual order runs right → left, so ArrowLeft moves forward.
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = (i + 1) % scale.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = (i - 1 + scale.length) % scale.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = scale.length - 1;
    if (next !== null) {
      event.preventDefault();
      optionRefs.current[next]?.focus();
    }
  }

  const step = index + 1;
  const percentDone = Math.round((index / total) * 100);
  const milestone = MILESTONES[Math.min(3, Math.floor((index / total) * 4))];

  return (
    <div className={styles.step}>
      <div className={styles.progressRow}>
        <p className={styles.progressText} aria-live="polite" aria-atomic="true">
          <span className="sr-only">العبارة </span>
          <bdi>{step}</bdi> من <bdi>{total}</bdi>
        </p>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="تقدمك في الاختبار"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          aria-valuetext={`أجبت عن ${index} من ${total}`}
        >
          <div className={styles.progressFill} style={{ inlineSize: `${percentDone}%` }} />
        </div>
      </div>

      <p className={styles.milestone} aria-live="polite">
        {milestone}
      </p>

      <p className={styles.prompt}>إلى أي حد تصفك هذه العبارة؟</p>
      <p id={questionId} ref={questionRef} tabIndex={-1} className={styles.question}>
        {item.ar}
      </p>

      <div className={styles.options} role="radiogroup" aria-labelledby={questionId}>
        {scale.map((option, i) => {
          const checked = option.value === value;
          return (
            <button
              key={option.value}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={i === focusIndex ? 0 : -1}
              className={styles.option}
              data-checked={checked || undefined}
              onPointerDown={() => {
                pointerRef.current = true;
              }}
              onClick={() => onAnswer(option.value)}
              onKeyDown={(event) => {
                pointerRef.current = false;
                onOptionKeyDown(event, i);
              }}
            >
              <span className={styles.optionKey} aria-hidden="true">
                {option.value}
              </span>
              <span className={styles.optionLabel}>{option.label}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.navRow}>
        <button type="button" className={styles.ghostButton} onClick={onBack} disabled={index === 0}>
          السابق
        </button>
        {value ? (
          <button type="button" className={styles.ghostButton} onClick={onNext}>
            التالي
          </button>
        ) : null}
      </div>
      <p className={styles.keysHint}>على الحاسوب: اضغط الأرقام من 1 إلى 5 للإجابة.</p>
    </div>
  );
}
