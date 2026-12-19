'use client';
import { CalendarDays } from 'lucide-react';

import styles from './DatePill.module.css';

/**
 * `reserve` keeps the pill in the layout before the client knows the date
 * (no layout shift when it fills in). The data-tn slots let TimeNowHero's
 * pre-hydration script write the dates before first paint.
 */
export default function DatePill({ dateAr, dateHijri, className, reserve = false }) {
  if (!dateAr && !dateHijri && !reserve) return null;

  const hasBoth = (dateAr && dateHijri) || (reserve && !dateAr && !dateHijri);
  const wrapperClassName = [styles.wrap, className].filter(Boolean).join(' ');
  const greg = <span data-tn="greg" suppressHydrationWarning>{dateAr || '\u00a0'}</span>;
  const hijri = <span data-tn="hijri" suppressHydrationWarning>{dateHijri || '\u00a0'}</span>;

  return (
    <div className={wrapperClassName}>
      <span className={styles.desktop}>
        <CalendarDays className={styles.icon} size={16} aria-hidden="true" />
        {(dateAr || reserve) && greg}
        {hasBoth ? <span className={styles.separator}>/</span> : null}
        {(dateHijri || reserve) && hijri}
      </span>

      <span className={styles.mobile}>
        {(dateAr || reserve) && greg}
        {hasBoth && (
          <span className={styles.mobileSeparator}>/</span>
        )}
        {(dateHijri || reserve) && hijri}
      </span>
    </div>
  );
}
