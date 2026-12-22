import Link from 'next/link';
import { ArrowLeft, GraduationCap, SealCheck } from '@phosphor-icons/react/ssr';

import styles from '@/components/calculators/UniversityCalendar.module.css';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { JsonLd } from '@/components/seo/JsonLd';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import {
  CHECKED_ON,
  UNIVERSITY_CALENDARS,
  UNIVERSITY_CALENDAR_HUB_PATH,
  findEvent,
  formatGregorian,
} from '@/lib/calculators/university-calendar';
import { buildPrincipalPageSearchCoverage } from '@/lib/seo/page-search-coverage';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();
const PAGE = CALCULATOR_ROUTES.find((item) => item.slug === 'university-calendar');

const FAQ_ITEMS = [
  {
    question: 'متى يبدأ الفصل الدراسي الثاني 1448 في الجامعات السعودية؟',
    answer:
      'معظم الجامعات التي نشرت تقويمها تبدأ الفصل الثاني يوم الأحد 17 يناير 2027 (9 شعبان 1448هـ)، ومنها جامعة الملك عبدالعزيز وأم القرى والإمام. جامعة الملك فهد للبترول والمعادن تبدأ أبكر، يوم الأحد 10 يناير 2027. افتح صفحة جامعتك لترى العد التنازلي الدقيق.',
  },
  {
    question: 'هل التقويم الجامعي هو نفسه التقويم الدراسي للمدارس؟',
    answer:
      'لا. كل جامعة تعتمد تقويمها الخاص، فتختلف بداية الدراسة والاختبارات وطول إجازات الأعياد عن المدارس وعن الجامعات الأخرى. لمواعيد المدارس استخدم صفحة التقويم الدراسي للتعليم العام.',
  },
  {
    question: 'لماذا تختلف إجازة عيد الفطر من جامعة لأخرى؟',
    answer:
      'كل جامعة تحدد بداية الإجازة ونهايتها في تقويمها. بعضها يبدأ الإجازة بعد دوام الخميس 18 رمضان، وبعضها قبل ذلك أو بعده بأيام، لكن العودة بعد العيد متقاربة. لذلك اعتمد دائماً على تقويم جامعتك لا على جامعة صديقك.',
  },
  {
    question: 'ماذا يعني "بعد نهاية دوام الخميس" في التقويم الجامعي؟',
    answer:
      'يعني أن الخميس يوم دراسة عادي، وتبدأ الإجازة فعلياً من الجمعة. العد التنازلي في صفحة كل جامعة يحسب حتى التاريخ الذي كتبته الجامعة.',
  },
  {
    question: 'جامعتي غير موجودة في القائمة، ماذا أفعل؟',
    answer:
      'نضيف الجامعة عندما ننقل تقويمها من مصدرها الرسمي ونتحقق من تواريخه. إلى ذلك الحين راجع صفحة عمادة القبول والتسجيل في جامعتك، فهي المرجع الرسمي لكل المواعيد.',
  },
];

const COVERAGE = buildPrincipalPageSearchCoverage({ title: PAGE.heroTitle, keywords: PAGE.keywords, faqItems: FAQ_ITEMS });

export const metadata = buildCanonicalMetadata({
  title: PAGE.heroTitle,
  description: PAGE.description,
  keywords: COVERAGE.metadataKeywords,
  url: `${SITE_URL}${PAGE.href}`,
});

function UniversityCard({ uni }) {
  const s2 = findEvent(uni, 's2-start');
  const finals = findEvent(uni, 's2-finals') || findEvent(uni, 's1-finals');
  const yearEnd = findEvent(uni, 's2-yearend') || findEvent(uni, 's2-grades') || findEvent(uni, 's1-midyear');
  return (
    <Link href={`${UNIVERSITY_CALENDAR_HUB_PATH}/${uni.slug}`} className={styles.uniCard}>
      <div className={styles.uniHead}>
        <span className={styles.icon} aria-hidden="true"><GraduationCap size={18} weight="duotone" /></span>
        <div>
          <div className={styles.uniName}>{uni.name}</div>
          <div className={styles.uniCity}>{uni.city}</div>
        </div>
      </div>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>بداية الفصل الثاني</dt>
          <dd>{s2 ? formatGregorian(s2.start, { withWeekday: true }) : 'لم تنشره الجامعة بعد'}</dd>
        </div>
        {finals ? (
          <div className={styles.fact}>
            <dt>{s2 ? 'نهائي الفصل الثاني' : 'نهائي الفصل الأول'}</dt>
            <dd>{formatGregorian(finals.start)}</dd>
          </div>
        ) : null}
        {yearEnd ? (
          <div className={styles.fact}>
            <dt>{s2 ? 'نهاية العام' : 'نهاية إجازة منتصف العام'}</dt>
            <dd>{formatGregorian(yearEnd.end || yearEnd.start)}</dd>
          </div>
        ) : null}
      </dl>
      <span className={styles.uniMore}>العد التنازلي وكل المواعيد <ArrowLeft size={14} weight="bold" aria-hidden="true" /></span>
    </Link>
  );
}

export default function UniversityCalendarHubPage() {
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'الأدوات', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'التعليم', item: `${SITE_URL}/tools/education` },
        { '@type': 'ListItem', position: 4, name: 'التقويم الجامعي 1448', item: `${SITE_URL}${PAGE.href}` },
      ],
    },
    buildFreeToolPageSchema({
      siteUrl: SITE_URL,
      path: PAGE.href,
      name: PAGE.title,
      description: PAGE.description,
      about: ['التقويم الجامعي 1448', ...UNIVERSITY_CALENDARS.map((uni) => ({ '@type': 'CollegeOrUniversity', name: uni.name }))],
      keywords: COVERAGE.metadataKeywords,
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: UNIVERSITY_CALENDARS.map((uni, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `تقويم ${uni.name} 1448`,
        url: `${SITE_URL}${UNIVERSITY_CALENDAR_HUB_PATH}/${uni.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
    },
  ];

  return (
    <main className="bg-base text-primary" dir="rtl" lang="ar">
      <JsonLd data={schema} />
      <ToolTopAdSlot slotId="top-university-calendar" />

      <div className={styles.page}>
        <header className={styles.hero}>
          <span className={styles.kicker}><GraduationCap size={14} weight="bold" aria-hidden="true" /> العام الجامعي 1448هـ</span>
          <h1>التقويم الجامعي 1448 في الجامعات السعودية</h1>
          <p className={styles.answer}>
            يبدأ الفصل الدراسي الثاني في أغلب الجامعات السعودية يوم <strong>الأحد 17 يناير 2027 (9 شعبان 1448هـ)</strong>،
            وفي جامعة الملك فهد للبترول والمعادن يوم <strong>10 يناير 2027</strong>. اختر جامعتك لترى كم باقي على كل موعد،
            من الاختبارات إلى إجازة العيد ونهاية العام.
          </p>
          <div className={styles.trust}>
            <span><SealCheck size={14} weight="fill" aria-hidden="true" /> من تقويمات الجامعات الرسمية</span>
            <span>راجعناها {formatGregorian(CHECKED_ON)}</span>
          </div>
        </header>

        <section id="universities" className={styles.section} style={{ marginBlockStart: 'var(--space-8)' }}>
          <h2 className={styles.srOnly}>اختر جامعتك</h2>
          <div className={styles.compare}>
            {UNIVERSITY_CALENDARS.map((uni) => (
              <UniversityCard key={uni.slug} uni={uni} />
            ))}
          </div>
        </section>

        <ToolInArticleAd slotId="mid-university-calendar" />

        <section id="how-to-read" className={styles.section}>
          <h2>كيف تقرأ التقويم الجامعي دون أن تفوتك مهلة؟</h2>
          <div className={styles.faq}>
            <details open>
              <summary>المواعيد ثلاثة أنواع</summary>
              <p>
                مواعيد دراسة (بداية الفصل والعودة بعد الإجازات)، ومواعيد اختبارات (نصفية ونهائية وبديلة)، ومهل إدارية
                مثل التسجيل والحذف والاعتذار والانسحاب. المهل الإدارية هي التي تضيع غالباً، لأنها قصيرة وتنتهي في يوم محدد.
              </p>
            </details>
            <details>
              <summary>التاريخ الهجري هو الأصل</summary>
              <p>
                الجامعات السعودية تكتب الهجري أولاً، والتواريخ هنا تطابق تقويم أم القرى. إذا أردت تحويل تاريخ آخر
                بنفسك فاستخدم محول التاريخ.
              </p>
            </details>
            <details>
              <summary>أضف المواعيد إلى جوالك مرة واحدة</summary>
              <p>
                في صفحة كل جامعة زر يحمّل ملف تقويم فيه كل المواعيد. افتحه من جوالك فتضاف إلى تقويم آبل أو جوجل أو
                أوتلوك، وتصلك التذكيرات من غير أن تعود للصفحة.
              </p>
            </details>
          </div>
        </section>

        <section id="hub-faq" className={styles.section}>
          <h2>أسئلة شائعة عن التقويم الجامعي 1448</h2>
          <div className={styles.faq}>
            {FAQ_ITEMS.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="hub-sources" className={styles.section}>
          <h2>المصادر الرسمية لكل جامعة</h2>
          <ul className={styles.sources}>
            {UNIVERSITY_CALENDARS.map((uni) => (
              <li key={uni.slug}>
                <a href={uni.source.href} target="_blank" rel="noopener noreferrer">{uni.source.label}</a>
                <span className={styles.sourceMeta}>{uni.source.publishedLabel} · راجعناه {formatGregorian(CHECKED_ON)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="hub-more" className={styles.section}>
          <h2>مواعيد أخرى قد تحتاجها</h2>
          <div className={styles.links}>
            <Link href="/tools/education/saudi-school-calendar">التقويم الدراسي للمدارس 1448</Link>
            <Link href="/date/converter">تحويل التاريخ هجري وميلادي</Link>
            <Link href="/date/today">تاريخ اليوم</Link>
            <Link href="/tools/education/gpa">حساب المعدل الجامعي</Link>
            <Link href="/tools/education/gpa-to-percent">تحويل المعدل إلى نسبة</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
