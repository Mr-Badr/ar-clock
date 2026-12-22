// Shared server page for hourly statutory minimum wages (Netherlands, UK, …). Country data and
// copy: src/lib/calculators/minimum-wage-countries.js. All copy, FAQ and schema are server-rendered;
// only the calculator is a client island.
import { Coins } from '@phosphor-icons/react/ssr';

import AdBlogSidebar from '@/components/ads/AdBlogSidebar';
import { DurationBars } from '@/components/holidays/HolidayVisuals';
import { FormulaCard } from '@/components/tools-v2/FormulaCard';
import MinimumWageHourlyCalculator from '@/components/tools-v2/MinimumWageHourlyCalculator.client';
import { ReferenceGrid } from '@/components/tools-v2/ReferenceGrid';
import TocScrollSpy from '@/components/tools-v2/TocScrollSpy.client';
import ToolInArticleAd from '@/components/tools-v2/ToolInArticleAd';
import ToolTopAdSlot from '@/components/tools-v2/ToolTopAdSlot';
import { CALCULATOR_ROUTES } from '@/lib/calculators/data';
import { buildFinancePageSearchCoverage } from '@/lib/calculators/finance-search-coverage';
import { MINIMUM_WAGE_COUNTRIES, dateLabelAr } from '@/lib/calculators/minimum-wage-countries';
import {
  formatMoney,
  hoursAr,
  monthlyFromHourly,
  percentChange,
  pickByDate,
  yearOf,
} from '@/lib/calculators/minimum-wage-data';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { buildFreeToolPageSchema } from '@/lib/seo/tool-schema';
import { getSiteUrl } from '@/lib/site-config';

const SITE_URL = getSiteUrl();

const TOC_ITEMS = [
  ['calculator', 'الحاسبة'],
  ['by-age', 'حسب العمر'],
  ['monthly', 'كم في الشهر'],
  ['facts', 'ما يجب معرفته'],
  ['history', 'الزيادات'],
  ['faq', 'الأسئلة الشائعة'],
];

function getRoute(slug) {
  const route = CALCULATOR_ROUTES.find((item) => item.slug === slug);
  if (!route) throw new Error(`minimum-wage page: no CALCULATOR_ROUTES entry for "${slug}"`);
  return route;
}

function latestOf(table) {
  return table[table.length - 1];
}

/** Metadata from the latest enacted figure (what people search for). */
export function buildMinimumWageMetadata(slug) {
  const page = getRoute(slug);
  const country = MINIMUM_WAGE_COUNTRIES[slug];
  const table = country.table;
  const content = country.build({ headline: latestOf(table), previous: table[table.length - 2] || null });
  const coverage = buildFinancePageSearchCoverage(page, content);
  return buildCanonicalMetadata({
    title: page.heroTitle,
    description: page.description,
    keywords: coverage.metadataKeywords,
    url: `${SITE_URL}${page.href}`,
  });
}

export default function MinimumWageCountryPage({ slug, nowMs }) {
  const page = getRoute(slug);
  const country = MINIMUM_WAGE_COUNTRIES[slug];
  const { table, currency, bands, adultKey } = country;
  const picked = pickByDate(table, nowMs);
  const current = picked.current || latestOf(table);
  const next = picked.next;
  // Before an enacted rise the reader wants the new figure first; it is already law.
  const headline = next || current;
  const previous = next ? current : picked.previous;
  const content = country.build({ headline, previous });
  const coverage = buildFinancePageSearchCoverage(page, content);
  const daysToNext = next
    ? Math.round((Date.parse(`${next.from}T00:00:00Z`) - Date.parse(`${picked.today}T00:00:00Z`)) / 86_400_000)
    : null;

  const periodLabel = (entry) => `من ${dateLabelAr(entry.from)}`;
  const periods = [
    ...(next && Object.keys(current.bands).length === Object.keys(next.bands).length
      ? [{ key: current.from, label: periodLabel(current), bands: current.bands }]
      : []),
    { key: headline.from, label: periodLabel(headline), bands: headline.bands },
  ];

  const historyEntries = table.filter((e) => e.from >= country.historyFrom);
  const historyRows = historyEntries.map((e, i) => {
    const prev = i > 0 ? historyEntries[i - 1] : null;
    const change = prev ? percentChange(prev.bands[adultKey], e.bands[adultKey]) : null;
    return {
      key: e.from,
      label: dateLabelAr(e.from),
      value: e.bands[adultKey],
      valueText: `${formatMoney(e.bands[adultKey])} ${currency}`,
      sub: change !== null ? `+${change}% عن الرقم السابق` : null,
    };
  }).reverse();

  const adult = headline.bands[adultKey];
  const faqItems = content.faqItems;

  const breadcrumbSchema = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'الأدوات', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: 'مواعيد ودفعات دولية', item: `${SITE_URL}/tools/international-benefits` },
      { '@type': 'ListItem', position: 4, name: page.title, item: `${SITE_URL}${page.href}` },
    ],
  };
  const softwareSchema = buildFreeToolPageSchema({
    siteUrl: SITE_URL, path: page.href, name: page.title, description: page.description,
    about: coverage.schemaAbout, keywords: coverage.metadataKeywords,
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

      <ToolTopAdSlot slotId={`top-${slug}`} />

      <div className="guide-v2-shell">
        <div className="guide-v2-page-grid">
          <div className="guide-v2-main">
            <div className="guide-v2-hero">
              <span className="guide-v2-kicker">{page.badge}</span>
              <h1>{page.heroTitle}</h1>
              <p className="guide-v2-lead">{page.description}</p>
            </div>

            <div className="guide-v2-verdict">
              <span className="guide-v2-verdict-icon" aria-hidden="true"><Coins size={20} weight="bold" /></span>
              <div>
                <p className="guide-v2-verdict-title">الخلاصة السريعة</p>
                <p className="guide-v2-verdict-body">
                  {next ? (
                    <>
                      من <strong>{dateLabelAr(next.from)}</strong> يصبح الحد الأدنى للأجور في {country.countryAr}{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(adult)} {currency}</strong> للساعة لمن عمره 21 سنة فأكثر
                      {daysToNext > 0 ? ` (بعد ${daysToNext} يوماً)` : ''}، بدلاً من {formatMoney(current.bands[adultKey])} {currency} الآن.
                    </>
                  ) : (
                    <>
                      الحد الأدنى للأجور في {country.countryAr} الآن{' '}
                      <strong style={{ color: 'var(--green-text)' }}>{formatMoney(adult)} {currency}</strong> إجمالي للساعة لمن عمره
                      21 سنة فأكثر، منذ {dateLabelAr(current.from)}.
                    </>
                  )}{' '}
                  {content.verdictTail}
                </p>
              </div>
            </div>

            <TocScrollSpy items={TOC_ITEMS} variant="mobile" />

            <article className="guide-v2-article">
              <section id="calculator">
                <h2>كم سيكون راتبك الشهري بالحد الأدنى في {country.countryAr}؟</h2>
                <p>القانون يحدد أجر الساعة، فراتبك الشهري يتبع عمرك وعدد ساعاتك. اختر عمرك وساعاتك:</p>
                <MinimumWageHourlyCalculator
                  periods={periods}
                  bands={bands.filter((b) => headline.bands[b.key] !== undefined)}
                  currency={currency}
                  presets={country.presets}
                  defaultHours={country.defaultHours}
                  extraNote={content.extraNote}
                />
              </section>

              <section id="by-age">
                <h2>الحد الأدنى للأجور في {country.countryAr} {yearOf(headline)} حسب العمر</h2>
                <p>أجر الساعة الإجمالي لكل فئة عمرية من {dateLabelAr(headline.from)}:</p>
                <ReferenceGrid
                  items={bands
                    .filter((b) => headline.bands[b.key] !== undefined)
                    .map((b) => ({ rtl: true, value: `${formatMoney(headline.bands[b.key])} ${currency}`, meta: b.label }))}
                />
              </section>

              <section id="monthly">
                <h2>الحد الأدنى للأجور في {country.countryAr} في الشهر حسب ساعات العمل</h2>
                <p>لمن عمره 21 سنة فأكثر بأجر {formatMoney(adult)} {currency} للساعة، إجمالي قبل الضرائب:</p>
                <ReferenceGrid
                  items={country.monthlyHours.map((h) => ({
                    rtl: true,
                    value: `${formatMoney(monthlyFromHourly(adult, h))} ${currency}`,
                    meta: `${hoursAr(h)} في الأسبوع`,
                  }))}
                />
                <FormulaCard
                  label="كيف نحسب الراتب الشهري"
                  note="52 أسبوعاً ÷ 12 شهراً = 4.33 أسبوع في الشهر في المتوسط."
                >
                  الراتب الشهري = أجر الساعة × ساعات الأسبوع × 52 ÷ 12
                </FormulaCard>
              </section>

              <ToolInArticleAd slotId={`mid-${slug}`} />

              <section id="facts">
                <h2>{content.blocksTitle}</h2>
                {content.blocks.map((item) => (
                  <div className="tool-v2-plain-block" key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>
                ))}
              </section>

              <section id="history">
                <h2>كيف تطور الحد الأدنى للأجور في {country.countryAr}؟</h2>
                <p>أجر الساعة لمن عمره 21 سنة فأكثر، والنسبة تحت كل عمود هي الزيادة عن الرقم الذي قبله:</p>
                <DurationBars rows={historyRows} caption={`الحد الأدنى للأجور في ${country.countryAr}، ${currency} إجمالي للساعة`} />
              </section>

              <section id="faq">
                <h2>أسئلة عن الحد الأدنى للأجور في {country.countryAr}</h2>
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
                <ul>{content.sources.map((s) => (<li key={s.href}><a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>))}</ul>
              </section>
            </article>
          </div>

          <aside className="guide-v2-toc-rail">
            <TocScrollSpy items={TOC_ITEMS} variant="desktop" />
            <AdBlogSidebar slotId={`sidebar-${slug}`} className="guide-v2-toc-card" />
          </aside>
        </div>
      </div>
    </main>
  );
}
