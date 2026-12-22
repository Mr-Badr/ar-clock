/**
 * Countdown share images.
 *   GET /api/og/countdown?c=<code>            1200×630  link preview (WhatsApp, X, Telegram…)
 *   GET /api/og/countdown?c=<code>&f=story    1080×1920 WhatsApp Status / Instagram Story
 *   GET /api/og/countdown                     1200×630  generic card for /countdown itself
 *
 * Days are computed at request time (connection()), so a preview fetched
 * today says today's number. Short cache: the number changes daily.
 * Colors = the countdown's theme (src/lib/countdown/themes.js), so the
 * preview looks like the page it opens. Arabic fonts: src/lib/og-fonts.js.
 */
import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { arabicUnitLabel, ARABIC_UNITS } from '@/lib/arabic-count';
import { decodeCountdownCode } from '@/lib/countdown/share-code';
import { formatCountdownDates, resolveCountdownState, splitDuration } from '@/lib/countdown/occurrence';
import { getCountdownTemplate } from '@/lib/countdown/templates';
import { getCountdownTheme } from '@/lib/countdown/themes';
import { getSafeOgArabicFonts } from '@/lib/og-fonts';
import { logError } from '@/lib/observability';
import { getSiteUrl } from '@/lib/site-config';

// Node.js runtime (the default; a `runtime` export is not allowed with
// cacheComponents) — fonts are read from disk by og-fonts.js.
const FONT_FAMILY = 'Noto Sans Arabic, Noto Sans';
const HOST = new URL(getSiteUrl()).host;
const CACHE_HEADERS = { 'Cache-Control': 'public, max-age=900, s-maxage=900, stale-while-revalidate=3600' };

function bigFigure(state, parts) {
  if (state.phase === 'celebrate') return { number: '', unit: 'حان الموعد!', caption: '' };
  if (state.phase === 'since') {
    return { number: String(parts.days), unit: arabicUnitLabel(parts.days, ARABIC_UNITS.day), caption: 'مضت منذ الموعد' };
  }
  if (parts.days > 0) {
    return { number: String(parts.days), unit: arabicUnitLabel(parts.days, ARABIC_UNITS.day), caption: 'متبقية' };
  }
  if (parts.hours > 0) {
    return { number: String(parts.hours), unit: arabicUnitLabel(parts.hours, ARABIC_UNITS.hour), caption: 'متبقية' };
  }
  return { number: String(Math.max(1, parts.minutes)), unit: arabicUnitLabel(parts.minutes, ARABIC_UNITS.minute), caption: 'متبقية' };
}

/**
 * Satori has no bidi layout: a plain Arabic string is laid out word by word
 * left-to-right ("زفاف سارة وأحمد" → "وأحمد سارة زفاف") with uneven gaps.
 * Render each word as its own box in a row-reverse wrapping flex line, so the
 * first word sits on the right and lines wrap right-to-left. Individual words
 * (including Latin digits like "2027") are shaped correctly by the font.
 */
function RtlText({ text, style, justify = 'flex-start', wordGap = '0.28em' }) {
  const words = String(text).split(/\s+/).filter(Boolean);
  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: justify, ...style }}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} style={{ display: 'flex', marginLeft: i === words.length - 1 ? 0 : wordGap }}>{word}</span>
      ))}
    </div>
  );
}

function clampTitle(title, max) {
  return title.length > max ? `${title.slice(0, max - 1).trim()}…` : title;
}

function genericCard(fonts) {
  const theme = getCountdownTheme('night');
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: theme.bg, fontFamily: FONT_FAMILY, padding: 64, gap: 28 }}>
        <RtlText text="ميقاتنا" justify="center" style={{ color: theme.accent, fontSize: 30, fontWeight: 700 }} />
        <RtlText text="أنشئ عداداً تنازلياً لأي مناسبة" justify="center" style={{ color: theme.fg, fontSize: 68, fontWeight: 700 }} />
        <RtlText text="بالتاريخ الهجري أو الميلادي، مع رابط وصورة جاهزة لواتساب" justify="center" style={{ color: theme.muted, fontSize: 30 }} />
        <div style={{ display: 'flex', gap: 18, marginTop: 24 }}>
          {['12', '08', '45', '30'].map((value) => (
            <div key={value} style={{ display: 'flex', width: 150, height: 130, borderRadius: 24, background: theme.surface, color: theme.fg, fontSize: 72, fontWeight: 700, alignItems: 'center', justifyContent: 'center' }}>{value}</div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}

export async function GET(request) {
  await connection();
  const fonts = await getSafeOgArabicFonts({ routePath: '/api/og/countdown' });

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('c');
    const isStory = searchParams.get('f') === 'story';

    if (!code) return genericCard(fonts);

    const payload = decodeCountdownCode(code);
    if (!payload) return new Response('Invalid countdown code.', { status: 400 });

    const nowMs = Date.now();
    const state = resolveCountdownState(payload, nowMs);
    const parts = splitDuration(state.targetMs - nowMs);
    const dates = formatCountdownDates(state.targetMs, payload.tzOffset);
    const template = getCountdownTemplate(payload.template);
    const theme = getCountdownTheme(payload.theme || template?.theme);
    const figure = bigFigure(state, parts);
    const eyebrow = state.phase === 'since' ? 'مضى على' : state.phase === 'celebrate' ? 'اليوم' : ''; // no 'العد التنازلي حتى' (owner: keep it clean)
    const dateLine = [dates.gregorian, dates.hijri].filter(Boolean).join(' · ');

    if (isStory) {
      return new ImageResponse(
        (
          <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', background: theme.bg, fontFamily: FONT_FAMILY, padding: '150px 80px 120px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%' }}>
              {eyebrow ? <RtlText text={eyebrow} justify="center" style={{ color: theme.muted, fontSize: 44, fontWeight: 700 }} /> : null}
              <RtlText text={clampTitle(payload.title, 48)} justify="center" style={{ color: theme.fg, fontSize: 92, fontWeight: 700, lineHeight: 1.3, width: '100%' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              {figure.number ? (
                <div style={{ display: 'flex', color: theme.accent, fontSize: 330, fontWeight: 700, lineHeight: 1 }}>{figure.number}</div>
              ) : null}
              <RtlText text={figure.unit} justify="center" style={{ color: theme.fg, fontSize: figure.number ? 80 : 120, fontWeight: 700 }} />
              {figure.caption ? <RtlText text={figure.caption} justify="center" style={{ color: theme.muted, fontSize: 48 }} /> : null}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
              <RtlText text={dates.gregorian} justify="center" style={{ color: theme.muted, fontSize: 38 }} />
              {dates.hijri ? <RtlText text={dates.hijri} justify="center" style={{ color: theme.muted, fontSize: 38 }} /> : null}
              <div style={{ display: 'flex', padding: '18px 40px', borderRadius: 999, background: theme.surface, color: theme.fg, fontSize: 34 }}>{`${HOST}/countdown`}</div>
            </div>
          </div>
        ),
        { width: 1080, height: 1920, fonts, headers: CACHE_HEADERS },
      );
    }

    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: theme.bg, fontFamily: FONT_FAMILY, padding: '56px 72px' }}>
          {/* row-reverse = right-to-left: eyebrow on the right, host on the left */}
          <div style={{ display: 'flex', flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
            {eyebrow ? <RtlText text={eyebrow} style={{ color: theme.muted, fontSize: 28, fontWeight: 700 }} /> : <div style={{ display: 'flex' }} />}
            <div style={{ display: 'flex', color: theme.muted, fontSize: 24 }}>{HOST}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <RtlText text={clampTitle(payload.title, 40)} style={{ color: theme.fg, fontSize: 70, fontWeight: 700, lineHeight: 1.25 }} />
            <RtlText text={dateLine} style={{ color: theme.muted, fontSize: 28 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 22 }}>
            {figure.number ? (
              <div style={{ display: 'flex', color: theme.accent, fontSize: 150, fontWeight: 700, lineHeight: 1 }}>{figure.number}</div>
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', paddingBottom: 14 }}>
              <RtlText text={figure.unit} style={{ color: theme.fg, fontSize: figure.number ? 46 : 84, fontWeight: 700 }} />
              {figure.caption ? <RtlText text={figure.caption} style={{ color: theme.muted, fontSize: 28 }} /> : null}
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts, headers: CACHE_HEADERS },
    );
  } catch (error) {
    logError('countdown-og-image-failed', {
      route: '/api/og/countdown',
      error: error instanceof Error ? { name: error.name, message: error.message } : { message: String(error) },
    });
    return new Response('Failed to generate countdown image.', { status: 500 });
  }
}
