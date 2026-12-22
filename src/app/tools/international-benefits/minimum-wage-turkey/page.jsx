import { cacheLife, cacheTag } from 'next/cache';
import { Coins } from '@phosphor-icons/react/ssr';

import AdBlogSidebar from '@/components/ads/AdBlogSidebar';
import { DurationBars } from '@/components/holidays/HolidayVisuals';
import { FormulaCard } from '@/components/tools-v2/FormulaCard';
import { ReferenceGrid } from '@/components/tools-v2/ReferenceGrid';
import TocScrollSpy from '@/components/tools-v2/TocScrollSpy.client';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import { buildFinancePageSearchCoverage } from '@/lib/calculators/finance-search-coverage';
import { buildTurkeyContent } from '@/lib/calculators/minimum-wage-content';
import {
  TR_DAYS_PER_MONTH,
  TR_EMPLOYEE_DEDUCTION_RATE,
  TR_HOURS_PER_MONTH,
  TR_MIN_WAGE,
  TR_PENDING,
  formatMoney,
  percentChange,
  pickByDate,
  yearOf,
} from '@/lib/calculators/minimum-wage-data';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();
const PAGE = CALCULATOR_ROUTES.find((item) => item.slug === 'minimum-wage-turkey');
const LATEST = TR_MIN_WAGE[TR_MIN_WAGE.length - 1];
const STATIC_CONTENT = buildTurkeyContent({ wage: LATEST, pending: TR_PENDING, pendingOverdue: false });
const SEARCH_COVERAGE = buildFinancePageSearchCoverage(PAGE, STATIC_CONTENT);

export const metadata = buildCanonicalMetadata({
  title: PAGE.heroTitle,
  description: PAGE.description,
  keywords: SEARCH_COVERAGE.metadataKeywords,
  url: `${SITE_URL}${PAGE.href}`,
});

const TOC_ITEMS = [
  ['figures', 'الأرقام'],
  ['net', 'حساب الصافي'],
  ['history', 'الزيادات'],
  ['announcement', 'موعد الإعلان'],
  ['faq', 'الأسئلة الشائعة'],
];

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function fromLabel(iso) {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS_AR[m - 1]} ${y}`;
}

async function buildPageModel() {
  'use cache';
  cacheTag('calculator-minimum-wage-turkey');
  cacheLife('hours');
  return pickByDate(TR_MIN_WAGE, Date.now());
}

export default async function MinimumWageTurkeyPage() {
  const picked = await buildPageModel();
  const wage = picked.current || LATEST;
  const pending = TR_PENDING;
  // The pending year has started but its figure is not in our data yet: say so instead of
  // presenting last year's figure as current.
  const pendingOverdue = Boolean(pending && picked.today >= `${pending.year}-01-01`);
  const content = buildTurkeyContent({ wage, pending, pendingOverdue });
  const faqItems = content.faqItems;
  const y = yearOf(wage);

  const historyRows = TR_MIN_WAGE.map((e, i) => {
    const prev = i > 0 ? TR_MIN_WAGE[i - 1] : null;
    const change = prev ? percentChange(prev.net, e.net) : null;
    return {
      key: e.from,
      label: `من ${fromLabel(e.from)}`,
      value: e.net,
      valueText: `${formatMoney(e.net)} ليرة`,
      sub: `إجمالي ${formatMoney(e.gross)} ليرة${change !== null ? ` · +${change}% عن الفترة السابقة` : ''}`,
    };
  }).reverse();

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
    mainEntity: faqItems.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };

  return (
    <main className="guide-v2 bg-base text-primary" dir="rtl" lang="ar">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <ToolTopAdSlot slotId="top-minimum-wage-turkey" />

      <div className="guide-v2-shell">
        <div className="guide-v2-page-grid">
          <div className="guide-v2-main">
            <div className="guide-v2-hero">
              <span className="guide-v2-kicker">{PAGE.badge}</span>
              <h1>{PAGE.heroTitle}</h1>
              <p className="guide-v2-lead">{PAGE.description}</p>
            </div>

            <div className="guide-v2-verdict">
              <span className="guide-v2-verdict-icon" aria-hidden="true"><Coins size={20} weight="bold" /></span>
              <div>
                <p className="guide-v2-verdict-title">الخلاصة السريعة</p>
                <p className="guide-v2-verdict-body">
                  {pending && !pendingOverdue ? (
                    <>
                      الحد الأدنى للأجور في تركيا {pending.year} <strong>لم يُعلن بعد</strong>، والمتوقع إعلانه{' '}
                      {pending.expected}. المطبق الآن رقم {y}:{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(wage.net)} ليرة صافي</strong> و
                      {formatMoney(wage.gross)} ليرة إجمالي في الشهر.
                    </>
                  ) : pendingOverdue ? (
                    <>
                      بدأ تطبيق الحد الأدنى لعام {pending.year} في 1 يناير. آخر رقم مسجل هنا هو رقم {y}:{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(wage.net)} ليرة صافي</strong> و
                      {formatMoney(wage.gross)} ليرة إجمالي. راجع جدول وزارة العمل في المصادر للرقم الجديد.
                    </>
                  ) : (
                    <>
                      الحد الأدنى للأجور في تركيا {y}:{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(wage.net)} ليرة صافي</strong> و
                      {formatMoney(wage.gross)} ليرة إجمالي في الشهر، من 1 {fromLabel(wage.from)}.
                    </>
                  )}
                </p>
              </div>
            </div>

            <TocScrollSpy items={TOC_ITEMS} variant="mobile" />

            <article className="guide-v2-article">
              <section id="figures">
                <h2>الحد الأدنى للأجور في تركيا {y}: الصافي والإجمالي واليومي</h2>
                <p>
                  {pending && !pendingOverdue
                    ? `هذه أرقام ${y} المطبقة حتى 31 ديسمبر. يوم إعلان رقم ${pending.year} نضعه هنا بنفس التفصيل.`
                    : `هذه الأرقام الرسمية المطبقة من 1 ${fromLabel(wage.from)}.`}
                </p>
                <ReferenceGrid
                  items={[
                    { rtl: true, value: `${formatMoney(wage.net)} ليرة`, meta: 'صافي شهري (ما تستلمه)' },
                    { rtl: true, value: `${formatMoney(wage.gross)} ليرة`, meta: 'إجمالي شهري (brüt)' },
                    { rtl: true, value: `${formatMoney(wage.gross / TR_DAYS_PER_MONTH)} ليرة`, meta: 'أجر يومي إجمالي' },
                    { rtl: true, value: `${formatMoney(wage.net / TR_DAYS_PER_MONTH)} ليرة`, meta: 'أجر يومي صافي' },
                    { rtl: true, value: `${formatMoney(wage.gross / TR_HOURS_PER_MONTH)} ليرة`, meta: 'أجر الساعة إجمالي' },
                    { rtl: true, value: `${formatMoney(wage.gross * 12)} ليرة`, meta: 'إجمالي سنوي' },
                  ]}
                />
              </section>

              <section id="net">
                <h2>كيف يُحسب صافي الحد الأدنى للأجور في تركيا؟</h2>
                <p>
                  منذ 2022 لا تُقتطع ضريبة دخل ولا ضريبة دمغة على مبلغ الحد الأدنى للأجور. يبقى اقتطاعان فقط
                  يدفعهما صاحب العمل عنك من راتبك قبل أن يحوله لك:
                </p>
                <ReferenceGrid
                  items={[
                    { rtl: true, value: '14%', meta: 'حصتك من الضمان الاجتماعي (SGK)' },
                    { rtl: true, value: '1%', meta: 'تأمين البطالة (İşsizlik)' },
                    { rtl: true, value: `${formatMoney(wage.gross * TR_EMPLOYEE_DEDUCTION_RATE)} ليرة`, meta: `مجموع الاقتطاع الشهري (${y})` },
                  ]}
                />
                <FormulaCard
                  label="الصافي من الإجمالي"
                  note={`مثال ${y}: ${formatMoney(wage.gross)} × 0.85 = ${formatMoney(wage.net)} ليرة. الأجر اليومي = الشهري ÷ ${TR_DAYS_PER_MONTH}، وأجر الساعة = الشهري ÷ ${TR_HOURS_PER_MONTH} (أسبوع عمل 45 ساعة).`}
                >
                  الصافي = الإجمالي × 0.85
                </FormulaCard>
              </section>

              <ToolInArticleAd slotId="mid-minimum-wage-turkey" />

              <section id="history">
                <h2>كم زاد الحد الأدنى للأجور في تركيا؟</h2>
                <p>الصافي الشهري لكل فترة منذ 2023، مع الإجمالي ونسبة الزيادة في الصافي عن الفترة السابقة:</p>
                <DurationBars rows={historyRows} caption="الحد الأدنى للأجور في تركيا، ليرة صافي في الشهر" />
              </section>

              <section id="announcement">
                <h2>متى يعلن الحد الأدنى للأجور في تركيا، ومن يقرره؟</h2>
                <div className="tool-v2-plain-block"><h3>لجنة من 15 عضواً</h3><p>لجنة تحديد الحد الأدنى للأجور (Asgari Ücret Tespit Komisyonu) تضم 5 ممثلين عن الحكومة و5 عن أصحاب العمل و5 عن نقابات العمال، وتقرر بالأغلبية.</p></div>
                <div className="tool-v2-plain-block"><h3>الإعلان في ديسمبر، والتطبيق من 1 يناير</h3><p>تجتمع اللجنة عادة 3 أو 4 مرات في ديسمبر، ويُنشر قرارها في الجريدة الرسمية ويبدأ تطبيقه على راتب يناير. في 2023 أُضيفت زيادة ثانية في يوليو بسبب التضخم.</p></div>
                {pending && !pendingOverdue ? (
                  <div className="tool-v2-plain-block"><h3>أين وصلت مفاوضات {pending.year}؟</h3><p>اجتمعت اللجنة يومي 9 و15 ديسمبر دون إعلان رقم، والاجتماع الثالث متوقع في الأسبوع الأخير من ديسمبر. الأرقام المتداولة في الأخبار تقديرات وسيناريوهات، لا الرقم الرسمي.</p></div>
                ) : null}
                <div className="tool-v2-plain-block"><h3>رقم واحد للجميع</h3><p>الحد الأدنى واحد في كل المدن والقطاعات ولكل الأعمار، ويشمل العامل الأجنبي الذي يعمل بإذن عمل، والسوري تحت الحماية المؤقتة إذا كان لديه إذن عمل.</p></div>
              </section>

              <section id="faq">
                <h2>أسئلة عن الحد الأدنى للأجور في تركيا</h2>
                <div className="guide-v2-faq">
                  {faqItems.map((item) => (
                    <details key={item.question}>
                      <summary>{item.question}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>

              <section id="sources">
                <h2>مصادر</h2>
                <ul>{content.sources.map((s) => (<li key={s.href}><a href={s.href} target="_blank" rel="noreferrer">{s.title}</a></li>))}</ul>
              </section>
            </article>
          </div>

          <aside className="guide-v2-toc-rail">
            <TocScrollSpy items={TOC_ITEMS} variant="desktop" />
            <AdBlogSidebar slotId="sidebar-minimum-wage-turkey" className="guide-v2-toc-card" />
          </aside>
        </div>
      </div>
    </main>
  );
}
