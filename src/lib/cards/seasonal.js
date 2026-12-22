// Seasonal default occasion for the /cards hub card maker. Browser-only input (the date comes
// from the caller, never from server render), pure function so tests can import it.
// Windows: the run-up to each occasion plus a few days after it, when people send cards.

const HIJRI_PARTS = (() => {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric' });
  } catch {
    return null;
  }
})();

/** { month, day } in the Umm al-Qura calendar, or null when Intl lacks it. */
export function hijriMonthDay(date) {
  if (!HIJRI_PARTS) return null;
  const parts = HIJRI_PARTS.formatToParts(date);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);
  return Number.isInteger(month) && Number.isInteger(day) ? { month, day } : null;
}

/**
 * pickSeasonalOccasion(date, allowedIds) → occasion id, or null (keep the server default).
 *  - Eid al-Fitr: 15 Ramadan → 7 Shawwal · Eid al-Adha: 25 Dhu al-Qa'dah → 13 Dhu al-Hijjah
 *  - New year: 15 Dec → 7 Jan · Teachers' day: 25 Sep → 6 Oct · Graduation: June–July
 */
export function pickSeasonalOccasion(date, allowedIds = []) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const allowed = (id) => (allowedIds.length === 0 || allowedIds.includes(id) ? id : null);
  const h = hijriMonthDay(date);
  if (h) {
    if ((h.month === 9 && h.day >= 15) || (h.month === 10 && h.day <= 7)) return allowed('eid-al-fitr');
    if ((h.month === 11 && h.day >= 25) || (h.month === 12 && h.day <= 13)) return allowed('eid-al-adha');
  }
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if ((m === 12 && d >= 15) || (m === 1 && d <= 7)) return allowed('new-year');
  if ((m === 9 && d >= 25) || (m === 10 && d <= 6)) return allowed('teacher');
  if (m === 6 || m === 7) return allowed('graduation');
  return null;
}
