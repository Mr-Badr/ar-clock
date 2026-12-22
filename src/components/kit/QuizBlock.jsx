import LazyQuiz from './LazyQuiz.client';
import styles from './Islands.module.css';

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

/**
 * QuizBlock (server): renders a static preview of question 1 in the quiz box (real HTML, same
 * size as the interactive card) and hands over to the lazily loaded QuizCard island.
 * items: [{ question, options: string[], answer: number, explain? }]
 */
export function QuizBlock({ items, title = 'اختبر نفسك' }) {
  const list = (Array.isArray(items) ? items : []).filter(
    (item) => item && item.question && Array.isArray(item.options) && item.options.length > 1,
  );
  if (!list.length) return null;
  const first = list[0];
  const preview = (
    <section className={styles.quiz} aria-label={title}>
      <div className={styles.quizTop}>
        <span>{title}</span>
        <span>{list.length} أسئلة</span>
      </div>
      <div className={styles.quizBar} aria-hidden="true" />
      <p className={styles.quizQuestion}>{first.question}</p>
      <ul className={styles.options}>
        {first.options.map((option, index) => (
          <li key={option} className={styles.option}>
            <span className={styles.optionLetter} aria-hidden="true">{LETTERS[index] || index + 1}</span>
            <span dir="auto">{option}</span>
          </li>
        ))}
      </ul>
    </section>
  );
  return <LazyQuiz items={list} title={title} fallback={preview} />;
}
