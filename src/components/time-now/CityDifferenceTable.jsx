/**
 * components/time-now/CityDifferenceTable.jsx
 * Server component: how far 15 reference cities (Arab capitals + the European/US
 * cities with large Arab communities) are from this city, grouped by difference,
 * with the live time there on a day/night strip, and any clock change in the
 * next 120 days.
 *
 * Mobile pattern (NN/g "don't shrink tables, restructure"; World Time Buddy
 * rows): cities sharing a difference collapse into one row (6–8 rows instead
 * of 15), the signed difference leads the row, and a 24-hour strip with a
 * "now" marker answers "is it a good time to call?". Replaces the generic
 * "how to use the time" cards on city pages (GROWTH_PLAN_2027 §8 G1).
 */
import Link from 'next/link';
import {
  buildCityDifferenceRows,
  buildPairHref,
  describeDiffVsCityAr,
  formatSignedHours,
} from '@/lib/time-now-city-differences';
import { buildTimeDifferenceSegment } from '@/lib/time-difference-links';
import ZoneNow from './ZoneNow.client';
import styles from './CityDifferenceTable.module.css';

function hoursUnitAr(diffMinutes) {
  const abs = Math.abs(diffMinutes);
  if (abs % 60 !== 0) return 'ساعة';
  const h = abs / 60;
  if (h === 1) return 'ساعة';
  if (h === 2) return 'ساعتان';
  if (h >= 3 && h <= 10) return 'ساعات';
  return 'ساعة';
}

function groupByDiff(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.diff)) groups.set(row.diff, { diff: row.diff, rows: [] });
    groups.get(row.diff).rows.push(row);
  }
  // Ahead first, then same time, then behind: east to west.
  return [...groups.values()].sort((a, b) => b.diff - a.diff);
}

function groupChanges(rows) {
  const groups = [];
  for (const row of rows) {
    if (!row.change) continue;
    let group = groups.find((g) => g.iso === row.change.iso);
    if (!group) {
      group = { iso: row.change.iso, shortDateAr: row.change.shortDateAr, items: [] };
      groups.push(group);
    }
    group.items.push(row);
  }
  return groups.sort((a, b) => a.iso.localeCompare(b.iso));
}

export function CityDifferenceTable({ cityAr, countrySlug, citySlug, timezone, nowIso }) {
  const selfSegment = buildTimeDifferenceSegment(countrySlug, citySlug);
  const rows = buildCityDifferenceRows({ timezone, nowIso, selfSegment });
  if (!cityAr || rows.length === 0) return null;

  const diffGroups = groupByDiff(rows);
  const changeGroups = groupChanges(rows);

  return (
    <section aria-labelledby="city-diff-heading" className={styles.root}>
      <div className={styles.head}>
        <h2 id="city-diff-heading" className={styles.title}>
          كم الفرق بين {cityAr} والمدن العربية والأوروبية؟
        </h2>
        <p className={styles.copy}>
          الرقم يبيّن كم تسبق المدينة {cityAr} (+) أو تتأخر عنها (−) اليوم مع التوقيت الصيفي،
          والشريط يمثّل يومها من منتصف الليل إلى منتصف الليل: النقطة هي الوقت الآن، والجزء الأخضر ساعات الدوام.
        </p>
      </div>

      <ul className={styles.groups}>
        {diffGroups.map((group) => {
          const same = group.diff === 0;
          return (
            <li key={group.diff} className={`${styles.group} ${same ? styles.groupSame : ''}`}>
              <div className={styles.offset} aria-hidden="true">
                {same ? (
                  <span className={styles.offsetSame}>نفس<br />الوقت</span>
                ) : (
                  <>
                    <bdi dir="ltr" className={styles.offsetNum}>{formatSignedHours(group.diff)}</bdi>
                    <span className={styles.offsetUnit}>{hoursUnitAr(group.diff)}</span>
                  </>
                )}
              </div>
              <div className={styles.body}>
                <p className={styles.cities}>
                  <span className="sr-only">{describeDiffVsCityAr(group.diff, cityAr)}: </span>
                  {group.rows.map((row) => (
                    <Link key={row.segment} href={buildPairHref(selfSegment, row.segment)} className={styles.cityLink}>
                      {row.nameAr}
                    </Link>
                  ))}
                </p>
                <ZoneNow tz={group.rows[0].tz} />
              </div>
            </li>
          );
        })}
      </ul>

      {changeGroups.length > 0 ? (
        <div className={styles.changes}>
          <h3 className={styles.changesTitle}>الفرق سيتغير قريباً</h3>
          <ul className={styles.changeList}>
            {changeGroups.map((group) => (
              <li key={group.iso} className={styles.changeLine}>
                <span className={styles.changeDate}>من {group.shortDateAr}</span>
                <span className={styles.changeItems}>
                  {group.items.map((row) => (
                    <span key={row.segment} className={styles.changeItem}>
                      <span>{row.nameAr}</span>
                      <bdi dir="ltr" className={styles.changeTo} aria-hidden="true">{row.change.signedAfter}</bdi>
                      <span className="sr-only">: {describeDiffVsCityAr(row.change.diffAfter, cityAr)}</span>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className={styles.note}>
        مدينتك ليست في القائمة؟{' '}
        <Link href="/time-difference" className={styles.inlineLink}>احسب الفرق مع أي مدينة</Link>
      </p>
    </section>
  );
}

export default CityDifferenceTable;
