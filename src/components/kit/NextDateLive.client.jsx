"use client";

import { CalendarCheck } from '@phosphor-icons/react';

import {
  formatInstantInZone,
  formatIsoDateAr,
  getNextDate,
  splitCountdown,
} from './next-date';
import { useNow } from './use-now-minute';
import styles from './Islands.module.css';

function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

const UNITS = [
  ['days', 'يوم'],
  ['hours', 'ساعة'],
  ['minutes', 'دقيقة'],
  ['seconds', 'ثانية'],
];

/**
 * Client island of NextDateCard: picks the next upcoming date in the reader's browser and
 * ticks a live countdown to its start (days / hours / minutes / seconds), then shows the start
 * time in the listed zones plus the reader's own. Min-height is reserved in CSS (no CLS); the
 * server-rendered list in NextDateCard carries all dates for crawlers and no-JS readers.
 */
export default function NextDateLive({ dates, localZones = [], title = 'الموعد القادم' }) {
  const nowMs = useNow(1000);

  const head = (
    <p className={styles.liveLabel}>
      <CalendarCheck size={18} weight="duotone" aria-hidden="true" />
      {title}
    </p>
  );

  if (nowMs === null) {
    return (
      <div className={styles.live} aria-busy="true">
        {head}
        <p className={styles.livePlaceholder}>نحسب الوقت الباقي بتوقيتك…</p>
      </div>
    );
  }

  const next = getNextDate(dates, nowMs);

  if (!next) {
    return (
      <div className={styles.live}>
        {head}
        <p className={styles.liveName}>انتهت مواعيد هذه الدورة؛ ننشر المواعيد الجديدة فور إعلانها رسمياً</p>
      </div>
    );
  }

  const parts = splitCountdown(next.startMs - nowMs);
  const myZone = browserTimeZone();
  const zones = next.hasTime
    ? [
        ...localZones.filter((zone) => zone && zone.timeZone),
        ...(myZone && !localZones.some((zone) => zone?.timeZone === myZone)
          ? [{ label: 'بتوقيتك أنت', timeZone: myZone, mine: true }]
          : []),
      ]
    : [];

  return (
    <div className={styles.live} data-upcoming="true">
      {head}
      <p className={styles.liveName}>{next.entry.label}</p>
      {parts ? (
        <div className={styles.countdown} role="timer" aria-label={`باقي ${parts.days} يوم و${parts.hours} ساعة و${parts.minutes} دقيقة`}>
          {UNITS.map(([key, label]) => (
            <span key={key} className={styles.unit} aria-hidden="true">
              <span className={styles.unitNum}>{String(parts[key]).padStart(key === 'days' ? 1 : 2, '0')}</span>
              <span className={styles.unitLabel}>{label}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className={styles.liveDays}>
          <span className={styles.daysNum}>اليوم</span>
          <span className={styles.daysWord}>الموعد بدأ</span>
        </p>
      )}
      <p className={styles.liveDate}>
        <time dateTime={next.entry.iso}>{formatIsoDateAr(next.entry.iso)}</time>
      </p>
      {zones.length ? (
        <ul className={styles.zones} aria-label="موعد البدء بتوقيت مدن أخرى">
          {zones.map((zone) => (
            <li key={zone.timeZone} className={`${styles.zone} ${zone.mine ? styles.zoneMine : ''}`}>
              <span className={styles.zoneName}>{zone.label}</span>
              <span className={styles.zoneTime}>{formatInstantInZone(next.startMs, zone.timeZone)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
