import { HubPage, buildKitMetadata } from '@/components/kit';
import { ABROAD_HUB, getLiveHub } from '@/lib/abroad/routes';

const hub = getLiveHub(ABROAD_HUB);

export const metadata = buildKitMetadata(hub);

export default function AbroadHubPage() {
  return <HubPage hub={hub} />;
}
