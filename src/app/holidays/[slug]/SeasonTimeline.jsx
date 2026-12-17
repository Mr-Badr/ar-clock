import Link from 'next/link';
import { buildRamadanSeasonTimeline, RAMADAN_SEASON_SLUGS } from '@/lib/holidays/season-timeline';
import styles from './SeasonTimeline.module.css';

function stripYear(label) {
  return String(label || '').replace(/\s*\d{4}\s*$/, '');
}

/**
 * Ramadan-season key dates (Sha'ban → Eid), server-rendered.
 * Renders nothing for slugs outside the season or if the conversion fails.
 */
export default function SeasonTimeline({ slug, hijriYear }) {
  if (!RAMADAN_SEASON_SLUGS.includes(slug)) return null;
  const rows = buildRamadanSeasonTimeline(hijriYear);
  if (rows.length === 0) return null;
  // Drop the Gregorian year only when every row falls in the same year.
  const spansYears = rows[0].iso.slice(0, 4) !== rows[rows.length - 1].iso.slice(0, 4);
  const dayLabel = (label) => (spansYears ? label : stripYear(label));

  return (
    <section className={styles.section} aria-labelledby="season-timeline-h">
      <h2 id="season-timeline-h" className={styles.title}>
        مواعيد موسم رمضان {hijriYear} هـ
      </h2>
      <p className={styles.lead}>
        من بداية شعبان إلى عيد الفطر، وكل ليلة مذكورة تبدأ مع غروب شمس اليوم المكتوب.
      </p>

      <ol className={styles.list}>
        {rows.map((row) => {
          const isCurrent = row.slug === slug;
          const titleNode = row.slug && !isCurrent ? (
            <Link href={`/holidays/${row.slug}`} className={styles.titleLink}>
              {row.title}
            </Link>
          ) : (
            row.title
          );

          return (
            <li
              key={row.key}
              className={isCurrent ? `${styles.item} ${styles.itemCurrent}` : styles.item}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <span className={row.evening ? `${styles.dot} ${styles.dotEvening}` : styles.dot} aria-hidden="true" />
              <div className={styles.date}>
                <time dateTime={row.iso} className={styles.greg}>
                  <span className={styles.weekday}>
                    {row.evening ? `مساء ${row.weekday}` : row.weekday}
                  </span>{' '}
                  <span className={styles.day}>{dayLabel(row.dateLabel)}</span>
                </time>
                <span className={styles.hijri}>{row.hijriLabel}</span>
              </div>
              <div className={styles.body}>
                <p className={styles.itemTitle}>
                  {titleNode}
                  {isCurrent && <span className={styles.currentTag}>هذه الصفحة</span>}
                </p>
                <p className={styles.note}>{row.note}</p>
                {row.extraLink && (
                  <Link href={row.extraLink.href} className={styles.extraLink}>
                    {row.extraLink.label}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className={styles.footer}>
        <p className={styles.method}>
          المواعيد محسوبة بتقويم أم القرى، وقد يتقدم أي منها أو يتأخر يوماً في بلدك حسب ثبوت الهلال.
        </p>
        <nav className={styles.jump} aria-label="انتقل داخل الصفحة">
          <a href="#country-h" className={styles.jumpLink}>الموعد في بلدك</a>
          <a href="#faq-h" className={styles.jumpLink}>الأسئلة الشائعة</a>
        </nav>
      </div>
    </section>
  );
}
