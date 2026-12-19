/**
 * HourConversionTable — server-rendered "if it is H in A, what time is it in B" rows
 * (timeanddate's converter grid). Uses the current offset difference; the DST section below
 * covers upcoming changes.
 *
 * GSC (Sep–Dec 2026) is full of exact-hour questions in both directions: "8 بتوقيت السعودية كم
 * بتوقيت الجزائر", "الساعه 20 بتوقيت تركيا كم بتوقيت مصر". So: the 8 planning hours stay visible,
 * all 24 hours (with 24-hour notation, people type "20") sit in a closed <details> that is still
 * in the HTML, and since the reverse pair URL canonicalises to this page, a worked example and,
 * for non-whole-hour differences, a reverse table answer the other direction too.
 */
import { ChevronDown } from 'lucide-react';

const KEY_HOURS = [6, 8, 9, 12, 15, 17, 20, 22];
const ALL_HOURS = Array.from({ length: 24 }, (_, hour) => hour);

function normalizeMinutes(totalMinutes) {
  return ((totalMinutes % 1440) + 1440) % 1440;
}

function formatHourAr(totalMinutes) {
  const minutesInDay = normalizeMinutes(totalMinutes);
  const h24 = Math.floor(minutesInDay / 60);
  const m = minutesInDay % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const period = h24 < 12 ? 'ص' : 'م';
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function format24(totalMinutes) {
  const minutesInDay = normalizeMinutes(totalMinutes);
  return `${String(Math.floor(minutesInDay / 60)).padStart(2, '0')}:${String(minutesInDay % 60).padStart(2, '0')}`;
}

function dayShiftAr(totalMinutes) {
  if (totalMinutes < 0) return 'اليوم السابق';
  if (totalMinutes >= 1440) return 'اليوم التالي';
  return '';
}

function buildRows(hours, diffMinutes) {
  return hours.map((hour) => {
    const fromMinutes = hour * 60;
    const toMinutes = fromMinutes + diffMinutes;
    return {
      key: hour,
      from: formatHourAr(fromMinutes),
      from24: format24(fromMinutes),
      to: formatHourAr(toMinutes),
      to24: format24(toMinutes),
      shift: dayShiftAr(toMinutes),
    };
  });
}

const NUM = { fontVariantNumeric: 'tabular-nums' };
const MUTED = { color: 'var(--text-muted)', fontSize: 'var(--text-xs)' };
const SUB = { ...MUTED, display: 'block', fontWeight: 'var(--font-normal)', marginTop: '0.125rem' };

function ConversionTable({ fromAr, toAr, rows, caption, show24 = false }) {
  return (
    <div className="table-wrapper">
      <table className="table table--compact">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">في {fromAr}</th>
            <th scope="col">في {toAr}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row" style={{ ...NUM, fontWeight: 'var(--font-semibold)' }}>
                {row.from}
                {show24 ? <span style={SUB}>{row.from24}</span> : null}
              </th>
              <td style={NUM}>
                {row.to}
                {show24 ? (
                  <span style={SUB}>{row.to24}{row.shift ? ` · ${row.shift}` : ''}</span>
                ) : row.shift ? (
                  <span style={MUTED}> ({row.shift})</span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HourConversionTable({ fromAr, toAr, diffMinutes }) {
  if (!Number.isFinite(diffMinutes) || diffMinutes === 0) return null;

  const keyRows = buildRows(KEY_HOURS, diffMinutes);
  const allRows = buildRows(ALL_HOURS, diffMinutes);
  const wholeHours = diffMinutes % 60 === 0;
  const reverseRows = wholeHours ? null : buildRows(ALL_HOURS, -diffMinutes);

  const nineAm = formatHourAr(9 * 60 + diffMinutes);
  const nineShift = dayShiftAr(9 * 60 + diffMinutes);
  const eightPmBack = formatHourAr(20 * 60 - diffMinutes);
  const eightPmBackShift = dayShiftAr(20 * 60 - diffMinutes);

  return (
    <section className="td-section" aria-labelledby="hour-conversion-heading">
      <h2 id="hour-conversion-heading" className="td-h2">
        تحويل الساعات بين {fromAr} و{toAr}
      </h2>
      <p className="text-sm text-secondary leading-relaxed" style={{ marginBottom: 'var(--space-3)' }}>
        إذا كانت الساعة 9 صباحاً في {fromAr} فهي {nineAm} في {toAr}{nineShift ? ` (${nineShift})` : ''}.
        {' '}وإذا كانت الساعة 8 مساءً (20:00) في {toAr} فهي {eightPmBack} في {fromAr}
        {eightPmBackShift ? ` (${eightPmBackShift})` : ''}.
      </p>

      <ConversionTable
        fromAr={fromAr}
        toAr={toAr}
        rows={keyRows}
        caption={`تحويل أهم الساعات من ${fromAr} إلى ${toAr} حسب فرق التوقيت الحالي`}
      />

      <details className="faq-item" style={{ marginTop: 'var(--space-3)' }}>
        <summary className="faq-item__summary">
          <span className="faq-item__question">كل ساعات اليوم (24 ساعة)</span>
          <ChevronDown size={18} className="faq-item__chevron" aria-hidden="true" />
        </summary>
        <div className="faq-item__body">
          <ConversionTable
            fromAr={fromAr}
            toAr={toAr}
            rows={allRows}
            show24
            caption={`تحويل كل ساعات اليوم من ${fromAr} إلى ${toAr}`}
          />
          {reverseRows ? (
            <>
              <p className="text-sm text-secondary leading-relaxed" style={{ margin: 'var(--space-4) 0 var(--space-3)' }}>
                والعكس، من {toAr} إلى {fromAr}:
              </p>
              <ConversionTable
                fromAr={toAr}
                toAr={fromAr}
                rows={reverseRows}
                show24
                caption={`تحويل كل ساعات اليوم من ${toAr} إلى ${fromAr}`}
              />
            </>
          ) : (
            <p className="text-sm text-secondary leading-relaxed" style={{ marginTop: 'var(--space-3)' }}>
              لتحويل ساعة من {toAr} إلى {fromAr}، ابحث عنها في العمود الثاني واقرأ ما يقابلها في العمود الأول.
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
