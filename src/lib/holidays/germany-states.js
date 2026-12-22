/**
 * Germany by state: public holidays (rule-based, valid for any year) and school
 * holidays (official KMK tables, embedded verbatim — no API, no live feed).
 *
 * School holidays: Kultusministerkonferenz "Ferien im Schuljahr 2025/2026 …
 * 2028/2029" (Stand 09.10.2025) and "Langfristige Sommerferienregelung 2025 bis
 * 2030" (Beschluss 09.12.2021), https://www.kmk.org/service/ferien.html.
 * Cells are copied exactly as printed (first and last holiday day). When KMK
 * publishes 2029/2030, add one table below; nothing else changes.
 *
 * Public holidays per state: each Land's Feiertagsgesetz (rules below).
 */

export const KMK_SOURCE = {
  url: 'https://www.kmk.org/service/ferien.html',
  standAr: '9 أكتوبر 2025',
};

/** code = KMK/ISO short code; slug = URL; aliasesAr = how Arabic speakers type the name. */
export const GERMANY_STATES = [
  { code: 'BW', slug: 'baden-wuerttemberg', nameAr: 'بادن-فورتمبيرغ', nameDe: 'Baden-Württemberg', aliasesAr: ['بادن فورتمبيرغ', 'شتوتغارت'] },
  { code: 'BY', slug: 'bavaria', nameAr: 'بافاريا', nameDe: 'Bayern', aliasesAr: ['بايرن', 'ميونخ'] },
  { code: 'BE', slug: 'berlin', nameAr: 'برلين', nameDe: 'Berlin', aliasesAr: [] },
  { code: 'BB', slug: 'brandenburg', nameAr: 'براندنبورغ', nameDe: 'Brandenburg', aliasesAr: ['بوتسدام'] },
  { code: 'HB', slug: 'bremen', nameAr: 'بريمن', nameDe: 'Bremen', aliasesAr: [] },
  { code: 'HH', slug: 'hamburg', nameAr: 'هامبورغ', nameDe: 'Hamburg', aliasesAr: [] },
  { code: 'HE', slug: 'hesse', nameAr: 'هيسن', nameDe: 'Hessen', aliasesAr: ['فرانكفورت'] },
  { code: 'MV', slug: 'mecklenburg-vorpommern', nameAr: 'مكلنبورغ-فوربومرن', nameDe: 'Mecklenburg-Vorpommern', aliasesAr: ['ميكلنبورغ'] },
  { code: 'NI', slug: 'lower-saxony', nameAr: 'ساكسونيا السفلى', nameDe: 'Niedersachsen', aliasesAr: ['نيدرزاكسن', 'هانوفر'] },
  { code: 'NW', slug: 'north-rhine-westphalia', nameAr: 'شمال الراين-وستفاليا', nameDe: 'Nordrhein-Westfalen', aliasesAr: ['نورد راين فستفالن', 'NRW', 'كولونيا', 'دوسلدورف'] },
  { code: 'RP', slug: 'rhineland-palatinate', nameAr: 'راينلاند-بفالتس', nameDe: 'Rheinland-Pfalz', aliasesAr: ['راينلاند بفالز'] },
  { code: 'SL', slug: 'saarland', nameAr: 'زارلاند', nameDe: 'Saarland', aliasesAr: ['سارلاند'] },
  { code: 'SN', slug: 'saxony', nameAr: 'ساكسونيا', nameDe: 'Sachsen', aliasesAr: ['زاكسن', 'دريسدن', 'لايبزيغ'] },
  { code: 'ST', slug: 'saxony-anhalt', nameAr: 'ساكسونيا-أنهالت', nameDe: 'Sachsen-Anhalt', aliasesAr: ['زاكسن أنهالت', 'ماغديبورغ'] },
  { code: 'SH', slug: 'schleswig-holstein', nameAr: 'شليسفيغ-هولشتاين', nameDe: 'Schleswig-Holstein', aliasesAr: ['كيل'] },
  { code: 'TH', slug: 'thuringia', nameAr: 'تورينغن', nameDe: 'Thüringen', aliasesAr: ['تورينغيا', 'إرفورت'] },
];

export const GERMANY_STATE_SLUGS = GERMANY_STATES.map((state) => state.slug);

export function getGermanyStateBySlug(slug) {
  return GERMANY_STATES.find((state) => state.slug === slug) || null;
}

// ── Public holidays ──────────────────────────────────────────────────────────

/** Gregorian Easter Sunday (Gauss), local date. */
function easterSunday(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Buß- und Bettag: the Wednesday before 23 November (16–22 Nov). */
function repentanceDay(year) {
  const d = new Date(year, 10, 22);
  while (d.getDay() !== 3) d.setDate(d.getDate() - 1);
  return d;
}

const ALL = ['BW', 'BY', 'BE', 'BB', 'HB', 'HH', 'HE', 'MV', 'NI', 'NW', 'RP', 'SL', 'SN', 'ST', 'SH', 'TH'];

/**
 * states: where it is a statutory day off statewide. partial: only in some
 * municipalities (shown with a note, not counted).
 */
const PUBLIC_HOLIDAYS = [
  { key: 'new-year', nameAr: 'رأس السنة الميلادية', date: (y) => new Date(y, 0, 1), states: ALL, eventSlug: null },
  { key: 'epiphany', nameAr: 'عيد الغطاس', date: (y) => new Date(y, 0, 6), states: ['BW', 'BY', 'ST'] },
  { key: 'womens-day', nameAr: 'اليوم العالمي للمرأة', date: (y) => new Date(y, 2, 8), states: ['BE', 'MV'] },
  { key: 'good-friday', nameAr: 'الجمعة العظيمة', date: (y) => offset(easterSunday(y), -2), states: ALL, eventSlug: 'good-friday-germany' },
  { key: 'easter-monday', nameAr: 'إثنين الفصح', date: (y) => offset(easterSunday(y), 1), states: ALL, eventSlug: 'easter-monday-germany' },
  { key: 'labour-day', nameAr: 'عيد العمال', date: (y) => new Date(y, 4, 1), states: ALL },
  { key: 'ascension', nameAr: 'عيد الصعود', date: (y) => offset(easterSunday(y), 39), states: ALL, eventSlug: 'ascension-day-germany' },
  { key: 'whit-monday', nameAr: 'إثنين العنصرة', date: (y) => offset(easterSunday(y), 50), states: ALL, eventSlug: 'whit-monday-germany' },
  {
    key: 'corpus-christi', nameAr: 'عيد جسد الرب', date: (y) => offset(easterSunday(y), 60),
    states: ['BW', 'BY', 'HE', 'NW', 'RP', 'SL'], partial: ['SN', 'TH'],
    partialNoteAr: 'في بعض البلديات الكاثوليكية فقط',
  },
  {
    key: 'augsburg-peace', nameAr: 'عيد السلام في أوغسبورغ', date: (y) => new Date(y, 7, 8),
    states: [], partial: ['BY'], partialNoteAr: 'في مدينة أوغسبورغ وحدها',
  },
  {
    key: 'assumption', nameAr: 'عيد انتقال مريم العذراء', date: (y) => new Date(y, 7, 15),
    states: ['SL'], partial: ['BY'], partialNoteAr: 'في البلديات ذات الغالبية الكاثوليكية فقط',
  },
  { key: 'childrens-day', nameAr: 'يوم الطفل العالمي', date: (y) => new Date(y, 8, 20), states: ['TH'] },
  { key: 'unity-day', nameAr: 'يوم الوحدة الألمانية', date: (y) => new Date(y, 9, 3), states: ALL, eventSlug: 'unity-day-germany' },
  { key: 'reformation', nameAr: 'عيد الإصلاح', date: (y) => new Date(y, 9, 31), states: ['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH'] },
  { key: 'all-saints', nameAr: 'عيد جميع القديسين', date: (y) => new Date(y, 10, 1), states: ['BW', 'BY', 'NW', 'RP', 'SL'] },
  { key: 'repentance', nameAr: 'يوم التوبة والصلاة', date: (y) => repentanceDay(y), states: ['SN'] },
  { key: 'christmas', nameAr: 'عيد الميلاد', date: (y) => new Date(y, 11, 25), states: ALL, eventSlug: 'christmas-germany' },
  { key: 'boxing-day', nameAr: 'ثاني أيام عيد الميلاد', date: (y) => new Date(y, 11, 26), states: ALL },
];

function offset(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Statewide public holidays for one state and year, sorted, plus partial ones (flagged). */
export function getStatePublicHolidays(code, year) {
  const rows = [];
  for (const def of PUBLIC_HOLIDAYS) {
    const full = def.states.includes(code);
    const partial = !full && (def.partial || []).includes(code);
    if (!full && !partial) continue;
    rows.push({
      key: def.key,
      nameAr: def.nameAr,
      date: def.date(year),
      nationwide: def.states.length === ALL.length,
      partial,
      noteAr: partial ? def.partialNoteAr : null,
      eventSlug: def.eventSlug || null,
    });
  }
  return rows.sort((a, b) => a.date - b.date);
}

// ── School holidays (KMK, verbatim cells) ────────────────────────────────────
// Column order: Herbst | Weihnachten | Winter | Ostern/Frühjahr | Himmelfahrt/Pfingsten | Sommer.
// ";" separates several ranges/days printed in one cell; "--" = none.

const KMK_TABLES = {
  2025: {
    BW: '27.10.-30.10.;31.10. | 22.12.-05.01. | -- | 30.03.-11.04. | 26.05.-05.06. | 30.07.-12.09.',
    BY: '03.11.-07.11. | 22.12.-05.01. | -- | 16.02.-20.02.;30.03.-10.04. | 26.05.-05.06. | 03.08.-14.09.',
    BE: '20.10.-01.11. | 22.12.-02.01. | 02.02.-07.02. | 30.03.-10.04. | 15.05.;26.05. | 09.07.-22.08.',
    BB: '20.10.-01.11. | 22.12.-02.01. | 02.02.-07.02. | 30.03.-10.04. | 26.05. | 09.07.-22.08.',
    HB: '13.10.-25.10. | 22.12.-05.01. | 02.02.-03.02. | 23.03.-07.04. | 15.05.;26.05. | 02.07.-12.08.',
    HH: '20.10.-31.10. | 17.12.-02.01. | 30.01. | 02.03.-13.03. | 11.05.-15.05. | 09.07.-19.08.',
    HE: '06.10.-18.10. | 22.12.-10.01. | -- | 30.03.-10.04. | -- | 29.06.-07.08.',
    MV: '02.10.;20.10.-24.10.;03.11. | 20.12.-03.01. | 09.02.-20.02. | 30.03.-08.04. | 15.05.;22.05.-26.05. | 13.07.-22.08.',
    NI: '13.10.-25.10. | 22.12.-05.01. | 02.02.-03.02. | 23.03.-07.04. | 15.05.;26.05. | 02.07.-12.08.',
    NW: '13.10.-25.10. | 22.12.-06.01. | -- | 30.03.-11.04. | 26.05. | 20.07.-01.09.',
    RP: '13.10.-24.10. | 22.12.-07.01. | -- | 30.03.-10.04. | -- | 29.06.-07.08.',
    SL: '13.10.-24.10. | 22.12.-02.01. | 16.02.-20.02. | 07.04.-17.04. | -- | 29.06.-07.08.',
    SN: '06.10.-18.10. | 22.12.-02.01. | 09.02.-21.02. | 03.04.-10.04. | 15.05. | 04.07.-14.08.',
    ST: '13.10.-25.10. | 22.12.-05.01. | 31.01.-06.02. | 30.03.-04.04. | 26.05.-29.05. | 04.07.-14.08.',
    SH: '20.10.-30.10. | 19.12.-06.01. | -- | 26.03.-10.04. | 15.05. | 04.07.-15.08.',
    TH: '06.10.-18.10. | 22.12.-03.01. | 16.02.-21.02. | 07.04.-17.04. | 15.05. | 04.07.-14.08.',
  },
  2026: {
    BW: '26.10.-30.10.;31.10. | 23.12.-09.01. | -- | 25.03.;30.03.-03.04. | 18.05.-29.05. | 29.07.-11.09.',
    BY: '02.11.-06.11. | 24.12.-08.01. | -- | 08.02.-12.02.;22.03.-02.04. | 18.05.-28.05. | 02.08.-13.09.',
    BE: '19.10.-31.10. | 23.12.-02.01. | 01.02.-06.02. | 22.03.-02.04. | 07.05.;18.05.-19.05. | 01.07.-14.08.',
    BB: '19.10.-30.10. | 23.12.-02.01. | 01.02.-06.02. | 22.03.-03.04. | 18.05. | 01.07.-14.08.',
    HB: '12.10.-24.10. | 23.12.-09.01. | 01.02.-02.02. | 22.03.-03.04. | 07.05.;18.05. | 08.07.-18.08.',
    HH: '19.10.-30.10. | 21.12.-01.01. | 29.01. | 01.03.-12.03. | 07.05.-14.05. | 01.07.-11.08.',
    HE: '05.10.-17.10. | 23.12.-12.01. | -- | 22.03.-02.04. | -- | 28.06.-06.08.',
    MV: '15.10.-24.10. | 21.12.-02.01. | 08.02.-19.02. | 24.03.-02.04. | 07.05.;14.05.-18.05. | 05.07.-14.08.',
    NI: '12.10.-24.10. | 23.12.-09.01. | 01.02.-02.02. | 22.03.-03.04. | 07.05.;18.05. | 08.07.-18.08.',
    NW: '17.10.-31.10. | 23.12.-06.01. | -- | 22.03.-03.04. | 18.05. | 19.07.-31.08.',
    RP: '05.10.-16.10. | 23.12.-08.01. | -- | 22.03.-02.04. | -- | 28.06.-06.08.',
    SL: '05.10.-16.10. | 21.12.-31.12. | 08.02.-12.02. | 30.03.-09.04. | -- | 28.06.-06.08.',
    SN: '12.10.-24.10. | 23.12.-02.01. | 08.02.-19.02. | 26.03.-02.04. | 07.05.;15.05.-18.05. | 10.07.-20.08.',
    ST: '19.10.-30.10. | 21.12.-02.01. | 01.02.-06.02. | 22.03.-27.03. | 15.05.-22.05. | 10.07.-20.08.',
    SH: '12.10.-24.10. | 21.12.-06.01. | -- | 30.03.-10.04. | 07.05. | 03.07.-14.08.',
    TH: '12.10.-24.10. | 23.12.-02.01. | 01.02.-06.02. | 22.03.-03.04. | 07.05. | 10.07.-20.08.',
  },
  2027: {
    BW: '02.11.-06.11. | 23.12.-08.01. | -- | 13.04.;18.04.-22.04. | 06.06.-17.06. | 27.07.-09.09.',
    BY: '02.11.-05.11. | 24.12.-07.01. | -- | 28.02.-03.03.;10.04.-21.04. | 06.06.-16.06. | 31.07.-11.09.',
    BE: '11.10.-23.10. | 22.12.-31.12. | 31.01.-05.02. | 10.04.-22.04. | 26.05.;01.06.-02.06. | 01.07.-12.08.',
    BB: '11.10.-23.10. | 23.12.-31.12. | 31.01.-05.02. | 10.04.-22.04. | -- | 29.06.-12.08.',
    HB: '18.10.-30.10. | 23.12.-08.01. | 31.01.-01.02. | 10.04.-22.04. | 26.05.;06.06. | 20.07.-30.08.',
    HH: '11.10.-22.10. | 20.12.-31.12. | 28.01. | 06.03.-17.03. | 22.05.-26.05. | 03.07.-11.08.',
    HE: '04.10.-16.10. | 23.12.-11.01. | -- | 03.04.-14.04. | -- | 03.07.-11.08.',
    MV: '14.10.-23.10. | 22.12.-04.01. | 05.02.-17.02.;18.02. | 12.04.-21.04. | 26.05.;02.06.-06.06. | 26.06.-05.08.',
    NI: '16.10.-30.10. | 23.12.-08.01. | 31.01.-01.02. | 10.04.-22.04. | 26.05.;06.06. | 20.07.-30.08.',
    NW: '23.10.-06.11. | 24.12.-08.01. | -- | 10.04.-22.04. | -- | 10.07.-22.08.',
    RP: '04.10.-15.10. | 23.12.-07.01. | -- | 10.04.-21.04. | -- | 03.07.-11.08.',
    SL: '04.10.-15.10. | 20.12.-31.12. | 21.02.-29.02. | 12.04.-21.04. | -- | 03.07.-11.08.',
    SN: '11.10.-23.10. | 23.12.-01.01. | 14.02.-26.02. | 14.04.-22.04. | 26.05. | 22.07.-01.09.',
    ST: '18.10.-23.10. | 20.12.-31.12. | 07.02.-12.02. | 10.04.-22.04. | 03.06.-10.06. | 22.07.-01.09.',
    SH: '11.10.-23.10. | 23.12.-08.01. | -- | 03.04.-15.04. | 26.05. | 24.06.-04.08.',
    TH: '09.10.-23.10. | 23.12.-31.12. | 07.02.-12.02. | 03.04.-15.04. | 26.05. | 22.07.-01.09.',
  },
  2028: {
    BW: '30.10.-03.11. | 23.12.-05.01. | -- | 26.03.-07.04. | 22.05.-01.06. | 26.07.-08.09.',
    BY: '30.10.-03.11. | 23.12.-05.01. | -- | 12.02.-16.02.;26.03.-06.04. | 22.05.-01.06. | 30.07.-10.09.',
    BE: '02.10.-14.10. | 22.12.-02.01. | 29.01.-03.02.;09.03. | 26.03.-06.04.;30.04. | 11.05.;22.05.-25.05. | 01.07.-11.08.',
    BB: '02.10.-14.10. | 22.12.-02.01. | 29.01.-03.02. | 26.03.-06.04. | 22.05. | 28.06.-11.08.',
    HB: '02.10.;23.10.-04.11. | 27.12.-06.01. | 01.02.-02.02. | 19.03.-03.04.;30.04. | 11.05.;22.05. | 19.07.-29.08.',
    HH: '02.10.-13.10.;30.10. | 18.12.-29.12. | 02.02. | 05.03.-16.03. | 11.05.-18.05. | 02.07.-10.08.',
    HE: '09.10.-20.10. | 27.12.-12.01. | -- | 29.03.-13.04. | -- | 16.07.-24.08.',
    MV: '02.10.;23.10.-28.10.;30.10. | 22.12.-02.01. | 05.02.-16.02. | 09.03.;28.03.-06.04.;30.04. | 11.05.;18.05.-22.05. | 18.06.-28.07.',
    NI: '02.10.;23.10.-04.11. | 27.12.-06.01. | 01.02.-02.02. | 19.03.-03.04.;30.04. | 11.05.;22.05. | 19.07.-29.08.',
    NW: '23.10.-04.11. | 21.12.-05.01. | -- | 26.03.-07.04. | 22.05. | 02.07.-14.08.',
    RP: '09.10.-20.10. | 21.12.-08.01. | -- | 26.03.-06.04. | -- | 16.07.-24.08.',
    SL: '09.10.-20.10. | 20.12.-02.01. | 12.02.-16.02. | 26.03.-06.04. | 22.05.-25.05. | 16.07.-24.08.',
    SN: '23.10.-03.11. | 23.12.-03.01. | 05.02.-16.02. | 29.03.-06.04. | 11.05.;19.05.-22.05. | 21.07.-31.08.',
    ST: '02.10.;30.10.-03.11. | 21.12.-02.01. | 05.02.-10.02. | 26.03.-31.03. | 30.04.;11.05.-25.05. | 21.07.-31.08.',
    SH: '16.10.-30.10. | 21.12.-05.01. | -- | 23.03.-06.04. | 11.05. | 23.06.-03.08.',
    TH: '23.10.-03.11. | 23.12.-05.01. | 12.02.-17.02. | 26.03.-07.04. | 11.05. | 21.07.-31.08.',
  },
};

/** Summer 2030 from the long-term KMK Sommerferienregelung (other 2029/30 holidays not yet published). */
const SUMMER_ONLY = {
  2030: {
    BW: '25.07.-07.09.', BY: '29.07.-09.09.', BE: '04.07.-17.08.', BB: '04.07.-17.08.',
    HB: '11.07.-21.08.', HH: '04.07.-14.08.', HE: '22.07.-30.08.', MV: '01.07.-10.08.',
    NI: '11.07.-21.08.', NW: '24.06.-06.08.', RP: '22.07.-30.08.', SL: '22.07.-30.08.',
    SN: '13.07.-23.08.', ST: '13.07.-23.08.', SH: '08.07.-17.08.', TH: '13.07.-23.08.',
  },
};

export const SCHOOL_KIND_LABELS = {
  autumn: 'عطلة الخريف',
  christmas: 'عطلة عيد الميلاد ورأس السنة',
  winter: 'عطلة الشتاء',
  spring: 'عطلة الربيع والفصح',
  whitsun: 'عطلة الصعود والعنصرة',
  summer: 'العطلة الصيفية',
};
const COLUMN_KINDS = ['autumn', 'christmas', 'winter', 'spring', 'whitsun', 'summer'];

function parseDayMonth(text) {
  const m = /^(\d{2})\.(\d{2})\.?$/.exec(text.trim());
  if (!m) throw new Error(`Bad KMK date "${text}"`);
  return { day: Number(m[1]), month: Number(m[2]) };
}

function isoOf(year, { month, day }) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * One school year's cell → periods. startYear = calendar year of the autumn term.
 * Autumn and a Christmas start fall in startYear; a Christmas end in January and
 * every later column fall in startYear + 1.
 */
function parseCell(cell, columnIndex, startYear) {
  const out = [];
  if (!cell || cell.trim() === '--') return out;
  for (const part of cell.split(';')) {
    const [a, b] = part.split('-').map((s) => s.trim());
    const start = parseDayMonth(a);
    const end = b ? parseDayMonth(b) : start;
    let startYearFor;
    let endYearFor;
    if (columnIndex === 0) {
      startYearFor = startYear;
      endYearFor = startYear;
    } else if (columnIndex === 1) {
      startYearFor = start.month === 12 ? startYear : startYear + 1;
      endYearFor = end.month === 12 ? startYear : startYear + 1;
    } else {
      startYearFor = startYear + 1;
      endYearFor = startYear + 1;
    }
    let kind = COLUMN_KINDS[columnIndex];
    // Bavaria's "Frühjahrsferien" (carnival week) sit in the Easter column but fall in February/early March.
    if (kind === 'spring' && start.month <= 2) kind = 'winter';
    out.push({ kind, start: isoOf(startYearFor, start), end: isoOf(endYearFor, end), schoolYear: `${startYear}/${startYear + 1}` });
  }
  return out;
}

function daysBetweenInclusive(startIso, endIso) {
  const [ys, ms, ds] = startIso.split('-').map(Number);
  const [ye, me, de] = endIso.split('-').map(Number);
  return Math.round((Date.UTC(ye, me - 1, de) - Date.UTC(ys, ms - 1, ds)) / 86_400_000) + 1;
}

/** Every published school-holiday period for one state, sorted by start date. */
export function getStateSchoolHolidays(code) {
  const periods = [];
  for (const [startYear, table] of Object.entries(KMK_TABLES)) {
    const row = table[code];
    if (!row) continue;
    row.split('|').forEach((cell, index) => {
      periods.push(...parseCell(cell, index, Number(startYear)));
    });
  }
  for (const [year, table] of Object.entries(SUMMER_ONLY)) {
    if (!table[code]) continue;
    for (const period of parseCell(table[code], 5, Number(year) - 1)) periods.push(period);
  }
  return periods
    .map((period) => ({ ...period, days: daysBetweenInclusive(period.start, period.end), labelAr: SCHOOL_KIND_LABELS[period.kind] }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Last calendar date covered by any published table (for "not yet published" notes). */
export function getLastPublishedSchoolDate(code) {
  const periods = getStateSchoolHolidays(code);
  return periods.length ? periods[periods.length - 1].end : null;
}

// ── Page view model ──────────────────────────────────────────────────────────

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function localIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dayMonthAr(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_AR[m - 1]}`;
}

/** "29 يوليو – 11 سبتمبر 2027" / "7 مايو 2027" — year once, at the end. */
export function formatPeriodAr(startIso, endIso) {
  const endYear = endIso.slice(0, 4);
  if (startIso === endIso) return `${dayMonthAr(startIso)} ${endYear}`;
  const startYear = startIso.slice(0, 4);
  const startLabel = startYear === endYear ? dayMonthAr(startIso) : `${dayMonthAr(startIso)} ${startYear}`;
  return `${startLabel} – ${dayMonthAr(endIso)} ${endYear}`;
}

/**
 * Per state: the school holidays still ahead in the next 12 months (current one
 * flagged), and the public holidays this state adds on top of the 9 nationwide
 * ones, for `year`.
 */
export function buildGermanyStatesView(nowMs, year) {
  const today = localIso(new Date(nowMs));
  const horizon = localIso(new Date(new Date(nowMs).setFullYear(new Date(nowMs).getFullYear() + 1)));
  return GERMANY_STATES.map((state) => {
    const school = getStateSchoolHolidays(state.code)
      .filter((p) => p.end >= today && p.start <= horizon)
      .map((p) => ({
        kind: p.kind,
        labelAr: p.labelAr,
        periodAr: formatPeriodAr(p.start, p.end),
        days: p.days,
        start: p.start,
        end: p.end,
        current: p.start <= today && p.end >= today,
      }));
    const summer = getStateSchoolHolidays(state.code).find((p) => p.kind === 'summer' && p.start.startsWith(String(year)));
    const extras = getStatePublicHolidays(state.code, year)
      .filter((h) => !h.nationwide)
      .map((h) => ({ key: h.key, nameAr: h.nameAr, dateAr: `${h.date.getDate()} ${MONTHS_AR[h.date.getMonth()]}`, partial: h.partial, noteAr: h.noteAr }));
    const statewideCount = getStatePublicHolidays(state.code, year).filter((h) => !h.partial).length;
    return {
      code: state.code,
      slug: state.slug,
      nameAr: state.nameAr,
      nameDe: state.nameDe,
      nameLocal: state.nameDe,
      next: school[0] || null,
      school,
      summerStart: summer?.start || null,
      summerEnd: summer?.end || null,
      summerAr: summer ? formatPeriodAr(summer.start, summer.end) : null,
      extras,
      statewideCount,
    };
  });
}
