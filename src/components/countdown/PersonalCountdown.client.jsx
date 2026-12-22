'use client';

/**
 * The personal (user-created) countdown, as the RECIPIENT of a shared link
 * sees it: the event first — themed card, title, date in both calendars, big
 * live numbers — not the tool's marketing.
 *
 * Phases (src/lib/countdown/occurrence.js):
 *   countdown → live numbers + progress since creation + alternative units
 *   celebrate → creator's message + a short celebration (reduced-motion aware)
 *   since     → counts UP ("مضى على …") instead of freezing at zero
 * Yearly countdowns roll to the next occurrence (Gregorian or Hijri) by themselves.
 *
 * Creator design (src/lib/countdown/display.js): which units show (a hidden
 * larger unit rolls into the next one), which parts show (dates, progress,
 * facts, confetti), digit style and alignment. `preview` renders the same card
 * inside the creator form (no fullscreen button, no view tracking).
 *
 * Hydration: first render uses the server's `initialNowMs` and server-built
 * date labels, so the HTML matches; the clock starts after mount.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, PartyPopper } from 'lucide-react';

import { countAr } from '@/lib/countdown/arabic';
import {
  formatCountdownDates,
  getWaitProgress,
  resolveCountdownState,
  splitDuration,
} from '@/lib/countdown/occurrence';
import { getCountdownTemplate } from '@/lib/countdown/templates';
import {
  getVisibleUnits, isPartShown, normalizeCountdownDisplay, splitDurationForUnits,
} from '@/lib/countdown/display';
import { getCountdownThemeStyle } from '@/lib/countdown/themes';
import { trackEvent } from '@/lib/analytics/track-event.client';
import {
  exitActiveFullscreen,
  getActiveFullscreenElement,
  requestElementFullscreen,
  syncFullscreenDocumentState,
  useFullscreenIdleHide,
} from '@/components/clocks/fullscreenShared';
import { getTemplateIcon } from './template-icons';
import styles from './PersonalCountdown.module.css';

const WEEK_FORMS = ['أسبوع', 'أسبوعان', 'أسابيع', 'أسبوعاً'];
const FRIDAY_FORMS = ['جمعة', 'جمعتان', 'جُمَع'];
const NIGHT_FORMS = ['ليلة', 'ليلتان', 'ليالٍ', 'ليلة'];
const MILESTONES = new Set([365, 200, 100, 50, 30, 10, 7, 3, 1]);
const NUMBER_FORMAT = new Intl.NumberFormat('ar-u-nu-latn');
const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => i);

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function countFridaysBetween(fromMs, toMs) {
  if (toMs <= fromMs) return 0;
  const start = new Date(fromMs);
  const daysToFriday = (5 - start.getDay() + 7) % 7 || 7; // next Friday, not today
  const firstFriday = new Date(start.getFullYear(), start.getMonth(), start.getDate() + daysToFriday).getTime();
  if (firstFriday > toMs) return 0;
  return Math.floor((toMs - firstFriday) / (7 * 86_400_000)) + 1;
}

function describeDuration(parts, genitive = false) {
  const g = { genitive };
  if (parts.days > 0) {
    return `${countAr(parts.days, 'day', g)}${parts.hours > 0 ? ` و${countAr(parts.hours, 'hour', g)}` : ''}`;
  }
  // A zero second part is dropped ("ساعة", not "ساعة و0 دقيقة").
  if (parts.hours > 0) {
    return `${countAr(parts.hours, 'hour', g)}${parts.minutes > 0 ? ` و${countAr(parts.minutes, 'minute', g)}` : ''}`;
  }
  if (parts.minutes > 0) {
    return `${countAr(parts.minutes, 'minute', g)}${parts.seconds > 0 ? ` و${countAr(parts.seconds, 'second', g)}` : ''}`;
  }
  return countAr(parts.seconds, 'second', g);
}

function describeSince(parts) {
  const years = Math.floor(parts.days / 365.2425);
  const restDays = Math.floor(parts.days - years * 365.2425);
  if (years > 0) {
    return `${countAr(years, 'year')}${restDays > 0 ? ` و${countAr(restDays, 'day')}` : ''}`;
  }
  return describeDuration(parts);
}

/** Phase-aware one-line summary — reused by the share text. */
export function buildCountdownShareText(title, phase, parts) {
  if (phase === 'celebrate') return `${title}: حان الموعد!`;
  if (phase === 'since') return `مضى على ${title} ${describeSince(parts)}`;
  return `باقي على ${title} ${describeDuration(parts)}`;
}

export default function PersonalCountdown({
  payload,
  initialNowMs,
  initialDates,
  headingLevel = 'h1',
  trackView = true,
  preview = false,
}) {
  const titleId = useId();
  const [nowMs, setNowMs] = useState(initialNowMs);
  // 'native' = Fullscreen API; 'css' = the card pinned over the page (iPhone
  // Safari has no element fullscreen, so the button would otherwise do nothing).
  const [fsMode, setFsMode] = useState(null);
  const isFullscreen = fsMode !== null;
  const controlsVisible = useFullscreenIdleHide(isFullscreen);
  const cardRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const state = useMemo(() => resolveCountdownState(payload, nowMs), [payload, nowMs]);
  const parts = splitDuration(state.targetMs - nowMs);
  const display = normalizeCountdownDisplay(payload.display);
  const units = getVisibleUnits(display);
  const shown = splitDurationForUnits(state.targetMs - nowMs, display);
  const show = (key) => isPartShown(display, key);
  const formatUnit = (key) => (key === units[0].key && shown[key] > 99 ? NUMBER_FORMAT.format(shown[key]) : pad2(shown[key]));
  // Widest number on the row (e.g. "150" or "4,108") — the CSS sizes digits by
  // units × characters so nothing ever touches its box edge.
  const maxChars = Math.max(2, ...units.map(({ key }) => formatUnit(key).length));

  const dates = useMemo(
    () => (initialDates && state.targetMs === initialDates.targetMs
      ? initialDates
      : { ...formatCountdownDates(state.targetMs, payload.tzOffset), targetMs: state.targetMs }),
    [initialDates, state.targetMs, payload.tzOffset],
  );

  useEffect(() => {
    if (!trackView || preview) return;
    trackEvent('countdown_view_shared', {
      template: payload.template || 'custom',
      theme: payload.theme || 'default',
      yearly: payload.yearly ? 1 : 0,
    });
    // once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Fullscreen (+ keep the screen awake while it is open) ── */
  useEffect(() => {
    const onChange = () => {
      const native = getActiveFullscreenElement() === cardRef.current;
      setFsMode((mode) => (native ? 'native' : mode === 'native' ? null : mode));
    };
    const events = ['fullscreenchange', 'webkitfullscreenchange'];
    events.forEach((name) => document.addEventListener(name, onChange));
    return () => events.forEach((name) => document.removeEventListener(name, onChange));
  }, []);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    let cancelled = false;
    const request = async () => {
      try {
        if ('wakeLock' in navigator) wakeLockRef.current = await navigator.wakeLock.request('screen');
      } catch {
        // not supported / denied — fullscreen still works
      }
    };
    request();
    const onVisible = () => {
      if (!cancelled && document.visibilityState === 'visible') request();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      wakeLockRef.current?.release?.().catch(() => {});
      wakeLockRef.current = null;
    };
  }, [isFullscreen]);

  /* Pinned (CSS) mode: lock page scroll, Esc closes. */
  useEffect(() => {
    if (fsMode !== 'css') return undefined;
    syncFullscreenDocumentState(true);
    const onKey = (event) => {
      if (event.key === 'Escape') setFsMode(null);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      syncFullscreenDocumentState(false);
    };
  }, [fsMode]);

  const toggleFullscreen = useCallback(async () => {
    if (fsMode === 'native') {
      await exitActiveFullscreen();
      return;
    }
    if (fsMode === 'css') {
      setFsMode(null);
      return;
    }
    if (!cardRef.current) return;
    const ok = await requestElementFullscreen(cardRef.current);
    if (!ok || getActiveFullscreenElement() !== cardRef.current) setFsMode('css');
    trackEvent('countdown_fullscreen', { template: payload.template || 'custom', mode: ok ? 'native' : 'css' });
  }, [fsMode, payload.template]);

  const template = getCountdownTemplate(payload.template);
  const Icon = getTemplateIcon(payload.template);
  const Heading = headingLevel;
  const message = payload.message || template?.message || 'حان الموعد! نتمنى لك لحظة سعيدة.';

  // Kept clean on purpose (owner, 2026-12-20): no "العد التنازلي حتى" line and
  // no yearly badge on the card. Only after the date has passed does a short
  // label stay, because without it the title would read as still to come.
  const eyebrow = state.phase === 'since' ? 'مضى على' : '';

  const rawProgress = state.phase === 'countdown' && state.occurrenceIndex === 0
    ? getWaitProgress(payload.createdMs, state.targetMs, nowMs)
    : null;
  // "مضى 0%" right after creating the countdown is noise — show from 1%.
  const progress = show('progress') && rawProgress !== null && rawProgress >= 1 ? rawProgress : null;

  const totalHours = Math.floor(parts.total / 3_600_000);
  const weeks = Math.floor(parts.days / 7);
  const weekRest = parts.days % 7;
  const fridays = countFridaysBetween(nowMs, state.targetMs);
  const months = Math.floor(parts.days / 30.4375);
  const isMilestone = state.phase === 'countdown' && parts.days > 0 && MILESTONES.has(parts.days) && parts.hours === 0;

  const facts = [];
  if (state.phase === 'countdown' && show('facts')) {
    if (parts.days >= 7) {
      facts.push({ label: 'بالأسابيع', value: `${countAr(weeks, WEEK_FORMS)}${weekRest ? ` و${countAr(weekRest, 'day')}` : ''}` });
    }
    if (parts.days >= 60) facts.push({ label: 'بالأشهر', value: `نحو ${countAr(months, 'month', { genitive: true })}` });
    if (totalHours >= 1) facts.push({ label: 'بالساعات', value: `${NUMBER_FORMAT.format(totalHours)} ساعة` });
    if (fridays > 0 && parts.days <= 400) facts.push({ label: 'جُمَع باقية', value: countAr(fridays, FRIDAY_FORMS) });
    if (parts.days >= 1 && parts.days <= 60) facts.push({ label: 'ليالٍ باقية', value: countAr(parts.days, NIGHT_FORMS) });
  }

  const timerLabel = state.phase === 'since'
    ? `مضى ${describeSince(parts)}`
    : `باقي ${countAr(parts.days, 'day')} و${countAr(parts.hours, 'hour')} و${countAr(parts.minutes, 'minute')}`;

  return (
    <article
      ref={cardRef}
      className={styles.card}
      style={getCountdownThemeStyle(payload.theme || template?.theme)}
      data-phase={state.phase}
      data-fullscreen={isFullscreen ? 'true' : undefined}
      data-idle={isFullscreen && !controlsVisible ? 'true' : undefined}
      role={fsMode === 'css' ? 'dialog' : undefined}
      aria-modal={fsMode === 'css' ? 'true' : undefined}
      data-style={display.digitStyle}
      data-align={display.align}
      data-preview={preview ? 'true' : undefined}
      aria-labelledby={titleId}
    >
      {state.phase === 'celebrate' && show('confetti') ? (
        <div className={styles.confetti} aria-hidden="true">
          {CONFETTI_PIECES.map((i) => (
            <span key={i} style={{ '--i': i, '--x': `${(i * 37) % 100}%` }} />
          ))}
        </div>
      ) : null}

      <div className={styles.head} data-controls="true">
        <span className={styles.iconChip} aria-hidden="true">
          <Icon size={18} strokeWidth={2} />
        </span>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        {preview ? null : (
        <button
          type="button"
          className={styles.iconButton}
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'إغلاق ملء الشاشة' : 'عرض العداد بملء الشاشة'}
          title={isFullscreen ? 'إغلاق ملء الشاشة' : 'ملء الشاشة'}
        >
          {isFullscreen ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
          {isFullscreen ? <span className={styles.exitLabel}>خروج</span> : null}
        </button>
        )}
      </div>

      {/* stage: display:contents normally; the centred block in fullscreen */}
      <div className={styles.stage}>
        <Heading id={titleId} className={styles.title}>{payload.title}</Heading>

        {show('gregorian') || (show('hijri') && dates.hijri) ? (
          <p className={styles.dateLine}>
            {show('gregorian') ? <time dateTime={dates.isoDate}>{dates.gregorian}</time> : null}
            {show('gregorian') && dates.time ? <span>— الساعة {dates.time}</span> : null}
            {show('hijri') && dates.hijri ? (
              <span className={styles.hijri}>
                {show('gregorian') ? <span className={styles.hijriJoin}>الموافق </span> : null}
                {dates.hijri}
              </span>
            ) : null}
          </p>
        ) : null}

        {state.phase === 'celebrate' ? (
          <div className={styles.celebrate} role="status">
            <PartyPopper size={40} strokeWidth={1.6} aria-hidden="true" className={styles.celebrateIcon} />
            <p className={styles.celebrateMessage}>{message}</p>
            <p className={styles.celebrateNote} suppressHydrationWarning>
              حان الموعد منذ {describeDuration(parts, true)}
              {payload.yearly ? '، وسيبدأ العد للموعد التالي بعد انتهاء هذا اليوم.' : '.'}
            </p>
          </div>
        ) : (
          <div
            className={styles.digits}
            style={{ '--cd-units': units.length, '--cd-chars': maxChars }}
            data-count={units.length}
            dir="ltr"
            role="timer"
            aria-live="off"
            aria-label={timerLabel}
            suppressHydrationWarning
          >
            {units.map(({ key, unitLabel: label }) => (
              <div key={key} className={styles.unit}>
                <span className={styles.number} suppressHydrationWarning>
                  {formatUnit(key)}
                </span>
                <span className={styles.unitLabel} aria-hidden="true">{label}</span>
              </div>
            ))}
          </div>
        )}

        {state.phase === 'since' ? (
          <p className={styles.sinceNote} suppressHydrationWarning>
            مضى على هذا الموعد {describeSince(parts)}. العداد يحسب الوقت تصاعدياً منذ حلوله.
          </p>
        ) : null}

        {isMilestone ? (
          <p className={styles.milestone}>باقي {countAr(parts.days, 'day')} بالضبط!</p>
        ) : null}
      </div>

      {progress !== null ? (
        <div className={styles.progress}>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="نسبة ما مضى من فترة الانتظار"
          >
            <div className={styles.progressFill} style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <p className={styles.progressCaption} suppressHydrationWarning>
            مضى {Math.round(progress)}% من فترة الانتظار منذ إنشاء العداد
          </p>
        </div>
      ) : null}

      {facts.length ? (
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.label} className={styles.fact}>
              <dt>{fact.label}</dt>
              <dd suppressHydrationWarning>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </article>
  );
}
