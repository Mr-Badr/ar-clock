// Pure list of icon names data files may use (no Phosphor import, safe in tests and in the
// react-server condition). kit-icons.js maps each name to a Phosphor SSR component;
// tests/kit.test.ts checks both lists match.
export const KIT_ICON_NAMES = Object.freeze([
  'plane', 'flight', 'bank', 'book', 'work', 'office', 'calendar', 'date', 'car', 'chat',
  'check', 'clock', 'euro', 'exam', 'document', 'gift', 'globe', 'graduation', 'heart', 'home',
  'id', 'info', 'idea', 'bolt', 'checklist', 'place', 'moon', 'money', 'passport', 'phone',
  'question', 'law', 'seal', 'official', 'shield', 'sparkle', 'star', 'student', 'language',
  'trophy', 'person', 'people', 'warning', 'wallet',
]);

/** Motif icons per section for the hero visual anchor (3 icon names each). */
export const SECTION_MOTIFS = Object.freeze({
  abroad: ['plane', 'passport', 'place'],
  learn: ['language', 'book', 'chat'],
  cards: ['gift', 'moon', 'sparkle'],
  tests: ['exam', 'check', 'trophy'],
  default: ['bolt', 'book', 'calendar'],
});

export function isKitIconName(name) {
  return typeof name === 'string' && KIT_ICON_NAMES.includes(name);
}
