/**
 * CountryTable — event dates by country, grouped.
 *
 * Most countries share the same date and method, so a 50-row table repeated
 * the same cells 50 times (≈6,000px on a phone). Here each date appears once,
 * then one row per announcing method with the countries that follow it.
 * Every country name and date stays in the server-rendered HTML; method rows
 * longer than VISIBLE_PER_ROW tuck the rest into a native <details>.
 */

import CountryFlag from '@/components/shared/CountryFlag';
import styles from './CountryTable.module.css';

const VISIBLE_PER_ROW = 12;

function splitNote(row) {
  const note = String(row.note || '').trim();
  const sep = note.indexOf(' — ');
  if (sep === -1) return { method: row.method || note, caveat: row.method ? note : '' };
  return { method: note.slice(0, sep).trim(), caveat: note.slice(sep + 3).trim() };
}

/** date → methods → countries, all in first-appearance order. */
function groupRows(countryDates) {
  const byDate = new Map();
  countryDates.forEach((row) => {
    if (!row?.country) return;
    const { method, caveat } = splitNote(row);
    if (!byDate.has(row.date)) byDate.set(row.date, { date: row.date, methods: new Map() });
    const methods = byDate.get(row.date).methods;
    const key = `${method}||${caveat}`;
    if (!methods.has(key)) methods.set(key, { key, method, caveat, rows: [] });
    methods.get(key).rows.push(row);
  });
  return [...byDate.values()].map((d) => ({ date: d.date, methods: [...d.methods.values()] }));
}

function countDates(n) {
  if (n === 2) return 'موعدين متوقعين';
  if (n <= 10) return `${n} مواعيد متوقعة`;
  return `${n} موعداً متوقعاً`;
}

function moreLabel(n) {
  if (n === 1) return 'عرض دولة أخرى';
  if (n === 2) return 'عرض دولتين أخريين';
  if (n <= 10) return `عرض ${n} دول أخرى`;
  return `عرض ${n} دولة أخرى`;
}

function CountryChip({ row }) {
  return (
    <li className={styles.chip}>
      <CountryFlag code={row.code} />
      <span>{row.country}</span>
    </li>
  );
}

export default function CountryTable({ title, event, countryDates }) {
  if (!countryDates?.length) return null;
  const displayTitle = title || event.name;
  const dateGroups = groupRows(countryDates);
  if (dateGroups.length === 0) return null;

  const isHijri = event?.type === 'hijri';
  const summary = dateGroups.length === 1
    ? (isHijri
      ? `الموعد المتوقع واحد في كل الدول المدرجة: ${dateGroups[0].date}. ما يختلف هو الجهة التي تعلنه، ولهذا قد يختلف يوماً في بعض الدول.`
      : `الموعد واحد في كل الدول المدرجة: ${dateGroups[0].date}.`)
    : `تتوزع الدول المدرجة على ${countDates(dateGroups.length)}، حسب الجهة التي تعلن الموعد في كل بلد.`;

  return (
    <section className={styles.section} aria-labelledby="country-h">
      <h2 id="country-h" className={styles.title}>
        مواعيد {displayTitle} حسب الدولة
      </h2>
      <p className={styles.summary}>{summary}</p>

      <div className={styles.dates}>
        {dateGroups.map((dateGroup) => (
          <section key={dateGroup.date} className={styles.dateGroup} aria-label={dateGroup.date}>
            <h3 className={styles.date}>{dateGroup.date}</h3>
            <ul className={styles.methods}>
              {dateGroup.methods.map((group) => {
                const visible = group.rows.slice(0, VISIBLE_PER_ROW);
                const hidden = group.rows.slice(VISIBLE_PER_ROW);
                return (
                  <li key={group.key} className={styles.methodRow}>
                    <p className={styles.meta}>
                      <span className={styles.method}>{group.method}</span>
                      {group.caveat && <span className={styles.caveat}>{group.caveat}</span>}
                    </p>
                    <ul className={styles.chips} aria-label={`الدول التي تتبع ${group.method}`}>
                      {visible.map((row) => <CountryChip key={row.code || row.country} row={row} />)}
                    </ul>
                    {hidden.length > 0 && (
                      <details className={styles.more}>
                        <summary className={styles.moreSummary}>{moreLabel(hidden.length)}</summary>
                        <ul className={styles.chips}>
                          {hidden.map((row) => <CountryChip key={row.code || row.country} row={row} />)}
                        </ul>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
