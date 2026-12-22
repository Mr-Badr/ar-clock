import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GraduationCap, SealCheck } from '@phosphor-icons/react/ssr';

import UniversityCalendarLive from '@/components/calculators/UniversityCalendarLive.client';
import styles from '@/components/calculators/UniversityCalendar.module.css';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { JsonLd } from '@/components/seo/JsonLd';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import {
  CHECKED_ON,
  UNIVERSITY_CALENDARS,
  UNIVERSITY_CALENDAR_HUB_PATH,
  buildUniversityAnswer,
  buildUniversityFaq,
  formatGregorian,
  getUniversityCalendar,
  universityRouteSlug,
} from '@/lib/calculators/university-calendar';
import { buildPrincipalPageSearchCoverage } from '@/lib/seo/page-search-coverage';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();

const TOC_ITEMS = [
  ['calendar-table', 'كل المواعيد'],
  ['calendar-faq', 'أسئلة شائعة'],
  ['calendar-sources', 'المصدر الرسمي'],
  ['calendar-more', 'جامعات أخرى'],
];

function resolve(slug) {
  const uni = getUniversityCalendar(slug);
  if (!uni) return null;
  const page = CALCULATOR_ROUTES.find((route) => route.slug === universityRouteSlug(slug));
  if (!page) return null;
  const faqItems = buildUniversityFaq(uni);
  const coverage = buildPrincipalPageSearchCoverage({ title: page.heroTitle, keywords: page.keywords, faqItems });
  return { uni, page, faqItems, coverage };
}

export async function generateStaticParams() {
  return UNIVERSITY_CALENDARS.map((uni) => ({ uni: uni.slug }));
}

export async function generateMetadata({ params }) {
  const { uni: slug } = await params;
  const data = resolve(slug);
  if (!data) return {};
  return buildCanonicalMetadata({
    title: data.page.heroTitle,
    description: data.page.description,
    keywords: data.coverage.metadataKeywords,
    url: `${SITE_URL}${data.page.href}`,
  });
}

export default async function UniversityCalendarPage({ params }) {
  const { uni: slug } = await params;
  const data = resolve(slug);
  if (!data) notFound();
  const { uni, page, faqItems, coverage } = data;
  const others = UNIVERSITY_CALENDARS.filter((item) => item.slug !== uni.slug);

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'الأدوات', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'التعليم', item: `${SITE_URL}/tools/education` },
        { '@type': 'ListItem', position: 4, name: 'التقويم الجامعي 1448', item: `${SITE_URL}${UNIVERSITY_CALENDAR_HUB_PATH}` },
        { '@type': 'ListItem', position: 5, name: uni.name, item: `${SITE_URL}${page.href}` },
      ],
    },
    buildFreeToolPageSchema({
      siteUrl: SITE_URL,
      path: page.href,
      name: page.title,
      description: page.description,
      about: [{ '@type': 'CollegeOrUniversity', name: uni.name, url: uni.source.href }, 'التقويم الأكاديمي 1448'],
      keywords: coverage.metadataKeywords,
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
    },
  ];

  return (
    <main className="bg-base text-primary" dir="rtl" lang="ar">
      <JsonLd data={schema} />
      <ToolTopAdSlot slotId={`top-university-calendar-${uni.slug}`} />

      <div className={styles.page}>
        <header className={styles.hero}>
          <span className={styles.kicker}><GraduationCap size={14} weight="bold" aria-hidden="true" /> {uni.name} · {uni.city}</span>
          <h1>تقويم {uni.name} 1448</h1>
          <p className={styles.answer}>{buildUniversityAnswer(uni)}</p>
          <div className={styles.trust}>
            <span><SealCheck size={14} weight="fill" aria-hidden="true" /> من تقويم الجامعة الرسمي</span>
            <span>راجعناه {formatGregorian(CHECKED_ON)}</span>
            <span>بتوقيت السعودية</span>
          </div>
          <nav className={styles.toc} aria-label="محتويات الصفحة">
            <ol>{TOC_ITEMS.map(([id, label]) => (<li key={id}><a href={`#${id}`}>{label}</a></li>))}</ol>
          </nav>
        </header>

        <section className={styles.live} aria-label={`عد تنازلي لمواعيد ${uni.name}`}>
          <UniversityCalendarLive slug={uni.slug} />
        </section>

        <ToolInArticleAd slotId={`mid-university-calendar-${uni.slug}`} />

        <section id="calendar-faq" className={styles.section}>
          <h2>أسئلة طلاب {uni.shortName} عن مواعيد 1448</h2>
          <div className={styles.faq}>
            {faqItems.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="calendar-sources" className={styles.section}>
          <h2>من أين جاءت هذه المواعيد؟</h2>
          <p className={styles.sectionLead}>
            كل تاريخ في الصفحة منقول من تقويم الجامعة نفسها، والتاريخ الهجري يطابق تقويم أم القرى. إذا أعلنت الجامعة
            تعديلاً أو إجازة إضافية، فإعلانها هو المرجع.
          </p>
          <ul className={styles.sources}>
            <li>
              <a href={uni.source.href} target="_blank" rel="noopener noreferrer">{uni.source.label}</a>
              <span className={styles.sourceMeta}>{uni.source.publishedLabel} · راجعناه {formatGregorian(CHECKED_ON)}</span>
            </li>
            {uni.source.secondaryHref ? (
              <li>
                <a href={uni.source.secondaryHref} target="_blank" rel="noopener noreferrer">تقويم الفصل الحالي على موقع العمادة</a>
                <span className={styles.sourceMeta}>راجعناه {formatGregorian(CHECKED_ON)}</span>
              </li>
            ) : null}
          </ul>
        </section>

        <section id="calendar-more" className={styles.section}>
          <h2>تقويم جامعات أخرى ومواعيد مفيدة</h2>
          <div className={styles.links}>
            {others.map((item) => (
              <Link key={item.slug} href={`${UNIVERSITY_CALENDAR_HUB_PATH}/${item.slug}`}>{item.name}</Link>
            ))}
            <Link href={UNIVERSITY_CALENDAR_HUB_PATH}>مقارنة مواعيد كل الجامعات</Link>
            <Link href="/tools/education/saudi-school-calendar">التقويم الدراسي للمدارس 1448</Link>
            <Link href="/date/converter">تحويل التاريخ هجري وميلادي</Link>
            <Link href="/date/today">تاريخ اليوم هجري وميلادي</Link>
            <Link href="/tools/education/gpa">حساب المعدل الجامعي</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
