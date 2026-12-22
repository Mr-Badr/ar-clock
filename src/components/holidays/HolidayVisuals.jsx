import { Fragment } from 'react';

import { formatArabicCount } from '@/lib/arabic-count';

import styles from './HolidayVisuals.module.css';

/**
 * Shared server-rendered visuals for holiday data (school calendars, public
 * holidays by region): calendar date tiles, a summer Gantt strip, count bars.
 * Pure CSS, no client JS, nothing wider than the viewport (RTL: time runs
 * right → left, the way Arabic reads).
 */

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAY_MS = 86_400_000;

export function isoToday(nowMs) {
  const d = new Date(nowMs);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function utc(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysFromTo(fromIso, toIso) {
  if (typeof fromIso !== 'string' || typeof toIso !== 'string') return null;
  return Math.round((utc(toIso) - utc(fromIso)) / DAY_MS);
}

/** "بعد يوم واحد" / "بعد يومين" / "بعد 12 يوماً" / "بعد 3 أيام". */
export function inDaysAr(days) {
  if (typeof days !== 'number' || Number.isNaN(days)) return 'القادمة';
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'غداً';
  if (days === 2) return 'بعد يومين';
  if (days <= 10) return `بعد ${days} أيام`;
  return `بعد ${days} يوماً`;
}

/**
 * Calendar-page tile: big day number, month, optional weekday.
 * Pass iso ("YYYY-MM-DD") or day/month directly. tone: now | next | passed | default.
 */
/** @param {{ iso?: string | null, day?: import('react').ReactNode, month?: import('react').ReactNode, weekday?: import('react').ReactNode, tone?: string }} props */
export function DateTile({ iso = null, day = null, month = null, weekday = null, tone = 'default' }) {
  let d = day;
  let m = month;
  if (typeof iso === 'string') {
    const parts = iso.split('-').map(Number);
    d = parts[2];
    m = MONTHS_AR[parts[1] - 1];
  }
  if (d == null) return null;
  return (
    <span className={`${styles.tile} ${styles[`tile_${tone}`] || ''}`} aria-hidden="true">
      <span className={styles.tileDay}>{d}</span>
      <span className={styles.tileMonth}>{m}</span>
      {weekday ? <span className={styles.tileWeekday}>{weekday}</span> : null}
    </span>
  );
}

/** Chip: text always present (never color alone). tone: now | next | info | moon | bonus. */
export function StatusChip({ tone = 'info', children }) {
  return <span className={`${styles.chip} ${styles[`chip_${tone}`] || ''}`}>{children}</span>;
}

/** Shared event list (main holiday list, school periods, provincial holidays). framed = own surface. */
export function EventList({ children, framed = false, as: Tag = 'ol' }) {
  return <Tag className={`${styles.list} ${framed ? styles.listFramed : ''}`}>{children}</Tag>;
}

/**
 * One row: tile | name, sub-line, chips, note. Same anatomy everywhere so the
 * page reads as one product. name may be a node (link).
 */
/**
 * @param {{
 *   tile?: { iso?: string | null, day?: import('react').ReactNode, month?: import('react').ReactNode, weekday?: import('react').ReactNode, tone?: string },
 *   name: import('react').ReactNode,
 *   sub?: import('react').ReactNode,
 *   chips?: import('react').ReactNode[],
 *   note?: import('react').ReactNode,
 *   passed?: boolean,
 *   headingLevel?: number,
 * }} props
 */
export function EventRow({ tile = {}, name, sub = null, chips = [], note = null, passed = false, headingLevel = 0 }) {
  const Name = headingLevel ? `h${headingLevel}` : 'span';
  const chipList = (chips || []).filter(Boolean);
  return (
    <li className={`${styles.row} ${passed ? styles.rowPassed : ''}`}>
      <DateTile {...tile} tone={passed ? 'passed' : tile?.tone} />
      <div className={styles.rowBody}>
        <Name className={styles.rowName}>{name}</Name>
        {sub ? <span className={styles.rowSub}>{sub}</span> : null}
        {chipList.length ? (
          <span className={styles.rowChips}>
            {chipList.map((chip, i) => <Fragment key={i}>{chip}</Fragment>)}
          </span>
        ) : null}
        {note ? <span className={styles.rowNote}>{note}</span> : null}
      </div>
    </li>
  );
}

/**
 * Summer Gantt: one row per distinct summer period (regions sharing the same
 * dates are grouped), bars placed on a month axis that covers every period.
 * rows: [{ key, labels: string[], start, end, rangeAr }]
 */
export function SummerGantt({ rows, todayIso, caption }) {
  if (!rows?.length) return null;
  const minStart = rows.reduce((a, r) => (r.start < a ? r.start : a), rows[0].start);
  const maxEnd = rows.reduce((a, r) => (r.end > a ? r.end : a), rows[0].end);
  const [sy, sm] = minStart.split('-').map(Number);
  const [ey, em] = maxEnd.split('-').map(Number);
  const axisStart = `${sy}-${String(sm).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(ey, em, 0)).getUTCDate();
  const axisEnd = `${ey}-${String(em).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  const span = daysFromTo(axisStart, axisEnd) + 1;
  const pct = (iso) => (daysFromTo(axisStart, iso) / span) * 100;

  const months = [];
  for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? ((m = 1), (y += 1)) : (m += 1)) {
    const iso = `${y}-${String(m).padStart(2, '0')}-01`;
    const len = new Date(Date.UTC(y, m, 0)).getUTCDate();
    months.push({ iso, label: MONTHS_AR[m - 1], at: pct(iso), width: (len / span) * 100 });
  }
  const todayAt = todayIso >= axisStart && todayIso <= axisEnd ? pct(todayIso) : null;

  return (
    <figure className={styles.gantt}>
      {caption ? <figcaption className={styles.srOnly}>{caption}</figcaption> : null}
      <div className={styles.ganttAxis} aria-hidden="true">
        {months.map((month) => (
          <span key={month.iso} className={styles.ganttMonth} style={{ width: `${month.width}%` }}>
            {month.label}
          </span>
        ))}
      </div>
      <ol className={styles.ganttRows}>
        {rows.map((row) => {
          const start = pct(row.start);
          const width = Math.max(2, pct(row.end) + 100 / span - start);
          const days = daysFromTo(row.start, row.end) + 1;
          return (
            <li key={row.key} className={styles.ganttRow}>
              <span className={styles.ganttNames}>{row.labels.join('، ')}</span>
              <span className={styles.ganttRange}>
                {row.rangeAr} · {formatArabicCount(days, 'day')}
              </span>
              <span className={styles.ganttTrack} aria-hidden="true">
                {months.slice(1).map((month) => (
                  <span key={month.iso} className={styles.ganttGrid} style={{ insetInlineStart: `${month.at}%` }} />
                ))}
                <span className={styles.ganttBar} style={{ insetInlineStart: `${start}%`, width: `${width}%` }} />
                {todayAt !== null ? <span className={styles.ganttToday} style={{ insetInlineStart: `${todayAt}%` }} /> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/** Horizontal bars comparing counts (e.g. statutory holidays per province). rows: [{ key, label, sub, value, valueAr, href }] */
export function CountBars({ rows, max }) {
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <ol className={styles.bars}>
      {rows.map((row) => (
        <li key={row.key} className={styles.barRow}>
          <a href={row.href} className={styles.barLabel}>
            {row.label}
            {row.sub ? <span className={styles.barSub} lang="en">{row.sub}</span> : null}
          </a>
          <span className={styles.barTrack} aria-hidden="true">
            <span className={styles.barFill} style={{ width: `${(row.value / top) * 100}%` }} />
          </span>
          <span className={styles.barValue}>{row.valueAr}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Duration bars: one plain bar per row, length = the value (scale starts at 0
 * so lengths are honest). Big readable value beside the name, one plain
 * sentence under the bar. rows: [{ key, label, href, value, valueText, sub }]
 */
export function DurationBars({ rows, max, caption = null }) {
  if (!rows?.length) return null;
  const top = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <figure className={styles.dur}>
      {caption ? <figcaption className={styles.durCaption}>{caption}</figcaption> : null}
      <ol className={styles.durRows}>
        {rows.map((row) => (
          <li key={row.key} className={styles.durRow}>
            <span className={styles.durHead}>
              {row.href ? <a href={row.href} className={styles.durLabel}>{row.label}</a> : <span className={styles.durLabel}>{row.label}</span>}
              <span className={styles.durValue}>{row.valueText}</span>
            </span>
            <span className={styles.durTrack} aria-hidden="true">
              <span className={styles.durFill} style={{ width: `${Math.min(100, (row.value / top) * 100)}%` }} />
            </span>
            {row.sub ? <span className={styles.durSub}>{row.sub}</span> : null}
          </li>
        ))}
      </ol>
    </figure>
  );
}
