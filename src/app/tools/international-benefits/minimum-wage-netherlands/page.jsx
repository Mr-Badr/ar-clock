import { cacheLife, cacheTag } from 'next/cache';

import MinimumWageCountryPage, { buildMinimumWageMetadata } from '@/components/tools-v2/MinimumWageCountryPage';

const SLUG = 'minimum-wage-netherlands';

export const metadata = buildMinimumWageMetadata(SLUG);

// Argument-free cache key: one entry per page, refreshed hourly so the current/next figure
// switches on its own on the change date.
async function getNowMs() {
  'use cache';
  cacheTag('calculator-minimum-wage-netherlands');
  cacheLife('hours');
  return Date.now();
}

export default async function MinimumWageNetherlandsPage() {
  const nowMs = await getNowMs();
  return <MinimumWageCountryPage slug={SLUG} nowMs={nowMs} />;
}
