/**
 * lib/holidays/hijri-start-status.js
 *
 * Status line for Hijri events: is the date still expected, is tonight the
 * moon-sighting night, or has the month already been settled? The deciding
 * evening is 29 of the month before the event's month (Umm al-Qura count).
 *
 * Pure for (hijriMonth, hijriYear, todayIso).
 */
import { convertDate } from '@/lib/date-adapter';

const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

/** Genitive after بدء / هلال: "ذي القعدة", "ذي الحجة". */
function genitiveMonth(nameAr) {
  return nameAr.replace(/^ذو /, 'ذي ');
}

function hijriToGregorian(year, month, day) {
  const r = convertDate({
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    toCalendar: 'gregorian',
    method: 'umalqura',
  });
  return { iso: r.formatted.iso, weekdayAr: r.dayNameAr, labelAr: r.formatted.ar };
}

/**
 * @param {{ hijriMonth: number, hijriYear: number, todayIso: string, targetIso: string }} args
 * @returns {null | { state: 'expected'|'tonight'|'settled', chipAr: string, textAr: string, sightingIso: string }}
 */
export function getHijriStartStatus({ hijriMonth, hijriYear, todayIso, targetIso }) {
  const month = Number(hijriMonth);
  const year = Number(hijriYear);
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)) return null;
  if (typeof todayIso !== 'string' || typeof targetIso !== 'string') return null;

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  let sighting;
  try {
    sighting = hijriToGregorian(prevYear, prevMonth, 29);
  } catch {
    return null;
  }

  const monthAr = genitiveMonth(HIJRI_MONTHS_AR[month - 1]);
  const sightingText = `مساء ${sighting.weekdayAr} ${sighting.labelAr}`;

  if (todayIso < sighting.iso) {
    return {
      state: 'expected',
      chipAr: 'متوقع',
      textAr: `بتقويم أم القرى. يُحسم بدء ${monthAr} بتحري الهلال ${sightingText}، وقد يختلف يوماً بين الدول.`,
      sightingIso: sighting.iso,
    };
  }
  if (todayIso === sighting.iso) {
    return {
      state: 'tonight',
      chipAr: 'تحري الهلال الليلة',
      textAr: `الليلة تحري هلال ${monthAr}: إن ثبتت الرؤية بدأ الشهر غداً، وإلا اكتمل ${HIJRI_MONTHS_AR[prevMonth - 1]} ثلاثين يوماً.`,
      sightingIso: sighting.iso,
    };
  }
  if (todayIso <= targetIso) {
    return {
      state: 'settled',
      chipAr: 'حُسم بالرؤية',
      textAr: `انتهت ليلة تحري هلال ${monthAr}. راجع جدول الدول أدناه لموعد كل دولة حسب إعلانها.`,
      sightingIso: sighting.iso,
    };
  }
  return null;
}
