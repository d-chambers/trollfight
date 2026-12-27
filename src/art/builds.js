// Building blocks for whatever stands on the ground, on the map or in a battle: walls, roofs, towers, rocks and trees.
// Model space: x to the right, y up, z to the viewer. A front is the side that looks along z.
import { hash2 } from './raster.js';

export const TAU = Math.PI * 2;
const { sin, cos, abs, max, sqrt } = Math;
/** A fixed random number for thing `i`, `k` telling its uses apart. */
export const pick = (i, k = 0) => hash2(i, k, 91);

/** A block that stands at y; `at` is the middle of its foot. */
export function box(s, ramp, [x, y, z], [w, h, d], opts = {}) {
  const p = (a, b, c) => [x + (a * w) / 2, y + b * h, z + (c * d) / 2];
  const foot = [p(-1, 0, 1), p(1, 0, 1), p(1, 0, -1), p(-1, 0, -1)], top = [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)];
  s.part(ramp, opts);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.fan([foot[i], foot[j], top[j], top[i]]); }
  return s.fan(top);
}
/** Lines of dressed stone on a front `w` wide and `h` high. They are left out where the picture is too small for them. */
function courses(s, ramp, [x, y, z], [w, h], { step = 3.6, long = 5.4, tone = 2 } = {}) {
  if (s.zoom < 1) return;
  for (let r = 1; r * step < h; r++) {
    const Y = y + r * step;
    s.stroke([[x - w / 2, Y, z], [x + w / 2, Y, z]], ramp, tone, { over: 0.3 });
    for (let X = x - w / 2 + (r % 2 ? long * 0.5 : long); X < x + w / 2 - 0.6; X += long) s.stroke([[X, Y, z], [X, Y - step, z]], ramp, tone, { over: 0.3 });
  }
}
/** A stone block whose front catches some light and shows its courses. */
export function stonework(s, [x, y, z], [w, h, d], { ramp = 'stone', bias = 0.24, ...rest } = {}) {
  box(s, ramp, [x, y, z], [w, h, d], { bias });
  courses(s, ramp, [x, y, z + d / 2], [w, h], rest);
}
/** Teeth along the top of a wall: `at` lists their places along x. */
export const teeth = (s, at, [y, z], size, ramp = 'stone') => { for (const x of at) box(s, ramp, [x, y, z], size, { line: false, bias: 0.16 }); };
/** A pitched roof with its ridge along x. */
export function roof(s, ramp, [x, y, z], [w, h, d], { over = 0.7, ...opts } = {}) {
  const X = w / 2 + over, Z = d / 2 + over, a = [x - X, y, z + Z], b = [x + X, y, z + Z], c = [x + X, y, z - Z], e = [x - X, y, z - Z], u = [x - X, y + h, z], v = [x + X, y + h, z];
  return s.part(ramp, opts).fan([a, b, v, u]).fan([c, e, u, v]).fan([a, u, e]).fan([b, c, v]);
}
/** A round tower. `cap` is the ramp of a pointed roof; without one it has teeth. */
export function tower(s, ramp, [x, y, z], R, h, { cap = null, high = R * 2.1 } = {}) {
  s.part(ramp, { bias: 0.12 }).loft([{ y: y + h, x, z, rx: R }, { y: y + h * 0.5, x, z, rx: R * 0.96 }, { y, x, z, rx: R * 1.12 }], { seg: 14 });
  if (s.zoom >= 1) for (let Y = y + 3.2; Y < y + h - 2; Y += 3.4) s.stroke([-1, -0.5, 0, 0.5, 1].map((a) => [x + sin(a) * R * 1.06, Y, z + cos(a) * R * 1.06]), ramp, 2, { over: 0.5 });
  s.part(ramp, { bias: 0.08 }).loft([{ y: y + h + 1, x, z, rx: 0.1 }, { y: y + h + 1, x, z, rx: R * 1.25 }, { y: y + h - 1, x, z, rx: R * 1.25 }, { y: y + h - 1.6, x, z, rx: R }], { seg: 14 });
  if (cap) s.part(cap).loft([{ y: y + h + high + 1, x, z, rx: 0.1 }, { y: y + h + 1, x, z, rx: R * 1.45 }], { seg: 14 });
  else for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; box(s, ramp, [x + sin(a) * R * 1.05, y + h + 0.6, z + cos(a) * R * 1.05], [R * 0.45, R * 0.55, R * 0.45], { line: false, bias: 0.1 }); }
}
/** A round-headed door in a ring of paler stone. */
export function gateway(s, [x, y, z], w, h, { ring = 'marble', door = 'wood' } = {}) {
  const arch = (k, grow) => [[x - w * k, y], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [x + cos(a) * w * k, y + h - w + sin(a) * w * k + grow]; }), [x + w * k, y]];
  s.part(ring, { bias: -0.02 }).plate(arch(1.5, 0), { thick: 1, z });
  s.part(door, { bias: -0.12 }).plate(arch(1, 0), { thick: 1, z: z + 0.8 });
  for (const d of [-0.5, 0, 0.5]) s.stroke([[x + d * w, y, z + 1.4], [x + d * w, y + h * 0.8, z + 1.4]], door, 1, { over: 0.6 });
}
export function banner(s, x, y, z, h, k = 1, ramp = 'team') {
  s.part('wood').limb([x, y, z], 0.4, [x, y + h, z], 0.35);
  s.part(ramp, { bias: 0.12 }).mesh([0, 1, 2, 3].map((i) => [[x + i * 1.9 * k, y + h - 0.3 - i * 0.2, z + sin(i * 1.4) * 0.8], [x + i * 1.9 * k, y + h - 4 * k + (i === 3 ? 1.2 : 0), z + sin(i * 1.4) * 0.8]]), { open: true });
}
/** A small dark window. Its place is kept in `s.panes`, to be lit at night; `l` 2 makes it larger. */
export function pane(s, p, l = 1) {
  (s.panes ||= []).push([s.pt(p), l]);
  return s.stamp(p, l > 1 ? ['kk', 'kk', 'kk'] : ['k', 'k'], { k: ['ink', 1] }, { over: 1.4 });
}

/** A round-headed tree: one large ball with smaller ones all over it. */
export function leafy(s, ramp, x, z, R, h, seed, bias = 0) {
  s.part('wood').limb([x, 0, z], R * 0.24, [x, h * 0.6, z], R * 0.16);
  s.part(ramp, { bias }).ball(x, h, z, R * 0.82, R * 0.74, R * 0.82);
  for (let i = 0; i < 14; i++) {
    const a = pick(seed, i) * TAU, u = pick(seed + 5, i) * 1.5 - 0.55, q = sqrt(max(0, 1 - u * u));
    s.ball(x + cos(a) * q * R * 0.72, h + u * R * 0.66, z + sin(a) * q * R * 0.72, R * (0.3 + pick(seed, i + 40) * 0.16), undefined, undefined, 7);
  }
}
export function pine(s, ramp, x, z, R, h, seed, { snow = false, bias = 0 } = {}) {
  s.part('wood').limb([x, 0, z], R * 0.2, [x, h * 0.4, z], R * 0.16);
  for (let i = 0; i < 4; i++) {
    const y0 = h * (0.16 + i * 0.2), R1 = R * (1 - i * 0.2), up = y0 + h * 0.4;
    s.part(ramp, { line: i > 0, bias }).loft([{ y: up, x, z, rx: 0.1, fold: 0 }, { y: y0 + h * 0.12, x, z, rx: R1 * 0.62, fold: 0.5 }, { y: y0, x, z, rx: R1, fold: 1 }], { seg: 16, folds: 6, deep: 0.2, turn: seed + i });
    if (snow) s.part('snow', { line: false, bias: 0.08 }).loft([{ y: up + 0.2, x, z, rx: 0.1 }, { y: y0 + h * 0.15, x, z, rx: R1 * 0.52 }], { seg: 12, folds: 4, deep: 0.25, turn: seed + i * 2 });
  }
}
/** A mountain: a noisy cone cut by ridges, with flat faces so that it reads as rock. `crater` opens the top on fire. */
export function mountain(s, ramp, x, z, R, h, seed, { cap = 0, capRamp = 'snow', crater = 0, sharp = 1.25 } = {}) {
  const rows = [], n = 9, seg = 22;
  for (let i = 0; i <= n; i++) {
    const t = i / n, row = [];
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * TAU, ridge = abs(((j * 0.5 + seed) % 2) - 1), k = 0.72 + ridge * 0.36 + (pick(seed + j, 3) - 0.5) * 0.26 + (pick(seed * 7 + j, i) - 0.5) * 0.16, q = crater + (1 - crater) * t ** (1 / sharp);
      row.push([x + sin(a) * R * q * k, h * (1 - t) ** 1.02 * (1 - (i === 0 && !crater ? 0 : (pick(seed + j * 3, i) - 0.5) * 0.14)), z + cos(a) * R * q * k * 0.8]);
    }
    rows.push(row);
  }
  if (!crater) rows[0] = rows[0].map(() => [x, h, z]);
  s.part(ramp).mesh(rows, { flat: true, paint: (i, j) => (cap && i / n < cap + (pick(seed + j, 9) - 0.5) * 0.22 ? capRamp : null) });
  if (crater) s.part('fire', { glow: 0.8, line: false }).ball(x, h * 0.94, z, R * crater * 0.62, 0.6, R * crater * 0.5);
}
/** A round hill: steep at the foot and level on top, in the colours of the ground it rises from, with tufts all over. */
export function mound(s, ramp, x, z, R, h, seed, { max: top = 4, bias = -0.04, tufts = 26 } = {}) {
  const wide = (a) => 1 + 0.1 * sin(a * 2 + seed) + 0.06 * sin(a * 5 + seed * 2.3), dome = (t) => h * sqrt(max(0, 1 - t ** 2.3));
  const at = (a, t) => [x + sin(a) * R * t * wide(a), dome(t) * (1 + 0.08 * sin(a * 3 + seed) * t), z + cos(a) * R * t * wide(a) * 0.72];
  s.part(ramp, { bias, max: top }).mesh([0, 0.18, 0.36, 0.52, 0.66, 0.78, 0.88, 0.95, 1].map((t) => Array.from({ length: 24 }, (_, j) => at((j / 24) * TAU, t))));
  if (s.zoom >= 1) for (let i = 0; i < tufts; i++) { const q = at(pick(seed, i) * TAU, 0.1 + pick(seed, i + 40) * 0.8); s.stroke([q, [q[0] + 0.9 + pick(seed, i + 80), q[1] + 0.2, q[2]]], ramp, i % 3 ? 2 : 1, { over: 1 }); }
}
export const rocks = (s, n, R, seed, ramp = 'rock') => {
  for (let i = 0; i < n; i++) { const a = pick(seed, i) * TAU, d = pick(seed + 1, i) * R, q = 1 + pick(seed + 2, i) * 1.8; s.part(ramp).ball(sin(a) * d, q * 0.4, cos(a) * d * 0.7, q * 1.3, q, q, 6); }
};
export const deadTree = (s, k = 1) => {
  s.part('umber').tube([[0, 0, 0, 1.6 * k], [0.6 * k, 6 * k, 0, 1.2 * k], [-0.4 * k, 11 * k, 0, 0.9 * k], [0.8 * k, 17 * k, 0, 0.3 * k]]);
  for (const [y, a, l] of [[7, 1, 7], [9, -1.1, 8], [12, 0.8, 6], [13, -0.7, 5]]) s.limb([0.2 * k, y * k, 0], 0.7 * k, [sin(a) * l * k, (y + 5) * k, cos(a) * 2 * k], 0.2 * k);
};
