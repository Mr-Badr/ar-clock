import RegionPublicHolidays from '@/components/holidays/RegionPublicHolidays';
import { formatArabicCount } from '@/lib/arabic-count';
import { CANADA_SOURCES, getCanadaCommonHolidays, getCanadaRegionsFor } from '@/lib/holidays/canada-provinces';

/**
 * Canada hub: statutory holidays by province/territory and the FAQ items built
 * from the same data (canada-provinces.js), so every sentence stays true when
 * the year rolls over.
 */
function joinAr(names) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join('، ')} و${names[names.length - 1]}`;
}

function extremes(regions) {
  const provinces = regions.filter((r) => !r.federal);
  const counts = provinces.map((r) => r.count);
  const max = Math.max(...counts);
  const min = Math.min(...counts);
  return {
    max,
    min,
    maxNames: provinces.filter((r) => r.count === max).map((r) => r.nameAr),
    minNames: provinces.filter((r) => r.count === min).map((r) => r.nameAr),
  };
}

export default function HubCanadaProvinces({ model }) {
  const regions = model.canadaProvinces;
  if (!regions?.length) return null;
  const { year } = model;
  const { max, min, maxNames, minNames } = extremes(regions);
  const common = getCanadaCommonHolidays();
  return (
    <RegionPublicHolidays
      regions={regions}
      year={year}
      headingId="ca-provinces-h"
      title={`العطل الرسمية في كندا ${year} حسب المقاطعة`}
      lead={`لا توجد في كندا قائمة عطل واحدة: قانون العمل في كل مقاطعة يحدد عطلها المدفوعة، فيتراوح عددها بين ${formatArabicCount(min, 'holiday')} في ${joinAr(minNames)} و${formatArabicCount(max, 'holiday')} في ${joinAr(maxNames)}. ${formatArabicCount(common.length, 'holiday')} فقط مشتركة في كل كندا: ${joinAr(common.map((h) => h.nameAr))}. يوم إجازتك الفعلي تحدده مقاطعتك، أو القانون الفدرالي إذا كنت تعمل في بنك أو شركة طيران أو اتصالات.`}
      countTitle="كم عطلة رسمية في كل مقاطعة؟"
      detailsTitle="عطل مقاطعتك بالتاريخ"
      detailsLead={`اضغط اسم مقاطعتك لترى عطلها الرسمية في ${year} باليوم والتاريخ، وما ليس عطلة رسمية فيها.`}
      noteAr="هذه العطل المدفوعة التي يفرضها قانون العمل. المدارس والدوائر الحكومية وعقود النقابات قد تمنح أياماً إضافية، وإذا وقعت العطلة في يوم إجازتك الأسبوعية فقواعد التعويض تختلف من مقاطعة لأخرى."
      sources={CANADA_SOURCES}
      nowMs={model.nowMs}
    />
  );
}

/** FAQ items the province block adds; answers come from the same data. */
export function buildCanadaProvincesFaq(model) {
  const regions = model.canadaProvinces;
  if (!regions?.length) return [];
  const { year } = model;
  const items = [];

  for (const code of ['ON', 'QC', 'AB']) {
    const region = regions.find((r) => r.code === code);
    if (!region) continue;
    items.push({
      question: `ما هي العطل الرسمية في ${region.nameAr} ${year}؟`,
      answer: `${formatArabicCount(region.count, 'holiday')} مدفوعة: ${region.holidays.map((h) => `${h.nameAr} (${h.dateAr})`).join('، ')}.${region.notStatutory.length ? ` وليست عطلاً رسمية فيها: ${region.notStatutory.join('، ')}.` : ''}`,
    });
  }

  const boxing = getCanadaRegionsFor('boxing-day').map((r) => r.nameAr);
  items.push({
    question: 'هل بوكسينغ داي (26 ديسمبر) عطلة رسمية في كندا؟',
    answer: `فقط في ${joinAr(boxing)}، ولموظفي القطاعات الفدرالية (البنوك والطيران والاتصالات) في كل كندا. في بقية المقاطعات يبقى يوماً عادياً في القانون، وكثير من أصحاب العمل والمدارس يمنحونه إجازة باختيارهم.`,
  });

  const remembrance = getCanadaRegionsFor('remembrance-day');
  const withoutRemembrance = regions.filter((r) => !r.federal && !remembrance.some((x) => x.code === r.code)).map((r) => r.nameAr);
  items.push({
    question: 'هل يوم الذكرى (11 نوفمبر) عطلة رسمية في كل كندا؟',
    answer: `لا. هو عطلة مدفوعة في ${remembrance.length} من المقاطعات والأقاليم الـ13 وللقطاعات الفدرالية، لكنه ليس كذلك في ${joinAr(withoutRemembrance)}.`,
  });
  return items;
}
