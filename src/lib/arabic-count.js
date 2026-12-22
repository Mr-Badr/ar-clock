/**
 * Arabic number–noun agreement for counts shown with Western digits.
 * 1 → singular, 2 → dual (written without the digit), 3–10 → plural, 11+ (and 0) → singular tamyiz (accusative):
 * يوماً / شهراً carry the tanween alif (round hundreds take the plain singular: 100 يوم); ساعة / دقيقة / سنة / ثانية are written as the singular.
 */
export const ARABIC_UNITS = {
  second: ['ثانية', 'ثانيتان', 'ثوانٍ'],
  hour: ['ساعة', 'ساعتان', 'ساعات'],
  minute: ['دقيقة', 'دقيقتان', 'دقائق'],
  day: ['يوم', 'يومان', 'أيام', 'يوماً'],
  month: ['شهر', 'شهران', 'أشهر', 'شهراً'],
  year: ['سنة', 'سنتان', 'سنوات'],
  holiday: ['عطلة', 'عطلتان', 'عطل'],
};

export function arabicUnitLabel(value, [singular, dual, plural, tamyiz = singular]) {
  const n = Math.abs(Math.trunc(Number(value) || 0));
  if (n === 2) return dual;
  const lastTwo = n % 100;
  if (lastTwo >= 3 && lastTwo <= 10) return plural;
  if (n <= 1 || (n >= 100 && lastTwo === 0)) return singular;
  return tamyiz;
}

export function formatArabicCount(value, unit, format = (n) => String(n)) {
  const forms = Array.isArray(unit) ? unit : ARABIC_UNITS[unit];
  const n = Math.abs(Math.trunc(Number(value) || 0));
  // The dual noun already carries the number: "ساعتان", never "2 ساعتان".
  if (n === 2) return forms[1];
  return `${format(n)} ${arabicUnitLabel(n, forms)}`;
}

/**
 * Same as formatArabicCount, for a count after a preposition or adverb that
 * takes the genitive (بعد، قبل، خلال، بـ، في، منذ): only the dual changes,
 * "بعد يومين" not "بعد يومان", "خلال ساعتين". 11+ tamyiz stays "بعد 15 يوماً".
 */
export function formatArabicCountGenitive(value, unit, format = (n) => String(n)) {
  const forms = Array.isArray(unit) ? unit : ARABIC_UNITS[unit];
  const n = Math.abs(Math.trunc(Number(value) || 0));
  if (n === 2) return forms[1].replace(/ان$/, 'ين');
  return formatArabicCount(value, unit, format);
}

/** "9 ساعات و58 دقيقة" from a minute total. */
export function formatArabicHoursMinutes(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return '';
  const rounded = Math.round(totalMinutes);
  const hours = Math.floor(rounded / 60);
  const minutes = rounded % 60;
  if (hours === 0) return formatArabicCount(minutes, 'minute');
  if (minutes === 0) return formatArabicCount(hours, 'hour');
  return `${formatArabicCount(hours, 'hour')} و${formatArabicCount(minutes, 'minute')}`;
}
