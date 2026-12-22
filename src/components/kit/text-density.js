// Pure helpers for the app layout's density rules (no React; tested in tests/kit.test.ts).

/**
 * splitFirstSentence(text) → [first, rest]. Splits after the first sentence end (. ؟ ! followed
 * by a space), so "9:00" or "3.5" never split. rest is '' when the text is one sentence.
 */
export function splitFirstSentence(text) {
  const value = String(text || '').trim();
  const match = /^([\s\S]+?[.؟!?])\s+([\s\S]+)$/u.exec(value);
  return match ? [match[1], match[2]] : [value, ''];
}
