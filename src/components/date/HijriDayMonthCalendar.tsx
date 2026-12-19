// src/components/date/HijriDayMonthCalendar.tsx
// The Hijri month around a Hijri day page (/date/hijri/Y/M/D): each cell is the
// Hijri day with its Gregorian day underneath, the page's own day highlighted,
// occasions marked and listed. Mirror of DayMonthCalendar for the Hijri side.
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildHijriYearCalendar, type HijriCalendarMonth } from '@/lib/date-calendar';

const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];
const GREGORIAN_MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const WEEKDAYS_AR = ['أح', 'إث', 'ثل', 'أر', 'خم', 'جم', 'سب'];

interface Props {
  year: number;
  month: number;
  selectedDay: number;
  headingId?: string;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function HijriDayMonthCalendar({ year, month, selectedDay, headingId = 'hijri-month-calendar-heading' }: Props) {
  let monthData: HijriCalendarMonth | undefined;
  try {
    monthData = buildHijriYearCalendar(year).months.find((item) => item.month === month);
  } catch {
    monthData = undefined;
  }
  if (!monthData || monthData.days.length === 0) return null;

  const first = monthData.days[0];
  const last = monthData.days[monthData.days.length - 1];
  const gregorianSpan = first.gregorianMonth === last.gregorianMonth
    ? `${GREGORIAN_MONTHS_AR[first.gregorianMonth - 1]} ${first.gregorianYear}`
    : `${first.gregorianDay} ${GREGORIAN_MONTHS_AR[first.gregorianMonth - 1]} – ${last.gregorianDay} ${GREGORIAN_MONTHS_AR[last.gregorianMonth - 1]} ${last.gregorianYear}`;
  const occasions = monthData.days.filter((item) => item.hasEvent && item.eventName);
  const prev = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 };
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const showPrev = prev.y >= 1343;
  const showNext = next.y <= 1500;
  const monthName = HIJRI_MONTHS_AR[month - 1];

  return (
    <section className="date-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="date-section-title">
        تقويم شهر {monthName} {year} هـ بالميلادي
      </h2>
      <p className="date-month-cal-lead">
        شهر {monthName} {year} هـ ({monthData.days.length} يوماً حسب أم القرى) يوافق {gregorianSpan}. الرقم الصغير
        تحت كل يوم هو اليوم الميلادي، واضغط أي يوم لصفحته.
      </p>

      <div className="date-month-panel date-month-panel--single">
        <div className="date-month-header date-month-header--neutral">
          {showPrev ? (
            <Link href={`/date/hijri/${prev.y}/${pad(prev.m)}/01`} className="date-month-link date-month-nav" rel="prev" aria-label={`الشهر السابق: ${HIJRI_MONTHS_AR[prev.m - 1]}`}>
              <ChevronRight size={16} aria-hidden="true" />
              {HIJRI_MONTHS_AR[prev.m - 1]}
            </Link>
          ) : <span />}
          <span className="date-month-title">{monthName} {year} هـ</span>
          {showNext ? (
            <Link href={`/date/hijri/${next.y}/${pad(next.m)}/01`} className="date-month-link date-month-nav" rel="next" aria-label={`الشهر التالي: ${HIJRI_MONTHS_AR[next.m - 1]}`}>
              {HIJRI_MONTHS_AR[next.m - 1]}
              <ChevronLeft size={16} aria-hidden="true" />
            </Link>
          ) : <span />}
        </div>

        <div className="date-weekday-row" aria-hidden="true">
          {WEEKDAYS_AR.map((label, index) => (
            <div key={label} className={index === 5 ? 'date-weekday date-weekday--friday' : 'date-weekday'}>
              {label}
            </div>
          ))}
        </div>

        <div className="date-day-grid date-day-grid--roomy">
          {Array.from({ length: monthData.firstWeekday }).map((_, index) => (
            <div key={`blank-${index}`} className="date-day-spacer" />
          ))}
          {monthData.days.map((item) => {
            const isSelected = item.day === selectedDay;
            const isFriday = new Date(Date.UTC(item.gregorianYear, item.gregorianMonth - 1, item.gregorianDay)).getUTCDay() === 5;
            const className = [
              'date-day-link',
              isSelected ? 'date-day-link--today' : '',
              !isSelected && item.hasEvent ? 'date-day-link--event' : '',
              !isSelected && !item.hasEvent && month === 9 ? 'date-day-link--ramadan' : '',
              !isSelected && isFriday ? 'date-day-link--friday' : '',
            ].filter(Boolean).join(' ');
            const label = `${item.day} ${monthName} يوافق ${item.gregorianDay} ${GREGORIAN_MONTHS_AR[item.gregorianMonth - 1]}${item.eventName ? `، ${item.eventName}` : ''}`;
            return (
              <Link
                key={item.day}
                href={`/date/hijri/${year}/${pad(month)}/${pad(item.day)}`}
                className={className}
                aria-label={label}
                aria-current={isSelected ? 'date' : undefined}
              >
                <span className="date-day-main">{item.day}</span>
                <span className="date-day-sub">{item.gregorianDay}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {occasions.length > 0 ? (
        <ul className="date-month-occasions">
          {occasions.map((item) => (
            <li key={item.day}>
              <Link href={`/date/hijri/${year}/${pad(month)}/${pad(item.day)}`} className="date-month-occasion">
                <span className="date-month-occasion-day">{item.day} {monthName}</span>
                <span>{item.eventName}</span>
                <span className="date-month-occasion-hijri">{item.gregorianDay} {GREGORIAN_MONTHS_AR[item.gregorianMonth - 1]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
