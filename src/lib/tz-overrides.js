/**
 * Corrections for time-zone rules newer than the runtime's bundled tzdata.
 *
 * Morocco returned permanently to GMT+0 on 20 September 2026 (decree repealing
 * the 2018 GMT+1 rule; IANA tzdata 2026c). Runtimes bundling older ICU data
 * (Node 20/24 as of 2026-12 ship tzdata 2026b) still render Africa/Casablanca
 * as GMT+1 with a Ramadan switch to GMT+0, so every server-rendered Moroccan
 * time (imsakiya, prayer/sunrise times, offsets, the live clock in browsers
 * with old data) would be one hour late.
 *
 * effectiveTimeZone() maps those zones to Etc/GMT only while the runtime is
 * stale. It checks the runtime once: when the bundled tzdata already says
 * Casablanca is GMT+0 in January 2027, the override switches itself off.
 *
 * Remove an entry once production runs tzdata >= the version that has it.
 */

const PERMANENT_GMT_ZONES = new Set(['Africa/Casablanca', 'Africa/El_Aaiun']);
const PROBE_DATE = new Date(Date.UTC(2027, 0, 15, 12)); // after the switch, outside Ramadan

let runtimeStale;
function runtimeHasStaleMoroccoRule() {
  if (runtimeStale !== undefined) return runtimeStale;
  try {
    const label = new Intl.DateTimeFormat('en', { timeZone: 'Africa/Casablanca', timeZoneName: 'shortOffset' })
      .formatToParts(PROBE_DATE)
      .find((p) => p.type === 'timeZoneName')?.value;
    runtimeStale = label !== 'GMT' && label !== 'GMT+0' && label !== 'UTC';
  } catch {
    runtimeStale = false;
  }
  return runtimeStale;
}

/** The IANA zone to hand to Intl for formatting `tz` correctly today. */
export function effectiveTimeZone(tz) {
  if (tz && PERMANENT_GMT_ZONES.has(tz) && runtimeHasStaleMoroccoRule()) return 'Etc/GMT';
  return tz;
}

/** Test hook: force the stale/fresh detection. */
export function __setRuntimeStaleForTests(value) {
  runtimeStale = value;
}
