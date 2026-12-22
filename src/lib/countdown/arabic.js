import { ARABIC_UNITS, formatArabicCount } from '@/lib/arabic-count';

/**
 * Natural Arabic counts for countdown copy:
 *   1 → the bare noun ("باقي يوم"، "منذ ساعة") — never "1 يوم"
 *   2 → the dual ("يومان"), or the genitive dual after a preposition/adverb
 *       ("منذ ساعتين"، "نحو شهرين") when `genitive` is set
 *   3+ → formatArabicCount ("3 أيام"، "15 يوماً")
 */
export function countAr(value, unit, { genitive = false } = {}) {
  const forms = Array.isArray(unit) ? unit : ARABIC_UNITS[unit];
  const n = Math.abs(Math.trunc(Number(value) || 0));
  if (n === 1) return forms[0];
  if (n === 2) return genitive ? forms[1].replace(/ان$/, 'ين') : forms[1];
  return formatArabicCount(n, forms);
}
