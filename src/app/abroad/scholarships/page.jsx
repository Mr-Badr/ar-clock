import { PageRenderer, buildKitMetadata } from '@/components/kit';
import { ABROAD_SCHOLARSHIPS_PAGE } from '@/lib/abroad/routes';

import { ABROAD_ISLANDS } from '../_components/islands';

export const metadata = buildKitMetadata(ABROAD_SCHOLARSHIPS_PAGE);

export default function ScholarshipsCalendarPage() {
  return <PageRenderer page={ABROAD_SCHOLARSHIPS_PAGE} islands={ABROAD_ISLANDS} />;
}
