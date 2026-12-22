'use client';

import { useNow } from '@/components/kit/use-now-minute';
import { daysLeftText, getScholarshipStatus, SCHOLARSHIP_STATES } from '@/lib/abroad/scholarships';

import styles from './scholarships.module.css';

const LOCAL_TIME = new Intl.DateTimeFormat('ar', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  numberingSystem: 'latn',
});

/**
 * Live status chip for one programme. The server (and the first client render) shows a
 * same-size neutral placeholder; the real state appears after hydration from the browser clock.
 * detail=true adds one line: days left + the deadline in the reader's own time zone.
 */
export default function ScholarshipStatus({ program, detail = false }) {
  const now = useNow(60000);
  const status = now === null ? null : getScholarshipStatus(program, now);
  const meta = status ? SCHOLARSHIP_STATES[status.state] : null;

  let line = '';
  if (detail && status?.state === 'open') {
    line = `${daysLeftText(status.daysLeft)} · يغلق ${LOCAL_TIME.format(status.closesMs)} بتوقيتك`;
  } else if (detail && status?.state === 'soon') {
    line = `يفتح ${LOCAL_TIME.format(status.opensMs)} بتوقيتك`;
  } else if (detail && status?.state === 'expected') {
    line = 'الموعد لم يُعلن رسمياً بعد';
  } else if (detail && status?.state === 'closed') {
    line = 'انتهت الدورة الحالية';
  }

  return (
    <span className={styles.statusWrap}>
      <span className={styles.status} data-tone={meta?.tone || 'pending'} role="status">
        {meta ? meta.label : <span className={styles.statusPlaceholder} aria-hidden="true">مفتوحة الآن</span>}
      </span>
      {detail ? <span className={styles.statusLine}>{line || '\u00a0'}</span> : null}
    </span>
  );
}
