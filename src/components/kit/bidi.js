// Bidi helpers for Arabic copy that mixes in Latin script ("21 = einundzwanzig",
// "(Nulla Osta)", "zehn + الرقم", a German word list). Inside an RTL paragraph the Unicode bidi
// algorithm reorders the neutrals between Latin words (=, +, commas, parentheses, a final
// period) against the Arabic around them, so readers saw ".zehn, elf, zwölf" or "Osta) … (Nulla".
// splitBidiRuns() finds each run of Latin script, with the digits and connectors BETWEEN its
// words, so the renderer can isolate it in <bdi>. Arabic punctuation and the sentence's final
// period stay outside. Pure string logic (safe in tests); <BidiText> renders it.

const L = 'A-Za-z\\u00C0-\\u024F\\u1E00-\\u1EFF';
// A Latin word (with inner apostrophes: l'Italia) or a number (12, 2.5, 1.000).
const ATOM = `(?:[${L}]+(?:['’][${L}]+)*|[0-9]+(?:[.,][0-9]+)*)`;
// What may sit between two atoms of one run: spaces, commas, hyphens/dashes, + = / | & · and
// parentheses. Never ':' '.' '؛' '،' (they belong to the Arabic sentence).
const SEP = '[ \\u00A0\\u202F,+=/|&·()\\-–—]*';
const RUN = new RegExp(`${ATOM}(?:${SEP}${ATOM})*`, 'g');
const HAS_LATIN = new RegExp(`[${L}]`);
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function count(text, char) {
  let n = 0;
  for (const c of text) if (c === char) n += 1;
  return n;
}

/**
 * splitBidiRuns('من 0 إلى 12: null, eins, zwei.') →
 *   [{ text: 'من 0 إلى 12: ', latin: false }, { text: 'null, eins, zwei', latin: true }, { text: '.', latin: false }]
 * Runs without a Latin letter (plain numbers, times) are left in the Arabic text.
 */
export function splitBidiRuns(text) {
  if (typeof text !== 'string' || !text) return [];
  // No Arabic at all (a German example sentence, "mer."): isolate the whole string, its own
  // final period included, so it reads as one LTR line inside the RTL block.
  if (!ARABIC.test(text)) return HAS_LATIN.test(text) ? [{ text, latin: true }] : [{ text, latin: false }];
  const parts = [];
  let cursor = 0;
  for (const match of text.matchAll(RUN)) {
    let start = match.index;
    let end = start + match[0].length;
    if (!HAS_LATIN.test(match[0])) continue;
    // Pull in the parentheses that belong to the run: "(Nulla Osta)", "dreizehn (13)".
    let run = text.slice(start, end);
    if (count(run, '(') > count(run, ')') && text[end] === ')') end += 1;
    run = text.slice(start, end);
    if (count(run, ')') > count(run, '(') && start > cursor && text[start - 1] === '(') start -= 1;
    run = text.slice(start, end);
    if (run.startsWith('(') && text[end] === ')' && count(run, '(') > count(run, ')')) end += 1;
    // A whole run wrapped in parentheses keeps them: "(Nulla Osta)".
    if (start > cursor && text[start - 1] === '(' && text[end] === ')') {
      start -= 1;
      end += 1;
    }
    if (start > cursor) parts.push({ text: text.slice(cursor, start), latin: false });
    parts.push({ text: text.slice(start, end), latin: true });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), latin: false });
  return parts;
}

/** True when the text has at least one Latin run worth isolating. */
export function hasLatinRun(text) {
  return splitBidiRuns(text).some((part) => part.latin);
}
