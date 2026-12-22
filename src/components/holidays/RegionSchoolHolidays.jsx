import Link from 'next/link';

import { formatArabicCount } from '@/lib/arabic-count';

import { EventList, EventRow, StatusChip, SummerGantt, daysFromTo, inDaysAr, isoToday } from './HolidayVisuals';
import styles from './RegionSchoolHolidays.module.css';

/**
 * School holidays by region (German states, Dutch regions, French zones,
 * Belgian communities) or for a single national calendar (Turkey).
 * Server Component: every date is in the HTML; closed <details> content is
 * still indexed. Mobile-first, no tables, nothing scrolls sideways.
 *
 * regions[]: { code, slug, nameAr, nameLocal, hintAr?, next, school[], summerAr,
 *   summerStart, extras?, statewideCount? } — see germany-states.js /
 *   school-calendars.js. `extras`/`statewideCount` only for German states.
 */
export default function RegionSchoolHolidays({
  regions,
  year,
  headingId = 'school-holidays-h',
  title,
  lead,
  summerTitle,
  detailsTitle,
  detailsLead,
  noteAr,
  source,
  links,
  nowMs,
}) {
  if (!regions?.length) return null;
  const single = regions.length === 1;
  const todayIso = isoToday(nowMs ?? Date.now());

  const summerOrder = regions
    .filter((region) => region.summerAr && region.summerStart)
    .sort((a, b) => a.summerStart.localeCompare(b.summerStart));

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>{title}</h2>
      {lead ? <p className={styles.lead}>{lead}</p> : null}

      {single ? (
        <PeriodList periods={regions[0].school} todayIso={todayIso} />
      ) : (
        <>
          {new Set(summerOrder.map((r) => r.summerStart)).size > 1 ? (
            <>
              <h3 className={styles.subTitle}>{summerTitle}</h3>
              <SummerGantt rows={groupSummers(summerOrder)} todayIso={todayIso} caption={summerTitle} />
            </>
          ) : null}

          <h3 className={styles.subTitle}>{detailsTitle}</h3>
          {detailsLead ? <p className={styles.lead}>{detailsLead}</p> : null}
          <div className={styles.stateList}>
            {regions.map((region) => (
              <details key={region.code} id={`region-${region.slug}`} className={styles.state}>
                <summary className={styles.summary}>
                  <span className={styles.summaryName}>
                    {region.nameAr}{' '}
                    <span className={styles.stateDe}>{region.nameLocal}</span>
                  </span>
                  {region.hintAr ? <span className={styles.summaryNext}>{region.hintAr}</span> : null}
                  {region.next ? (
                    <span className={styles.summaryStatus}>
                      <StatusChip tone={region.next.current ? 'now' : 'next'}>
                        {region.next.current ? 'جارية الآن' : inDaysAr(daysFromTo(todayIso, region.next.start))}
                      </StatusChip>
                      <span className={styles.summaryNext}>
                        {region.next.labelAr} · {region.next.periodAr}
                      </span>
                    </span>
                  ) : null}
                </summary>

                <div className={styles.body}>
                  <h4 className={styles.blockTitle}>العطل المدرسية في الأشهر الـ12 القادمة</h4>
                  <PeriodList periods={region.school} todayIso={todayIso} />

                  {region.extras ? (
                    <>
                      <h4 className={styles.blockTitle}>
                        العطل الرسمية في {region.nameAr} {year}: {formatArabicCount(region.statewideCount, 'holiday')}
                      </h4>
                      {region.extras.length ? (
                        <>
                          <p className={styles.note}>العطل التسع العامة في كل ألمانيا، وتضيف {region.nameAr} إليها:</p>
                          <ul className={styles.extras}>
                            {region.extras.map((h) => (
                              <li key={h.key}>
                                <strong>{h.nameAr}</strong> ({h.dateAr}){h.partial ? `، ${h.noteAr}` : ''}
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <p className={styles.note}>العطل التسع العامة في كل ألمانيا فقط، دون عطل إضافية.</p>
                      )}
                    </>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </>
      )}

      {links?.length ? (
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.labelAr}</Link>
            </li>
          ))}
        </ul>
      ) : null}

      {noteAr || source ? (
        <p className={styles.disclaimer}>
          {noteAr}
          {source ? (
            <>
              {noteAr ? ' ' : ''}المصدر:{' '}
              <a href={source.url} rel="noopener" target="_blank">{source.labelAr}</a>
              {source.url2 ? (
                <>
                  {' '}و<a href={source.url2} rel="noopener" target="_blank">{source.label2Ar}</a>
                </>
              ) : null}
              {source.extraAr ? ` ${source.extraAr}` : ''}.
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}

/** Regions sharing the exact same summer dates become one Gantt row. */
function groupSummers(ordered) {
  const groups = new Map();
  for (const region of ordered) {
    const end = region.summerEnd || region.summerStart;
    const key = `${region.summerStart}|${end}`;
    if (!groups.has(key)) groups.set(key, { key, labels: [], start: region.summerStart, end, rangeAr: region.summerAr });
    groups.get(key).labels.push(region.nameAr);
  }
  return [...groups.values()];
}

function PeriodList({ periods, todayIso }) {
  if (!periods?.length) {
    return <p className={styles.note}>لم تُنشر مواعيد العام الدراسي القادم بعد.</p>;
  }
  const nextIndex = periods.findIndex((p) => !p.current);
  return (
    <EventList>
      {periods.map((p, index) => {
        const tone = p.current ? 'now' : index === nextIndex ? 'next' : 'default';
        return (
          <EventRow
            key={`${p.kind}-${p.start}`}
            tile={{ iso: p.start, tone }}
            name={p.labelAr}
            sub={p.periodAr}
            chips={[
              p.current ? <StatusChip tone="now">جارية الآن</StatusChip> : null,
              tone === 'next' ? <StatusChip tone="next">{inDaysAr(daysFromTo(todayIso, p.start))}</StatusChip> : null,
              p.days ? <StatusChip>{p.days === 1 ? 'يوم واحد' : formatArabicCount(p.days, 'day')}</StatusChip> : null,
            ]}
            note={p.noteAr}
          />
        );
      })}
    </EventList>
  );
}
