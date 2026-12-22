/**
 * Shareable countdown codes — the whole countdown lives in the URL
 * (/countdown/c/<code>), so there is no database, no account and nothing to
 * expire. The code is base64url-encoded compact JSON. Works the same on the
 * server (Node 18+ has btoa/atob/TextEncoder) and in the browser.
 *
 * Payload keys (short on purpose — they end up in every shared link):
 *   t  title (≤ 80 chars, sanitized)
 *   d  target instant, epoch SECONDS
 *   z  creator's Date#getTimezoneOffset() in minutes at creation (UTC+3 → -180).
 *      Used to show the event's date/time in the creator's frame — the server
 *      runs in UTC, so without it a midnight-in-Riyadh event shows the day before.
 *   k  template key (see templates.js) — optional
 *   h  theme key (see themes.js) — optional
 *   m  message shown when the moment arrives (≤ 140 chars) — optional
 *   r  1 = repeats every year — optional
 *   c  'h' = the yearly repeat follows the Hijri date — optional
 *   s  creation instant, epoch SECONDS — drives the "how far along" progress
 *   u  visible units bitmask (days 1, hours 2, minutes 4, seconds 8) — optional, default all
 *   x  hidden card parts bitmask (see display.js) — optional
 *   v  digit style: 'p' plain, 'a' accent — optional, default boxes
 *   a  'c' = centred layout — optional
 */

import { sanitizeCountdownTitle } from '@/lib/countdown/resolve';
import { isCountdownTemplateKey } from '@/lib/countdown/templates';
import { isCountdownThemeKey } from '@/lib/countdown/themes';
import { decodeCountdownDisplay, encodeCountdownDisplay } from '@/lib/countdown/display';

export const MAX_MESSAGE_LENGTH = 140;
const MAX_CODE_LENGTH = 1500;
// Supported target window — matches the Hijri/Gregorian engine's practical range
// and keeps nonsense dates out of OG images and metadata.
const MIN_EPOCH_S = Date.UTC(1925, 0, 1) / 1000;
const MAX_EPOCH_S = Date.UTC(2075, 0, 1) / 1000;

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function sanitizeCountdownMessage(raw) {
  const value = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!value) return '';
  return value.length > MAX_MESSAGE_LENGTH ? value.slice(0, MAX_MESSAGE_LENGTH).trim() : value;
}

function toInt(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : NaN;
}

/**
 * Validates and normalizes a raw payload object. Returns null when the
 * countdown cannot be shown (missing title, impossible date…).
 */
export function normalizeCountdownPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const title = sanitizeCountdownTitle(raw.t);
  const targetS = toInt(raw.d);
  if (!title || !Number.isFinite(targetS) || targetS < MIN_EPOCH_S || targetS > MAX_EPOCH_S) return null;

  let tzOffset = toInt(raw.z);
  if (!Number.isFinite(tzOffset) || tzOffset < -840 || tzOffset > 720) tzOffset = -180;

  const createdS = toInt(raw.s);

  return {
    title,
    targetMs: targetS * 1000,
    tzOffset,
    template: isCountdownTemplateKey(raw.k) ? raw.k : '',
    theme: isCountdownThemeKey(raw.h) ? raw.h : '',
    message: sanitizeCountdownMessage(raw.m),
    yearly: raw.r === 1 || raw.r === '1',
    hijriYearly: (raw.r === 1 || raw.r === '1') && raw.c === 'h',
    createdMs: Number.isFinite(createdS) && createdS >= MIN_EPOCH_S && createdS <= MAX_EPOCH_S
      ? createdS * 1000
      : 0,
    display: decodeCountdownDisplay(raw),
  };
}

/** payload → compact JSON keys → base64url */
export function encodeCountdownCode(payload) {
  const compact = {
    t: sanitizeCountdownTitle(payload.title),
    d: Math.round(payload.targetMs / 1000),
    z: Number.isFinite(payload.tzOffset) ? payload.tzOffset : -180,
  };
  if (payload.template) compact.k = payload.template;
  if (payload.theme) compact.h = payload.theme;
  const message = sanitizeCountdownMessage(payload.message);
  if (message) compact.m = message;
  if (payload.yearly) {
    compact.r = 1;
    if (payload.hijriYearly) compact.c = 'h';
  }
  if (payload.createdMs) compact.s = Math.round(payload.createdMs / 1000);
  Object.assign(compact, encodeCountdownDisplay(payload.display));
  return toBase64Url(JSON.stringify(compact));
}

/** base64url → normalized payload, or null for anything invalid. Never throws. */
export function decodeCountdownCode(code) {
  try {
    const value = decodeURIComponent(String(code || ''));
    if (!value || value.length > MAX_CODE_LENGTH || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
    return normalizeCountdownPayload(JSON.parse(fromBase64Url(value)));
  } catch {
    return null;
  }
}

export function buildCountdownSharePath(payload) {
  return `/countdown/c/${encodeCountdownCode(payload)}`;
}
