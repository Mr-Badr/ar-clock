/**
 * components/time-now/CountryZones.jsx
 * Server component for countries with more than one time zone: one row per
 * current UTC offset (east → west) with the zone name, its biggest cities and
 * the live time there. Answers "كم الساعة الان في امريكا" directly, the way
 * Google's own box and time.is do. Renders nothing for single-zone countries.
 */
import Link from 'next/link';
import { buildCountryZoneGroups } from '@/lib/time-now-country-zones';
import ZoneNow from './ZoneNow.client';
import styles from './CityDifferenceTable.module.css';

export function CountryZones({ className, cities, nowIso, countryCode, countryAr, countrySlug }) {
  const groups = buildCountryZoneGroups({ cities, nowIso, countryCode });
  if (groups.length < 2) return null;

  return (
    <section aria-labelledby="country-zones-heading" className={className}>
      <div className={styles.head}>
        <h2 id="country-zones-heading" className={styles.title}>
          كم الساعة الآن في {countryAr}؟
        </h2>
        <p className={styles.copy}>
          لا يوجد وقت واحد لكل {countryAr}: الوقت يختلف من منطقة إلى أخرى. كل صف أدناه منطقة زمنية بفرقها
          عن غرينتش اليوم (مع التوقيت الصيفي إن وُجد) وأكبر مدنها والوقت فيها الآن.
        </p>
      </div>

      <ul className={styles.groups}>
        {groups.map((group) => (
          <li key={group.offset} className={styles.group}>
            <div className={styles.offset}>
              <bdi dir="ltr" className={styles.zoneOffset}>{group.offsetLabel}</bdi>
            </div>
            <div className={styles.body}>
              <p className={styles.zoneName}>{group.zoneNameAr}</p>
              <p className={styles.cities}>
                {group.cities.map((city) => (city.slug ? (
                  <Link key={city.slug} href={`/time-now/${countrySlug}/${city.slug}`} className={styles.cityLink}>
                    {city.nameAr}
                  </Link>
                ) : (
                  <span key={city.nameAr} className={styles.cityPlain}>{city.nameAr}</span>
                )))}
              </p>
              <ZoneNow tz={group.tz} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CountryZones;
