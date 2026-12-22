'use client';

/**
 * Everything you can do with a personal countdown, below its card:
 *   1. Share — the device's own share sheet first (WhatsApp/Instagram/… on
 *      phones), then explicit WhatsApp / Telegram / X / copy-link buttons.
 *   2. Story image — a 1080×1920 PNG of the live countdown for WhatsApp
 *      Status / Instagram Stories (shared as a file when the device supports it).
 *   3. Calendar — Google Calendar link + .ics with reminders 1 day and 1 hour
 *      before (and a yearly RRULE for Gregorian yearly countdowns).
 *   4. Save to "عداداتي" (this device only) and "edit a copy".
 */

import { useState } from 'react';
import Link from 'next/link';
import {
  Bookmark, BookmarkCheck, CalendarPlus, CheckCircle2, ImageDown, Link2, Loader2, Pencil, Share2,
} from 'lucide-react';

import { useCopyFeedback } from '@/lib/share.client';
import { trackEvent } from '@/lib/analytics/track-event.client';
import { getCreatorLocalParts, resolveCountdownState, splitDuration } from '@/lib/countdown/occurrence';
import {
  isCountdownSaved, removeSavedCountdown, saveCountdown, useSavedCountdowns,
} from '@/lib/countdown/storage.client';
import { buildCountdownShareText } from './PersonalCountdown.client';
import styles from './CountdownShareActions.module.css';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function utcStamp(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}00Z`;
}

function localDateStamp(ms, tzOffset, addDays = 0) {
  const { year, month, day } = getCreatorLocalParts(ms, tzOffset);
  const d = new Date(Date.UTC(year, month - 1, day + addDays));
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
}

function escapeIcs(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function buildCalendarLinks({ title, targetMs, tzOffset, allDay, yearlyGregorian, url }) {
  const dates = allDay
    ? `${localDateStamp(targetMs, tzOffset)}/${localDateStamp(targetMs, tzOffset, 1)}`
    : `${utcStamp(targetMs)}/${utcStamp(targetMs + 3_600_000)}`;
  const google = new URLSearchParams({ action: 'TEMPLATE', text: title, dates, details: url });
  if (yearlyGregorian) google.set('recur', 'RRULE:FREQ=YEARLY');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//miqatona.com//countdown//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${targetMs}-${Math.abs(hashString(title))}@miqatona.com`,
    `DTSTAMP:${utcStamp(Date.now())}`,
    allDay ? `DTSTART;VALUE=DATE:${localDateStamp(targetMs, tzOffset)}` : `DTSTART:${utcStamp(targetMs)}`,
    allDay ? `DTEND;VALUE=DATE:${localDateStamp(targetMs, tzOffset, 1)}` : `DTEND:${utcStamp(targetMs + 3_600_000)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(`العداد التنازلي: ${url}`)}`,
    `URL:${url}`,
    ...(yearlyGregorian ? ['RRULE:FREQ=YEARLY'] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeIcs(`غداً: ${title}`)}`, 'TRIGGER:-P1D', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeIcs(`بعد ساعة: ${title}`)}`, 'TRIGGER:-PT1H', 'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return {
    google: `https://calendar.google.com/calendar/render?${google.toString()}`,
    ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`,
  };
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  return hash;
}

function safeFileName(title) {
  return `${title.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'countdown'}.png`;
}

export default function CountdownShareActions({ payload, code, shareUrl, showCalendar = true }) {
  const saved = useSavedCountdowns();
  const isSaved = isCountdownSaved(saved, code);
  const { copied, copy } = useCopyFeedback(2500);
  const [storyState, setStoryState] = useState('idle'); // idle | loading | error

  // Computed on click/render from the live clock — share text must say the
  // real remaining time at the moment of sharing, not the time of page load.
  const getShareText = () => {
    const now = Date.now();
    const state = resolveCountdownState(payload, now);
    return buildCountdownShareText(payload.title, state.phase, splitDuration(state.targetMs - now));
  };

  // Built on click (not during render): the links depend on the current time
  // (next yearly occurrence, DTSTAMP), and render-time Date.now() would make
  // the server and client HTML disagree.
  const getCalendarLinks = () => {
    const state = resolveCountdownState(payload, Date.now());
    const { minutesOfDay } = getCreatorLocalParts(state.targetMs, payload.tzOffset);
    return buildCalendarLinks({
      title: payload.title,
      targetMs: state.targetMs,
      tzOffset: payload.tzOffset,
      allDay: minutesOfDay === 0,
      yearlyGregorian: payload.yearly && !payload.hijriYearly,
      url: shareUrl,
    });
  };

  const handleGoogleCalendar = () => {
    window.open(getCalendarLinks().google, '_blank', 'noopener,noreferrer');
    trackEvent('countdown_calendar', { type: 'google' });
  };

  const handleIcs = () => {
    const anchor = document.createElement('a');
    anchor.href = getCalendarLinks().ics;
    anchor.download = `${safeFileName(payload.title).replace(/\.png$/, '')}.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    trackEvent('countdown_calendar', { type: 'ics' });
  };

  const trackShare = (method) => trackEvent('countdown_share', { method, template: payload.template || 'custom' });

  const handleNativeShare = async () => {
    const text = getShareText();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: payload.title, text, url: shareUrl });
        trackShare('native');
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`, '_blank', 'noopener,noreferrer');
    trackShare('whatsapp_fallback');
  };

  const handleCopy = async () => {
    await copy(shareUrl);
    trackShare('copy');
  };

  const handleStory = async () => {
    if (storyState === 'loading') return;
    setStoryState('loading');
    try {
      const response = await fetch(`/api/og/countdown?c=${encodeURIComponent(code)}&f=story`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const file = new File([blob], safeFileName(payload.title), { type: 'image/png' });

      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: payload.title, text: shareUrl });
          trackEvent('countdown_story', { method: 'share_file' });
          setStoryState('idle');
          return;
        } catch (error) {
          if (error?.name === 'AbortError') {
            setStoryState('idle');
            return;
          }
        }
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = file.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
      trackEvent('countdown_story', { method: 'download' });
      setStoryState('idle');
    } catch {
      setStoryState('error');
    }
  };

  const toggleSave = () => {
    if (isSaved) {
      removeSavedCountdown(code);
      trackEvent('countdown_remove', { source: 'share_page' });
      return;
    }
    saveCountdown({
      code,
      title: payload.title,
      targetMs: payload.targetMs,
      theme: payload.theme,
      template: payload.template,
      yearly: payload.yearly,
    });
    trackEvent('countdown_save', { source: 'share_page' });
  };

  const encodedUrl = encodeURIComponent(shareUrl);

  return (
    <section className={styles.panel} aria-labelledby="countdown-actions-heading">
      <h2 id="countdown-actions-heading" className={styles.heading}>شارك العداد مع من ينتظر معك</h2>

      <button type="button" className={styles.primary} onClick={handleNativeShare}>
        <Share2 size={18} aria-hidden="true" />
        مشاركة العداد
      </button>

      <div className={styles.platforms}>
        <a
          className={styles.platform}
          data-platform="whatsapp"
          href={`https://wa.me/?text=${encodeURIComponent(`${payload.title}\n${shareUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackShare('whatsapp')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41Z" /></svg>
          واتساب
        </a>
        <a
          className={styles.platform}
          data-platform="telegram"
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(payload.title)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackShare('telegram')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0Zm4.97 7.22c.1 0 .32.02.46.14a.5.5 0 0 1 .17.33c.02.09.04.3.02.47-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.07-1.22-.46-1.9-.9-1.06-.7-1.65-1.13-2.68-1.8-1.18-.78-.41-1.21.26-1.91.18-.18 3.25-2.98 3.31-3.23 0-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.1.02-1.79 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43-.01-1.25-.24-1.87-.44-.75-.25-1.35-.37-1.3-.79.03-.22.33-.44.9-.66 3.5-1.53 5.83-2.53 7-3.02 3.33-1.38 4.02-1.62 4.48-1.63Z" /></svg>
          تيليغرام
        </a>
        <a
          className={styles.platform}
          data-platform="x"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(payload.title)}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackShare('x')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12Z" /></svg>
          إكس
        </a>
        <button type="button" className={styles.platform} data-active={copied ? 'true' : undefined} onClick={handleCopy}>
          {copied ? <CheckCircle2 size={18} aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}
          {copied ? 'تم النسخ' : 'نسخ الرابط'}
        </button>
      </div>

      <div className={styles.tools}>
        <button type="button" className={styles.tool} onClick={handleStory} aria-busy={storyState === 'loading'}>
          {storyState === 'loading'
            ? <Loader2 size={17} className={styles.spin} aria-hidden="true" />
            : <ImageDown size={17} aria-hidden="true" />}
          <span>
            <strong>صورة للحالة والستوري</strong>
            <small>{storyState === 'error' ? 'تعذر تجهيز الصورة، حاول مرة أخرى' : 'بمقاس واتساب وإنستغرام'}</small>
          </span>
        </button>

        <button type="button" className={styles.tool} onClick={toggleSave} aria-pressed={isSaved}>
          {isSaved ? <BookmarkCheck size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
          <span>
            <strong>{isSaved ? 'محفوظ في عداداتي' : 'احفظه في عداداتي'}</strong>
            <small>{isSaved ? 'اضغط لإزالته من هذا الجهاز' : 'تجده في صفحة العداد متى عدت'}</small>
          </span>
        </button>

        {showCalendar ? (
          <>
            <button type="button" className={styles.tool} onClick={handleGoogleCalendar}>
              <CalendarPlus size={17} aria-hidden="true" />
              <span>
                <strong>تقويم جوجل</strong>
                <small>أضف الموعد مع تذكير</small>
              </span>
            </button>
            <button type="button" className={styles.tool} onClick={handleIcs}>
              <CalendarPlus size={17} aria-hidden="true" />
              <span>
                <strong>تقويم الآيفون وآوتلوك</strong>
                <small>تذكير قبل يوم وقبل ساعة</small>
              </span>
            </button>
          </>
        ) : null}

        <Link className={styles.tool} href={`/countdown?from=${code}#countdown-create`}>
          <Pencil size={17} aria-hidden="true" />
          <span>
            <strong>عدّل نسخة منه</strong>
            <small>غيّر الاسم أو التاريخ أو اللون</small>
          </span>
        </Link>
      </div>

      <p className={styles.note}>
        من يفتح الرابط يرى نفس الوقت المتبقي أينما كان
        {payload.yearly ? '، وينتقل العداد تلقائياً إلى موعد السنة القادمة' : ''}.
        {' '}وتُظهر معاينة الرابط في واتساب اسم المناسبة وصورة بالأيام الباقية.
      </p>
    </section>
  );
}
