// Islands for kit pages under /cards: pass the result to <PageRenderer islands={…} />.
import { CARD_PAGES, HUB_DEFAULT_OCCASION, HUB_OCCASION_IDS } from '@/data/cards/occasions';
import CardMaker from './CardMaker.client';
import GreetingList from './GreetingList';

/** slug = occasion id, or 'hub' for /cards. */
export function buildCardIslands(slug) {
  if (slug === 'hub') {
    return { cardMaker: <CardMaker occasionId={HUB_DEFAULT_OCCASION} occasionIds={HUB_OCCASION_IDS} seasonal /> };
  }
  const page = CARD_PAGES[slug];
  if (!page) return {};
  return {
    cardMaker: <CardMaker occasionId={slug} />,
    greetingList: <GreetingList groups={page.greetingGroups} />,
  };
}
