/**
 * Shared rules for turning the VPS cities import (cities.csv) into site data: verified Arabic name
 * overrides, exclusions, Arabic name cleaning and quality checks, distance helpers, CSV reader.
 * Used by select-city-additions.mjs (published cities) and build-geo-catalog.mjs (search catalog).
 */
import fs from 'node:fs';

// Verified names (the CSV's Arabic is wrong or a raw transliteration for these).
export const NAME_OVERRIDES = {
  'MA:mohammedia': 'المحمدية',
  'MA:sale-al-jadida': 'سلا الجديدة',
  'MA:al-fqih-ben-calah': 'الفقيه بن صالح',
  'MA:dchira-el-jihadia': 'الدشيرة الجهادية',
  'IQ:soran': 'سوران',
  'IQ:al-amarah': 'العمارة',
  'IQ:as-samawah': 'السماوة',
  'DZ:el-oued': 'الوادي',
  'DZ:el-achir': 'العشير',
  'EG:al-hawamidiyah': 'الحوامدية',
  'SA:tarut': 'تاروت',
  'AE:ras-al-khaimah': 'رأس الخيمة',
  'AE:mohammed-bin-zayed-city': 'مدينة محمد بن زايد',
  'FR:cergy-pontoise': 'سيرجي بونتواز',
  'EG:al-kharijah': 'الخارجة',
  'EG:tukh': 'طوخ',
  'EG:ihnasiyah': 'إهناسيا',
  'SA:al-khafji': 'الخفجي',
  'IQ:zaxo': 'زاخو',
  'IQ:tuz-khurmatu': 'طوز خورماتو',
  'SY:izaz': 'أعزاز',
  'OM:ibri': 'عبري',
  'OM:sohar': 'صحار',
  'OM:sur': 'صور',
  'OM:ibra': 'إبراء',
  'LB:tyre': 'صور',
  'PS:surif-city': 'صوريف',
  'MR:el-ayoun': 'العيون',
  'DZ:assi-bou-nif': 'حاسي بونيف',
  'AE:al-sajaah': 'السجعة',
  // Correct French/Spanish spellings that trip the "يي" machine-transliteration check.
  'FR:montpellier': 'مونبلييه',
  'FR:poitiers': 'بواتييه',
  'FR:beziers': 'بيزييه',
  'FR:charleville-mezieres': 'شارلفيل ميزيير',
  'FR:hyeres': 'هيير',
  'DE:jena': 'ينا',
  'ES:gasteiz-vitoria': 'فيتوريا',
  'ES:oviedo': 'أوفييدو',
  'BE:liege': 'لييج',
  'US:worcester': 'ووستر',
  'US:lafayette': 'لافاييت',
  'CA:trois-rivieres': 'تروا ريفيير',
  'GB:burton-upon-trent': 'بيرتون أبون ترنت',
  'MA:souq-sebt-oulad-nemma': 'سوق السبت أولاد النمة',
  'MA:sidi-kacem': 'سيدي قاسم',
  'MA:ouarzazate': 'ورزازات',
  'US:elk-grove': 'إلك غروف',
  'US:alexandria': 'ألكساندريا',
  'US:athens': 'أثينز',
  'TR:izmit': 'إزميت',
  'TR:siverek': 'سيفيرك',
  'TR:kiziltepe': 'قزل تبه',
  'TR:salihli': 'صاليحلي',
  'TR:turgutlu': 'تورغوتلو',
  'TR:samandag': 'سمانداغ',
  'TR:mustafakemalpasa': 'مصطفى كمال باشا',
  'SD:kosti': 'كوستي',
  'SY:al-tabqa': 'الطبقة',
  'LY:as-sawani': 'السواني',
  'DZ:ali-mendjeli': 'علي منجلي',
  'DZ:district-of-taher': 'الطاهير',
  'DZ:oued-rhiou': 'وادي رهيو',
  'EG:bush': 'ناصر',
  'QA:az-zaayin': 'الظعاين',
  'QA:muaydhir-rawdat-rashid': 'معيذر',
  'AE:khalifah-a-city': 'مدينة خليفة',
  'AE:khawr-fakkan': 'خورفكان',
  'FR:evry': 'إيفري',
  'FR:narbonne': 'ناربون',
  'FR:saint-quentin': 'سان كانتان',
  'FR:bourges': 'بورج',
  'FR:marne-la-vallee': 'مارن لا فاليه',
  'IT:trieste': 'ترييستي',
  'NL:almere-stad': 'ألمير',
  'NL:hoofddorp': 'هوفدورب',
  'ES:albacete': 'ألباسيتي',
  'MR:ayoun-el-atrous': 'العيون',
};

// Distinct cities with their own searches that sit inside a bigger city's absorb radius.
export const FORCE_INCLUDE = new Set(['MA:mohammedia', 'MA:temara', 'SA:khobar', 'SA:al-qatif', 'LB:jounieh']);
// Districts the CSV lists as cities (Thuqbah is part of Al Khobar).
export const EXCLUDE = new Set([
  'SA:thuqbah',
  // Unincorporated suburbs / districts / raw transliterations with no Arabic search identity, and
  // names that clash with a far better-known city (Vancouver WA vs Vancouver BC).
  'US:tri-cities', 'US:east-hampton', 'US:east-independence', 'US:meads', 'US:paradise',
  'US:spring-valley', 'US:enterprise', 'US:universal-city', 'US:valencia', 'US:north-stamford',
  'US:vancouver', 'US:cypress', 'GB:saint-peters', 'GB:mendip', 'MA:ben-jerrar',
  'IT:mestre', 'IT:acilia-castel-fusano-ostia-antica', 'MR:mbera', 'MR:el-ayoun',
]);

export const LATIN = /[A-Za-z\u00C0-\u024F]/;
// Signs of letter-by-letter machine transliteration ("ال هاواميديياه", "دتشيرا يل جيهاديا").
export const MACHINE = /(^|\s)(ال|يل|ي|ليس)\s|سس|يي|ىي|ووو|اررون|ديياه|يياه|تت|يلل|ساينت|['’]/;
export const ADMIN_PREFIX = /^(ولاية|محافظة|منطقة|إمارة|بلدية|مقاطعة|عمالة|إقليم|شعبية|قضاء|ناحية)\s+/;
export const ADMIN_NAME = /(^|\s)(حي|دائرة|قسم|مركز)\s/;

export function cleanArabic(name) {
  return String(name || '')
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u0671/g, 'ا')
    // Persian / Maghrebi letters → the standard letters people type in Google.
    .replace(/\u06A9/g, 'ك').replace(/[\u06CC\u06D2]/g, 'ي').replace(/\u0686/g, 'ج').replace(/[\u06A4\u06A8]/g, 'ق')
    .replace(ADMIN_PREFIX, '')
    .replace(/^بلدة\s+/, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .split('،')[0]
    .replace(/\s+/g, ' ')
    .trim();
}

export function km(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function absorbRadiusKm(population) {
  if (population >= 3000000) return 30;
  if (population >= 1000000) return 20;
  if (population >= 300000) return 12;
  return 7;
}

export function readCsv(p) {
  const text = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...data] = rows;
  return data.filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((k, i) => [k, r[i]])));
}

/** A cleaned Arabic name that is usable as a page/search label (no Latin, no machine transliteration). */
export function isUsableArabicName(nameAr) {
  return Boolean(nameAr) && !LATIN.test(nameAr) && !MACHINE.test(nameAr) && !ADMIN_NAME.test(nameAr);
}

/** Final Arabic name for a CSV row, or null when it cannot be trusted. */
export function resolveArabicName(countryCode, citySlug, rawNameAr) {
  const key = `${countryCode}:${citySlug}`;
  if (NAME_OVERRIDES[key]) return NAME_OVERRIDES[key];
  const cleaned = cleanArabic(rawNameAr);
  return isUsableArabicName(cleaned) ? cleaned : null;
}
