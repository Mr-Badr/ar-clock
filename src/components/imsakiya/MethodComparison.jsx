/**
 * Server Component: how Fajr (and so the fasting length) changes with the
 * calculation method mosques actually use in a diaspora country. Answers the
 * #1 doubt on European imsakiya pages: "why does my mosque say a different time?"
 *
 * Only for countries with no single national method (Europe, North America,
 * Australia). Same engine as the main table; the page's own method is row 1.
 * Diyanet is not listed: its Fajr angle is 18°, the same as MWL, so it adds no row.
 */
import { calculatePrayerTimes } from '@/lib/prayerEngine';
import { formatTimeAr } from '@/lib/imsakiyaEngine';

const MWL = { id: 'mwl', labelAr: 'رابطة العالم الإسلامي', noteAr: 'زاوية 18°', method: 'MuslimWorldLeague' };
const ISNA = { id: 'isna', labelAr: 'ISNA', noteAr: 'أمريكا الشمالية، 15°', method: 'NorthAmerica' };
const MOONSIGHTING = { id: 'msc', labelAr: 'لجنة رؤية الهلال', noteAr: '18° مع تعديل موسمي', method: 'MoonsightingCommittee' };
const ANGLE_12 = { id: 'a12', labelAr: 'زاوية 12°', noteAr: 'شائعة في مساجد فرنسا', angles: { fajrAngle: 12, ishaAngle: 12 } };

const OPTIONS_BY_COUNTRY = {
  FR: [MWL, ANGLE_12, ISNA],
  BE: [MWL, ISNA, MOONSIGHTING],
  DE: [MWL, ISNA, MOONSIGHTING],
  AT: [MWL, ISNA, MOONSIGHTING],
  CH: [MWL, ISNA, MOONSIGHTING],
  NL: [MWL, ISNA, MOONSIGHTING],
  DK: [MWL, ISNA, MOONSIGHTING],
  SE: [MWL, ISNA, MOONSIGHTING],
  NO: [MWL, ISNA, MOONSIGHTING],
  FI: [MWL, ISNA, MOONSIGHTING],
  IT: [MWL, ISNA, MOONSIGHTING],
  ES: [MWL, ISNA, MOONSIGHTING],
  GB: [MOONSIGHTING, MWL, ISNA],
  IE: [MOONSIGHTING, MWL, ISNA],
  US: [ISNA, MWL, MOONSIGHTING],
  CA: [ISNA, MWL, MOONSIGHTING],
  AU: [MWL, ISNA, MOONSIGHTING],
};

export function hasMethodComparison(countryCode) {
  return Boolean(OPTIONS_BY_COUNTRY[String(countryCode || '').toUpperCase()]);
}

function computeDay(city, day, option) {
  const date = new Date(Date.UTC(day.gregYear, day.gregMonth - 1, day.gregDay, 12));
  const t = calculatePrayerTimes({
    lat: city.lat,
    lon: city.lon,
    timezone: city.timezone,
    date,
    countryCode: city.country_code,
    method: option.method,
    angles: option.angles,
    cacheKey: `imsakiya-compare::${city.lat}::${city.lon}::${option.id}`,
  });
  if (!t?.fajr || !t?.maghrib) return null;
  return {
    fajrAr: formatTimeAr(t.fajr, city.timezone),
    fastMinutes: Math.round((new Date(t.maghrib) - new Date(t.fajr)) / 60000),
  };
}

function hm(minutes) {
  return Number.isFinite(minutes) ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}` : '—';
}

export default function MethodComparison({ city, cityAr, countryAr, days, pageMethodLabel }) {
  const code = String(city?.country_code || '').toUpperCase();
  const options = OPTIONS_BY_COUNTRY[code];
  if (!options || !Array.isArray(days) || days.length < 2) return null;
  const first = days[0];
  const last = days[days.length - 1];

  // Row 1 = what the table above uses (the country default), then the alternatives.
  const pageRow = {
    id: 'page',
    labelAr: pageMethodLabel || 'طريقة هذه الصفحة',
    noteAr: 'طريقة الجدول أعلاه',
    firstFajr: first.suhoorAr,
    lastFajr: last.suhoorAr,
    firstFast: first.fastingMinutes,
    isPage: true,
  };
  const rows = [pageRow];
  for (const option of options) {
    const a = computeDay(city, first, option);
    const b = computeDay(city, last, option);
    if (!a || !b) continue;
    // Skip an alternative that gives the page's own times (same preset).
    if (a.fajrAr === pageRow.firstFajr && b.fajrAr === pageRow.lastFajr) continue;
    rows.push({ id: option.id, labelAr: option.labelAr, noteAr: option.noteAr, firstFajr: a.fajrAr, lastFajr: b.fajrAr, firstFast: a.fastMinutes });
  }
  if (rows.length < 2) return null;

  const fasts = rows.map((r) => r.firstFast).filter(Number.isFinite);
  const spread = fasts.length ? Math.max(...fasts) - Math.min(...fasts) : 0;

  return (
    <section className="date-section max-w-3xl" aria-labelledby="imsakiya-methods-heading">
      <h2 id="imsakiya-methods-heading" className="date-section-title">
        لماذا يختلف وقت الفجر في {cityAr} بين المساجد؟
      </h2>
      <p className="date-editorial-copy">
        الفرق سببه زاوية الفجر وحدها: كلما صغرت الزاوية تأخر الفجر وقصر صيامك. ومساجد {countryAr} لا تتبع طريقة واحدة
        {spread >= 5 ? `، لذلك يصل الفرق في أول يوم من رمضان إلى ${spread} دقيقة` : ''}. اسأل مسجدك عن طريقته، ثم اعتمد السطر المطابق لها.
      </p>
      <div className="table-wrapper" dir="rtl">
        <table className="table table--compact">
          <caption className="sr-only">وقت الفجر وساعات الصيام في أول يوم من رمضان في {cityAr} حسب طريقة الحساب</caption>
          <thead>
            <tr>
              <th scope="col">الطريقة</th>
              <th scope="col">الفجر<span className="block text-xs font-normal" style={{ color: 'var(--text-muted)' }}>أول يوم</span></th>
              <th scope="col" aria-label="ساعات الصيام في أول يوم">الصيام<span className="block text-xs font-normal" style={{ color: 'var(--text-muted)' }}>س:د</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} aria-current={row.isPage ? 'true' : undefined}>
                <th scope="row" className={row.isPage ? 'td-accent' : undefined} style={{ fontWeight: 'var(--font-semibold)', whiteSpace: 'normal', minWidth: '7.5rem' }}>
                  {row.labelAr}
                  <span className="block text-xs font-normal" style={{ color: 'var(--text-muted)' }}>{row.noteAr}</span>
                </th>
                <td className={row.isPage ? 'td-accent' : undefined}>{row.firstFajr}</td>
                <td className={row.isPage ? 'td-accent' : undefined}><bdi dir="ltr">{hm(row.firstFast)}</bdi></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
