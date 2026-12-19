/**
 * HistoricalTable — Historical dates table for events
 * Shows past and future dates for the event
 */

import { HIJRI_MONTHS_AR } from '@/lib/holidays-engine';
import { convertDate } from '@/lib/date-adapter';

// Real Umm al-Qura Gregorian date for a Hijri occurrence. Falls back to null
// (row shows the approximate Gregorian year only) if conversion fails, e.g.
// day 30 in a 29-day month.
function umalquraDate(hijriYear, month, day) {
  try {
    const c = convertDate({
      date: `${hijriYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      toCalendar: 'gregorian',
      method: 'umalqura',
    });
    return { label: `${c.dayNameAr} ${c.formatted.ar}`, year: c.year };
  } catch {
    return null;
  }
}

export default function HistoricalTable({ event, hijriYear, currentYear, lead = '', sourceNote = '' }) {
  if (event.type !== 'hijri') return null;
  // hijriYear is the Hijri year of the UPCOMING occurrence (not the current
  // Gregorian year), so each row is converted on its own rather than paired
  // with currentYear, which was off by one year for much of the calendar.
  const buildRow = (hy, note, fallbackYear) => {
    const d = umalquraDate(hy, event.hijriMonth, event.hijriDay);
    return { year: `${hy} هـ`, gregorian: d ? d.label : `${fallbackYear}م تقريباً`, note };
  };
  const rows = event.historicalDates || [
    buildRow(hijriYear - 1, 'الموعد السابق', currentYear - 1),
    buildRow(hijriYear, 'الموعد القادم', currentYear),
    buildRow(hijriYear + 1, 'بعده بسنة (~11 يوماً أبكر)', currentYear + 1),
  ];
  const isCurrent = (r) => r.note === 'الموعد القادم' || r.note?.includes('الحالية');
  return (
    <section style={{ marginTop: 'var(--space-8)' }} aria-labelledby="hist-h">
      <h2 id="hist-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>
        مواعيد السنوات المتعاقبة: {event.name}
      </h2>
      {lead ? (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
          {lead}
        </p>
      ) : null}
      <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-default)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }} dir="rtl">
          <caption className="sr-only">تواريخ {event.name} لعدة سنوات</caption>
          <thead>
            <tr style={{ background: 'var(--bg-surface-3)', borderBottom: '1px solid var(--border-default)' }}>
              {['التاريخ الهجري', 'الميلادي (أم القرى)', 'ملاحظة'].map(h => (
                <th key={h} scope="col" style={{ padding: 'var(--space-3) var(--space-4)', textAlign: 'right', fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.year} style={{
                background: isCurrent(r) ? 'var(--accent-soft)' : i % 2 === 0 ? 'var(--bg-surface-2)' : 'var(--bg-surface-3)',
                borderBottom: '1px solid var(--border-subtle)',
                fontWeight: isCurrent(r) ? 'var(--font-semibold)' : 'var(--font-regular)',
              }}>
                <td style={{ padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{event.hijriDay} {HIJRI_MONTHS_AR[event.hijriMonth]} {r.year}</td>
                <td style={{ padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{r.gregorian}</td>
                <td style={{ padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--text-xs)' }}>
                  {isCurrent(r) ? <span className="badge badge-accent">{r.note}</span> : <span style={{ color: 'var(--text-muted)' }}>{r.note}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sourceNote ? (
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-2)' }}>
          {sourceNote}
        </p>
      ) : null}
    </section>
  );
}
