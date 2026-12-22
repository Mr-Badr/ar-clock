// Dedicated Eid designs (Eid al-Fitr + Eid al-Adha). Same contract as designs.js:
// { id, name, occasions, palette, type, safeArea(w, h), draw(ctx, w, h) }.
// All art is original Canvas 2D drawing; glow uses canvas shadowBlur / radial fills only.

import { createRng, fillCanvas, glow, isInside, khatamPath, leafPath, sparklePath, starPath } from './draw-utils.js';

const EID = ['eid-al-fitr', 'eid-al-adha'];
const unit = (w, h) => Math.min(w, h);
const isStory = (w, h) => h / w > 1.4;

/** Filled crescent: disc of radius R minus an offset disc (even-odd clip). Use `blur` only on flat
 * backgrounds: the clip hides the shadow inside the cut, which reads as a dark disc over a glow. */
function fillCrescent(ctx, cx, cy, R, cut, color, blur = 0) {
  ctx.save();
  const clip = new Path2D();
  clip.rect(cx - R * 3, cy - R * 3, R * 6, R * 6);
  clip.arc(cx + R * cut.dx, cy + R * cut.dy, R * cut.r, 0, Math.PI * 2);
  ctx.clip(clip, 'evenodd');
  ctx.fillStyle = color;
  if (blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Outline-only crescent (two clipped arcs), for the minimal design. */
function strokeCrescent(ctx, cx, cy, R, cut, color, width) {
  const ix = cx + R * cut.dx;
  const iy = cy + R * cut.dy;
  const ir = R * cut.r;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.save();
  const outside = new Path2D();
  outside.rect(cx - R * 3, cy - R * 3, R * 6, R * 6);
  outside.arc(ix, iy, ir, 0, Math.PI * 2);
  ctx.clip(outside, 'evenodd');
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  const inside = new Path2D();
  inside.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip(inside);
  ctx.beginPath();
  ctx.arc(ix, iy, ir, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function starField(ctx, w, h, { count, seed, maxY, avoid, color, u }) {
  const rand = createRng(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const x = rand() * w;
    const y = rand() * maxY;
    const r = (0.5 + rand() * 1.9) * (u / 1080);
    // Never behind the text: a star next to a letter reads as a stray dot or full stop.
    if (avoid && isInside(x, y, avoid, u * 0.01)) continue;
    ctx.globalAlpha = 0.3 + rand() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Mosque silhouette: central onion dome, two side domes, two minarets, lit arched windows. */
function mosque(ctx, cx, baseY, s, color, windowColor) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(cx - s * 0.38, baseY - s * 0.3, s * 0.76, s * 0.3);
  ctx.fillRect(cx - s * 0.27, baseY - s * 0.35, s * 0.54, s * 0.06);
  const onion = (x, y, r, hgt) => {
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.bezierCurveTo(x - r * 1.25, y - hgt * 0.55, x - r * 0.25, y - hgt * 0.72, x, y - hgt);
    ctx.bezierCurveTo(x + r * 0.25, y - hgt * 0.72, x + r * 1.25, y - hgt * 0.55, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - s * 0.004, y - hgt - s * 0.07, s * 0.008, s * 0.07);
  };
  onion(cx, baseY - s * 0.35, s * 0.24, s * 0.4);
  onion(cx - s * 0.28, baseY - s * 0.3, s * 0.08, s * 0.15);
  onion(cx + s * 0.28, baseY - s * 0.3, s * 0.08, s * 0.15);
  // tiny crescent finial on the main dome
  fillCrescent(ctx, cx, baseY - s * 0.35 - s * 0.4 - s * 0.095, s * 0.025, { dx: 0.45, dy: -0.15, r: 0.85 }, color);
  const minaret = (x) => {
    const wd = s * 0.06;
    const hgt = s * 0.8;
    ctx.fillRect(x - wd / 2, baseY - hgt, wd, hgt);
    ctx.fillRect(x - wd * 0.85, baseY - hgt * 0.7, wd * 1.7, wd * 0.32);
    ctx.fillRect(x - wd * 0.75, baseY - hgt * 0.92, wd * 1.5, wd * 0.25);
    ctx.beginPath();
    ctx.moveTo(x - wd * 0.6, baseY - hgt);
    ctx.lineTo(x, baseY - hgt - wd * 2.2);
    ctx.lineTo(x + wd * 0.6, baseY - hgt);
    ctx.closePath();
    ctx.fill();
  };
  minaret(cx - s * 0.5);
  minaret(cx + s * 0.5);
  ctx.fillStyle = windowColor;
  ctx.shadowColor = windowColor;
  ctx.shadowBlur = s * 0.04;
  const arch = (x, y, ww, hh) => {
    ctx.beginPath();
    ctx.moveTo(x - ww / 2, y);
    ctx.lineTo(x - ww / 2, y - hh * 0.6);
    ctx.quadraticCurveTo(x - ww / 2, y - hh, x, y - hh);
    ctx.quadraticCurveTo(x + ww / 2, y - hh, x + ww / 2, y - hh * 0.6);
    ctx.lineTo(x + ww / 2, y);
    ctx.closePath();
    ctx.fill();
  };
  arch(cx, baseY, s * 0.09, s * 0.17);
  for (const dx of [-0.24, -0.14, 0.14, 0.24]) arch(cx + s * dx, baseY - s * 0.08, s * 0.045, s * 0.1);
  for (const dx of [-0.5, 0.5]) arch(cx + s * dx, baseY - s * 0.45, s * 0.022, s * 0.06);
  ctx.restore();
}

/* --------------------------------------------------------------- mosque-dusk */
const mosqueDusk = {
  id: 'mosque-dusk',
  name: 'مسجد عند الغروب',
  occasions: [...EID],
  palette: { bg: '#1B1640', ink: '#FBEFDD', accent: '#F5C977', muted: '#D9C3D6' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri', emphasis: 'headline' },
  scene(w, h) {
    const u = unit(w, h);
    const story = isStory(w, h);
    // Square: a lower skyline so a long name + message still fit above the minaret tips.
    const s = story ? u * 0.62 : u * 0.35;
    return { s, baseY: h - (story ? h * 0.045 : u * 0.045), moonY: story ? h * 0.1 : u * 0.085 };
  },
  safeArea(w, h) {
    const u = unit(w, h);
    const { s, baseY, moonY } = this.scene(w, h);
    const top = moonY + u * (isStory(w, h) ? 0.08 : 0.07);
    // Minaret spires reach s * 0.932 and sit inside the text column: keep clear of their tips.
    const bottom = baseY - s * 0.94 - u * 0.03;
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#17123A');
    sky.addColorStop(0.55, '#3E2558');
    sky.addColorStop(0.85, '#9A5A63');
    sky.addColorStop(1, '#D9915F');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const { s, baseY, moonY } = this.scene(w, h);
    starField(ctx, w, h, { count: 120, seed: 33, maxY: h * 0.55, avoid: this.safeArea(w, h), color: '#FFF4E6', u });
    glow(ctx, w / 2, moonY, u * 0.2, '245, 201, 119', 0.22);
    fillCrescent(ctx, w / 2, moonY, u * 0.048, { dx: 0.4, dy: -0.2, r: 0.84 }, this.palette.accent);
    ctx.save();
    ctx.fillStyle = this.palette.accent;
    sparklePath(ctx, w / 2 + u * 0.085, moonY - u * 0.03, u * 0.014);
    ctx.fill();
    ctx.restore();
    // distant city layer, then the mosque
    ctx.save();
    ctx.fillStyle = '#2B1C40';
    ctx.globalAlpha = 0.8;
    const rand = createRng(8);
    for (let x = 0; x < w; x += u * 0.06) {
      const bh = u * (0.04 + rand() * 0.09);
      ctx.fillRect(x, baseY - bh, u * 0.055, bh);
    }
    ctx.restore();
    mosque(ctx, w / 2, baseY, s, '#140F2A', '#F5C977');
    ctx.fillStyle = '#140F2A';
    ctx.fillRect(0, baseY, w, h - baseY);
  },
};

/* --------------------------------------------------------------- eid-rosette */
function rosette(ctx, cx, cy, R, gold, fill) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = gold;
  ctx.fillStyle = fill;
  ctx.lineWidth = R * 0.018;
  starPath(ctx, cx, cy, R, R * 0.84, 16, 0);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  for (const rot of [0, Math.PI / 8]) {
    khatamPath(ctx, cx, cy, R * 0.74, rot);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = gold;
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * Math.PI) / 4 + Math.PI / 8);
    ctx.translate(R * 0.16, 0);
    leafPath(ctx, R * 0.36, 0.26);
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.15, 0, Math.PI * 2);
  ctx.stroke();
  khatamPath(ctx, cx, cy, R * 0.11);
  ctx.fill();
  ctx.restore();
}

const eidRosette = {
  id: 'eid-rosette',
  name: 'نجمة مركّبة',
  occasions: [...EID, 'new-year'],
  palette: { bg: '#0D3B30', ink: '#F4EBD5', accent: '#E2BE74', muted: '#A9C9BB' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri', emphasis: 'headline' },
  rose(w, h) {
    const u = unit(w, h);
    return isStory(w, h) ? { cy: h * 0.17, R: u * 0.21 } : { cy: u * 0.2, R: u * 0.15 };
  },
  safeArea(w, h) {
    const u = unit(w, h);
    const { cy, R } = this.rose(w, h);
    const top = cy + R + u * 0.04;
    const bottom = h - u * 0.13;
    return { x: w * 0.1, y: top, width: w * 0.8, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    const { bg, accent } = this.palette;
    fillCanvas(ctx, w, h, bg);
    // faint lattice band along the bottom
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = u * 0.0022;
    const s = u * 0.09;
    for (let x = s / 2; x < w; x += s) {
      khatamPath(ctx, x, h - u * 0.06, s * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = u * 0.0025;
    ctx.globalAlpha = 0.8;
    ctx.strokeRect(u * 0.04, u * 0.04, w - u * 0.08, h - u * 0.08);
    ctx.restore();
    const { cy, R } = this.rose(w, h);
    glow(ctx, w / 2, cy, R * 1.6, '226, 190, 116', 0.16);
    rosette(ctx, w / 2, cy, R, accent, '#12483B');
    // side rays from the rosette
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = u * 0.002;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(w / 2 + dir * (R + u * 0.03), cy);
      ctx.lineTo(w / 2 + dir * (w * 0.4), cy);
      ctx.stroke();
      ctx.fillStyle = accent;
      khatamPath(ctx, w / 2 + dir * w * 0.41, cy, u * 0.012);
      ctx.fill();
    }
    ctx.restore();
  },
};

/* ---------------------------------------------------------- arabesque-frame */
function spiral(ctx, cx, cy, r, turn) {
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const a = -Math.PI / 2 + turn * t * Math.PI * 1.7;
    const rr = r * (1 - t * 0.78);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function arabesqueCorner(ctx, x, y, sx, sy, s, colors) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = s * 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.06, s * 1.15);
  ctx.bezierCurveTo(s * 0.06, s * 0.32, s * 0.32, s * 0.06, s * 1.15, s * 0.06);
  ctx.stroke();
  ctx.lineWidth = s * 0.016;
  ctx.beginPath();
  ctx.moveTo(s * 0.22, s * 0.82);
  ctx.quadraticCurveTo(s * 0.22, s * 0.22, s * 0.82, s * 0.22);
  ctx.stroke();
  spiral(ctx, s * 1.15, s * 0.2, s * 0.14, 1);
  spiral(ctx, s * 0.2, s * 1.15, s * 0.14, -1);
  spiral(ctx, s * 0.82, s * 0.34, s * 0.1, 1);
  spiral(ctx, s * 0.34, s * 0.82, s * 0.1, -1);
  ctx.fillStyle = colors.leaf;
  for (const [lx, ly, a] of [
    [0.36, 0.36, Math.PI / 4],
    [0.5, 0.16, -0.2],
    [0.16, 0.5, Math.PI / 2 + 0.2],
  ]) {
    ctx.save();
    ctx.translate(s * lx, s * ly);
    ctx.rotate(a);
    leafPath(ctx, s * 0.26, 0.3);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = colors.line;
  khatamPath(ctx, s * 0.14, s * 0.14, s * 0.07);
  ctx.fill();
  ctx.restore();
}

function cartouche(ctx, cx, cy, s, colors) {
  ctx.save();
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = s * 0.02;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * s * 0.12, cy);
    ctx.bezierCurveTo(cx + dir * s * 0.4, cy - s * 0.2, cx + dir * s * 0.6, cy + s * 0.2, cx + dir * s * 0.95, cy);
    ctx.stroke();
    spiral(ctx, cx + dir * s * 0.98, cy - s * 0.04, s * 0.08, dir);
  }
  ctx.fillStyle = colors.line;
  khatamPath(ctx, cx, cy, s * 0.09);
  ctx.fill();
  ctx.restore();
}

const arabesqueFrame = {
  id: 'arabesque-frame',
  name: 'إطار أرابيسك',
  occasions: [...EID, 'teacher', 'graduation'],
  palette: { bg: '#F6F0E2', ink: '#1F3D33', accent: '#94652A', muted: '#6E6A5E' },
  type: { headline: 'ruqaa', name: 'messiri', body: 'amiri', emphasis: 'headline' },
  safeArea(w, h) {
    const u = unit(w, h);
    const pad = isStory(w, h) ? h * 0.16 : u * 0.22;
    return { x: w * 0.14, y: pad, width: w * 0.72, height: h - pad * 2 };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const colors = { line: '#B08D57', leaf: '#6F8F78' };
    ctx.save();
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = u * 0.004;
    ctx.strokeRect(u * 0.045, u * 0.045, w - u * 0.09, h - u * 0.09);
    ctx.lineWidth = u * 0.0015;
    ctx.strokeRect(u * 0.062, u * 0.062, w - u * 0.124, h - u * 0.124);
    ctx.restore();
    const m = u * 0.075;
    const s = u * 0.2;
    arabesqueCorner(ctx, m, m, 1, 1, s, colors);
    arabesqueCorner(ctx, w - m, m, -1, 1, s, colors);
    arabesqueCorner(ctx, m, h - m, 1, -1, s, colors);
    arabesqueCorner(ctx, w - m, h - m, -1, -1, s, colors);
    cartouche(ctx, w / 2, u * 0.11, u * 0.16, colors);
    cartouche(ctx, w / 2, h - u * 0.11, u * 0.16, colors);
  },
};

/* -------------------------------------------------------------- gold-minimal */
const goldMinimal = {
  id: 'gold-minimal',
  name: 'ذهبي هادئ',
  occasions: [...EID, 'new-year', 'graduation'],
  palette: { bg: '#3A1020', ink: '#F3E3C3', accent: '#D8B26E', muted: '#C9A9AE' },
  type: { headline: 'ruqaa', name: 'amiri', body: 'amiri', emphasis: 'headline' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.25 : u * 0.27;
    const bottom = h - (isStory(w, h) ? h * 0.15 : u * 0.12);
    return { x: w * 0.12, y: top, width: w * 0.76, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    const { bg, accent } = this.palette;
    fillCanvas(ctx, w, h, bg);
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = u * 0.0018;
    ctx.strokeRect(u * 0.045, u * 0.045, w - u * 0.09, h - u * 0.09);
    ctx.restore();
    const cy = isStory(w, h) ? h * 0.15 : u * 0.15;
    strokeCrescent(ctx, w / 2, cy, u * 0.07, { dx: 0.36, dy: -0.22, r: 0.86 }, accent, u * 0.0035);
    ctx.save();
    ctx.fillStyle = accent;
    starPath(ctx, w / 2 + u * 0.03, cy - u * 0.005, u * 0.016, u * 0.006, 5);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = u * 0.0015;
    ctx.beginPath();
    ctx.moveTo(w / 2, u * 0.045);
    ctx.lineTo(w / 2, cy - u * 0.075);
    ctx.stroke();
    ctx.globalAlpha = 0.8;
    for (const dx of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.arc(w / 2 + dx * u * 0.025, h - u * 0.085, u * 0.004, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ eid-kids */
const KIDS_COLORS = ['#2A9D8F', '#E76F51', '#E9C46A', '#8E7DBE', '#F4A261'];

function bunting(ctx, w, y0, sag, u, offset) {
  ctx.save();
  ctx.strokeStyle = '#8C7B6B';
  ctx.lineWidth = u * 0.0025;
  ctx.beginPath();
  ctx.moveTo(-u * 0.02, y0);
  ctx.quadraticCurveTo(w / 2, y0 + sag * 2, w + u * 0.02, y0);
  ctx.stroke();
  const n = 11;
  for (let i = 0; i < n; i += 1) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * -u * 0.02 + 2 * (1 - t) * t * (w / 2) + t * t * (w + u * 0.02);
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
    const size = u * 0.045;
    ctx.fillStyle = KIDS_COLORS[(i + offset) % KIDS_COLORS.length];
    ctx.beginPath();
    ctx.moveTo(x - size * 0.55, y);
    ctx.lineTo(x + size * 0.55, y);
    ctx.lineTo(x, y + size * 1.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF8EC';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(x, y + size * 0.35, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function shapeBalloon(ctx, cx, cy, r, color, kind, u) {
  ctx.save();
  ctx.strokeStyle = '#A8987F';
  ctx.lineWidth = u * 0.0022;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r);
  ctx.bezierCurveTo(cx - r * 0.3, cy + r * 1.8, cx + r * 0.3, cy + r * 2.2, cx, cy + r * 2.8);
  ctx.stroke();
  if (kind === 'star') {
    ctx.fillStyle = color;
    starPath(ctx, cx, cy, r * 1.1, r * 0.5, 5);
    ctx.fill();
  } else {
    fillCrescent(ctx, cx, cy, r, { dx: 0.42, dy: -0.18, r: 0.82 }, color);
  }
  ctx.restore();
}

const eidKids = {
  id: 'eid-kids',
  name: 'عيد الصغار',
  occasions: [...EID],
  palette: { bg: '#FFF4E0', ink: '#33405C', accent: '#D1495B', muted: '#6F6A7A' },
  type: { headline: 'kufi', name: 'messiri', body: 'amiri', emphasis: 'headline' },
  safeArea(w, h) {
    const u = unit(w, h);
    const top = isStory(w, h) ? h * 0.2 : u * 0.27;
    const bottom = h - (isStory(w, h) ? h * 0.2 : u * 0.17);
    return { x: w * 0.13, y: top, width: w * 0.74, height: bottom - top };
  },
  draw(ctx, w, h) {
    const u = unit(w, h);
    fillCanvas(ctx, w, h, this.palette.bg);
    const safe = this.safeArea(w, h);
    const rand = createRng(19);
    ctx.save();
    for (let i = 0; i < 80; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      if (isInside(x, y, safe, u * 0.03)) continue;
      ctx.fillStyle = KIDS_COLORS[Math.floor(rand() * KIDS_COLORS.length)];
      ctx.globalAlpha = 0.75;
      if (rand() > 0.5) {
        sparklePath(ctx, x, y, u * (0.008 + rand() * 0.008));
      } else {
        ctx.beginPath();
        ctx.arc(x, y, u * (0.004 + rand() * 0.005), 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
    const top = isStory(w, h) ? h * 0.03 : 0;
    bunting(ctx, w, top + u * 0.02, u * 0.05, u, 0);
    bunting(ctx, w, top + u * 0.1, u * 0.035, u, 2);
    const by = h - (isStory(w, h) ? h * 0.16 : u * 0.2);
    shapeBalloon(ctx, w * 0.1, by, u * 0.05, KIDS_COLORS[2], 'moon', u);
    shapeBalloon(ctx, w * 0.2, by + u * 0.05, u * 0.035, KIDS_COLORS[3], 'star', u);
    shapeBalloon(ctx, w * 0.9, by, u * 0.045, KIDS_COLORS[0], 'star', u);
    shapeBalloon(ctx, w * 0.8, by + u * 0.04, u * 0.04, KIDS_COLORS[1], 'moon', u);
  },
};

export const EID_DESIGNS = Object.freeze([mosqueDusk, eidRosette, arabesqueFrame, goldMinimal, eidKids]);
