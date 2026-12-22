import Link from 'next/link';

import { formatArabicCount } from '@/lib/arabic-count';

import { CountBars, EventList, EventRow, StatusChip, daysFromTo, inDaysAr, isoToday } from './HolidayVisuals';
import styles from './RegionSchoolHolidays.module.css';

/**
 * Statutory holidays by province/territory (Canada). Server Component: every
 * date is in the HTML (closed <details> content is still indexed). Count
 * comparison as bars, each region's year as calendar tiles with now/next/
 * passed status. Mobile-first, nothing scrolls sideways. Data: canada-provinces.js.
 */
export default function RegionPublicHolidays({
  regions,
  year,
  headingId = 'region-holidays-h',
  title,
  lead,
  countTitle,
  detailsTitle,
  detailsLead,
  noteAr,
  sources,
  nowMs,
}) {
  if (!regions?.length) return null;
  const todayIso = isoToday(nowMs ?? Date.now());
  const byCount = [...regions].filter((r) => !r.federal).sort((a, b) => b.count - a.count);

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>{title}</h2>
      {lead ? <p className={styles.lead}>{lead}</p> : null}

      <h3 className={styles.subTitle}>{countTitle}</h3>
      <CountBars
        rows={byCount.map((region) => ({
          key: region.code,
          label: region.nameAr,
          sub: region.nameLocal,
          value: region.count,
          valueAr: formatArabicCount(region.count, 'holiday'),
          href: `#region-${region.slug}`,
        }))}
      />

      <h3 className={styles.subTitle}>{detailsTitle}</h3>
      {detailsLead ? <p className={styles.lead}>{detailsLead}</p> : null}
      <div className={styles.stateList}>
        {regions.map((region) => {
          const nextIndex = region.holidays.findIndex((h) => !h.passed);
          return (
            <details key={region.code} id={`region-${region.slug}`} className={styles.state}>
              <summary className={styles.summary}>
                <span className={styles.summaryName}>
                  {region.nameAr}{' '}
                  <span className={styles.stateDe} lang="en">{region.nameLocal}</span>
                </span>
                <span className={styles.summaryNext}>{region.hintAr}</span>
                {region.next ? (
                  <span className={styles.summaryStatus}>
                    <StatusChip tone={region.next.isToday ? 'now' : 'next'}>
                      {region.next.isToday ? 'اليوم' : inDaysAr(daysFromTo(todayIso, region.next.iso))}
                    </StatusChip>
                    <span className={styles.summaryNext}>
                      {region.next.nameAr} · {region.next.dateAr}
                    </span>
                  </span>
                ) : null}
              </summary>

              <div className={styles.body}>
                <h4 className={styles.blockTitle}>
                  العطل الرسمية في {region.nameAr} {year}: {formatArabicCount(region.count, 'holiday')}
                </h4>
                <EventList>
                  {region.holidays.map((h, index) => {
                    const tone = h.isToday ? 'now' : index === nextIndex ? 'next' : 'default';
                    return (
                      <EventRow
                        key={h.key}
                        tile={{ iso: h.iso, tone }}
                        passed={h.passed}
                        name={h.eventSlug ? <Link href={`/holidays/${h.eventSlug}`}>{h.nameAr}</Link> : h.nameAr}
                        sub={h.dateAr}
                        chips={[
                          h.isToday ? <StatusChip tone="now">اليوم</StatusChip> : null,
                          tone === 'next' ? <StatusChip tone="next">{inDaysAr(daysFromTo(todayIso, h.iso))}</StatusChip> : null,
                          h.passed ? <StatusChip>انتهت</StatusChip> : null,
                        ]}
                        note={h.noteAr}
                      />
                    );
                  })}
                </EventList>
                {region.notStatutory.length ? (
                  <p className={styles.note}>
                    ليست عطلاً رسمية مدفوعة في {region.nameAr}: {region.notStatutory.join('، ')}. قد يمنحها صاحب عملك أو عقدك، لكن القانون لا يلزمه بها.
                  </p>
                ) : null}
                {region.noteAr ? <p className={styles.note}>{region.noteAr}</p> : null}
              </div>
            </details>
          );
        })}
      </div>

      {noteAr || sources?.length ? (
        <p className={styles.disclaimer}>
          {noteAr}
          {sources?.length ? (
            <>
              {noteAr ? ' ' : ''}المصادر الرسمية:{' '}
              {sources.map((source, index) => (
                <span key={source.url}>
                  {index ? '، ' : ''}
                  <a href={source.url} rel="noopener" target="_blank">{source.labelAr}</a>
                </span>
              ))}
              .
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
