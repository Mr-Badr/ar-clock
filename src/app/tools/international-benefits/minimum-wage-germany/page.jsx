import { cacheLife, cacheTag } from 'next/cache';
import { Coins } from '@phosphor-icons/react/ssr';

import AdBlogSidebar from '@/components/ads/AdBlogSidebar';
import { DurationBars } from '@/components/holidays/HolidayVisuals';
import { FormulaCard } from '@/components/tools-v2/FormulaCard';
import MinimumWageGermanyCalculator from '@/components/tools-v2/MinimumWageGermanyCalculator.client';
import { ReferenceGrid } from '@/components/tools-v2/ReferenceGrid';
import TocScrollSpy from '@/components/tools-v2/TocScrollSpy.client';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import { buildFinancePageSearchCoverage } from '@/lib/calculators/finance-search-coverage';
import { buildGermanyContent } from '@/lib/calculators/minimum-wage-content';
import {
  DE_MIDIJOB_UPPER,
  DE_MINIJOB_LIMIT,
  DE_MIN_WAGE,
  formatMoney,
  hoursAr,
  minijobMaxWeeklyHours,
  monthlyFromHourly,
  percentChange,
  pickByDate,
  yearOf,
} from '@/lib/calculators/minimum-wage-data';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();
const PAGE = CALCULATOR_ROUTES.find((item) => item.slug === 'minimum-wage-germany');
const LATEST = DE_MIN_WAGE[DE_MIN_WAGE.length - 1];
const LATEST_MINIJOB = DE_MINIJOB_LIMIT[DE_MINIJOB_LIMIT.length - 1];
// Metadata/keywords use the latest enacted figure (what people search for in December too).
const STATIC_CONTENT = buildGermanyContent({ wage: LATEST, minijob: LATEST_MINIJOB, previous: DE_MIN_WAGE[DE_MIN_WAGE.length - 2] });
const SEARCH_COVERAGE = buildFinancePageSearchCoverage(PAGE, STATIC_CONTENT);

export const metadata = buildCanonicalMetadata({
  title: PAGE.heroTitle,
  description: PAGE.description,
  keywords: SEARCH_COVERAGE.metadataKeywords,
  url: `${SITE_URL}${PAGE.href}`,
});

const TOC_ITEMS = [
  ['calculator', 'الحاسبة'],
  ['monthly', 'كم في الشهر'],
  ['minijob', 'الميني جوب'],
  ['who', 'من يشمله'],
  ['history', 'الزيادات'],
  ['net', 'الصافي'],
  ['faq', 'الأسئلة الشائعة'],
];

const MONTHLY_HOURS = [40, 38, 35, 30, 20, 10];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function fromLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_AR[m - 1]} ${y}`;
}

async function buildPageModel() {
  'use cache';
  cacheTag('calculator-minimum-wage-germany');
  cacheLife('hours');
  const nowMs = Date.now();
  return { wage: pickByDate(DE_MIN_WAGE, nowMs), minijob: pickByDate(DE_MINIJOB_LIMIT, nowMs) };
}

const EXCLUDED = [
  { title: 'من هم دون 18 سنة', body: 'إذا لم تكمل تدريباً مهنياً بعد. بمجرد بلوغك 18 أو إكمال تدريبك يصبح الحد الأدنى حقاً لك.' },
  { title: 'المتدرب المهني (Azubi)', body: 'له حد أدنى خاص بأجر التدريب (Mindestausbildungsvergütung) يرتفع كل سنة تدريب، وليس أجر الساعة العادي.' },
  { title: 'التدريب ضمن الدراسة', body: 'التدريب الإلزامي في الجامعة أو المدرسة، والتدريب الاختياري حتى 3 أشهر. بعد 3 أشهر يُستحق الحد الأدنى.' },
  { title: 'العاطل لفترة طويلة', body: 'من كان عاطلاً سنة أو أكثر، في أول 6 أشهر فقط من عمله الجديد.' },
  { title: 'العمل التطوعي', body: 'العمل التطوعي الحقيقي دون مقابل، والعمل لدى جمعية بلا أجر.' },
];

export default async function MinimumWageGermanyPage() {
  const { wage, minijob } = await buildPageModel();
  const current = wage.current || LATEST;
  const next = wage.next;
  const minijobNow = minijob.current || LATEST_MINIJOB;
  const minijobNext = minijob.next;
  // In December the reader wants next year's figure first; it is already law.
  const headline = next || current;
  const headlineMinijob = minijobNext || minijobNow;
  const content = buildGermanyContent({ wage: headline, minijob: headlineMinijob, previous: next ? current : wage.previous });
  const faqItems = content.faqItems;
  const daysToNext = next
    ? Math.round((Date.parse(`${next.from}T00:00:00Z`) - Date.parse(`${wage.today}T00:00:00Z`)) / 86_400_000)
    : null;

  const calcOptions = [
    ...(next ? [{ key: current.from, label: String(yearOf(current)), hourly: current.hourly, minijob: minijobNow.monthly }] : []),
    { key: headline.from, label: String(yearOf(headline)), hourly: headline.hourly, minijob: headlineMinijob.monthly },
  ];

  const historyRows = DE_MIN_WAGE.filter((e) => e.from >= '2019-01-01').map((e, i, arr) => {
    const prev = i > 0 ? arr[i - 1] : null;
    const change = prev ? percentChange(prev.hourly, e.hourly) : null;
    return {
      key: e.from,
      label: fromLabel(e.from),
      value: e.hourly,
      valueText: `${formatMoney(e.hourly)} يورو`,
      sub: change !== null ? `+${change}% عن الرقم السابق` : null,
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

      <ToolTopAdSlot slotId="top-minimum-wage-germany" />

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
                  {next ? (
                    <>
                      من <strong>{fromLabel(next.from)}</strong> يصبح الحد الأدنى للأجور في ألمانيا{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(next.hourly)} يورو</strong> للساعة
                      {daysToNext > 0 ? ` (بعد ${daysToNext} يوماً)` : ''}، بدلاً من {formatMoney(current.hourly)} يورو الآن.
                      بدوام 40 ساعة أسبوعياً يعني ذلك {formatMoney(monthlyFromHourly(next.hourly, 40))} يورو إجمالي في الشهر،
                      وحد الميني جوب {headlineMinijob.monthly} يورو.
                    </>
                  ) : (
                    <>
                      الحد الأدنى للأجور في ألمانيا الآن{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(current.hourly)} يورو</strong> إجمالي للساعة
                      منذ {fromLabel(current.from)}. بدوام 40 ساعة أسبوعياً يعني ذلك{' '}
                      {formatMoney(monthlyFromHourly(current.hourly, 40))} يورو في الشهر، وحد الميني جوب {minijobNow.monthly} يورو.
                    </>
                  )}
                </p>
              </div>
            </div>

            <TocScrollSpy items={TOC_ITEMS} variant="mobile" />

            <article className="guide-v2-article">
              <section id="calculator">
                <h2>كم سيكون راتبك الشهري بالحد الأدنى؟</h2>
                <p>
                  القانون يحدد أجر الساعة فقط، فراتبك الشهري يتبع عدد ساعاتك. اختر ساعاتك أو اكتبها، وسترى
                  راتبك الإجمالي ونوع عملك (ميني جوب أو ميدي جوب أو عمل عادي).
                </p>
                <MinimumWageGermanyCalculator options={calcOptions} midijobUpper={DE_MIDIJOB_UPPER} />
              </section>

              <section id="monthly">
                <h2>الحد الأدنى للأجور في ألمانيا في الشهر حسب ساعات العمل</h2>
                <p>الأرقام بأجر {formatMoney(headline.hourly)} يورو للساعة ({yearOf(headline)})، إجمالي قبل الضرائب والاشتراكات:</p>
                <ReferenceGrid
                  items={MONTHLY_HOURS.map((h) => ({
                    rtl: true,
                    value: `${formatMoney(monthlyFromHourly(headline.hourly, h))} يورو`,
                    meta: `${hoursAr(h)} في الأسبوع`,
                  }))}
                />
                <FormulaCard
                  label="كيف نحسب الراتب الشهري"
                  note="52 أسبوعاً ÷ 12 شهراً = 4.33 أسبوع في الشهر في المتوسط، وهي الطريقة المعتمدة في كشوف الرواتب الألمانية."
                >
                  الراتب الشهري = أجر الساعة × ساعات الأسبوع × 52 ÷ 12
                </FormulaCard>
              </section>

              <ToolInArticleAd slotId="mid-minimum-wage-germany" />

              <section id="minijob">
                <h2>حد الميني جوب {yearOf(headlineMinijob)}: كم ساعة تستطيع أن تعمل؟</h2>
                <p>
                  الميني جوب عمل صغير لا تدفع عنه ضريبة دخل ولا اشتراكات تأمين صحي من راتبك. حده مربوط بالحد الأدنى
                  للأجور: كلما ارتفع أجر الساعة ارتفع الحد معه، حتى تبقى قادراً على العمل نحو 10 ساعات أسبوعياً.
                </p>
                <ReferenceGrid
                  items={[
                    { rtl: true, value: `${headlineMinijob.monthly} يورو`, meta: `حد الميني جوب الشهري (${yearOf(headlineMinijob)})` },
                    { rtl: true, value: hoursAr(minijobMaxWeeklyHours(headline.hourly, headlineMinijob.monthly)), meta: 'أقصى ساعات أسبوعية تقريباً' },
                    { rtl: true, value: `${formatMoney(headlineMinijob.monthly + 0.01)} إلى ${DE_MIDIJOB_UPPER.toLocaleString('en-US')} يورو`, meta: 'نطاق الميدي جوب (اشتراكات مخفضة)' },
                  ]}
                />
                <FormulaCard
                  label="كيف يُحسب حد الميني جوب"
                  note="يُقرَّب الناتج لأعلى إلى أقرب يورو كامل (المادة 8 من الكتاب الرابع لقانون الضمان الاجتماعي)."
                >
                  الحد = أجر الساعة × 10 ساعات × 13 أسبوعاً ÷ 3 أشهر
                </FormulaCard>
              </section>

              <section id="who">
                <h2>من يشمله الحد الأدنى للأجور في ألمانيا، ومن لا يشمله؟</h2>
                <p>
                  يشمل كل عامل عمره 18 سنة أو أكثر يعمل في ألمانيا: ألمانياً كان أو أجنبياً، بدوام كامل أو جزئي أو
                  ميني جوب أو عمل موسمي، وحتى إن كان صاحب العمل شركة خارج ألمانيا. الطالب الذي يعمل بجانب دراسته يأخذه
                  كاملاً. وبعض القطاعات (مثل التمريض) لها حد أدنى قطاعي أعلى. الاستثناءات محصورة في القانون:
                </p>
                {EXCLUDED.map((item) => (
                  <div className="tool-v2-plain-block" key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>
                ))}
              </section>

              <section id="history">
                <h2>كيف تطور الحد الأدنى للأجور في ألمانيا؟</h2>
                <p>
                  بدأ الحد الأدنى في ألمانيا سنة 2015 بأجر {formatMoney(DE_MIN_WAGE[0].hourly)} يورو للساعة. الأعمدة من
                  2019 حتى اليوم، والنسبة تحت كل عمود هي الزيادة عن الرقم الذي قبله:
                </p>
                <DurationBars rows={historyRows} caption="الحد الأدنى للأجور في ألمانيا، يورو إجمالي للساعة" />
              </section>

              <section id="net">
                <h2>الحد الأدنى للأجور في ألمانيا بعد الضرائب: ماذا يُقتطع من راتبك؟</h2>
                <p>
                  لا يوجد رقم صافٍ واحد يصلح للجميع، لأن الاقتطاع يتغير حسب وضعك. هذا ما يُخصم من الإجمالي في العمل
                  العادي، حتى تفهم كشف راتبك:
                </p>
                <div className="tool-v2-plain-block"><h3>الاشتراكات الاجتماعية</h3><p>تقاعد، بطالة، تأمين صحي، وتأمين رعاية. يدفع صاحب العمل نصفها تقريباً وتدفع أنت النصف الآخر. نسبة صندوقك الصحي الإضافية تختلف من صندوق لآخر (متوسطها الرسمي 2.9% في {yearOf(headline)}، نصفها عليك).</p></div>
                <div className="tool-v2-plain-block"><h3>ضريبة الدخل</h3><p>تعتمد على فئتك الضريبية (Steuerklasse): الأعزب في الفئة الأولى، والمتزوجان يختاران بين الفئات الثالثة والخامسة أو الرابعة. بالراتب الأدنى غالباً لا تدفع ضريبة التضامن (Soli).</p></div>
                <div className="tool-v2-plain-block"><h3>ضريبة الكنيسة</h3><p>فقط إذا كنت مسجلاً عضواً في كنيسة. أغلب العرب المسلمين في ألمانيا لا يدفعونها.</p></div>
                <p>
                  لحساب صافيك بالضبط أدخل الراتب الإجمالي من حاسبتنا في حاسبة وزارة المالية الألمانية الرسمية (الرابط في
                  المصادر أسفل الصفحة).
                </p>
              </section>

              <section id="faq">
                <h2>أسئلة عن الحد الأدنى للأجور في ألمانيا</h2>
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
            <AdBlogSidebar slotId="sidebar-minimum-wage-germany" className="guide-v2-toc-card" />
          </aside>
        </div>
      </div>
    </main>
  );
}
