import { CalendarBlank, Clock, SealCheck } from '@phosphor-icons/react/ssr';

import { HeroMotif } from './HeroMotif';
import { resolveIcon } from './kit-icons';
import styles from './Shell.module.css';
import { BidiText } from './BidiText';

const DATE_FORMATTER = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** Formats the page's own `updated` ISO string only (no "now" on the server). */
export function formatUpdated(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!match) return '';
  return DATE_FORMATTER.format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))));
}

export function readingMinutesLabel(minutes) {
  if (minutes === 1) return 'دقيقة قراءة';
  if (minutes === 2) return 'دقيقتان قراءة';
  if (minutes >= 3 && minutes <= 10) return `${minutes} دقائق قراءة`;
  return `${minutes} دقيقة قراءة`;
}

/**
 * PageHero: kicker, the page's only H1, a one-line promise (lead), "آخر تحقق" (+ "آخر تحديث") + reading-time
 * badges, up to 3 small stat chips (stats: string | { label, icon }), 2–4 big answer chips, and a drawn icon motif as the visual anchor (≥ md).
 * chips: [{ label, value, icon? }]
 * compact: tighter hero for tool and app pages, so the tool or the first card shows in the first phone screen
 */
export function PageHero({ kicker, h1, lead, updated, verified, readingMinutes, chips, stats, section, motif, compact = false, headingId = 'kit-title' }) {
  // «آخر تحقق» = verified, falling back to updated. «آخر تحديث» only when it says something new.
  // reviewBy is never shown (it is an internal reminder, not a promise to the reader).
  const checkedIso = verified || updated;
  const checkedLabel = formatUpdated(checkedIso);
  const updatedLabel = verified && updated && String(updated).slice(0, 10) !== String(verified).slice(0, 10) ? formatUpdated(updated) : '';
  const minutes = Number(readingMinutes) > 0 ? Math.round(Number(readingMinutes)) : 0;
  const statList = (Array.isArray(stats) ? stats : [])
    .map((stat) => (typeof stat === 'string' ? { label: stat } : stat))
    .filter((stat) => stat && stat.label)
    .slice(0, 3);
  const chipList = (Array.isArray(chips) ? chips : []).filter((chip) => chip && chip.label && chip.value).slice(0, 4);
  return (
    <header className={`${styles.hero} ${compact ? styles.heroCompact : ''}`}>
      <div className={styles.heroTop}>
        <div className={styles.heroCopy}>
          {kicker ? <p className={styles.kicker}>{kicker}</p> : null}
          <h1 id={headingId} className={styles.h1}>{h1}</h1>
          {lead ? <p className={styles.lead}><BidiText text={lead} /></p> : null}
          {statList.length ? (
            <ul className={styles.stats}>
              {statList.map((stat) => {
                const Icon = resolveIcon(stat.icon);
                return (
                  <li key={stat.label} className={styles.stat}>
                    <Icon size={16} weight="duotone" aria-hidden="true" />
                    <span><BidiText text={stat.label} /></span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {checkedLabel || minutes ? (
            <ul className={styles.meta}>
              {checkedLabel ? (
                <li className={styles.badge}>
                  <SealCheck size={16} weight="duotone" aria-hidden="true" />
                  <span>
                    آخر تحقق: <time dateTime={String(checkedIso).slice(0, 10)}>{checkedLabel}</time>
                  </span>
                </li>
              ) : null}
              {updatedLabel ? (
                <li className={styles.badge}>
                  <CalendarBlank size={16} weight="duotone" aria-hidden="true" />
                  <span>
                    آخر تحديث: <time dateTime={String(updated).slice(0, 10)}>{updatedLabel}</time>
                  </span>
                </li>
              ) : null}
              {minutes ? (
                <li className={styles.badge}>
                  <Clock size={16} weight="duotone" aria-hidden="true" />
                  <span>{readingMinutesLabel(minutes)}</span>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
        <HeroMotif section={section} icons={motif} />
      </div>
      {chipList.length ? (
        <ul className={`${styles.heroChips} ${chipList.length === 3 ? styles.heroChips3 : ''}`} aria-label="الجواب السريع">
          {chipList.map((chip) => {
            const Icon = resolveIcon(chip.icon);
            return (
              <li key={chip.label} className={styles.heroChip}>
                <span className={styles.heroChipIcon} aria-hidden="true">
                  <Icon size={18} weight="duotone" />
                </span>
                <span className={styles.heroChipLabel}>{chip.label}</span>
                <span className={styles.heroChipValue}><bdi>{chip.value}</bdi></span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </header>
  );
}
