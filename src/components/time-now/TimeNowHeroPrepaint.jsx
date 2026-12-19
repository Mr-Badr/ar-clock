import { prepaintScript, TIME_NOW_HERO_ID } from './time-now-prepaint';

/**
 * Server Component. Render it directly after <TimeNowHero>, with the same raw
 * IANA zone (omit for the visitor's own zone). Rendered on the server only, so
 * client React never builds the <script> element.
 */
export default function TimeNowHeroPrepaint({ timezone }) {
  const tz = typeof timezone === 'string' && timezone.includes('/') ? timezone : null;
  return <script dangerouslySetInnerHTML={{ __html: prepaintScript(TIME_NOW_HERO_ID, tz) }} />;
}
