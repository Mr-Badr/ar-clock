/**
 * Official school-holiday calendars for diaspora countries, embedded once (no
 * API, no live feed). Every period is stored as the first and last day without
 * school, inclusive. `end: null` = start announced, end not yet published.
 *
 * Sources (read 2026-12-20):
 * - Netherlands: rijksoverheid.nl "Overzicht schoolvakanties" 2026-2027, 2027-2028, 2028-2029.
 * - Belgium: enseignement.be/calendrier-scolaire (FWB) and vlaanderen.be schoolvakanties.
 * - France: data.education.gouv.fr dataset fr-en-calendrier-scolaire (official calendar);
 *   the dataset's end date is the day classes resume, stored here as that day minus one.
 * - Turkey: MEB 2026-2027 çalışma takvimi (circular of 13.06.2026, as reported by Karar);
 *   stored with the surrounding weekend, the official Monday–Friday dates are in noteAr.
 *
 * - Austria: Schulzeitgesetz 1985 §2 rules (school start, summer, semester break by state,
 *   Easter/Pentecost/autumn/Christmas), checked against the official BMB/oesterreich.gv.at
 *   Ferienkalender 2025/26 and 2026/27 (identical). Semester-break moves by Verordnung are in
 *   AT_SEMESTER_OVERRIDES (2027: Salzburg, Tirol, Vorarlberg moved to the 3rd week). Later
 *   years are computed from the law and flagged in noteAr until the ministry publishes them.
 *
 * Germany has its own module (germany-states.js) because it also carries state public holidays.
 * Add a school year by appending periods; pages show only the next 12 months.
 */

import { formatPeriodAr } from './germany-states';

const P = (region, kind, start, end, noteAr) => ({ region, kind, start, end, ...(noteAr ? { noteAr } : {}) });

// ── Austria (rule-based, Schulzeitgesetz §2) ─────────────────────────────────
const AT_EAST = ['W', 'N', 'B'];
/** Semester break week: 1 = first Monday of February, 2 = second, 3 = third. */
const AT_SEMESTER_WEEK = { W: 1, N: 1, B: 2, K: 2, S: 2, T: 2, V: 2, O: 3, St: 3 };
/** Ministry decrees that move a state's semester break (year of the February). */
const AT_SEMESTER_OVERRIDES = { 2027: { S: 3, T: 3, V: 3 } };
/** Last school year published officially (start year); later ones are computed. */
const AT_LAST_OFFICIAL_START = 2026;
/** Landespatron days: school-free in that state (BMB list), not a statutory day off at work. */
const AT_PATRON = {
  B: ['11-11', 'عيد القديس مارتن، شفيع الولاية'],
  K: ['03-19', 'عيد القديس يوسف، شفيع الولاية'],
  St: ['03-19', 'عيد القديس يوسف، شفيع الولاية'],
  T: ['03-19', 'عيد القديس يوسف، شفيع الولاية'],
  V: ['03-19', 'عيد القديس يوسف، شفيع الولاية'],
  N: ['11-15', 'عيد القديس ليوبولد، شفيع الولاية'],
  W: ['11-15', 'عيد القديس ليوبولد، شفيع الولاية'],
  O: ['05-04', 'عيد القديس فلوريان، شفيع الولاية'],
  S: ['09-24', 'عيد القديس روبرت، شفيع الولاية'],
};

function atIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function atAdd(d, days) {
  const x = new Date(d); x.setDate(x.getDate() + days); return x;
}
function atNthMonday(year, month, nth) {
  const d = new Date(year, month - 1, 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  return atAdd(d, (nth - 1) * 7);
}
function atSaturdayBetween(year, month, fromDay) {
  const d = new Date(year, month - 1, fromDay);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  return d;
}
function atEaster(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(year, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

/** All periods of the Austrian school year that starts in September of startYear. */
function austriaSchoolYear(startYear) {
  const y2 = startYear + 1;
  const computed = startYear > AT_LAST_OFFICIAL_START;
  const draft = computed ? 'محسوبة وفق قانون أوقات الدراسة، بانتظار نشر الوزارة رزنامة هذا العام' : null;
  const easter = atEaster(y2);
  const out = [];
  for (const code of Object.keys(AT_SEMESTER_WEEK)) {
    const east = AT_EAST.includes(code);
    out.push(P(code, 'autumn', `${startYear}-10-27`, `${startYear}-10-31`, 'ومعها بلا دراسة أيضاً: 26 أكتوبر (العيد الوطني) و1 و2 نوفمبر'));
    out.push(P(code, 'christmas', `${startYear}-12-24`, `${y2}-01-06`));
    const week = AT_SEMESTER_OVERRIDES[y2]?.[code] ?? AT_SEMESTER_WEEK[code];
    const semStart = atNthMonday(y2, 2, week);
    out.push(P(code, 'semester', atIso(semStart), atIso(atAdd(semStart, 5)), computed ? 'محسوبة وفق القانون، وقد تنقلها الوزارة أسبوعاً بمرسوم' : null));
    out.push(P(code, 'easter', atIso(atAdd(easter, -8)), atIso(atAdd(easter, 1)), draft));
    out.push(P(code, 'pentecost', atIso(atAdd(easter, 48)), atIso(atAdd(easter, 50)), draft));
    const summerStart = atSaturdayBetween(y2, east ? 6 : 7, east ? 28 : 5);
    const nextStart = atNthMonday(y2, 9, east ? 1 : 2);
    out.push(P(code, 'summer', atIso(summerStart), atIso(atAdd(nextStart, -1)), `أول يوم دراسة في العام الجديد: الإثنين ${nextStart.getDate()} سبتمبر${computed ? '. ' + draft : ''}`));
    const [mmdd, noteAr] = AT_PATRON[code];
    const patronYear = Number(mmdd.slice(0, 2)) >= 9 ? startYear : y2;
    out.push(P(code, 'patron', `${patronYear}-${mmdd}`, `${patronYear}-${mmdd}`, `${noteAr}: المدارس مغلقة، لكنه يوم عمل عادي في أغلب الوظائف`));
  }
  return out;
}

export const SCHOOL_CALENDARS = {
  netherlands: {
    regionWordAr: 'المنطقة',
    source: { url: 'https://www.rijksoverheid.nl/onderwerpen/schoolvakanties/overzicht-schoolvakanties-per-schooljaar', labelAr: 'جدول الحكومة الهولندية (Rijksoverheid)' },
    noteAr:
      'عطلتا الخريف والربيع (فبراير) مواعيد «إرشادية» من وزارة التعليم، ويحق لمدرسة طفلك أن تغيّرها، وبعض المدارس تضيف أسبوعاً ثانياً لعطلة مايو. لذلك تأكد من رزنامة مدرستك.',
    labels: { autumn: 'عطلة الخريف', christmas: 'عطلة عيد الميلاد', spring: 'عطلة الربيع (فبراير)', may: 'عطلة مايو', summer: 'العطلة الصيفية' },
    regions: [
      { code: 'noord', nameAr: 'منطقة الشمال', nameLocal: 'Noord', hintAr: 'أمستردام وشمال هولندا وغرونينغن وفريسلاند ودرينته وأوفرآيسل وفليفولاند' },
      { code: 'midden', nameAr: 'منطقة الوسط', nameLocal: 'Midden', hintAr: 'روتردام ولاهاي وجنوب هولندا وأوتريخت وأغلب غيلدرلاند' },
      { code: 'zuid', nameAr: 'منطقة الجنوب', nameLocal: 'Zuid', hintAr: 'أيندهوفن وماستريخت وشمال برابانت وليمبورخ وزيلاند وأرنهيم ونايميخن' },
    ],
    periods: [
      // 2026-2027
      P('noord', 'autumn', '2026-10-10', '2026-10-18'), P('midden', 'autumn', '2026-10-17', '2026-10-25'), P('zuid', 'autumn', '2026-10-17', '2026-10-25'),
      P('noord', 'christmas', '2026-12-19', '2027-01-03'), P('midden', 'christmas', '2026-12-19', '2027-01-03'), P('zuid', 'christmas', '2026-12-19', '2027-01-03'),
      P('noord', 'spring', '2027-02-20', '2027-02-28'), P('midden', 'spring', '2027-02-20', '2027-02-28'), P('zuid', 'spring', '2027-02-13', '2027-02-21'),
      P('noord', 'may', '2027-04-24', '2027-05-02'), P('midden', 'may', '2027-04-24', '2027-05-02'), P('zuid', 'may', '2027-04-24', '2027-05-02'),
      P('noord', 'summer', '2027-07-10', '2027-08-22'), P('midden', 'summer', '2027-07-17', '2027-08-29'), P('zuid', 'summer', '2027-07-24', '2027-09-05'),
      // 2027-2028
      P('noord', 'autumn', '2027-10-16', '2027-10-24'), P('midden', 'autumn', '2027-10-16', '2027-10-24'), P('zuid', 'autumn', '2027-10-23', '2027-10-31'),
      P('noord', 'christmas', '2027-12-25', '2028-01-09'), P('midden', 'christmas', '2027-12-25', '2028-01-09'), P('zuid', 'christmas', '2027-12-25', '2028-01-09'),
      P('noord', 'spring', '2028-02-19', '2028-02-27'), P('midden', 'spring', '2028-02-26', '2028-03-05'), P('zuid', 'spring', '2028-02-26', '2028-03-05'),
      P('noord', 'may', '2028-04-29', '2028-05-07'), P('midden', 'may', '2028-04-29', '2028-05-07'), P('zuid', 'may', '2028-04-29', '2028-05-07'),
      P('noord', 'summer', '2028-07-15', '2028-08-27'), P('midden', 'summer', '2028-07-08', '2028-08-20'), P('zuid', 'summer', '2028-07-22', '2028-09-03'),
      // 2028-2029
      P('noord', 'autumn', '2028-10-14', '2028-10-22'), P('midden', 'autumn', '2028-10-21', '2028-10-29'), P('zuid', 'autumn', '2028-10-21', '2028-10-29'),
      P('noord', 'christmas', '2028-12-23', '2029-01-07'), P('midden', 'christmas', '2028-12-23', '2029-01-07'), P('zuid', 'christmas', '2028-12-23', '2029-01-07'),
      P('noord', 'spring', '2029-02-17', '2029-02-25'), P('midden', 'spring', '2029-02-17', '2029-02-25'), P('zuid', 'spring', '2029-02-10', '2029-02-18'),
      P('noord', 'may', '2029-04-28', '2029-05-06'), P('midden', 'may', '2029-04-28', '2029-05-06'), P('zuid', 'may', '2029-04-28', '2029-05-06'),
      P('noord', 'summer', '2029-07-21', '2029-09-02'), P('midden', 'summer', '2029-07-07', '2029-08-19'), P('zuid', 'summer', '2029-07-14', '2029-08-26'),
    ],
  },

  belgium: {
    regionWordAr: 'المدارس',
    source: { url: 'https://www.enseignement.be/calendrier-scolaire', labelAr: 'رزنامة الفدرالية الفرنكوفونية', url2: 'https://www.vlaanderen.be/onderwijs-en-vorming/wat-mag-en-moet-op-school/schoolvakanties-vrije-dagen-en-afwezigheden/schoolvakanties', label2Ar: 'رزنامة فلاندر' },
    noteAr:
      'العطل في بلجيكا تتبع لغة المدرسة لا مكان سكنك: في بروكسل قد يكون لطفلين جارين عطلتان مختلفتان إذا كانت مدرسة أحدهما فرنكوفونية والأخرى هولندية اللغة.',
    labels: { autumn: 'عطلة الخريف', christmas: 'عطلة الشتاء (عيد الميلاد)', carnival: 'عطلة الكرنفال', spring: 'عطلة الربيع (الفصح)', summer: 'العطلة الصيفية' },
    regions: [
      { code: 'fwb', nameAr: 'المدارس الفرنكوفونية', nameLocal: 'Fédération Wallonie-Bruxelles', hintAr: 'والونيا والمدارس الناطقة بالفرنسية في بروكسل' },
      { code: 'vl', nameAr: 'المدارس الهولندية اللغة', nameLocal: 'Vlaanderen', hintAr: 'فلاندر والمدارس الناطقة بالهولندية في بروكسل' },
    ],
    periods: [
      // Fédération Wallonie-Bruxelles (school year starts late August since the 2022 reform)
      P('fwb', 'autumn', '2026-10-19', '2026-11-01'),
      P('fwb', 'christmas', '2026-12-21', '2027-01-03'),
      P('fwb', 'carnival', '2027-02-22', '2027-03-07'),
      P('fwb', 'spring', '2027-04-26', '2027-05-09'),
      P('fwb', 'summer', '2027-07-03', '2027-08-29', 'العودة إلى المدارس الإثنين 30 أغسطس 2027'),
      P('fwb', 'autumn', '2027-10-25', '2027-11-07'),
      P('fwb', 'christmas', '2027-12-27', '2028-01-09'),
      P('fwb', 'carnival', '2028-02-28', '2028-03-12'),
      P('fwb', 'spring', '2028-05-01', '2028-05-14'),
      P('fwb', 'summer', '2028-07-08', null),
      // Vlaanderen
      P('vl', 'autumn', '2026-11-02', '2026-11-08'),
      P('vl', 'christmas', '2026-12-21', '2027-01-03'),
      P('vl', 'carnival', '2027-02-08', '2027-02-14'),
      P('vl', 'spring', '2027-03-29', '2027-04-11'),
      P('vl', 'summer', '2027-07-01', '2027-08-31'),
      P('vl', 'autumn', '2027-11-01', '2027-11-07'),
      P('vl', 'christmas', '2027-12-27', '2028-01-09'),
      P('vl', 'carnival', '2028-02-28', '2028-03-05'),
      P('vl', 'spring', '2028-04-03', '2028-04-17'),
      P('vl', 'summer', '2028-07-01', '2028-08-31'),
    ],
  },

  france: {
    regionWordAr: 'المنطقة',
    source: { url: 'https://www.education.gouv.fr/calendrier-scolaire-100148', labelAr: 'الرزنامة الرسمية لوزارة التربية الفرنسية' },
    noteAr:
      'تبدأ كل عطلة بعد آخر حصة يوم السبت (أو الجمعة)، وتعود الدراسة صباح الإثنين التالي لآخر يوم في القائمة. منطقتك تحددها الأكاديمية التي تتبعها مدرستك، لا المدينة التي تعمل فيها.',
    labels: { autumn: 'عطلة الخريف (Toussaint)', christmas: 'عطلة عيد الميلاد', winter: 'عطلة الشتاء', spring: 'عطلة الربيع', ascension: 'جسر عيد الصعود', summer: 'العطلة الصيفية' },
    regions: [
      { code: 'A', nameAr: 'المنطقة A', nameLocal: 'Zone A', hintAr: 'ليون وبوردو وغرونوبل وكليرمون فيران وديجون وبيزانسون وليموج وبواتييه' },
      { code: 'B', nameAr: 'المنطقة B', nameLocal: 'Zone B', hintAr: 'مرسيليا وليل ونيس وستراسبورغ ونانت ورين وروان وكاين ونانسي وميتز وأميان وأورليان وريمس' },
      { code: 'C', nameAr: 'المنطقة C', nameLocal: 'Zone C', hintAr: 'باريس وكريتاي وفرساي وتولوز ومونبلييه' },
    ],
    periods: [
      // 2026-2027 (dataset: start = first holiday day, end = day classes resume)
      ...['A', 'B', 'C'].map((z) => P(z, 'autumn', '2026-10-17', '2026-11-01')),
      ...['A', 'B', 'C'].map((z) => P(z, 'christmas', '2026-12-19', '2027-01-03')),
      P('A', 'winter', '2027-02-13', '2027-02-28'), P('B', 'winter', '2027-02-20', '2027-03-07'), P('C', 'winter', '2027-02-06', '2027-02-21'),
      P('A', 'spring', '2027-04-10', '2027-04-25'), P('B', 'spring', '2027-04-17', '2027-05-02'), P('C', 'spring', '2027-04-03', '2027-04-18'),
      ...['A', 'B', 'C'].map((z) => P(z, 'ascension', '2027-05-06', '2027-05-09')),
      ...['A', 'B', 'C'].map((z) => P(z, 'summer', '2027-07-03', '2027-09-01', 'العودة إلى المدارس الخميس 2 سبتمبر 2027')),
      // 2027-2028
      ...['A', 'B', 'C'].map((z) => P(z, 'autumn', '2027-10-23', '2027-11-07')),
      ...['A', 'B', 'C'].map((z) => P(z, 'christmas', '2027-12-18', '2028-01-02')),
      P('A', 'winter', '2028-02-19', '2028-03-05'), P('B', 'winter', '2028-02-05', '2028-02-20'), P('C', 'winter', '2028-02-12', '2028-02-27'),
      P('A', 'spring', '2028-04-22', '2028-05-08'), P('B', 'spring', '2028-04-08', '2028-04-23'), P('C', 'spring', '2028-04-15', '2028-05-01'),
      ...['A', 'B', 'C'].map((z) => P(z, 'ascension', '2028-05-25', '2028-05-28')),
      ...['A', 'B', 'C'].map((z) => P(z, 'summer', '2028-07-04', null)),
    ],
  },

  austria: {
    regionWordAr: 'الولاية',
    source: { url: 'https://www.oesterreich.gv.at/de/themen/freizeit_und_strassenverkehr/feiertage_und_ferien/Seite.1630200.html', labelAr: 'رزنامة العطل الرسمية (oesterreich.gv.at)', url2: 'https://www.jusline.at/gesetz/schzg/paragraf/2', label2Ar: 'قانون أوقات الدراسة §2' },
    noteAr:
      'المواعيد لمدارس الصفوف الخامسة فما فوق، والمدارس الابتدائية تتبعها عادة. يحق لكل مدرسة أن تضيف أياماً قليلة بلا دراسة (schulautonome Tage)، فاسأل مدرسة طفلك عنها.',
    labels: { autumn: 'عطلة الخريف', christmas: 'عطلة عيد الميلاد', semester: 'عطلة نصف السنة (Semesterferien)', easter: 'عطلة الفصح', pentecost: 'عطلة العنصرة', summer: 'العطلة الصيفية', patron: 'عيد شفيع الولاية' },
    regions: [
      { code: 'W', nameAr: 'فيينا', nameLocal: 'Wien', hintAr: 'العاصمة' },
      { code: 'N', nameAr: 'النمسا السفلى', nameLocal: 'Niederösterreich', hintAr: 'سانت بولتن، فينر نويشتات' },
      { code: 'B', nameAr: 'بورغنلاند', nameLocal: 'Burgenland', hintAr: 'آيزنشتات' },
      { code: 'O', nameAr: 'النمسا العليا', nameLocal: 'Oberösterreich', hintAr: 'لينتس، فلس' },
      { code: 'St', nameAr: 'شتايرمارك', nameLocal: 'Steiermark', hintAr: 'غراتس' },
      { code: 'K', nameAr: 'كارينثيا', nameLocal: 'Kärnten', hintAr: 'كلاغنفورت، فيلاخ' },
      { code: 'S', nameAr: 'سالزبورغ', nameLocal: 'Salzburg', hintAr: 'مدينة سالزبورغ' },
      { code: 'T', nameAr: 'تيرول', nameLocal: 'Tirol', hintAr: 'إنسبروك' },
      { code: 'V', nameAr: 'فورارلبرغ', nameLocal: 'Vorarlberg', hintAr: 'بريغنتس، دورنبيرن' },
    ],
    periods: [2026, 2027, 2028].flatMap(austriaSchoolYear),
  },

  turkey: {
    regionWordAr: null,
    source: { url: 'https://www.meb.gov.tr/2026-2027-egitim-ogretim-yili-takvimi-aciklandi/haber/41057/tr', labelAr: 'رزنامة وزارة التربية التركية (MEB)' },
    noteAr:
      'المواعيد واحدة في كل الولايات التركية، للمدارس الحكومية والخاصة. التواريخ هنا تشمل عطلة نهاية الأسبوع المحيطة بالعطلة، والتواريخ الرسمية للوزارة مكتوبة تحت كل عطلة.',
    labels: { interim1: 'عطلة منتصف الفصل الأول', semester: 'عطلة نصف السنة (الفصل الأول)', interim2: 'عطلة منتصف الفصل الثاني', summer: 'العطلة الصيفية' },
    regions: [{ code: 'tr', nameAr: 'تركيا', nameLocal: 'Türkiye' }],
    periods: [
      P('tr', 'interim1', '2026-11-14', '2026-11-22', 'الرسمي: من الإثنين 16 إلى الجمعة 20 نوفمبر 2026'),
      P('tr', 'semester', '2027-01-23', '2027-02-07', 'آخر يوم دراسي وتسليم الشهادات الجمعة 22 يناير، والعودة الإثنين 8 فبراير 2027'),
      P('tr', 'interim2', '2027-03-06', '2027-03-14', 'الرسمي: من 8 إلى 12 مارس 2027، ويتزامن مع إجازة عيد الفطر. العودة الإثنين 15 مارس'),
      P('tr', 'summer', '2027-06-26', null, 'آخر يوم دراسي الجمعة 25 يونيو 2027، وموعد العودة يُعلن مع رزنامة العام القادم'),
    ],
  },
};

function localIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function daysInclusive(startIso, endIso) {
  const [ys, ms, ds] = startIso.split('-').map(Number);
  const [ye, me, de] = endIso.split('-').map(Number);
  return Math.round((Date.UTC(ye, me - 1, de) - Date.UTC(ys, ms - 1, ds)) / 86_400_000) + 1;
}

export function hasSchoolCalendar(countrySlug) {
  return Boolean(SCHOOL_CALENDARS[countrySlug]);
}

/**
 * Same shape as germany-states' buildGermanyStatesView regions, so one
 * component renders both: per region, periods in the next 12 months and the
 * summer holiday that starts in `year`.
 */
export function buildSchoolCalendarView(countrySlug, nowMs, year) {
  const cal = SCHOOL_CALENDARS[countrySlug];
  if (!cal) return null;
  const now = new Date(nowMs);
  const today = localIso(now);
  const horizon = localIso(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()));
  const regions = cal.regions.map((region) => {
    const all = cal.periods
      .filter((p) => p.region === region.code)
      .map((p) => ({
        kind: p.kind,
        labelAr: cal.labels[p.kind],
        start: p.start,
        end: p.end,
        periodAr: p.end ? formatPeriodAr(p.start, p.end) : `تبدأ ${formatPeriodAr(p.start, p.start)}`,
        days: p.end ? daysInclusive(p.start, p.end) : null,
        noteAr: p.noteAr || null,
        current: p.start <= today && (p.end ? p.end >= today : true),
      }))
      .sort((a, b) => a.start.localeCompare(b.start));
    const school = all.filter((p) => (p.end ? p.end >= today : p.start >= today) && p.start <= horizon);
    const summer = all.find((p) => p.kind === 'summer' && p.start.startsWith(String(year)));
    return {
      code: region.code,
      slug: `${countrySlug}-${region.code.toLowerCase()}`,
      nameAr: region.nameAr,
      nameLocal: region.nameLocal,
      hintAr: region.hintAr || null,
      next: school[0] || null,
      school,
      summerStart: summer?.start || null,
      summerEnd: summer?.end || null,
      summerAr: summer ? summer.periodAr : null,
    };
  });
  return {
    countrySlug,
    regionWordAr: cal.regionWordAr,
    source: cal.source,
    noteAr: cal.noteAr,
    regions,
  };
}
