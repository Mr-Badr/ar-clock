import { PageRenderer, buildKitMetadata } from '@/components/kit';
import { buildCardIslands } from '@/components/cards/cardIslands';
import { cardsHubPage } from '@/data/cards/occasions';

export const metadata = buildKitMetadata(cardsHubPage);

export default function CardsHubPage() {
  return <PageRenderer page={cardsHubPage} islands={buildCardIslands('hub')} />;
}
