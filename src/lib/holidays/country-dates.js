import { resolveAllHijriEvents } from '@/lib/hijri-resolver';
import { COUNTRY_CALENDAR_CONFIG, COUNTRY_META, getCountryCalendarConfig } from '@/lib/calendar-config';
import {
  COUNTRY_CODES,
  getCountryByCode,
} from '@/lib/events/country-dictionary';
import {
  formatGregorianAr,
  replaceTokens,
} from '@/lib/holidays-engine';
import { getEventMeta } from '@/lib/events';

function formatWeekdayAr(date) {
  try {
    return new Intl.DateTimeFormat('ar', {
      weekday: 'long',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    return '';
  }
}

function resolveAuthorRow(row, tokenContext) {
  if (!row || typeof row !== 'object') return null;
  return {
    ...row,
    country: replaceTokens(row.country || '', tokenContext),
    date: replaceTokens(row.date || '', tokenContext),
    note: replaceTokens(row.note || '', tokenContext),
    method: replaceTokens(row.method || '', tokenContext),
  };
}

/**
 * Countries without their own calendar entry fall back to Umm al-Qura, but that
 * is OUR estimate, not their official calendar: local mosques/authorities there
 * announce on their own (e.g. many European mosques follow Turkey's Diyanet).
 */
function hasOwnCalendarConfig(countryCode) {
  return Boolean(COUNTRY_CALENDAR_CONFIG[String(countryCode || '').toLowerCase()]);
}

function hijriMethodLabel(countryCode) {
  const cfg = getCountryCalendarConfig(countryCode);
  return hasOwnCalendarConfig(countryCode) ? cfg.labelShort : 'أم القرى (تقديري)';
}

function buildHijriNote(countryCode) {
  const cfg = getCountryCalendarConfig(countryCode);
  if (!hasOwnCalendarConfig(countryCode)) {
    return `${hijriMethodLabel(countryCode)} — قد يختلف بيوم حسب إعلان الجهة الدينية المحلية`;
  }
  return cfg.localSighting
    ? `${cfg.labelShort} — قد يختلف بيوم حسب إعلان الرؤية المحلية`
    : `${cfg.labelShort} — تاريخ تقويمي معتمد`;
}

function buildBaseNote(eventType, countryCode) {
  if (eventType === 'hijri') return buildHijriNote(countryCode);
  if (eventType === 'estimated') return 'تاريخ تقديري قابل للتحديث حسب الإعلان الرسمي';
  if (eventType === 'monthly') return 'موعد شهري متكرر وفق الجهة المعتمدة';
  if (eventType === 'quarterly') return 'موعد ربع سنوي متكرر وفق الجهة المعتمدة';
  return 'موعد موحد على جميع الدول المدعومة';
}

function buildBaseRow(event, countryCode, targetDate) {
  const country = getCountryByCode(countryCode);
  if (!country) return null;
  const weekday = formatWeekdayAr(targetDate);
  const dateLabel = formatGregorianAr(targetDate);
  return {
    country: country.nameAr,
    flag: COUNTRY_META[countryCode]?.flag || '',
    code: countryCode,
    date: `${weekday}، ${dateLabel}`,
    note: buildBaseNote(event.type, countryCode),
    method: getCountryCalendarConfig(countryCode).labelShort,
  };
}

async function buildHijriRow(event, countryCode, resolveHijriEvents) {
  const country = getCountryByCode(countryCode);
  if (!country) return null;

  const eventForCountry = {
    ...event,
    _countryCode: countryCode,
    slug: `${event.__canonicalSlug || event.slug}__${countryCode}`,
  };
  const resolved = await resolveHijriEvents([eventForCountry]);
  const calInfo = resolved[eventForCountry.slug];
  const targetIso = calInfo?.isoString || null;
  if (!targetIso) return null;
  const targetDate = new Date(targetIso);
  const weekday = formatWeekdayAr(targetDate);
  const dateLabel = formatGregorianAr(targetDate);

  return {
    country: country.nameAr,
    flag: COUNTRY_META[countryCode]?.flag || '',
    code: countryCode,
    date: `${weekday}، ${dateLabel}`,
    note: buildHijriNote(countryCode),
    method: hijriMethodLabel(countryCode),
  };
}

export async function buildCountryDateRows({
  event,
  targetDate,
  tokenContext = {},
  resolveHijriEvents = resolveAllHijriEvents,
}) {
  const eventMeta = getEventMeta(event.__canonicalSlug || event.slug);
  const countryScope = eventMeta?.countryScope || 'custom';
  const authoredRows = (Array.isArray(event.countryDates) ? event.countryDates : [])
    .map((row) => resolveAuthorRow(row, tokenContext))
    .filter(Boolean);
  const authoredByCode = new Map(
    authoredRows
      .filter((row) => row.code)
      .map((row) => [row.code, row]),
  );

  if (countryScope !== 'all') {
    if (event.type !== 'hijri') return authoredRows;
    if (authoredRows.length > 0) return authoredRows;
    return [];
  }

  const generatedRows = await Promise.all(
    COUNTRY_CODES.map(async (countryCode) => {
      const computed = event.type === 'hijri'
        ? await buildHijriRow(event, countryCode, resolveHijriEvents)
        : buildBaseRow(event, countryCode, targetDate);
      if (!computed) return null;

      const authored = authoredByCode.get(countryCode);
      return authored
        ? {
            ...computed,
            ...authored,
            country: authored.country || computed.country,
            flag: authored.flag || computed.flag,
            code: authored.code || computed.code,
          }
        : computed;
    }),
  );

  return generatedRows.filter(Boolean);
}
