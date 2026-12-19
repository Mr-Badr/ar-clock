// src/app/date/hijri/[year]/[month]/[day]/page.tsx
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import {
  convertDate,
  getHijriMonthDays,
  ISLAMIC_MONTH_NAMES_AR,
} from '@/lib/date-adapter';
import { getIslamicEventsForHijriDate } from '@/lib/islamic-holidays';
import { JsonLd } from '@/components/seo/JsonLd';
import { DateBreadcrumb, buildBreadcrumbJsonLd } from '@/components/date/DateBreadcrumb';
import { DateNavigation } from '@/components/date/DateNavigation';
import { DateShareActions } from '@/components/date/DateShareActions';
import {
  buildDateFaqJsonLd,
  type DateFaqItem,
} from '@/components/date/DateEditorialSections';
import { SiteFaqAccordion } from '@/components/shared/SiteFaqAccordion';
import { HijriDayMonthCalendar } from '@/components/date/HijriDayMonthCalendar';
import CountryHijriToday from '@/components/date/CountryHijriToday';
import { buildArabGregorianForHijri } from '@/lib/country-hijri-today';
import { SiteDotLinkList } from '@/components/shared/SiteDotLinkList';
import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import { CalendarDays, ArrowLeftRight, Calendar } from 'lucide-react';
import { getCachedNowIso } from '@/lib/date-utils';
import { getSiteUrl } from '@/lib/site-config';
import { buildDateKeywords } from '@/lib/seo/section-search-intent';
import { isSeoIndexableHijriDate } from '@/lib/seo/date-indexing';
import {
  validateHijriDateRouteSegments,
} from '@/lib/route-param-validation';

// NOTE: Static folder 'hijri' takes priority over dynamic '[year]' at the same level.
// This resolves correctly: /date/hijri/... always hits this route, never the [year] route.

const BASE_URL = getSiteUrl();

interface HijriDateSourceLink {
  href: string;
  label: string;
  description: string;
}

const HIJRI_DATE_SOURCE_LINKS: readonly HijriDateSourceLink[] = [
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
    href: 'https://www.britannica.com/topic/Islamic-calendar',
    label: 'Britannica: التقويم الإسلامي',
    description: 'خلفية موثوقة عن التقويم الهجري القمري وشهوره وطبيعته غير الشمسية.',
  },
  {
    href: 'https://www.britannica.com/topic/Gregorian-calendar',
    label: 'Britannica: التقويم الميلادي',
    description: 'خلفية عن التقويم الميلادي المستخدم في الأنظمة المدنية والحجوزات والأرشفة.',
  },
];


export async function generateStaticParams() {
  const now = new Date();
  const isoDate = [
    String(now.getUTCFullYear()),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('-');
  const hijri = convertDate({ date: isoDate, toCalendar: 'hijri', method: 'umalqura' });

  return [{
    year: String(hijri.year),
    month: String(hijri.month).padStart(2, '0'),
    day: String(hijri.day).padStart(2, '0'),
  }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string }>;
}): Promise<Metadata> {
  const { year, month, day } = await params;
  const routeDate = validateHijriDateRouteSegments({ year, month, day });
  if (!routeDate.valid) {
    notFound();
  }

  const hYear = routeDate.year;
  const hMonth = routeDate.month;
  const hDay = routeDate.day;
  if (hYear < 1343 || hYear > 1500) {
    notFound();
  }

  const gregorian = convertDate({ date: routeDate.isoDate, toCalendar: 'gregorian', method: 'umalqura' });

  const monthAr = ISLAMIC_MONTH_NAMES_AR[hMonth - 1];
  const hijriLabel = `${hDay} ${monthAr} ${hYear} هجري`;
  const isIndexableDate = isSeoIndexableHijriDate(
    routeDate,
    new Date(await getCachedNowIso()),
  );

  const dayName = new Date(`${gregorian.year}-${String(gregorian.month).padStart(2, '0')}-${String(gregorian.day).padStart(2, '0')}`).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long' });
  const islamicEvents = getIslamicEventsForHijriDate(hYear, hMonth, hDay);
  const firstEvent = islamicEvents[0];

  // Answer-first, in the searcher's words: "1 رجب 1448 يوافق كم ميلادي".
  const title = `${hDay} ${monthAr} ${hYear} هـ يوافق ${dayName} ${gregorian.formatted.ar}م`;
  const description = firstEvent
    ? `${hijriLabel} يوافق ${gregorian.formatted.ar}م — ${firstEvent.nameAr}. مع مقارنة طرق الحساب والتقويم الشهري.`
    : `${hijriLabel} يوافق ${gregorian.formatted.ar}م (أم القرى). يوم ${dayName}. مع مقارنة الطرق الثلاث والتقويم الهجري للشهر.`;

  return {
    title,
    description,
    keywords: [
      ...buildDateKeywords({ gregorianYear: gregorian.year, hijriYear: hYear }),
      `${hijriLabel} كم ميلادي`,
      `${hDay} ${monthAr} ${hYear} يوافق ميلادي`,
      `تحويل ${hijriLabel} إلى ميلادي`,
      `${year}/${month}/${day} هجري كم ميلادي`,
      `التاريخ الهجري ${hijriLabel}`,
    ],
    alternates: { canonical: `${BASE_URL}/date/hijri/${year}/${month}/${day}` },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/date/hijri/${year}/${month}/${day}`,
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
      title,
      description,
    },
  };
}

export default async function ProgrammaticHijriDatePage({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string }>;
}) {
  const { year, month, day } = await params;

  // Zero-padding redirect
  if (month.length < 2 || day.length < 2) {
    redirect(`/date/hijri/${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`);
  }

  const routeDate = validateHijriDateRouteSegments({ year, month, day });
  if (!routeDate.valid) notFound();

  const hY = routeDate.year;
  const hM = routeDate.month;
  const hD = routeDate.day;
  if (hY < 1343 || hY > 1500) notFound();

  const isoHijri = routeDate.isoDate;

  const gregorian = convertDate({ date: isoHijri, toCalendar: 'gregorian', method: 'umalqura' });

  const islamicEvents = getIslamicEventsForHijriDate(hY, hM, hD);
  const monthNameAr = ISLAMIC_MONTH_NAMES_AR[hM - 1];

  // Prev/next Hijri day navigation
  const daysInMonth = getHijriMonthDays(hY, hM);
  const daysLeftInHijriMonth = daysInMonth - hD;
  const hasPreviousDate = !(hY === 1343 && hM === 1 && hD === 1);
  const hasNextDate = !(hY === 1500 && hM === 12 && hD === daysInMonth);
  const prevHY = hasPreviousDate && hD === 1 && hM === 1 ? hY - 1 : hY;
  const prevHMAdj = hasPreviousDate && hD === 1 ? (hM === 1 ? 12 : hM - 1) : hM;
  const prevHDAdj = hasPreviousDate
    ? (hD === 1 ? getHijriMonthDays(prevHY, prevHMAdj) : hD - 1)
    : null;
  const nextHY = hasNextDate && hD === daysInMonth && hM === 12 ? hY + 1 : hY;
  const nextHMAdj = hasNextDate && hD === daysInMonth ? (hM === 12 ? 1 : hM + 1) : hM;
  const nextHDAdj = hasNextDate ? (hD === daysInMonth ? 1 : hD + 1) : null;

  const fmtNav = (hy: number, hm: number, hd: number) =>
    `/date/hijri/${hy}/${String(hm).padStart(2, '0')}/${String(hd).padStart(2, '0')}`;
  const HIJRI_MONTHS = ISLAMIC_MONTH_NAMES_AR;
  const fmtLabel = (hm: number, hd: number) => `${hd} ${HIJRI_MONTHS[hm - 1]}`;
  const hijriLabel = `${hD} ${monthNameAr} ${hY} هجري`;
  const gregorianLabel = gregorian.formatted.ar;
  const gregorianPageUrl = `/date/${gregorian.year}/${String(gregorian.month).padStart(2, '0')}/${String(gregorian.day).padStart(2, '0')}`;
  const hijriCalendarUrl = `/date/calendar/hijri/${hY}`;
  const gregorianCalendarUrl = `/date/calendar/${gregorian.year}`;
  const countryRows = buildArabGregorianForHijri(hY, hM, hD, gregorian.formatted.iso);

  const breadcrumb = [
    { label: 'الرئيسية', href: '/' },
    { label: 'التاريخ', href: '/date' },
    { label: 'هجري', href: '/date/today/hijri' },
    { label: `${hD} ${monthNameAr} ${hY}` },
  ];

  const breadcrumbSchema = buildBreadcrumbJsonLd(breadcrumb, BASE_URL);
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${hijriLabel} | ${gregorianLabel}`,
    description: `${hijriLabel} يوافق ${gregorianLabel}م حسب أم القرى، مع روابط اليوم السابق والتالي وقواعد الاعتماد.`,
    url: `${BASE_URL}/date/hijri/${year}/${month}/${day}`,
    inLanguage: 'ar',
    about: ['تحويل هجري إلى ميلادي', 'تاريخ هجري محدد', 'تقويم أم القرى', monthNameAr, 'التقويم الميلادي'],
  };
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `كيفية قراءة ${hijriLabel} بالميلادي`,
    step: [
      { '@type': 'HowToStep', text: `ابدأ من التاريخ الهجري الكامل: ${hijriLabel}.` },
      { '@type': 'HowToStep', text: `اقرأ المقابل الميلادي الأساسي: ${gregorianLabel}م.` },
      { '@type': 'HowToStep', text: 'راجع اليوم السابق والتالي إذا كان التاريخ قريباً من بداية الشهر أو نهايته.' },
      { '@type': 'HowToStep', text: 'طابق النتيجة مع إعلان بلدك أو الجهة الرسمية عند المواعيد الدينية والقانونية.' },
    ],
  };
  const faqItems: DateFaqItem[] = [
    {
      question: `كم يوافق ${hijriLabel} ميلادياً؟`,
      answer: `${hijriLabel} يوافق ${gregorianLabel}م وفق حساب أم القرى. إذا كان التاريخ سيستخدم في وثيقة أو موعد ديني، فراجع المرجع الرسمي أيضاً.`,
    },
    {
      question: `هل تاريخ ${hijriLabel} ثابت في كل الدول؟`,
      answer: 'قد يختلف التاريخ الهجري الرسمي بيوم واحد بين بعض الدول بحسب طريقة اعتماد بداية الشهر. استخدم النتيجة هنا كمرجع حسابي، وراجع الجهة الرسمية عند التعامل مع موعد ديني أو قانوني.',
    },
    {
      question: 'كيف أتحقق من اليوم السابق أو التالي؟',
      answer: 'توجد أزرار تنقل لليوم السابق واليوم التالي أسفل النتيجة. استخدمها عندما يكون الموعد قريباً من بداية الشهر الهجري أو نهايته حتى ترى إن كان الفرق بيوم واحد مؤثراً.',
    },
    {
      question: 'متى أستخدم صفحة التحويل بدلاً من هذه الصفحة؟',
      answer: 'استخدم هذه الصفحة عندما تريد قراءة تاريخ هجري محدد. استخدم محول التاريخ عندما تحتاج إدخال تاريخ آخر أو مقارنة النتيجة بين أم القرى والحساب الفلكي والمدني.',
    },
    {
      question: 'ما نطاق التواريخ الهجرية المدعوم هنا؟',
      answer: 'هذه الصفحة تدعم النطاق العملي الحديث من 1343 إلى 1500 هجري تقريباً. التواريخ الأقدم تحتاج مراجع تاريخية متخصصة لأن إثبات الشهور كان يعتمد على سياقات محلية ومصادر مختلفة.',
    },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={webPageSchema} />
      <JsonLd data={howToSchema} />
      <JsonLd
        data={buildDateFaqJsonLd({
          pageName: `أسئلة ${hijriLabel}`,
          items: faqItems,
        })}
      />
      <AdLayoutWrapper>
        <main className="content-col pt-24 pb-20 mt-12">
          {/* First thing on the page, before the breadcrumb/H1 — see AdTopBanner.tsx v3. */}
          <AdTopBanner slotId={`top-date-hijri-${year}-${month}-${day}`} slotKey="topDateBanner" />

          <DateBreadcrumb items={breadcrumb} />

          <section className="date-hero-panel date-hero-panel--single mb-12">
            <div className="date-hero-main">
              <p className="date-kicker m-0">
                {gregorian.dayNameAr}، {hD} {monthNameAr} {hY} هـ
              </p>
              <h1 className="date-hero-title text-accent-alt">
                {hijriLabel} يوافق {gregorianLabel}م
              </h1>
              <p className="date-hero-copy">
                {gregorian.dayNameAr} {gregorianLabel}م حسب أم القرى.{' '}
                {daysLeftInHijriMonth === 0
                  ? `وهو آخر أيام شهر ${monthNameAr}.`
                  : daysLeftInHijriMonth === 1
                    ? `يتبقى يوم واحد في شهر ${monthNameAr}.`
                    : daysLeftInHijriMonth === 2
                      ? `يتبقى يومان في شهر ${monthNameAr}.`
                      : daysLeftInHijriMonth <= 10
                        ? `يتبقى ${daysLeftInHijriMonth} أيام في شهر ${monthNameAr}.`
                        : `يتبقى ${daysLeftInHijriMonth} يوماً في شهر ${monthNameAr}.`}
              </p>
              {islamicEvents.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-success">
                    {islamicEvents.map(e => e.nameAr).join(' • ')}
                  </span>
                </div>
              )}
              <div className="date-hero-quick-actions">
                <Link href="/date/hijri-to-gregorian" className="date-quick-action">
                  <ArrowLeftRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  تحويل تاريخ هجري آخر
                </Link>
                <Link href={gregorianPageUrl} className="date-quick-action">
                  <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
                  فتح الصفحة الميلادية
                </Link>
              </div>
            </div>
          </section>

          {/* NAVIGATION — people step through days */}
          <section className="mb-8">
            <DateNavigation
              prevUrl={prevHDAdj === null ? undefined : fmtNav(prevHY, prevHMAdj, prevHDAdj)}
              nextUrl={nextHDAdj === null ? undefined : fmtNav(nextHY, nextHMAdj, nextHDAdj)}
              prevLabel={prevHDAdj === null ? undefined : fmtLabel(prevHMAdj, prevHDAdj)}
              nextLabel={nextHDAdj === null ? undefined : fmtLabel(nextHMAdj, nextHDAdj)}
              hubHref="/date/calendar/hijri"
            />
          </section>

          {/* THE SAME HIJRI DAY IN EACH ARAB COUNTRY */}
          <div className="mb-8">
            <CountryHijriToday
              rows={countryRows}
              headingId="hijri-by-country-heading"
              title={`${hD} ${monthNameAr} ${hY} هـ يوافق في كل دولة عربية`}
              sameLead="كل الدول العربية تقرأ هذا اليوم الهجري في التاريخ الميلادي نفسه."
              diffLead="بداية الشهر الهجري تختلف بين الدول (أم القرى في الخليج، والرؤية أو الحساب الفلكي في غيرها)، لذلك قد يقع هذا اليوم الهجري في يوم ميلادي مختلف حسب دولتك."
            />
          </div>

          {/* THE HIJRI MONTH AROUND THIS DAY */}
          <HijriDayMonthCalendar year={hY} month={hM} selectedDay={hD} />

          {/* In-article ad right after the month grid. */}
          <AdInArticle slotId={`mid-date-hijri-${year}-${month}-${day}`} />

          {/* SHARE */}
          <section className="mb-8">
            <DateShareActions
              hijriFormatted={`${hD} ${monthNameAr} ${hY} هـ`}
              gregorianFormatted={gregorian.formatted.ar}
              hijriIso={isoHijri}
              gregorianIso={gregorian.formatted.iso}
              pageUrl={`${BASE_URL}/date/hijri/${year}/${month}/${day}`}
            />
          </section>

          <section className="date-section max-w-3xl" aria-labelledby="hijri-date-faq-heading">
            <h2 id="hijri-date-faq-heading" className="date-section-title">
              أسئلة عن {hD} {monthNameAr} {hY} هجري
            </h2>
            <SiteFaqAccordion items={faqItems} />
          </section>

          {/* Related pages — small, clean, unique CARDS (owner, 2026-08-13), not a list. */}
          <section className="date-section max-w-3xl">
            <SiteRelatedCardGrid
              heading="إذا أردت تحويل التاريخ أو فتح الصفحة الميلادية"
              headingId="hijri-date-next-paths-heading"
              items={[
                { href: '/date', label: 'التاريخ الرئيسية', Icon: CalendarDays },
                { href: '/date/converter', label: 'تحويل تاريخ آخر', Icon: ArrowLeftRight },
                { href: gregorianPageUrl, label: `صفحة ${gregorian.formatted.ar}م`, Icon: Calendar },
                { href: hijriCalendarUrl, label: `تقويم ${hY} الهجري`, Icon: CalendarDays },
                { href: gregorianCalendarUrl, label: `تقويم ${gregorian.year} الميلادي`, Icon: Calendar },
              ]}
            />
          </section>

          {/* Sources — last thing on the page (owner, 2026-08-13), plain small dot-list
              like /tools. */}
          <section className="date-section max-w-3xl">
            <SiteDotLinkList
              heading="مصادر تساعدك على فهم التحويل الهجري"
              headingId="hijri-date-sources-heading"
              items={HIJRI_DATE_SOURCE_LINKS.map((source) => ({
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
