// src/app/countdown/c/[code]/page.jsx
//
// A personal countdown someone created on /countdown and shared. The code in
// the URL IS the countdown (src/lib/countdown/share-code.js) — no database.
//
// Recipient-first: the event (themed card, title, date, live numbers) comes
// first, then sharing/saving, then one small "make your own" section. The
// per-countdown <title> / description / og:image are what make the link
// preview in WhatsApp say "عداد تنازلي حتى زفاف سارة" with a picture of the
// days left — every share advertises the tool.
//
// noindex,follow: user-generated, unlimited URLs; the indexable page is /countdown.
// Metadata depends only on the code (never on "now"), so it is deterministic
// and cacheable; the live numbers are computed on the client, and the OG image
// computes days at request time.

import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import AdLayoutWrapper from '@/components/ads/AdLayoutWrapper';
import AdTopBanner from '@/components/ads/AdTopBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import AdMultiplex from '@/components/ads/AdMultiplex';
import { JsonLd } from '@/components/seo/JsonLd';
import PersonalCountdown from '@/components/countdown/PersonalCountdown.client';
import CountdownShareActions from '@/components/countdown/CountdownShareActions.client';
import { getTemplateIcon } from '@/components/countdown/template-icons';
import { getSiteUrl } from '@/lib/site-config';
import { getCachedNowIso } from '@/lib/date-utils';
import { decodeCountdownCode, encodeCountdownCode } from '@/lib/countdown/share-code';
import { formatCountdownDates, resolveCountdownState } from '@/lib/countdown/occurrence';
import { COUNTDOWN_TEMPLATES } from '@/lib/countdown/templates';
import styles from './SharedCountdown.module.css';

const BASE_URL = getSiteUrl();

// One fixed example so the route has a prerendered entry (cacheComponents);
// every real code renders on demand and is cached in Next's bounded
// in-memory ISR cache (isrFlushToDisk: false — nothing written to disk).
const EXAMPLE_CODE = encodeCountdownCode({
  title: 'رأس السنة الميلادية',
  targetMs: Date.UTC(2027, 11, 31, 21, 0, 0),
  tzOffset: -180,
  theme: 'night',
});

export function generateStaticParams() {
  return [{ code: EXAMPLE_CODE }];
}

export async function generateMetadata({ params }) {
  const { code } = await params;
  const payload = decodeCountdownCode(code);
  if (!payload) notFound();

  const dates = formatCountdownDates(payload.targetMs, payload.tzOffset);
  const pageUrl = `${BASE_URL}/countdown/c/${code}`;
  const imageUrl = `${BASE_URL}/api/og/countdown?c=${code}`;
  const title = `عداد تنازلي حتى ${payload.title} | ميقاتنا`;
  const description = payload.yearly
    ? `عداد تنازلي حي يتكرر كل سنة حتى ${payload.title}. افتح الرابط لترى الأيام والساعات والدقائق الباقية على الموعد القادم.`
    : `عداد تنازلي حي حتى ${payload.title} يوم ${dates.gregorian}. افتح الرابط لترى الأيام والساعات والدقائق الباقية لحظة بلحظة.`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    robots: { index: false, follow: true },
    openGraph: {
      title: `عداد تنازلي حتى ${payload.title}`,
      description,
      url: pageUrl,
      locale: 'ar_SA',
      type: 'website',
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `عداد تنازلي حتى ${payload.title}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `عداد تنازلي حتى ${payload.title}`,
      description,
      images: [imageUrl],
    },
  };
}

function SharedCountdownFallback() {
  return <div className={styles.fallback} aria-hidden="true" />;
}

async function SharedCountdownBody({ params }) {
  const { code } = await params;
  const payload = decodeCountdownCode(code);
  if (!payload) notFound();

  const nowIso = await getCachedNowIso();
  const nowMs = new Date(nowIso).getTime();
  const state = resolveCountdownState(payload, nowMs);
  const initialDates = { ...formatCountdownDates(state.targetMs, payload.tzOffset), targetMs: state.targetMs };
  const shareUrl = `${BASE_URL}/countdown/c/${code}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'عداد تنازلي', item: `${BASE_URL}/countdown` },
      { '@type': 'ListItem', position: 3, name: payload.title },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <PersonalCountdown payload={payload} initialNowMs={nowMs} initialDates={initialDates} headingLevel="h1" />
      <CountdownShareActions
        payload={payload}
        code={code}
        shareUrl={shareUrl}
        showCalendar={state.phase !== 'since'}
      />
    </>
  );
}

export default function SharedCountdownPage({ params }) {
  return (
    <AdLayoutWrapper>
      <main className={styles.main}>
        <AdTopBanner slotId="top-countdown-share" />

        <nav aria-label="breadcrumb" className={styles.breadcrumb}>
          <Link href="/">الرئيسية</Link>
          <span aria-hidden="true">/</span>
          <Link href="/countdown">عداد تنازلي</Link>
        </nav>

        <div className={styles.stack}>
          <Suspense fallback={<SharedCountdownFallback />}>
            <SharedCountdownBody params={params} />
          </Suspense>
        </div>

        <AdInArticle slotId="inarticle-countdown-share" />

        <section className={styles.cta} aria-labelledby="countdown-cta-heading">
          <h2 id="countdown-cta-heading" className={styles.ctaTitle}>تنتظر موعداً خاصاً بك؟</h2>
          <p className={styles.ctaLead}>
            أنشئ عدادك التنازلي في أقل من دقيقة، مجاناً وبلا تسجيل، بالتاريخ الهجري أو الميلادي.
          </p>
          <ul className={styles.templateList}>
            {COUNTDOWN_TEMPLATES.slice(0, 8).map((tpl) => {
              const Icon = getTemplateIcon(tpl.key);
              return (
                <li key={tpl.key}>
                  <Link href={`/countdown?tpl=${tpl.key}#countdown-create`} className={styles.templateChip}>
                    <Icon size={16} aria-hidden="true" />
                    {tpl.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/countdown#countdown-create" className={styles.ctaButton}>
            أنشئ عدادك الآن
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </section>

        <AdMultiplex slotId="multiplex-countdown-share" />
      </main>
    </AdLayoutWrapper>
  );
}
