// Public API of the page kit. Server-safe barrel: client islands are default exports of
// *.client.jsx files and are re-exported here by name; importing them from a Server Component
// is fine (they render as client boundaries). Pure helpers (schema, registry, dates, icon
// names, hub groups) can also be imported directly from their own modules in tests.
export { PageRenderer, buildToc } from './PageRenderer';
export { PageShell } from './PageShell';
export { HubPage, orderHubGroups, HUB_ARTICLES_LABEL } from './HubPage';
export { PageHero, formatUpdated, readingMinutesLabel } from './PageHero';
export { HeroMotif } from './HeroMotif';
export { AnswerBox } from './AnswerBox';
export { Section } from './Section';
export { Breadcrumbs } from './Breadcrumbs';
export { KitBlock, KitSections } from './KitBlock';
export { Paragraphs } from './Paragraphs';
export { Highlight } from './Highlight';
export { Timeline } from './Timeline';
export { Compare } from './Compare';
export { Accordion } from './Accordion';
export { Tip, Quote } from './Tip';
export { IconCards } from './IconCards';
export { FactGrid } from './FactGrid';
export { StepTimeline } from './StepTimeline';
export { CardTable } from './CardTable';
export { Checklist } from './Checklist';
export { Callout } from './Callout';
export { ResourceList } from './ResourceList';
export { NextDateCard } from './NextDateCard';
export { WordCards } from './WordCards';
export { RuleCards } from './RuleCards';
export { MoreDetails, FoldedText } from './MoreDetails';
export { QuizBlock } from './QuizBlock';
export { KitFaq } from './KitFaq';
export { KitSources } from './KitSources';
export { KitRelated } from './KitRelated';
export { default as Tabs } from './Tabs.client';
export { default as NextDateLive } from './NextDateLive.client';
export { default as QuizCard } from './QuizCard.client';
export { default as LazyQuiz } from './LazyQuiz.client';
export { default as SpeakButton } from './SpeakButton.client';
export { default as WordDeck } from './WordDeck.client';
export { default as ReadingProgress } from './ReadingProgress.client';
export { default as ShareBar } from './ShareBar.client';
export { default as KitToc } from './KitToc.client';
export { KIT_ICONS, resolveIcon } from './kit-icons';
export { KIT_ICON_NAMES, SECTION_MOTIFS, isKitIconName } from './kit-icon-names';
export { buildPageSchema, buildKitMetadata, getPageCrumbs } from './schema';
export { KIT_BLOCK_TYPES, assertBlockType, assertIsland, getAdSlotIds, getPageSlug, isCompactHero, planSections } from './block-registry';
export { splitFirstSentence } from './text-density';
export {
  getNextDate,
  splitCountdown,
  zonedDateTimeToUtcMs,
  isoDateInZone,
  formatIsoDateAr,
  formatInstantInZone,
  daysLeftLabel,
} from './next-date';
export { auditPageFreshness, collectBlocks, collectPages } from './freshness';
