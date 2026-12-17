/**
 * lib/hijri-country-offsets.js
 *
 * Officially ANNOUNCED Hijri month starts that differ from Umm al-Qura.
 *
 * The resolver computes every country with Umm al-Qura. Once a country's
 * religious authority announces a month start (after moon sighting) and it
 * differs, record it here so every day of that month shifts for that country
 * (e.g. 27 Rajab / Isra & Mi'raj).
 *
 * Rules:
 * - Only official announcements, never predictions. Each entry cites its source.
 * - Key: `${hijriYear}-${month}` (month 1–12). Value: days to add to Umm al-Qura.
 * - Next months are NOT inferred: a month that started a day late can still end
 *   on the same day as Umm al-Qura (29 vs 30 days). Add each month separately.
 */

export const HIJRI_COUNTRY_OFFSETS = Object.freeze({
  ma: Object.freeze({
    // 1 Rajab 1448 = Fri 11 Dec 2026 (Umm al-Qura: Thu 10 Dec).
    // Source: Ministry of Habous and Islamic Affairs, https://www.habous.gov.ma/
    // ("فاتح رجب 1448 هـ: الجمعة 11 دجنبر 2026م"), checked 2026-12-15.
    '1448-7': 1,
  }),
});

/** Days to add to the Umm al-Qura date for `countryCode` in Hijri `year`/`month`. */
export function getHijriCountryOffset(countryCode, year, month) {
  const table = HIJRI_COUNTRY_OFFSETS[String(countryCode || '').toLowerCase()];
  if (!table) return 0;
  return table[`${year}-${month}`] || 0;
}

/** Shift an ISO calendar date (YYYY-MM-DD) by whole days, timezone-safe. */
export function shiftIsoDate(iso, days) {
  if (!days) return iso;
  const t = Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}
