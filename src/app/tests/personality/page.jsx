import { PageRenderer, buildKitMetadata } from '@/components/kit';
import PersonalityTest from '@/components/tests/PersonalityTest.client';
import TraitCards from '@/components/tests/TraitCards';
import { page, webApplicationSchema } from '@/data/tests/personality';

export const metadata = buildKitMetadata(page);

const islands = { personalityTest: <PersonalityTest />, bigFiveTraits: <TraitCards /> };

export default function PersonalityTestPage() {
  return <PageRenderer page={page} islands={islands} schema={webApplicationSchema} />;
}
