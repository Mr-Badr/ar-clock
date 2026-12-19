/**
 * components/date/UpcomingOccasions.jsx
 * "What's next" on today-date pages: the next Islamic occasions with days left,
 * each row linking to its countdown page. Server component; rows from
 * getUpcomingIslamicOccasions(todayIso). Days-left number leads the row so the
 * list scans at 390 px; no cards, one hairline between rows.
 */
import Link from 'next/link';
import { daysLeftLabelAr } from '@/lib/upcoming-islamic-occasions';
import styles from './UpcomingOccasions.module.css';

function unitAr(n) {
  if (n === 1) return 'يوم';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return 'أيام';
  return 'يوماً';
}

export default function UpcomingOccasions({ rows, title = '', lead = '', headingId = 'upcoming-occasions-heading' }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return (
    <section className={styles.wrap} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>{title || 'المناسبات الإسلامية القادمة'}</h2>
      {lead ? <p className={styles.lead}>{lead}</p> : null}
      <ol className={styles.list}>
        {rows.map((row) => (
          <li key={row.slug} className={styles.row}>
            <span className={styles.days} aria-hidden="true">
              <span className={styles.daysNum}>{row.daysLeft}</span>
              <span className={styles.daysUnit}>{unitAr(row.daysLeft)}</span>
            </span>
            <span className={styles.body}>
              <Link href={`/holidays/${row.slug}`} className={styles.name}>
                كم باقي على {row.nameAr}؟
              </Link>
              <span className={styles.meta}>
                <span className="sr-only">{daysLeftLabelAr(row.daysLeft)}: </span>{row.weekdayAr} {row.gregorianAr} · {row.hijriAr}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className={styles.note}>المواعيد حسب تقويم أم القرى، وقد تختلف يوماً حسب رؤية الهلال في بلدك.</p>
    </section>
  );
}
