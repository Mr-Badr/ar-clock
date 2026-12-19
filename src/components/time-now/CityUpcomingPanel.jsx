/**
 * components/time-now/CityUpcomingPanel.jsx
 * Value beyond the clock on city time pages (Google already shows the time):
 * the country's next official holiday with days left (from the country holiday
 * hub, same data as /holidays/country/<slug>), the next Islamic occasions with
 * their countdown pages, and the city's Ramadan imsakiya. Server component.
 */
import Link from 'next/link';
import UpcomingOccasions from '@/components/date/UpcomingOccasions';
import { buildCountryHubModel } from '@/lib/holidays/country-hub';
import { COUNTRY_HUBS } from '@/lib/holidays/country-hub-data';
import { getUpcomingIslamicOccasions } from '@/lib/upcoming-islamic-occasions';
import { localDateIn } from '@/lib/country-hijri-today';
import styles from '@/components/date/UpcomingOccasions.module.css';

function unitAr(n) {
  if (n === 1) return 'يوم';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return 'أيام';
  return 'يوماً';
}

function daysAr(n) {
  if (n === 0) return 'اليوم';
  if (n === 1) return 'غداً';
  if (n === 2) return 'بعد يومين';
  if (n <= 10) return `بعد ${n} أيام`;
  return `بعد ${n} يوماً`;
}

export default async function CityUpcomingPanel({ cityAr, citySlug, countryAr, countrySlug, countryCode, timezone, nowIso }) {
  let localIso;
  try {
    localIso = localDateIn(timezone, nowIso);
  } catch {
    return null;
  }

  const hub = COUNTRY_HUBS.find((item) => item.code === String(countryCode || '').toLowerCase()) || null;
  let model = null;
  if (hub) {
    try {
      model = await buildCountryHubModel(hub.slug);
    } catch {
      model = null;
    }
  }
  const nextHoliday = model?.liveRow || model?.heroRow || null;
  const occasions = getUpcomingIslamicOccasions(localIso, 3);
  const ramadan = occasions.find((item) => item.slug === 'ramadan');

  if (!nextHoliday && occasions.length === 0) return null;

  return (
    <div className={styles.wrap}>
      {nextHoliday ? (
        <section aria-labelledby="city-next-holiday-heading" className={styles.wrap}>
          <h2 id="city-next-holiday-heading" className={styles.title}>
            العطلة الرسمية القادمة في {countryAr}
          </h2>
          <ol className={styles.list}>
            <li className={styles.row}>
              <span className={styles.days} aria-hidden="true">
                <span className={styles.daysNum}>{model.liveRow ? '●' : nextHoliday.daysRemaining}</span>
                <span className={styles.daysUnit}>{model.liveRow ? 'الآن' : unitAr(nextHoliday.daysRemaining)}</span>
              </span>
              <span className={styles.body}>
                {nextHoliday.eventSlug ? (
                  <Link href={`/holidays/${nextHoliday.eventSlug}`} className={styles.name}>{nextHoliday.nameAr}</Link>
                ) : (
                  <span className={styles.name}>{nextHoliday.nameAr}</span>
                )}
                <span className={styles.meta}>
                  <span className="sr-only">{model.liveRow ? 'جارية الآن' : daysAr(nextHoliday.daysRemaining)}: </span>{nextHoliday.weekdayAr} {nextHoliday.gregorianLabel}
                  {nextHoliday.durationLabel ? ` · ${nextHoliday.durationLabel}` : ''}
                </span>
              </span>
            </li>
          </ol>
          <p className={styles.note}>
            <Link href={`/holidays/country/${hub.slug}`} className={styles.name}>
              كل العطل الرسمية في {countryAr} {model.year} بالتاريخين
            </Link>
          </p>
        </section>
      ) : null}

      <UpcomingOccasions
        rows={occasions}
        headingId="city-upcoming-occasions-heading"
        title={`كم باقي على المناسبات القادمة في ${cityAr}؟`}
      />

      {ramadan && ramadan.daysLeft <= 90 ? (
        <p className={styles.lead}>
          رمضان {daysAr(ramadan.daysLeft)} تقريباً:{' '}
          <Link href={`/imsakiya/${countrySlug}/${citySlug}`} className={styles.name}>
            إمساكية رمضان في {cityAr} (السحور والإفطار يوماً بيوم)
          </Link>
        </p>
      ) : null}
    </div>
  );
}
