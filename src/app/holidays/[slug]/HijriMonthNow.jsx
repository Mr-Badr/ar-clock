import Link from 'next/link';
import { getHijriMonthNow } from '@/lib/holidays/hijri-month-now';
import styles from './HijriMonthNow.module.css';

function daysPhrase(n) {
  if (n === 0) return 'اليوم';
  if (n === 1) return 'غداً';
  if (n === 2) return 'بعد يومين';
  if (n <= 10) return `بعد ${n} أيام`;
  return `بعد ${n} يوماً`;
}

function remainingPhrase(n) {
  if (n === 0) return 'هذا آخر أيامه';
  if (n === 1) return 'يتبقى منه يوم واحد';
  if (n === 2) return 'يتبقى منه يومان';
  if (n <= 10) return `يتبقى منه ${n} أيام`;
  return `يتبقى منه ${n} يوماً`;
}

/**
 * "You are inside this month now" — shown on month-start Hijri pages
 * (رجب، شعبان، رمضان…) only while that month is running. Server-rendered from
 * the page's cached `nowIso`; renders nothing otherwise.
 */
export default function HijriMonthNow({ slug, nowIso }) {
  const state = getHijriMonthNow(slug, nowIso);
  if (!state) return null;

  // Genitive after "من": "من ذي الحجة", not "من ذو الحجة".
  const monthNameGen = state.month === 12 ? 'ذي الحجة' : state.monthName;
  const progress = Math.min(100, Math.round((state.dayOfMonth / state.monthLength) * 100));

  return (
    <section className={styles.panel} aria-labelledby="month-now-h">
      <p className={styles.eyebrow}>الآن</p>
      <h2 id="month-now-h" className={styles.title}>
        نحن في يوم {state.dayOfMonth} من {monthNameGen} {state.hijriYear} هـ
      </h2>
      <p className={styles.lead}>
        بدأ {state.monthName} {state.hijriYear} يوم {state.start.weekday} {state.start.dateLabel}،
        {' '}و{remainingPhrase(state.daysLeft)} بتقويم أم القرى، وقد يختلف يوماً في بلدك.
      </p>

      <div
        className={styles.bar}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={state.monthLength}
        aria-valuenow={state.dayOfMonth}
        aria-label={`اليوم ${state.dayOfMonth} من ${state.monthLength}`}
      >
        <span className={styles.barFill} style={{ inlineSize: `${progress}%` }} />
      </div>

      {(state.upcoming.length > 0 || state.after) && (
        <ul className={styles.next}>
          {state.upcoming.map((m) => (
            <li key={m.slug} className={styles.nextItem}>
              <Link href={`/holidays/${m.slug}`} className={styles.nextLink}>{m.label}</Link>
              <span className={styles.nextWhen}>
                {m.evening ? `مساء ${m.weekday}` : m.weekday}{' '}
                <time dateTime={m.iso}>{m.dateLabel}</time>
                {' · '}
                {daysPhrase(m.daysAway)}
              </span>
            </li>
          ))}
          {state.after && (
            <li className={styles.nextItem}>
              <Link href={`/holidays/${state.after.slug}`} className={styles.nextLink}>{state.after.label}</Link>
              <span className={styles.nextWhen}>
                {state.after.weekday} <time dateTime={state.after.iso}>{state.after.dateLabel}</time>
                {' · '}
                {daysPhrase(state.after.daysAway)}
              </span>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
