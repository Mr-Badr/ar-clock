// src/app/date/[year]/[month]/[day]/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// The current day is prebuilt for fast access. Other valid dates render on
// demand and retain full server-rendered content if client hydration retries.
//
// DESIGN IMPROVEMENTS:
//   • .card CSS class for sections
//   • .btn .btn-primary for CTA (hover works)
//   • Fact cards use .card pattern
//   • Method comparison uses new MethodComparisonTable
//   • Navigation uses DateNavigation
//   • Share uses DateShareActions
// ─────────────────────────────────────────────────────────────────────────────

import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { convertDate } from '@/lib/date-adapter';
import { getIslamicEventsForHijriDate, generateUniqueContext, getGregorianMonthNameAr } from '@/lib/islamic-holidays';
import { JsonLd } from '@/components/seo/JsonLd';
import { DateBreadcrumb, buildBreadcrumbJsonLd } from '@/components/date/DateBreadcrumb';
import { MethodComparisonTable } from '@/components/date/MethodComparisonTable';
import { DateNavigation } from '@/components/date/DateNavigation';
import { DateShareActions } from '@/components/date/DateShareActions';
import {
  buildDateFaqJsonLd,
  type DateFaqItem,
} from '@/components/date/DateEditorialSections';
import { SiteFaqAccordion } from '@/components/shared/SiteFaqAccordion';
import { DayMonthCalendar } from '@/components/date/DayMonthCalendar';
import CountryHijriToday from '@/components/date/CountryHijriToday';
import { buildArabHijriForDate } from '@/lib/country-hijri-today';
import { SiteDotLinkList } from '@/components/shared/SiteDotLinkList';
import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import { CalendarDays, ArrowLeftRight, Moon } from 'lucide-react';
import { getCachedNowIso } from '@/lib/date-utils';
import { getSiteUrl } from '@/lib/site-config';
import { buildDateKeywords } from '@/lib/seo/section-search-intent';
import { isSeoIndexableGregorianDate } from '@/lib/seo/date-indexing';
import {
  validateGregorianDateRouteSegments,
} from '@/lib/route-param-validation';

const BASE_URL = getSiteUrl();

export async function generateStaticParams() {
  const now = new Date();

  return [{
    year: String(now.getUTCFullYear()),
    month: String(now.getUTCMonth() + 1).padStart(2, '0'),
    day: String(now.getUTCDate()).padStart(2, '0'),
  }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string }>;
}): Promise<Metadata> {
  const { year, month, day } = await params;
  const routeDate = validateGregorianDateRouteSegments({ year, month, day });
  if (!routeDate.valid) {
    notFound();
  }
  if (routeDate.year < 1924 || routeDate.year > 2077) {
    notFound();
  }

  const hijri = convertDate({ date: routeDate.isoDate, toCalendar: 'hijri', method: 'umalqura' });
  const monthAr = getGregorianMonthNameAr(routeDate.month);
  const gregorianLabel = `${routeDate.day} ${monthAr} ${routeDate.year}`;
  const isIndexableDate = isSeoIndexableGregorianDate(
    routeDate,
    new Date(await getCachedNowIso()),
  );

  // Day of week gives unique info not visible in the snippet answer → improves CTR
  const dayName = new Date(routeDate.isoDate).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long' });
  // Islamic events on that day give a reason to click for event-aware users
  const islamicEvents = getIslamicEventsForHijriDate(hijri.year, hijri.month, hijri.day);
  const firstEvent = islamicEvents[0];

  // Answer-first: "12 أكتوبر 2026 بالهجري".
  const title = `${gregorianLabel} بالهجري: ${dayName} ${hijri.formatted.ar}`;
  const description = firstEvent
    ? `${gregorianLabel} يوافق ${hijri.formatted.ar} — ${firstEvent.nameAr}. مقارنة طرق الحساب الثلاث والتقويم الشهري.`
    : `${gregorianLabel} يوافق ${hijri.formatted.ar} (أم القرى). الطريقة المدنية قد تختلف يوماً. مع يوم الأسبوع والتقويم الشهري.`;

  return {
    title,
    description,
    keywords: [
      ...buildDateKeywords({ gregorianYear: routeDate.year, hijriYear: hijri.year }),
      `${gregorianLabel} كم هجري`,
      `${gregorianLabel} بالهجري`,
      `${gregorianLabel} يوافق هجري`,
      `${day}/${month}/${year} هجري`,
      `تحويل ${gregorianLabel} إلى هجري`,
      `ماذا يوافق ${gregorianLabel} هجري`,
    ],
    alternates: { canonical: `${BASE_URL}/date/${year}/${month}/${day}` },
    openGraph: {
      title: `${gregorianLabel} — ${dayName} | ${hijri.formatted.ar}`,
      description,
      url: `${BASE_URL}/date/${year}/${month}/${day}`,
      locale: 'ar_SA',
    },
    robots: {
      index: isIndexableDate,
      follow: true,
      googleBot: {
        index: isIndexableDate,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
      },
    },
    twitter: {
      card: 'summary_large_image',
      title: `${gregorianLabel} — ${dayName} | ${hijri.formatted.ar}`,
      description,
    },
  };
}

/** "يتبقى 13 يوماً على نهايتها" with Arabic number–noun agreement. */
function daysLeftAr(n: number): string {
  if (n <= 0) return 'وهو آخر أيامها.';
  if (n === 1) return 'ويتبقى يوم واحد على نهايتها.';
  if (n === 2) return 'ويتبقى يومان على نهايتها.';
  if (n <= 10) return `ويتبقى ${n} أيام على نهايتها.`;
  return `ويتبقى ${n} يوماً على نهايتها.`;
}

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

interface DateSourceLink {
  href: string;
  label: string;
  description: string;
}

const DATE_SOURCE_LINKS: readonly DateSourceLink[] = [
  {
    href: 'https://www.ummulqura.org.sa/Index.aspx',
    label: 'تقويم أم القرى',
    description: 'مرجع سعودي للتقويم الهجري والتحويل، ويستخدم هنا كطريقة الحساب الأساسية.',
  },
  {
    href: 'https://cldr.unicode.org/development/development-process/design-proposals/islamic-calendar-types',
    label: 'Unicode CLDR: أنواع التقويم الإسلامي',
    description: 'يوضح اختلاف أم القرى والحساب المدني والفلكي، ولماذا قد يظهر فرق يوم واحد.',
  },
  {
    href: 'https://www.britannica.com/topic/Gregorian-calendar',
    label: 'Britannica: التقويم الميلادي',
    description: 'خلفية موثوقة عن التقويم الميلادي الشمسي المستخدم في أغلب المعاملات المدنية.',
  },
  {
    href: 'https://www.iso.org/iso-8601-date-and-time-format.html',
    label: 'ISO 8601',
    description: 'مرجع صيغة التاريخ الرقمية مثل YYYY-MM-DD، وهي الصيغة الأنسب للأرشفة والأنظمة.',
  },
];

export default async function ProgrammaticDatePage({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string }>;
}) {
  const { year, month, day } = await params;

  // Zero-padding redirect
  if (month.length < 2 || day.length < 2) {
    redirect(`/date/${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`);
  }

  const routeDate = validateGregorianDateRouteSegments({ year, month, day });
  if (!routeDate.valid) notFound();

  const y = routeDate.year;
  const m = routeDate.month;
  const d = routeDate.day;
  if (y < 1924 || y > 2077) notFound();

  const isoDate = routeDate.isoDate;
  const umalqura = convertDate({ date: isoDate, toCalendar: 'hijri', method: 'umalqura' });
  const astronomical = convertDate({ date: isoDate, toCalendar: 'hijri', method: 'astronomical' });
  const civil = convertDate({ date: isoDate, toCalendar: 'hijri', method: 'civil' });

  const hijri = umalqura;
  const islamicEvents = getIslamicEventsForHijriDate(hijri.year, hijri.month, hijri.day);
  const hasPreviousDate = !(y === 1924 && m === 1 && d === 1);
  const hasNextDate = !(y === 2077 && m === 12 && d === 31);
  const prevDate = hasPreviousDate ? new Date(Date.UTC(y, m - 1, d - 1)) : null;
  const nextDate = hasNextDate ? new Date(Date.UTC(y, m - 1, d + 1)) : null;
  const fmtNav = (dt: Date) => `/date/${dt.getUTCFullYear()}/${String(dt.getUTCMonth() + 1).padStart(2, '0')}/${String(dt.getUTCDate()).padStart(2, '0')}`;
  const fmtLabel = (dt: Date) => `${dt.getUTCDate()} ${MONTHS_AR[dt.getUTCMonth()]}`;
  const daysInYear = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  const currentDate = new Date(Date.UTC(y, m - 1, d));
  const dayOfYear = Math.floor((currentDate.getTime() - new Date(Date.UTC(y, 0, 0)).getTime()) / 86400000);
  const daysLeft = daysInYear - dayOfYear;
  const quarter = Math.ceil(m / 3);
  const quarterName = ['الأول', 'الثاني', 'الثالث', 'الرابع'][quarter - 1] ?? 'الأول';
  const isLeap = daysInYear === 366;
  const gregorianLabel = `${d} ${MONTHS_AR[m - 1]} ${y}`;
  const hijriLabel = hijri.formatted.ar;
  const hasSupportedHijriRoute = hijri.year >= 1343 && hijri.year <= 1500;
  const hijriPageUrl = hasSupportedHijriRoute
    ? `/date/hijri/${hijri.year}/${String(hijri.month).padStart(2, '0')}/${String(hijri.day).padStart(2, '0')}`
    : null;
  const currentCalendarUrl = `/date/calendar/${y}`;
  const hijriCalendarUrl = hasSupportedHijriRoute ? `/date/calendar/hijri/${hijri.year}` : null;
  const countryRows = buildArabHijriForDate(isoDate);
  const nowForLinks = new Date(await getCachedNowIso());

  const uniqueContext = generateUniqueContext(y, m, d, hijri.year, hijri.month, hijri.day, hijri.monthNameAr, dayOfYear, daysInYear);

  const breadcrumb = [
    { label: 'الرئيسية', href: '/' },
    { label: 'التاريخ', href: '/date' },
    { label: year, href: undefined },
    { label: `${d} ${MONTHS_AR[m - 1]}` },
  ];

  const breadcrumbSchema = buildBreadcrumbJsonLd(breadcrumb, BASE_URL);
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${gregorianLabel} | ${hijriLabel}`,
    description: `تاريخ ${gregorianLabel} يوافق ${hijriLabel} هجري، مع مقارنة طرق الحساب وقواعد الاعتماد.`,
    url: `${BASE_URL}/date/${year}/${month}/${day}`,
    inLanguage: 'ar',
    about: ['تحويل ميلادي إلى هجري', 'تاريخ محدد', 'تقويم أم القرى', 'التقويم الميلادي', 'التقويم الهجري'],
  };
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `كيفية قراءة ${gregorianLabel} بالهجري`,
    step: [
      { '@type': 'HowToStep', text: `ابدأ من التاريخ الميلادي الكامل: ${gregorianLabel}.` },
      { '@type': 'HowToStep', text: `اقرأ المقابل الهجري الأساسي: ${hijriLabel}.` },
      { '@type': 'HowToStep', text: 'راجع جدول أم القرى والفلكي والمدني إذا كان التاريخ حساساً أو قريباً من بداية شهر هجري.' },
      { '@type': 'HowToStep', text: 'انسخ الصيغتين معاً أو افتح اليوم السابق والتالي للتحقق من السياق.' },
    ],
  };
  const faqItems: DateFaqItem[] = [
    {
      question: `كم يوافق ${gregorianLabel} بالهجري؟`,
      answer: `${gregorianLabel} يوافق ${hijriLabel} وفق حساب أم القرى. إذا كان الاستخدام رسمياً أو دينياً حساساً، راجع طريقة الحساب أو إعلان بلدك.`,
    },
    {
      question: `ما هو اليوم الموافق ${hijri.day} ${hijri.monthNameAr} ${hijri.year}؟`,
      answer: `${hijri.day} ${hijri.monthNameAr} ${hijri.year} هجري يوافق ${gregorianLabel} ميلادي حسب النتيجة الأساسية في هذه الصفحة.`,
    },
    {
      question: 'لماذا تعرض الصفحة ثلاث طرق حساب للتاريخ الهجري؟',
      answer: 'تختلف طريقة تحديد بداية الشهر الهجري بين الجهات والدول. عرض أم القرى والفلكي والمدني يساعدك على معرفة إن كان التاريخ ثابتاً أم قد يتغير يوماً واحداً في سياقك المحلي.',
    },
    {
      question: 'هل يمكن استخدام هذه الصفحة لتوثيق موعد قديم أو مستقبلي؟',
      answer: 'نعم، الصفحة مناسبة لمراجعة تاريخ محدد ضمن النطاق المدعوم من 1924 إلى 2077، مع مسارات اليوم السابق والتالي ومحوّل التاريخ. للاستخدام القانوني أو الديني الرسمي راجع الجهة المعتمدة في بلدك.',
    },
    {
      question: 'ماذا أفعل إذا اختلفت النتيجة يوماً واحداً في مصدر آخر؟',
      answer: 'قارن طريقة الحساب أولاً. إذا كان المصدر يعتمد رؤية هلال محلية أو تقويماً رسمياً مختلفاً، فقد يظهر فرق يوم واحد. عندها اختر المرجع الذي تطلبه الجهة أو البلد الذي ستستخدم التاريخ لديه.',
    },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={webPageSchema} />
      <JsonLd data={howToSchema} />
      <JsonLd
        data={buildDateFaqJsonLd({
          pageName: `أسئلة ${gregorianLabel}`,
          items: faqItems,
        })}
      />
      <AdLayoutWrapper>
        <main className="content-col pt-24 pb-20 mt-12">
          {/* First thing on the page, before the breadcrumb/H1 — see AdTopBanner.tsx v3. */}
          <AdTopBanner slotId={`top-date-gregorian-${year}-${month}-${day}`} slotKey="topDateBanner" />

          <DateBreadcrumb items={breadcrumb} />

          <section className="date-hero-panel date-hero-panel--single mb-12">
            <div className="date-hero-main">
              <p className="date-kicker m-0">
                {hijri.dayNameAr}، {d} {MONTHS_AR[m - 1]} {y}م
              </p>
              <h1 className="date-hero-title tabular-nums">
                {gregorianLabel} يوافق {hijriLabel}
              </h1>
              <p className="date-hero-copy">
                اليوم {dayOfYear} من {daysInYear} في سنة {y}، {daysLeftAr(daysLeft)}
              </p>
              {islamicEvents.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-success">
                    {islamicEvents.map(e => e.nameAr).join(' • ')}
                  </span>
                </div>
              )}
              <div className="date-hero-quick-actions">
                <Link href="/date/converter" className="date-quick-action">
                  <ArrowLeftRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  تحويل تاريخ آخر
                </Link>
                {hijriPageUrl && (
                  <Link href={hijriPageUrl} className="date-quick-action">
                    <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
                    فتح الصفحة الهجرية
                  </Link>
                )}
              </div>
            </div>
          </section>

          {/* ── PREV / NEXT DAY — people step through days ─────────── */}
          <section className="mb-8">
            <DateNavigation
              prevUrl={prevDate ? fmtNav(prevDate) : undefined}
              prevLabel={prevDate ? fmtLabel(prevDate) : undefined}
              nextUrl={nextDate ? fmtNav(nextDate) : undefined}
              nextLabel={nextDate ? fmtLabel(nextDate) : undefined}
              hubLabel="التقويم"
              hubHref="/date/calendar"
            />
          </section>

          {/* ── THE SAME DAY IN EACH ARAB COUNTRY ─────────────────────── */}
          <div className="mb-8">
            <CountryHijriToday
              rows={countryRows}
              headingId="date-by-country-heading"
              title={`${gregorianLabel} بالهجري في كل دولة عربية`}
              sameLead="كل الدول العربية على التاريخ الهجري نفسه في هذا اليوم. قد يظهر فرق يوم في أول الشهر عندما تعلن دولة بدايته برؤية الهلال."
              diffLead="بداية الشهر الهجري تختلف بين الدول (أم القرى في الخليج، والرؤية أو الحساب الفلكي في غيرها)، لذلك يختلف التاريخ الهجري لهذا اليوم يوماً واحداً بين بعض الدول. اختر دولتك لتفاصيلها."
            />
          </div>

          {/* ── THE MONTH AROUND THIS DAY ─────────────────────────────── */}
          <DayMonthCalendar year={y} month={m} selectedDay={d} now={nowForLinks} />

          {/* In-article ad right after the month grid: people are scrolling
              through it, before the reference sections. */}
          <AdInArticle slotId={`mid-date-gregorian-${year}-${month}-${day}`} />

          {/* ── METHOD COMPARISON ────────────────────────────────────── */}
          {umalqura && astronomical && civil && (
            <section className="mb-8">
              <h2 className="text-lg font-bold text-primary mb-3">التاريخ الهجري بثلاث طرق حساب</h2>
              <MethodComparisonTable
                gregorianDate={isoDate}
                umalqura={umalqura}
                astronomical={astronomical}
                civil={civil}
              />
            </section>
          )}

          <section className="date-stat-grid mb-8">
            {[
              { label: 'اليوم من السنة', value: `${dayOfYear} / ${daysInYear}` },
              { label: 'تبقى للسنة', value: `${daysLeft} يوم` },
              { label: 'ربع السنة', value: quarterName },
              { label: 'ISO 8601', value: isoDate },
              { label: 'Julian Day', value: Math.floor(hijri.julianDay).toLocaleString('en') },
              { label: 'نوع السنة', value: isLeap ? 'كبيسة 366 يوم' : 'بسيطة 365 يوم' },
            ].map((f, i) => (
              <div key={i} className="date-stat-item">
                <div className="date-stat-value tabular-nums">{f.value}</div>
                <div className="date-stat-label">{f.label}</div>
              </div>
            ))}
          </section>

          {/* ── UNIQUE CONTEXT (SEO) — plain text, no bordered panel ──── */}
          <section className="date-section max-w-3xl">
            <p className="date-editorial-copy m-0">{uniqueContext}</p>
          </section>

          {/* ── SHARE ────────────────────────────────────────────────── */}
          <section className="mb-8">
            <DateShareActions
              hijriFormatted={hijriLabel}
              gregorianFormatted={gregorianLabel}
              hijriIso={hijri.formatted.iso}
              gregorianIso={isoDate}
              pageUrl={`${BASE_URL}/date/${year}/${month}/${day}`}
            />
          </section>

          <section className="date-section max-w-3xl" aria-labelledby="gregorian-date-faq-heading">
            <h2 id="gregorian-date-faq-heading" className="date-section-title">
              أسئلة عن {gregorianLabel}
            </h2>
            <SiteFaqAccordion items={faqItems} />
          </section>

          {/* Related pages — small, clean, unique CARDS (owner, 2026-08-13), not a list. */}
          <section className="date-section max-w-3xl">
            <SiteRelatedCardGrid
              heading="إذا أردت تحويل تاريخ آخر أو مراجعة الصفحة الهجرية"
              headingId="gregorian-date-next-paths-heading"
              items={[
                { href: '/date', label: 'صفحة التاريخ الرئيسية', Icon: CalendarDays },
                { href: '/date/converter', label: 'تحويل تاريخ آخر', Icon: ArrowLeftRight },
                ...(hijriPageUrl
                  ? [{ href: hijriPageUrl, label: `صفحة ${hijri.formatted.ar} هجري`, Icon: Moon }]
                  : []),
                { href: currentCalendarUrl, label: `تقويم ${y} الميلادي`, Icon: CalendarDays },
                ...(hijriCalendarUrl
                  ? [{ href: hijriCalendarUrl, label: `تقويم ${hijri.year} الهجري`, Icon: Moon }]
                  : []),
              ]}
            />
          </section>

          {/* Sources — last thing on the page (owner, 2026-08-13), plain small dot-list
              like /tools. */}
          <section className="date-section max-w-3xl">
            <SiteDotLinkList
              heading="مصادر تساعدك على فهم التحويل"
              headingId="gregorian-date-sources-heading"
              items={DATE_SOURCE_LINKS.map((source) => ({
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
