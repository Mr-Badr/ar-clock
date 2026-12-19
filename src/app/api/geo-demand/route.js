import { z } from 'zod';

import { getCityBySlug } from '@/lib/db/queries/cities';
import { logGeoDemand } from '@/lib/geo/demand-log.server';
import { json, parseJsonBody, withApiHandler } from '@/lib/api/route-utils';

const bodySchema = z.object({
  countryCode: z.string().trim().regex(/^[A-Za-z]{2}$/),
  citySlug: z.string().trim().regex(/^[a-z0-9-]{1,80}$/),
  via: z.string().trim().max(80).nullable().optional().default(null),
  query: z.string().trim().max(80).optional().default(''),
});

/**
 * Beacon from the city picker when someone picks a city that has no published page yet, or picks
 * a city through a district name. Only real cities are logged (unknown keys are dropped), so the
 * demand report cannot be filled with made-up slugs.
 */
export const POST = withApiHandler(
  '/api/geo-demand',
  async ({ request }) => {
    const { countryCode, citySlug, via, query } = await parseJsonBody(request, bodySchema);
    const city = await getCityBySlug(countryCode.toUpperCase(), citySlug);
    if (city) {
      logGeoDemand({
        type: 'select',
        key: `${city.country_code}:${city.city_slug}`,
        published: city.is_published !== false,
        via: via || undefined,
        q: query || undefined,
      });
    }
    return json({ ok: true });
  },
  {
    rateLimit: {
      key: 'geo-demand',
      limit: 30,
      windowMs: 60_000,
    },
  },
);
