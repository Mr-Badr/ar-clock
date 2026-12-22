import NextDateLive from './NextDateLive.client';
import { formatIsoDateAr, parseIsoDate } from './next-date';
import styles from './Islands.module.css';

/**
 * NextDateCard (server wrapper). The live island computes the next upcoming date in the
 * browser; below it the server renders the full static list of dates, so the SEO text never
 * depends on JavaScript and never goes stale between builds.
 *
 * dates: [{ label, iso: 'YYYY-MM-DD', time?: 'HH:MM', timeZone?: 'Europe/Rome' }]
 * localZones?: [{ label, timeZone }]   (start time is shown in these zones + the reader's zone)
 * title?: heading of the live card (default 'الموعد القادم')
 * zoneLabel?: how to name the dates' own zone in the static list, e.g. 'بتوقيت روما'
 */
export function NextDateCard({ dates, localZones = [], title, zoneLabel }) {
  const list = (Array.isArray(dates) ? dates : []).filter((item) => item && item.label && parseIsoDate(item.iso));
  if (!list.length) return null;
  const sorted = [...list].sort((a, b) => `${a.iso}${a.time || ''}`.localeCompare(`${b.iso}${b.time || ''}`));

  return (
    <div className={styles.nextDate}>
      <NextDateLive dates={sorted} localZones={localZones} title={title} />
      <ul className={styles.allDates} aria-label="كل المواعيد" data-single={sorted.length === 1 ? 'true' : undefined}>
        {sorted.map((item) => (
          <li key={`${item.iso}-${item.label}`}>
            <strong>{item.label}</strong>
            <span>
              <time dateTime={item.time ? `${item.iso}T${item.time}` : item.iso}>{formatIsoDateAr(item.iso)}</time>
              {item.time ? (
                <>
                  {'، الساعة '}
                  <bdi dir="ltr">{item.time}</bdi>
                  {zoneLabel ? ` ${zoneLabel}` : ''}
                </>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
