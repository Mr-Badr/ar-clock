import { POPULAR_PAIRS } from '@/components/time-diff/data/popularPairs';
import { SITEMAP_PAIRS } from '@/components/time-diff/data/sitemapPairs';
import { getSiteUrl } from '@/lib/site-config';
import { buildTimeDifferenceHref } from '@/lib/time-difference-links';
import { getPriorityHubTimeDifferencePairs } from '@/lib/seo/time-difference-priority-pairs';
import {
  getPreferredTimeDifferenceDirection,
  getStrongTimeDifferencePairs,
} from '@/lib/seo/time-difference-indexing';

// Every pair, once, in its preferred direction (the reverse URL canonicalises to it, so listing it
// would submit a non-canonical URL). Searched pairs + country hub pairs first.
// See src/lib/seo/time-difference-indexing.js.
export default async function sitemap() {
  const base = getSiteUrl();
  const seen = new Set();
  const urls = [];
  const push = (fromSegment, toSegment, priority) => {
    if (!fromSegment || !toSegment || fromSegment === toSegment) return;
    const { from, to } = getPreferredTimeDifferenceDirection(fromSegment, toSegment);
    const key = `${from}/${to}`;
    if (seen.has(key)) return;
    seen.add(key);
    urls.push({ url: `${base}${buildTimeDifferenceHref(from, to)}`, changeFrequency: 'daily', priority });
  };

  getStrongTimeDifferencePairs().forEach(({ from, to }, index) => push(from, to, index < 50 ? 0.85 : 0.75));
  for (const pair of POPULAR_PAIRS) push(pair?.from?.slug, pair?.to?.slug, 0.75);
  for (const pair of SITEMAP_PAIRS) push(pair?.from, pair?.to, 0.7);

  try {
    const generated = await getPriorityHubTimeDifferencePairs();
    for (const pair of generated) push(pair.from, pair.to, 0.6);
  } catch {
    // Generated pairs are best-effort; the strong + curated set above always ships.
  }

  return [
    { url: `${base}/time-difference`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/time-difference/converter`, changeFrequency: 'weekly', priority: 0.87 },
    ...urls,
  ];
}
