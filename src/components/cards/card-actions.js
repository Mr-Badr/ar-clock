// Browser-side helpers for the card maker: share link, recent names, download, share, copy.
// Plain functions (no React) so the island stays thin.

const NAMES_KEY = 'miqatona.cards.names';
const MAX_NAMES = 6;

export function readRecentNames() {
  try {
    const raw = window.localStorage.getItem(NAMES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((n) => typeof n === 'string' && n.trim()).slice(0, MAX_NAMES) : [];
  } catch {
    return [];
  }
}

export function rememberName(name) {
  const clean = String(name || '').trim();
  if (!clean) return readRecentNames();
  const next = [clean, ...readRecentNames().filter((n) => n !== clean)].slice(0, MAX_NAMES);
  try {
    window.localStorage.setItem(NAMES_KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: names are a convenience only */
  }
  return next;
}

/**
 * Personal link that reopens the same card for the receiver. Only short fields travel, and they
 * travel in the fragment (#n=…): browsers never send the part after # to a server, and crawlers
 * see one URL per occasion.
 */
export function buildPersonalLink(origin, path, state) {
  const params = new URLSearchParams();
  if (state.name) params.set('n', state.name);
  if (state.family) params.set('f', '1');
  if (state.designId) params.set('d', state.designId);
  if (state.headlineIndex) params.set('h', String(state.headlineIndex));
  if (state.sender) params.set('s', state.sender);
  if (state.message) params.set('m', state.message);
  const query = params.toString();
  return `${origin}${path}${query ? `#${query}` : ''}`;
}

/** Parse #n=&f=&d=&h=&s=&m= (location.hash) back into card state; null when the URL carries no card. */
export function parsePersonalLink(hash, limits) {
  const params = new URLSearchParams((hash || '').replace(/^[#?]/, ''));
  const name = (params.get('n') || '').slice(0, limits.name);
  if (!name) return null;
  const h = Number.parseInt(params.get('h') || '0', 10);
  return {
    name,
    family: params.get('f') === '1',
    designId: (params.get('d') || '').slice(0, 40),
    headlineIndex: Number.isFinite(h) && h >= 0 ? h : 0,
    sender: (params.get('s') || '').slice(0, limits.sender),
    message: (params.get('m') || '').slice(0, limits.message),
  };
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Share the PNG with the native sheet when the browser can share files (most phones),
 * otherwise open WhatsApp with the text + link and download the image so it can be attached.
 * Returns 'shared' | 'cancelled' | 'fallback'.
 */
export async function shareCardImage({ blob, filename, text, title }) {
  const file = typeof File === 'function' ? new File([blob], filename, { type: 'image/png' }) : null;
  if (file && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, filename);
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  return 'fallback';
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

