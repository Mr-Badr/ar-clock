/**
 * Time difference from one city to a fixed set of reference cities, for the
 * "فرق التوقيت مع مدن أخرى" table on /time-now/[country]/[city].
 *
 * Why: the English leaders (time.is, timeanddate) show a ~20-city difference
 * table on every city page; ours linked to the calculator only. This gives
 * each city page its own data instead of shared prose (GROWTH_PLAN_2027 §8 G1).
 *
 * Pure function of (timezone, nowIso): no `'use cache'` (see PROJECT_CONTEXT
 * §4, server heap rule) and no `new Date()` without an input date.
 */
import { effectiveTimeZone } from '@/lib/tz-overrides';
import { getOffsetStatus } from '@/lib/time-now-offset';
import { buildTimeDifferenceHref } from '@/lib/time-difference-links';
import { getPreferredTimeDifferenceDirection } from '@/lib/seo/time-difference-indexing';

/**
 * Reference cities: Arab capitals where most of our readers live, then the
 * European/North-American cities with the largest Arab communities.
 * Slugs are `{country}-{city}` time-difference segments taken from POPULAR_PAIRS
 * (already rendered and prerendered there). `timeNowPath` is the city page.
 */
export const REFERENCE_CITIES = [
  // Riyadh and Makkah share one zone; readers search "بتوقيت مكة", so the row names both.
  { nameAr: 'الرياض ومكة', segment: 'saudi-arabia-riyadh', timeNowPath: '/time-now/saudi-arabia/riyadh', tz: 'Asia/Riyadh' },
  { nameAr: 'دبي', segment: 'united-arab-emirates-dubai', timeNowPath: '/time-now/united-arab-emirates/dubai', tz: 'Asia/Dubai' },
  { nameAr: 'الكويت', segment: 'kuwait-kuwait-city', timeNowPath: '/time-now/kuwait/kuwait-city', tz: 'Asia/Kuwait' },
  { nameAr: 'الدوحة', segment: 'qatar-doha', timeNowPath: '/time-now/qatar/doha', tz: 'Asia/Qatar' },
  { nameAr: 'القاهرة', segment: 'egypt-cairo', timeNowPath: '/time-now/egypt/cairo', tz: 'Africa/Cairo' },
  { nameAr: 'عمّان', segment: 'jordan-amman', timeNowPath: '/time-now/jordan/amman', tz: 'Asia/Amman' },
  { nameAr: 'بغداد', segment: 'iraq-baghdad', timeNowPath: '/time-now/iraq/baghdad', tz: 'Asia/Baghdad' },
  { nameAr: 'الرباط', segment: 'morocco-rabat', timeNowPath: '/time-now/morocco/rabat', tz: 'Africa/Casablanca' },
  { nameAr: 'الجزائر', segment: 'algeria-algiers', timeNowPath: '/time-now/algeria/algiers', tz: 'Africa/Algiers' },
  { nameAr: 'إسطنبول', segment: 'turkey-istanbul', timeNowPath: '/time-now/turkey/istanbul', tz: 'Europe/Istanbul' },
  { nameAr: 'برلين', segment: 'germany-berlin', timeNowPath: '/time-now/germany/berlin', tz: 'Europe/Berlin' },
  { nameAr: 'باريس', segment: 'france-paris', timeNowPath: '/time-now/france/paris', tz: 'Europe/Paris' },
  { nameAr: 'لندن', segment: 'united-kingdom-london', timeNowPath: '/time-now/united-kingdom/london', tz: 'Europe/London' },
  { nameAr: 'مدريد', segment: 'spain-madrid', timeNowPath: '/time-now/spain/madrid', tz: 'Europe/Madrid' },
  { nameAr: 'نيويورك', segment: 'united-states-new-york-city', timeNowPath: '/time-now/united-states/new-york-city', tz: 'America/New_York' },
];

const MEETING_HOUR = 9; // "إذا كانت الساعة 9 صباحاً في مدينتك"
const CHANGE_HORIZON_DAYS = 120;
const DAY_MS = 86_400_000;

function offsetMinutesAt(tz, date) {
  try {
    const label = new Intl.DateTimeFormat('en', { timeZone: effectiveTimeZone(tz), timeZoneName: 'shortOffset' })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (!label || label === 'GMT' || label === 'UTC') return 0;
    const m = /^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(label);
    if (!m) return null;
    const minutes = Number(m[2]) * 60 + Number(m[3] || 0);
    return m[1] === '-' ? -minutes : minutes;
  } catch {
    return null;
  }
}

/**
 * Duration after the preposition بـ (genitive):
 * 60 → "بساعة", 120 → "بساعتين", 180 → "بـ3 ساعات", 210 → "بـ3 ساعات و30 دقيقة", 30 → "بـ30 دقيقة".
 */
export function formatDurationWithBaAr(totalMinutes) {
  const abs = Math.abs(totalMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  let hours = '';
  if (h === 1) hours = 'ساعة';
  else if (h === 2) hours = 'ساعتين';
  else if (h >= 3 && h <= 10) hours = `${h} ساعات`;
  else if (h > 10) hours = `${h} ساعة`;
  const mins = m ? `${m} دقيقة` : '';
  const phrase = [hours, mins].filter(Boolean).join(' و');
  return /^\d/.test(phrase) ? `بـ${phrase}` : `ب${phrase}`;
}

/** Signed compact label for the table cell: "+2", "−1", "+5:30", "0". */
export function formatSignedHours(diffMinutes) {
  if (diffMinutes === 0) return '0';
  const sign = diffMinutes > 0 ? '+' : '−';
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** Relation of the other city to the base city: "تسبقها بساعتين" / "نفس التوقيت". */
export function describeDiffAr(diffMinutes) {
  if (diffMinutes === 0) return 'نفس التوقيت';
  const amount = formatDurationWithBaAr(diffMinutes);
  return diffMinutes > 0 ? `تسبقها ${amount}` : `تتأخر عنها ${amount}`;
}

/** Full sentence naming the base city: "تسبق القاهرة بساعتين" / "نفس توقيت القاهرة". */
export function describeDiffVsCityAr(diffMinutes, cityAr) {
  if (diffMinutes === 0) return `نفس توقيت ${cityAr}`;
  const amount = formatDurationWithBaAr(diffMinutes);
  return diffMinutes > 0 ? `تسبق ${cityAr} ${amount}` : `تتأخر عن ${cityAr} ${amount}`;
}

/** Clock reading in the other city when it is MEETING_HOUR:00 in the base city. */
function meetingTimeAr(diffMinutes) {
  const total = MEETING_HOUR * 60 + diffMinutes;
  const dayShift = Math.floor(total / 1440);
  const inDay = ((total % 1440) + 1440) % 1440;
  const h24 = Math.floor(inDay / 60);
  const mm = inDay % 60;
  let period = 'صباحاً';
  if (h24 >= 12 && h24 < 17) period = 'ظهراً';
  else if (h24 >= 17) period = 'مساءً';
  else if (h24 < 4) period = 'ليلاً';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const time = `${h12}:${String(mm).padStart(2, '0')}`;
  let dayNote = null;
  if (dayShift > 0) dayNote = 'اليوم التالي';
  else if (dayShift < 0) dayNote = 'اليوم السابق';
  return { time, period, dayNote };
}

/** "2026-03-28" → "28 مارس" (calendar date, so formatted in UTC). */
function shortDateAr(iso) {
  try {
    return new Intl.DateTimeFormat('ar-u-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long' })
      .format(new Date(`${iso}T12:00:00Z`));
  } catch {
    return iso;
  }
}

function firstChangeWithin(statusA, statusB, now) {
  const limit = now.getTime() + CHANGE_HORIZON_DAYS * DAY_MS;
  const dates = [statusA?.nextChange, statusB?.nextChange]
    .filter(Boolean)
    .map((c) => ({ ...c, at: Date.parse(`${c.iso}T12:00:00Z`) }))
    .filter((c) => Number.isFinite(c.at) && c.at <= limit)
    .sort((a, b) => a.at - b.at);
  return dates[0] || null;
}

/**
 * Rows for the table. Skips the base city itself and any reference city whose
 * zone matches the base zone and segment.
 * @param {{ timezone: string, nowIso: string, selfSegment?: string }} args
 */
export function buildCityDifferenceRows({ timezone, nowIso, selfSegment }) {
  const now = new Date(nowIso);
  if (!timezone || Number.isNaN(now.getTime())) return [];
  const baseNow = offsetMinutesAt(timezone, now);
  if (baseNow === null) return [];
  const baseStatus = getOffsetStatus(timezone, nowIso);

  const rows = [];
  for (const ref of REFERENCE_CITIES) {
    if (selfSegment && ref.segment === selfSegment) continue;
    const refNow = offsetMinutesAt(ref.tz, now);
    if (refNow === null) continue;
    const diff = refNow - baseNow;

    // Does the difference change soon (DST on either side)?
    let change = null;
    const refStatus = getOffsetStatus(ref.tz, nowIso);
    const next = firstChangeWithin(baseStatus, refStatus, now);
    if (next) {
      const after = new Date(next.at);
      const baseAfter = offsetMinutesAt(timezone, after);
      const refAfter = offsetMinutesAt(ref.tz, after);
      if (baseAfter !== null && refAfter !== null && refAfter - baseAfter !== diff) {
        change = {
          iso: next.iso,
          dateAr: next.dateAr,
          shortDateAr: shortDateAr(next.iso),
          diffAfter: refAfter - baseAfter,
          diffAfterAr: describeDiffAr(refAfter - baseAfter),
          signedAfter: formatSignedHours(refAfter - baseAfter),
        };
      }
    }

    rows.push({
      nameAr: ref.nameAr,
      tz: ref.tz,
      timeNowPath: ref.timeNowPath,
      segment: ref.segment,
      diff,
      diffAr: describeDiffAr(diff),
      signed: formatSignedHours(diff),
      meeting: meetingTimeAr(diff),
      change,
    });
  }
  return rows;
}

// Links the indexed direction when the reverse pair is the one Google indexes (P4).
export function buildPairHref(selfSegment, refSegment) {
  const { from, to } = getPreferredTimeDifferenceDirection(selfSegment, refSegment);
  return buildTimeDifferenceHref(from, to);
}
