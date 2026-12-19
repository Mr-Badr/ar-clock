// src/components/date/DayMonthCalendar.tsx
// One Gregorian month around a day page: every day shows its Hijri day number,
// the page's own day is highlighted, Fridays and Islamic occasions are marked,
// and the month's occasions are listed under the grid. Replaces the generic
// "before you rely on this date" essays on /date/Y/M/D (people browse days;
// a month grid answers "what is the date around this day" at a glance and
// links every neighbouring day).
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildGregorianYearCalendar, type GregorianCalendarMonth } from '@/lib/date-calendar';
import { isSeoIndexableGregorianDate } from '@/lib/seo/date-indexing';

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const WEEKDAYS_AR = ['أح', 'إث', 'ثل', 'أر', 'خم', 'جم', 'سب'];
const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

interface Props {
  year: number;
  month: number;
  selectedDay: number;
  now: Date;
  headingId?: string;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function DayMonthCalendar({ year, month, selectedDay, now, headingId = 'day-month-calendar-heading' }: Props) {
  let monthData: GregorianCalendarMonth | undefined;
  try {
    monthData = buildGregorianYearCalendar(year).months.find((item) => item.month === month);
  } catch {
    monthData = undefined;
  }
  if (!monthData || monthData.days.length === 0) return null;

  const first = monthData.days[0];
  const last = monthData.days[monthData.days.length - 1];
  const hijriSpan = first.hijriMonth === last.hijriMonth
    ? `${HIJRI_MONTHS_AR[first.hijriMonth - 1]} ${first.hijriYear} هـ`
    : `${HIJRI_MONTHS_AR[first.hijriMonth - 1]} – ${HIJRI_MONTHS_AR[last.hijriMonth - 1]} ${last.hijriYear} هـ`;
  const occasions = monthData.days.filter((item) => item.hasEvent && item.eventName);
  const prevMonth = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 };
  const nextMonth = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const showPrev = prevMonth.y >= 1924;
  const showNext = nextMonth.y <= 2077;

  return (
    <section className="date-section" aria-labelledby={headingId}>
      <h2 id={headingId} className="date-section-title">
        تقويم {MONTHS_AR[month - 1]} {year} بالهجري
      </h2>
      <p className="date-month-cal-lead">
        يوافق {hijriSpan}. الرقم الصغير تحت كل يوم هو اليوم الهجري (أم القرى)، واضغط أي يوم لصفحته.
      </p>

      <div className="date-month-panel date-month-panel--single">
        <div className="date-month-header date-month-header--neutral">
          {showPrev ? (
            <Link href={`/date/${prevMonth.y}/${pad(prevMonth.m)}/01`} className="date-month-link date-month-nav" rel="prev" aria-label={`الشهر السابق: ${MONTHS_AR[prevMonth.m - 1]}`}>
              <ChevronRight size={16} aria-hidden="true" />
              {MONTHS_AR[prevMonth.m - 1]}
            </Link>
          ) : <span />}
          <span className="date-month-title">{MONTHS_AR[month - 1]} {year}</span>
          {showNext ? (
            <Link href={`/date/${nextMonth.y}/${pad(nextMonth.m)}/01`} className="date-month-link date-month-nav" rel="next" aria-label={`الشهر التالي: ${MONTHS_AR[nextMonth.m - 1]}`}>
              {MONTHS_AR[nextMonth.m - 1]}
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
            const isFriday = new Date(Date.UTC(year, month - 1, item.day)).getUTCDay() === 5;
            const className = [
              'date-day-link',
              isSelected ? 'date-day-link--today' : '',
              !isSelected && item.hasEvent ? 'date-day-link--event' : '',
              !isSelected && !item.hasEvent && item.isRamadan ? 'date-day-link--ramadan' : '',
              !isSelected && isFriday ? 'date-day-link--friday' : '',
            ].filter(Boolean).join(' ');
            const indexable = isSeoIndexableGregorianDate({ year, month, day: item.day }, now);
            const label = `${item.day} ${MONTHS_AR[month - 1]} يوافق ${item.hijriDay} ${HIJRI_MONTHS_AR[item.hijriMonth - 1]}${item.eventName ? `، ${item.eventName}` : ''}`;
            return (
              <Link
                key={item.day}
                href={`/date/${year}/${pad(month)}/${pad(item.day)}`}
                className={className}
                aria-label={label}
                aria-current={isSelected ? 'date' : undefined}
                rel={indexable ? undefined : 'nofollow'}
              >
                <span className="date-day-main">{item.day}</span>
                <span className="date-day-sub">{item.hijriDay}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {occasions.length > 0 ? (
        <ul className="date-month-occasions">
          {occasions.map((item) => (
            <li key={item.day}>
              <Link href={`/date/${year}/${pad(month)}/${pad(item.day)}`} className="date-month-occasion">
                <span className="date-month-occasion-day">{item.day} {MONTHS_AR[month - 1]}</span>
                <span>{item.eventName}</span>
                <span className="date-month-occasion-hijri">{item.hijriDay} {HIJRI_MONTHS_AR[item.hijriMonth - 1]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
