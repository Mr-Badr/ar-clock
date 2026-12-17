/**
 * lib/holidays/hijri-month-now.js
 *
 * "We are inside this month right now" state for month-start Hijri events
 * (رجب، شعبان، رمضان، محرم، ذو الحجة).
 *
 * Why: once 1 Rajab passes, the Rajab page counts down to NEXT year's Rajab,
 * while people searching that week ("رجب 2026 يوافق كام") want the month they
 * are living in. Same for Ramadan during Ramadan — the busiest month of the
 * site. This returns today's position inside the month plus the next notable
 * day, computed with Umm al-Qura from the cached `nowIso` (never `new Date()`).
 */

import { convertDate } from '@/lib/date-adapter';

/** slug → Hijri month it opens. Only true month-start pages. */
export const MONTH_START_SLUGS = Object.freeze({
  'islamic-new-year': 1,
  'rajab-start': 7,
  'shaban-start': 8,
  ramadan: 9,
  'first-dhul-hijjah': 12,
});

const MONTH_NAMES = Object.freeze({
  1: 'محرم', 7: 'رجب', 8: 'شعبان', 9: 'رمضان', 12: 'ذو الحجة',
});

/**
 * Notable days inside each month, in order. `evening: true` = the night
 * begins at sunset of the previous day (shown as such).
 */
const MONTH_MILESTONES = Object.freeze({
  1: [{ day: 10, slug: 'ashura', label: 'يوم عاشوراء' }],
  7: [{ day: 27, slug: 'isra-miraj', label: 'ليلة الإسراء والمعراج', evening: true }],
  8: [{ day: 15, slug: 'nisf-shaban', label: 'ليلة النصف من شعبان', evening: true }],
  9: [
    { day: 21, slug: 'last-ten-nights-ramadan', label: 'العشر الأواخر', evening: true },
    { day: 27, slug: 'laylat-al-qadr', label: 'ليلة 27 رمضان', evening: true },
  ],
  12: [
    { day: 9, slug: 'day-of-arafa', label: 'يوم عرفة' },
    { day: 10, slug: 'eid-al-adha', label: 'عيد الأضحى' },
  ],
});

/** What comes right after the month ends. */
const AFTER_MONTH = Object.freeze({
  1: null,
  7: { slug: 'shaban-start', label: 'بداية شعبان' },
  8: { slug: 'ramadan', label: 'رمضان' },
  9: { slug: 'eid-al-fitr', label: 'عيد الفطر' },
  12: { slug: 'islamic-new-year', label: 'رأس السنة الهجرية' },
});

const DAY_MS = 86_400_000;

function hijriToIso(year, month, day) {
  return convertDate({
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    toCalendar: 'gregorian',
    method: 'umalqura',
  });
}

function isoDiffDays(fromIso, toIso) {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY_MS);
}

function describe(converted) {
  // Gregorian label without the year ("8 فبراير"): the panel always talks about the next few weeks.
  return {
    iso: converted.formatted.iso,
    weekday: converted.dayNameAr,
    dateLabel: String(converted.formatted.ar).replace(/\s*\d{4}\s*$/, ''),
  };
}

/**
 * Returns null unless `slug` is a month-start page AND today (per `nowIso`,
 * read as a calendar date) falls inside that Hijri month.
 */
export function getHijriMonthNow(slug, nowIso) {
  const month = MONTH_START_SLUGS[slug];
  if (!month || !nowIso) return null;

  try {
    const todayIso = String(nowIso).slice(0, 10);
    const today = convertDate({ date: todayIso, toCalendar: 'hijri', method: 'umalqura' });
    if (today.month !== month) return null;

    const year = today.year;
    const start = describe(hijriToIso(year, month, 1));
    const nextMonth = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
    const nextStart = describe(hijriToIso(nextMonth.y, nextMonth.m, 1));
    const monthLength = isoDiffDays(start.iso, nextStart.iso);

    const upcoming = (MONTH_MILESTONES[month] || [])
      // Keep a milestone until it has passed: an evening one until its evening day, a day one through its day.
      .filter((m) => (m.evening ? m.day - 1 : m.day) >= today.day)
      .map((m) => {
        const shown = describe(hijriToIso(year, month, m.evening ? m.day - 1 : m.day));
        return { ...m, ...shown, daysAway: isoDiffDays(todayIso, shown.iso) };
      });

    const after = AFTER_MONTH[month]
      ? { ...AFTER_MONTH[month], ...nextStart, daysAway: isoDiffDays(todayIso, nextStart.iso) }
      : null;

    return {
      month,
      monthName: MONTH_NAMES[month],
      hijriYear: year,
      dayOfMonth: today.day,
      monthLength,
      daysLeft: Math.max(0, monthLength - today.day),
      start,
      upcoming,
      after,
    };
  } catch {
    return null;
  }
}
