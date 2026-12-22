// Dated registry of the scholarships shown on /abroad/scholarships (the status board) and in the
// guides. Single source of truth for "open / opening soon / expected / closed": the status is
// computed in the browser from these dates (src/lib/abroad/scholarships.js), never on the server.
//
// Rules (owner, 2026-12-22): only programmes whose dates we verified on an official source.
//   current  = the officially announced window (confirmed). Omit when the new cycle is not announced.
//   last     = the previous cycle, shown as past ("الدورة الماضية"), never as upcoming.
//   next     = expected next window, ALWAYS labelled "متوقع"; `opens`/`closes` only when the official
//              site itself states the recurring days, otherwise `month` (YYYY-MM).
// Excluded on purpose (deadlines differ per course or per embassy, no single official date):
// DAAD, Erasmus Mundus, MEXT, CSC. Re-check every programme on the reviewBy of the hub page.

export const SCHOLARSHIP_SOURCES = Object.freeze({
  shNews: {
    label: 'Stipendium Hungaricum: إعلان فتح التقديم لدورة 2027/2028',
    url: 'https://stipendiumhungaricum.hu/news/apply-for-the-2027-2028-stipendium-hungaricum-scholarship-programme/',
    published: '2026-12-14',
    checked: '2026-12-22',
  },
  shCall: {
    label: 'Stipendium Hungaricum: دليل التقديم الرسمي للبكالوريوس والماجستير 2027/2028 (PDF)',
    url: 'https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf',
    // Released with the announcement above (upload folder 2026/12).
    published: '2026-12-14',
    checked: '2026-12-22',
  },
  shApply: {
    label: 'Stipendium Hungaricum: صفحة التقديم والجدول الزمني',
    url: 'https://stipendiumhungaricum.hu/apply/',
    checked: '2026-12-22',
  },
  shPartners: {
    label: 'Stipendium Hungaricum: الدول المشاركة وجهات الترشيح',
    url: 'https://stipendiumhungaricum.hu/partners/',
    checked: '2026-12-22',
  },
  tbCalendar: {
    label: 'منح تركيا (Türkiye Bursları): تقويم التقديم الرسمي',
    url: 'https://turkiyeburslari.gov.tr/calendar',
    checked: '2026-12-22',
  },
  tb2026: {
    label: 'منح تركيا: إعلان التقديم لدورة 2026',
    url: 'https://turkiyeburslari.gov.tr/announcements/turkiye-scholarships-2026-applications-121',
    published: '2025-12-29',
    checked: '2026-12-22',
  },
  tbYtbNews: {
    label: 'رئاسة أتراك المهجر والمجتمعات ذات القربى (YTB): بدء التقديم 2026 وعدد طلبات 2025',
    url: 'https://ytb.gov.tr/en/news/turkiye-scholarships-2026-applications-are-now-open',
    published: '2026-01-15',
    checked: '2026-12-22',
  },
  tbFullTime: {
    label: 'منح تركيا: المنح الكاملة (ما تغطيه المنحة والراتب الشهري)',
    url: 'https://turkiyeburslari.gov.tr/fulltimeprograms',
    checked: '2026-12-22',
  },
  tbCriteria: {
    label: 'منح تركيا: الشروط والبرامج (المعدل والعمر)',
    url: 'https://turkiyeburslari.gov.tr/scholarshipsprograms',
    checked: '2026-12-22',
  },
  tbSteps: {
    label: 'منح تركيا: خطوات التقديم والوثائق المطلوبة',
    url: 'https://turkiyeburslari.gov.tr/applysteps',
    checked: '2026-12-22',
  },
  tbEvaluation: {
    label: 'منح تركيا: مراحل التقييم والاختبار والمقابلة',
    url: 'https://turkiyeburslari.gov.tr/evaluationandselectionprocess',
    checked: '2026-12-22',
  },
  cheveningTimeline: {
    label: 'Chevening: الجدول الزمني لدورة 2027/2028',
    url: 'https://www.chevening.org/application-timeline/',
    checked: '2026-12-22',
  },
  cheveningGovUk: {
    label: 'الحكومة البريطانية: فتح التقديم على تشيفنينغ 2027/2028 وموعد الإغلاق',
    url: 'https://www.gov.uk/government/news/applications-for-20272028-chevening-turkiye-awards-are-now-open',
    published: '2026-08-04',
    checked: '2026-12-22',
  },
  gks2026: {
    label: 'وزارة الخارجية الكورية: منحة GKS للدراسات العليا 2026 (مسار السفارة)',
    url: 'https://www.mofa.go.kr/us-boston-en/brd/m_4558/view.do?seq=761392',
    published: '2026-02-11',
    checked: '2026-12-22',
  },
});

const S = SCHOLARSHIP_SOURCES;

export const SCHOLARSHIP_PROGRAMS = Object.freeze([
  {
    id: 'stipendium-hungaricum',
    name: 'منحة المجر',
    latin: 'Stipendium Hungaricum',
    country: 'المجر',
    levels: 'بكالوريوس · ماجستير · دكتوراه',
    covers: 'دراسة مجانية، راتب شهري، سكن أو بدل سكن، وتأمين صحي',
    cycle: '2027/2028',
    current: {
      opens: '2026-12-14',
      closes: '2027-01-15',
      closesTime: '14:00',
      timeZone: 'Europe/Budapest',
      label: 'آخر موعد: 15 يناير 2027، الساعة 14:00 بتوقيت المجر',
    },
    note: 'تقدّم مرتين: على الموقع المجري، وعند جهة الترشيح في بلدك، وقد يكون موعدها أبكر.',
    guide: '/abroad/hungary/stipendium-hungaricum',
    official: 'https://stipendiumhungaricum.hu/apply/',
    sources: [S.shNews, S.shCall],
  },
  {
    id: 'turkiye-burslari',
    name: 'المنحة التركية',
    latin: 'Türkiye Bursları',
    country: 'تركيا',
    levels: 'بكالوريوس · ماجستير · دكتوراه',
    covers: 'الرسوم، راتب شهري، السكن، التأمين الصحي، تذكرة طيران، وسنة لغة تركية',
    cycle: '2027',
    last: { label: 'الدورة الماضية: 10 يناير – 20 فبراير 2026' },
    next: {
      opens: '2027-01-10',
      closes: '2027-02-20',
      label: 'متوقع: 10 يناير – 20 فبراير 2027',
      basis: 'التقويم الرسمي يذكر هذه الأيام كل سنة، لكن إعلان دورة 2027 لم يصدر بعد.',
    },
    note: 'لم يُعلن موعد 2027 رسمياً حتى الآن، والموعد المتوقع من تقويم المنحة الثابت.',
    guide: '/abroad/turkey/turkiye-burslari-scholarship',
    official: 'https://turkiyeburslari.gov.tr/calendar',
    sources: [S.tbCalendar, S.tb2026],
  },
  {
    id: 'gks-graduate',
    name: 'منحة كوريا للدراسات العليا',
    latin: 'Global Korea Scholarship (GKS-G)',
    country: 'كوريا الجنوبية',
    levels: 'ماجستير · دكتوراه',
    covers: 'الرسوم، راتب شهري، تذكرة طيران، وسنة لغة كورية',
    cycle: '2027',
    last: { label: 'الدورة الماضية: أُعلنت في فبراير 2026، وأغلقت السفارات التقديم حتى 25 فبراير' },
    next: {
      month: '2027-02',
      label: 'متوقع: فبراير 2027',
      basis: 'دليل 2027 لم يصدر بعد؛ نشرت السفارات دليل 2026 في فبراير 2026.',
    },
    note: 'كل سفارة كورية تحدد موعدها الخاص، فراقب موقع سفارة كوريا في بلدك.',
    official: 'https://www.studyinkorea.go.kr/',
    sources: [S.gks2026],
  },
  {
    id: 'chevening',
    name: 'منحة تشيفنينغ البريطانية',
    latin: 'Chevening',
    country: 'المملكة المتحدة',
    levels: 'ماجستير لمدة سنة',
    covers: 'ممولة بالكامل لماجستير سنة واحدة في جامعة بريطانية',
    cycle: '2027/2028',
    current: {
      opens: '2026-08-04',
      closes: '2026-10-06',
      closesTime: '11:00',
      timeZone: 'UTC',
      label: 'أغلق التقديم في 6 أكتوبر 2026، الساعة 11:00 بتوقيت غرينتش',
    },
    next: {
      month: '2027-08',
      label: 'الدورة القادمة متوقعة في أغسطس 2027',
      basis: 'دورة 2027/2028 فُتحت في أغسطس 2026؛ موعد الدورة القادمة لم يُعلن.',
    },
    note: 'المقابلات للمرشحين المختارين بين مارس وأبريل 2027.',
    official: 'https://www.chevening.org/application-timeline/',
    sources: [S.cheveningTimeline, S.cheveningGovUk],
  },
]);

export default SCHOLARSHIP_PROGRAMS;
