// Shared pieces for /cards pages (page shape: src/components/kit/CONTRACT.md).
// Every occasion page = lead → card maker island → grouped greetings island → short "how to send"
// steps → one tip block → FAQ. No tables: the tool and the greetings are the content.

export const CARDS_UPDATED = '2026-12-21';
export const CARDS_HUB = { name: 'بطاقات التهنئة', path: '/cards' };

/** Card pages that exist, for cross-links ("related"). */
export const CARD_LINKS = Object.freeze({
  'eid-al-fitr': { href: '/cards/eid-al-fitr', title: 'بطاقات تهنئة عيد الفطر', description: 'عيدكم مبارك باسم من تحب، 10 تصاميم.' },
  'eid-al-adha': { href: '/cards/eid-al-adha', title: 'بطاقات تهنئة عيد الأضحى', description: 'أضحى مبارك باسم الشخص أو العائلة.' },
  birthday: { href: '/cards/birthday', title: 'بطاقة عيد ميلاد بالاسم', description: 'بالونات وورد ونجوم، جاهزة للحالة.' },
  teacher: { href: '/cards/teacher', title: 'بطاقة شكر للمعلم', description: 'كلمة شكر أنيقة لمعلمك أو معلمتك.' },
  'new-baby': { href: '/cards/new-baby', title: 'بطاقة تهنئة بالمولود', description: 'باسم المولود، بتصاميم ناعمة.' },
  graduation: { href: '/cards/graduation', title: 'بطاقة تهنئة بالتخرج', description: 'قبعة تخرج وغار باسم الخريج.' },
  'new-year': { href: '/cards/new-year', title: 'بطاقات تهنئة بالسنة الجديدة', description: 'ألعاب نارية وسماء مرصعة باسمك.' },
});

/** Feature points under the card maker as short icon cards ({ icon, title, text }), or nothing. */
export function makerPoints(points) {
  return Array.isArray(points) && points.length ? [{ type: 'cards', items: points }] : [];
}

export function relatedCards(currentId, ids) {
  return ids.filter((id) => id !== currentId && CARD_LINKS[id]).map((id) => CARD_LINKS[id]);
}

/** The three-step "how do I send it" block, worded per occasion. */
export function sendSteps({ statusHint }) {
  return {
    type: 'steps',
    items: [
      {
        title: 'اكتب الاسم واختر التصميم',
        body: 'المعاينة تتغير مع كل حرف. محتار؟ جرّب «فاجئني».',
      },
      {
        title: 'اختر المقاس المناسب',
        body: `المربع للمحادثات والمنشورات، والطولي ${statusHint}.`,
      },
      {
        title: 'اضغط «أرسلها على واتساب»',
        body: 'على الجوال تُرفق الصورة مباشرة. على الكمبيوتر نحمّلها ونفتح واتساب.',
      },
    ],
  };
}

/**
 * Assemble a page object in the kit shape.
 * makerTitle/greetingsTitle/greetingsIntro/tip: short, reader-facing copy per occasion.
 */
export function buildCardPage({
  id,
  title,
  description,
  h1,
  lead,
  kickerLabel,
  answerPoints,
  makerTitle,
  greetingsTitle,
  greetingsIntro,
  greetingGroups,
  sendTitle,
  statusHint,
  tip,
  extraSections = [],
  faq,
  sources = [],
  related,
  readingMinutes = 3,
}) {
  return {
    section: 'cards',
    path: `/cards/${id}`,
    title,
    description,
    kicker: `${CARDS_HUB.name} · ${kickerLabel}`,
    h1,
    lead,
    updated: CARDS_UPDATED,
    readingMinutes,
    crumbs: [CARDS_HUB],
    // No answer box in the hero: the card maker IS the answer, so it must sit in the first screen.
    // The short feature points follow the maker instead.
    sections: [
      { id: 'maker', title: makerTitle, blocks: [{ type: 'island', name: 'cardMaker' }, ...makerPoints(answerPoints)] },
      {
        id: 'greetings',
        title: greetingsTitle,
        intro: greetingsIntro,
        blocks: [{ type: 'island', name: 'greetingList' }],
      },
      { id: 'send', title: sendTitle, blocks: [sendSteps({ statusHint }), { type: 'callout', tone: 'tip', ...tip }] },
      ...extraSections,
    ],
    faq,
    sources,
    related,
    greetingGroups,
    webApplication: { name: h1, category: 'DesignApplication' },
  };
}
