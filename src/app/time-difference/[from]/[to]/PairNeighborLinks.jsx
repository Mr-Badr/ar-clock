/**
 * PairNeighborLinks — "compare with nearby options" for a time-difference pair page.
 *
 * Until 2026-12-19 a pair page linked to no other pair, so ~8,000 pair pages were reachable only
 * through the sitemap and a few time-now tables: Google barely crawled the long tail. This block
 * links each pair to its neighbours (same city vs other cities of the other country, other cities
 * of this country vs the same city, this city vs the most-searched hubs), each with the current
 * hour difference, so it is a useful glance list for the reader and a crawl path for every pair.
 * Server-rendered; links always use the preferred (self-canonical) direction.
 */
import Link from 'next/link';
import searchPairs from '@/lib/seo/data/time-difference-search-pairs.json';
import { getCitiesByCountry } from '@/lib/db/queries/cities';
import { getPreferredTimeDifferenceDirection } from '@/lib/seo/time-difference-indexing';
import { buildTimeDifferenceHref, buildTimeDifferenceSegment } from '@/lib/time-difference-links';
import { resolveTimeDifferenceCityFromSegment } from '@/lib/time-difference-route';
import { getOffsetMinutes } from './time-snapshot';

const PER_COUNTRY = 4;
const HUB_LINKS = 6;
// Hub countries in order of Arabic search demand (GSC, Sep–Dec 2026).
const HUB_ORDER = [
  'egypt', 'saudi-arabia', 'united-states', 'united-arab-emirates', 'turkey', 'germany',
  'united-kingdom', 'morocco', 'algeria', 'jordan', 'iraq', 'france', 'qatar', 'kuwait',
];

function signedDiffLabel(diffMinutes) {
  if (diffMinutes === 0) return { value: '', unit: 'نفس الوقت' };
  const sign = diffMinutes > 0 ? '+' : '−';
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return { value: `${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`, unit: 'س' };
}

function cityRef(countrySlug, city) {
  return {
    segment: buildTimeDifferenceSegment(countrySlug, city.city_slug),
    nameAr: city.name_ar || city.city_name_ar || city.name_en,
    timezone: city.timezone,
  };
}

async function otherCities(countrySlug, countryCode, excludeSlug) {
  const cities = await getCitiesByCountry(countryCode).catch(() => []);
  return (Array.isArray(cities) ? cities : [])
    .filter((city) => city?.city_slug && city.city_slug !== excludeSlug && city.timezone)
    .slice(0, PER_COUNTRY)
    .map((city) => cityRef(countrySlug, city));
}

function buildItem(a, b, now) {
  const { from, to } = getPreferredTimeDifferenceDirection(a.segment, b.segment);
  const diff = getOffsetMinutes(b.timezone, now) - getOffsetMinutes(a.timezone, now);
  return {
    key: `${from}/${to}`,
    href: buildTimeDifferenceHref(from, to),
    label: `${a.nameAr} و${b.nameAr}`,
    diff: signedDiffLabel(diff),
  };
}

export default async function PairNeighborLinks({ fromCity, toCity, now }) {
  const self = {
    segment: fromCity.canonicalSegment,
    nameAr: fromCity.city_name_ar,
    timezone: fromCity.timezone,
  };
  const other = {
    segment: toCity.canonicalSegment,
    nameAr: toCity.city_name_ar,
    timezone: toCity.timezone,
  };
  const sameCountry = fromCity.country_slug === toCity.country_slug;

  const [toCountryCities, fromCountryCities] = await Promise.all([
    otherCities(toCity.country_slug, toCity.country_code, toCity.city_slug),
    sameCountry ? Promise.resolve([]) : otherCities(fromCity.country_slug, fromCity.country_code, fromCity.city_slug),
  ]);

  const hubSegments = HUB_ORDER
    .filter((country) => country !== fromCity.country_slug && country !== toCity.country_slug)
    .map((country) => searchPairs?.hubs?.[country])
    .filter(Boolean)
    .slice(0, HUB_LINKS);
  const hubCities = (await Promise.all(hubSegments.map((seg) => resolveTimeDifferenceCityFromSegment(seg).catch(() => null))))
    .filter(Boolean)
    .map((city) => ({ segment: city.canonicalSegment, nameAr: city.city_name_ar, timezone: city.timezone }));

  const seen = new Set([`${self.segment}|${other.segment}`, `${other.segment}|${self.segment}`]);
  const dedupe = (items) => items.filter((item) => {
    if (seen.has(item.key)) return false;
    seen.add(item.key);
    return true;
  });

  const groups = [
    {
      id: 'to-country',
      title: sameCountry ? `${self.nameAr} مع مدن أخرى` : `${self.nameAr} مع مدن ${toCity.country_name_ar}`,
      items: dedupe(toCountryCities.filter((c) => c.segment !== self.segment).map((c) => buildItem(self, c, now))),
    },
    {
      id: 'from-country',
      title: `مدن ${fromCity.country_name_ar} مع ${other.nameAr}`,
      items: dedupe(fromCountryCities.map((c) => buildItem(c, other, now))),
    },
    {
      id: 'hubs',
      title: `${self.nameAr} مع مدن يكثر السؤال عنها`,
      items: dedupe(hubCities.filter((c) => c.segment !== self.segment).map((c) => buildItem(self, c, now))),
    },
  ].filter((group) => group.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <section className="td-section" aria-labelledby="pair-neighbors-heading">
      <h2 id="pair-neighbors-heading" className="td-h2">
        مقارنات قريبة من {self.nameAr} و{other.nameAr}
      </h2>
      <p className="td-body td-body--muted">
        الرقم بجانب كل مقارنة هو فرق التوقيت الآن: كم تسبق المدينة الثانية الأولى أو تتأخر عنها.
      </p>
      <div className="td-neighbors">
        {groups.map((group) => (
          <div key={group.id} className="td-neighbors__group">
            <h3 className="td-h3">{group.title}</h3>
            <ul className="td-neighbors__list">
              {group.items.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className="td-neighbors__link">
                    <span className="td-neighbors__label">{item.label}</span>
                    <span className="td-neighbors__diff">
                      {item.diff.value ? <bdi dir="ltr">{item.diff.value}</bdi> : null}
                      {item.diff.value ? ' ' : ''}
                      {item.diff.unit}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
