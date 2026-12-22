/**
 * Canada by province/territory: statutory (paid general) holidays under each
 * jurisdiction's employment-standards law, plus the federal list (Canada
 * Labour Code) for federally regulated workplaces. Rule-based: valid for any
 * year, no API, no yearly upkeep unless a legislature adds a holiday.
 *
 * Checked 2026-12-20 against official pages / statutes:
 * - ON: ontario.ca ESA guide "Ontario has nine public holidays".
 * - QC: CNESST "Statutory holidays": 8, Good Friday OR Easter Monday (employer's
 *   choice), Monday before 25 May, 24 June, 1 July (2 July when 1 July is a Sunday).
 * - BC: gov.bc.ca statutory holidays (11; Easter Monday and Boxing Day are not).
 * - AB: alberta.ca general holidays (9; Canada Day moves to 2 July when Sunday;
 *   Heritage Day, Easter Monday, 30 Sept, Boxing Day optional only).
 * - MB: gov.mb.ca fact sheet (9 incl. Orange Shirt Day 30 Sept; Remembrance Day
 *   not a general holiday but has business-closing rules).
 * - SK: saskatchewan.ca, 10 public holidays incl. Saskatchewan Day (1st Mon Aug).
 * - NS: novascotia.ca, 6 paid holidays incl. Heritage Day (3rd Mon Feb).
 * - NB: gnb.ca, 8 incl. Family Day and New Brunswick Day.
 * - PE: Employment Standards Act, 8 incl. Islander Day, 30 Sept, Remembrance Day.
 * - NL: Labour Standards Act, 6 (Remembrance Day added 2002).
 * - YT: yukon.ca, 11 incl. National Indigenous Peoples Day, Discovery Day (3rd Mon Aug), 30 Sept.
 * - NT: ece.gov.nt.ca FAQ, 11 incl. 21 June, first Monday in August, 30 Sept (2022).
 * - NU: Labour Standards Act, 11 incl. Nunavut Day 9 July, first Monday in August, 30 Sept.
 * - FED: Canada Labour Code s.166, 10 incl. 30 Sept and Boxing Day.
 */

export const CANADA_SOURCES = [
  { url: 'https://www.canada.ca/en/services/jobs/workplace/federal-labour-standards/vacations-holidays.html', labelAr: 'قانون العمل الكندي (الحكومة الفدرالية)' },
  { url: 'https://www.ontario.ca/document/your-guide-employment-standards-act-0/public-holidays', labelAr: 'أونتاريو' },
  { url: 'https://www.cnesst.gouv.qc.ca/en/working-conditions/leave/statutory-holidays/statutory-holidays', labelAr: 'كيبك (CNESST)' },
  { url: 'https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/statutory-holidays', labelAr: 'كولومبيا البريطانية' },
  { url: 'https://www.alberta.ca/general-holidays-pay', labelAr: 'ألبرتا' },
];

const ALL = ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'NT', 'YT', 'NU', 'FED'];

/** Ordered by population (where most Arabic-speaking families live first); federal last. */
export const CANADA_REGIONS = [
  { code: 'ON', slug: 'ontario', nameAr: 'أونتاريو', nameLocal: 'Ontario', hintAr: 'تورونتو، أوتاوا، ميسيساغا، لندن' },
  { code: 'QC', slug: 'quebec', nameAr: 'كيبك', nameLocal: 'Québec', hintAr: 'مونتريال، مدينة كيبك، لافال' },
  { code: 'BC', slug: 'british-columbia', nameAr: 'كولومبيا البريطانية', nameLocal: 'British Columbia', hintAr: 'فانكوفر، سري، فيكتوريا' },
  { code: 'AB', slug: 'alberta', nameAr: 'ألبرتا', nameLocal: 'Alberta', hintAr: 'كالغاري، إدمونتون' },
  { code: 'MB', slug: 'manitoba', nameAr: 'مانيتوبا', nameLocal: 'Manitoba', hintAr: 'وينيبيغ' },
  { code: 'SK', slug: 'saskatchewan', nameAr: 'ساسكاتشوان', nameLocal: 'Saskatchewan', hintAr: 'ساسكاتون، ريجاينا' },
  { code: 'NS', slug: 'nova-scotia', nameAr: 'نوفا سكوشا', nameLocal: 'Nova Scotia', hintAr: 'هاليفاكس' },
  { code: 'NB', slug: 'new-brunswick', nameAr: 'نيو برونزويك', nameLocal: 'New Brunswick', hintAr: 'مونكتون، فريدريكتون، سانت جون' },
  { code: 'NL', slug: 'newfoundland-and-labrador', nameAr: 'نيوفاوندلاند ولابرادور', nameLocal: 'Newfoundland and Labrador', hintAr: 'سانت جونز' },
  { code: 'PE', slug: 'prince-edward-island', nameAr: 'جزيرة الأمير إدوارد', nameLocal: 'Prince Edward Island', hintAr: 'شارلوت تاون' },
  { code: 'NT', slug: 'northwest-territories', nameAr: 'الأقاليم الشمالية الغربية', nameLocal: 'Northwest Territories', hintAr: 'يلونايف' },
  { code: 'YT', slug: 'yukon', nameAr: 'يوكون', nameLocal: 'Yukon', hintAr: 'وايتهورس' },
  { code: 'NU', slug: 'nunavut', nameAr: 'نونافوت', nameLocal: 'Nunavut', hintAr: 'إكالويت' },
  {
    code: 'FED',
    slug: 'federal',
    nameAr: 'القطاعات الفدرالية',
    nameLocal: 'Canada Labour Code',
    hintAr: 'البنوك، الطيران، الاتصالات، البريد، الشحن بين المقاطعات: قائمتها واحدة في كل كندا',
  },
];

function nthWeekday(year, month, weekday, nth) {
  const d = new Date(year, month - 1, 1);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  d.setDate(d.getDate() + (nth - 1) * 7);
  return d;
}

/** Monday on or before 24 May (Victoria Day / Journée nationale des patriotes). */
function mondayBefore25May(year) {
  const d = new Date(year, 4, 24);
  while (d.getDay() !== 1) d.setDate(d.getDate() - 1);
  return d;
}

function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function canadaDay(year, code) {
  const d = new Date(year, 6, 1);
  // Quebec (Act respecting labour standards) and Alberta (ESC) move it to 2 July when 1 July is a Sunday.
  if ((code === 'QC' || code === 'AB') && d.getDay() === 0) return new Date(year, 6, 2);
  return d;
}

/**
 * key matches the Canada hub's holiday keys where one exists, so rows can link
 * to the same event pages. names: per-region local name where it differs.
 */
const HOLIDAYS = [
  { key: 'new-year', nameAr: 'رأس السنة الميلادية', date: (y) => new Date(y, 0, 1), regions: ALL },
  {
    key: 'family-day',
    nameAr: 'يوم العائلة',
    date: (y) => nthWeekday(y, 2, 1, 3),
    regions: ['ON', 'BC', 'AB', 'SK', 'NB', 'MB', 'NS', 'PE'],
    names: { MB: 'يوم لوي ريل', NS: 'يوم التراث في نوفا سكوشا', PE: 'يوم أهل الجزيرة' },
  },
  {
    key: 'good-friday',
    nameAr: 'الجمعة العظيمة',
    date: (y) => { const d = easterSunday(y); d.setDate(d.getDate() - 2); return d; },
    regions: ALL,
    notes: { QC: 'أو إثنين الفصح بدلاً منها، حسب اختيار صاحب العمل' },
  },
  {
    key: 'victoria-day',
    nameAr: 'يوم فيكتوريا',
    date: mondayBefore25May,
    regions: ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NT', 'YT', 'NU', 'FED'],
    names: { QC: 'يوم الوطنيين' },
  },
  { key: 'indigenous-day', nameAr: 'اليوم الوطني للشعوب الأصلية', date: (y) => new Date(y, 5, 21), regions: ['NT', 'YT'] },
  {
    key: 'fete-nationale',
    nameAr: 'العيد الوطني لكيبك (عيد القديس يوحنا)',
    date: (y) => new Date(y, 5, 24),
    regions: ['QC'],
    notes: { QC: 'إذا وقع يوم أحد ولا تعمل عادة يوم الأحد، تنتقل عطلتك إلى 25 يونيو' },
  },
  {
    key: 'canada-day',
    nameAr: 'يوم كندا',
    date: (y, code) => canadaDay(y, code),
    regions: ALL,
    notes: { NL: 'ويُسمّى هناك أيضاً يوم الذكرى (Memorial Day)' },
  },
  { key: 'nunavut-day', nameAr: 'يوم نونافوت', date: (y) => new Date(y, 6, 9), regions: ['NU'] },
  {
    key: 'civic-holiday',
    nameAr: 'عطلة أغسطس',
    date: (y) => nthWeekday(y, 8, 1, 1),
    regions: ['BC', 'SK', 'NB', 'NT', 'NU'],
    names: { BC: 'يوم كولومبيا البريطانية', SK: 'يوم ساسكاتشوان', NB: 'يوم نيو برونزويك' },
  },
  { key: 'discovery-day', nameAr: 'يوم الاكتشاف', date: (y) => nthWeekday(y, 8, 1, 3), regions: ['YT'] },
  { key: 'labor-day', nameAr: 'عيد العمال', date: (y) => nthWeekday(y, 9, 1, 1), regions: ALL },
  {
    key: 'truth-reconciliation-day',
    nameAr: 'اليوم الوطني للحقيقة والمصالحة',
    date: (y) => new Date(y, 8, 30),
    regions: ['BC', 'MB', 'PE', 'NT', 'YT', 'NU', 'FED'],
    names: { MB: 'يوم القميص البرتقالي (الحقيقة والمصالحة)' },
  },
  {
    key: 'thanksgiving',
    nameAr: 'عيد الشكر',
    date: (y) => nthWeekday(y, 10, 1, 2),
    regions: ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NT', 'YT', 'NU', 'FED'],
  },
  {
    key: 'remembrance-day',
    nameAr: 'يوم الذكرى',
    date: (y) => new Date(y, 10, 11),
    regions: ['BC', 'AB', 'SK', 'NB', 'NL', 'PE', 'NT', 'YT', 'NU', 'FED'],
  },
  { key: 'christmas', nameAr: 'عيد الميلاد', date: (y) => new Date(y, 11, 25), regions: ALL },
  { key: 'boxing-day', nameAr: 'بوكسينغ داي', date: (y) => new Date(y, 11, 26), regions: ['ON', 'FED'] },
];

/** Days people often assume are off; listed per region when they are NOT statutory there. */
const COMMONLY_ASSUMED = ['family-day', 'victoria-day', 'civic-holiday', 'truth-reconciliation-day', 'thanksgiving', 'remembrance-day', 'boxing-day'];

/** Region-level caveats shown under the list. */
const REGION_NOTES = {
  MB: 'يوم الذكرى (11 نوفمبر) ليس عطلة مدفوعة في مانيتوبا، لكن قانوناً خاصاً يقيّد فتح المتاجر صباح ذلك اليوم.',
  NS: 'يوم الذكرى (11 نوفمبر) ينظمه في نوفا سكوشا قانون مستقل عن قانون العمل، ولا يدخل في العطل الست المدفوعة.',
  AB: 'إثنين الفصح ويوم التراث (أول اثنين من أغسطس) و30 سبتمبر وبوكسينغ داي عطل اختيارية في ألبرتا: يمنحها صاحب العمل إن شاء.',
  FED: 'تنطبق إذا كان صاحب عملك خاضعاً للقانون الفدرالي، مهما كانت المقاطعة التي تسكن فيها.',
};

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function localIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Statutory holidays for one region and year, sorted by date. */
export function getCanadaRegionHolidays(code, year) {
  return HOLIDAYS.filter((def) => def.regions.includes(code))
    .map((def) => {
      const date = def.date(year, code);
      return {
        key: def.key,
        nameAr: def.names?.[code] || def.nameAr,
        date,
        iso: localIso(date),
        noteAr: def.notes?.[code] || null,
        everywhere: def.regions.length === ALL.length,
        localName: Boolean(def.names?.[code]),
      };
    })
    .sort((a, b) => a.date - b.date);
}

/** Holidays that are statutory in every province, territory and the federal list. */
export function getCanadaCommonHolidays() {
  return HOLIDAYS.filter((def) => def.regions.length === ALL.length).map((def) => ({ key: def.key, nameAr: def.nameAr }));
}

/** Region codes where a holiday key is statutory (provinces/territories only, federal excluded). */
export function getCanadaRegionsFor(key) {
  const def = HOLIDAYS.find((h) => h.key === key);
  if (!def) return [];
  return CANADA_REGIONS.filter((r) => r.code !== 'FED' && def.regions.includes(r.code));
}

/**
 * View model for the hub: per region, the year's statutory holidays (passed
 * ones flagged), the next one from today, the count, and the commonly assumed
 * days that are NOT statutory there. eventSlugByKey: hub row key → event page.
 */
export function buildCanadaProvincesView(nowMs, year, eventSlugByKey = {}) {
  const today = localIso(new Date(nowMs));
  return CANADA_REGIONS.map((region) => {
    const holidays = getCanadaRegionHolidays(region.code, year).map((h) => ({
      key: h.key,
      nameAr: h.nameAr,
      iso: h.iso,
      dateAr: `${DAYS_AR[h.date.getDay()]} ${h.date.getDate()} ${MONTHS_AR[h.date.getMonth()]}`,
      noteAr: h.noteAr,
      everywhere: h.everywhere,
      passed: h.iso < today,
      isToday: h.iso === today,
      // A regional holiday with its own name (Quebec's Journée des patriotes…) is not the national event page.
      eventSlug: h.localName ? null : eventSlugByKey[h.key] || null,
    }));
    // The hub table switches to next year in December, so look from last year on.
    const upcoming = [year - 1, year, year + 1]
      .flatMap((y) => getCanadaRegionHolidays(region.code, y))
      .map((h) => ({
        nameAr: h.nameAr,
        iso: h.iso,
        dateAr: `${DAYS_AR[h.date.getDay()]} ${h.date.getDate()} ${MONTHS_AR[h.date.getMonth()]} ${h.date.getFullYear()}`,
      }))
      .find((h) => h.iso >= today) || null;
    const present = new Set(holidays.map((h) => h.key));
    const notStatutory = COMMONLY_ASSUMED.filter((key) => !present.has(key))
      .map((key) => HOLIDAYS.find((h) => h.key === key))
      .map((def) => def.nameAr);
    return {
      code: region.code,
      slug: region.slug,
      nameAr: region.nameAr,
      nameLocal: region.nameLocal,
      hintAr: region.hintAr,
      federal: region.code === 'FED',
      count: holidays.length,
      holidays,
      next: upcoming ? { nameAr: upcoming.nameAr, dateAr: upcoming.dateAr, iso: upcoming.iso, isToday: upcoming.iso === today } : null,
      notStatutory,
      noteAr: REGION_NOTES[region.code] || null,
    };
  });
}
