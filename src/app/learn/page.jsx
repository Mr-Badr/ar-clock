import { HubPage, buildKitMetadata } from '@/components/kit';
import { hub } from '@/data/learn/hub';

export const metadata = buildKitMetadata(hub);

export default function LearnHubPage() {
  return <HubPage hub={hub} />;
}
