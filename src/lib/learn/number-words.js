/**
 * Number → words for German and French, 0–999,999. Pure functions, no dependencies.
 *
 * German (Duden): every number below one million is written as ONE word, units before tens
 * ("einundzwanzig"), "eins" only when it stands alone at the end ("hunderteins", but
 * "einundzwanzig", "eintausend"). Leading "ein" before hundert/tausend is optional in German
 * ("hundert" = "einhundert"); pass { explicitOne: true } for the form used on cheques/forms.
 *
 * French (Académie française): traditional spelling hyphenates only between tens and units
 * below 100, "et" for 21/31/41/51/61/71 but not 81/91, "quatre-vingts"/"deux cents" take -s only
 * when final (never before "mille", which never takes -s). The 1990 rectifications join EVERY
 * element of a compound numeral with hyphens ("vingt-et-un", "mille-six-cent-trente-cinq");
 * pass { reform1990: true } for that spelling. Both are correct today.
 */

export const MAX_NUMBER = 999_999;

function assertRange(n) {
  if (!Number.isInteger(n) || n < 0 || n > MAX_NUMBER) {
    throw new RangeError(`number must be an integer between 0 and ${MAX_NUMBER}`);
  }
}

// ── German ────────────────────────────────────────────────────────────────────

const DE_UNITS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun',
  'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const DE_TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

/** 1–99, with "eins" (final) or "ein" (when followed by hundert/tausend or "und"). */
function deBelow100(n, final) {
  if (n === 1) return final ? 'eins' : 'ein';
  if (n < 20) return DE_UNITS[n];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  if (unit === 0) return DE_TENS[tens];
  const unitWord = unit === 1 ? 'ein' : DE_UNITS[unit];
  return `${unitWord}und${DE_TENS[tens]}`;
}

/** 1–999. `final` = this group ends the whole number; `leading` = nothing comes before it. */
function deBelow1000(n, { final, leading, explicitOne }) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let out = '';
  if (hundreds > 0) {
    const prefix = hundreds === 1 ? (leading && !explicitOne ? '' : 'ein') : DE_UNITS[hundreds];
    out += `${prefix}hundert`;
  }
  if (rest > 0) out += deBelow100(rest, final);
  return out;
}

/**
 * @param {number} n integer 0–999,999
 * @param {{ explicitOne?: boolean }} [options] explicitOne → "einhundert", "eintausend"
 * @returns {string}
 */
export function germanNumberToWords(n, options = {}) {
  assertRange(n);
  const explicitOne = Boolean(options.explicitOne);
  if (n === 0) return 'null';
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  let out = '';
  if (thousands > 0) {
    out += thousands === 1
      ? `${explicitOne ? 'ein' : ''}tausend`
      : `${deBelow1000(thousands, { final: false, leading: true, explicitOne })}tausend`;
  }
  if (rest > 0) out += deBelow1000(rest, { final: true, leading: thousands === 0, explicitOne });
  return out;
}

/**
 * German reads years 1100–1999 in hundreds ("neunzehnhundertneunundneunzig"); from 2000 on it
 * reads them as ordinary numbers ("zweitausendsechsundzwanzig").
 */
export function germanYearToWords(year) {
  assertRange(year);
  if (year >= 1100 && year <= 1999) {
    const century = Math.floor(year / 100);
    const rest = year % 100;
    return `${DE_UNITS[century]}hundert${rest > 0 ? deBelow100(rest, true) : ''}`;
  }
  return germanNumberToWords(year, { explicitOne: false });
}

// ── French ────────────────────────────────────────────────────────────────────

const FR_UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const FR_TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

/** Returns the list of word parts for 1–99 plus the joiner between them. */
function frBelow100(n, { beforeMille, reform }) {
  // parts are joined with '-' always below 100; "et" is its own part.
  if (n <= 16) return [FR_UNITS[n]];
  if (n < 20) return ['dix', FR_UNITS[n - 10]];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  if (tens <= 6) {
    if (unit === 0) return [FR_TENS[tens]];
    if (unit === 1) return [FR_TENS[tens], 'et', 'un'];
    return [FR_TENS[tens], FR_UNITS[unit]];
  }
  if (tens === 7) {
    // 70–79 = soixante + 10–19; 71 keeps "et": soixante et onze
    const sub = n - 60;
    if (sub === 11) return ['soixante', 'et', 'onze'];
    return ['soixante', ...frBelow100(sub, { beforeMille, reform })];
  }
  // 80–99 = quatre-vingt(s) + 0–19, never "et"
  const sub = n - 80;
  if (sub === 0) return [beforeMille ? 'quatre-vingt' : 'quatre-vingts'];
  return ['quatre-vingt', ...frBelow100(sub, { beforeMille, reform })];
}

function joinBelow100(parts, reform) {
  // Traditional: "et" is surrounded by spaces, everything else hyphenated. 1990: all hyphens.
  let out = '';
  parts.forEach((part, index) => {
    if (index === 0) { out = part; return; }
    const prev = parts[index - 1];
    const spaced = !reform && (part === 'et' || prev === 'et');
    out += (spaced ? ' ' : '-') + part;
  });
  return out;
}

/** 1–999 as one string. */
function frBelow1000(n, { beforeMille, reform }) {
  const sep = reform ? '-' : ' ';
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const pieces = [];
  if (hundreds > 0) {
    let word = 'cent';
    if (hundreds > 1) {
      // "deux cents" only when final and not followed by mille
      word = rest === 0 && !beforeMille ? 'cents' : 'cent';
      pieces.push(FR_UNITS[hundreds]);
    }
    pieces.push(word);
  }
  if (rest > 0) pieces.push(joinBelow100(frBelow100(rest, { beforeMille, reform }), reform));
  return pieces.join(sep);
}

/**
 * @param {number} n integer 0–999,999
 * @param {{ reform1990?: boolean }} [options] reform1990 → hyphens between every element
 * @returns {string}
 */
export function frenchNumberToWords(n, options = {}) {
  assertRange(n);
  const reform = Boolean(options.reform1990);
  const sep = reform ? '-' : ' ';
  if (n === 0) return 'zéro';
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  const pieces = [];
  if (thousands > 0) {
    if (thousands > 1) pieces.push(frBelow1000(thousands, { beforeMille: true, reform }));
    pieces.push('mille');
  }
  if (rest > 0) pieces.push(frBelow1000(rest, { beforeMille: false, reform }));
  return pieces.join(sep);
}
