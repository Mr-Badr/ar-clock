/**
 * app/holidays/[slug]/page.jsx  (Server Component)
 *
 * Uses dynamicSeoMeta() everywhere so year strings (2026 → 2027+) are always
 * correct regardless of when the page is rendered or revalidated.
 *
 * WAQT tokens: .card .card-nested .card-deep .card__header .badge
 *              .btn .section .divider .empty-state
 */
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { AlertTriangle, CalendarDays, Moon } from 'lucide-react';

import {
  ALL_EVENT_SLUGS,
} from '@/lib/holidays-engine';
import { getEventMeta } from '@/lib/events';
import { COUNTRY_META } from '@/lib/calendar-config';
import CountryFlag from '@/components/shared/CountryFlag';
import CountdownTicker, { ShareBar } from '@/components/clocks/CountdownTicker';
import EventVibeCard from '@/components/holidays/EventVibeCard';
import AdInArticle from '@/components/ads/AdInArticle';
import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import HolidayDetailsSections from './HolidayDetailsSections';
import CountryDatesSection, { CountryDatesSectionFallback } from './CountryDatesSection';
import RelatedEventsBubbles from './RelatedEventsBubbles';
import SeasonTimeline from './SeasonTimeline';
import HijriMonthNow from './HijriMonthNow';
import HijriStatusLine from './HijriStatusLine';
import RamadanFastingHours from './RamadanFastingHours';
import SchoolZonesSection from './SchoolZonesSection';
import { DATE_REFERENCE_TZ, localDateIn } from '@/lib/country-hijri-today';
import { featureFlags } from '@/lib/feature-flags';
import { getHolidayMetadata } from '@/lib/holidays/metadata';
import { getHolidayPageCriticalData } from '@/lib/holidays/page-data';
import { getHolidaySource } from '@/lib/holidays/repository';
import styles from '../HolidaysV4.module.css';
import MyCityImsakiyaLink from '@/components/shared/MyCityImsakiyaLink.client';
import { formatArabicCount } from '@/lib/arabic-count';

// Ramadan-season pages: one tap from the countdown to the visitor's own imsakiya.
const IMSAKIYA_LINK_SLUGS = new Set(['ramadan', 'shaban-start', 'nisf-shaban', 'last-ten-nights-ramadan', 'laylat-al-qadr', 'eid-al-fitr']);

function getPriorityHolidayStaticSlugs(limit) {
  const safeSlugs = Array.isArray(ALL_EVENT_SLUGS) ? ALL_EVENT_SLUGS.filter((slug) => typeof slug === 'string' && slug.trim().length > 0) : [];

  return safeSlugs
    .slice()
    .sort((left, right) => {
      const leftOrder = getHolidaySource(left)?.queueOrder || Number.MAX_SAFE_INTEGER;
      const rightOrder = getHolidaySource(right)?.queueOrder || Number.MAX_SAFE_INTEGER;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;

      const leftStatus = getEventMeta(left)?.publishStatus || '';
      const rightStatus = getEventMeta(right)?.publishStatus || '';
      if (leftStatus !== rightStatus) return leftStatus.localeCompare(rightStatus);

      return left.localeCompare(right);
    })
    .slice(0, Math.min(limit, safeSlugs.length));
}

/* ── Static params ────────────────────────────────────────────────────────
 * Reliability fix (2026-08-17): this used to seed only the top 48 slugs by
 * `queueOrder` and let every other event — including EVERY single-country
 * event (all 11 Bahrain-specific slugs among them: bahrain-national-day,
 * salary-day-bahrain, pension-day-bahrain, ...) — render on demand. Under
 * `cacheComponents: true` (next.config.js), an on-demand render of this route
 * is one big implicit dynamic hole (this page has no Suspense of its own
 * around its top-level `await getHolidayPageCriticalData(slug)`, so
 * `loading.jsx` is the ONLY boundary for the entire page). If that hole's
 * streamed resume is ever cut short — a mid-request deploy/restart, a proxy
 * hiccup, any transient blip — the visitor is left on the bare `loading.jsx`
 * shell (which reads as "empty, just the navbar") with no automatic retry,
 * exactly the bug reported for /holidays/bahrain-national-day-style pages.
 * ALL_EVENT_SLUGS is only 391 entries — prebuilding every one of them at
 * build time (instead of a 48-slug slice) removes this whole page from the
 * on-demand/dynamic-hole path entirely, for every event, every country.
 * See `.claude/rules/event-creation-lessons.md` history and the
 * `project-ppr-postponed-empty-page-bug` memory for the prior, narrower
 * instance of this same class of bug. */
export async function generateStaticParams() {
  return getPriorityHolidayStaticSlugs(ALL_EVENT_SLUGS.length).map((slug) => ({ slug }));
}

/* ── Metadata ─────────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (featureFlags.holidaysNewMetadataPipeline) return getHolidayMetadata(slug);
  return getHolidayMetadata(slug);
}

/* ── Accuracy badge ───────────────────────────────────────────────────────── */
function AccuracyBadge({ accuracy, localSighting }) {
  const cls = { high: 'badge-success', medium: 'badge-warning', low: 'badge-danger' }[accuracy] || 'badge-default';
  const lbl = { high: 'دقيق', medium: 'تقريبي', low: 'تقديري' }[accuracy] || '';
  return (
    <span className={`badge ${cls}`}>
      {localSighting && (
        <span title="قد يختلف بيوم" className="inline-flex" aria-hidden="true">
          <AlertTriangle size={12} strokeWidth={1.75} />
        </span>
      )}
      {lbl}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Page
   ══════════════════════════════════════════════════════════════════════════ */
export default async function HolidayPage({ params }) {
  const { slug } = await params;
  const data = await getHolidayPageCriticalData(slug);
  if (!data) notFound();
  if (data.redirectTo) permanentRedirect(data.redirectTo);

  const {
    event,
    seo,
    nowIso,
    calInfo,
    targetDate,
    remaining,
    gregStr,
    hijriStr,
    hijriYearNum,
    currentYear,
    pageModel,
    tokenContext,
    typeLabel,
    whatsappUrl,
    siteUrl,
    schemas: { evSchema, wpSchema, faqSchema, bcSchema, articleSchema, eventSeriesSchema },
  } = data;
  const displayTitle = pageModel.meta.displayTitle || pageModel.hero.title || event.name;
  // Hijri events: per-country start dates are the unique data; they sit right
  // after the season timeline instead of below the long explainer.
  const isHijriEvent = event.type === 'hijri';
  const hijriMonth = event.hijriMonth ?? event.core?.hijriMonth;
  const countryDates = (
    <Suspense fallback={<CountryDatesSectionFallback title={displayTitle} />}>
      <CountryDatesSection slug={slug} title={displayTitle} event={event} />
    </Suspense>
  );
  const pageClassName = featureFlags.holidaysSectionizedUi ? 'bg-base holidays-page-v2' : 'bg-base';

  return (
    <div className={pageClassName} style={{ minHeight: '100dvh', overflowX: 'hidden' }} dir="rtl">
      {/* JSON-LD inline — in initial HTML, never deferred, optimal for crawlers */}
      {evSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(evSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(wpSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(bcSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      {articleSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />}
      {eventSeriesSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSeriesSchema) }} />}

      <AdLayoutWrapper sidebarMode="dual">
        <main className="content-col pt-24 pb-20">

        {/* First thing on the page, before the breadcrumb/H1/counter — this
            is exactly the page type where visitors glance at the countdown
            and leave, so the ad must render before that counter, not after
            it. See AdTopBanner.tsx v3. */}
        <AdTopBanner slotId="top-holiday-slug" />

        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-8)', overflow: 'hidden' }}>
          <Link href="/" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>الرئيسية</Link>
          <span aria-hidden style={{ flexShrink: 0 }}>/</span>
          <Link href="/holidays" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>المناسبات</Link>
          <span aria-hidden style={{ flexShrink: 0 }}>/</span>
          <span aria-current="page" style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{displayTitle}</span>
        </nav>

        {/* ── HERO ────────────────────────────────────────────────────────── */}
        <header style={{ marginBottom: 'var(--space-6)' }}>

          {/* Badges row — compact, above the event name */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            <span className="badge badge-default">{typeLabel}</span>
            {calInfo && <AccuracyBadge accuracy={calInfo.accuracy} localSighting={calInfo.localSighting} />}
            {event._countryCode && COUNTRY_META[event._countryCode] && (
              <span className="badge badge-info">
                <CountryFlag code={event._countryCode} />
                {' '}{COUNTRY_META[event._countryCode].name}
              </span>
            )}
          </div>

          {/* Event name — big, clean, accent on the name itself */}
          <h1
            aria-label={`كم باقي على ${displayTitle}`}
            style={{ lineHeight: 'var(--leading-tight)', marginBottom: 'var(--space-2)' }}
          >
            <span style={{ display: 'block', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-medium)', color: 'var(--text-muted)', marginBottom: 'var(--space-1)' }}>
              كم باقي على{' '}
            </span>
            <span style={{ display: 'block', fontSize: 'clamp(1.5rem, 5vw, 2.75rem)', fontWeight: 'var(--font-extrabold)', color: 'var(--accent)', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
              {displayTitle}
            </span>
          </h1>

          {/* "WE ARE IN THIS MONTH NOW" — month-start Hijri pages, only while the month runs.
              Sits before the answer: that week, searchers want the month they are living in. */}
          <HijriMonthNow slug={slug} nowIso={nowIso} />

          {/* SEO answer capsule — stays in DOM for featured snippets */}
          {pageModel.hero.answerSummary && !event.__contentFlags?.hasHardcodedYear ? (
            <p
              id="answer"
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-muted)',
                lineHeight: 'var(--leading-relaxed)',
                marginTop: 'var(--space-3)',
              }}
            >
              {pageModel.hero.answerSummary}
            </p>
          ) : (
            <p
              id="answer"
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-muted)',
                lineHeight: 'var(--leading-relaxed)',
                marginTop: 'var(--space-3)',
              }}
            >
              <strong style={{ color: 'var(--text-secondary)' }}>{displayTitle}</strong>
              {hijriStr
                ? ` يصادف هذا العام ${gregStr} الموافق ${hijriStr}. متبقي ${formatArabicCount(remaining.days, 'day')}${remaining.hours > 0 ? ` و${formatArabicCount(remaining.hours, 'hour')}` : ''}.`
                : ` يصادف هذا العام ${gregStr}. متبقي ${formatArabicCount(remaining.days, 'day')}.`
              }
              {event.type === 'hijri' && ' يُحسب الموعد وفق تقويم أم القرى الرسمي ويتقدم ~11 يوماً كل عام.'}
              {event.type === 'fixed' && ' الموعد ثابت كل عام في نفس اليوم.'}
              {event.type === 'estimated' && ' الموعد تقديري وقد يتغير بإعلان رسمي.'}
            </p>
          )}

        </header>

        {/* ── COUNTDOWN TICKER — main element, first thing user sees ──────── */}
        <section style={{ marginBottom: 'var(--space-6)' }} aria-label="العد التنازلي">
          <CountdownTicker
            targetISO={targetDate.toISOString()}
            initialRemaining={remaining}
            eventName={displayTitle}
            eventDate={hijriStr ? `${gregStr}، ${hijriStr}` : gregStr}
            whatsappUrl={whatsappUrl}
            isDark
          />
        </section>

        {/* ── DATE INFO ROW — below the counter, clean pill style ──────────── */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
            marginBottom: 'var(--space-10)',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            minWidth: 0,
          }}
          aria-label="تفاصيل الموعد"
        >
          <time
            dateTime={targetDate.toISOString().split('T')[0]}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4em',
              padding: 'var(--space-2) var(--space-4)',
              background: 'var(--bg-surface-3)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-semibold)',
              color: 'var(--text-primary)',
            }}
          >
            <CalendarDays size={14} strokeWidth={1.75} aria-hidden="true" />
            {gregStr}
          </time>

          {hijriStr && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.4em',
              padding: 'var(--space-2) var(--space-4)',
              background: 'var(--accent-soft)',
              border: '1px solid var(--border-accent)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-semibold)',
              color: 'var(--accent)',
            }}>
              <Moon size={14} strokeWidth={1.75} aria-hidden="true" />
              {hijriStr}
            </span>
          )}

          <span style={{
            display: 'flex', alignItems: 'center', gap: '0.4em',
            padding: 'var(--space-2) var(--space-4)',
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
          }}>
            <span style={{ color: 'var(--accent)', fontWeight: 'var(--font-bold)', fontVariantNumeric: 'tabular-nums' }}>{remaining.days}</span>
            &nbsp;يوم متبقي
          </span>

          {calInfo?.note && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.3em',
              padding: 'var(--space-2) var(--space-3)',
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
            }}>
              {calInfo.localSighting && <AlertTriangle size={12} strokeWidth={1.75} style={{ color: 'var(--warning)' }} aria-hidden="true" />}
              {calInfo.note}
            </span>
          )}
        </div>

        {isHijriEvent && remaining.days >= 0 ? (
          <HijriStatusLine
            hijriMonth={hijriMonth}
            hijriYear={hijriYearNum}
            todayIso={localDateIn(DATE_REFERENCE_TZ, nowIso)}
            targetIso={targetDate.toISOString().slice(0, 10)}
            updatedAt={seo?.seoMeta?.dateModified}
            hasCountryTable
          />
        ) : null}

        {IMSAKIYA_LINK_SLUGS.has(slug) ? <MyCityImsakiyaLink /> : null}

        {/* ── RAMADAN SEASON TIMELINE — Sha'ban → Eid key dates (season slugs only) ── */}
        <SeasonTimeline slug={slug} hijriYear={hijriYearNum} />

        {isHijriEvent ? countryDates : null}

        {slug === 'ramadan' ? (
          <RamadanFastingHours hijriYear={hijriYearNum} gregorianYear={targetDate.getUTCFullYear()} />
        ) : null}

        <SchoolZonesSection slug={slug} nowIso={nowIso} />

        {/* ── SHARE BAR — WhatsApp · Telegram · X · Facebook · Copy ──────── */}
        <ShareBar
          url={`${siteUrl}/holidays/${slug}`}
          eventName={displayTitle}
          days={remaining.days}
          dateStr={gregStr}
          eventISODate={remaining.days >= 0 ? targetDate.toISOString() : null}
        />

        <RelatedEventsBubbles
          relatedSlugs={pageModel.sections.relatedSlugs}
          currentSlug={slug}
          categoryId={event.category}
        />

        {/* ── EVENT VIBE CARD — The "WOW" section ───────────────────────── */}
        <section style={{ marginBottom: 'var(--space-8)' }} aria-label={`نظرة على ${displayTitle}`}>
          <EventVibeCard
            eventName={displayTitle}
            daysLeft={remaining.days}
            categoryId={event.category}
            countryCode={event._countryCode || null}
            slug={slug}
            eventType={event.type}
          />
        </section>
        <AdInArticle slotId={`mid-holiday-${slug}-1`} />
        <HolidayDetailsSections
          slug={slug}
          event={event}
          seo={seo}
          pageModel={pageModel}
          hijriYearNum={hijriYearNum}
          currentYear={currentYear}
          countryDatesSlot={isHijriEvent ? null : countryDates}
        />

        </main>
      </AdLayoutWrapper>
    </div>
  );
}
