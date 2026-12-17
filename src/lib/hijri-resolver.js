/**
 * lib/hijri-resolver.js
 * Network-free Hijri holiday resolver.
 *
 * Why this matters:
 * - holiday pages must not depend on a live external calendar API during SSR
 * - local conversion removes request stalls that can leave browsers with only
 *   the streamed layout shell
 * - build/start output becomes deterministic and much closer to Next.js 16 best
 *   practices for cacheable server rendering
 */

import { getCachedNowIso } from '@/lib/date-utils';
import { getCountryCalendarConfig } from './calendar-config.js';
import { convertDate } from './date-adapter.ts';
import { HIJRI_MONTHS_AR } from './holidays-engine.js';
import { getHijriCountryOffset, shiftIsoDate } from './hijri-country-offsets.js';
import { logError } from '@/lib/observability';

function getCalendarMethodForCountry(countryCode) {
  const normalizedCode = String(countryCode || '').trim().toUpperCase();
  if (['SA', 'AE', 'KW', 'QA', 'BH', 'OM'].includes(normalizedCode)) return 'umalqura';
  // Turkey: Diyanet's published 1448 dates (Mi'raj 5 Jan, Berat 23 Jan, first fast
  // Mon 8 Feb, Eid 9 Mar, Kurban 16 May 2027) match Umm al-Qura, while our
  // "astronomical" algorithm put 1 Ramadan on Sun 7 Feb. Verified 2026-12-15.
  return 'umalqura';
}

function startOfUtcDay(dateLike) {
  const date = dateLike instanceof Date ? new Date(dateLike) : new Date(dateLike);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

// Pure local arithmetic on the UTC calendar day (YYYY-MM-DD); see the memory
// note on resolveAllHijriEvents for why nothing here is `'use cache'`.
function todayHijriYear(dayIso) {
  try {
    return convertDate({
      date: dayIso,
      toCalendar: 'hijri',
      method: 'umalqura',
    }).year;
  } catch {
    const now = new Date(`${dayIso}T00:00:00Z`);
    return Math.floor((now.getTime() - new Date('0622-07-19').getTime()) / (354.37 * 86_400_000));
  }
}

// `now` comes from the caller's cached clock (never an argument-less `new Date()`,
// which Cache Components rejects outside a cached scope during prerendering).
function roughFallback(hMonth, hDay, now) {
  const EP = new Date('0622-07-19').getTime();
  const MSY = 354.37 * 86_400_000;
  let yr = Math.floor((now.getTime() - EP) / MSY);
  let t = new Date(EP + yr * MSY + (hMonth - 1) * 29.53 * 86_400_000 + (hDay - 1) * 86_400_000);

  // Ensure it is in the future
  while (t <= now) {
    yr++;
    t = new Date(EP + yr * MSY + (hMonth - 1) * 29.53 * 86_400_000 + (hDay - 1) * 86_400_000);
  }
  return t;
}

/**
 * resolveAllHijriEvents(events)
 * Returns plain object: { [slug]: { isoString, label, labelShort, variance, localSighting, note, accuracy } }
 *
 * Memory note (2026-12-16, production OOM investigation): deliberately NOT
 * `'use cache'`. This used to be cached with the callers' arguments as the key:
 * full event objects (~34 KB of rich content each) plus a minute-level
 * `nowIso`, i.e. a new entry per event, per alias country, per minute. Heap
 * snapshots on Linux/Node 20 showed every `'use cache'` entry created during a
 * render keeps that whole render reachable (its stored stream/promise holds the
 * request's async context), so a crawl of distinct holiday URLs grew the heap
 * until the 512 MB limit killed the process. The work itself is local
 * calendar arithmetic (no I/O), so it now runs uncached on the cached clock
 * (`getCachedNowIso`, one shared entry per minute) and new URLs add no
 * cache entries.
 */
export async function resolveAllHijriEvents(events, options = {}) {
  const hijri = (Array.isArray(events) ? events : []).filter((e) => e?.type === 'hijri');
  if (!hijri.length) return {};

  // Every date derived below (base Hijri year, "today" for the >= check)
  // depends only on the UTC calendar day of `nowIso`.
  const nowIso = String(options.nowIso || await getCachedNowIso());
  const dayIso = nowIso.slice(0, 10);
  const baseYear = todayHijriYear(dayIso);
  const now = startOfUtcDay(nowIso);

  const out = {};
  for (const ev of hijri) {
    const cfg = getCountryCalendarConfig(ev._countryCode);
    const method = getCalendarMethodForCountry(ev._countryCode);
    let resolved = null;

    // Check baseYear, +1, +2 in order. Must be >= today.
    for (let o = 0; o <= 2; o++) {
      const year = baseYear + o;
      try {
        const converted = convertDate({
          date: `${year}-${String(ev.hijriMonth).padStart(2, '0')}-${String(ev.hijriDay).padStart(2, '0')}`,
          toCalendar: 'gregorian',
          method,
        });
        // Officially announced month starts that differ from Umm al-Qura (e.g. Morocco).
        const iso = shiftIsoDate(
          converted.formatted.iso,
          getHijriCountryOffset(ev._countryCode, year, ev.hijriMonth),
        );
        const d = startOfUtcDay(`${iso}T00:00:00Z`);
        if (d >= now) {
          resolved = { 
            isoString: iso, 
            ...cfg,
            hijriYear: year,
            hijriMonth: ev.hijriMonth,
            hijriDay: ev.hijriDay,
            hijriLabel: `${ev.hijriDay} ${HIJRI_MONTHS_AR[ev.hijriMonth] || ''} ${year} هـ`
          };
          break;
        }
      } catch (err) {
        logError('hijri-resolver-convert-failed', {
          slug: ev.slug,
          method,
          year,
          hijriMonth: ev.hijriMonth,
          hijriDay: ev.hijriDay,
          message: err?.message || String(err),
        });
      }
    }

    // Last resort fallback
    if (!resolved) {
      const fb = roughFallback(ev.hijriMonth, ev.hijriDay, new Date(nowIso));
      const year = baseYear + 1; // Approx
      resolved = { 
        isoString: fb.toISOString().split('T')[0], 
        ...cfg, 
        accuracy: 'low', 
        note: 'تعذّر تثبيت التاريخ بدقة كافية من التحويل المحلي — التاريخ تقديري.',
        hijriYear: year,
        hijriMonth: ev.hijriMonth,
        hijriDay: ev.hijriDay,
        hijriLabel: `${ev.hijriDay} ${HIJRI_MONTHS_AR[ev.hijriMonth] || ''} ${year} هـ`
      };
    }
    out[ev.slug] = resolved;
  }
  return out;
}
