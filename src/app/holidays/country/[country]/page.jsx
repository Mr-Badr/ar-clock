import Link from 'next/link';
import { formatArabicCount, formatArabicCountGenitive } from '@/lib/arabic-count';
import { notFound } from 'next/navigation';

import AdInArticle from '@/components/ads/AdInArticle';
import AdMultiplex from '@/components/ads/AdMultiplex';
import AdTopBanner from '@/components/ads/AdTopBanner';
import CountdownTicker from '@/components/clocks/CountdownTicker';
import CountryFlag from '@/components/shared/CountryFlag';
import { EventList, EventRow, StatusChip } from '@/components/holidays/HolidayVisuals';
import HubCanadaProvinces, { buildCanadaProvincesFaq } from './HubCanadaProvinces';
import HubSchoolHolidays, { buildSchoolFaq } from './HubSchoolHolidays';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildCountryHubModel } from '@/lib/holidays/country-hub';
import { COUNTRY_HUBS, COUNTRY_HUB_SLUGS, getCountryHubBySlug } from '@/lib/holidays/country-hub-data';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { getSiteUrl } from '@/lib/site-config';

import styles from './CountryHub.module.css';

const SITE_URL = getSiteUrl();

// Search Console (3 months): Gulf searchers say "اجازات" far more than "عطل"
// (UAE 29.5k vs 5.5k impressions, Oman 28.7k vs 0, Kuwait 8.3k vs 0, Qatar
// 1.4k vs 0.4k); everywhere else "العطل الرسمية" dominates.
const IJAZAT_HUBS = new Set(['uae', 'kuwait', 'oman', 'qatar']);

// CTR test from 2026-12-20 (measure late Jan 2027): non-Muslim-majority hubs ranking
// 4–7 lead with date + weekday instead of the Hijri date nobody searches for there.
// Germany (pos 1.5, CTR 16.8%), Spain and Sweden (3.7–3.9%) keep the old snippet as control.
const GREGORIAN_SNIPPET_HUBS = new Set(['usa', 'canada', 'italy', 'uk', 'netherlands', 'belgium', 'australia', 'france', 'austria']);
const TITLE_TAILS = {
  canada: () => 'العطل الفدرالية وعطل كل مقاطعة',
  austria: (countLabel) => `${countLabel} والعطل المدرسية لكل ولاية`,
};

function hubNoun(slug) {
  return IJAZAT_HUBS.has(slug)
    ? { heading: 'الإجازات الرسمية', plural: 'إجازات', singular: 'إجازة' }
    : { heading: 'العطل الرسمية', plural: 'عطل', singular: 'عطلة' };
}

/** Arabic number–noun agreement: 3–10 take the plural, 11+ the singular. */
function countUnit(count, noun) {
  return count >= 3 && count <= 10 ? noun.plural : noun.singular;
}

export function generateStaticParams() {
  return COUNTRY_HUB_SLUGS.map((country) => ({ country }));
}

export async function generateMetadata({ params }) {
  const { country } = await params;
  const hub = getCountryHubBySlug(country);
  if (!hub) return {};
  const model = await buildCountryHubModel(country);
  const year = model?.year ?? '';
  const count = model?.stats?.officialCount || 0;
  const noun = hubNoun(hub.slug);
  const gregorianOnly = GREGORIAN_SNIPPET_HUBS.has(hub.slug);
  const calendarWords = gregorianOnly ? 'بالتاريخ ويوم الأسبوع' : 'بالميلادي والهجري';
  const title = TITLE_TAILS[hub.slug]
    ? `${noun.heading} في ${hub.nameAr} ${year}: ${TITLE_TAILS[hub.slug](`${count} ${countUnit(count, noun)}`)}`
    : count
      ? `${noun.heading} في ${hub.nameAr} ${year}: ${count} ${countUnit(count, noun)} ${calendarWords}`
      : `${noun.heading} في ${hub.nameAr} ${year}: الجدول الكامل ${calendarWords}`;
  const nextLine = model?.heroRow?.gregorianLabel
    ? ` أقربها ${model.heroRow.nameAr} في ${model.heroRow.gregorianLabel}.`
    : '';
  return buildCanonicalMetadata({
    title,
    description: `قائمة ${noun.heading} في ${hub.nameAr} ${year}${count ? ` (${count} ${countUnit(count, noun)})` : ''} ${gregorianOnly ? 'بالتاريخ ويوم الأسبوع، وأيها يلتصق بعطلة نهاية الأسبوع' : 'بالتاريخين الميلادي والهجري ومدة كل ' + noun.singular}.${nextLine} مع عداد تنازلي وتقويم للتحميل.`,
    keywords: [
      `${noun.heading} في ${hub.nameAr} ${year}`,
      `${noun.heading} في ${hub.nameAr} ${year - 1} و${year}`,
      `قائمة العطل الرسمية في ${hub.nameAr} ${year}`,
      `عطل ${hub.nameAr}`,
      `إجازات ${hub.nameAr}`,
      `العطل الرسمية في ${hub.nameAr} ${year}`,
      `جدول الإجازات الرسمية ${hub.nameAr}`,
      `إجازات ${hub.nameAr} ${year}`,
      `كم باقي على العطلة القادمة في ${hub.nameAr}`,
      `العطل الرسمية ${hub.nameAr} ${year + 1}`,
      `عدد العطل الرسمية في ${hub.nameAr}`,
      `ما العطلة الرسمية القادمة في ${hub.nameAr}`,
      `تقويم الإجازات الرسمية ${hub.nameAr}`,
      `العطل الرسمية الملتصقة بنهاية الأسبوع في ${hub.nameAr}`,
      `مواعيد الأعياد في ${hub.nameAr} ${year}`,
      ...(hub.slug === 'austria'
        ? [
            `العطل المدرسية في النمسا ${year}`,
            `عطلة المدارس في النمسا ${year}`,
            `متى تبدأ العطلة الصيفية في النمسا`,
            `العطل المدرسية في فيينا ${year}`,
            `الاعياد الرسمية في النمسا`,
          ]
        : []),
      ...(model?.canadaProvinces
        ? [
            `العطل الرسمية في كندا ${year} أونتاريو`,
            `العطل الرسمية في كيبك ${year}`,
            `العطل الرسمية في ألبرتا ${year}`,
            `العطل الرسمية في كندا حسب المقاطعة`,
          ]
        : []),
      ...(model?.germanyStates
        ? [
            `العطل المدرسية في ألمانيا ${year}`,
            `العطلة الصيفية في ألمانيا ${year}`,
            `العطل الرسمية في ألمانيا حسب الولاية`,
            `عطل المدارس في بافاريا وشمال الراين وستفاليا ${year}`,
          ]
        : model?.schoolCalendar
          ? [
              `العطل المدرسية في ${hub.nameAr} ${year}`,
              `عطلة المدارس في ${hub.nameAr} ${year}`,
              `متى عطلة المدارس في ${hub.nameAr}`,
              `العطلة الصيفية في ${hub.nameAr} ${year}`,
            ]
          : []),
    ],
    url: `${SITE_URL}/holidays/country/${hub.slug}`,
  });
}

// Hubs whose states/provinces/regions add their own holidays: the answer covers
// national holidays only and says so.
const REGIONAL_HOLIDAY_HUBS = new Set(['germany', 'usa', 'canada', 'australia', 'austria', 'spain', 'switzerland']);

/**
 * "هل غداً عطلة في <البلد>؟" — real queries (GSC 90 d: Morocco 2.3k, Syria 1.65k
 * impressions; off-day queries click at 2.35%, FINDINGS §6). Always names the
 * date, so a reader in another time zone can check it against their own day.
 */
function buildTomorrowAnswer(model) {
  const { hub, tomorrow, heroRow } = model;
  if (!tomorrow) return null;
  const noun = hubNoun(hub.slug);
  const day = `${tomorrow.weekdayAr} ${tomorrow.gregorianLabel}`;
  let lead;
  let text;
  if (tomorrow.holiday) {
    lead = 'نعم';
    text = `غداً ${day} ${noun.singular} رسمية في ${hub.nameAr}: ${tomorrow.holiday.nameAr}.`;
    if (tomorrow.holiday.isHijri) text += ' الموعد هجري وقد يتقدم أو يتأخر يوماً حسب الإعلان الرسمي لرؤية الهلال.';
  } else if (tomorrow.isWeekend) {
    lead = 'نعم، عطلة نهاية الأسبوع';
    text = `غداً ${day} من أيام نهاية الأسبوع في ${hub.nameAr} (${hub.weekendLabel})، لكنه ليس ${noun.singular} رسمية.`;
  } else {
    lead = 'لا';
    text = `غداً ${day} يوم عمل عادي في ${hub.nameAr}، ولا توجد فيه ${noun.singular} رسمية.`;
  }
  if (heroRow?.gregorianLabel && heroRow.key !== tomorrow.holiday?.key) {
    const days = typeof heroRow.daysRemaining === 'number' && heroRow.daysRemaining > 0
      ? ` (بعد ${formatArabicCountGenitive(heroRow.daysRemaining, 'day')})`
      : '';
    text += ` أقرب ${noun.singular} رسمية: ${heroRow.nameAr} يوم ${heroRow.weekdayAr} ${heroRow.gregorianLabel}${days}.`;
  }
  if (REGIONAL_HOLIDAY_HUBS.has(hub.slug)) text += ' الجواب يخص العطل الوطنية؛ بعض الولايات أو المقاطعات لها عطل إضافية.';
  return { question: `هل غداً ${noun.singular} في ${hub.nameAr}؟`, lead, text };
}

function buildFaqItems(model) {
  const { hub, year, stats, heroRow } = model;
  const tomorrowAnswer = buildTomorrowAnswer(model);
  const items = [
    ...(tomorrowAnswer ? [{ question: tomorrowAnswer.question, answer: `${tomorrowAnswer.lead}، ${tomorrowAnswer.text}` }] : []),
    {
      question: `كم عدد ${hubNoun(hub.slug).heading} في ${hub.nameAr} ${year}؟`,
      answer: `${stats.officialCount} ${stats.officialCount >= 3 && stats.officialCount <= 10 ? 'مناسبات رسمية معتمدة' : 'مناسبة رسمية معتمدة'} في ${year}، بمجموع نحو ${stats.totalDays} يوم إجازة خلال السنة (دون احتساب أيام نهاية الأسبوع الملتصقة بها). الجدول أعلاه يعرضها كاملة بالتاريخين الميلادي والهجري مع حالة كل عطلة.`,
    },
  ];
  if (heroRow?.gregorianLabel) {
    items.push({
      question: `ما العطلة الرسمية القادمة في ${hub.nameAr}؟`,
      answer: `أقرب عطلة رسمية قادمة هي ${heroRow.nameAr} بتاريخ ${heroRow.gregorianLabel}${heroRow.hijriLabel ? ` الموافق ${heroRow.hijriLabel}` : ''}${typeof heroRow.daysRemaining === 'number' ? ` — يفصلك عنها ${heroRow.daysRemaining} يوماً` : ''}. العداد أعلى الصفحة يتابعها بالثانية.`,
    });
  }
  items.push({
    question: 'هل مواعيد العطل الإسلامية في الجدول نهائية؟',
    answer:
      'مواعيد الأعياد والمناسبات الهجرية محسوبة وفق تقويم أم القرى وقد تتقدم أو تتأخر يوماً واحداً حسب ثبوت رؤية الهلال والإعلان الرسمي في كل دولة. المواعيد الميلادية الثابتة (الأيام الوطنية ورأس السنة) لا تتغير.',
  });
  items.push(...buildSchoolFaq(model, hub));
  items.push(...buildCanadaProvincesFaq(model));
  for (const extra of hub.faqExtras || []) items.push(extra);
  return items;
}

function isoLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

const WEEKDAY_AR = new Intl.DateTimeFormat('ar', { weekday: 'long' });
const DAY_MONTH_AR = new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long' });

/** "الجمعة 25 ديسمبر" — long-weekend span ends. */
function dayLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${WEEKDAY_AR.format(date)} ${DAY_MONTH_AR.format(date)}`;
}

function rowStatusChip(row, isNext) {
  if (row.status === 'passed') return <StatusChip>انتهت</StatusChip>;
  if (row.status === 'today') return <StatusChip tone="now">اليوم</StatusChip>;
  if (row.status === 'active') return <StatusChip tone="now">جارية الآن</StatusChip>;
  return (
    <StatusChip tone={isNext ? 'next' : 'info'}>
      {row.daysRemaining === 0 ? 'غداً' : `بعد ${formatArabicCountGenitive(row.daysRemaining, 'day')}`}
    </StatusChip>
  );
}

export default async function CountryHubPage({ params }) {
  const { country } = await params;
  const hub = getCountryHubBySlug(country);
  if (!hub) notFound();

  const model = await buildCountryHubModel(country);
  if (!model) notFound();

  const { year, rows, observanceRows, heroRow, liveRow, heroRemaining, stats, longWeekends } = model;
  const faqItems = buildFaqItems(model);
  const tomorrowAnswer = buildTomorrowAnswer(model);
  const firstUpcomingKey = rows.find((row) => row.status === 'upcoming')?.key;
  const otherHubs = COUNTRY_HUBS.filter((item) => item.slug !== hub.slug);
  const pagePath = `/holidays/country/${hub.slug}`;

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'المناسبات', item: `${SITE_URL}/holidays` },
        { '@type': 'ListItem', position: 3, name: `العطل الرسمية في ${hub.nameAr}`, item: `${SITE_URL}${pagePath}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `العطل الرسمية في ${hub.nameAr} ${year}`,
      itemListElement: rows
        .filter((row) => row.dateThisYear)
        .map((row, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Event',
            name: `${row.nameAr} — ${hub.nameAr}`,
            startDate: isoLocalDate(row.dateThisYear),
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            location: { '@type': 'Country', name: hub.officialNameAr },
            ...(row.eventSlug ? { url: `${SITE_URL}/holidays/${row.eventSlug}` } : {}),
          },
        })),
    },
  ];

  return (
    <main className={`bg-base ${styles.page}`} dir="rtl" lang="ar">
      <JsonLd data={schemas} />

      {/* First thing on the page, before the breadcrumb/H1 — see
          AdTopBanner.tsx v3. */}
      <AdTopBanner slotId={`top-holiday-country-${hub.code}`} />

      {/* ── Hero ── */}
      <header className={styles.hero}>
        <nav className={styles.breadcrumb} aria-label="مسار التنقل">
          <Link href="/holidays">المناسبات</Link>
          <span aria-hidden="true">‹</span>
          <span>{hub.nameAr}</span>
        </nav>
        <div className={styles.heroTop}>
          <span className={`${styles.flagChip} ${styles[`flag_${hub.accentClass}`] || ''}`} aria-hidden="true">
            <CountryFlag code={hub.code} square />
          </span>
          <h1 className={styles.h1}>{hubNoun(hub.slug).heading} في {hub.nameAr} {year}</h1>
        </div>
        <p className={styles.todayLine}>
          اليوم: {model.todayWeekdayAr} {model.todayGregorianLabel}
          {model.todayHijriLabel ? <span className={styles.todayHijri}> — {model.todayHijriLabel}</span> : null}
        </p>
        <p className={styles.intro}>{hub.intro}</p>
      </header>

      {/* ── "هل غداً عطلة؟" — direct answer ── */}
      {tomorrowAnswer ? (
        <section className={styles.tomorrow} aria-labelledby="tomorrow-h">
          <h2 id="tomorrow-h" className={styles.tomorrowQ}>{tomorrowAnswer.question}</h2>
          <p className={styles.tomorrowA}>
            <strong className={tomorrowAnswer.lead === 'لا' ? styles.tomorrowNo : styles.tomorrowYes}>
              {tomorrowAnswer.lead}
            </strong>
            {'، '}
            {tomorrowAnswer.text}
          </p>
        </section>
      ) : null}

      {/* ── Live next-holiday countdown ── */}
      <section className={styles.nextCard} aria-labelledby="next-holiday-h">
        <div className={styles.nextCardHead}>
          <h2 id="next-holiday-h" className={styles.nextCardTitle}>
            {liveRow ? 'عطلة جارية الآن' : 'العطلة الرسمية القادمة'}
          </h2>
          <span className={styles.liveDot} aria-hidden="true" />
        </div>
        {liveRow ? (
          <p className={styles.nextCardLive}>
            🎉 {liveRow.nameAr} — {liveRow.gregorianLabel}
            {liveRow.hijriLabel ? ` الموافق ${liveRow.hijriLabel}` : ''}
          </p>
        ) : null}
        {heroRow ? (
          <>
            <p className={styles.nextCardName}>
              {heroRow.eventSlug ? (
                <Link href={`/holidays/${heroRow.eventSlug}`}>{heroRow.nameAr}</Link>
              ) : (
                heroRow.nameAr
              )}
              <span className={styles.nextCardDate}>
                {' '}— {heroRow.weekdayAr} {heroRow.gregorianLabel}
                {heroRow.hijriLabel ? ` • ${heroRow.hijriLabel}` : ''}
              </span>
            </p>
            {heroRow.countdownTarget && heroRemaining ? (
              <CountdownTicker
                targetISO={heroRow.countdownTarget.toISOString()}
                initialRemaining={heroRemaining}
                eventName={`${heroRow.nameAr} — ${hub.nameAr}`}
                eventDate={heroRow.gregorianLabel || ''}
                dateAr={heroRow.gregorianLabel || ''}
                dateHijri={heroRow.hijriLabel || ''}
              />
            ) : null}
          </>
        ) : null}
      </section>

      {/* ── Stats strip ── */}
      <section className={styles.stats} aria-label="ملخص العطل">
        <div className={styles.statItem}>
          <span className={styles.statChip} aria-hidden="true">📅</span>
          <div><strong>{stats.officialCount}</strong><span>عطلة رسمية</span></div>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statChip} aria-hidden="true">🌴</span>
          <div><strong>{stats.totalDays}</strong><span>يوم إجازة تقريباً</span></div>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statChip} aria-hidden="true">⏳</span>
          <div><strong>{stats.remainingCount}</strong><span>{model.rollover ? `في عام ${year}` : 'متبقية هذا العام'}</span></div>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statChip} aria-hidden="true">🛌</span>
          <div><strong>{stats.weekendLabel}</strong><span>نهاية الأسبوع</span></div>
        </div>
      </section>

      {/* ── Year timeline ── */}
      <section className={styles.section} aria-labelledby="calendar-h">
        <h2 id="calendar-h" className={styles.sectionTitle}>جدول العطل الرسمية {year} بالميلادي والهجري</h2>
        <p className={styles.sectionLead}>
          كل صف يعرض التاريخ الميلادي والهجري والمدة وحالة العطلة الآن. اضغط على اسم العطلة لصفحة العد
          التنازلي والتفاصيل الكاملة.
        </p>
        <EventList framed>
          {rows.map((row) => {
            const live = row.status === 'today' || row.status === 'active';
            const isNext = row.key === firstUpcomingKey;
            return (
              <EventRow
                key={row.key}
                headingLevel={3}
                passed={row.status === 'passed'}
                tile={{ day: row.dayNumber ?? '—', month: row.monthNameAr ?? '', weekday: row.weekdayAr, tone: live ? 'now' : isNext ? 'next' : 'default' }}
                name={row.eventSlug ? <Link href={`/holidays/${row.eventSlug}`}>{row.nameAr}</Link> : row.nameAr}
                sub={row.hijriLabel}
                chips={[
                  rowStatusChip(row, isNext),
                  row.durationLabel ? <StatusChip>{row.durationLabel}</StatusChip> : null,
                  row.longWeekend && row.status !== 'passed' ? (
                    <StatusChip tone="bonus">{`راحة متصلة ${formatArabicCountGenitive(row.longWeekend.totalDays, 'day')}`}</StatusChip>
                  ) : null,
                  row.isHijri && row.status !== 'passed' ? <StatusChip tone="moon">حسب رؤية الهلال</StatusChip> : null,
                ]}
                note={row.note}
              />
            );
          })}
        </EventList>
        <p className={styles.disclaimer}>
          المواعيد الهجرية محسوبة وفق تقويم أم القرى وهي تقديرية — قد تتقدم أو تتأخر يوماً حسب رؤية
          الهلال والإعلان الرسمي. {hub.sourceNote}
        </p>
        <a className={styles.icsButton} href={`${pagePath}/calendar.ics`} download={`holidays-${hub.slug}-${year}.ics`}>
          ⬇️ تحميل التقويم لهاتفك (ملف iCal)
        </a>
      </section>

      {/* ── Long weekends ── */}
      {longWeekends.length > 0 ? (
        <section className={styles.section} aria-labelledby="bridges-h">
          <h2 id="bridges-h" className={styles.sectionTitle}>عطل تلتصق بنهاية الأسبوع — خطط لها مبكراً</h2>
          <p className={styles.sectionLead}>
            هذه العطل تتصل بنهاية الأسبوع ({hub.weekendLabel})، فتحصل على راحة متتالية دون أن تأخذ أي يوم من رصيد إجازاتك.
          </p>
          <EventList framed>
            {longWeekends.map((row) => (
              <EventRow
                key={`bridge-${row.key}`}
                tile={{ day: row.dayNumber, month: row.monthNameAr, weekday: row.weekdayAr }}
                name={row.nameAr}
                sub={`من ${dayLabel(row.longWeekend.blockStart)} إلى ${dayLabel(row.longWeekend.blockEnd)}`}
                chips={[<StatusChip tone="bonus">{`راحة متصلة ${formatArabicCountGenitive(row.longWeekend.totalDays, 'day')}`}</StatusChip>]}
              />
            ))}
          </EventList>
        </section>
      ) : null}

      {/* ── Observances (NOT days off) ── */}
      {observanceRows.length > 0 ? (
        <section className={styles.section} aria-labelledby="observances-h">
          <h2 id="observances-h" className={styles.sectionTitle}>مناسبات وطنية ليست إجازة رسمية</h2>
          <p className={styles.sectionLead}>
            أكثر ما يخلط فيه الباحثون: هذه المناسبات يُحتفى بها رسمياً لكن الدوام فيها مستمر.
          </p>
          <EventList framed>
            {observanceRows.map((row) => (
              <EventRow
                key={`obs-${row.key}`}
                tile={{ day: row.dayNumber ?? '—', month: row.monthNameAr ?? '', weekday: row.weekdayAr }}
                name={row.eventSlug ? <Link href={`/holidays/${row.eventSlug}`}>{row.nameAr}</Link> : row.nameAr}
                sub={row.approximate ? 'موعد تقريبي' : null}
                chips={[<StatusChip>ليست إجازة، الدوام مستمر</StatusChip>]}
                note={row.note}
              />
            ))}
          </EventList>
        </section>
      ) : null}

      <HubSchoolHolidays model={model} hub={hub} />
      <HubCanadaProvinces model={model} />

      <AdInArticle slotId={`mid-holiday-country-${hub.code}`} />

      {/* ── FAQ ── */}
      <section className={styles.section} aria-labelledby="faq-h">
        <h2 id="faq-h" className={styles.sectionTitle}>أسئلة شائعة عن العطل الرسمية في {hub.nameAr}</h2>
        <div className={styles.faqList}>
          {faqItems.map((item, index) => (
            <details key={item.question} className={styles.faqItem} open={index === 0}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Other hubs ── */}
      <section className={styles.section} aria-labelledby="other-h">
        <h2 id="other-h" className={styles.sectionTitle}>العطل الرسمية في دول أخرى</h2>
        <div className={styles.hubLinks}>
          {otherHubs.map((item) => (
            <Link key={item.slug} href={`/holidays/country/${item.slug}`} className={styles.hubLink}>
              <CountryFlag code={item.code} /> العطل الرسمية في {item.nameAr}
            </Link>
          ))}
          <Link href="/holidays" className={styles.hubLink}>
            <span aria-hidden="true">🗓️</span> كل المناسبات والأعياد
          </Link>
          {['sa', 'ae', 'kw', 'qa', 'bh', 'om'].includes(hub.code) ? (
            <Link href="/tools/gulf-finance/gulf-pay-dates" className={styles.hubLink}>
              <span aria-hidden="true">💰</span> جدول رواتب الخليج
            </Link>
          ) : null}
        </div>
      </section>

      <AdMultiplex slotId={`multiplex-holiday-country-${hub.code}`} />
    </main>
  );
}
