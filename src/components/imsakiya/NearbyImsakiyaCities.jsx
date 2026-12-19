import Link from 'next/link';
import { getCitiesByCountry } from '@/lib/db/queries/cities';
import { generateImsakiya } from '@/lib/imsakiyaEngine';

/**
 * "Iftar in nearby cities" for an imsakiya city page (server-rendered).
 *
 * People search the imsakiya of their own town ("امساكية رمضان سطيف"), and the closest towns differ by
 * a few minutes. Showing those minutes answers a real question (is iftar earlier in the next town?)
 * and gives every city page links to its neighbours, so the long tail of smaller cities is crawled
 * from the pages around it instead of only from a long country list.
 */

const NEARBY_LIMIT = 8;

function distanceKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(s));
}

// Local clock minutes of an instant in a timezone, so cities on different clocks compare by what
// the wall clock shows (the number people read off the imsakiya).
function localClockMinutes(iso, timezone) {
  if (!iso || !timezone) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const hour = Number(parts.find((p) => p.type === 'hour')?.value);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value);
  return Number.isFinite(hour) && Number.isFinite(minute) ? hour * 60 + minute : null;
}

function diffLabel(minutes) {
  if (minutes === null) return null;
  if (minutes === 0) return { value: '', unit: 'نفس الموعد' };
  const abs = Math.abs(minutes);
  return { value: String(abs), unit: minutes < 0 ? 'د أبكر' : 'د أبطأ' };
}

export default async function NearbyImsakiyaCities({ city, countrySlug, countryCode, hijriYear }) {
  if (!Number.isFinite(Number(city?.lat)) || !Number.isFinite(Number(city?.lon))) return null;

  let cities = [];
  try {
    cities = await getCitiesByCountry(countryCode);
  } catch {
    return null;
  }

  const origin = { lat: Number(city.lat), lon: Number(city.lon) };
  const nearby = (Array.isArray(cities) ? cities : [])
    .filter((c) => c?.city_slug && c.city_slug !== city.city_slug && Number.isFinite(Number(c.lat)) && Number.isFinite(Number(c.lon)) && c.timezone)
    .map((c) => ({ city: c, km: distanceKm(origin, { lat: Number(c.lat), lon: Number(c.lon) }) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, NEARBY_LIMIT);

  if (nearby.length < 2) return null;

  const selfDay = generateImsakiya({ ...city, country_code: countryCode }, hijriYear).days[0];
  const selfIftar = localClockMinutes(selfDay?.maghribIso, city.timezone);
  const cityAr = city.name_ar || city.city_slug;

  const rows = nearby.map(({ city: c, km }) => {
    const day = generateImsakiya({ ...c, country_code: countryCode }, hijriYear).days[0];
    const iftar = localClockMinutes(day?.maghribIso, c.timezone);
    return {
      slug: c.city_slug,
      nameAr: c.name_ar || c.city_slug,
      km: Math.round(km),
      iftarAr: day?.iftarAr || '—',
      diff: selfIftar !== null && iftar !== null ? diffLabel(iftar - selfIftar) : null,
    };
  });

  return (
    <section className="date-section" aria-labelledby="imsakiya-nearby-heading">
      <h2 id="imsakiya-nearby-heading" className="date-section-title">
        موعد الإفطار في مدن قريبة من {cityAr}
      </h2>
      <p className="date-editorial-copy">
        أول يوم من رمضان، مرتبة من الأقرب إلى {cityAr}. الفرق بالدقائق عن موعد الإفطار في {cityAr} نفسها، والرابط يفتح إمساكية المدينة كاملة.
      </p>
      <ul className="ims-nearby">
        {rows.map((row) => (
          <li key={row.slug}>
            <Link href={`/imsakiya/${countrySlug}/${row.slug}`} className="ims-nearby__link">
              <span className="ims-nearby__name">
                {row.nameAr}
                <span className="ims-nearby__km">
                  <bdi>{row.km}</bdi> كم
                </span>
              </span>
              <span className="ims-nearby__iftar">
                <bdi>{row.iftarAr}</bdi>
                {row.diff ? (
                  <span className="ims-nearby__diff">
                    {row.diff.value ? <><bdi>{row.diff.value}</bdi> </> : null}{row.diff.unit}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
