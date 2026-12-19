import Link from 'next/link';
import styles from './CountryHijriToday.module.css';

/**
 * "Today's Hijri date in each Arab country", grouped by date so a one-day
 * difference (e.g. Morocco after an official sighting) stands out at a glance.
 * Server component; rows come from buildArabHijriToday(nowIso).
 */
export default function CountryHijriToday({ rows, headingId = 'hijri-by-country-heading', title = '', sameLead = '', diffLead = '' }) {
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const groups = [];
  for (const row of rows) {
    let g = groups.find((x) => x.hijriAr === row.hijriAr);
    if (!g) {
      g = { hijriAr: row.hijriAr, hijriDay: row.hijriDay, announced: false, countries: [] };
      groups.push(g);
    }
    g.countries.push(row);
    if (row.announced) g.announced = true;
  }
  // Majority date first, then the rest.
  groups.sort((a, b) => b.countries.length - a.countries.length);
  const allSame = groups.length === 1;

  return (
    <section className={styles.wrap} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {title || 'التاريخ الهجري اليوم في كل دولة عربية'}
      </h2>
      <p className={styles.lead}>
        {allSame
          ? (sameLead || 'كل الدول العربية على التاريخ نفسه اليوم. قد يظهر فرق يوم في أول الشهر عندما تعلن دولة بدايته برؤية الهلال.')
          : (diffLead || 'تختلف بداية الشهر الهجري بين الدول بحسب رؤية الهلال، لذلك قد يختلف تاريخ اليوم يوماً واحداً. اختر دولتك لتفاصيلها.')}
      </p>
      <ul className={styles.groups}>
        {groups.map((g) => (
          <li key={g.hijriAr} className={styles.group}>
            <p className={styles.date}>
              {g.hijriAr}
              {g.announced ? <span className={styles.note}>حسب الإعلان الرسمي لبداية الشهر</span> : null}
            </p>
            <ul className={styles.countries}>
              {g.countries.map((c) => (
                <li key={c.code}>
                  <Link href={`/date/country/${c.slug}`} className={styles.country}>
                    {c.nameAr}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
