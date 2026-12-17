'use client';
/**
 * First-screen answer for /imsakiya/[country]/[city]:
 *  - before Ramadan: days left + first suhoor/iftar times
 *  - during Ramadan: "اليوم N رمضان" + countdown to the next suhoor end or iftar,
 *    and the matching table row is highlighted
 *  - after Ramadan: the first-day summary stays (the page is about next year then)
 *
 * The server renders the static first-day summary (true on every day, so a page
 * cached for a day is never wrong); the live part replaces it after hydration.
 */
import { useEffect, useState } from 'react';
import styles from './ImsakiyaToday.module.css';

const DAY_MS = 86_400_000;

function formatLeft(ms) {
  const total = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  const mins = m === 0 ? 'أقل من دقيقة' : m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? `${m} دقائق` : `${m} دقيقة`;
  if (h === 0) return mins;
  const hrs = h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? `${h} ساعات` : `${h} ساعة`;
  return m ? `${h} س و${m} د` : hrs;
}

/** 1 → "باقي يوم واحد", 2 → "باقي يومان", 5 → "باقي 5 أيام", 40 → "باقي 40 يوماً". */
function daysLeftAr(n) {
  if (n <= 1) return 'باقي يوم واحد';
  if (n === 2) return 'باقي يومان';
  if (n <= 10) return `باقي ${n} أيام`;
  return `باقي ${n} يوماً`;
}

function computeState(days, now) {
  const first = days[0];
  const last = days[days.length - 1];
  if (!first?.fajrIso || !last?.maghribIso) return null;
  const firstFajr = Date.parse(first.fajrIso);
  if (now < firstFajr - DAY_MS * 0.75) {
    const daysLeft = Math.ceil((firstFajr - now) / DAY_MS);
    return { phase: 'before', daysLeft };
  }
  if (now > Date.parse(last.maghribIso)) return { phase: 'after' };
  for (let i = 0; i < days.length; i += 1) {
    const fajr = Date.parse(days[i].fajrIso);
    const maghrib = Date.parse(days[i].maghribIso);
    if (now < fajr) {
      return { phase: 'suhoor', index: i, day: days[i], left: fajr - now };
    }
    if (now < maghrib) {
      return { phase: 'fasting', index: i, day: days[i], left: maghrib - now };
    }
  }
  return { phase: 'after' };
}

export default function ImsakiyaToday({ days, cityAr }) {
  const [state, setState] = useState(null);

  useEffect(() => {
    const tick = () => setState(computeState(days, Date.now()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [days]);

  // Highlight the current day's row in the server-rendered table.
  useEffect(() => {
    if (state?.index === undefined) return undefined;
    const row = document.querySelector(`[data-ims-day="${state.index + 1}"]`);
    row?.classList.add('ims-table__today');
    row?.setAttribute('aria-current', 'date');
    return () => {
      row?.classList.remove('ims-table__today');
      row?.removeAttribute('aria-current');
    };
  }, [state?.index]);

  const first = days[0];

  if (state?.phase === 'suhoor' || state?.phase === 'fasting') {
    const isFasting = state.phase === 'fasting';
    return (
      <div className={`${styles.box} ims-no-print`} aria-live="polite">
        <p className={styles.kicker}>اليوم {state.day.ramadanDay} رمضان في {cityAr}</p>
        <p className={styles.answer}>
          {isFasting ? 'الإفطار بعد' : 'السحور ينتهي بعد'}{' '}
          <strong className={styles.left}>{formatLeft(state.left)}</strong>
        </p>
        <p className={styles.meta}>
          {isFasting ? (
            <>أذان المغرب <bdi dir="ltr" className={styles.time}>{state.day.iftarAr}</bdi></>
          ) : (
            <>
              أذان الفجر <bdi dir="ltr" className={styles.time}>{state.day.suhoorAr}</bdi>
              <span className={styles.dot} aria-hidden="true">·</span>
              الإفطار <bdi dir="ltr" className={styles.time}>{state.day.iftarAr}</bdi>
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className={`${styles.box} ims-no-print`}>
      <p className={styles.kicker}>
        {state?.phase === 'before'
          ? `${daysLeftAr(state.daysLeft)} على رمضان في ${cityAr}`
          : `أول يوم رمضان في ${cityAr}`}
      </p>
      <dl className={styles.pair}>
        <div>
          <dt>السحور حتى</dt>
          <dd><bdi dir="ltr" className={styles.bigTime}>{first.suhoorAr}</bdi></dd>
        </div>
        <div>
          <dt>الإفطار</dt>
          <dd><bdi dir="ltr" className={styles.bigTime}>{first.iftarAr}</bdi></dd>
        </div>
      </dl>
      <p className={styles.meta}>
        تصوم في أول يوم {first.fastingLabel}
      </p>
    </div>
  );
}
