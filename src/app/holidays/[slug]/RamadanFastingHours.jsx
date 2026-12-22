import { getRamadanFastingHours } from '@/lib/holidays/ramadan-fasting-hours';
import { formatMinutesAr } from '@/lib/imsakiyaEngine';
import { DurationBars } from '@/components/holidays/HolidayVisuals';

const GROUPS = [
  { id: 'arab', title: 'المدن العربية' },
  { id: 'world', title: 'تركيا وأوروبا وأمريكا الشمالية' },
];

/**
 * "كم ساعة الصيام في رمضان؟" — fasting length on day 1 and the last day for
 * 20 cities, each row linking to that city's imsakiya (same engine and method).
 */
/** "آخر يوم (29): 13 ساعة و8 دقائق (أطول بمقدار 31 دقيقة)" — one short line under each bar. */
function changeSentence(first, last, dayCount) {
  const diff = last - first;
  const change = diff === 0 ? 'بلا تغيير' : `${diff > 0 ? 'أطول' : 'أقصر'} بمقدار ${formatMinutesAr(Math.abs(diff))}`;
  return `آخر يوم (${dayCount}): ${formatMinutesAr(last)} (${change})`;
}

export default async function RamadanFastingHours({ hijriYear, gregorianYear }) {
  const data = await getRamadanFastingHours(hijriYear);
  if (!data) return null;

  const sorted = [...data.rows].sort((a, b) => a.firstDayMinutes - b.firstDayMinutes);
  const shortest = sorted[0];
  const longest = sorted[sorted.length - 1];
  const allGrow = data.rows.every((row) => row.lastDayMinutes > row.firstDayMinutes);
  // One shared scale for both groups so bar lengths compare across cities.
  const longestFirstDay = Math.max(...data.rows.map((row) => row.firstDayMinutes));

  return (
    <section style={{ marginTop: 'var(--space-10)', marginBottom: 'var(--space-8)' }} aria-labelledby="fasting-hours-h">
      <h2 id="fasting-hours-h" style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--font-bold)', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
        كم ساعة الصيام في رمضان {gregorianYear}؟
      </h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
        من الفجر إلى المغرب في أول يوم: أقصر صيام في {shortest.nameAr} ({formatMinutesAr(shortest.firstDayMinutes)})،
        وأطوله في {longest.nameAr} ({formatMinutesAr(longest.firstDayMinutes)}).
        {allGrow ? ` ويطول الصيام مع تقدم الشهر في كل هذه المدن لأن النهار يطول بعد الشتاء.` : ''}
        {' '}الشريط يمثّل طول الصيام في أول يوم، وتحته كم يتغيّر حتى آخر يوم. اضغط اسم مدينتك لترى إمساكيتها كاملة يوماً بيوم.
      </p>

      {GROUPS.map((group) => {
        const rows = data.rows.filter((row) => row.group === group.id);
        if (!rows.length) return null;
        return (
          <DurationBars
            key={group.id}
            caption={group.title}
            max={longestFirstDay}
            rows={rows.map((row) => ({
              key: row.key,
              label: row.nameAr,
              href: row.href,
              value: row.firstDayMinutes,
              valueText: formatMinutesAr(row.firstDayMinutes),
              sub: changeSentence(row.firstDayMinutes, row.lastDayMinutes, data.dayCount),
            }))}
          />
        );
      })}

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: 'var(--leading-relaxed)', margin: 0 }}>
        محسوبة بطريقة الحساب المعتمدة في كل دولة، وهي نفس أرقام إمساكية المدينة. قد تختلف دقيقة أو دقيقتين عن تقويم مسجدك المحلي.
      </p>
    </section>
  );
}
