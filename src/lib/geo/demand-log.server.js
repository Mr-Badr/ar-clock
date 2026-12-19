import 'server-only';

/**
 * City demand signal: one JSON line per event on stdout, prefixed "[geo-demand]", so the VPS can
 * extract it without a database:
 *
 *   docker logs <app-container> --since 720h 2>&1 | grep '\[geo-demand\]' > geo-demand.log
 *   node scripts/geo/geo-demand-report.mjs --logs=geo-demand.log [--gsc=Queries.csv]
 *
 * Events: search (no published match / catalog match), select (picker chose an unpublished city
 * or a district), page (an unpublished city page was rendered). No IP, no user id: a query string
 * and a city key are all it records.
 */
export function logGeoDemand(event) {
  try {
    const line = JSON.stringify({ at: new Date().toISOString(), ...event });
    console.info(`[geo-demand] ${line}`);
  } catch {
    // Logging must never break a request.
  }
}
