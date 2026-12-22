// Small Canvas 2D helpers shared by the card designs. Pure drawing code, no DOM lookups,
// so the same functions run on a visible preview canvas or an offscreen export canvas.

/** Deterministic PRNG (mulberry32) so a design draws identically on every render. */
export function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Star with `points` tips. inner/outer are radii. Leaves the path open for fill/stroke. */
export function starPath(ctx, cx, cy, outer, inner, points, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = rotation + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Eight-point star made of two overlapping squares (khatam). */
export function khatamPath(ctx, cx, cy, r, rotation = 0) {
  starPath(ctx, cx, cy, r, r * 0.765, 8, rotation);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Rectangle whose top is a pointed (mihrab-like) arch of height archH. */
export function archPath(ctx, x, y, w, h, archH) {
  const left = x;
  const right = x + w;
  const bottom = y + h;
  const spring = y + archH;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, spring);
  ctx.bezierCurveTo(left, y + archH * 0.45, x + w * 0.32, y + archH * 0.12, x + w / 2, y);
  ctx.bezierCurveTo(x + w * 0.68, y + archH * 0.12, right, y + archH * 0.45, right, spring);
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

/** Four-point sparkle. */
export function sparklePath(ctx, cx, cy, r) {
  starPath(ctx, cx, cy, r, r * 0.26, 4);
}

/** Pointed leaf (vesica) from the current origin along +x, length len. */
export function leafPath(ctx, len, width = 0.28) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len / 2, -len * width, len, 0);
  ctx.quadraticCurveTo(len / 2, len * width, 0, 0);
  ctx.closePath();
}

export function fillCanvas(ctx, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

export function isInside(x, y, rect, pad = 0) {
  return (
    x > rect.x - pad &&
    x < rect.x + rect.width + pad &&
    y > rect.y - pad &&
    y < rect.y + rect.height + pad
  );
}

/** Soft radial glow, used sparingly for light sources (moon, lanterns). */
export function glow(ctx, cx, cy, r, rgb, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}
