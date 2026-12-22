import { notFound } from 'next/navigation';

import { PageRenderer, buildKitMetadata } from '@/components/kit';
import { getAbroadPage, listAbroadParams } from '@/lib/abroad/routes';

export function generateStaticParams() {
  return listAbroadParams();
}

export async function generateMetadata({ params }) {
  const { country, topic } = await params;
  const page = getAbroadPage(country, topic);
  if (!page) return {};
  return buildKitMetadata(page);
}

export default async function AbroadTopicPage({ params }) {
  const { country, topic } = await params;
  const page = getAbroadPage(country, topic);
  if (!page) notFound();
  return <PageRenderer page={page} />;
}
