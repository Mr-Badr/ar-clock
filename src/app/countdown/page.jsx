// src/app/countdown/page.jsx
//
// "أنشئ عداد تنازلي" — the indexable creator page (ranks #1 in Arabic for
// "عداد تنازلي لمناسبة", Dec 2026). Rebuilt 2026-12-20:
//   - creator first (templates → name → date → yearly → look/message → live preview)
//   - "عداداتي" (saved on this device) right under it for returning visitors
//   - crawlable template cards (عداد تنازلي للزواج / للامتحانات / للسفر …) that prefill the form
//   - links to the site's own event countdowns for people who wanted Ramadan/Eid, not a custom one
// Created countdowns open on /countdown/c/<code> (noindex, personalised link preview).
//
// Old shared links (/countdown?title=&date=) still work: they render the new
// personal countdown here (noindexed via x-robots-tag in src/proxy.ts) and
// share the new /countdown/c/ URL from then on.

import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft, CalendarClock, Gift, Moon } from 'lucide-react';

import CountdownCreatorForm from '@/components/countdown/CountdownCreatorForm.client';
import MyCountdowns from '@/components/countdown/MyCountdowns.client';
import PersonalCountdown from '@/components/countdown/PersonalCountdown.client';
import CountdownShareActions from '@/components/countdown/CountdownShareActions.client';
import { getTemplateIcon } from '@/components/countdown/template-icons';
import { JsonLd } from '@/components/seo/JsonLd';
import { SiteFaqAccordion } from '@/components/shared/SiteFaqAccordion';
import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import AdMultiplex from '@/components/ads/AdMultiplex';
import { getSiteUrl } from '@/lib/site-config';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getCachedNowIso } from '@/lib/date-utils';
import { sanitizeCountdownTitle } from '@/lib/countdown/resolve';
import { encodeCountdownCode } from '@/lib/countdown/share-code';
import { formatCountdownDates, resolveCountdownState } from '@/lib/countdown/occurrence';
import { COUNTDOWN_TEMPLATES } from '@/lib/countdown/templates';
import { ACTIVE_CANONICAL_HOLIDAY_SLUGS } from '@/lib/holidays/repository';
import styles from '../date/DateRoutePage.module.css';
import pageStyles from './CountdownPage.module.css';

const BASE_URL = getSiteUrl();
const PAGE_PATH = '/countdown';

const PAGE_KEYWORDS = [
  'عداد تنازلي',
  'أنشئ عداد تنازلي',
  'عداد تنازلي لأي مناسبة',
  'عداد تنازلي لمناسبتي',
  'عداد تنازلي مجاني',
  'كم باقي على مناسبتي',
  'عداد تنازلي بالهجري',
  'عداد تنازلي للزواج',
  'عداد تنازلي للامتحان',
  'مشاركة عداد تنازلي',
  'عداد تنازلي لعيد الميلاد',
  'عداد تنازلي للسفر',
  'عداد تنازلي للتخرج',
  'عداد تنازلي واتساب',
  'عداد أيام تصاعدي',
];

const FEATURES = [
  { title: 'معاينة تُظهر الأيام الباقية في واتساب', body: 'من يستلم الرابط يرى اسم المناسبة وصورة بعدد الأيام الباقية قبل أن يفتحه.' },
  { title: 'صورة جاهزة للحالة والستوري', body: 'حمّل صورة طولية بالعداد ولون مناسبتك، وانشرها في حالة واتساب أو ستوري إنستغرام.' },
  { title: 'تكرار سنوي بالهجري أو الميلادي', body: 'عيد ميلادك أو ذكرى زواجك برابط واحد يبقى صالحاً كل سنة، ويتبع التاريخ الهجري إن أدخلته به.' },
  { title: 'لا يتوقف عند الصفر', body: 'يوم المناسبة تظهر رسالتك مع احتفال صغير، ثم يحسب العداد الوقت الذي مضى عليها.' },
  { title: 'عداداتك محفوظة عندك', body: 'كل عداد تنشئه يُحفظ في «عداداتي» على جهازك، فتعود إليه دون أن تبحث عن الرابط.' },
  { title: 'ملء الشاشة وتذكير في التقويم', body: 'اعرض العداد كبيراً على التلفاز أو شاشة الحفل، وأضف الموعد إلى تقويمك مع تذكير قبل يوم وقبل ساعة.' },
];

const EVENT_LINKS = [
  { slug: 'ramadan', label: 'كم باقي على رمضان' },
  { slug: 'eid-al-fitr', label: 'كم باقي على عيد الفطر' },
  { slug: 'eid-al-adha', label: 'كم باقي على عيد الأضحى' },
  { slug: 'hajj-season', label: 'كم باقي على الحج' },
  { slug: 'new-year', label: 'كم باقي على رأس السنة' },
  { slug: 'summer-vacation', label: 'كم باقي على الإجازة الصيفية' },
  { slug: 'thanaweya-exams', label: 'كم باقي على امتحانات الثانوية العامة' },
  { slug: 'final-exams-saudi', label: 'كم باقي على الاختبارات النهائية' },
].filter((item) => ACTIVE_CANONICAL_HOLIDAY_SLUGS.includes(item.slug));

const FAQ_ITEMS = [
  {
    question: 'كيف أنشئ عداداً تنازلياً لمناسبتي؟',
    answer: 'اختر قالباً جاهزاً مثل الزفاف أو الامتحان أو اكتب اسم مناسبتك، ثم حدّد التاريخ بالتقويم الميلادي أو الهجري، وأضف الوقت إن أردت، واضغط «أنشئ العداد الآن». يفتح لك العداد فوراً في صفحة خاصة برابط جاهز للمشاركة.',
  },
  {
    question: 'هل يدعم العداد التنازلي التاريخ الهجري؟',
    answer: 'نعم. أدخل تاريخ المناسبة بالتقويم الهجري مباشرة، ويحوّله العداد تلقائياً إلى الموعد الميلادي المطابق بتقويم أم القرى، وهو نفس محرك التقويم المستخدم في باقي أدوات الموقع.',
  },
  {
    question: 'هل يحتاج إنشاء العداد التنازلي إلى تسجيل حساب؟',
    answer: 'لا. الأداة مجانية بالكامل ولا تطلب بريداً إلكترونياً أو حساباً. بيانات العداد محفوظة في الرابط نفسه، ونسخة منه في «عداداتي» على جهازك فقط.',
  },
  {
    question: 'كيف أشارك العداد التنازلي في واتساب؟',
    answer: 'بعد إنشاء العداد اضغط «مشاركة العداد» لتفتح قائمة المشاركة في جوالك، أو اختر واتساب مباشرة. تظهر في المحادثة معاينة فيها اسم المناسبة وصورة بعدد الأيام الباقية. وتستطيع أيضاً تحميل صورة طولية للعداد ونشرها في حالة واتساب.',
  },
  {
    question: 'هل يمكن أن يتكرر العداد كل سنة لعيد الميلاد أو ذكرى الزواج؟',
    answer: 'نعم. فعّل خيار «يتكرر كل سنة» عند الإنشاء، فينتقل العداد بعد يوم المناسبة تلقائياً إلى موعد السنة التالية. وإذا أدخلت التاريخ بالهجري يتبع العداد اليوم الهجري نفسه كل سنة، أي أنه يتقدم نحو 11 يوماً في التقويم الميلادي.',
  },
  {
    question: 'هل يرى كل من يفتح الرابط نفس الوقت المتبقي؟',
    answer: 'نعم. العداد يحسب الوقت حتى لحظة زمنية واحدة بتوقيتك أنت، فكل من يفتح الرابط من أي بلد يرى العد حتى نفس اللحظة الفعلية للمناسبة.',
  },
  {
    question: 'ماذا يحدث عندما يحين موعد المناسبة؟',
    answer: 'تظهر الرسالة التي كتبتها، مثل «ألف مبروك»، مع احتفال صغير طوال ذلك اليوم. بعده يبدأ العداد بحساب الوقت الذي مضى على المناسبة، وإذا كان سنوياً ينتقل إلى موعد السنة القادمة.',
  },
  {
    question: 'أين أجد العدادات التي أنشأتها سابقاً؟',
    answer: 'في قسم «عداداتي» في هذه الصفحة. يُحفظ فيه كل عداد تنشئه أو تحفظه على نفس الجهاز والمتصفح. إذا انتقلت إلى جهاز آخر فافتح رابط العداد واضغط «احفظه في عداداتي».',
  },
  {
    question: 'هل يمكن تعديل العداد بعد مشاركته؟',
    answer: 'الرابط المشارَك ثابت ولا يتغير. لتعديل الاسم أو التاريخ أو اللون افتح العداد واضغط «عدّل نسخة منه»، فتنشئ رابطاً جديداً بالتعديلات، ثم شاركه بدل القديم.',
  },
];

function parseLegacySharedCountdown(rawTitle, rawDate) {
  const title = sanitizeCountdownTitle(rawTitle);
  if (!title || !rawDate) return null;
  const targetMs = new Date(String(rawDate)).getTime();
  if (Number.isNaN(targetMs)) return null;
  // Old links carried no timezone; UTC+3 (Saudi/Gulf/Iraq/Jordan) is by far
  // the most common creator frame on this page.
  return { title, targetMs, tzOffset: -180, template: '', theme: '', message: '', yearly: false, hijriYearly: false, createdMs: 0 };
}

const METADATA_TITLE = 'أنشئ عداد تنازلي لأي مناسبة مجاناً | ميقاتنا';
const METADATA_DESCRIPTION = 'أنشئ عداداً تنازلياً مجانياً لأي مناسبة بالتاريخ الهجري أو الميلادي، واحصل فوراً على رابط جاهز لمشاركته عبر واتساب وتيليغرام.';
const OG_IMAGE = `${BASE_URL}/api/og/countdown`;

// Static metadata only — deliberately does NOT read searchParams. A page whose
// generateMetadata depends on a dynamic API can't produce a static shell under
// cacheComponents. noindex for legacy ?title=&date= links is applied through
// the x-robots-tag header in src/proxy.ts.
export const metadata = {
  title: METADATA_TITLE,
  description: METADATA_DESCRIPTION,
  keywords: PAGE_KEYWORDS.join(', '),
  alternates: { canonical: `${BASE_URL}${PAGE_PATH}` },
  openGraph: {
    title: METADATA_TITLE,
    description: METADATA_DESCRIPTION,
    url: `${BASE_URL}${PAGE_PATH}`,
    locale: 'ar_SA',
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'أنشئ عداداً تنازلياً لأي مناسبة' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: METADATA_TITLE,
    description: METADATA_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const BREADCRUMB = [
  { label: 'الرئيسية', href: '/' },
  { label: 'عداد تنازلي' },
];
const BREADCRUMB_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: BREADCRUMB.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.label,
    ...(item.href ? { item: `${BASE_URL}${item.href}` } : {}),
  })),
};

const TOOL_SCHEMA = buildFreeToolPageSchema({
  siteUrl: BASE_URL,
  path: PAGE_PATH,
  name: 'أنشئ عداد تنازلي لأي مناسبة',
  description: 'أداة مجانية لإنشاء عداد تنازلي حي لأي مناسبة بالتاريخ الهجري أو الميلادي، مع رابط ومعاينة جاهزة لواتساب، وصورة للستوري، وتكرار سنوي.',
  about: ['عداد تنازلي', 'مناسبات', 'التقويم الهجري', 'مشاركة رابط'],
  keywords: PAGE_KEYWORDS,
});

const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  name: 'أسئلة شائعة عن العداد التنازلي',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

// The ONLY part of this page that reads searchParams (legacy shared links) —
// isolated behind Suspense so the rest stays a static shell.
async function LegacySharedCountdownSection({ searchParams }) {
  const params = await searchParams;
  const payload = parseLegacySharedCountdown(params?.title, params?.date);
  if (!payload) return null;

  const nowIso = await getCachedNowIso();
  const nowMs = new Date(nowIso).getTime();
  const state = resolveCountdownState(payload, nowMs);
  const initialDates = { ...formatCountdownDates(state.targetMs, payload.tzOffset), targetMs: state.targetMs };
  const code = encodeCountdownCode(payload);

  return (
    <section className={`container mx-auto px-4 ${styles.sectionBand} ${pageStyles.narrow}`} aria-label="العداد المشارك">
      <div className={pageStyles.sharedStack}>
        <PersonalCountdown payload={payload} initialNowMs={nowMs} initialDates={initialDates} headingLevel="h2" />
        <CountdownShareActions
          payload={payload}
          code={code}
          shareUrl={`${BASE_URL}/countdown/c/${code}`}
          showCalendar={state.phase !== 'since'}
        />
      </div>
    </section>
  );
}

export default function CountdownPage({ searchParams }) {
  return (
    <>
      <JsonLd data={[TOOL_SCHEMA, BREADCRUMB_SCHEMA, FAQ_SCHEMA]} />
      <AdLayoutWrapper>
        <main className={styles.main}>
          {/* First thing on the page, before the breadcrumb/H1 — see AdTopBanner.tsx v3. */}
          <AdTopBanner slotId="top-countdown" />

          <section
            className={`container mx-auto px-4 ${styles.heroSection} ${styles.heroCompact}`}
            aria-labelledby="countdown-title"
          >
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <h1 id="countdown-title" className={styles.heroTitle}>
                  أنشئ عداد تنازلي لأي مناسبة
                </h1>
                <p className={styles.heroLead}>
                  اكتب اسم مناسبتك واختر تاريخها بالميلادي أو الهجري، واحصل فوراً على عداد حي ورابط يظهر في
                  واتساب باسم المناسبة والأيام الباقية — مجاناً وبلا تسجيل.
                </p>
              </div>
            </div>
          </section>

          <Suspense fallback={null}>
            <LegacySharedCountdownSection searchParams={searchParams} />
          </Suspense>

          <section
            id="countdown-create"
            className={`container mx-auto px-4 ${styles.sectionBand} ${pageStyles.anchorTarget}`}
            aria-labelledby="countdown-create-heading"
          >
            <div className={styles.sectionPanel}>
              {/* Compact H2: the hero H1 already says what this is; the panel heading
                  only labels the tool for screen-reader/heading navigation. */}
              <h2 id="countdown-create-heading" className={pageStyles.panelHeading}>أنشئ عدادك في دقيقة</h2>
              <CountdownCreatorForm />
            </div>
          </section>

          <div className={`container mx-auto px-4 ${pageStyles.narrow} ${pageStyles.anchorTarget}`}>
            <MyCountdowns />
          </div>

          <section className={`container mx-auto px-4 ${styles.sectionBand}`} aria-labelledby="countdown-templates-heading">
            <div className={styles.sectionHead}>
              <h2 id="countdown-templates-heading" className={pageStyles.sectionHeading}>
                قوالب جاهزة: عداد تنازلي للزواج والامتحانات والسفر وأعياد الميلاد
              </h2>
              <p className={styles.sectionCopy}>
                اضغط على القالب الذي يناسبك، فيُملأ الاسم واللون ورسالة يوم المناسبة تلقائياً، ثم أضف التاريخ.
              </p>
            </div>
            <ul className={pageStyles.templateGrid}>
              {COUNTDOWN_TEMPLATES.map((tpl) => {
                const Icon = getTemplateIcon(tpl.key);
                return (
                  <li key={tpl.key}>
                    <Link href={`/countdown?tpl=${tpl.key}#countdown-create`} className={pageStyles.templateCard}>
                      <span className={pageStyles.templateIcon} data-tone={tpl.theme} aria-hidden="true">
                        <Icon size={18} strokeWidth={1.9} />
                      </span>
                      <h3 className={pageStyles.templateTitle}>{tpl.heading}</h3>
                      <p className={pageStyles.templateBody}>{tpl.body}</p>
                      <span className={pageStyles.templateCta}>
                        ابدأ بهذا القالب
                        <ArrowLeft size={14} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Plain list, not cards — six short facts don't earn six boxes (DESIGN.md Law 4). */}
          <section className={`container mx-auto px-4 ${styles.sectionBand} max-w-3xl`} aria-labelledby="countdown-features-heading">
            <h2 id="countdown-features-heading" className={pageStyles.sectionHeading}>ما الذي تحصل عليه مع عدادك؟</h2>
            <ul className={pageStyles.featureList}>
              {FEATURES.map((feature) => (
                <li key={feature.title}>
                  <strong>{feature.title}.</strong> {feature.body}
                </li>
              ))}
            </ul>
          </section>

          <section className={`container mx-auto px-4 ${styles.sectionBand} max-w-3xl`}>
            <h2 className={pageStyles.sectionHeading}>لماذا هذا العداد التنازلي مختلف؟</h2>
            <div className={styles.proseBody}>
              <p>
                أغلب أدوات العد التنازلي تكتفي بالتقويم الميلادي. هنا تُدخل تاريخ مناسبتك بالهجري مباشرة،
                ويحوّله الموقع بتقويم أم القرى، وهو نفس المحرك المستخدم في صفحات التاريخ. وإذا جعلت العداد
                سنوياً يبقى على نفس اليوم الهجري كل عام، وهذا ما تحتاجه لعيد ميلاد أو ذكرى تحسبها بالهجري.
              </p>
              <p>
                والأهم أن الرابط مصمم ليُرسل: من يستلمه في واتساب يرى اسم المناسبة والأيام الباقية في المعاينة
                نفسها، وحين يفتحه يجد مناسبتك أولاً بلونها ورسالتها. أما أنت فتجد كل عداداتك في مكان واحد متى عدت.
              </p>
            </div>
          </section>

          <AdInArticle slotId="inarticle-countdown" />

          {EVENT_LINKS.length ? (
            <section className={`container mx-auto px-4 ${styles.sectionBand} max-w-3xl`} aria-labelledby="countdown-events-heading">
              <h2 id="countdown-events-heading" className={pageStyles.sectionHeading}>تبحث عن موعد مناسبة عامة؟</h2>
              <p className={pageStyles.eventsLead}>
                لهذه المناسبات عدادات جاهزة يُحدَّث موعدها كل سنة، فلا تحتاج إلى إنشاء عداد خاص:
              </p>
              <ul className={pageStyles.eventLinks}>
                {EVENT_LINKS.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/holidays/${item.slug}`}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Same FAQ pattern as /tools everywhere on the site (owner directive,
              2026-08-13) — SiteFaqAccordion, not a bespoke card-per-question grid. */}
          <section className={`container mx-auto px-4 ${styles.sectionBand} max-w-3xl`} aria-labelledby="countdown-faq-heading">
            <h2 id="countdown-faq-heading" className={pageStyles.sectionHeading}>
              أسئلة قبل إنشاء عدادك التنازلي
            </h2>
            <SiteFaqAccordion items={FAQ_ITEMS.map((item) => ({ question: item.question, answer: item.answer }))} />
          </section>

          {/* Related tools — small clean unique cards, not the old bordered link-card grid
              (owner directive, 2026-08-13). */}
          <section className={`container mx-auto px-4 ${styles.sectionBand} max-w-3xl`}>
            <SiteRelatedCardGrid
              heading="أدوات مرتبطة"
              headingId="countdown-related-heading"
              items={[
                { href: '/tools/health/age-countdown', label: 'عداد عيد ميلادي القادم', Icon: Gift },
                { href: '/holidays/ramadan', label: 'كم باقي على رمضان', Icon: Moon },
                { href: '/holidays', label: 'كل المناسبات والأعياد', Icon: CalendarClock },
                { href: '/date/converter', label: 'محول التاريخ الهجري والميلادي', Icon: CalendarClock },
              ]}
            />
          </section>

          <AdMultiplex slotId="multiplex-countdown" />
        </main>
      </AdLayoutWrapper>
    </>
  );
}
