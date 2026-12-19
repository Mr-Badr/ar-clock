/**
 * Text normalisation for place search, shared by the browser search box, the server API and the
 * build scripts (no imports, runs anywhere). One implementation, so a name indexed at build time
 * matches what a user types at runtime.
 *
 * Arabic: hamza/alef forms → ا, ة → ه, ى → ي, ؤ/ئ → و/ي, tashkeel and tatweel removed, Persian and
 * Maghrebi letters (ک ی چ ڤ گ) → the standard letters, the article "ال" dropped from each word
 * (people type "مدينة نصر" and "المدينة" alike), digits unified.
 * Latin: lower case, accents folded (Fès → fes, Düsseldorf → dusseldorf), ß → ss.
 */

const ARABIC_INDIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

export function normalizeArabic(value = '') {
  if (!value) return '';
  return String(value)
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(/ة/g, 'ه')
    .replace(/[ىی]/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/[چ]/g, 'ج')
    .replace(/[ڤڨ]/g, 'ق')
    .replace(/گ/g, 'ك')
    .replace(ARABIC_INDIC_DIGITS, (d) => String((d.charCodeAt(0) & 0xf) % 10));
}

export function normalizeLatin(value = '') {
  if (!value) return '';
  return String(value)
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’ʻʼ`´']/g, '');
}

/** Full normalised form used for matching: both scripts, punctuation → space, "ال" dropped. */
export function normalizePlaceText(value = '') {
  return normalizeLatin(normalizeArabic(value))
    .replace(/[.,/#!$%^&*;:{}=\-_~()[\]"?؛،؟«»|\\+<>]/g, ' ')
    .replace(/(^|\s)ال(?=\S{2,})/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Same text with spaces removed ("ابو ظبي" = "ابوظبي", "new york" = "newyork"). */
export function compactPlaceText(value = '') {
  return normalizePlaceText(value).replace(/\s+/g, '');
}
