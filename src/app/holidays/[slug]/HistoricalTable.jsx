/**
 * HistoricalTable — the event's date across consecutive Hijri years
 * (previous, upcoming, the one after), rendered with the shared holiday
 * row (date tile + Hijri date + Gregorian date + status chip).
 */

import { EventList, EventRow, StatusChip } from '@/components/holidays/HolidayVisuals';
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
    const iso = c.year && c.month && c.day
      ? `${c.year}-${String(c.month).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`
      : null;
    return { label: `${c.dayNameAr} ${c.formatted.ar}`, year: c.year, iso, weekday: c.dayNameAr };
  } catch {
    return null;
  }
}

export default function HistoricalTable({ event, hijriYear, currentYear, lead = '', sourceNote = '' }) {
  if (event.type !== 'hijri') return null;
  // hijriYear is the Hijri year of the UPCOMING occurrence (not the current
  // Gregorian year), so each row is converted on its own rather than paired
  // with currentYear, which was off by one year for much of the calendar.
  const buildRow = (hy, note, fallbackYear, tone) => {
    const d = umalquraDate(hy, event.hijriMonth, event.hijriDay);
    return { year: `${hy} هـ`, gregorian: d ? d.label : `${fallbackYear}م تقريباً`, iso: d?.iso ?? null, note, tone };
  };
  const rows = event.historicalDates || [
    buildRow(hijriYear - 1, 'الموعد السابق', currentYear - 1, 'passed'),
    buildRow(hijriYear, 'الموعد القادم', currentYear, 'next'),
    buildRow(hijriYear + 1, 'بعده بسنة (~11 يوماً أبكر)', currentYear + 1, 'default'),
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
      <EventList framed>
        {rows.map((r) => {
          const current = isCurrent(r);
          const tone = current ? 'next' : r.tone || 'default';
          return (
            <EventRow
              key={r.year}
              passed={tone === 'passed'}
              tile={r.iso ? { iso: r.iso, tone } : { day: '—', month: '' }}
              name={`${event.hijriDay} ${HIJRI_MONTHS_AR[event.hijriMonth]} ${r.year}`}
              sub={r.gregorian}
              chips={[r.note ? <StatusChip tone={current ? 'next' : 'info'}>{r.note}</StatusChip> : null]}
            />
          );
        })}
      </EventList>
      {sourceNote ? (
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-2)' }}>
          {sourceNote}
        </p>
      ) : null}
    </section>
  );
}
