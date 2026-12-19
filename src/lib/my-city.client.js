'use client';

/**
 * "مدينتي" — the visitor's city, kept in localStorage only (no IP lookup, no server state).
 * Saved when the visitor opens a city's imsakiya or time page; before that, guessed from the
 * browser time zone. Used to turn generic links (Ramadan countdown, date pages) into one-tap
 * links to the visitor's own imsakiya — the page people return to every day of Ramadan.
 */

const MY_CITY_KEY = 'miqatona:my-city:v1';

// Browser time zone → the city most visitors in that zone mean. Only zones with real
// traffic in GSC (Arab countries + the diaspora countries). Unknown zones get no guess.
const TIMEZONE_CITY = {
  'Africa/Cairo': ['egypt', 'cairo', 'القاهرة'],
  'Asia/Riyadh': ['saudi-arabia', 'riyadh', 'الرياض'],
  'Africa/Casablanca': ['morocco', 'casablanca', 'الدار البيضاء'],
  'Africa/Algiers': ['algeria', 'algiers', 'الجزائر العاصمة'],
  'Asia/Baghdad': ['iraq', 'baghdad', 'بغداد'],
  'Asia/Amman': ['jordan', 'amman', 'عمّان'],
  'Asia/Damascus': ['syria', 'damascus', 'دمشق'],
  'Asia/Dubai': ['united-arab-emirates', 'dubai', 'دبي'],
  'Asia/Kuwait': ['kuwait', 'kuwait-city', 'الكويت'],
  'Asia/Qatar': ['qatar', 'doha', 'الدوحة'],
  'Asia/Bahrain': ['bahrain', 'manama', 'المنامة'],
  'Asia/Muscat': ['oman', 'muscat', 'مسقط'],
  'Africa/Tunis': ['tunisia', 'tunis', 'تونس'],
  'Africa/Tripoli': ['libya', 'tripoli', 'طرابلس'],
  'Asia/Beirut': ['lebanon', 'beirut', 'بيروت'],
  'Asia/Gaza': ['palestinian-territory', 'east-jerusalem', 'القدس'],
  'Asia/Hebron': ['palestinian-territory', 'east-jerusalem', 'القدس'],
  'Asia/Jerusalem': ['palestinian-territory', 'east-jerusalem', 'القدس'],
  'Asia/Aden': ['yemen', 'sanaa', 'صنعاء'],
  'Africa/Khartoum': ['sudan', 'khartoum', 'الخرطوم'],
  'Africa/Nouakchott': ['mauritania', 'nouakchott', 'نواكشوط'],
  'Europe/Berlin': ['germany', 'berlin', 'برلين'],
  'Europe/Paris': ['france', 'paris', 'باريس'],
  'Europe/Istanbul': ['turkey', 'istanbul', 'إسطنبول'],
  'Europe/London': ['united-kingdom', 'london', 'لندن'],
  'Europe/Brussels': ['belgium', 'brussels', 'بروكسل'],
  'Europe/Amsterdam': ['the-netherlands', 'amsterdam', 'أمستردام'],
  'Europe/Stockholm': ['sweden', 'stockholm', 'ستوكهولم'],
  'Europe/Madrid': ['spain', 'madrid', 'مدريد'],
  'Europe/Rome': ['italy', 'rome', 'روما'],
  'Europe/Vienna': ['austria', 'vienna', 'فيينا'],
  'Europe/Copenhagen': ['denmark', 'copenhagen', 'كوبنهاغن'],
  'Europe/Oslo': ['norway', 'oslo', 'أوسلو'],
  'America/New_York': ['united-states', 'new-york-city', 'نيويورك'],
  'America/Toronto': ['canada', 'toronto', 'تورونتو'],
  'Australia/Sydney': ['australia', 'sydney', 'سيدني'],
};

function isValidCity(city) {
  return Boolean(
    city
    && typeof city.countrySlug === 'string' && /^[a-z0-9-]+$/.test(city.countrySlug)
    && typeof city.citySlug === 'string' && /^[a-z0-9-]+$/.test(city.citySlug)
    && typeof city.cityAr === 'string' && city.cityAr.length > 0 && city.cityAr.length < 60,
  );
}

export function readMyCity() {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(MY_CITY_KEY) || 'null');
    return isValidCity(parsed) ? { ...parsed, source: 'saved' } : null;
  } catch {
    return null;
  }
}

export function saveMyCity({ countrySlug, citySlug, cityAr }) {
  if (typeof window === 'undefined') return;
  const city = { countrySlug, citySlug, cityAr };
  if (!isValidCity(city)) return;
  try {
    window.localStorage.setItem(MY_CITY_KEY, JSON.stringify(city));
  } catch {
    /* storage full or blocked: the feature simply stays generic */
  }
}

export function guessCityFromTimezone() {
  if (typeof Intl === 'undefined') return null;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const hit = TIMEZONE_CITY[tz];
    return hit ? { countrySlug: hit[0], citySlug: hit[1], cityAr: hit[2], source: 'timezone' } : null;
  } catch {
    return null;
  }
}

/** Saved city first, then the time-zone guess, else null. */
export function resolveMyCity() {
  return readMyCity() || guessCityFromTimezone();
}
