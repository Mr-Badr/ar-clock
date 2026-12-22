import { cacheLife, cacheTag } from 'next/cache';
import { Armchair } from '@phosphor-icons/react/ssr';

import AdBlogSidebar from '@/components/ads/AdBlogSidebar';
import { DurationBars } from '@/components/holidays/HolidayVisuals';
import { FormulaCard } from '@/components/tools-v2/FormulaCard';
import { ReferenceGrid } from '@/components/tools-v2/ReferenceGrid';
import RetirementAgeGermanyCalculator from '@/components/tools-v2/RetirementAgeGermanyCalculator.client';
import TocScrollSpy from '@/components/tools-v2/TocScrollSpy.client';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import { buildFinancePageSearchCoverage } from '@/lib/calculators/finance-search-coverage';
import {
  EARLY_DEDUCTION_PER_MONTH,
  LATE_BONUS_PER_MONTH,
  ageAr,
  ageMonths,
  birthYearTable,
  roundPct,
} from '@/lib/calculators/retirement-age-germany';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();
const PAGE = CALCULATOR_ROUTES.find((item) => item.slug === 'retirement-age-germany');
const LAW = 'https://www.gesetze-im-internet.de/sgb_6';

const FAQ_ITEMS = [
  {
    question: 'كم سن التقاعد في ألمانيا؟',
    answer: 'سن التقاعد العادي في ألمانيا 67 سنة لكل من وُلد سنة 1964 أو بعدها. مواليد 1958 إلى 1963 في مرحلة انتقالية: من 66 سنة (مواليد 1958) حتى 66 سنة و10 أشهر (مواليد 1963). تحتاج 5 سنوات اشتراك على الأقل لتستحق المعاش.',
  },
  {
    question: 'هل يمكن التقاعد في ألمانيا في سن 63؟',
    answer: 'نعم، إذا كان لديك 35 سنة اشتراك، لكن مع خصم دائم 0.3% عن كل شهر قبل سن تقاعدك العادي. لمواليد 1964 وما بعدها يعني التقاعد في 63 خصماً 14.4% من معاشك مدى الحياة. "التقاعد في 63 بلا خصم" كان لمواليد ما قبل 1953 فقط؛ اليوم يرتفع هذا السن تدريجياً إلى 65.',
  },
  {
    question: 'ما هو التقاعد بعد 45 سنة عمل في ألمانيا؟',
    answer: 'هو معاش "المؤمَّن لهم لمدة طويلة جداً" (besonders langjährig Versicherte): إذا جمعت 45 سنة اشتراك تتقاعد بلا أي خصم في سن 65 لمواليد 1964 وما بعدها، وبين 64 و64 سنة و10 أشهر لمواليد 1958 إلى 1963. لا يمكن أخذه قبل هذا السن.',
  },
  {
    question: 'كم يُخصم من المعاش عند التقاعد المبكر في ألمانيا؟',
    answer: '0.3% عن كل شهر تتقاعد فيه قبل سنك العادي، أي 3.6% عن كل سنة، والخصم يبقى طوال حياتك ولا يُلغى عند بلوغك 67. أقصى خصم لمعاش 35 سنة هو 14.4% (4 سنوات مبكراً)، ولمعاش ذوي الإعاقة الشديدة 10.8% (3 سنوات).',
  },
  {
    question: 'متى أستلم أول معاش تقاعد في ألمانيا؟',
    answer: 'يبدأ المعاش في أول يوم من الشهر التالي لبلوغك السن المطلوب. ولأن القانون يعتبرك بلغت السن في اليوم السابق لعيد ميلادك، فمن وُلد في اليوم الأول من الشهر يبدأ معاشه قبل غيره بشهر. قدّم طلبك قبل الموعد بثلاثة أشهر تقريباً حتى لا يتأخر الصرف.',
  },
  {
    question: 'ما هو سن التقاعد لذوي الإعاقة في ألمانيا؟',
    answer: 'إذا كانت لديك إعاقة شديدة معترف بها (درجة 50 فأكثر) و35 سنة اشتراك، تتقاعد بلا خصم في 65 لمواليد 1964 وما بعدها، أو من 62 مع خصم 10.8%. لمواليد 1958 إلى 1963 السن بين 64 و64 سنة و10 أشهر، والمبكر بين 61 و61 سنة و10 أشهر.',
  },
  {
    question: 'هل تُحسب سنوات عملي في بلدي الأصلي في التقاعد الألماني؟',
    answer: 'لا تُحسب تلقائياً. تُضم سنوات العمل في دول الاتحاد الأوروبي، وفي الدول التي بينها وبين ألمانيا اتفاقية ضمان اجتماعي مثل تركيا والمغرب وتونس، لاستحقاق المعاش (كل دولة تدفع عن سنواتها). سنوات العمل في دولة بلا اتفاقية لا تدخل في حساب الـ5 أو 35 أو 45 سنة.',
  },
  {
    question: 'ماذا يحدث إذا تأخرت في طلب المعاش بعد سن التقاعد؟',
    answer: `يزيد معاشك ${LATE_BONUS_PER_MONTH}% عن كل شهر تؤجله بعد سن تقاعدك العادي، أي 6% عن كل سنة، وتبقى الزيادة مدى الحياة.`,
  },
];

const STATIC_CONTENT = {
  faqItems: FAQ_ITEMS,
  searchProfile: {
    primary: 'سن التقاعد في ألمانيا',
    secondary: ['حساب سن التقاعد في ألمانيا', 'التقاعد المبكر في ألمانيا', 'التقاعد في ألمانيا بعد 45 سنة عمل', 'Rente mit 63'],
  },
};
const SEARCH_COVERAGE = buildFinancePageSearchCoverage(PAGE, STATIC_CONTENT);

export const metadata = buildCanonicalMetadata({
  title: PAGE.heroTitle,
  description: PAGE.description,
  keywords: SEARCH_COVERAGE.metadataKeywords,
  url: `${SITE_URL}${PAGE.href}`,
});

const TOC_ITEMS = [
  ['calculator', 'الحاسبة'],
  ['by-year', 'حسب سنة الميلاد'],
  ['ways', 'طرق التقاعد'],
  ['deduction', 'خصم التقاعد المبكر'],
  ['years', 'سنوات الاشتراك'],
  ['faq', 'الأسئلة الشائعة'],
];

const SOURCES = [
  { label: 'SGB VI §35 — سن التقاعد العادي (67)', href: `${LAW}/__35.html` },
  { label: 'SGB VI §235 — جدول المرحلة الانتقالية حسب سنة الميلاد', href: `${LAW}/__235.html` },
  { label: 'SGB VI §36 و§236 — معاش 35 سنة اشتراك', href: `${LAW}/__36.html` },
  { label: 'SGB VI §37 و§236a — معاش ذوي الإعاقة الشديدة', href: `${LAW}/__37.html` },
  { label: 'SGB VI §38 و§236b — معاش 45 سنة اشتراك', href: `${LAW}/__38.html` },
  { label: 'SGB VI §77 — خصم 0.3% وزيادة 0.5% عن كل شهر', href: `${LAW}/__77.html` },
  { label: 'SGB VI §99 — بداية المعاش', href: `${LAW}/__99.html` },
  { label: 'SGB VI §50 — شرط 5 سنوات اشتراك', href: `${LAW}/__50.html` },
  { label: 'Deutsche Rentenversicherung — الجهة الرسمية وكشف الحساب', href: 'https://www.deutsche-rentenversicherung.de/' },
];

async function getTodayIso() {
  'use cache';
  cacheTag('calculator-retirement-age-germany');
  cacheLife('hours');
  return new Date().toISOString().slice(0, 10);
}

export default async function RetirementAgeGermanyPage() {
  const todayIso = await getTodayIso();
  const table = birthYearTable();
  const BASE = 65 * 12;
  const byYearRows = table.map((r) => ({
    key: String(r.year),
    label: r.year === 1964 ? 'مواليد 1964 وما بعدها' : `مواليد ${r.year}`,
    value: ageMonths(r.regular) - BASE,
    valueText: ageAr(r.regular),
    sub: `بعد 45 سنة اشتراك: ${ageAr(r.longService)} · إعاقة شديدة: ${ageAr(r.disabled)} (مبكراً ${ageAr(r.disabledEarliest)})`,
  }));
  const deductionChips = [12, 24, 36, 48].map((m) => ({
    rtl: true,
    value: `${roundPct(m * EARLY_DEDUCTION_PER_MONTH)}%`,
    meta: m === 12 ? 'سنة واحدة مبكراً' : m === 24 ? 'سنتان مبكراً' : `${m / 12} سنوات مبكراً`,
  }));

  const breadcrumbSchema = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'الأدوات', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'مواعيد ودفعات دولية', item: `${SITE_URL}/tools/international-benefits` },
      { '@type': 'ListItem', position: 4, name: PAGE.title, item: `${SITE_URL}${PAGE.href}` },
    ],
  };
  const softwareSchema = buildFreeToolPageSchema({
    siteUrl: SITE_URL, path: PAGE.href, name: PAGE.title, description: PAGE.description,
    about: SEARCH_COVERAGE.schemaAbout, keywords: SEARCH_COVERAGE.metadataKeywords,
  });
  const faqSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };

  return (
    <main className="guide-v2 bg-base text-primary" dir="rtl" lang="ar">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <ToolTopAdSlot slotId="top-retirement-age-germany" />

      <div className="guide-v2-shell">
        <div className="guide-v2-page-grid">
          <div className="guide-v2-main">
            <div className="guide-v2-hero">
              <span className="guide-v2-kicker">{PAGE.badge}</span>
              <h1>{PAGE.heroTitle}</h1>
              <p className="guide-v2-lead">{PAGE.description}</p>
            </div>

            <div className="guide-v2-verdict">
              <span className="guide-v2-verdict-icon" aria-hidden="true"><Armchair size={20} weight="bold" /></span>
              <div>
                <p className="guide-v2-verdict-title">الخلاصة السريعة</p>
                <p className="guide-v2-verdict-body">
                  سن التقاعد في ألمانيا <strong style={{ color: 'var(--green-text)' }}>67 سنة</strong> لكل من وُلد سنة
                  1964 أو بعدها، وبين 66 و66 سنة و10 أشهر لمواليد 1958 إلى 1963. تستطيع التقاعد من <strong>63</strong>{' '}
                  إذا كان لديك 35 سنة اشتراك لكن بخصم يصل إلى 14.4%، أو من <strong>65 بلا خصم</strong> إذا جمعت 45 سنة.
                </p>
              </div>
            </div>

            <TocScrollSpy items={TOC_ITEMS} variant="mobile" />

            <article className="guide-v2-article">
              <section id="calculator">
                <h2>متى تتقاعد أنت؟ احسبها بتاريخ ميلادك</h2>
                <p>
                  أدخل تاريخ ميلادك وعدد سنوات الاشتراك التي تتوقع أن تجمعها حتى التقاعد. ستظهر لك كل أنواع
                  المعاش التي تستحقها، وتاريخ أول معاش بالشهر، وكم يُخصم إن تقاعدت مبكراً.
                </p>
                <RetirementAgeGermanyCalculator todayIso={todayIso} />
              </section>

              <section id="by-year">
                <h2>سن التقاعد في ألمانيا حسب سنة الميلاد</h2>
                <p>
                  رفع القانون سن التقاعد تدريجياً من 65 إلى 67. طول العمود هو ما زاد على 65 سنة، وتحت كل سنة
                  ميلاد سنّ معاش الـ45 سنة وسنّ معاش الإعاقة الشديدة:
                </p>
                <DurationBars rows={byYearRows} caption="سن التقاعد العادي حسب سنة الميلاد" />
              </section>

              <section id="ways">
                <h2>4 طرق للتقاعد في ألمانيا: أيها يناسبك؟</h2>
                <p>ليس هناك سن تقاعد واحد. السن الذي يخصك يتبع عدد سنوات اشتراكك ووضعك الصحي:</p>
                <div className="tool-v2-plain-block"><h3>المعاش العادي (Regelaltersrente)</h3><p>يكفيك 5 سنوات اشتراك. تتقاعد في 67 (أو حسب سنة ميلادك قبل 1964) بلا خصم. هو الطريق الوحيد إن كانت سنواتك أقل من 35.</p></div>
                <div className="tool-v2-plain-block"><h3>معاش 35 سنة اشتراك</h3><p>تأخذه بلا خصم في سنك العادي، أو مبكراً من 63 مع خصم 0.3% عن كل شهر مبكر. هذا ما يقصده الناس غالباً بـ "Rente mit 63".</p></div>
                <div className="tool-v2-plain-block"><h3>معاش 45 سنة اشتراك</h3><p>أفضل الطرق لمن عمل طويلاً: 65 سنة بلا أي خصم لمواليد 1964 وما بعدها. لا يمكن أخذه أبكر من ذلك.</p></div>
                <div className="tool-v2-plain-block"><h3>معاش ذوي الإعاقة الشديدة</h3><p>مع إعاقة معترف بها بدرجة 50 فأكثر و35 سنة اشتراك: 65 بلا خصم، أو من 62 مع خصم 10.8%. الاعتراف بالإعاقة يجب أن يكون قائماً عند بدء المعاش.</p></div>
              </section>

              <ToolInArticleAd slotId="mid-retirement-age-germany" />

              <section id="deduction">
                <h2>كم يُخصم من معاشك إذا تقاعدت مبكراً؟</h2>
                <p>
                  الخصم ثابت مدى الحياة: لا يختفي عندما تبلغ 67. لهذا قارن جيداً بين أن تبدأ مبكراً بمعاش أقل، أو
                  أن تنتظر بمعاش كامل. هذه نسب الخصم حسب عدد سنوات التقاعد المبكر:
                </p>
                <ReferenceGrid items={deductionChips} />
                <FormulaCard
                  label="كيف يُحسب الخصم"
                  note={`وبالعكس: كل شهر تؤجل فيه معاشك بعد سنك العادي يزيده ${LATE_BONUS_PER_MONTH}% (المادة 77 من الكتاب السادس لقانون الضمان الاجتماعي).`}
                >
                  الخصم = عدد الأشهر قبل سنك العادي × 0.3%
                </FormulaCard>
              </section>

              <section id="years">
                <h2>ما الذي يُحسب في سنوات الاشتراك؟</h2>
                <p>
                  سنوات الاشتراك ليست سنوات إقامتك في ألمانيا، بل المدد المسجلة في حسابك لدى التأمين التقاعدي
                  الألماني (Deutsche Rentenversicherung). أهم ما يجب أن تعرفه:
                </p>
                <div className="tool-v2-plain-block"><h3>كشف حسابك هو المرجع</h3><p>تصلك رسالة سنوية اسمها Renteninformation فيها مددك المسجلة وتقدير معاشك. إن لم تصلك، اطلبها من موقع الـ DRV مجاناً، وصحّح أي فترة ناقصة مبكراً لا قبل التقاعد بشهر.</p></div>
                <div className="tool-v2-plain-block"><h3>العمل قبل ألمانيا</h3><p>سنوات عملك في دول الاتحاد الأوروبي، وفي دول لها اتفاقية ضمان اجتماعي مع ألمانيا مثل تركيا والمغرب وتونس، تُضم لحساب الاستحقاق. أما الدول بلا اتفاقية فلا تُحسب سنواتها.</p></div>
                <div className="tool-v2-plain-block"><h3>إذا عدت إلى بلدك</h3><p>معاشك الألماني حق لك حتى لو غادرت ألمانيا، ويُصرف في الخارج عادة، لكن الشروط تختلف حسب جنسيتك وبلد إقامتك. اسأل الـ DRV قبل الانتقال.</p></div>
              </section>

              <section id="faq">
                <h2>أسئلة عن سن التقاعد في ألمانيا</h2>
                <div className="guide-v2-faq">
                  {FAQ_ITEMS.map((item) => (
                    <details key={item.question}>
                      <summary>{item.question}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>

              <section id="sources">
                <h2>مصادر</h2>
                <ul>{SOURCES.map((s) => (<li key={s.href}><a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>))}</ul>
              </section>
            </article>
          </div>

          <aside className="guide-v2-toc-rail">
            <TocScrollSpy items={TOC_ITEMS} variant="desktop" />
            <AdBlogSidebar slotId="sidebar-retirement-age-germany" className="guide-v2-toc-card" />
          </aside>
        </div>
      </div>
    </main>
  );
}
