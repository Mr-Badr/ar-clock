// Pure block-type registry (no React) so tests can check it without rendering.
// KitBlock maps each type here to a component; keep both lists in sync.

export const KIT_BLOCK_TYPES = Object.freeze([
  // text
  'paragraphs',
  'tip',
  'quote',
  'callout',
  // visual (prefer these over tables)
  'highlight',
  'cards',
  'timeline',
  'steps',
  'compare',
  'facts',
  'checklist',
  // progressive disclosure
  'tabs',
  'accordion',
  'more',
  // data / links
  'table',
  'resources',
  // interactive
  'nextDate',
  'wordList',
  'deck',
  'rules',
  'quiz',
  'island',
]);

/**
 * assertBlockType(block, context?) → the block's type, or throws on an unknown / missing type.
 * Throwing (instead of silently dropping the block) is a contract rule: a typo in a data file
 * must fail the build, not ship a page with a missing section.
 */
export function assertBlockType(block, context = '') {
  const type = block && typeof block === 'object' ? block.type : undefined;
  if (typeof type !== 'string' || !KIT_BLOCK_TYPES.includes(type)) {
    const where = context ? ` in ${context}` : '';
    throw new Error(
      `[kit] Unknown block type "${String(type)}"${where}. Known types: ${KIT_BLOCK_TYPES.join(', ')}`,
    );
  }
  return type;
}

/**
 * assertIsland(block, islands, context?) → the registered island element, or throws when the
 * page data names an island the page did not pass in `islands`.
 */
export function assertIsland(block, islands, context = '') {
  const name = block?.name;
  const island = islands && typeof islands === 'object' ? islands[name] : undefined;
  if (!name || island === undefined || island === null) {
    const where = context ? ` in ${context}` : '';
    throw new Error(`[kit] Island "${String(name)}"${where} is not registered in the islands prop.`);
  }
  return island;
}

/** "/abroad/italy/work-contracts" + "abroad" → "italy-work-contracts" ("hub" for the section root). */
export function getPageSlug(page) {
  const segments = String(page?.path || '').split('/').filter(Boolean);
  const rest = segments[0] === page?.section ? segments.slice(1) : segments;
  return rest.length ? rest.join('-') : 'hub';
}

/** Unique ad slot ids per page: top, two in-article, multiplex. */
export function getAdSlotIds(page) {
  const section = page?.section || 'kit';
  const slug = getPageSlug(page);
  return {
    top: `top-${section}-${slug}`,
    inArticle1: `${section}-${slug}-1`,
    inArticle2: `${section}-${slug}-2`,
    multiplex: `multiplex-${section}-${slug}`,
  };
}

/**
 * Section layout metadata for KitSections (pure, tested): number, alternate surface, the
 * next-section teaser, and which sections get an in-article ad after them (after section 2
 * and 4, only when another section follows).
 */
export function planSections(page) {
  const list = Array.isArray(page?.sections) ? page.sections : [];
  const slots = getAdSlotIds(page);
  return list.map((section, index) => {
    const next = list[index + 1];
    const hasNext = Boolean(next);
    return {
      number: index + 1,
      alt: page?.layout === 'app' ? false : index % 2 === 1,
      next: next?.id && next?.title ? { id: next.id, title: next.tocLabel || next.title } : null,
      adSlotId: hasNext && index === 1 ? slots.inArticle1 : hasNext && index === 3 ? slots.inArticle2 : null,
    };
  });
}

/**
 * Tool and app pages put the tool / first card in the first screen. Compact when page.hero is
 * 'compact', page.layout is 'app' or 'tool', the page is a webApplication, or it belongs to a tool
 * section (/cards, /tests). page.hero = 'full' opts out.
 */
const TOOL_SECTIONS = new Set(['cards', 'tests']);
export function isCompactHero(page) {
  if (page?.hero === 'full') return false;
  return (
    page?.hero === 'compact' ||
    page?.layout === 'app' ||
    page?.layout === 'tool' ||
    Boolean(page?.webApplication) ||
    TOOL_SECTIONS.has(page?.section)
  );
}
