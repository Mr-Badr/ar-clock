// Card designs drawn entirely with Canvas 2D paths: original art, no third-party images.
// Each design: palette (hex lives here only, inside drawing code), type roles, the occasions it
// suits, safeArea(w, h) where the text stack goes, and draw(ctx, w, h) for the background art.
// Works for both formats: square 1080×1080 and story 1080×1920 (u = the shorter side).

import {
  archPath,
  createRng,
  fillCanvas,
  glow,
  isInside,
  khatamPath,
  leafPath,
  roundRectPath,
  sparklePath,
  starPath,
} from './draw-utils.js';
import { EID_DESIGNS } from './designs-eid.js';

export const OCCASION_IDS = Object.freeze([
  'new-year',
  'teacher',
  'new-baby',
  'eid-al-fitr',
  'eid-al-adha',
  'birthday',
  'graduation',
]);

export const FONT_KEYS = Object.freeze(['kufi', 'ruqaa', 'messiri', 'amiri']);

const unit = (w, h) => Math.min(w, h);
const isStory = (w, h) => h / w > 1.4;

/* ------------------------------------------------------------------ zellige */
const zellige = {
  id: 'zellige',
  name: 'زليج ونجوم',
  occasions: ['eid-al-fitr', 'eid-al-adha', 'new-year', 'teacher', 'graduation'],
  palette: { bg: '#123B3A', line: '#C9A55C', ink: '#F3EAD3', accent: '#E8C47C', muted: '#B9CFC9' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri' },
  panel(w, h) {
    const u = unit(w, h);
    const pw = w * 0.74;
    const px = (w - pw) / 2;
    const py = isStory(w, h) ? h * 0.12 : u * 0.1;
    const ph = h - py - (isStory(w, h) ? h * 0.1 : u * 0.08);
    return { x: px, y: py, width: pw, height: ph, archH: pw * 0.4 };
  },
  safeArea(w, h) {
    const p = this.panel(w, h);
    const u = unit(w, h);
    const top = p.y + p.archH * 0.7;
    return { x: p.x + p.width * 0.07, y: top, width: p.width * 0.86, height: p.y + p.height - top - u * 0.05 };
  },
  draw(ctx, w, h) {
    const { bg, line } = this.palette;
    const u = unit(w, h);
    fillCanvas(ctx, w, h, bg);
    const s = u / 5.5;
    ctx.save();
    ctx.strokeStyle = line;
    ctx.lineWidth = u * 0.0028;
    ctx.globalAlpha = 0.42;
    for (let y = 0; y <= h + s; y += s) {
      for (let x = 0; x <= w + s; x += s) {
        khatamPath(ctx, x, y, s * 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, s * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        khatamPath(ctx, x + s / 2, y + s / 2, s * 0.13, Math.PI / 8);
        ctx.stroke();
      }
    }
    ctx.restore();

    const p = this.panel(w, h);
    ctx.save();
    ctx.fillStyle = bg;
    archPath(ctx, p.x, p.y, p.width, p.height, p.archH);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = u * 0.006;
    ctx.stroke();
    const inset = u * 0.022;
    archPath(ctx, p.x + inset, p.y + inset * 1.6, p.width - inset * 2, p.height - inset * 2.6, p.archH - inset);
    ctx.lineWidth = u * 0.0022;
    ctx.stroke();
    ctx.fillStyle = line;
    khatamPath(ctx, w / 2, p.y + p.archH * 0.36, u * 0.032);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(w / 2, p.y + p.archH * 0.36, u * 0.011, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
};

/* ---------------------------------------------------------- crescent-lantern */
function lantern(ctx, cx, hangY, size, colors) {
  const { frame, light } = colors;
  ctx.save();
  ctx.strokeStyle = frame;
  ctx.lineWidth = size * 0.025;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, hangY);
  ctx.stroke();
  const ringY = hangY + size * 0.06;
  ctx.beginPath();
  ctx.arc(cx, ringY, size * 0.06, 0, Math.PI * 2);
  ctx.stroke();

  const capTop = ringY + size * 0.06;
  const y1 = capTop + size * 0.22;
  const y2 = y1 + size * 0.42;
  const y3 = y2 + size * 0.42;
  glow(ctx, cx, y2, size * 1.25, '242, 198, 109', 0.28);

  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.09, capTop);
  ctx.lineTo(cx + size * 0.09, capTop);
  ctx.lineTo(cx + size * 0.38, y1);
  ctx.lineTo(cx - size * 0.38, y1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - size * 0.32, y1);
  ctx.lineTo(cx + size * 0.32, y1);
  ctx.lineTo(cx + size * 0.46, y2);
  ctx.lineTo(cx + size * 0.32, y3);
  ctx.lineTo(cx - size * 0.32, y3);
  ctx.lineTo(cx - size * 0.46, y2);
  ctx.closePath();
  ctx.fillStyle = light;
  ctx.shadowColor = 'rgba(246, 212, 136, 0.9)';
  ctx.shadowBlur = size * 0.7;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = size * 0.035;
  ctx.strokeStyle = frame;
  ctx.stroke();

  ctx.lineWidth = size * 0.02;
  for (const dx of [-0.16, 0, 0.16]) {
    ctx.beginPath();
    ctx.moveTo(cx + size * dx, y1);
    ctx.lineTo(cx + size * dx * 1.35, y2);
    ctx.lineTo(cx + size * dx, y3);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.46, y2);
  ctx.lineTo(cx + size * 0.46, y2);
  ctx.stroke();

  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.34, y3);
  ctx.lineTo(cx + size * 0.34, y3);
  ctx.lineTo(cx + size * 0.1, y3 + size * 0.16);
  ctx.lineTo(cx - size * 0.1, y3 + size * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, y3 + size * 0.16);
  ctx.quadraticCurveTo(cx + size * 0.07, y3 + size * 0.26, cx, y3 + size * 0.34);
  ctx.quadraticCurveTo(cx - size * 0.07, y3 + size * 0.26, cx, y3 + size * 0.16);
  ctx.fill();
  ctx.restore();
}

function skyline(ctx, w, baseY, u, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, baseY, w, u);
  const dome = (cx, r) => {
    ctx.beginPath();
    ctx.moveTo(cx - r, baseY);
    ctx.bezierCurveTo(cx - r * 1.1, baseY - r * 0.9, cx - r * 0.3, baseY - r * 1.2, cx, baseY - r * 1.55);
    ctx.bezierCurveTo(cx + r * 0.3, baseY - r * 1.2, cx + r * 1.1, baseY - r * 0.9, cx + r, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - u * 0.002, baseY - r * 1.75, u * 0.004, r * 0.25);
  };
  const minaret = (cx, hgt, wd) => {
    ctx.fillRect(cx - wd / 2, baseY - hgt, wd, hgt);
    ctx.fillRect(cx - wd * 0.8, baseY - hgt * 0.72, wd * 1.6, wd * 0.35);
    ctx.beginPath();
    ctx.moveTo(cx - wd / 2, baseY - hgt);
    ctx.lineTo(cx, baseY - hgt - wd * 1.6);
    ctx.lineTo(cx + wd / 2, baseY - hgt);
    ctx.closePath();
    ctx.fill();
  };
  dome(w * 0.5, u * 0.11);
  dome(w * 0.34, u * 0.06);
  dome(w * 0.66, u * 0.06);
  minaret(w * 0.22, u * 0.2, u * 0.026);
  minaret(w * 0.78, u * 0.2, u * 0.026);
  ctx.fillRect(w * 0.26, baseY - u * 0.05, w * 0.48, u * 0.05);
  ctx.restore();
}

const crescentLantern = {
  id: 'crescent-lantern',
  name: 'هلال وفوانيس',
  occasions: ['eid-al-fitr', 'eid-al-adha', 'new-year'],
  palette: { bg: '#0F1B33', ink: '#F4E9D0', accent: '#F2C66D', muted: '#AFC0DA' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.36 : u * 0.42;
    const bottom = h - (isStory(w, h) ? h * 0.17 : u * 0.17);
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const rand = createRng(7);
    const safe = this.safeArea(w, h);
    ctx.save();
    ctx.fillStyle = '#E9EEF9';
    for (let i = 0; i < 90; i += 1) {
      const x = rand() * w;
      const y = rand() * h * 0.85;
      const r = (0.6 + rand() * 1.8) * (u / 1080);
      if (isInside(x, y, safe, u * 0.02)) continue;
      ctx.globalAlpha = 0.35 + rand() * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = this.palette.accent;
    for (const [x, y, r] of [[0.9, 0.36, 0.012], [0.08, 0.5, 0.01], [0.6, 0.08, 0.009]]) {
      sparklePath(ctx, w * x, (isStory(w, h) ? h * 0.75 : u) * y, u * r * 1.6);
      ctx.fill();
    }
    ctx.restore();

    const mx = w * 0.76;
    const my = isStory(w, h) ? h * 0.14 : u * 0.19;
    const R = u * 0.085;
    glow(ctx, mx, my, R * 3.2, '242, 198, 109', 0.18);
    ctx.save();
    const cut = new Path2D();
    cut.rect(0, 0, w, h);
    cut.arc(mx + R * 0.42, my - R * 0.22, R * 0.86, 0, Math.PI * 2);
    ctx.clip(cut, 'evenodd');
    ctx.fillStyle = this.palette.accent;
    ctx.beginPath();
    ctx.arc(mx, my, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const colors = { frame: '#C9A04E', light: '#F6D488' };
    const base = isStory(w, h) ? h * 0.05 : u * 0.03;
    lantern(ctx, w * 0.14, base + u * 0.1, u * 0.12, colors);
    lantern(ctx, w * 0.29, base + u * 0.02, u * 0.085, colors);
    lantern(ctx, w * 0.42, base + u * 0.07, u * 0.065, colors);

    skyline(ctx, w, h - (isStory(w, h) ? h * 0.07 : u * 0.06), u, '#0A1426');
  },
};

/* --------------------------------------------------------------- starry-night */
const starryNight = {
  id: 'starry-night',
  name: 'ليل مرصّع',
  occasions: ['new-year', 'birthday', 'graduation', 'new-baby', 'eid-al-fitr', 'eid-al-adha'],
  palette: { bg: '#141A3A', ink: '#F1EEFF', accent: '#FFD98A', muted: '#B8B9E0' },
  type: { headline: 'messiri', name: 'kufi', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.26 : u * 0.2;
    const bottom = h - (isStory(w, h) ? h * 0.22 : u * 0.22);
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#11163A');
    sky.addColorStop(1, '#2B2460');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const rand = createRng(21);
    const safe = this.safeArea(w, h);
    ctx.save();
    ctx.fillStyle = '#F4F1FF';
    for (let i = 0; i < 190; i += 1) {
      const x = rand() * w;
      const y = rand() * h * 0.82;
      const r = (0.5 + rand() * 2) * (u / 1080);
      // Never behind the text: a star next to a letter reads as a stray dot or full stop.
      if (isInside(x, y, safe, u * 0.01)) continue;
      ctx.globalAlpha = 0.25 + rand() * 0.7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const pts = [[0.72, 0.07], [0.8, 0.12], [0.88, 0.09], [0.84, 0.16], [0.93, 0.19]].map(([x, y]) => [
      w * x,
      (isStory(w, h) ? h * 0.8 : u) * y,
    ]);
    ctx.save();
    ctx.strokeStyle = '#C9C6F0';
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = u * 0.0018;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.palette.accent;
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(x, y, u * 0.0055, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [x, y, r] of [[0.12, 0.13, 0.022], [0.045, 0.36, 0.012], [0.955, 0.5, 0.013]]) {
      sparklePath(ctx, w * x, (isStory(w, h) ? h * 0.8 : u) * y, u * r);
      ctx.fill();
    }
    ctx.restore();

    const hills = (baseY, amp, color, phase) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, baseY);
      const steps = 4;
      for (let i = 0; i < steps; i += 1) {
        const x0 = (w / steps) * i;
        const x1 = (w / steps) * (i + 1);
        const peak = baseY - amp * (0.6 + 0.4 * Math.sin(i * 1.7 + phase));
        ctx.quadraticCurveTo((x0 + x1) / 2, peak, x1, baseY);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    };
    hills(h - u * 0.14, u * 0.09, '#232A5C', 0.4);
    hills(h - u * 0.07, u * 0.07, '#0E1330', 2.1);
  },
};

/* ------------------------------------------------------------------ balloons */
function balloon(ctx, cx, cy, r, color, stringColor, u) {
  ctx.save();
  ctx.strokeStyle = stringColor;
  ctx.lineWidth = u * 0.0022;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r + r * 0.12);
  ctx.bezierCurveTo(cx - r * 0.3, cy + r * 1.5, cx + r * 0.3, cy + r * 1.9, cx - r * 0.08, cy + r * 2.4);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r);
  ctx.lineTo(cx - r * 0.1, cy + r * 1.12);
  ctx.lineTo(cx + r * 0.1, cy + r * 1.12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.84, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = '#FFF9F0';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.34, cy - r * 0.38, r * 0.14, r * 0.26, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function confetti(ctx, w, h, safe, colors, count, seed) {
  const u = unit(w, h);
  const rand = createRng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    if (isInside(x, y, safe, u * 0.03)) continue;
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.strokeStyle = ctx.fillStyle;
    ctx.globalAlpha = 0.85;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    const kind = rand();
    const s = u * (0.008 + rand() * 0.01);
    if (kind < 0.45) {
      ctx.fillRect(-s, -s * 0.4, s * 2, s * 0.8);
    } else if (kind < 0.75) {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = u * 0.003;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 1.4, 0);
      ctx.bezierCurveTo(-s * 0.7, -s, -s * 0.1, s, s * 1.4, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

const balloons = {
  id: 'balloons',
  name: 'بالونات وقصاصات',
  occasions: ['birthday', 'new-baby', 'graduation', 'new-year'],
  palette: { bg: '#FBF3E6', ink: '#3B2F2F', accent: '#C8553D', muted: '#7A6A5E' },
  type: { headline: 'messiri', name: 'kufi', body: 'amiri' },
  colors: ['#E76F51', '#F4A261', '#2A9D8F', '#E9C46A', '#8E7DBE'],
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.3 : u * 0.38;
    const bottom = h - (isStory(w, h) ? h * 0.1 : u * 0.08);
    return { x: w * 0.09, y: top, width: w * 0.82, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const safe = this.safeArea(w, h);
    confetti(ctx, w, h, safe, this.colors, isStory(w, h) ? 140 : 90, 11);
    const c = this.colors;
    const s = '#A8987F';
    const top = isStory(w, h) ? h * 0.05 : 0;
    balloon(ctx, w * 0.9, top + u * 0.24, u * 0.062, c[0], s, u);
    balloon(ctx, w * 0.72, top + u * 0.2, u * 0.06, c[2], s, u);
    balloon(ctx, w * 0.82, top + u * 0.11, u * 0.075, c[3], s, u);
    balloon(ctx, w * 0.12, top + u * 0.15, u * 0.068, c[4], s, u);
    balloon(ctx, w * 0.25, top + u * 0.09, u * 0.056, c[1], s, u);
  },
};

/* -------------------------------------------------------------------- floral */
function flower(ctx, cx, cy, r, petal, heart) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(r * 0.52, 0, r * 0.5, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = heart;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function floralCorner(ctx, x, y, rotation, u, colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  const R = u * 0.3;
  ctx.strokeStyle = colors.stem;
  ctx.lineWidth = u * 0.004;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, R, 0.08, Math.PI / 2 - 0.08);
  ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const a = 0.16 + (i / 8) * (Math.PI / 2 - 0.32);
    const px = Math.cos(a) * R;
    const py = Math.sin(a) * R;
    ctx.save();
    ctx.translate(px, py);
    const out = i % 2 === 0 ? 1 : -1;
    ctx.rotate(a + (Math.PI / 2) * out * 0.75 + (out > 0 ? 0 : Math.PI));
    ctx.fillStyle = i % 3 === 0 ? colors.leafDark : colors.leaf;
    leafPath(ctx, u * 0.058, 0.3);
    ctx.fill();
    ctx.restore();
  }
  flower(ctx, Math.cos(0.5) * R, Math.sin(0.5) * R, u * 0.05, colors.petal, colors.heart);
  flower(ctx, Math.cos(1.05) * R, Math.sin(1.05) * R, u * 0.038, colors.petal2, colors.heart);
  flower(ctx, Math.cos(0.15) * R * 0.98, Math.sin(0.15) * R, u * 0.028, colors.petal2, colors.heart);
  flower(ctx, Math.cos(1.42) * R, Math.sin(1.42) * R, u * 0.03, colors.petal, colors.heart);
  ctx.restore();
}

const floral = {
  id: 'floral',
  name: 'إطار ورد',
  occasions: ['new-baby', 'birthday', 'teacher', 'eid-al-fitr', 'eid-al-adha', 'graduation'],
  palette: { bg: '#F7E9E4', ink: '#4A2E35', accent: '#A0525F', muted: '#7D6268' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const padY = isStory(w, h) ? h * 0.2 : u * 0.2;
    return { x: w * 0.13, y: padY, width: w * 0.74, height: h - padY * 2 };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    ctx.save();
    ctx.strokeStyle = '#C9A0A6';
    ctx.lineWidth = u * 0.0025;
    roundRectPath(ctx, u * 0.055, u * 0.055, w - u * 0.11, h - u * 0.11, u * 0.02);
    ctx.stroke();
    ctx.lineWidth = u * 0.0012;
    roundRectPath(ctx, u * 0.07, u * 0.07, w - u * 0.14, h - u * 0.14, u * 0.016);
    ctx.stroke();
    ctx.restore();
    const colors = {
      stem: '#7C9A82',
      leaf: '#8FAE93',
      leafDark: '#5E7D66',
      petal: '#D98B8B',
      petal2: '#E8B4A0',
      heart: '#E9C46A',
    };
    floralCorner(ctx, w + u * 0.03, -u * 0.03, Math.PI / 2, u, colors);
    floralCorner(ctx, -u * 0.03, h + u * 0.03, -Math.PI / 2, u, colors);
  },
};

/* --------------------------------------------------------------- typographic */
const typographic = {
  id: 'typographic',
  name: 'خط هادئ',
  occasions: [...OCCASION_IDS],
  palette: { bg: '#F4EFE6', ink: '#1E2A2B', accent: '#9C4A2F', muted: '#6B6B60', line: '#B9A88F' },
  type: { headline: 'amiri', name: 'ruqaa', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    return { x: w * 0.12, y: u * 0.14, width: w * 0.76, height: h - u * 0.28 };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    const { bg, line, accent } = this.palette;
    fillCanvas(ctx, w, h, bg);
    ctx.save();
    ctx.strokeStyle = line;
    ctx.lineWidth = u * 0.0024;
    ctx.strokeRect(u * 0.05, u * 0.05, w - u * 0.1, h - u * 0.1);
    ctx.lineWidth = u * 0.0012;
    ctx.strokeRect(u * 0.064, u * 0.064, w - u * 0.128, h - u * 0.128);
    ctx.fillStyle = accent;
    for (const [x, y] of [
      [u * 0.05, u * 0.05],
      [w - u * 0.05, u * 0.05],
      [u * 0.05, h - u * 0.05],
      [w - u * 0.05, h - u * 0.05],
    ]) {
      starPath(ctx, x, y, u * 0.014, u * 0.006, 4, 0);
      ctx.fill();
    }
    ctx.fillStyle = bg;
    ctx.fillRect(w / 2 - u * 0.05, u * 0.04, u * 0.1, u * 0.034);
    ctx.fillStyle = accent;
    khatamPath(ctx, w / 2, u * 0.057, u * 0.016);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = u * 0.002;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, u * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },
};

/* ----------------------------------------------------------------- fireworks */
function burst(ctx, cx, cy, R, color, inner, rand, u) {
  ctx.save();
  ctx.lineCap = 'round';
  const rays = 22;
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2 + rand() * 0.08;
    const r0 = R * 0.28;
    const r1 = R * (0.82 + rand() * 0.18);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = u * 0.0035;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r1 + u * 0.012), cy + Math.sin(a) * (r1 + u * 0.012), u * 0.0045, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = inner;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * R * 0.18, cy + Math.sin(a) * R * 0.18, u * 0.004, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const fireworks = {
  id: 'fireworks',
  name: 'ألعاب نارية',
  occasions: ['new-year', 'graduation', 'birthday'],
  palette: { bg: '#0B1026', ink: '#FFF6E5', accent: '#F6C65B', muted: '#C4C8E2' },
  type: { headline: 'messiri', name: 'kufi', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.3 : u * 0.34;
    const bottom = h - (isStory(w, h) ? h * 0.12 : u * 0.1);
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const rand = createRng(5);
    const safe = this.safeArea(w, h);
    ctx.save();
    ctx.fillStyle = '#DDE2FF';
    for (let i = 0; i < 70; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      if (isInside(x, y, safe, 0)) continue;
      ctx.globalAlpha = 0.2 + rand() * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, (0.6 + rand()) * (u / 1080), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const story = isStory(w, h);
    burst(ctx, w * 0.28, story ? h * 0.12 : u * 0.17, u * 0.15, '#F6C65B', '#F28482', rand, u);
    burst(ctx, w * 0.76, story ? h * 0.19 : u * 0.12, u * 0.11, '#84DCC6', '#F6C65B', rand, u);
    burst(ctx, w * 0.9, story ? h * 0.92 : u * 0.93, u * 0.09, '#F28482', '#B8A1FF', rand, u);
    burst(ctx, w * 0.08, story ? h * 0.86 : u * 0.86, u * 0.07, '#B8A1FF', '#84DCC6', rand, u);
    ctx.save();
    ctx.strokeStyle = '#F6C65B';
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = u * 0.002;
    ctx.setLineDash([u * 0.008, u * 0.012]);
    ctx.beginPath();
    ctx.moveTo(w * 0.3, story ? h * 0.32 : u * 0.36);
    ctx.quadraticCurveTo(w * 0.27, story ? h * 0.22 : u * 0.27, w * 0.28, (story ? h * 0.12 : u * 0.17) + u * 0.05);
    ctx.stroke();
    ctx.restore();
  },
};

/* -------------------------------------------------------------------- clouds */
function cloud(ctx, cx, cy, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [dx, dy, r] of [
    [-0.55, 0.1, 0.34],
    [-0.2, -0.15, 0.45],
    [0.25, -0.05, 0.4],
    [0.6, 0.12, 0.3],
    [0, 0.2, 0.36],
  ]) {
    ctx.moveTo(cx + dx * s + r * s, cy + dy * s);
    ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
  }
  ctx.fill();
}

const clouds = {
  id: 'clouds',
  name: 'غيوم ونجوم معلقة',
  occasions: ['new-baby', 'birthday'],
  palette: { bg: '#E6EFF7', ink: '#2D4059', accent: '#C9656B', muted: '#5F7389' },
  type: { headline: 'messiri', name: 'kufi', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.27 : u * 0.33;
    const bottom = h - (isStory(w, h) ? h * 0.18 : u * 0.2);
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const story = isStory(w, h);
    const hangBase = story ? h * 0.05 : 0;
    ctx.save();
    ctx.strokeStyle = '#A9B8C8';
    ctx.lineWidth = u * 0.002;
    for (const [x, len, r] of [[0.16, 0.17, 0.032], [0.3, 0.09, 0.024], [0.7, 0.12, 0.028], [0.85, 0.2, 0.022]]) {
      const y = hangBase + u * len;
      ctx.beginPath();
      ctx.moveTo(w * x, 0);
      ctx.lineTo(w * x, y - u * r);
      ctx.stroke();
      ctx.fillStyle = '#F2C14E';
      starPath(ctx, w * x, y, u * r, u * r * 0.46, 5);
      ctx.fill();
    }
    const mx = w * 0.5;
    const my = hangBase + u * 0.13;
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, my - u * 0.06);
    ctx.stroke();
    const cut = new Path2D();
    cut.rect(0, 0, w, h);
    cut.arc(mx + u * 0.03, my - u * 0.012, u * 0.052, 0, Math.PI * 2);
    ctx.save();
    ctx.clip(cut, 'evenodd');
    ctx.fillStyle = '#F7DC8F';
    ctx.beginPath();
    ctx.arc(mx, my, u * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    const white = '#FBFDFF';
    const soft = '#D5E3F0';
    cloud(ctx, w * 0.08, h - u * 0.1, u * 0.2, soft);
    cloud(ctx, w * 0.9, h - u * 0.13, u * 0.22, soft);
    cloud(ctx, w * 0.3, h - u * 0.03, u * 0.24, white);
    cloud(ctx, w * 0.72, h - u * 0.02, u * 0.26, white);
    cloud(ctx, w * 0.5, h + u * 0.04, u * 0.2, white);
    ctx.save();
    ctx.globalAlpha = 0.8;
    cloud(ctx, w * 0.93, (story ? h * 0.24 : u * 0.28), u * 0.09, white);
    cloud(ctx, w * 0.06, (story ? h * 0.2 : u * 0.3), u * 0.07, white);
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ notebook */
function pencil(ctx, x, y, len, angle, u) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const t = u * 0.05;
  ctx.fillStyle = '#F2C14E';
  ctx.fillRect(0, -t / 2, len * 0.72, t);
  ctx.fillStyle = '#DDA937';
  ctx.fillRect(0, -t / 6, len * 0.72, t / 3);
  ctx.fillStyle = '#B9BEC4';
  ctx.fillRect(len * 0.72, -t / 2, len * 0.08, t);
  ctx.fillStyle = '#E7A3A0';
  roundRectPath(ctx, len * 0.8, -t / 2, len * 0.1, t, t * 0.3);
  ctx.fill();
  ctx.fillStyle = '#EED3AE';
  ctx.beginPath();
  ctx.moveTo(0, -t / 2);
  ctx.lineTo(-len * 0.16, 0);
  ctx.lineTo(0, t / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3D3D45';
  ctx.beginPath();
  ctx.moveTo(-len * 0.11, -t * 0.16);
  ctx.lineTo(-len * 0.16, 0);
  ctx.lineTo(-len * 0.11, t * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const notebook = {
  id: 'notebook',
  name: 'دفتر وقلم',
  occasions: ['teacher', 'graduation'],
  palette: { bg: '#FBF8F1', ink: '#1F3A5F', accent: '#B5443B', muted: '#566577' },
  type: { headline: 'messiri', name: 'ruqaa', body: 'amiri' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.12 : u * 0.13;
    // Square: stop above the pencil's eraser end (it rises to ~0.27u from the bottom).
    const bottom = h - (isStory(w, h) ? h * 0.16 : u * 0.3);
    return { x: w * 0.1, y: top, width: w * 0.74, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    ctx.save();
    ctx.strokeStyle = '#C9D8E8';
    ctx.lineWidth = u * 0.0018;
    for (let y = u * 0.14; y < h - u * 0.02; y += u * 0.062) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#E3A6A1';
    ctx.lineWidth = u * 0.0026;
    ctx.beginPath();
    ctx.moveTo(w - u * 0.11, 0);
    ctx.lineTo(w - u * 0.11, h);
    ctx.stroke();
    ctx.fillStyle = '#E8E1D2';
    ctx.strokeStyle = '#A4A9B0';
    ctx.lineWidth = u * 0.004;
    for (let x = u * 0.08; x < w - u * 0.05; x += u * 0.075) {
      ctx.beginPath();
      ctx.arc(x, u * 0.055, u * 0.012, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, u * 0.03, u * 0.024, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
    }
    ctx.restore();
    pencil(ctx, w * 0.2, h - u * 0.11, u * 0.46, -0.32, u);
    ctx.save();
    ctx.strokeStyle = this.palette.accent;
    ctx.lineWidth = u * 0.003;
    ctx.lineJoin = 'round';
    starPath(ctx, w * 0.82, h - u * 0.12, u * 0.03, u * 0.013, 5);
    ctx.stroke();
    starPath(ctx, w * 0.72, h - u * 0.07, u * 0.018, u * 0.008, 5);
    ctx.stroke();
    ctx.restore();
  },
};

/* --------------------------------------------------------------------- laurel */
function laurelBranch(ctx, cx, cy, R, from, to, dir, u, colors) {
  ctx.save();
  ctx.strokeStyle = colors.stem;
  ctx.lineWidth = u * 0.004;
  ctx.beginPath();
  ctx.arc(cx, cy, R, from, to, dir < 0);
  ctx.stroke();
  const steps = 11;
  for (let i = 0; i <= steps; i += 1) {
    const a = from + ((to - from) * i) / steps;
    const px = cx + Math.cos(a) * R;
    const py = cy + Math.sin(a) * R;
    const tangent = a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tangent + side * 0.62);
      ctx.fillStyle = (i + (side > 0 ? 1 : 0)) % 2 === 0 ? colors.leaf : colors.leafLight;
      leafPath(ctx, u * (0.05 - i * 0.0018), 0.32);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function gradCap(ctx, cx, cy, s, colors) {
  ctx.save();
  ctx.fillStyle = colors.capSide;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.42, cy + s * 0.08);
  ctx.lineTo(cx + s * 0.42, cy + s * 0.08);
  ctx.lineTo(cx + s * 0.4, cy + s * 0.42);
  ctx.quadraticCurveTo(cx, cy + s * 0.56, cx - s * 0.4, cy + s * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colors.cap;
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.32);
  ctx.lineTo(cx + s, cy);
  ctx.lineTo(cx, cy + s * 0.32);
  ctx.lineTo(cx - s, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = colors.tassel;
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + s * 0.55, cy + s * 0.04, cx + s * 0.66, cy + s * 0.5);
  ctx.stroke();
  ctx.fillStyle = colors.tassel;
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.62, cy + s * 0.48);
  ctx.lineTo(cx + s * 0.7, cy + s * 0.48);
  ctx.lineTo(cx + s * 0.74, cy + s * 0.74);
  ctx.lineTo(cx + s * 0.58, cy + s * 0.74);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const laurel = {
  id: 'laurel',
  name: 'قبعة تخرج وغار',
  occasions: ['graduation', 'teacher'],
  palette: { bg: '#16233B', ink: '#F5EBD7', accent: '#E3C07B', muted: '#AEB8CC' },
  type: { headline: 'messiri', name: 'kufi', body: 'amiri' },
  wreath(w, h) {
    const u = unit(w, h);
    // Story: a larger wreath so the taller text block stays inside the leaves (corners included).
    return { cx: w / 2, cy: h / 2 + u * 0.07, R: u * (isStory(w, h) ? 0.46 : 0.39) };
  },
  safeArea(w, h) {
    const u = unit(w, h);
    const { cx, cy, R } = this.wreath(w, h);
    // The branches close in at the bottom and stop at ~0.59R above the centre: the text block
    // sits high in the wreath so its bottom corners clear the leaves.
    const width = u * (isStory(w, h) ? 0.6 : 0.52);
    const top = cy - R * 0.72;
    const bottom = cy + R * 0.5;
    return { x: cx - width / 2, y: top, width, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const rand = createRng(3);
    ctx.save();
    ctx.fillStyle = '#E3C07B';
    for (let i = 0; i < 40; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.globalAlpha = 0.15 + rand() * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, (0.8 + rand() * 1.4) * (u / 1080), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const { cx, cy, R } = this.wreath(w, h);
    const colors = { stem: '#B8954F', leaf: '#D4AF6A', leafLight: '#E8CF95' };
    laurelBranch(ctx, cx, cy, R, Math.PI * 0.6, Math.PI * 1.2, 1, u, colors);
    laurelBranch(ctx, cx, cy, R, Math.PI * 0.4, -Math.PI * 0.2, -1, u, colors);
    ctx.save();
    ctx.fillStyle = colors.leaf;
    ctx.beginPath();
    ctx.arc(cx, cy + R, u * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    gradCap(ctx, cx, cy - R - u * 0.04, u * 0.12, { cap: '#22324F', capSide: '#2E4166', tassel: '#E3C07B' });
    ctx.save();
    ctx.strokeStyle = '#E3C07B';
    ctx.lineWidth = u * 0.003;
    ctx.globalAlpha = 0.6;
    const cap = cy - R - u * 0.04;
    ctx.beginPath();
    ctx.moveTo(cx, cap - u * 0.0384);
    ctx.lineTo(cx + u * 0.12, cap);
    ctx.lineTo(cx, cap + u * 0.0384);
    ctx.lineTo(cx - u * 0.12, cap);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  },
};

export const CARD_DESIGNS = Object.freeze([
  zellige,
  crescentLantern,
  starryNight,
  balloons,
  floral,
  typographic,
  fireworks,
  clouds,
  notebook,
  laurel,
  ...EID_DESIGNS,
]);

const BY_ID = new Map(CARD_DESIGNS.map((d) => [d.id, d]));

export function getDesign(id) {
  return BY_ID.get(id) || CARD_DESIGNS[0];
}

export function designsForOccasion(occasionId, preferredOrder = []) {
  const ordered = preferredOrder.map((id) => BY_ID.get(id)).filter(Boolean);
  const rest = CARD_DESIGNS.filter((d) => d.occasions.includes(occasionId) && !preferredOrder.includes(d.id));
  return [...ordered, ...rest];
}
