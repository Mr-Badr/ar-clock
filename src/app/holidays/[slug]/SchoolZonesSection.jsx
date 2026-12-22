import RegionSchoolHolidays from '@/components/holidays/RegionSchoolHolidays';
import { buildSchoolCalendarView } from '@/lib/holidays/school-calendars';

/**
 * Official school holidays by zone on event pages that own a country's
 * "school holidays" query (France: /holidays/school-holidays-france).
 * `year` = the summer that is coming next (from August on, next year's).
 */
const SLUG_TO_COUNTRY = {
  'school-holidays-france': { country: 'france', nameAr: 'فرنسا' },
};

export function hasSchoolZones(slug) {
  return Boolean(SLUG_TO_COUNTRY[slug]);
}

export default function SchoolZonesSection({ slug, nowIso }) {
  const target = SLUG_TO_COUNTRY[slug];
  if (!target) return null;
  const now = new Date(nowIso);
  const year = now.getFullYear() + (now.getMonth() >= 7 ? 1 : 0);
  const view = buildSchoolCalendarView(target.country, now.getTime(), year);
  if (!view?.regions?.length) return null;
  return (
    <RegionSchoolHolidays
      regions={view.regions}
      year={year}
      nowMs={now.getTime()}
      headingId="school-zones-h"
      title={`العطل المدرسية في ${target.nameAr} حسب المنطقة`}
      lead="تنقسم فرنسا إلى ثلاث مناطق للعطل المدرسية. عطلتا الخريف وعيد الميلاد والصيف واحدة للجميع، أما عطلتا الشتاء والربيع فتتناوب عليها المناطق أسبوعاً بعد أسبوع. اعرف منطقتك من مدينتك تحت اسم كل منطقة."
      summerTitle={`العطلة الصيفية ${year}`}
      detailsTitle="كل عطل منطقتك بالتواريخ الرسمية"
      detailsLead="اضغط اسم منطقتك لترى عطلها المدرسية في الأشهر الـ12 القادمة."
      noteAr={view.noteAr}
      source={view.source}
    />
  );
}
