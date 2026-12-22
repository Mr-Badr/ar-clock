/**
 * Countdown card themes. Flat surfaces only (no gradients, no border stripes —
 * .claude/rules/arabic-rtl.md). The themed card is self-contained: its colors
 * do not follow the site's light/dark mode, so every pair below was chosen for
 * ≥ 4.5:1 text contrast on its own background. The same values feed the OG /
 * story images, so a shared preview looks like the page it opens.
 */

export const COUNTDOWN_THEMES = {
  night: { label: 'ليلي', bg: '#0f172a', surface: '#1e293b', fg: '#f8fafc', muted: '#a3b1c6', accent: '#38bdf8', onAccent: '#082f49' },
  rose: { label: 'وردي', bg: '#4a1d2e', surface: '#62293f', fg: '#fff1f4', muted: '#f5c2d0', accent: '#fb7185', onAccent: '#4c0519' },
  emerald: { label: 'زمردي', bg: '#0b3b2e', surface: '#12503f', fg: '#ecfdf5', muted: '#a9dcc7', accent: '#34d399', onAccent: '#022c22' },
  sky: { label: 'سماوي', bg: '#0c3654', surface: '#14486d', fg: '#f0f9ff', muted: '#b3d7ee', accent: '#7dd3fc', onAccent: '#082f49' },
  amber: { label: 'ذهبي', bg: '#422c08', surface: '#5a3d0f', fg: '#fffbeb', muted: '#f3d9a4', accent: '#fbbf24', onAccent: '#451a03' },
  violet: { label: 'بنفسجي', bg: '#2e1a5c', surface: '#3e2777', fg: '#f5f3ff', muted: '#cfc3fd', accent: '#a78bfa', onAccent: '#2e1065' },
  sand: { label: 'رملي فاتح', bg: '#f6efe2', surface: '#ebdfc6', fg: '#2b2112', muted: '#5f4f35', accent: '#9a4a07', onAccent: '#fffbeb' },
  paper: { label: 'أبيض', bg: '#ffffff', surface: '#eef2f7', fg: '#0f172a', muted: '#475569', accent: '#0369a1', onAccent: '#ffffff' },
};

export const DEFAULT_COUNTDOWN_THEME = 'night';

export const COUNTDOWN_THEME_KEYS = Object.keys(COUNTDOWN_THEMES);

export function isCountdownThemeKey(key) {
  return typeof key === 'string' && Object.hasOwn(COUNTDOWN_THEMES, key);
}

export function getCountdownTheme(key) {
  return COUNTDOWN_THEMES[isCountdownThemeKey(key) ? key : DEFAULT_COUNTDOWN_THEME];
}

/** CSS custom properties for a themed element (inline style object). */
export function getCountdownThemeStyle(key) {
  const theme = getCountdownTheme(key);
  return {
    '--cd-bg': theme.bg,
    '--cd-surface': theme.surface,
    '--cd-fg': theme.fg,
    '--cd-muted': theme.muted,
    '--cd-accent': theme.accent,
    '--cd-on-accent': theme.onAccent,
  };
}
