import { notFound } from 'next/navigation';

import { HubPage, buildKitMetadata } from '@/components/kit';
import { getAbroadCountry, getLiveHub, listAbroadCountryParams } from '@/lib/abroad/routes';

export function generateStaticParams() {
  return listAbroadCountryParams();
}

export async function generateMetadata({ params }) {
  const { country } = await params;
  const data = getAbroadCountry(country);
  if (!data) return {};
  return buildKitMetadata(data);
}

export default async function AbroadCountryPage({ params }) {
  const { country } = await params;
  const data = getAbroadCountry(country);
  if (!data) notFound();
  return <HubPage hub={getLiveHub(data)} />;
}
