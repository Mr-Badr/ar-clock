'use client';

/*
 * /countdown creator — form UX redesign 2026-12-20.
 *
 * Layout: on wide screens two columns — the inputs, and a sticky LIVE PREVIEW
 * with the one primary button under it, so you watch the countdown take shape
 * while you type. On phones the preview sits right above the button. The
 * preview always renders (an empty "--" state before a date is chosen), so
 * nothing jumps when the date becomes valid.
 *
 * Fields, ordered by what people need:
 *   1. نوع المناسبة — optional chips (5 common + أخرى + المزيد)
 *   2. اسم المناسبة — required
 *   3. تاريخ المناسبة — required. Full-width ميلادي/هجري switch above the
 *      input; the same day in the other calendar is confirmed under the field;
 *      a past one-off date gets a gentle note. Time is optional behind a link.
 *   4. يتكرر كل سنة — switch (birthday/anniversary templates turn it on)
 *   5. صمّم عدادك — optional disclosure: colour, digit style, alignment, which
 *      units show (hidden larger units roll into the next one), which parts of
 *      the card show (dates, progress, facts, confetti), message on the day.
 *      Saved in the share code (display.js), so viewers see the same design.
 * The preview IS the real card (PersonalCountdown in preview mode) once a
 * date is set — what you see is exactly what gets shared.
 * Errors appear under the field they belong to; focus moves to that field.
 *
 * Prefill: ?tpl=<template> and ?from=<code> are read from window.location
 * after mount — not useSearchParams — so the form stays in the server HTML.
 * Styles: CountdownCreatorForm.module.css (global design tokens only).
 */

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle, ArrowLeft, CalendarDays, Check, ChevronDown, Clock, Info, ListChecks, Loader2, MoonStar, Palette,
  Repeat, RotateCcw, Sparkles, X,
} from 'lucide-react';

import PremiumSelect from '@/components/tools-v2/PremiumSelect.client';
import { resolveCountdownTarget, sanitizeCountdownTitle } from '@/lib/countdown/resolve';
import {
  decodeCountdownCode, encodeCountdownCode, MAX_MESSAGE_LENGTH, sanitizeCountdownMessage,
} from '@/lib/countdown/share-code';
import { formatCountdownDates, resolveCountdownState } from '@/lib/countdown/occurrence';
import {
  COUNTDOWN_ALIGNS, COUNTDOWN_PARTS, COUNTDOWN_UNITS, DEFAULT_DISPLAY, DIGIT_STYLES, getVisibleUnits,
} from '@/lib/countdown/display';
import { COUNTDOWN_TEMPLATES, getCountdownTemplate } from '@/lib/countdown/templates';
import { COUNTDOWN_THEMES, COUNTDOWN_THEME_KEYS, getCountdownThemeStyle } from '@/lib/countdown/themes';
import { saveCountdown, useSavedCountdowns } from '@/lib/countdown/storage.client';
import { convertDate } from '@/lib/date-adapter';
import { trackEvent } from '@/lib/analytics/track-event.client';
import PersonalCountdown from './PersonalCountdown.client';
import { getTemplateIcon } from './template-icons';
import styles from './CountdownCreatorForm.module.css';

const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر',
  'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
  'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];
const HIJRI_MONTH_OPTIONS = HIJRI_MONTHS.map((name, i) => ({ value: String(i + 1), label: `${i + 1} · ${name}` }));
const PRIMARY_TEMPLATE_KEYS = ['wedding', 'exam', 'birthday', 'travel', 'graduation'];

function pad2(value) {
  return String(Math.max(0, value)).padStart(2, '0');
}

function localIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export default function CountdownCreatorForm() {
  const router = useRouter();
  const uid = useId();
  const ids = {
    tpl: `${uid}-tpl`,
    title: `${uid}-title`,
    titleError: `${uid}-title-error`,
    dateLabel: `${uid}-date-label`,
    date: `${uid}-date`,
    dateHelp: `${uid}-date-help`,
    time: `${uid}-time`,
    options: `${uid}-options`,
    color: `${uid}-color`,
    message: `${uid}-message`,
    digits: `${uid}-digits`,
    align: `${uid}-align`,
    units: `${uid}-units`,
    parts: `${uid}-parts`,
  };
  const titleRef = useRef(null);
  const dateRef = useRef(null);
  const saved = useSavedCountdowns();

  const [template, setTemplate] = useState('');
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [title, setTitle] = useState('');
  const [calendar, setCalendar] = useState('gregorian');
  const [gregorianIso, setGregorianIso] = useState('');
  const [hijriValue, setHijriValue] = useState({ day: '', month: '', year: '' });
  const [showTime, setShowTime] = useState(false);
  const [time, setTime] = useState('00:00');
  const [yearly, setYearly] = useState(false);
  const [theme, setTheme] = useState('night');
  const [message, setMessage] = useState('');
  const [display, setDisplay] = useState(DEFAULT_DISPLAY);
  const [showOptions, setShowOptions] = useState(false);
  const [errors, setErrors] = useState({ title: '', date: '' });
  const [submitting, setSubmitting] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  /* Live clock for the preview — starts after mount, so SSR never depends on "now". */
  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  /* Fill in the current Hijri year as a real value (one less thing to type). */
  useEffect(() => {
    try {
      const year = String(convertDate({ date: localIsoDate(new Date()), toCalendar: 'hijri' }).year);
      setHijriValue((v) => (v.year ? v : { ...v, year }));
    } catch {
      // leave empty — the field still works
    }
  }, []);

  /* Prefill from ?tpl= or ?from= (see header). */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const from = decodeCountdownCode(params.get('from'));
    if (from) {
      const local = new Date(from.targetMs);
      const localTime = `${pad2(local.getHours())}:${pad2(local.getMinutes())}`;
      setTemplate(from.template);
      setTitle(from.title);
      setCalendar('gregorian');
      setGregorianIso(localIsoDate(local));
      setTime(localTime);
      setShowTime(localTime !== '00:00');
      setYearly(from.yearly);
      setTheme(from.theme || getCountdownTemplate(from.template)?.theme || 'night');
      setMessage(from.message);
      setDisplay(from.display);
      setShowOptions(true);
      return;
    }
    const tpl = getCountdownTemplate(params.get('tpl'));
    if (tpl) {
      setTemplate(tpl.key);
      setTitle(tpl.title);
      setTheme(tpl.theme);
      setYearly(tpl.yearly);
      titleRef.current?.focus({ preventScroll: true });
    }
  }, []);

  function clearError(field) {
    setErrors((e) => (e[field] ? { ...e, [field]: '' } : e));
  }

  function pickTemplate(key) {
    const next = getCountdownTemplate(key);
    const previous = getCountdownTemplate(template);
    setTemplate(key);
    if (!next) return;
    // Replace the title only if the user hasn't typed their own yet.
    if (!title.trim() || (previous && title === previous.title)) {
      setTitle(next.title);
      clearError('title');
    }
    setTheme(next.theme);
    setYearly(next.yearly);
    trackEvent('countdown_template_pick', { template: key });
  }

  function toggleUnit(bit) {
    setDisplay((d) => {
      const next = d.unitsMask ^ bit;
      return next ? { ...d, unitsMask: next } : d; // at least one unit stays
    });
  }

  function togglePart(bit) {
    setDisplay((d) => ({ ...d, hiddenMask: d.hiddenMask ^ bit }));
  }

  function resetDesign() {
    setDisplay(DEFAULT_DISPLAY);
    setTheme(getCountdownTemplate(template)?.theme || 'night');
  }

  function switchCalendar(next) {
    setCalendar(next);
    clearError('date');
  }

  const effectiveTime = showTime ? time : '00:00';

  const draft = useMemo(() => {
    const target = resolveCountdownTarget({
      calendar,
      gregorianDateIso: gregorianIso,
      hijriValue,
      time: effectiveTime,
    });
    if (!target.isValid) return { target, payload: null };
    const targetMs = new Date(target.iso).getTime();
    return {
      target,
      payload: {
        title: sanitizeCountdownTitle(title),
        targetMs,
        tzOffset: new Date(targetMs).getTimezoneOffset(),
        template,
        theme,
        message: sanitizeCountdownMessage(message),
        yearly,
        hijriYearly: yearly && calendar === 'hijri',
        display,
      },
    };
  }, [title, calendar, gregorianIso, hijriValue, effectiveTime, template, theme, message, yearly, display]);

  const hasDateInput = calendar === 'gregorian'
    ? Boolean(gregorianIso)
    : Boolean(hijriValue.day && hijriValue.month && hijriValue.year);

  const live = useMemo(() => {
    if (!draft.payload || !nowMs) return null;
    const state = resolveCountdownState(draft.payload, nowMs);
    return {
      state,
      chosen: formatCountdownDates(draft.payload.targetMs, draft.payload.tzOffset),
    };
  }, [draft, nowMs]);

  // Errors shown live only once the field is filled; an empty field is
  // flagged on submit.
  const dateError = errors.date || (hasDateInput && !draft.payload ? draft.target.error : '');
  const dateConfirm = live && !dateError
    ? (calendar === 'gregorian' ? `يوافق ${live.chosen.hijri}` : `يوافق ${live.chosen.gregorian}`)
    : '';
  const isPastOneOff = Boolean(live && !yearly && live.state.phase === 'since');

  function handleSubmit(event) {
    event.preventDefault();

    const cleanTitle = sanitizeCountdownTitle(title);
    const nextErrors = {
      title: cleanTitle ? '' : 'اكتب اسم المناسبة، مثل: زفاف سارة وأحمد.',
      date: draft.payload ? '' : (hasDateInput ? draft.target.error : 'اختر تاريخ المناسبة.'),
    };
    setErrors(nextErrors);
    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.date) {
      dateRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const payload = { ...draft.payload, title: cleanTitle, createdMs: Date.now() };
    const code = encodeCountdownCode(payload);
    saveCountdown({
      code,
      title: cleanTitle,
      targetMs: payload.targetMs,
      theme: payload.theme,
      template: payload.template,
      yearly: payload.yearly,
    });
    trackEvent('countdown_create', {
      template: template || 'custom',
      calendar,
      theme,
      yearly: yearly ? 1 : 0,
      has_message: payload.message ? 1 : 0,
      has_time: effectiveTime !== '00:00' ? 1 : 0,
      units: display.unitsMask,
      hidden: display.hiddenMask,
      digit_style: display.digitStyle,
      align: display.align,
    });
    router.push(`/countdown/c/${code}`);
  }

  const activeTemplate = getCountdownTemplate(template);
  const PreviewIcon = getTemplateIcon(template);
  // Most common five first; the rest behind "المزيد". A prefilled template
  // outside the five is always shown.
  const visibleTemplates = showAllTemplates
    ? COUNTDOWN_TEMPLATES
    : COUNTDOWN_TEMPLATES.filter((tpl) => PRIMARY_TEMPLATE_KEYS.includes(tpl.key) || tpl.key === template);
  const previewTitle = sanitizeCountdownTitle(title);

  const visibleUnits = getVisibleUnits(display);
  const isDefaultDesign = display.unitsMask === DEFAULT_DISPLAY.unitsMask
    && display.hiddenMask === 0
    && display.digitStyle === 'boxes'
    && display.align === 'start';

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <div className={styles.fields}>
        {/* ── 1. Type (optional) ── */}
        <div className={styles.block}>
          <div className={styles.blockHead}>
            <span className={styles.label} id={ids.tpl}>
              <span className={styles.step} aria-hidden="true">1</span>
              نوع المناسبة
            </span>
            {saved.length > 0 ? (
              <a href="#my-countdowns" className={styles.savedLink}>
                <ListChecks size={14} aria-hidden="true" />
                عداداتي ({saved.length})
              </a>
            ) : (
              <span className={styles.optional}>اختياري</span>
            )}
          </div>
          <div className={styles.templates} role="radiogroup" aria-labelledby={ids.tpl}>
            {visibleTemplates.map((tpl) => {
              const Icon = getTemplateIcon(tpl.key);
              const active = template === tpl.key;
              return (
                <button
                  key={tpl.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={styles.templateChip}
                  data-active={active ? 'true' : undefined}
                  onClick={() => pickTemplate(tpl.key)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{tpl.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={template === ''}
              className={styles.templateChip}
              data-active={template === '' ? 'true' : undefined}
              onClick={() => setTemplate('')}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span>أخرى</span>
            </button>
            {!showAllTemplates ? (
              <button
                type="button"
                className={styles.templateChip}
                data-variant="more"
                aria-expanded="false"
                onClick={() => setShowAllTemplates(true)}
              >
                <ChevronDown size={16} aria-hidden="true" />
                <span>المزيد ({COUNTDOWN_TEMPLATES.length - visibleTemplates.length})</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* ── 2. Name (required) ── */}
        <div className={styles.block}>
          <label htmlFor={ids.title} className={styles.label}>
            <span className={styles.step} aria-hidden="true">2</span>
            اسم المناسبة
          </label>
          <div className={styles.inputWrap}>
            <input
              ref={titleRef}
              id={ids.title}
              type="text"
              className={styles.input}
              value={title}
              maxLength={80}
              enterKeyHint="next"
              autoComplete="off"
              required
              aria-invalid={errors.title ? 'true' : undefined}
              aria-describedby={errors.title ? ids.titleError : undefined}
              placeholder="مثال: زفاف سارة وأحمد"
              onChange={(event) => {
                setTitle(event.target.value);
                clearError('title');
              }}
            />
            {title.length > 60 ? <span className={styles.counter} aria-hidden="true">{title.length}/80</span> : null}
          </div>
          {errors.title ? (
            <p id={ids.titleError} className={styles.fieldError} role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              {errors.title}
            </p>
          ) : null}
        </div>

        {/* ── 3. Date (required) ── */}
        <div className={styles.block}>
          <span className={styles.label} id={ids.dateLabel}>
            <span className={styles.step} aria-hidden="true">3</span>
            تاريخ المناسبة
          </span>

          <div className={styles.toggle} role="radiogroup" aria-label="نوع التقويم">
            <span className={styles.toggleIndicator} data-active={calendar} aria-hidden="true" />
            <button
              type="button"
              role="radio"
              aria-checked={calendar === 'gregorian'}
              className={`${styles.toggleBtn} ${calendar === 'gregorian' ? styles.toggleBtnActive : ''}`}
              onClick={() => switchCalendar('gregorian')}
            >
              <CalendarDays size={16} aria-hidden="true" />
              ميلادي
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={calendar === 'hijri'}
              className={`${styles.toggleBtn} ${calendar === 'hijri' ? styles.toggleBtnActive : ''}`}
              onClick={() => switchCalendar('hijri')}
            >
              <MoonStar size={16} aria-hidden="true" />
              هجري
            </button>
          </div>

          {calendar === 'gregorian' ? (
            <input
              ref={dateRef}
              id={ids.date}
              type="date"
              className={`${styles.input} ${styles.dateInput}`}
              value={gregorianIso}
              min="1925-01-01"
              max="2075-12-31"
              required
              aria-labelledby={ids.dateLabel}
              aria-invalid={dateError ? 'true' : undefined}
              aria-describedby={ids.dateHelp}
              onChange={(event) => {
                setGregorianIso(event.target.value);
                clearError('date');
              }}
            />
          ) : (
            <div className={styles.hijriRow} role="group" aria-labelledby={ids.dateLabel}>
              <div className={styles.hijriField}>
                <label className={styles.subLabel} htmlFor={`${ids.date}-day`}>اليوم</label>
                <input
                  ref={dateRef}
                  id={`${ids.date}-day`}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="30"
                  className={styles.input}
                  value={hijriValue.day}
                  placeholder="1–30"
                  aria-invalid={dateError ? 'true' : undefined}
                  aria-describedby={ids.dateHelp}
                  onChange={(event) => {
                    setHijriValue((v) => ({ ...v, day: event.target.value }));
                    clearError('date');
                  }}
                />
              </div>
              <div className={`${styles.hijriField} ${styles.hijriFieldMonth}`}>
                <label className={styles.subLabel} htmlFor={`${ids.date}-month`}>الشهر</label>
                <PremiumSelect
                  id={`${ids.date}-month`}
                  value={hijriValue.month}
                  onChange={(month) => {
                    setHijriValue((v) => ({ ...v, month }));
                    clearError('date');
                  }}
                  placeholder="اختر الشهر"
                  options={HIJRI_MONTH_OPTIONS}
                />
              </div>
              <div className={styles.hijriField}>
                <label className={styles.subLabel} htmlFor={`${ids.date}-year`}>السنة</label>
                <input
                  id={`${ids.date}-year`}
                  type="number"
                  inputMode="numeric"
                  min="1343"
                  max="1500"
                  className={styles.input}
                  value={hijriValue.year}
                  onChange={(event) => {
                    setHijriValue((v) => ({ ...v, year: event.target.value }));
                    clearError('date');
                  }}
                />
              </div>
            </div>
          )}

          <div id={ids.dateHelp} className={styles.dateHelp} aria-live="polite">
            {dateError ? (
              <p className={styles.fieldError} role="alert">
                <AlertCircle size={15} aria-hidden="true" />
                {dateError}
              </p>
            ) : null}
            {dateConfirm ? (
              <p className={styles.dateConfirm}>
                {calendar === 'gregorian' ? <MoonStar size={15} aria-hidden="true" /> : <CalendarDays size={15} aria-hidden="true" />}
                {dateConfirm}
              </p>
            ) : null}
            {isPastOneOff ? (
              <p className={styles.dateNote}>
                <Info size={15} aria-hidden="true" />
                هذا التاريخ مضى، فسيعدّ العداد الوقت المنقضي منذ حدوثه. إن كانت مناسبة سنوية فعّل «يتكرر كل سنة».
              </p>
            ) : null}
          </div>

          {showTime ? (
            <div className={styles.timeRow}>
              <label htmlFor={ids.time} className={styles.timeLabel}>
                <Clock size={15} aria-hidden="true" />
                الوقت
              </label>
              <input
                id={ids.time}
                type="time"
                className={styles.input}
                value={time}
                onChange={(event) => setTime(event.target.value || '00:00')}
              />
              <button
                type="button"
                className={styles.iconButton}
                aria-label="إزالة الوقت"
                onClick={() => { setShowTime(false); setTime('00:00'); }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => {
                setShowTime(true);
                if (time === '00:00') setTime('19:00');
              }}
            >
              <Clock size={15} aria-hidden="true" />
              أضف وقتاً محدداً
              <span className={styles.linkHint}>لرحلة أو امتحان</span>
            </button>
          )}
        </div>

        {/* ── 4. Yearly ── */}
        <label className={styles.switchRow}>
          <span className={styles.switchIcon} aria-hidden="true"><Repeat size={16} /></span>
          <span className={styles.switchText}>
            <strong>يتكرر كل سنة</strong>
            <small>
              {calendar === 'hijri'
                ? 'ينتقل كل سنة إلى نفس اليوم الهجري.'
                : 'لعيد ميلاد أو ذكرى سنوية: ينتقل تلقائياً للسنة القادمة.'}
            </small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className={styles.switchInput}
            checked={yearly}
            onChange={(event) => setYearly(event.target.checked)}
          />
          <span className={styles.switchTrack} aria-hidden="true"><span className={styles.switchThumb} /></span>
        </label>

        {/* ── 5. Design (optional) ── */}
        <div className={styles.options} data-open={showOptions ? 'true' : undefined}>
          <button
            type="button"
            className={styles.optionsToggle}
            aria-expanded={showOptions}
            aria-controls={ids.options}
            onClick={() => setShowOptions((v) => !v)}
          >
            <span className={styles.switchIcon} aria-hidden="true"><Palette size={16} /></span>
            <span className={styles.optionsText}>
              <strong>صمّم عدادك</strong>
              <small>اختياري · اللون، شكل الأرقام، وما يظهر فيه</small>
            </span>
            <span
              className={styles.optionsSwatch}
              style={{ '--sw-bg': COUNTDOWN_THEMES[theme]?.bg, '--sw-accent': COUNTDOWN_THEMES[theme]?.accent }}
              aria-hidden="true"
            />
            <ChevronDown size={18} aria-hidden="true" className={styles.chevron} />
          </button>

          <div id={ids.options} className={styles.optionsBody} hidden={!showOptions}>
            <div className={styles.block}>
              <span className={styles.subLabel} id={ids.color}>
                اللون: <b>{COUNTDOWN_THEMES[theme]?.label}</b>
              </span>
              <div className={styles.swatches} role="radiogroup" aria-labelledby={ids.color}>
                {COUNTDOWN_THEME_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={theme === key}
                    aria-label={COUNTDOWN_THEMES[key].label}
                    title={COUNTDOWN_THEMES[key].label}
                    className={styles.swatch}
                    style={{ '--sw-bg': COUNTDOWN_THEMES[key].bg, '--sw-accent': COUNTDOWN_THEMES[key].accent }}
                    data-active={theme === key ? 'true' : undefined}
                    onClick={() => setTheme(key)}
                  />
                ))}
              </div>
            </div>

            <div className={styles.designRow}>
              <div className={styles.block}>
                <span className={styles.subLabel} id={ids.digits}>شكل الأرقام</span>
                <div className={styles.segmented} role="radiogroup" aria-labelledby={ids.digits}>
                  {DIGIT_STYLES.map((style) => (
                    <button
                      key={style.key}
                      type="button"
                      role="radio"
                      aria-checked={display.digitStyle === style.key}
                      className={`${styles.segment} ${styles.segmentStacked}`}
                      onClick={() => setDisplay((d) => ({ ...d, digitStyle: style.key }))}
                    >
                      <span className={styles.digitSample} data-style={style.key} aria-hidden="true">
                        <i>1</i><i>2</i>
                      </span>
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.block}>
                <span className={styles.subLabel} id={ids.align}>المحاذاة</span>
                <div className={styles.segmented} role="radiogroup" aria-labelledby={ids.align}>
                  {COUNTDOWN_ALIGNS.map((align) => (
                    <button
                      key={align.key}
                      type="button"
                      role="radio"
                      aria-checked={display.align === align.key}
                      className={styles.segment}
                      onClick={() => setDisplay((d) => ({ ...d, align: align.key }))}
                    >
                      {align.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <fieldset className={styles.fieldset}>
              <legend className={styles.subLabel} id={ids.units}>الوحدات الظاهرة</legend>
              <div className={styles.checks}>
                {COUNTDOWN_UNITS.map((unit) => {
                  const checked = Boolean(display.unitsMask & unit.bit);
                  const isLast = checked && visibleUnits.length === 1;
                  return (
                    <label key={unit.key} className={styles.check} data-checked={checked ? 'true' : undefined}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isLast}
                        onChange={() => toggleUnit(unit.bit)}
                      />
                      <span className={styles.checkBox} aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
                      {unit.label}
                    </label>
                  );
                })}
              </div>
              <p className={styles.fieldHint}>
                {display.unitsMask & 1
                  ? 'أخفِ الثواني لعداد أهدأ، أو اترك الأيام وحدها لمناسبة بعيدة.'
                  : 'بدون الأيام يُحسب الوقت كله بالساعات.'}
              </p>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend className={styles.subLabel}>ما يظهر في العداد</legend>
              <div className={styles.checks}>
                {COUNTDOWN_PARTS.map((part) => {
                  const checked = !(display.hiddenMask & part.bit);
                  return (
                    <label key={part.key} className={styles.check} data-checked={checked ? 'true' : undefined}>
                      <input type="checkbox" checked={checked} onChange={() => togglePart(part.bit)} />
                      <span className={styles.checkBox} aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
                      {part.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className={styles.block}>
              <label htmlFor={ids.message} className={styles.subLabel}>رسالة تظهر عند حلول الموعد</label>
              <textarea
                id={ids.message}
                className={styles.textarea}
                rows={2}
                maxLength={MAX_MESSAGE_LENGTH}
                value={message}
                placeholder={activeTemplate?.message || 'مثال: مبروك! وصلنا أخيراً.'}
                onChange={(event) => setMessage(event.target.value)}
              />
            </div>

            {!isDefaultDesign ? (
              <button type="button" className={styles.linkButton} onClick={resetDesign}>
                <RotateCcw size={15} aria-hidden="true" />
                إعادة التصميم الافتراضي
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Live preview (the real card) + the one primary action ── */}
      <div className={styles.side}>
        <p className={styles.previewCaption} aria-hidden="true">معاينة مباشرة</p>
        {live && draft.payload ? (
          <PersonalCountdown
            payload={{ ...draft.payload, title: previewTitle || 'اسم مناسبتك', createdMs: 0 }}
            initialNowMs={nowMs}
            headingLevel="p"
            trackView={false}
            preview
          />
        ) : (
          <div
            className={styles.preview}
            style={getCountdownThemeStyle(theme)}
            data-empty="true"
            data-style={display.digitStyle}
            data-align={display.align}
          >
            <div className={styles.previewHead}>
              <span className={styles.previewIcon} aria-hidden="true"><PreviewIcon size={15} /></span>
            </div>
            <p className={styles.previewTitle} data-placeholder={previewTitle ? undefined : 'true'}>
              {previewTitle || 'اسم مناسبتك'}
            </p>
            <div
              className={styles.previewDigits}
              style={{ '--cd-units': visibleUnits.length }}
              dir="ltr"
              aria-hidden="true"
            >
              {visibleUnits.map(({ key, unitLabel }) => (
                <span key={key} className={styles.previewUnit}>
                  <b>--</b>
                  <small>{unitLabel}</small>
                </span>
              ))}
            </div>
            <p className={styles.previewStatus}>اختر التاريخ لتظهر المعاينة</p>
          </div>
        )}

        <button type="submit" className={styles.submit} disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 size={18} className={styles.spinner} aria-hidden="true" />
              جارٍ تجهيز العداد…
            </>
          ) : (
            <>
              أنشئ العداد الآن
              <ArrowLeft size={18} aria-hidden="true" className={styles.submitArrow} />
            </>
          )}
        </button>
        <p className={styles.privacy}>ستحصل على رابط تشاركه · مجاني وبلا تسجيل</p>
      </div>
    </form>
  );
}
