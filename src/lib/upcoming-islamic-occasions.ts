/**
 * lib/upcoming-islamic-occasions.ts
 * The next Islamic occasions after a date (Umm al-Qura), with days remaining and
 * the countdown page for each. Used on "today" date pages: someone checking
 * today's Hijri date usually wants "how long until Ramadan / Eid" next.
 * Pure function of the date: no 'use cache'.
 */
import { convertDate } from '@/lib/date-adapter';

interface OccasionDef {
  hijriMonth: number;
  hijriDay: number;
  nameAr: string;
  slug: string;
}

// Published countdown pages only (src/data/holidays/events/<slug>).
const OCCASIONS: readonly OccasionDef[] = [
  { hijriMonth: 1, hijriDay: 1, nameAr: 'رأس السنة الهجرية', slug: 'islamic-new-year' },
  { hijriMonth: 1, hijriDay: 10, nameAr: 'يوم عاشوراء', slug: 'ashura' },
  { hijriMonth: 3, hijriDay: 12, nameAr: 'المولد النبوي الشريف', slug: 'mawlid' },
  { hijriMonth: 7, hijriDay: 27, nameAr: 'الإسراء والمعراج', slug: 'isra-miraj' },
  { hijriMonth: 8, hijriDay: 15, nameAr: 'ليلة النصف من شعبان', slug: 'nisf-shaban' },
  { hijriMonth: 9, hijriDay: 1, nameAr: 'أول رمضان', slug: 'ramadan' },
  { hijriMonth: 9, hijriDay: 27, nameAr: 'ليلة القدر (27 رمضان)', slug: 'laylat-al-qadr' },
  { hijriMonth: 10, hijriDay: 1, nameAr: 'عيد الفطر', slug: 'eid-al-fitr' },
  { hijriMonth: 12, hijriDay: 9, nameAr: 'يوم عرفة', slug: 'day-of-arafa' },
  { hijriMonth: 12, hijriDay: 10, nameAr: 'عيد الأضحى', slug: 'eid-al-adha' },
];

const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

const GREGORIAN_MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export interface UpcomingOccasion {
  slug: string;
  nameAr: string;
  isoDate: string;
  gregorianAr: string;
  weekdayAr: string;
  hijriAr: string;
  daysLeft: number;
}

/** Next `limit` occasions strictly after or on `fromIsoDate` (YYYY-MM-DD). */
export function getUpcomingIslamicOccasions(fromIsoDate: string, limit = 4): UpcomingOccasion[] {
  let today;
  try {
    today = convertDate({ date: fromIsoDate, toCalendar: 'hijri', method: 'umalqura' });
  } catch {
    return [];
  }
  const fromMs = Date.parse(`${fromIsoDate}T00:00:00Z`);
  const found: UpcomingOccasion[] = [];

  for (const hijriYear of [today.year, today.year + 1]) {
    for (const def of OCCASIONS) {
      try {
        const hijriIso = `${hijriYear}-${String(def.hijriMonth).padStart(2, '0')}-${String(def.hijriDay).padStart(2, '0')}`;
        const g = convertDate({ date: hijriIso, toCalendar: 'gregorian', method: 'umalqura' });
        const iso = g.formatted.iso;
        const daysLeft = Math.round((Date.parse(`${iso}T00:00:00Z`) - fromMs) / 86_400_000);
        if (daysLeft < 0) continue;
        if (found.some((item) => item.slug === def.slug)) continue;
        found.push({
          slug: def.slug,
          nameAr: def.nameAr,
          isoDate: iso,
          gregorianAr: `${g.day} ${GREGORIAN_MONTHS_AR[g.month - 1]} ${g.year}`,
          weekdayAr: g.dayNameAr,
          hijriAr: `${def.hijriDay} ${HIJRI_MONTHS_AR[def.hijriMonth - 1]} ${hijriYear} هـ`,
          daysLeft,
        });
      } catch {
        /* skip an occasion rather than fail the page */
      }
    }
  }

  return found.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, limit);
}

/** "بعد 51 يوماً" with number–noun agreement; "اليوم" / "غداً" for 0 / 1. */
export function daysLeftLabelAr(days: number): string {
  if (days === 0) return 'اليوم';
  if (days === 1) return 'غداً';
  if (days === 2) return 'بعد يومين';
  if (days <= 10) return `بعد ${days} أيام`;
  return `بعد ${days} يوماً`;
}
