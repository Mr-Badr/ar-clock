/**
 * lib/holidays/season-timeline.js
 *
 * Ramadan-season key dates (Sha'ban → Eid al-Fitr), computed from the Hijri
 * year with the Umm al-Qura calendar. Pure and deterministic: the same Hijri
 * year always yields the same rows, so it is safe inside cached server renders
 * and never needs `new Date()`.
 *
 * "Night" milestones (ليلة النصف، العشر الأواخر، ليلة 27، ليالي التحري) start at
 * sunset of the previous Hijri day, so they are computed from that day and
 * labelled as an evening.
 */

import { convertDate } from '@/lib/date-adapter';

/** Event slugs whose pages show the Ramadan-season timeline. */
export const RAMADAN_SEASON_SLUGS = Object.freeze([
  'shaban-start',
  'nisf-shaban',
  'ramadan',
  'last-ten-nights-ramadan',
  'laylat-al-qadr',
  'eid-al-fitr',
]);

/**
 * `month`/`day` = the Hijri day whose Gregorian date is shown.
 * For evenings, that is the day BEFORE the named night.
 */
const RAMADAN_SEASON_MILESTONES = Object.freeze([
  {
    key: 'shaban-start',
    month: 8, day: 1, evening: false,
    title: 'بداية شعبان',
    note: 'آخر شهر قبل رمضان، ووقت مناسب لقضاء ما فاتك من صيام.',
    slug: 'shaban-start',
  },
  {
    key: 'nisf-shaban',
    month: 8, day: 14, evening: true,
    title: 'ليلة النصف من شعبان',
    note: 'منتصف شعبان، ويبقى بعدها على رمضان نحو أسبوعين.',
    slug: 'nisf-shaban',
  },
  {
    key: 'ramadan-sighting',
    month: 8, day: 29, evening: true,
    title: 'ليلة تحري هلال رمضان',
    note: 'إن ثبتت الرؤية فرمضان في الغد، وإلا يكتمل شعبان ثلاثين يوماً.',
    slug: null,
  },
  {
    key: 'ramadan',
    month: 9, day: 1, evening: false,
    title: 'أول أيام رمضان',
    note: 'أول يوم صيام يبدأ من الفجر، وأول تراويح في الليلة السابقة.',
    slug: 'ramadan',
    extraLink: { href: '/imsakiya', label: 'إمساكية مدينتك' },
  },
  {
    key: 'last-ten-nights',
    month: 9, day: 20, evening: true,
    title: 'بداية العشر الأواخر',
    note: 'أولها ليلة 21 رمضان، وفيها تُتحرّى ليلة القدر.',
    slug: 'last-ten-nights-ramadan',
  },
  {
    key: 'night-27',
    month: 9, day: 26, evening: true,
    title: 'ليلة 27 رمضان',
    note: 'يرجو كثير من العلماء أن تكون ليلة القدر، والتحري يشمل كل ليالي الوتر من العشر الأواخر.',
    slug: 'laylat-al-qadr',
  },
  {
    key: 'shawwal-sighting',
    month: 9, day: 29, evening: true,
    title: 'ليلة تحري هلال شوال',
    note: 'إن ثبتت الرؤية فالعيد في الغد، وإلا يكتمل رمضان ثلاثين يوماً.',
    slug: null,
  },
  {
    key: 'eid-al-fitr',
    month: 10, day: 1, evening: false,
    title: 'عيد الفطر',
    note: 'أخرج زكاة الفطر قبل صلاة العيد.',
    slug: 'eid-al-fitr',
  },
]);

function toGregorian(hijriYear, month, day) {
  const converted = convertDate({
    date: `${hijriYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    toCalendar: 'gregorian',
    method: 'umalqura',
  });
  return {
    iso: converted.formatted.iso,
    weekday: converted.dayNameAr,
    label: converted.formatted.ar,
  };
}

/**
 * Returns timeline rows for the Ramadan season of `hijriYear`, or [] when the
 * year is invalid or the conversion fails (the section then simply doesn't
 * render — never a broken block).
 */
export function buildRamadanSeasonTimeline(hijriYear) {
  const year = Number(hijriYear);
  if (!Number.isInteger(year) || year < 1400 || year > 1600) return [];

  try {
    return RAMADAN_SEASON_MILESTONES.map((milestone) => {
      const greg = toGregorian(year, milestone.month, milestone.day);
      return {
        key: milestone.key,
        title: milestone.title,
        note: milestone.note,
        slug: milestone.slug,
        extraLink: milestone.extraLink || null,
        evening: milestone.evening,
        iso: greg.iso,
        weekday: greg.weekday,
        dateLabel: greg.label,
        hijriLabel: `${milestone.day} ${HIJRI_MONTH_NAMES[milestone.month]}`,
      };
    });
  } catch {
    return [];
  }
}

const HIJRI_MONTH_NAMES = Object.freeze({
  8: 'شعبان',
  9: 'رمضان',
  10: 'شوال',
});
