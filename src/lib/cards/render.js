// Card renderer: background art (from designs.js) + an RTL text stack, drawn on a Canvas 2D
// context. The text-fitting helpers are pure (they take a measure function) so they are unit
// tested without a browser.

import { getDesign } from './designs.js';

export const CARD_FORMATS = Object.freeze({
  square: { id: 'square', width: 1080, height: 1080, label: 'مربع' },
  story: { id: 'story', width: 1080, height: 1920, label: 'ستوري' },
});

/** Fallback stacks, used when the island has not passed next/font family names (tests, SSR). */
export const DEFAULT_FONT_STACKS = Object.freeze({
  kufi: '"Reem Kufi", "Noto Sans Arabic", sans-serif',
  ruqaa: '"Aref Ruqaa", "Amiri", serif',
  messiri: '"El Messiri", "Noto Sans Arabic", sans-serif',
  amiri: '"Amiri", "Noto Naskh Arabic", serif',
});

const FONT_WEIGHTS = Object.freeze({ kufi: 700, ruqaa: 700, messiri: 700, amiri: 700 });
const BODY_WEIGHTS = Object.freeze({ kufi: 500, ruqaa: 400, messiri: 500, amiri: 400 });

export const LIMITS = Object.freeze({ name: 40, sender: 40, message: 160 });

/** Normalise user input: trim, collapse whitespace, cap length (counted in code points). */
export function cleanText(value, max) {
  const text = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  const chars = Array.from(text);
  return chars.length > max ? chars.slice(0, max).join('').trim() : text;
}

/**
 * Greedy word wrap. `measure(str)` returns the rendered width. A single word wider than
 * maxWidth stays on its own line (fitText then shrinks the size).
 */
export function wrapLines(text, maxWidth, measure) {
  const words = String(text).split(' ').filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measure(candidate) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Even out a wrapped paragraph: the narrowest width that still yields the same number of lines,
 * so a message never ends on a one-word orphan line ("… من / قلبك").
 */
export function balanceLines(text, maxWidth, measure) {
  const greedy = wrapLines(text, maxWidth, measure);
  if (greedy.length < 2) return greedy;
  let lo = maxWidth * 0.4;
  let hi = maxWidth;
  let best = greedy;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    const lines = wrapLines(text, mid, measure);
    if (lines.length === greedy.length && lines.every((l) => measure(l) <= maxWidth)) {
      best = lines;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

/**
 * Largest font size in [minSize, maxSize] at which `text` fits in maxLines lines of maxWidth.
 * measureAt(str, size) → width. When nothing fits, returns minSize with the last line ellipsised.
 */
export function fitText(
  text,
  { maxWidth, maxSize, minSize, maxLines = 1, step = 2, preferRatio = 0.7 },
  measureAt,
) {
  const clean = String(text ?? '').trim();
  if (!clean) return { size: maxSize, lines: [], overflow: false };
  // Prefer fewer lines: a short greeting on one line at 70%+ of the max size reads better than
  // a bigger size broken into a two-line orphan ("كل عام وأنت / بخير").
  for (let allowed = 1; allowed <= maxLines; allowed += 1) {
    for (let size = maxSize; size >= minSize; size -= step) {
      const lines = wrapLines(clean, maxWidth, (s) => measureAt(s, size));
      if (lines.length <= allowed && lines.every((l) => measureAt(l, size) <= maxWidth)) {
        if (allowed === maxLines || size >= maxSize * preferRatio) {
          return { size, lines: balanceLines(clean, maxWidth, (str) => measureAt(str, size)), overflow: false };
        }
        break;
      }
    }
  }
  let lines = wrapLines(clean, maxWidth, (s) => measureAt(s, minSize));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = `${lines[maxLines - 1]}…`;
    while (last.length > 1 && measureAt(last, minSize) > maxWidth) {
      last = `${last.slice(0, -2).trim()}…`;
    }
    lines[maxLines - 1] = last;
  }
  return { size: minSize, lines, overflow: true };
}

/** Name as printed: optional family form ("عائلة …"), without doubling the prefix. */
export function composeName(name, family = false) {
  const clean = cleanText(name, LIMITS.name);
  if (!clean || !family || clean.startsWith('عائلة') || clean.startsWith('آل ')) return clean;
  return `عائلة ${clean}`;
}

/** Plain-text greeting for "copy text" / WhatsApp. */
export function buildGreetingText({ headline, name, family = false, message, sender, senderPrefix, link }) {
  const parts = [];
  const head = [cleanText(headline, 80), composeName(name, family)].filter(Boolean).join('، ');
  if (head) parts.push(head);
  const msg = cleanText(message, LIMITS.message);
  if (msg) parts.push(msg);
  const from = cleanText(sender, LIMITS.sender);
  if (from) parts.push(`${senderPrefix ? `${senderPrefix} ` : ''}${from}`);
  if (link) parts.push(link);
  return parts.join('\n');
}

function fontString(weight, size, family) {
  return `${weight} ${Math.round(size)}px ${family}`;
}

/** Wait for the Arabic fonts used by a design before drawing (canvas does not trigger loads). */
export async function ensureFonts(design, fonts = DEFAULT_FONT_STACKS) {
  if (typeof document === 'undefined' || !document.fonts?.load) return;
  const keys = new Set([design.type.headline, design.type.name, design.type.body]);
  await Promise.all(
    [...keys].map((key) =>
      document.fonts
        .load(fontString(FONT_WEIGHTS[key], 64, fonts[key] || DEFAULT_FONT_STACKS[key]), 'بطاقة تهنئة')
        .catch(() => []),
    ),
  );
  if (design.type.body) {
    const key = design.type.body;
    await document.fonts
      .load(fontString(BODY_WEIGHTS[key], 40, fonts[key] || DEFAULT_FONT_STACKS[key]), 'رسالة')
      .catch(() => []);
  }
}

function drawDivider(ctx, cx, y, u, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = u * 0.0022;
  const half = u * 0.1;
  const gap = u * 0.022;
  ctx.beginPath();
  ctx.moveTo(cx - half, y);
  ctx.lineTo(cx - gap, y);
  ctx.moveTo(cx + gap, y);
  ctx.lineTo(cx + half, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y - u * 0.011);
  ctx.lineTo(cx + u * 0.011, y);
  ctx.lineTo(cx, y + u * 0.011);
  ctx.lineTo(cx - u * 0.011, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Plan the text stack for a given scale. Returns rows (each with font, colour, lines, lineHeight)
 * and the total height, so the caller can shrink the whole stack when it overflows the safe area.
 */
function planStack(ctx, { design, fonts, content, safe, u, story, scale }) {
  const { palette, type } = design;
  const family = (key) => fonts[key] || DEFAULT_FONT_STACKS[key];
  const rows = [];
  // Story cards have ~1.8x the height: give the text more presence instead of empty sky.
  const boost = story ? 1.22 : 1;
  const add = (role, text, opts) => {
    if (!text) return;
    const weight = role === 'body' || role === 'sender' ? BODY_WEIGHTS[opts.font] : FONT_WEIGHTS[opts.font];
    const measureAt = (s, size) => {
      ctx.font = fontString(weight, size, family(opts.font));
      return ctx.measureText(s).width;
    };
    const fit = fitText(
      text,
      {
        maxWidth: safe.width,
        maxSize: Math.round(opts.max * u * scale * boost),
        minSize: Math.round(opts.min * u * scale * boost),
        maxLines: opts.lines,
        preferRatio: opts.prefer ?? 0.7,
      },
      measureAt,
    );
    // Calligraphic faces (Ruqaa, Kufi) draw ascenders and dots far outside the em box, so the
    // line slot is sized from the real ink of these lines, not only from the font size.
    const font = fontString(weight, fit.size, family(opts.font));
    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    let ascent = fit.size * 0.6;
    let descent = fit.size * 0.25;
    for (const line of fit.lines) {
      const m = ctx.measureText(line);
      if (Number.isFinite(m.actualBoundingBoxAscent)) ascent = Math.max(ascent, m.actualBoundingBoxAscent);
      if (Number.isFinite(m.actualBoundingBoxDescent)) descent = Math.max(descent, m.actualBoundingBoxDescent);
    }
    rows.push({
      role,
      lines: fit.lines,
      font,
      color: opts.color,
      ascent,
      descent,
      lineHeight: Math.max(fit.size * opts.leading, (ascent + descent) * 1.12),
      gapAfter: opts.gap * u * scale,
    });
  };

  // Eid designs make the calligraphic greeting the hero; other designs lead with the name.
  const hero = (content.emphasis || type.emphasis) === 'headline';
  add('headline', content.headline, {
    font: type.headline,
    max: hero ? 0.15 : 0.1,
    min: hero ? 0.07 : 0.05,
    lines: 2,
    leading: 1.45,
    color: palette.ink,
    gap: 0.012,
  });
  if (content.headline && content.name) rows.push({ role: 'divider', lines: [], lineHeight: 0, gapAfter: 0.064 * u * scale });
  add('name', content.name, {
    font: type.name,
    max: hero ? 0.085 : 0.12,
    min: hero ? 0.045 : 0.055,
    lines: 2,
    leading: 1.4,
    color: palette.accent,
    gap: 0.03,
  });
  add('body', content.message, {
    font: type.body,
    max: 0.046,
    min: 0.032,
    lines: story ? 7 : 4,
    prefer: 1,
    leading: 1.75,
    color: palette.ink,
    gap: 0.03,
  });
  add('sender', content.sender ? `${content.senderPrefix ? `${content.senderPrefix} ` : ''}${content.sender}` : '', {
    font: type.body,
    max: 0.036,
    min: 0.028,
    lines: 1,
    leading: 1.6,
    color: palette.muted,
    gap: 0,
  });
  const last = rows[rows.length - 1];
  if (last) last.gapAfter = 0;
  const total = rows.reduce((sum, r) => sum + r.lines.length * r.lineHeight + r.gapAfter, 0);
  return { rows, total };
}

/**
 * Draw a full card on ctx. The canvas is resized to the format if needed.
 * options: { designId, format: 'square'|'story', headline, name, message, sender, senderPrefix,
 *            fonts: { kufi, ruqaa, messiri, amiri }, watermark = true }
 */
export function renderCard(ctx, options) {
  const format = CARD_FORMATS[options.format] || CARD_FORMATS.square;
  const design = getDesign(options.designId);
  const { width: w, height: h } = format;
  if (ctx.canvas && (ctx.canvas.width !== w || ctx.canvas.height !== h)) {
    ctx.canvas.width = w;
    ctx.canvas.height = h;
  }
  const u = Math.min(w, h);
  const story = format.id === 'story';
  const fonts = { ...DEFAULT_FONT_STACKS, ...(options.fonts || {}) };

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  design.draw(ctx, w, h);
  ctx.restore();

  const content = {
    headline: cleanText(options.headline, 80),
    name: composeName(options.name, options.family),
    message: cleanText(options.message, LIMITS.message),
    sender: cleanText(options.sender, LIMITS.sender),
    senderPrefix: cleanText(options.senderPrefix, 30),
    emphasis: options.emphasis,
  };
  const safe = design.safeArea(w, h);

  let plan = planStack(ctx, { design, fonts, content, safe, u, story, scale: 1 });
  for (let scale = 0.95; plan.total > safe.height && scale >= 0.5; scale -= 0.05) {
    plan = planStack(ctx, { design, fonts, content, safe, u, story, scale });
  }

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = safe.x + safe.width / 2;
  // Still too tall at the smallest scale: keep the bottom inside the safe area (the art there is
  // the busy part: skylines, wreaths, pencils) and let the stack rise into the top margin.
  let y =
    plan.total <= safe.height
      ? safe.y + (safe.height - plan.total) / 2
      : Math.max(u * 0.03, safe.y + safe.height - plan.total);
  for (const row of plan.rows) {
    if (row.role === 'divider') {
      drawDivider(ctx, cx, y + row.gapAfter / 2, u, design.palette.accent);
      y += row.gapAfter;
      continue;
    }
    ctx.font = row.font;
    ctx.fillStyle = row.color;
    // Centre the measured ink (not the em box) inside each line slot.
    const baseline = (row.lineHeight - (row.ascent + row.descent)) / 2 + row.ascent;
    for (const line of row.lines) {
      ctx.fillText(line, cx, y + baseline);
      y += row.lineHeight;
    }
    y += row.gapAfter;
  }
  ctx.restore();

  if (options.watermark !== false) {
    ctx.save();
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = design.palette.muted;
    ctx.font = fontString(500, u * 0.02, fonts.messiri);
    ctx.fillText('miqatona.com', w / 2, h - u * 0.028);
    ctx.restore();
  }
  return { width: w, height: h, overflow: plan.total > safe.height };
}

/** Canvas → PNG Blob (Promise). */
export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
  });
}
