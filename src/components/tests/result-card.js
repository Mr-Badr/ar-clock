// Draws the 1080×1920 story image (WhatsApp / Instagram status) on a canvas.
// Browser-only; call from an event handler. Colours and font come from the live theme tokens,
// so the image matches light/dark mode with no hard-coded palette. Waits for document.fonts
// so Arabic glyphs are shaped with the site font, not a fallback.

const WIDTH = 1080;
const HEIGHT = 1920;
const PAD = 96;

/** Token colour families that are mixes of other tokens (kept in sync with the module CSS). */
const MIXED_FAMILIES = Object.freeze({
  violet: {
    bar: 'color-mix(in oklch, var(--blue) 55%, var(--red))',
    soft: 'color-mix(in oklch, var(--blue-subtle) 55%, var(--red-subtle))',
  },
});

let pixel = null;
/** Any computed CSS colour (oklch, color(srgb …)) → "rgba(r, g, b, a)" that every canvas parses. */
function toRgba(color) {
  pixel = pixel || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!pixel) return color;
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = '#000';
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

/** Resolve a CSS custom property (or a color-mix of tokens) to a canvas-usable colour via a probe. */
function resolveColor(probe, token, fallback) {
  probe.style.color = '';
  probe.style.color = token.startsWith('--') ? `var(${token})` : token;
  const value = getComputedStyle(probe).color;
  return value && value !== 'rgba(0, 0, 0, 0)' ? toRgba(value) : fallback;
}

function readTheme(rowColors) {
  const probe = document.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  document.body.appendChild(probe);
  const theme = {
    // Page background outside, raised surface for the score panel: visible in light and dark.
    bg: resolveColor(probe, '--bg', 'Canvas'),
    panel: resolveColor(probe, '--bg-surface-1', 'Canvas'),
    text: resolveColor(probe, '--text-primary', 'CanvasText'),
    muted: resolveColor(probe, '--text-muted', 'GrayText'),
    accent: resolveColor(probe, '--accent', 'CanvasText'),
    onAccent: resolveColor(probe, '--text-on-accent', 'Canvas'),
    border: resolveColor(probe, '--border-default', 'GrayText'),
    rows: Object.fromEntries(
      rowColors.map((c) => [
        c,
        {
          bar: resolveColor(probe, MIXED_FAMILIES[c]?.bar || `--${c}`, 'CanvasText'),
          soft: resolveColor(probe, MIXED_FAMILIES[c]?.soft || `--${c}-subtle`, 'Canvas'),
        },
      ]),
    ),
  };
  probe.remove();
  const family = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  return { ...theme, family };
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, h / 2, w / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Word-wrap Arabic text into lines no wider than maxWidth (uses the current ctx.font). */
function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

/** Largest font size (step 4px) at which `text` fits on one line. */
function fitFont(ctx, text, weight, family, maxSize, minSize, maxWidth) {
  for (let size = maxSize; size > minSize; size -= 4) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return minSize;
}

/**
 * drawResultCard({ kicker, name, tagline, scaleNote, cta, footer, rows: [{ name, color, percent, bandLabel }] })
 * → Promise<Blob> (PNG, 1080×1920)
 */
export async function drawResultCard({ kicker, name, tagline, scaleNote, cta, footer, rows }) {
  const theme = readTheme([...new Set(rows.map((r) => r.color))]);
  if (document.fonts?.load) {
    try {
      await Promise.all([
        document.fonts.load(`800 96px ${theme.family}`, name),
        document.fonts.load(`700 44px ${theme.family}`, rows.map((r) => r.name).join(' ')),
        document.fonts.load(`400 40px ${theme.family}`, tagline),
      ]);
      await document.fonts.ready;
    } catch {
      // Drawing with the fallback font is better than no image.
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const right = WIDTH - PAD;
  const contentWidth = WIDTH - PAD * 2;

  // Background + a calm inner frame.
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 36, WIDTH - 72, HEIGHT - 72, 56);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';

  // Kicker pill.
  let y = 250;
  ctx.font = `700 38px ${theme.family}`;
  const kickerWidth = ctx.measureText(kicker).width + 64;
  ctx.fillStyle = theme.accent;
  roundRect(ctx, right - kickerWidth, y - 52, kickerWidth, 76, 38);
  ctx.fill();
  ctx.fillStyle = theme.onAccent;
  ctx.fillText(kicker, right - 32, y);

  // Portrait name (fits one line) + tagline (≤ 3 lines).
  y += 170;
  ctx.fillStyle = theme.text;
  fitFont(ctx, name, 800, theme.family, 112, 64, contentWidth);
  ctx.fillText(name, right, y);

  y += 90;
  ctx.fillStyle = theme.muted;
  ctx.font = `400 42px ${theme.family}`;
  for (const line of wrapLines(ctx, tagline, contentWidth, 3)) {
    ctx.fillText(line, right, y);
    y += 62;
  }

  // Five bars on a soft panel.
  y += 50;
  const panelTop = y;
  const rowHeight = 140;
  const panelHeight = rows.length * rowHeight + 60;
  ctx.fillStyle = theme.panel;
  roundRect(ctx, PAD - 24, panelTop, contentWidth + 48, panelHeight, 44);
  ctx.fill();

  y = panelTop + 100;
  const barX = PAD + 16;
  const barWidth = contentWidth - 32;
  for (const row of rows) {
    const colors = theme.rows[row.color] || { bar: theme.accent, soft: theme.bg };
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.text;
    ctx.font = `700 46px ${theme.family}`;
    ctx.fillText(row.name, right - 16, y);

    // Number + band on the left edge (LTR digits).
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = `800 52px ${theme.family}`;
    const number = String(row.percent);
    ctx.fillText(number, barX, y);
    const numberWidth = ctx.measureText(number).width;
    ctx.direction = 'rtl';
    ctx.fillStyle = theme.muted;
    ctx.font = `400 34px ${theme.family}`;
    ctx.fillText(row.bandLabel, barX + numberWidth + 18, y);

    // Bar grows from the right (RTL start).
    const barY = y + 36;
    ctx.fillStyle = colors.soft;
    roundRect(ctx, barX, barY, barWidth, 30, 15);
    ctx.fill();
    const fill = Math.max(0, Math.min(100, row.percent)) / 100;
    const fillWidth = Math.max(30, barWidth * fill);
    ctx.fillStyle = colors.bar;
    roundRect(ctx, barX + barWidth - fillWidth, barY, fillWidth, 30, 15);
    ctx.fill();
    y += rowHeight;
  }

  // Scale note under the panel.
  y = panelTop + panelHeight + 60;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.muted;
  ctx.font = `400 32px ${theme.family}`;
  ctx.fillText(scaleNote, right, y);

  // Call to action + link, anchored to the bottom.
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `800 54px ${theme.family}`;
  const ctaY = Math.max(HEIGHT - 300, y + 120);
  ctx.fillText(cta, WIDTH / 2, ctaY);
  ctx.direction = 'ltr'; // Latin URL: keep the slashes in place.
  ctx.fillStyle = theme.accent;
  ctx.font = `700 40px ${theme.family}`;
  ctx.fillText(footer, WIDTH / 2, ctaY + 75);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
  });
}
