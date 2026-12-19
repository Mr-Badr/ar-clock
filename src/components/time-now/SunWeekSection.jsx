/**
 * Server Component: sunrise, sunset and day length for a place over the next
 * seven local days, plus today's change and the year's longest/shortest day.
 * Data from src/lib/sun-times.js (true sunrise/sunset, not Maghrib).
 */
export default function SunWeekSection({ placeAr, outlook, headingId, titleClassName, copyClassName, headClassName }) {
  if (!outlook?.rows?.length) return null;
  const { today, rows, trendAr, longest, shortest } = outlook;
  const polar = Boolean(today.polar);

  return (
    <div>
      <div className={headClassName}>
        <h2 id={headingId} className={titleClassName}>
          الشروق والغروب في {placeAr} هذا الأسبوع
        </h2>
        <p className={copyClassName}>
          {polar ? (
            <>{placeAr} اليوم في {today.dayLengthLabel}، والشمس تبلغ أعلى نقطة لها عند <bdi dir="ltr">{today.noonLabel}</bdi>. </>
          ) : (
            <>
              تشرق الشمس اليوم في {placeAr} عند <bdi dir="ltr">{today.sunriseLabel}</bdi> وتغرب عند{' '}
              <bdi dir="ltr">{today.sunsetLabel}</bdi>، فيكون طول النهار {today.dayLengthLabel}. {trendAr}{' '}
            </>
          )}
          أطول نهار في السنة يكون حول {longest.dateAr} ({longest.dayLengthLabel})، وأقصره حول {shortest.dateAr} ({shortest.dayLengthLabel}).
        </p>
      </div>

      <div className="table-wrapper" dir="rtl">
        <table className="table table--compact">
          <caption className="sr-only">
            مواعيد شروق الشمس وغروبها وطول النهار في {placeAr} لسبعة أيام بالتوقيت المحلي
          </caption>
          <thead>
            <tr>
              <th scope="col">اليوم</th>
              <th scope="col">الشروق</th>
              <th scope="col">الغروب</th>
              <th scope="col" aria-label="طول النهار بالساعات والدقائق">النهار<span className="block text-xs font-normal" style={{ color: 'var(--text-muted)' }}>س:د</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const cell = index === 0 ? 'td-accent' : undefined;
              return (
                <tr key={row.isoDate} aria-current={index === 0 ? 'date' : undefined}>
                  <td className={cell}>
                    <span className="whitespace-nowrap">{index === 0 ? 'اليوم' : row.weekdayAr}</span>
                    <span className="block text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>{row.dateAr}</span>
                  </td>
                  <td className={cell}><bdi dir="ltr">{row.sunriseLabel || '—'}</bdi></td>
                  <td className={cell}><bdi dir="ltr">{row.sunsetLabel || '—'}</bdi></td>
                  <td className={cell}><bdi dir="ltr" aria-label={row.dayLengthLabel}>{row.dayLengthClock}</bdi></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
