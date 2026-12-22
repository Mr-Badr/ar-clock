/**
 * Creator-controlled display options for a personal countdown — what shows
 * on the card and how the numbers look. Stored in the share code (see
 * share-code.js keys u / x / v / a) so every viewer sees the creator's design.
 * Defaults are omitted from the code, so old links keep their look.
 */

export const COUNTDOWN_UNITS = [
  { key: 'days', label: 'أيام', unitLabel: 'يوم', bit: 1, ms: 86_400_000 },
  { key: 'hours', label: 'ساعات', unitLabel: 'ساعة', bit: 2, ms: 3_600_000 },
  { key: 'minutes', label: 'دقائق', unitLabel: 'دقيقة', bit: 4, ms: 60_000 },
  { key: 'seconds', label: 'ثوانٍ', unitLabel: 'ثانية', bit: 8, ms: 1_000 },
];
export const ALL_UNITS_MASK = 15;

/** Parts of the card the creator can switch off (bit set = hidden). */
export const COUNTDOWN_PARTS = [
  { key: 'gregorian', label: 'التاريخ الميلادي', bit: 1 },
  { key: 'hijri', label: 'التاريخ الهجري', bit: 2 },
  { key: 'progress', label: 'شريط التقدم', bit: 4 },
  { key: 'facts', label: 'بالأسابيع والساعات', bit: 8 },
  { key: 'confetti', label: 'احتفال يوم الموعد', bit: 16 },
];
const ALL_PARTS_MASK = 31;

export const DIGIT_STYLES = [
  { key: 'boxes', code: '', label: 'مربعات' },
  { key: 'plain', code: 'p', label: 'أرقام فقط' },
  { key: 'accent', code: 'a', label: 'ملوّنة' },
];

export const COUNTDOWN_ALIGNS = [
  { key: 'start', label: 'يمين' },
  { key: 'center', label: 'وسط' },
];

export const DEFAULT_DISPLAY = Object.freeze({
  unitsMask: ALL_UNITS_MASK,
  hiddenMask: 0,
  digitStyle: 'boxes',
  align: 'start',
});

function toMask(value, max, fallback) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > max) return fallback;
  return n;
}

/** Compact code fields (u, x, v, a) → display object. Never throws. */
export function decodeCountdownDisplay(raw = {}) {
  const unitsMask = toMask(raw.u, ALL_UNITS_MASK, ALL_UNITS_MASK) || ALL_UNITS_MASK; // never zero units
  const style = DIGIT_STYLES.find((s) => s.code && s.code === raw.v);
  return {
    unitsMask,
    hiddenMask: toMask(raw.x, ALL_PARTS_MASK, 0),
    digitStyle: style ? style.key : 'boxes',
    align: raw.a === 'c' ? 'center' : 'start',
  };
}

/** Display object → compact code fields, defaults left out. */
export function encodeCountdownDisplay(display) {
  const d = normalizeCountdownDisplay(display);
  const out = {};
  if (d.unitsMask !== ALL_UNITS_MASK) out.u = d.unitsMask;
  if (d.hiddenMask) out.x = d.hiddenMask;
  const style = DIGIT_STYLES.find((s) => s.key === d.digitStyle);
  if (style?.code) out.v = style.code;
  if (d.align === 'center') out.a = 'c';
  return out;
}

export function normalizeCountdownDisplay(display) {
  if (!display || typeof display !== 'object') return { ...DEFAULT_DISPLAY };
  return {
    unitsMask: toMask(display.unitsMask, ALL_UNITS_MASK, ALL_UNITS_MASK) || ALL_UNITS_MASK,
    hiddenMask: toMask(display.hiddenMask, ALL_PARTS_MASK, 0),
    digitStyle: DIGIT_STYLES.some((s) => s.key === display.digitStyle) ? display.digitStyle : 'boxes',
    align: display.align === 'center' ? 'center' : 'start',
  };
}

export function isPartShown(display, key) {
  const part = COUNTDOWN_PARTS.find((p) => p.key === key);
  return !part || !(normalizeCountdownDisplay(display).hiddenMask & part.bit);
}

export function getVisibleUnits(display) {
  const { unitsMask } = normalizeCountdownDisplay(display);
  return COUNTDOWN_UNITS.filter((u) => unitsMask & u.bit);
}

/**
 * Splits a duration into the VISIBLE units only: a hidden larger unit rolls
 * into the next visible one (no days → 1,180 hours), hidden smaller units are
 * dropped (no seconds → whole minutes).
 */
export function splitDurationForUnits(ms, display) {
  let rest = Math.max(0, Math.abs(ms));
  const out = {};
  for (const unit of getVisibleUnits(display)) {
    out[unit.key] = Math.floor(rest / unit.ms);
    rest -= out[unit.key] * unit.ms;
  }
  return out;
}
