import RegionSchoolHolidays from '@/components/holidays/RegionSchoolHolidays';
import { formatArabicCount } from '@/lib/arabic-count';
import { KMK_SOURCE } from '@/lib/holidays/germany-states';

/**
 * School-holiday block on a country hub (Germany by state; Netherlands, Belgium,
 * Turkey from school-calendars.js) and the FAQ items it adds. Copy per country,
 * data from the model so every sentence stays true when the year rolls over.
 */
function copyFor(slug, year) {
  switch (slug) {
    case 'germany':
      return {
        headingId: 'de-states-h',
        title: `العطل المدرسية في ألمانيا ${year} حسب الولاية`,
        lead: 'كل ولاية ألمانية تحدد عطلها المدرسية بنفسها، وتتناوب الولايات على العطلة الصيفية حتى لا تزدحم الطرق في أسبوع واحد. لذلك قد يبدأ صيف أطفالك في يونيو أو في أغسطس، حسب الولاية التي تسكن فيها.',
        summerTitle: `العطلة الصيفية ${year}: من يبدأ أولاً؟`,
        detailsTitle: 'كل عطل ولايتك: المدرسية والرسمية',
        detailsLead: 'اضغط اسم ولايتك لترى عطلها المدرسية القادمة والعطل الرسمية الخاصة بها.',
        noteAr:
          'التواريخ كما نشرها مؤتمر وزراء التعليم الألمان (أول يوم عطلة وآخر يوم). بعض الولايات تمنح المدارس أياماً متحركة إضافية تحددها كل مدرسة، وجزر بحر الشمال في ساكسونيا السفلى وجزر سيلت وفور وأمروم وهيلغولاند لها مواعيد صيفية خاصة، فاسأل مدرسة طفلك عنها.',
        source: { url: KMK_SOURCE.url, labelAr: 'جداول KMK الرسمية', extraAr: `بتاريخ ${KMK_SOURCE.standAr}` },
      };
    case 'netherlands':
      return {
        title: `عطلة المدارس في هولندا ${year} حسب المنطقة`,
        lead: 'هولندا مقسمة إلى ثلاث مناطق للعطل المدرسية: الشمال والوسط والجنوب. تتناوب المناطق على العطلة الصيفية وعطلتي الخريف والربيع حتى لا تزدحم الطرق، وعيد الميلاد ومايو موحدان تقريباً. تجد تحت اسم كل منطقة أشهر مدنها.',
        summerTitle: `العطلة الصيفية ${year}: من يبدأ أولاً؟`,
        detailsTitle: 'كل عطل منطقتك',
        detailsLead: 'اضغط اسم منطقتك لترى عطلها المدرسية في الأشهر الـ12 القادمة.',
      };
    case 'belgium':
      return {
        title: `العطل المدرسية في بلجيكا ${year}`,
        lead: 'في بلجيكا رزنامتان مختلفتان: المدارس الفرنكوفونية (والونيا وبروكسل) تبدأ الدراسة نهاية أغسطس وعطلها أطول في الخريف والكرنفال، والمدارس الناطقة بالهولندية (فلاندر) تحافظ على صيف كامل من يوليو إلى أغسطس.',
        summerTitle: `العطلة الصيفية ${year}`,
        detailsTitle: 'عطل مدرسة طفلك',
        detailsLead: 'اختر لغة مدرسة طفلك لترى عطلها القادمة:',
      };
    case 'austria':
      return {
        headingId: 'at-states-h',
        title: `العطل المدرسية في النمسا ${year} حسب الولاية`,
        lead: 'عطل الخريف وعيد الميلاد والفصح والعنصرة واحدة في كل النمسا. ما يختلف بين الولايات التسع أمران: أسبوع عطلة نصف السنة في فبراير، وموعد العطلة الصيفية، إذ تبدأ فيينا والنمسا السفلى وبورغنلاند قبل الولايات الست الأخرى بأسبوع.',
        summerTitle: `العطلة الصيفية ${year}: من يبدأ أولاً؟`,
        detailsTitle: 'كل عطل ولايتك المدرسية',
        detailsLead: 'اضغط اسم ولايتك لترى عطلها في الأشهر الـ12 القادمة، ومعها يوم عيد شفيع الولاية الذي تُغلق فيه المدارس.',
      };
    case 'turkey':
      return {
        title: `العطل المدرسية في تركيا ${year}`,
        lead: 'رزنامة وزارة التربية التركية للعام الدراسي الحالي: متى تبدأ كل عطلة ومتى يعود طفلك إلى المدرسة. المواعيد نفسها في كل الولايات التركية.',
        links: [
          { href: '/holidays/semester-break-turkey', labelAr: 'كم باقي على عطلة نصف العام؟' },
          { href: '/holidays/school-start-turkey', labelAr: 'متى تبدأ الدراسة في تركيا؟' },
        ],
      };
    default:
      return null;
  }
}

function schoolView(model) {
  if (model.germanyStates) return { regions: model.germanyStates.map((s) => ({ ...s, lang: 'de' })), noteAr: null, source: null };
  return model.schoolCalendar;
}

export default function HubSchoolHolidays({ model, hub }) {
  const view = schoolView(model);
  const copy = copyFor(hub.slug, model.year);
  if (!view?.regions?.length || !copy) return null;
  return (
    <RegionSchoolHolidays
      regions={view.regions}
      year={model.year}
      headingId={copy.headingId}
      title={copy.title}
      lead={copy.lead}
      summerTitle={copy.summerTitle}
      detailsTitle={copy.detailsTitle}
      detailsLead={copy.detailsLead}
      noteAr={copy.noteAr ?? view.noteAr}
      source={copy.source ?? view.source}
      links={copy.links}
      nowMs={model.nowMs}
    />
  );
}

/** FAQ items the school block adds; answers are built from the same data. */
export function buildSchoolFaq(model, hub) {
  const view = schoolView(model);
  if (!view?.regions?.length || !copyFor(hub.slug, model.year)) return [];
  const { year } = model;
  const items = [];
  const regions = view.regions;
  const byState = hub.slug === 'germany' || hub.slug === 'austria';

  if (regions.length > 1) {
    const summers = regions.filter((r) => r.summerStart && r.summerAr).sort((a, b) => a.summerStart.localeCompare(b.summerStart));
    if (summers.length > 1) {
      const first = summers[0];
      const last = summers[summers.length - 1];
      const sameStart = first.summerStart === last.summerStart;
      items.push({
        question: `متى العطلة الصيفية في ${hub.nameAr} ${year}؟`,
        answer: sameStart
          ? `تبدأ في التاريخ نفسه في كل ${hub.slug === 'belgium' ? 'المدارس' : 'المناطق'}: ${first.summerAr}. تفاصيل كل منطقة في قسم العطل المدرسية بهذه الصفحة.`
          : `تختلف حسب ${byState ? 'الولاية' : hub.slug === 'belgium' ? 'لغة المدرسة' : 'المنطقة'}: أول من يبدأ ${first.nameAr} (${first.summerAr})، وآخر من يبدأ ${last.nameAr} (${last.summerAr}). تجد موعد ${byState ? 'ولايتك' : 'منطقتك'} في قائمة «العطلة الصيفية ${year}» بهذه الصفحة.`,
      });
    }
  } else {
    for (const kind of ['semester', 'summer']) {
      const period = regions[0].school.find((p) => p.kind === kind);
      if (!period) continue;
      items.push({
        question: `متى ${period.labelAr.replace(/ \(.*\)$/, '')} في ${hub.nameAr} ${year}؟`,
        answer: `${period.end ? `${period.periodAr}، مع عطلتي نهاية الأسبوع قبلها وبعدها` : `${period.periodAr}`}.${period.noteAr ? ` ${period.noteAr}.` : ''}`,
      });
    }
  }

  if (hub.slug === 'austria') {
    // Semester break: group states by the February week they get.
    const groups = new Map();
    for (const region of regions) {
      const sem = region.school.find((p) => p.kind === 'semester');
      if (!sem) continue;
      if (!groups.has(sem.periodAr)) groups.set(sem.periodAr, []);
      groups.get(sem.periodAr).push(region.nameAr);
    }
    if (groups.size) {
      items.push({
        question: `متى عطلة نصف السنة (Semesterferien) في النمسا ${year}؟`,
        answer: `أسبوع واحد في فبراير، يختلف حسب الولاية: ${[...groups].map(([period, names]) => `${names.join(' و')}: ${period}`).join('؛ ')}.`,
      });
    }
  }

  if (model.germanyStates) {
    const states = model.germanyStates;
    const counts = states.map((s) => s.statewideCount);
    const max = Math.max(...counts);
    const min = Math.min(...counts);
    items.push({
      question: `أي ولاية ألمانية فيها أكثر عطل رسمية في ${year}؟`,
      answer: `${states.filter((s) => s.statewideCount === max).map((s) => s.nameAr).join(' و')} (${formatArabicCount(max, 'holiday')} رسمية على مستوى الولاية كلها، دون احتساب عطل تقع يوم أحد دائماً مثل أحد الفصح). وأقلها ${states.filter((s) => s.statewideCount === min).map((s) => s.nameAr).join(' و')} (${formatArabicCount(min, 'holiday')}). العطل التسع الأساسية واحدة في كل ألمانيا، والفرق يأتي من العطل الدينية الخاصة بكل ولاية.`,
    });
  }
  return items;
}
