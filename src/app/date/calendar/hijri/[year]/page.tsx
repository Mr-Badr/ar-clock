import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { DateBreadcrumb, buildBreadcrumbJsonLd } from '@/components/date/DateBreadcrumb';
import { HijriYearlyCalendar } from '@/components/date/HijriYearlyCalendar';
import { SiteFaqAccordion } from '@/components/shared/SiteFaqAccordion';
import { SiteDotLinkList } from '@/components/shared/SiteDotLinkList';
import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import { Calendar, CalendarDays, ArrowLeftRight } from 'lucide-react';
import { convertDate, getHijriMonthDays } from '@/lib/date-adapter';
import { GREGORIAN_MONTHS_AR, HIJRI_MONTHS_AR } from '@/lib/constants';
import { BASE_ISLAMIC_EVENTS } from '@/lib/islamic-holidays';
import { getCachedNowIso } from '@/lib/date-utils';
import { isSeoIndexableHijriCalendarYear } from '@/lib/seo/date-indexing';
import { getSiteUrl } from '@/lib/site-config';
import { logger, serializeError } from '@/lib/logger';

const BASE_URL = getSiteUrl();
const PAGE_KEYWORDS = [
  'تقويم هجري',
  'تقويم أم القرى',
  'تقويم هجري ميلادي',
  'السنة الهجرية',
  'رمضان والعيد',
  'تقويم ذي الحجة',
  'تحويل هجري إلى ميلادي',
  'أيام السنة الهجرية',
] as const;

type MonthLink = {
  label: string;
  href: string;
  days: number;
};

type SourceLink = {
  label: string;
  description: string;
  href: string;
};

type HijriYearEvent = {
  label: string;
  hijriDate: string;
  gregorianDate: string;
  href: string;
  note: string;
};

const HIJRI_YEAR_SOURCE_LINKS: SourceLink[] = [
  {
    label: 'تقويم أم القرى',
    description: 'مرجع شائع للتقويم الهجري المدني الذي تعتمد عليه هذه الصفحة في حساب الأيام.',
    href: 'https://www.ummulqura.org.sa/Index.aspx',
  },
  {
    label: 'Unicode CLDR',
    description: 'يوضح اختلاف أنواع التقويم الإسلامي في الأنظمة الرقمية ولماذا قد تتباين النتائج.',
    href: 'https://cldr.unicode.org/development/development-process/design-proposals/islamic-calendar-types',
  },
  {
    label: 'Britannica - Islamic calendar',
    description: 'خلفية موثوقة عن التقويم الهجري القمري وطبيعة السنة الأقصر من الميلادية.',
    href: 'https://www.britannica.com/topic/Islamic-calendar',
  },
  {
    label: 'ISO 8601',
    description: 'مرجع لتنسيق التاريخ الميلادي الرقمي عند مشاركة المقابل الميلادي.',
    href: 'https://www.iso.org/iso-8601-date-and-time-format.html',
  },
];

function padDatePart(value: number): string {
  return String(value).padStart(2, '0');
}

function buildHijriYearKeywords(year: string): string[] {
  return [
    `تقويم ${year} هجري`,
    `تقويم ${year} هـ`,
    `تقويم أم القرى ${year}`,
    `${year} هجري كم ميلادي`,
    `رمضان ${year}`,
    `عيد الفطر ${year}`,
    `عيد الأضحى ${year}`,
    `شهور ${year} هجري`,
    ...PAGE_KEYWORDS,
  ];
}

function buildEventNote(eventType: string): string {
  if (eventType === 'holiday') {
    return 'مناسبة رئيسية؛ استخدمها للتخطيط المبكر ثم راجع إعلان بلدك الرسمي.';
  }

  if (eventType === 'sacred_month_start') {
    return 'بداية شهر له مكانة خاصة، ومفيد لمتابعة المواسم الدينية.';
  }

  return 'موعد ديني أو اجتماعي يساعدك على فهم موضع اليوم داخل السنة.';
}

async function getCurrentHijriYear(): Promise<number> {
  const now = new Date(await getCachedNowIso());
  const isoNow = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;

  try {
    return convertDate({
      date: isoNow,
      toCalendar: 'hijri',
      method: 'umalqura',
    }).year;
  } catch {
    return 1447;
  }
}

function buildHijriYearEvents(year: number): HijriYearEvent[] {
  const events: HijriYearEvent[] = [];

  for (const event of BASE_ISLAMIC_EVENTS) {
    try {
      const gregorian = convertDate({
        date: `${year}-${padDatePart(event.hijriMonth)}-${padDatePart(event.hijriDay)}`,
        toCalendar: 'gregorian',
        method: 'umalqura',
      });

      events.push({
        label: event.nameAr,
        hijriDate: `${event.hijriDay} ${HIJRI_MONTHS_AR[event.hijriMonth - 1]} ${year} هـ`,
        gregorianDate: `${gregorian.dayNameAr} ${gregorian.day} ${gregorian.monthNameAr} ${gregorian.year}`,
        href: `/date/hijri/${year}/${padDatePart(event.hijriMonth)}/${padDatePart(event.hijriDay)}`,
        note: buildEventNote(event.type),
      });
    } catch {
      continue;
    }
  }

  return events;
}

export async function generateStaticParams() {
  const now = new Date(await getCachedNowIso());
  const isoNow = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;

  let currentHijriYear = 1447;
  try {
    const h = convertDate({ date: isoNow, toCalendar: 'hijri', method: 'umalqura' });
    currentHijriYear = h.year;
  } catch (error) {
    logger.warn('date-hijri-calendar-static-params-current-year-failed', {
      error: serializeError(error),
      date: isoNow,
      method: 'umalqura',
      toCalendar: 'hijri',
    });
  }

  // Cover current ±10 years so that historically-indexed pages (e.g. 1441
  // which is 2019-2020 and still crawled by Google) are pre-built at deploy
  // time rather than relying on on-demand rendering which is more fragile.
  const params = [];
  for (let y = currentHijriYear - 10; y <= currentHijriYear + 10; y++) {
    // Skip years outside the UmalQura adapter's supported range.
    if (y < 1343 || y > 1500) continue;
    params.push({ year: String(y) });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string }>;
}): Promise<Metadata> {
  const { year } = await params;

  if (!year.match(/^\d{4}$/)) {
    notFound();
  }

  const numericYear = parseInt(year, 10);
  if (numericYear < 1343 || numericYear > 1500) {
    notFound();
  }

  const currentHijriYear = await getCurrentHijriYear();
  const isIndexableYear = isSeoIndexableHijriCalendarYear(numericYear, currentHijriYear);

  return {
    title: `تقويم ${year} هجري كامل بالميلادي | أم القرى`,
    description: `تقويم ${year} هـ كامل بالعربية وفق أم القرى، مع الشهور والأيام والمقابل الميلادي ومواعيد رمضان والعيد وذي الحجة وروابط مباشرة لكل يوم.`,
    keywords: buildHijriYearKeywords(year),
    alternates: { canonical: `${BASE_URL}/date/calendar/hijri/${year}` },
    robots: {
      index: isIndexableYear,
      follow: true,
      googleBot: {
        index: isIndexableYear,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
      },
    },
    openGraph: {
      title: `تقويم ${year} هجري كامل بالميلادي | ميقاتنا`,
      description: `افتح عام ${year} هـ كاملاً: الشهور، الأيام، المقابل الميلادي، والمناسبات الهجرية المهمة.`,
      url: `${BASE_URL}/date/calendar/hijri/${year}`,
      locale: 'ar_SA',
    },
    twitter: {
      card: 'summary_large_image',
      title: `تقويم ${year} هجري كامل`,
      description: `تقويم أم القرى لعام ${year} هـ مع المقابل الميلادي وروابط كل يوم.`,
    },
  };
}

export default async function HijriCalendarPage({
  params,
}: {
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;

  if (!year.match(/^\d{4}$/)) notFound();
  const y = parseInt(year, 10);

  if (y < 1343 || y > 1500) notFound();

  const now = new Date(await getCachedNowIso());
  const currentHijriYear = await getCurrentHijriYear();
  const monthLengths = Array.from({ length: 12 }, (_, index) => getHijriMonthDays(y, index + 1));
  const totalDays = monthLengths.reduce((sum, days) => sum + days, 0);

  let firstGregorianLabel = 'غير متاح';
  let lastGregorianLabel = 'غير متاح';
  let firstGregorianYear = 2026;
  let lastGregorianYear = 2026;
  try {
    const firstGregorian = convertDate({
      date: `${y}-01-01`,
      toCalendar: 'gregorian',
      method: 'umalqura',
    });
    const lastGregorian = convertDate({
      date: `${y}-12-${String(monthLengths[11]).padStart(2, '0')}`,
      toCalendar: 'gregorian',
      method: 'umalqura',
    });

    firstGregorianLabel = `${firstGregorian.day} ${GREGORIAN_MONTHS_AR[firstGregorian.month - 1]} ${firstGregorian.year}`;
    lastGregorianLabel = `${lastGregorian.day} ${GREGORIAN_MONTHS_AR[lastGregorian.month - 1]} ${lastGregorian.year}`;
    firstGregorianYear = firstGregorian.year;
    lastGregorianYear = lastGregorian.year;
  } catch {
    // Keep graceful fallbacks for unsupported years.
  }

  const monthLinks: MonthLink[] = HIJRI_MONTHS_AR.map((monthName, index) => ({
    label: monthName,
    href: `/date/hijri/${y}/${padDatePart(index + 1)}/01`,
    days: monthLengths[index],
  }));
  const keyEvents = buildHijriYearEvents(y);

  const faqItems = [
    {
      question: `ما هو التقويم الهجري لعام ${y}؟`,
      answer: `التقويم الهجري لعام ${y} هـ هو عرض كامل للشهور القمرية من محرم إلى ذي الحجة، مع المقابل الميلادي لكل يوم وفق أم القرى. يفيدك عندما تريد رؤية السنة كاملة قبل اختيار رمضان أو العيد أو يوم هجري محدد.`,
    },
    {
      question: `هل يعتمد هذا التقويم على أم القرى؟`,
      answer: `نعم، هذا التقويم مبني على تقويم أم القرى المستخدم على نطاق واسع في السعودية ودول الخليج. قد يظهر اختلاف بيوم واحد في بعض البلدان أو الجهات التي تعتمد إعلاناً محلياً لبداية الشهور.`,
    },
    {
      question: `ما المدى الميلادي الذي يغطيه عام ${y} هـ؟`,
      answer: `عام ${y} هـ يمتد تقريباً من ${firstGregorianLabel} إلى ${lastGregorianLabel}. يبدأ العام الهجري وينتهي داخل نطاق ميلادي مختلف لأن التقويم الهجري أقصر من السنة الميلادية بنحو 10 إلى 11 يوماً.`,
    },
    {
      question: `كيف أستخدم تقويم ${y} الهجري للتحويل إلى ميلادي؟`,
      answer: `استخدم تقويم ${y} الهجري بالانتقال إلى الشهر ثم اليوم الذي تبحث عنه، وستصل مباشرة إلى صفحة التاريخ الهجري التفصيلية. هناك ستجد التاريخ الميلادي الموافق ومسارات التحويل بين الطريقتين.`,
    },
    {
      question: `ما أهم المناسبات داخل عام ${y} هـ؟`,
      answer: `تظهر في هذه الصفحة مواعيد مثل بداية رمضان، عيد الفطر، يوم عرفة، عيد الأضحى، ورأس السنة الهجرية عند توفرها داخل تقويم أم القرى. استخدمها للتخطيط المبكر ثم راجع الإعلان المحلي عند الاعتماد الرسمي.`,
    },
    {
      question: `هل يمكن أن يختلف رمضان ${y} هـ أو العيد بيوم؟`,
      answer: `نعم، قد يحدث اختلاف محدود بين البلدان بسبب الرؤية المحلية للهلال أو طريقة الحساب. لذلك تعرض الصفحة حساب أم القرى بوضوح، لكنها لا تغني عن إعلان الجهة الرسمية في بلدك.`,
    },
  ];

  const breadcrumb = [
    { label: 'الرئيسية', href: '/' },
    { label: 'التاريخ', href: '/date' },
    { label: 'التقويم الهجري', href: '/date/calendar/hijri' },
    { label: `عام ${year} هـ` },
  ];

  const breadcrumbSchema = buildBreadcrumbJsonLd(breadcrumb, BASE_URL);
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `التقويم الهجري لعام ${year}`,
    description: `تقويم أم القرى لعام ${year} هـ مع الشهور والأيام والمقابل الميلادي الكامل.`,
    url: `${BASE_URL}/date/calendar/hijri/${year}`,
    inLanguage: 'ar',
    about: [
      `تقويم ${year} هجري`,
      'تقويم أم القرى',
      'رمضان والعيد',
      'تحويل التاريخ الهجري',
    ],
  };
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `شهور عام ${year} هـ`,
    itemListElement: monthLinks.map((month, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: `${month.label} ${year} هـ`,
      url: `${BASE_URL}${month.href}`,
    })),
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `طريقة استخدام تقويم ${year} هـ`,
    description: `خطوات عملية لاستخدام تقويم ${year} هـ في معرفة الشهر واليوم والمقابل الميلادي.`,
    step: [
      {
        '@type': 'HowToStep',
        name: 'راجع نطاق السنة',
        text: `ابدأ بقراءة النطاق الميلادي لعام ${year} هـ من ${firstGregorianLabel} إلى ${lastGregorianLabel}.`,
      },
      {
        '@type': 'HowToStep',
        name: 'اختر الشهر الهجري',
        text: 'افتح الشهر المطلوب من روابط الشهور أو من شبكة التقويم السنوي.',
      },
      {
        '@type': 'HowToStep',
        name: 'افتح صفحة اليوم',
        text: 'اضغط على اليوم المطلوب لمعرفة المقابل الميلادي والتفاصيل قبل مشاركة الموعد.',
      },
    ],
  };

  return (
    <>
      <JsonLd data={[breadcrumbSchema, webPageSchema, itemListSchema, faqSchema, howToSchema]} />
      <AdLayoutWrapper>
        <main className="content-col pt-24 pb-20 mt-12">
          {/* First thing on the page, before the breadcrumb/H1 — see AdTopBanner.tsx v3. */}
          <AdTopBanner slotId={`top-date-calendar-hijri-${year}`} slotKey="topDateBanner" />

          <DateBreadcrumb items={breadcrumb} />

          <section className="date-hero-panel date-hero-panel--single mb-12">
            <div className="date-hero-main">
              <p className="date-kicker m-0">تقويم أم القرى السنوي</p>
              <h1 className="date-hero-title text-accent-alt">
                التقويم الهجري لعام {year} هـ
              </h1>
              <p className="date-hero-gregorian">
                {totalDays} يوماً، يمتد تقريباً من {firstGregorianLabel} إلى <strong>{lastGregorianLabel}</strong> ميلادي
              </p>
              <p className="date-hero-copy">
                تقويم {year} هـ يعرض لك السنة الهجرية كاملة من محرم إلى ذي الحجة، مع المقابل الميلادي لكل يوم وفق أم القرى. استخدمه إذا كنت تريد معرفة رمضان، العيد، الحج، بداية شهر، أو تحويل يوم هجري إلى ميلادي دون أن تبحث شهراً بشهر.
              </p>
              <div className="date-hero-quick-actions">
                <Link
                  href={`/date/calendar/hijri/${y - 1}`}
                  className="date-quick-action"
                  rel={isSeoIndexableHijriCalendarYear(y - 1, currentHijriYear) ? undefined : 'nofollow'}
                >
                  → عام {y - 1} هـ
                </Link>
                <Link
                  href={`/date/calendar/hijri/${y + 1}`}
                  className="date-quick-action"
                  rel={isSeoIndexableHijriCalendarYear(y + 1, currentHijriYear) ? undefined : 'nofollow'}
                >
                  عام {y + 1} هـ ←
                </Link>
              </div>
            </div>
          </section>

          <section className="date-stat-grid date-stat-grid--facts mb-8">
            {[
              { label: 'عدد أيام السنة', value: `${totalDays} يوماً` },
              { label: 'بداية العام', value: `1 محرم ${y} هـ` },
              { label: 'نهاية العام', value: `${monthLengths[11]} ذو الحجة ${y} هـ` },
              { label: 'النطاق الميلادي', value: `${firstGregorianLabel} إلى ${lastGregorianLabel}` },
            ].map((fact) => (
              <div key={fact.label} className="date-stat-item">
                <div className="date-stat-value">{fact.value}</div>
                <div className="date-stat-label">{fact.label}</div>
              </div>
            ))}
          </section>

          <section className="mb-12">
            <HijriYearlyCalendar year={y} now={now} />
          </section>

          {/* One in-article ad right after the 12-month grid (the page had none). */}
          <AdInArticle slotId={`mid-date-calendar-hijri-${year}`} />

          {keyEvents.length > 0 && (
            <section className="date-section max-w-3xl" aria-labelledby="hijri-calendar-events-heading">
              <h2 id="hijri-calendar-events-heading" className="date-section-title">
                مناسبات هجرية بارزة في عام {year} هـ
              </h2>
              <p className="date-editorial-copy mb-4">
                هذه المواعيد محسوبة وفق أم القرى. استخدمها لفهم موضع رمضان والعيد والحج داخل السنة الميلادية، ثم راجع إعلان بلدك عند الاعتماد الرسمي.
              </p>
              <div className="date-detail-list">
                {keyEvents.map((event) => (
                  <Link key={event.href} href={event.href} className="date-detail-row">
                    <span className="date-detail-label">{event.label}</span>
                    <span className="date-detail-value">
                      {event.hijriDate} · {event.gregorianDate} · {event.note}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Plain text + chip list — no bordered panel (DESIGN.md Law 4). */}
          <section className="date-section max-w-3xl">
            <h2 className="date-section-title">شهور عام {year} الهجري</h2>
            <p className="date-editorial-copy mb-4">
              انتقل مباشرة إلى بداية أي شهر هجري من شهور سنة {year} هـ، ثم اختر اليوم المطلوب لمعرفة مقابله بالتقويم الميلادي أو للوصول إلى صفحة التاريخ التفصيلية.
            </p>
            <div className="flex flex-wrap gap-2">
              {monthLinks.map((month) => (
                <Link key={month.href} href={month.href} className="chip">
                  {month.label} · {month.days} يوم
                </Link>
              ))}
            </div>
          </section>

          <section className="date-section max-w-3xl">
            <h2 className="date-section-title">لماذا قد يختلف التاريخ الهجري بين الدول؟</h2>
            <p className="date-editorial-copy m-0">
              هذا التقويم مبني على أم القرى، المعتمد في السعودية ودول الخليج. الدول التي تبدأ الشهر برؤية الهلال، مثل المغرب ومصر، قد تتقدم أو تتأخر يوماً، لذلك راجع إعلان بلدك قبل اعتماد مناسبة أو إجازة.
            </p>
          </section>

          {/* FAQ — the one pattern used everywhere (owner, 2026-08-13: "FAQ should always
              be like the FAQ in tools pages"). */}
          <section className="date-section max-w-3xl">
            <h2 className="date-section-title">أسئلة قبل استخدام تقويم {year} هـ في التخطيط</h2>
            <SiteFaqAccordion items={faqItems} />
          </section>

          {/* Related pages — small, clean, unique CARDS (owner, 2026-08-13), not a list. */}
          <section className="date-section max-w-3xl">
            <SiteRelatedCardGrid
              heading={`بعد تقويم ${year} هـ: افتح التحويل أو السنة الميلادية الموافقة`}
              headingId="hijri-calendar-next-paths-heading"
              items={[
                { href: '/date', label: 'صفحة التاريخ الرئيسية', Icon: Calendar },
                { href: '/date/converter', label: 'محول التاريخ', Icon: ArrowLeftRight },
                { href: '/date/gregorian-to-hijri', label: 'تحويل ميلادي إلى هجري', Icon: ArrowLeftRight },
                { href: `/date/calendar/${firstGregorianYear}`, label: 'التقويم الميلادي الموافق', Icon: CalendarDays },
                ...(lastGregorianYear !== firstGregorianYear
                  ? [{ href: `/date/calendar/${lastGregorianYear}`, label: 'نهاية النطاق الميلادي', Icon: CalendarDays }]
                  : []),
              ]}
            />
          </section>

          {/* Sources — last thing on the page (owner, 2026-08-13), plain small dot-list
              like /tools. */}
          <section className="date-section max-w-3xl">
            <SiteDotLinkList
              heading={`مصادر ومنهج تقويم ${year} هـ`}
              headingId="hijri-year-sources-heading"
              items={HIJRI_YEAR_SOURCE_LINKS.map((source) => ({
                href: source.href,
                label: source.label,
                description: source.description,
                external: true,
              }))}
            />
          </section>
        </main>
      </AdLayoutWrapper>
    </>
  );
}
