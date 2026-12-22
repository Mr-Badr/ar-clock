/**
 * /imsakiya/[country]/[city] — Per-city Ramadan imsakiya (suhoor + iftar table).
 *
 * Fully server-rendered. Uses Adhan.js via prayerEngine + Hijri conversion via date-adapter.
 * Times computed from the next upcoming Ramadan; cached at the route level.
 */

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Calendar, CalendarDays, Moon, Flame, Sparkles } from 'lucide-react';
import { getCityBySlug, getPriorityCityParams, getPriorityCountriesCityParams } from '@/lib/db/queries/cities';
import { getCountryBySlug } from '@/lib/db/queries/countries';
import { isRouteSlug, buildNoindexRouteMetadata, isRenderableCityData } from '@/lib/route-param-validation';
import { buildCanonicalMetadata } from '@/lib/seo/metadata';
import { getSiteUrl } from '@/lib/site-config';
import {
  formatMinutesAr,
  withBaAr,
  generateImsakiya,
  getImsakiyaMethodInfo,
  getMakkahFastingMinutes,
  getUpcomingRamadanHijriYear,
  GREGORIAN_MONTHS_AR,
} from '@/lib/imsakiyaEngine';
import ImsakiyaToday from '@/components/imsakiya/ImsakiyaToday.client';
import PrintImsakiyaButton from '@/components/imsakiya/PrintImsakiyaButton.client';
import RememberMyCity from '@/components/shared/RememberMyCity.client';
import { logGeoDemand } from '@/lib/geo/demand-log.server';
import NearbyImsakiyaCities from '@/components/imsakiya/NearbyImsakiyaCities';
import MethodComparison from '@/components/imsakiya/MethodComparison';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import AdMultiplex from '@/components/ads/AdMultiplex';
import { JsonLd } from '@/components/seo/JsonLd';
import CountryFlag from '@/components/shared/CountryFlag';
import { SiteFaqAccordion } from '@/components/shared/SiteFaqAccordion';
import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';
import '../../imsakiya.css';

const SITE_URL = getSiteUrl();

// Date the per-country methods in src/lib/prayer-methods.js were last checked against
// official/independent sources (AlAdhan method list, IslamicFinder, ITL). Update on review.
const IMSAKIYA_METHOD_REVIEWED_AR = '17 ديسمبر 2026';

/** Arab League members: a national moon-sighting announcement exists for these. */
const ARAB_COUNTRY_CODES = new Set([
  'SA', 'AE', 'QA', 'KW', 'OM', 'BH', 'YE', 'IQ', 'SY', 'LB', 'JO', 'PS',
  'EG', 'SD', 'LY', 'TN', 'DZ', 'MA', 'MR', 'SO', 'DJ', 'KM',
]);

// Precomputed at module load (build time) — avoids new Date() during render
const _hijriYear = getUpcomingRamadanHijriYear();

export async function generateStaticParams() {
  if (process.env.NODE_ENV === 'development') {
    return [
      { country: 'saudi-arabia', city: 'riyadh' },
      { country: 'egypt',        city: 'cairo'   },
      { country: 'uae',          city: 'dubai'   },
    ];
  }
  // Was `getPriorityCityParams(24)` alone — ranks cities by GLOBAL population, which starves
  // small-but-important markets (e.g. Saudi Arabia's ~13 cities: only Riyadh made past global
  // rankings, so Jeddah/Makkah/Madinah never got prerendered even though Ramadan imsakiya demand
  // for them is real). Merged with `getPriorityCountriesCityParams(15)` the same way
  // /time-now/[country]/[city] already does, so every priority Arab/Islamic country gets its own
  // top cities prerendered regardless of global rank. Fixed 2026-08-24.
  const [globalParams, priorityCountryParams] = await Promise.all([
    getPriorityCityParams(24),
    getPriorityCountriesCityParams(15),
  ]);
  const seen = new Set((globalParams || []).map((p) => `${p.country}::${p.city}`));
  const merged = Array.isArray(globalParams) ? [...globalParams] : [];
  for (const p of (priorityCountryParams || [])) {
    const key = `${p.country}::${p.city}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(p);
    }
  }
  return merged.filter((item) => isRouteSlug(item?.country) && isRouteSlug(item?.city));
}

async function resolveCity(countrySlug, citySlug) {
  const country = await getCountryBySlug(countrySlug);
  if (!country) return null;
  const city = await getCityBySlug(country.country_code, citySlug);
  if (!city || !isRenderableCityData(city)) return null;
  return { country, city };
}

export async function generateMetadata({ params }) {
  const { country: countrySlug, city: citySlug } = await params;
  if (!isRouteSlug(countrySlug) || !isRouteSlug(citySlug)) {
    return buildNoindexRouteMetadata({
      title: 'رابط غير صالح',
      description: 'رابط الإمساكية غير صالح.',
      canonical: '/imsakiya',
    });
  }

  const resolved = await resolveCity(countrySlug, citySlug);
  if (!resolved) {
    return buildNoindexRouteMetadata({
      title: 'مدينة غير موجودة',
      description: 'لم يتم العثور على بيانات المدينة.',
      canonical: '/imsakiya',
    });
  }

  const { country, city } = resolved;
  const hijriYear = _hijriYear;
  const { gregYear, days } = generateImsakiya(city, hijriYear);
  const cityAr = city.name_ar || city.city_slug;
  const countryAr = country.name_ar || country.country_slug;
  const firstDay = days[0];

  // Query data (GSC, 2026-12): searchers type "امساكية رمضان 2027 <city>" and
  // "مواقيت الافطار رمضان 2027"; the Gregorian year leads, Hijri stays in brackets.
  const title = `إمساكية رمضان ${gregYear} في ${cityAr} (${hijriYear} هـ): مواعيد السحور والإفطار`;
  const description = firstDay?.suhoorAr && firstDay?.iftarAr
    ? `إمساكية رمضان ${gregYear} في ${cityAr}: في أول يوم السحور حتى ${firstDay.suhoorAr} والإفطار ${firstDay.iftarAr}. جدول ${days.length} يوماً بمواقيت الإفطار وساعات الصيام، قابل للطباعة.`
    : `إمساكية رمضان ${gregYear} في ${cityAr}، ${countryAr}: جدول كامل بمواعيد السحور والإفطار وعدد ساعات الصيام لكل يوم، قابل للطباعة.`;
  const url = `${SITE_URL}/imsakiya/${countrySlug}/${citySlug}`;
  const keywords = [
    `إمساكية رمضان ${gregYear} ${cityAr}`,
    `امساكية شهر رمضان ${gregYear} ${cityAr}`,
    `مواقيت الإفطار رمضان ${gregYear} ${cityAr}`,
    `مواعيد السحور والإفطار ${cityAr}`,
    `إمساكية ${cityAr}`,
    `وقت الإفطار ${cityAr}`,
    `وقت السحور ${cityAr}`,
    `إمساكية رمضان ${hijriYear} هـ`,
    `مواقيت الصيام ${cityAr}`,
    `متى الإفطار في ${cityAr}`,
    `متى السحور في ${cityAr}`,
    `إمساكية رمضان ${countryAr}`,
    `جدول رمضان ${cityAr}`,
    `كم باقي على الافطار في ${cityAr}`,
    `اذان المغرب اليوم في ${cityAr}`,
    `عدد ساعات الصيام في ${cityAr}`,
  ];

  const metadata = buildCanonicalMetadata({ title, description, keywords, url });
  // Catalog city (no published page yet): useful for the visitor who searched it, kept out of the
  // index until demand promotes it into the snapshot.
  if (city.is_published === false) {
    metadata.robots = { index: false, follow: true, googleBot: { index: false, follow: true } };
  }
  return metadata;
}

export default async function ImsakiyaCityPage({ params }) {
  const { country: countrySlug, city: citySlug } = await params;
  if (!isRouteSlug(countrySlug) || !isRouteSlug(citySlug)) notFound();

  const resolved = await resolveCity(countrySlug, citySlug);
  if (!resolved) notFound();

  const { country, city } = resolved;
  if (city.is_published === false) {
    logGeoDemand({ type: 'page', route: 'imsakiya', key: `${city.country_code}:${city.city_slug}` });
  }
  const hijriYear = _hijriYear;
  const imsakiya = generateImsakiya(city, hijriYear);

  const cityAr = city.name_ar || city.city_slug;
  const countryAr = country.name_ar || country.country_slug;
  const { gregYear, ramadanStart, dayCount, days } = imsakiya;

  const canonicalUrl = `${SITE_URL}/imsakiya/${countrySlug}/${citySlug}`;

  // Compute average fasting hours from middle of month
  const midDays = days.filter(d => d.ramadanDay >= 10 && d.ramadanDay <= 20);
  const sampleDay = midDays[Math.floor(midDays.length / 2)];

  const firstDay = days[0];
  const lastDay = days[days.length - 1];
  const methodInfo = getImsakiyaMethodInfo(country.country_code);
  const makkahFirst = getMakkahFastingMinutes(firstDay);
  const fastVsMakkah = Number.isFinite(firstDay?.fastingMinutes) && Number.isFinite(makkahFirst)
    ? firstDay.fastingMinutes - makkahFirst
    : null;
  const isMakkahZone = country.country_code === 'SA';
  // Diaspora countries have no single national moon-sighting announcement, and many of their
  // mosques use a smaller Fajr angle or a fixed timetable, so the gap can be large.
  const isArabCountry = ARAB_COUNTRY_CODES.has(String(country.country_code || '').toUpperCase());
  const sightingAr = isArabCountry
    ? `بحسب إعلان رؤية الهلال في ${countryAr}`
    : `بحسب ما تتبعه المساجد والمراكز الإسلامية في ${countryAr}`;
  const mosqueGapAr = isArabCountry
    ? 'فيظهر فرق من دقيقة إلى بضع دقائق.'
    : 'وكثير من المساجد خارج البلاد العربية يعتمد زاوية فجر أصغر أو جدولاً ثابتاً، فقد يصل فرق الفجر إلى 20 دقيقة أو أكثر.';
  // Eid al-Fitr = the day after the last day of the table (Umm al-Qura count).
  const eidDate = new Date(Date.UTC(ramadanStart.year, ramadanStart.month - 1, ramadanStart.day + dayCount, 12));
  const eidAr = `${eidDate.getUTCDate()} ${GREGORIAN_MONTHS_AR[eidDate.getUTCMonth() + 1]}`;
  const latAr = `${Math.abs(city.lat).toFixed(2)}° ${city.lat >= 0 ? 'شمالاً' : 'جنوباً'}`;
  const lonAr = `${Math.abs(city.lon).toFixed(2)}° ${city.lon >= 0 ? 'شرقاً' : 'غرباً'}`;
  const isHighLatitude = Math.abs(city.lat) >= 48;
  // Minimal, serializable rows for the live "today" box.
  const liveDays = days.map((d) => ({
    ramadanDay: d.ramadanDay,
    fajrIso: d.fajrIso,
    maghribIso: d.maghribIso,
    suhoorAr: d.suhoorAr,
    iftarAr: d.iftarAr,
    fastingLabel: formatMinutesAr(d.fastingMinutes),
  }));

  // JSON-LD schemas
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'إمساكية رمضان', item: `${SITE_URL}/imsakiya` },
      { '@type': 'ListItem', position: 3, name: countryAr, item: `${SITE_URL}/imsakiya/${countrySlug}` },
      { '@type': 'ListItem', position: 4, name: cityAr, item: canonicalUrl },
    ],
  };

  const faqItems = [
    {
      question: `متى أول يوم رمضان ${gregYear} في ${cityAr}؟`,
      answer: `يبدأ رمضان ${hijriYear} هـ في ${cityAr} يوم ${firstDay?.weekdayAr || ''} ${ramadanStart.day} ${GREGORIAN_MONTHS_AR[ramadanStart.month]} ${gregYear} حسب تقويم أم القرى، وقد يتقدم أو يتأخر يوماً ${sightingAr}. أول سحور ينتهي عند ${firstDay?.suhoorAr || '—'} وأول إفطار عند ${firstDay?.iftarAr || '—'}.`,
    },
    {
      question: `ما مواقيت الإفطار في رمضان ${gregYear} في ${cityAr}؟`,
      answer: `الإفطار عند أذان المغرب: ${firstDay?.iftarAr || '—'} في أول يوم و${lastDay?.iftarAr || '—'} في آخر يوم، ويتغير قليلاً كل يوم. الجدول أعلاه يعطيك وقت كل يوم.`,
    },
    {
      question: `كم عدد ساعات الصيام في رمضان ${gregYear} في ${cityAr}؟`,
      answer: `تصوم في ${cityAr} نحو ${formatMinutesAr(firstDay?.fastingMinutes)} في أول يوم و${formatMinutesAr(lastDay?.fastingMinutes)} في آخره، لأن ${(lastDay?.fastingMinutes ?? 0) >= (firstDay?.fastingMinutes ?? 0) ? 'النهار يطول' : 'النهار يقصر'} خلال الشهر.${fastVsMakkah !== null && !isMakkahZone && Math.abs(fastVsMakkah) >= 5 ? ` هذا ${fastVsMakkah > 0 ? 'أطول' : 'أقصر'} من صيام مكة المكرمة في اليوم نفسه ${withBaAr(formatMinutesAr(Math.abs(fastVsMakkah)))}.` : ''}`,
    },
    {
      question: 'ما الفرق بين الإمساك والفجر؟',
      answer: 'الصيام يبدأ بأذان الفجر، وهو الوقت المكتوب في عمود السحور. أما "الإمساك" في كثير من الإمساكيات المطبوعة فهو تنبيه احتياطي قبل الفجر بنحو 10 دقائق حتى تنهي سحورك بهدوء، وليس بداية الصيام.',
    },
    {
      question: `لماذا يختلف الوقت هنا عن مسجدي في ${cityAr} بدقائق؟`,
      answer: `نحسب الأوقات بطريقة ${methodInfo.label}${methodInfo.noteAr ? ` (${methodInfo.noteAr})` : ''}. بعض المساجد تستخدم زاوية فجر مختلفة أو تضيف دقائق احتياطاً، ${mosqueGapAr} إذا اختلف وقت مسجدك فاتبعه.`,
    },
    {
      question: `متى عيد الفطر ${gregYear} في ${cityAr}؟`,
      answer: `حسب تقويم أم القرى يكون عيد الفطر يوم ${eidAr} ${gregYear}، وموعده النهائي يحدده إعلان رؤية هلال شوال في ${countryAr}.`,
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  const tableRows = days.map(d => ({
    '@type': 'ListItem',
    position: d.ramadanDay,
    name: `${d.ramadanDay} رمضان — سحور: ${d.suhoorAr} — إفطار: ${d.iftarAr}`,
  }));
  const itemListSchema = { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: tableRows };

  return (
    <>
      <JsonLd data={[breadcrumbSchema, faqSchema, itemListSchema]} />
      <AdLayoutWrapper>
        <main className="content-col pt-24 pb-20">
          {/* First thing on the page, before the breadcrumb/H1 — see AdTopBanner.tsx v3. */}
          <AdTopBanner slotId="imsakiya-city-top" />

          <nav aria-label="مسار التنقل" className="text-xs text-muted mb-6 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-accent transition-colors">الرئيسية</Link>
            <span aria-hidden="true">›</span>
            <Link href="/imsakiya" className="hover:text-accent transition-colors">إمساكية رمضان</Link>
            <span aria-hidden="true">›</span>
            <Link href={`/imsakiya/${countrySlug}`} className="hover:text-accent transition-colors">{countryAr}</Link>
            <span aria-hidden="true">›</span>
            <span className="text-secondary">{cityAr}</span>
          </nav>

          <section className="date-hero-panel date-hero-panel--single mb-10">
            <div className="date-hero-main">
              <p className="date-kicker m-0">
                <CountryFlag code={country.country_code} /> {countryAr} · رمضان {hijriYear} هـ
              </p>
              <h1 className="date-hero-title">
                إمساكية رمضان {gregYear} في {cityAr}
              </h1>
              <p className="date-hero-copy">
                مواعيد السحور والإفطار وساعات الصيام لكل يوم من رمضان في {cityAr}، {countryAr}.
              </p>
              <ImsakiyaToday days={liveDays} cityAr={cityAr} />
              <RememberMyCity countrySlug={countrySlug} citySlug={citySlug} cityAr={cityAr} />
              <p className="ims-caveat">
                <Calendar size={16} aria-hidden="true" />
                <span>
                  <strong>بداية الشهر:</strong> حسب تقويم أم القرى، وقد تتقدم أو تتأخر يوماً {sightingAr}.
                  {' '}<strong>الأوقات:</strong> طريقة {methodInfo.label}.
                </span>
              </p>
            </div>
          </section>

          <section className="date-stat-grid mb-10" aria-label="ملخص رمضان في هذه المدينة">
            <div className="date-stat-item">
              <span className="date-stat-icon" aria-hidden="true"><Calendar size={18} /></span>
              <span className="date-stat-value">{ramadanStart.day} {GREGORIAN_MONTHS_AR[ramadanStart.month]}</span>
              <span className="date-stat-label">أول رمضان</span>
            </div>
            <div className="date-stat-item">
              <span className="date-stat-icon" aria-hidden="true"><CalendarDays size={18} /></span>
              <span className="date-stat-value">{dayCount} يوماً</span>
              <span className="date-stat-label">عدد أيام الشهر</span>
            </div>
            <div className="date-stat-item">
              <span className="date-stat-icon" aria-hidden="true"><Moon size={18} /></span>
              <span className="date-stat-value">{hijriYear} هـ</span>
              <span className="date-stat-label">السنة الهجرية</span>
            </div>
            {sampleDay && (
              <div className="date-stat-item">
                <span className="date-stat-icon" aria-hidden="true"><Flame size={18} /></span>
                <span className="date-stat-value">{sampleDay.fastingHours}</span>
                <span className="date-stat-label">ساعات الصيام منتصف الشهر</span>
              </div>
            )}
          </section>

          {/* In-article ad between the summary and the table: readers scroll through it to
              reach the table (the old only slot sat below the method notes, past where most
              phone readers stop). Second slot follows the table. */}
          <AdInArticle slotId="imsakiya-city-pre-table" />

          {/* Imsakiya Table */}
          <section className="date-section" aria-labelledby="imsakiya-table-heading">
            <div className="ims-table-head">
              <h2 id="imsakiya-table-heading" className="date-section-title">
                جدول إمساكية رمضان {gregYear} — {cityAr}
              </h2>
              <PrintImsakiyaButton />
            </div>
            <p className="ims-print-only">
              إمساكية رمضان {gregYear} ({hijriYear} هـ) — {cityAr}، {countryAr} · طريقة {methodInfo.label} · miqatona.com
            </p>
            <div className="table-wrapper">
              <table className="table table--compact ims-table">
                <caption className="sr-only">مواعيد السحور والإفطار وساعات الصيام لكل يوم من رمضان {gregYear} في {cityAr}</caption>
                <thead>
                  <tr>
                    <th scope="col">اليوم</th>
                    <th scope="col">السحور حتى<span className="ims-th-note">أذان الفجر</span></th>
                    <th scope="col">الإفطار<span className="ims-th-note">أذان المغرب</span></th>
                    <th scope="col">الصيام</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((d) => {
                    const isLaylat = d.ramadanDay === 27;
                    const startsAshra = d.ramadanDay === 11 || d.ramadanDay === 21;
                    const rowClass = [
                      isLaylat ? 'ims-table__qadr-row' : '',
                      startsAshra ? 'ims-table__ashra-start' : '',
                    ].filter(Boolean).join(' ') || undefined;
                    return (
                      <tr key={d.ramadanDay} className={rowClass} data-ims-day={d.ramadanDay}>
                        <th scope="row" className="ims-table__day">
                          <span className="ims-table__day-num">{d.ramadanDay}</span>
                          <span className="ims-table__date">
                            <span className="hidden sm:inline">{d.weekdayAr} </span>
                            {d.gregDay} {GREGORIAN_MONTHS_AR[d.gregMonth]}
                          </span>
                          {isLaylat && (
                            <span className="ims-table__qadr-tag">
                              <Sparkles size={11} aria-hidden="true" /> ليلة القدر
                            </span>
                          )}
                        </th>
                        <td className="ims-table__suhoor">{d.suhoorAr}</td>
                        <td className="ims-table__iftar">{d.iftarAr}</td>
                        <td className="ims-table__fast">{d.fastingHours}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="ims-table-foot">
              عيد الفطر المتوقع: <strong>{firstDay ? `${eidAr} ${eidDate.getUTCFullYear()}` : '—'}</strong> حسب تقويم أم القرى.
              {' '}الإمساك الاحتياطي في الإمساكيات المطبوعة قبل الفجر بنحو 10 دقائق.
            </p>
          </section>

          <AdInArticle slotId="imsakiya-city-mid" />

          {fastVsMakkah !== null && !isMakkahZone && Math.abs(fastVsMakkah) >= 5 ? (
            <section className="date-section max-w-3xl" aria-labelledby="imsakiya-city-compare-heading">
              <h2 id="imsakiya-city-compare-heading" className="date-section-title">
                كم تصوم في {cityAr} مقارنة بمكة؟
              </h2>
              <p className="date-editorial-copy">
                في أول يوم تصوم في {cityAr} <strong className="text-primary">{formatMinutesAr(firstDay.fastingMinutes)}</strong>،
                وفي مكة المكرمة <strong className="text-primary">{formatMinutesAr(makkahFirst)}</strong>، أي أن صيامك{' '}
                {fastVsMakkah > 0 ? 'أطول' : 'أقصر'} {withBaAr(formatMinutesAr(Math.abs(fastVsMakkah)))}.
                {' '}وفي آخر يوم يصبح صيامك في {cityAr} {formatMinutesAr(lastDay.fastingMinutes)}.
              </p>
            </section>
          ) : null}

          <MethodComparison
            city={city}
            cityAr={cityAr}
            countryAr={countryAr}
            days={days}
            pageMethodLabel={methodInfo.label}
          />

          {/* Plain text — a heading and three sentences don't earn a bordered panel
              (DESIGN.md Law 4). */}
          <section className="date-section max-w-3xl" aria-labelledby="imsakiya-city-method-heading">
            <h2 id="imsakiya-city-method-heading" className="date-section-title">
              كيف تُحسب الإمساكية؟
            </h2>
            <p className="date-editorial-copy">
              <strong className="text-primary">السحور ينتهي بأذان الفجر:</strong> عنده يبدأ الصيام. نحسبه لإحداثيات {cityAr} نفسها ({latAr}، {lonAr})، لا لمدينة أخرى في الدولة.
            </p>
            <p className="date-editorial-copy mt-3">
              <strong className="text-primary">الإفطار عند أذان المغرب:</strong> بعد غروب الشمس، ويتغير قليلاً كل يوم.
            </p>
            <p className="date-editorial-copy mt-3">
              <strong className="text-primary">طريقة الحساب:</strong> {methodInfo.label}{methodInfo.noteAr ? `، ${methodInfo.noteAr}` : ''}. إذا كان مسجدك يعتمد طريقة أخرى فاتبع توقيت مسجدك.
              {isHighLatitude ? ` ولأن ${cityAr} تقع على خط عرض مرتفع، نطبق قاعدة خطوط العرض العليا عندما لا تنخفض الشمس إلى زاوية الفجر أو العشاء.` : ''}
            </p>
            <p className="date-editorial-copy mt-3 text-secondary">
              آخر مراجعة لطريقة الحساب: {IMSAKIYA_METHOD_REVIEWED_AR}.
            </p>
          </section>

          <NearbyImsakiyaCities
            city={city}
            countrySlug={countrySlug}
            countryCode={country.country_code}
            hijriYear={hijriYear}
          />

          <section className="date-section max-w-3xl" aria-labelledby="imsakiya-city-faq-heading">
            <h2 id="imsakiya-city-faq-heading" className="date-section-title">
              أسئلة شائعة عن إمساكية رمضان {gregYear} في {cityAr}
            </h2>
            <SiteFaqAccordion items={faqItems} />
          </section>

          <AdMultiplex slotId="imsakiya-city-bottom" />

          <section className="date-section" aria-labelledby="imsakiya-city-related-heading">
            <SiteRelatedCardGrid
              heading="صفحات ذات صلة"
              headingId="imsakiya-city-related-heading"
              items={[
                {
                  href: '/holidays/ramadan',
                  label: `كم باقي على رمضان ${gregYear}`,
                  Icon: Calendar,
                },
                {
                  href: '/holidays/eid-al-fitr',
                  label: `كم باقي على عيد الفطر ${gregYear}`,
                  Icon: Calendar,
                },
                {
                  href: `/imsakiya/${countrySlug}`,
                  label: `إمساكية مدن ${countryAr} الأخرى`,
                  Icon: Moon,
                },
              ]}
            />
          </section>
        </main>
      </AdLayoutWrapper>
    </>
  );
}
