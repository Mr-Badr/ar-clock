'use client';
/**
 * Live reading for one time zone: "الآن 3:42 م · وقت عمل" plus a 24-hour
 * day/night strip with a "now" marker (World Time Buddy pattern, compressed
 * to one line for 390 px). Refreshes every 20 s.
 *
 * The server renders the strip without a marker and "--:--": city pages are
 * cached for up to a day, so a server-rendered time would be wrong on arrival.
 * Meaning never depends on color alone: the status word says it.
 */
import { useEffect, useState } from 'react';
import { effectiveTimeZone } from '@/lib/tz-overrides';
import styles from './CityDifferenceTable.module.css';

function statusFor(hour) {
  if (hour >= 22 || hour < 6) return { label: 'وقت نوم غالباً', tone: 'night' };
  if (hour < 9) return { label: 'قبل الدوام', tone: 'edge' };
  if (hour < 17) return { label: 'وقت عمل', tone: 'day' };
  return { label: 'بعد الدوام', tone: 'edge' };
}

function readZone(tz) {
  try {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: effectiveTimeZone(tz), hour: 'numeric', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === 'hour')?.value);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return {
      time: `${h12}:${String(minute).padStart(2, '0')}`,
      period: hour >= 12 ? 'م' : 'ص',
      fraction: (hour * 60 + minute) / 1440,
      status: statusFor(hour),
    };
  } catch {
    return null;
  }
}

export default function ZoneNow({ tz }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(readZone(tz));
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, [tz]);

  const tone = now?.status?.tone;
  return (
    <div className={styles.zone}>
      <p className={styles.now}>
        <span className={styles.nowLabel}>الآن</span>
        <bdi dir="ltr" className={styles.nowTime}>{now?.time ? now.time : '--:--'}</bdi>
        <span className={styles.nowPeriod}>{now?.period ? now.period : ''}</span>
        {now?.status ? (
          <span className={`${styles.status} ${styles[`status_${tone}`] || ''}`}>{now.status.label}</span>
        ) : null}
      </p>
      {/* 00:00 at the inline start (right in RTL), 24:00 at the end. */}
      <div className={styles.strip} aria-hidden="true">
        <span className={styles.stripNight} style={{ insetInlineStart: 0, inlineSize: `${(6 / 24) * 100}%` }} />
        <span className={styles.stripNight} style={{ insetInlineStart: `${(22 / 24) * 100}%`, inlineSize: `${(2 / 24) * 100}%` }} />
        <span className={styles.stripWork} style={{ insetInlineStart: `${(9 / 24) * 100}%`, inlineSize: `${(8 / 24) * 100}%` }} />
        {now?.status ? (
          <span className={styles.stripNow} style={{ insetInlineStart: `${now.fraction * 100}%` }} />
        ) : null}
      </div>
    </div>
  );
}
