'use client';

/**
 * "عداداتي" — countdowns created or saved on this device (localStorage only).
 * Renders nothing for first-time visitors (and during SSR/hydration), so it
 * never shifts the page for people who have no saved countdowns.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Repeat, Trash2 } from 'lucide-react';

import { countAr } from '@/lib/countdown/arabic';
import { trackEvent } from '@/lib/analytics/track-event.client';
import { decodeCountdownCode } from '@/lib/countdown/share-code';
import { resolveCountdownState, splitDuration } from '@/lib/countdown/occurrence';
import { getCountdownThemeStyle } from '@/lib/countdown/themes';
import { removeSavedCountdown, useSavedCountdowns } from '@/lib/countdown/storage.client';
import { getTemplateIcon } from './template-icons';
import styles from './MyCountdowns.module.css';

function statusOf(payload, nowMs) {
  const state = resolveCountdownState(payload, nowMs);
  const parts = splitDuration(state.targetMs - nowMs);
  if (state.phase === 'celebrate') return { label: 'اليوم!', sort: 0 };
  if (state.phase === 'since') return { label: `مضى ${countAr(parts.days, 'day')}`, sort: Number.MAX_SAFE_INTEGER };
  if (parts.days === 0) return { label: `باقي ${countAr(parts.hours, 'hour')}`, sort: parts.total };
  return { label: `باقي ${countAr(parts.days, 'day')}`, sort: parts.total };
}

export default function MyCountdowns() {
  const saved = useSavedCountdowns();
  const [nowMs, setNowMs] = useState(0);
  const [confirming, setConfirming] = useState('');

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!saved.length || !nowMs) return null;

  const items = saved
    .map((item) => {
      const payload = decodeCountdownCode(item.code);
      return payload ? { ...item, payload, status: statusOf(payload, nowMs) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.status.sort - b.status.sort);

  if (!items.length) return null;

  const handleRemove = (code) => {
    if (confirming !== code) {
      setConfirming(code);
      return;
    }
    removeSavedCountdown(code);
    setConfirming('');
    trackEvent('countdown_remove', { source: 'my_countdowns' });
  };

  return (
    <section id="my-countdowns" className={styles.section} aria-labelledby="my-countdowns-heading">
      <div className={styles.head}>
        <h2 id="my-countdowns-heading" className={styles.title}>عداداتي</h2>
        <p className={styles.note}>محفوظة على هذا الجهاز فقط — لا يراها أحد غيرك إلا إذا شاركت رابطها.</p>
      </div>
      <ul className={styles.list}>
        {items.map((item) => {
          const Icon = getTemplateIcon(item.payload.template);
          return (
            <li key={item.code} className={styles.item} style={getCountdownThemeStyle(item.payload.theme)}>
              <Link href={`/countdown/c/${item.code}`} className={styles.link}>
                <span className={styles.icon} aria-hidden="true"><Icon size={16} /></span>
                <span className={styles.text}>
                  <strong>{item.payload.title}</strong>
                  <span className={styles.status}>
                    {item.status.label}
                    {item.payload.yearly ? <Repeat size={12} aria-label="يتكرر كل سنة" /> : null}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                className={styles.remove}
                data-confirm={confirming === item.code ? 'true' : undefined}
                onClick={() => handleRemove(item.code)}
                onBlur={() => setConfirming((c) => (c === item.code ? '' : c))}
                aria-label={confirming === item.code ? `تأكيد حذف ${item.payload.title}` : `حذف ${item.payload.title} من عداداتي`}
              >
                <Trash2 size={15} aria-hidden="true" />
                {confirming === item.code ? <span>تأكيد</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
