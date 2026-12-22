import { notFound } from 'next/navigation';

import { PageRenderer, buildKitMetadata } from '@/components/kit';
import { buildCardIslands } from '@/components/cards/cardIslands';
import { getCardPage, listCardParams } from '@/lib/cards/routes';

export function generateStaticParams() {
  return listCardParams().map(({ slug }) => ({ occasion: slug }));
}

export async function generateMetadata({ params }) {
  const { occasion } = await params;
  const page = getCardPage(occasion);
  if (!page) return {};
  return buildKitMetadata(page);
}

export default async function CardOccasionPage({ params }) {
  const { occasion } = await params;
  const page = getCardPage(occasion);
  if (!page) notFound();
  return <PageRenderer page={page} islands={buildCardIslands(occasion)} />;
}
