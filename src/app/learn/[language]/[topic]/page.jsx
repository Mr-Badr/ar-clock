import { notFound } from 'next/navigation';

import { PageRenderer, buildKitMetadata } from '@/components/kit';
import NumberToWords from '@/components/learn/NumberToWords.client';
import { getLearnPage, listLearnParams } from '@/lib/learn/routes';

// Client islands referenced by `{ type: 'island', name }` blocks in src/data/learn/*.
const LEARN_ISLANDS = { numberToWords: <NumberToWords /> };

function islandsFor(page) {
  const names = new Set(
    (page.sections || []).flatMap((section) =>
      (section.blocks || []).filter((block) => block?.type === 'island').map((block) => block.name),
    ),
  );
  return Object.fromEntries(Object.entries(LEARN_ISLANDS).filter(([name]) => names.has(name)));
}

export function generateStaticParams() {
  return listLearnParams();
}

export async function generateMetadata({ params }) {
  const { language, topic } = await params;
  const page = getLearnPage(language, topic);
  if (!page) return {};
  return buildKitMetadata(page);
}

export default async function LearnTopicPage({ params }) {
  const { language, topic } = await params;
  const page = getLearnPage(language, topic);
  if (!page) notFound();
  return <PageRenderer page={page} islands={islandsFor(page)} />;
}
