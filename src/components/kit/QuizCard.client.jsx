"use client";

import { useId, useRef, useState } from 'react';
import { ArrowCounterClockwise, CheckCircle, Confetti, Medal, Trophy, XCircle } from '@phosphor-icons/react';

import styles from './Islands.module.css';

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

function resultMessage(score, total) {
  const ratio = total ? score / total : 0;
  if (ratio === 1) return 'ممتاز، أجبت عن كل الأسئلة بشكل صحيح.';
  if (ratio >= 0.7) return 'نتيجة جيدة جداً. راجع الأسئلة التي أخطأت فيها ثم أعد المحاولة.';
  if (ratio >= 0.4) return 'بداية جيدة. اقرأ الشرح أعلى الصفحة ثم جرّب مرة أخرى.';
  return 'لا بأس، هذا تمرين. اقرأ الأقسام أعلاه بهدوء ثم أعد الاختبار.';
}

/**
 * QuizCard: one question at a time, instant feedback with explanation, score at the end,
 * restart. items: [{ question, options: string[], answer: number (0-based), explain? }]
 * The questions are also worth listing in server HTML (e.g. FAQ) if they matter for SEO; this
 * island is interaction, not indexable content.
 */
export default function QuizCard({ items, title = 'اختبر نفسك' }) {
  const list = (Array.isArray(items) ? items : []).filter(
    (item) => item && item.question && Array.isArray(item.options) && item.options.length > 1,
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [results, setResults] = useState([]);
  const [done, setDone] = useState(false);
  const headingRef = useRef(null);
  const baseId = useId();

  if (!list.length) return null;
  const total = list.length;
  const score = results.filter(Boolean).length;

  function focusHeading() {
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function choose(optionIndex) {
    if (picked !== null) return;
    setPicked(optionIndex);
    setResults((value) => [...value, optionIndex === list[index].answer]);
  }

  function next() {
    if (index + 1 >= total) {
      setDone(true);
    } else {
      setIndex(index + 1);
      setPicked(null);
    }
    focusHeading();
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setResults([]);
    setDone(false);
    focusHeading();
  }

  if (done) {
    return (
      <section className={styles.quiz} aria-labelledby={`${baseId}-h`}>
        <div className={styles.result}>
          <span className={`${styles.resultBadge} ${score === total ? styles.resultBadgeTop : ''}`} aria-hidden="true">
            {score === total ? <Trophy size={32} weight="duotone" /> : score / total >= 0.5 ? <Medal size={32} weight="duotone" /> : <Confetti size={32} weight="duotone" />}
          </span>
          <p className={styles.resultKicker}>{title}</p>
          <h3 id={`${baseId}-h`} ref={headingRef} tabIndex={-1} className={styles.resultScore}>
            {score} من {total}
          </h3>
          <ol className={styles.resultDots} aria-label="نتيجة كل سؤال">
            {results.map((ok, i) => (
              <li key={i} className={ok ? styles.dotGood : styles.dotBad}>
                <span className="sr-only">السؤال {i + 1}: {ok ? 'صحيح' : 'خطأ'}</span>
              </li>
            ))}
          </ol>
          <p className={styles.resultText}>{resultMessage(score, total)}</p>
          <div className={styles.quizActions}>
            <button type="button" className={styles.primaryBtn} onClick={restart}>
              <ArrowCounterClockwise size={18} aria-hidden="true" />
              أعد الاختبار
            </button>
          </div>
        </div>
      </section>
    );
  }

  const item = list[index];
  const answered = picked !== null;
  const correct = answered && picked === item.answer;
  const progress = (index + (answered ? 1 : 0)) / total;

  return (
    <section className={styles.quiz} aria-labelledby={`${baseId}-h`}>
      <div className={styles.quizTop}>
        <span>{title}</span>
        <span>
          السؤال {index + 1} من {total}
        </span>
      </div>
      <div className={styles.quizBar} aria-hidden="true">
        <div className={styles.quizBarFill} style={{ transform: `scaleX(${progress})` }} />
      </div>
      <h3 id={`${baseId}-h`} ref={headingRef} tabIndex={-1} className={styles.quizQuestion}>
        {item.question}
      </h3>
      <ul className={styles.options} role="list">
        {item.options.map((option, optionIndex) => {
          const isAnswer = optionIndex === item.answer;
          const isPicked = optionIndex === picked;
          const stateClass = answered && isAnswer ? styles.optionCorrect : answered && isPicked ? styles.optionWrong : '';
          return (
            <li key={optionIndex}>
              <button
                type="button"
                className={`${styles.option} ${stateClass}`}
                onClick={() => choose(optionIndex)}
                disabled={answered}
                aria-pressed={isPicked}
              >
                <span className={styles.optionLetter} aria-hidden="true">{LETTERS[optionIndex] || optionIndex + 1}</span>
                <span dir="auto">{option}</span>
                {answered && isAnswer ? <span className="sr-only"> (الإجابة الصحيحة)</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {answered ? (
          <div className={`${styles.feedback} ${correct ? styles.feedbackGood : styles.feedbackBad}`}>
            {correct ? <CheckCircle size={20} weight="fill" aria-hidden="true" /> : <XCircle size={20} weight="fill" aria-hidden="true" />}
            <p className={styles.feedbackText}>
              <strong>{correct ? 'إجابة صحيحة. ' : `الإجابة الصحيحة: ${item.options[item.answer]}. `}</strong>
              {item.explain || ''}
            </p>
          </div>
        ) : null}
      </div>
      {answered ? (
        <div className={styles.quizActions}>
          <button type="button" className={styles.primaryBtn} onClick={next}>
            {index + 1 >= total ? 'اعرض نتيجتي' : 'السؤال التالي'}
          </button>
        </div>
      ) : null}
    </section>
  );
}
