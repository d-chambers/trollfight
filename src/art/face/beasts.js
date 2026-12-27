// Heads that are not human: beasts, birds, dragons, skulls, stone and worse. Each function gives a `head(relief, mood)` for draw.js that
// models the head in its own frame, looking at the viewer, and returns the strokes to paint over it.
import { hash2 } from '../raster.js';
import { bell, mix, noise, smooth } from './relief.js';

const TAU = Math.PI * 2, { sin, cos, abs } = Math;
const range = (n) => Array.from({ length: n }, (_, i) => i), both = [-1, 1];
/** Short hair: strokes that lie along a coat. */
const coat = (x, y, k = 0.1) => (noise((x + y * 0.4) * 26, y * 7, 3) - 0.5) * k * 2;
/** Scales in rows, each lit at its upper edge. */
export const scales = (x, y, k = 9) => { const row = Math.floor(y * k), u = ((x * k * 0.9 + (row & 1) * 0.5) % 1 + 1) % 1, v = y * k - row, q = Math.hypot((u - 0.5) * 1.3, v - 0.2); return q > 0.72 ? -0.13 : 0.07 * (0.6 - q); };
/** Locks lying over an egg from `front` backward and down. */
function pelt(r, [cx, cy, cz, rx, ry, rz], { n = 90, long = 0.4, thick = 0.09, front = 0.3, low = -0.9, high = 1, feather = false, down = 0.6, seed = 1, lift = 0.05 } = {}) {
  for (const i of range(n)) {
    const h = 1 - ((i + 0.5) / n) * 2; if (h < low || h > high) continue; const a = (i * 2.39996) % TAU, c = Math.sqrt(1 - h * h); if (cos(a) * c > front) continue;
    const p = (k, x, y, z) => [cx + (sin(a) * c + x) * rx * k, cy + (h + y) * ry * k, cz + (cos(a) * c + z) * rz * k], L = long * (0.8 + 0.5 * hash2(i, 1, seed)), w = thick * (0.8 + 0.4 * hash2(i, 2, seed));
    r.lock([[...p(0.97, 0, 0, 0), w * 0.6], [...p(1 + lift, sin(a) * 0.1, -L * 0.5 * down, -L * 0.45), w], [...p(1 + lift * 2, sin(a) * 0.2, -L * down, -L * 0.9), w * (feather ? 0.75 : 0.15)]], { flat: feather ? 0.12 : 0.6 });
  }
}
/** An eye in a dark rim: `slit` for a cat or a dragon. */
function eye(r, strokes, [x, y, z], k, ramp, { slit = false, out = 0.5, lid = 0.5, stern = 0.6, rim = 'night' } = {}) {
  const d = Math.sign(x) || 1; r.of(rim, { kind: 'cloth', bias: -0.2 }).ball(x, y, z - k * 0.4, k * 1.45, k * 1.05, k, -d * 0.25);
  r.of(ramp, { kind: 'glow', grain: 0, bias: -0.22 }).ball(x, y, z, k);
  const at = (a, b) => r.spot([x + d * out * k + a * k, y + b * k, z + k * 1.15 * Math.sqrt(1 - out * out)]);
  strokes.push({ points: slit ? [at(0, 0.6), at(0, -0.8)] : [at(-0.12, 0.02), at(0.12, 0.02)], width: slit ? 1.5 : k * r.scale * 0.6, ramp: 'night', step: 0.02, taper: false, deep: 0.5 });
  if (lid) strokes.push({ points: [at(-d * 1.5, 0.9 - stern * 0.5), at(0, 0.95), at(d * 1.1, 0.95 + stern * 0.2)], width: 2.2, ramp: 'night', step: 0.05, taper: false, deep: 0.6 });
}
const line = (r, points, width = 1.6, more = {}) => ({ points: points.map((p) => r.spot(p)), width, ramp: 'night', step: 0.05, deep: 0.3, ...more });
const fangs = (r, list) => { for (const [x, y, z, long, k = 0.045] of list) r.of('bone', { kind: 'cloth', bias: 0.12 }).lock([[x, y, z, k], [x * 1.02, y - long * 0.6, z + 0.03, k * 0.8], [x, y - long, z, 0.008]], { flat: 0.9 }); };

export const wolf = ({ ramp = 'ashen', belly = 'silver', iris = 'glow', open = 0.3, mane = null, fire = null } = {}) => (r, m) => {
  const S = [], gape = open + (m.gape ?? 0) * 0.3 + (m.smile < 0 ? 0.1 : 0), mark = (x, y) => ({ ramp: y < -0.2 - abs(x) * 0.5 ? belly : ramp, add: coat(x, y, 0.09) - (abs(x) < 0.07 && y > 0.1 ? 0.06 : 0) });
  r.of(ramp, { kind: 'skin', mark });
  r.clay([[0, 0.28, -0.12, 0.6, 0.5, 0.62], [-0.4, -0.08, 0.04, 0.32, 0.4, 0.4], [0.4, -0.08, 0.04, 0.32, 0.4, 0.4], [0, 0.0, 0.6, 0.24, 0.24, 0.5], [0, -0.1, 0.98, 0.2, 0.17, 0.32], [-0.13, -0.18, 0.92, 0.12, 0.13, 0.28], [0.13, -0.18, 0.92, 0.12, 0.13, 0.28], [-0.23, 0.3, 0.38, 0.2, 0.12, 0.2, 0.3], [0.23, 0.3, 0.38, 0.2, 0.12, 0.2, -0.3]], { soft: 0.05 });
  r.of(belly, { kind: 'skin', mark: (x, y) => ({ add: coat(x, y, 0.08) - 0.08 }) }).push().move(0, -0.3, 0.2).rot('x', gape * 0.8).clay([[0, -0.08, 0.36, 0.17, 0.11, 0.42], [0, -0.1, 0.0, 0.26, 0.16, 0.3]], { soft: 0.05 });
  if (gape > 0.15) { r.of('blood', { kind: 'cloth', bias: 0.1 }).ball(0, 0.0, 0.36, 0.11, 0.06, 0.36); for (const d of both) r.of('bone', { kind: 'cloth', bias: 0.1 }).lock([[d * 0.12, 0, 0.62, 0.035], [d * 0.12, 0.14, 0.64, 0.008]]); }
  r.pop(); r.of('night', { kind: 'metal' }).ball(0, -0.01, 1.25, 0.12, 0.09, 0.09); fangs(r, [[-0.15, -0.24, 1.06, 0.18], [0.15, -0.24, 1.06, 0.18], [-0.06, -0.26, 1.16, 0.07, 0.03], [0.06, -0.26, 1.16, 0.07, 0.03], [-0.2, -0.24, 0.8, 0.09, 0.035], [0.2, -0.24, 0.8, 0.09, 0.035]]);
  for (const d of both) {
    r.of(ramp, { kind: 'skin', mark: (u, v) => (abs(u) < 0.45 && v < 0.75 ? { ramp: 'umber', add: -0.12 } : { add: (noise(u * 6, v * 16, 2) - 0.5) * 0.14 }) }).lock([[d * 0.38, 0.52, -0.1, 0.2], [d * 0.48, 0.86, -0.12, 0.17], [d * 0.54, 1.22, -0.16, 0.015]], { flat: 0.4 });
    eye(r, S, [d * 0.28, 0.15, 0.53], 0.1, iris, { stern: 0.8 });
    S.push(line(r, [[d * 0.03, -0.12, 1.3], [d * 0.14, -0.27, 1.1], [d * 0.24, -0.25, 0.7], [d * 0.32, -0.2, 0.42]], 1.8));
  }
  r.of(mane ?? ramp, { kind: 'hair', mass: r.at([0, -0.1, -0.2]), massy: 0.35 }); pelt(r, [0, -0.15, -0.2, 0.68, 0.72, 0.6], { n: 150, long: 0.65, front: 0.25, thick: 0.08, lift: 0.12 }); pelt(r, [0, -1.2, -0.35, 0.95, 0.9, 0.7], { n: 130, long: 0.6, front: 2, thick: 0.11, lift: 0.08, down: 1.2, seed: 4 });
  if (fire) { r.of('fire', { kind: 'hair', massy: 0, bias: 0.34, grain: 0 }); for (const i of range(26)) { const a = -1.9 + (i / 25) * 3.8, k = 0.5 + 0.5 * hash2(i, 3, 1); r.lock([[sin(a) * 0.6, 0.3 + cos(a) * 0.4, -0.45, 0.16], [sin(a) * 0.85, 0.45 + cos(a) * 0.75, -0.6, 0.13], [sin(a + 0.2) * (0.9 + 0.3 * k), 0.75 + cos(a) * 0.9 + 0.35 * k, -0.7, 0.01]], { flat: 0.5 }); } }
  return S;
};
export const cat = ({ ramp = 'tiger', belly = 'linen', iris = 'venom' } = {}) => (r, m) => {
  const S = [], mark = (x, y, l) => {
    const a = abs(x), pale = a < 0.34 && y < -0.16 ? 1 : a > 0.16 && a < 0.42 && y > 0.22 && y < 0.36 ? 1 : a > 0.5 && y < -0.3 ? 1 : 0, w = noise(a * 5, y * 5, 7) * 1.6;
    const bar = y > 0.3 ? sin(a * 23 + (a < 0.07 ? 2.2 : 0) + w + y * 2) > 0.3 && y > 0.4 - a * 0.2 : a > 0.42 && sin(y * 24 + a * 6 + w) > 0.3;
    return bar ? { ramp: 'night', set: 0.1 + l * 0.22 } : { ramp: pale ? belly : ramp, add: coat(x, y, 0.08) };
  };
  r.of(ramp, { kind: 'skin', mark });
  r.clay([[0, 0.24, -0.12, 0.7, 0.58, 0.62], [-0.46, -0.16, 0.02, 0.36, 0.42, 0.4], [0.46, -0.16, 0.02, 0.36, 0.42, 0.4], [0, 0.04, 0.5, 0.17, 0.36, 0.3], [-0.16, -0.36, 0.62, 0.23, 0.19, 0.25], [0.16, -0.36, 0.62, 0.23, 0.19, 0.25], [0, -0.66, 0.46, 0.21, 0.15, 0.24], [-0.27, 0.3, 0.36, 0.2, 0.11, 0.18, 0.2], [0.27, 0.3, 0.36, 0.2, 0.11, 0.18, -0.2]], { soft: 0.05 });
  if ((m.gape ?? 0) || m.stern > 0.5) r.of('blood', { kind: 'cloth' }).ball(0, -0.56, 0.62, 0.17, 0.1, 0.14); fangs(r, [[-0.15, -0.47, 0.8, 0.2, 0.045], [0.15, -0.47, 0.8, 0.2, 0.045]]);
  r.of('rose', { kind: 'cloth', gloss: 0.3 }).lock([[-0.09, -0.17, 0.82, 0.05], [0.09, -0.17, 0.82, 0.05]]).lock([[0, -0.18, 0.84, 0.07], [0, -0.26, 0.86, 0.02]]);
  for (const d of both) {
    r.of(ramp, { kind: 'skin', mark: (u, v) => (abs(u) < 0.5 ? { ramp: belly, add: -0.2 } : v > 0.6 ? { ramp: 'night', set: 0.18 } : null) }).lock([[d * 0.5, 0.58, -0.12, 0.2], [d * 0.62, 0.86, -0.16, 0.19], [d * 0.66, 0.98, -0.18, 0.1]], { flat: 0.4 });
    eye(r, S, [d * 0.29, 0.12, 0.5], 0.115, iris, { slit: true, stern: 0.7, out: 0.3 });
    S.push(line(r, [[0, -0.28, 0.9], [d * 0.05, -0.46, 0.88], [d * 0.22, -0.52, 0.8], [d * 0.36, -0.44, 0.6]], 1.7)); for (const k of range(3)) S.push(line(r, [[d * 0.26, -0.32 - k * 0.06, 0.86], [d * 0.8, -0.24 - k * 0.14, 0.7], [d * 1.12, -0.3 - k * 0.2, 0.4]], 1, { ramp: 'white', step: 0.8, deep: 9 }));
  }
  r.of(ramp, { kind: 'hair', mass: r.at([0, -0.2, -0.2]), massy: 0.35 }); pelt(r, [0, -0.2, -0.2, 0.8, 0.76, 0.6], { n: 130, long: 0.5, front: 0.12, thick: 0.08, lift: 0.08, high: 0.6 });
  r.of(belly, { kind: 'hair', mass: r.at([0, -1.2, -0.2]), massy: 0.4 }); pelt(r, [0, -1.25, -0.35, 0.95, 0.8, 0.7], { n: 120, long: 0.55, front: 2, thick: 0.11, down: 1.2, seed: 4, lift: 0.08 }); return S;
};
export const bird = ({ ramp = 'umber', face = ramp, beak = 'ochre', iris = 'glow', hook = 1, long = 1, crest = 0, comb = null, ruff = ramp, bare = null, ears = false } = {}) => (r, m) => {
  const S = [], gape = 0.08 + (m.gape ?? 0) * 0.3;
  r.of(face, { kind: 'skin', mark: (x, y) => ({ ramp: bare && y < 0.3 && abs(x) < 0.5 ? bare : face, add: coat(x, y, 0.12) }) }).clay([[0, 0.24, -0.14, 0.56, 0.52, 0.64], [0, -0.05, 0.2, 0.4, 0.36, 0.4], [-0.3, 0.32, 0.24, 0.22, 0.09, 0.26, 0.3], [0.3, 0.32, 0.24, 0.22, 0.09, 0.26, -0.3]], { soft: 0.05 });
  r.of(beak, { kind: 'cloth', gloss: 0.5, mark: (u, v) => ({ add: v > 0.8 ? -0.16 : v < 0.12 ? 0.08 : 0 }) }).lock([[0, 0.06, 0.42, 0.24], [0, 0.07, 0.42 + 0.3 * long, 0.235], [0, -0.0, 0.42 + 0.58 * long, 0.17], [0, -0.16 * hook, 0.42 + 0.76 * long, 0.1], [0, -0.42 * hook, 0.42 + 0.78 * long, 0.015]], { flat: 1 });
  r.of(beak, { kind: 'cloth', bias: -0.14 }).lock([[0, -0.14 - gape * 0.2, 0.36, 0.16], [0, -0.2 - gape, 0.42 + 0.35 * long, 0.12], [0, -0.2 - gape * 1.5, 0.42 + 0.58 * long, 0.03]], { flat: 1 });
  for (const d of both) { eye(r, S, [d * 0.36, 0.17, 0.32], 0.1, iris, { stern: 1, out: 0.7 }); r.of(face, { kind: 'skin', bias: 0.08 }).lock([[d * 0.16, 0.2, 0.62, 0.06], [d * 0.36, 0.31, 0.42, 0.085], [d * 0.52, 0.36, 0.1, 0.03]]); S.push(line(r, [[d * 0.12, 0.1, 0.42 + 0.28 * long], [d * 0.1, 0.12, 0.42 + 0.4 * long]], 1.8, { deep: 0.5 }), line(r, [[d * 0.3, -0.12, 0.36], [d * 0.2, -0.12, 0.6], [d * 0.1, -0.14, 0.42 + 0.6 * long]], 1.5, { deep: 0.4 })); }
  r.of(ramp, { kind: 'feather' }); pelt(r, [0, 0.16, -0.18, 0.6, 0.62, 0.64], { n: 120, long: 0.42, front: 0.35, thick: 0.12, feather: true });
  r.of(ruff, { kind: 'feather' }); pelt(r, [0, -0.95, -0.3, 0.78, 1, 0.6], { n: 130, long: 0.5, front: 2, thick: 0.18, feather: true, down: 1.3, seed: 5 });
  if (crest) { r.of(ramp, { kind: 'feather', bias: 0.04 }); for (const i of range(9)) { const x = (i / 8 - 0.5) * 0.5; r.lock([[x, 0.66, 0.05 - (i % 3) * 0.15, 0.07], [x * 1.5, 0.95 + 0.3 * crest, -0.35, 0.12], [x * 2, 1.0 + 0.55 * crest * (0.7 + 0.5 * hash2(i, 1, 2)), -0.75, 0.03]], { flat: 0.4 }); } }
  if (ears) for (const d of both) r.of(face, { kind: 'feather', mark: (u, v) => (abs(u) < 0.5 && v < 0.8 ? { ramp: 'umber', add: -0.12 } : null) }).lock([[d * 0.3, 0.56, -0.1, 0.17], [d * 0.44, 0.92, -0.16, 0.16], [d * 0.52, 1.36, -0.26, 0.015]], { flat: 0.4 });
  if (comb) { r.of(comb, { kind: 'cloth', gloss: 0.2, bias: 0.05 }); for (const i of range(6)) { const t = i / 5, z = mix(0.5, -0.55, t); r.ball(0, 0.68 + 0.22 * sin(t * 3), z, 0.09, 0.24 + 0.06 * (i % 2), 0.15); } for (const d of both) r.ball(d * 0.13, -0.42, 0.55, 0.11, 0.24, 0.1); }
  return S;
};
const HORNS = {
  back: (d, k) => [[d * 0.26, 0.42, -0.35, 0.15], [d * 0.42, 0.72 * k, -0.75, 0.13], [d * 0.5, 1.05 * k, -1.2, 0.08], [d * 0.44, 1.45 * k, -1.5, 0.01]],
  ram: (d) => [[d * 0.3, 0.4, -0.2, 0.17], [d * 0.44, 0.78, -0.5, 0.18], [d * 0.54, 0.78, -1.0, 0.16], [d * 0.6, 0.34, -1.22, 0.13], [d * 0.62, 0.0, -0.96, 0.09], [d * 0.64, 0.1, -0.62, 0.01]],
  up: (d, k) => [[d * 0.26, 0.42, -0.3, 0.13], [d * 0.46, 0.86 * k, -0.42, 0.11], [d * 0.44, 1.3 * k, -0.36, 0.01]],
  bull: (d, k) => [[d * 0.34, 0.4, -0.3, 0.17], [d * 0.8, 0.5, -0.34, 0.15], [d * 1.08, 0.8 * k, -0.2, 0.09], [d * 1.02, 1.16 * k, 0, 0.01]],
};
export const dragon = ({ ramp = 'scale', belly = 'sand', horn = 'horn', horns = ['back'], tall = 1, nose = 0, frill = null, spines = true, iris = 'glow', bones = false, open = 0.5, slim = 1, beard = false, plates = false, neck = ramp, cracks = null, eyes = true } = {}) => (r, m) => {
  const S = [], gape = open + (m.gape ?? 0) * 0.35 + (m.stern > 0.5 ? 0.15 : 0), k = slim, hide = (x, y) => (cracks && abs(noise(x * 3.2 + 5, y * 4.2, 9) - 0.5) < 0.028 ? { ramp: cracks, set: 0.72 } : { ...(bones && noise(x * 4 + 3, y * 4, 8) > 0.62 && { ramp: 'bone' }), add: ramp === neck ? scales(x, y, 8) : (noise(x * 7, y * 7, 5) - 0.5) * 0.16 });
  // The neck first: plates in front, scales behind
  const N = range(11).map((i) => { const t = i / 10; return [-0.1 * sin(t * 3), mix(-0.12, -3, t), -0.75 + 0.5 * sin(t * 2.6), mix(0.42, 0.78, t) * k]; });
  r.of('team', { kind: 'cloth', mark: (a, t) => (t < 0.2 || t > 0.8 ? { ramp: 'trim', add: 0.05 } : null) }).rings([[-1.52, 0.66 * k, 0.46 * k, -0.92 * k], [-1.8, 0.7 * k, 0.52 * k, -0.92 * k]], { across: 44, down: 8 });
  r.of(neck, { kind: 'skin', mark: (u, v) => (bones && noise(u * 3, v * 12, 5) > 0.62 ? { ramp: 'bone', add: -0.1 } : { add: scales(u * 0.8, v * 3, 8) }) }).lock(N, { flat: 1 });
  for (const i of range(9)) { const t = 0.12 + i / 10, p = [0, mix(-0.12, -3, t), -0.75 + 0.5 * sin(t * 2.6)], w = mix(0.42, 0.78, t) * k; r.of(belly, { kind: 'cloth', bias: -0.02, gloss: 0.15 }).push().move(...p).rot('x', 0.25).ball(0, 0, w * 0.62, w * 0.62, 0.2, w * 0.6).pop(); }
  r.of(ramp, { kind: 'skin', gloss: 0.15, mark: hide });
  r.clay([[0, 0.14, -0.36, 0.5 * k, 0.42, 0.55], [0, 0.03, 0.2, 0.34 * k, 0.27, 0.6], [0, 0.0, 0.8, 0.27 * k, 0.2, 0.34], [-0.13, 0.12, 0.98, 0.1, 0.09, 0.13], [0.13, 0.12, 0.98, 0.1, 0.09, 0.13], [-0.36 * k, -0.08, -0.3, 0.2, 0.3, 0.34], [0.36 * k, -0.08, -0.3, 0.2, 0.3, 0.34], [-0.25, 0.32, 0.02, 0.15, 0.1, 0.32, 0.4], [0.25, 0.32, 0.02, 0.15, 0.1, 0.32, -0.4]], { soft: 0.045 });
  r.push().move(0, -0.2, -0.3).rot('x', gape * 0.75).of(ramp, { kind: 'skin', bias: -0.05, mark: hide }).clay([[0, -0.1, 0.5, 0.23 * k, 0.12, 0.62], [0, -0.1, 0, 0.34 * k, 0.2, 0.36]], { soft: 0.05 });
  r.of('blood', { kind: 'cloth', bias: 0.06 }).ball(0, -0.0, 0.5, 0.15, 0.05, 0.5); for (const d of both) for (const i of range(6)) r.of('bone', { kind: 'cloth', bias: 0.1 }).lock([[d * (0.2 - i * 0.012), -0.03, 0.4 + i * 0.12, 0.034], [d * 0.2, 0.09 + 0.05 * (i === 5), 0.41 + i * 0.12, 0.006]]);
  if (beard) { r.of(horn, { kind: 'cloth' }); for (const i of range(5)) r.lock([[0, -0.2, 0.9 - i * 0.16, 0.06], [0, -0.5 + i * 0.04, 0.8 - i * 0.2, 0.01]]); } r.pop();
  for (const d of both) {
    fangs(r, range(7).map((i) => [d * (0.26 - i * 0.02) * k, -0.13, 0.22 + i * 0.13, i === 5 ? 0.24 : i % 2 ? 0.1 : 0.14, 0.04]));
    if (!eyes) { r.of('night', { kind: 'cloth', bias: -0.3 }).ball(d * 0.3 * k, 0.16, 0.14, 0.13, 0.12, 0.13); r.of(ramp, { kind: 'skin', bias: 0.04 }).lock([[d * 0.2 * k, 0.24, 0.36, 0.06], [d * 0.34 * k, 0.33, 0.14, 0.085], [d * 0.42 * k, 0.26, -0.12, 0.05]]).lock([[d * 0.24 * k, 0.02, 0.36, 0.05], [d * 0.4 * k, 0.0, 0.1, 0.075], [d * 0.44 * k, 0.1, -0.16, 0.05]]); }
    if (eyes) eye(r, S, [d * 0.29 * k, 0.17, 0.14], 0.115, iris, { slit: true, stern: 1.1, out: 0.7 }); S.push(line(r, [[d * 0.14, 0.12, 1.1], [d * 0.18, 0.09, 1.04]], 2.2, { deep: 0.3 }), line(r, [[d * 0.2 * k, -0.1, 1.02], [d * 0.3 * k, -0.13, 0.5], [d * 0.4 * k, -0.2, 0]], 1.6));
    horns.forEach((h, i) => r.of(horn, { kind: 'cloth', gloss: 0.35, mark: (u, v) => (sin(v * 52) > 0.5 ? { add: -0.1 } : null) }).push().move(0, -i * 0.16, -i * 0.05).lock(HORNS[h](d, tall * (1 - i * 0.2)), { flat: 1 }).pop());
    if (frill) r.of(frill, { kind: 'cloth', mark: (u, v) => ({ add: abs(((u * 6) % 1) - 0.5) < 0.16 ? 0.12 : -0.05 * v }) }).sheet(24, 10, (s, t) => { const a = mix(0.9, 3, s), R = 0.35 + t * (0.75 + 0.14 * abs(sin(s * 6 * Math.PI))); return [d * sin(a) * R * 0.95, 0.12 + cos(a) * R * 0.9, -0.5 - t * 0.35]; });
    else r.of(horn, { kind: 'cloth' }).lock([[d * 0.42 * k, -0.2, -0.4, 0.1], [d * 0.6, -0.3, -0.75, 0.05], [d * 0.7, -0.28, -1, 0.01]]);
  }
  if (nose) r.of(horn, { kind: 'cloth', gloss: 0.3 }).lock([[0, 0.12, 0.82, 0.12], [0, 0.32 * nose, 0.94, 0.08], [0, 0.55 * nose, 0.9, 0.01]], { flat: 1 });
  if (spines) for (const i of range(9)) { const t = i / 8; r.of(plates ? ramp : horn, { kind: 'cloth' }).lock([[0, mix(0.5, -2, t), -0.7 - 0.45 * sin(t * 2.4), 0.13], [0, mix(0.78, -1.9, t), -1.1 - 0.5 * sin(t * 2.4), plates ? 0.12 : 0.05], [0, mix(0.95, -1.95, t), -1.35 - 0.5 * sin(t * 2.4), 0.01]], { flat: 0.4 }); }
  return S;
};
/** Bat wings behind: long fingers with skin between. */
export const bat = (ramp, { bone = ramp, y = -1.2, high = 1.3, far = 1.9, back = -1, torn = 0 } = {}) => (r) => { for (const d of both) {
  const root = [d * 0.6, y, back], wrist = [d * far * 0.62, y + high, back - 0.1], tips = [[far * 1.25, high * 0.5], [far * 1.15, -0.3], [far * 0.85, -0.9], [far * 0.45, -1.2]].map(([a, b]) => [d * a, y + b, back - 0.05]);
  r.of(ramp, { kind: 'cloth', bias: -0.05, mark: torn ? (u, v) => (noise(u * 9, v * 5, 4) > 1 - torn && v > 0.4 ? { ramp: 'night', set: 0.03 } : null) : null }).sheet(30, 12, (s, t) => { const f = s * 3, i = Math.min(2, Math.floor(f)), u = f - i, a = tips[i], b = tips[i + 1], sag = 0.24 * sin(Math.PI * u) * t; const p = [0, 1, 2].map((k) => mix(wrist[k], mix(a[k], b[k], u), t * (1 - sag))); p[2] += 0.15 * sin(Math.PI * u) * t; return p; });
  r.of(bone, { kind: 'cloth', bias: 0.04 }).lock([[...root, 0.13], [d * far * 0.4, y + high * 0.4, back + 0.05, 0.1], [...wrist, 0.08]]); for (const p of tips) r.lock([[...wrist, 0.07], [mix(wrist[0], p[0], 0.5) + d * 0.06, mix(wrist[1], p[1], 0.5) + 0.06, back + 0.05, 0.05], [...p, 0.01]]); r.lock([[...wrist, 0.07], [wrist[0] + d * 0.05, wrist[1] + 0.25, back, 0.01]]);
} };
export const squid = ({ ramp = 'demon', belly = 'linen', iris = 'glow', spikes = 0 } = {}) => (r) => {
  const S = [], spots = (x, y) => ({ add: noise(x * 7, y * 7, 4) > 0.66 ? -0.14 : noise(x * 15, y * 15, 6) > 0.74 ? 0.12 : 0 });
  r.of(ramp, { kind: 'skin', gloss: 0.4, mark: spots }).clay([[0.1, 0.5, -0.3, 0.82, 0.95, 0.75], [0, -0.35, 0.1, 0.56, 0.42, 0.5], [-0.42, -0.2, 0.3, 0.3, 0.28, 0.3], [0.42, -0.2, 0.3, 0.3, 0.28, 0.3]], { soft: 0.09 });
  r.push().move(0.1, 0, 0).of('team', { kind: 'cloth', mark: (a, t) => (t < 0.18 || t > 0.82 ? { ramp: 'trim', add: 0.06 } : null) }).rings([[0.24, 0.84, 0.47, -1.08], [0.12, 0.81, 0.45, -1.06], [0, 0.76, 0.42, -1.02]], { across: 44, down: 8 }).pop();
  for (const d of both) { eye(r, S, [d * 0.45, -0.2, 0.52], 0.15, iris, { stern: 0.7, lid: 0 }); S.push(line(r, [[d * 0.26, -0.24, 0.74], [d * 0.45, -0.2, 0.78], [d * 0.64, -0.17, 0.7]], 3, { deep: 0.6 }), line(r, [[d * 0.24, -0.02, 0.7], [d * 0.46, 0.04, 0.74], [d * 0.66, 0.02, 0.6]], 2, { deep: 0.4, ramp, step: 0.12 })); }
  for (const i of range(9)) { const t = i / 8 - 0.5, side = Math.sign(t) || 1, x = t * 1.5, w = 0.2 - abs(t) * 0.05, up = abs(t) > 0.3 ? 1 : 0.25, z = 0.5 - abs(t) * 0.8, pts = [[x * 0.5, -0.5, z - 0.1, w], [x * 1.1, -0.95, z + 0.1, w], [x * 1.9, -1.35 + 0.1 * (i % 2), z + 0.1, w * 0.85], [x * 2.35 + side * 0.1, -1.2 + up * 0.5, z, w * 0.65], [x * 2.1 + side * 0.1, -0.85 + up * 0.9, z, w * 0.4], [x * 1.8, -0.95 + up * 0.9, z + 0.05, 0.03]]; r.of(ramp, { kind: 'skin', gloss: 0.35, mark: (u, v) => (u * side > 0.25 ? { ramp: belly, add: abs(((v * 16) % 1) - 0.5) < 0.22 ? 0.1 : -0.2 } : spots(u, v * 3)) }).lock(pts, { flat: 0.9 }); }
  if (spikes) for (const i of range(9)) { const a = -1.3 + (i / 8) * 2.6; r.of('horn', { kind: 'cloth' }).lock([[0.1 + sin(a) * 0.72, 0.5 + cos(a) * 0.84, -0.2, 0.1], [0.1 + sin(a) * 1.05, 0.55 + cos(a) * 1.25, -0.25, 0.01]]); }
  return S;
};
export const gourd = ({ ramp = 'tiger', stem = 'forest', light = 'fire' } = {}) => (r, m) => {
  const wide = 1 + 0.2 * (m.smile > 0 ? 1 : 0), face = (x, y) => { const a = abs(x), eyes = a > 0.17 && a < 0.62 && y > 0.04 + (0.62 - a) * -0.02 && y < 0.02 + (a - 0.1) * 0.75, nose = a < 0.09 && y < -0.02 && y > -0.2 + a, t = ((x * 4.2 + 9.5) % 1) - 0.5, mouth = a < 0.7 * wide && y < -0.28 + a * a * 0.55 - (abs(t) < 0.2 && a < 0.6 ? 0.1 : 0) && y > -0.62 + a * a * 0.95 + (abs(t) > 0.3 && a < 0.55 ? 0.09 : 0); return eyes || nose || mouth; };
  const mark = (x, y) => (face(x, y) ? { ramp: light, set: face(x - 0.05, y + 0.045) ? 0.86 - y * 0.12 : 0.36 } : face(x + 0.035, y - 0.035) || face(x - 0.03, y) ? { add: -0.24 } : { add: noise(x * 6, y * 12, 3) > 0.74 ? -0.08 : 0 });
  r.of(ramp, { kind: 'skin', gloss: 0.3, mark }).sheet(80, 50, (s, t) => { const a = s * TAU, b = t * Math.PI, k = 1 - 0.1 * (1 - abs(sin(a * 5))) ** 2 * sin(b); return [sin(a) * sin(b) * 0.98 * k, cos(b) * 0.82 - 0.12 * bell(sin(b) * 3) * cos(b), cos(a) * sin(b) * 0.95 * k]; }, { round: true, uv: (s, t, p) => (p[2] > 0 ? [p[0], p[1]] : [9, 9]) });
  r.of(stem, { kind: 'cloth' }).lock([[0, 0.66, 0, 0.17], [0.05, 0.92, 0, 0.12], [0.24, 1.16, 0.05, 0.1]], { flat: 1 }); for (const a of [0.4, 2, 3.6, 5.2]) r.lock([[0, 0.76, 0, 0.12], [sin(a) * 0.4, 0.72, cos(a) * 0.4, 0.1], [sin(a) * 0.72, 0.5, cos(a) * 0.72, 0.02]], { flat: 0.4 });
  return [];
};
export const golem = ({ ramp = 'umber', kind = 'clay', light = 'fire' } = {}) => (r) => {
  const crack = (x, y, l) => { const c = abs(noise(x * 3.4, y * 3.4, 6) - 0.5); return { add: (c < 0.028 ? -0.26 : 0) + (noise(x * 9, y * 9, 2) - 0.5) * 0.14 + (l > 0.9 ? -0.1 : 0) }; }, eyes = (x, y) => abs(abs(x) - 0.27) < 0.15 && abs(y - 0.06 - abs(x) * 0.12) < 0.055, S = [];
  if (kind === 'iron') {
    const mark = (x, y) => { if (eyes(x, y) || (abs(x) < 0.42 && y < -0.42 && y > -0.86 && ((x * 7 + 9.5) % 1 + 1) % 1 > 0.42)) return { ramp: light, set: y < -0.4 ? 0.72 - abs(x) * 0.6 : 0.85 }; if (eyes(x, y - 0.06) || eyes(x, y + 0.05)) return { add: -0.25 }; const rivet = Math.hypot(((x * 4 + 9) % 1) - 0.5, (y - 0.42) * 4) < 0.24; return { add: rivet ? 0.2 : abs(y - 0.3) < 0.02 || abs(y + 0.3) < 0.02 ? -0.2 : noise(x * 7, y * 7, 3) > 0.72 ? -0.1 : 0, ...(noise(x * 5, y * 3, 9) > 0.74 && { ramp: 'leather' }) }; };
    r.of(ramp, { kind: 'metal', mark }).rings([[0.92, 0.1, 0.1, -0.3], [0.86, 0.6, 0.62, -0.8], [0.4, 0.78, 0.84, -0.95], [-0.3, 0.8, 0.9, -0.95], [-0.9, 0.66, 0.8, -0.8], [-1.2, 0.5, 0.5, -0.7]], { square: 5, across: 64, down: 40, uv: (s, t, p) => (p[2] > 0 ? [p[0], p[1]] : [9, 9]) }); r.of(ramp, { kind: 'metal' }).rings([[1.7, 0.2, -0.3, -0.7], [0.6, 0.22, -0.28, -0.72]], { across: 20, down: 8 }); return S;
  }
  const mark = (x, y, l) => (eyes(x, y) ? { ramp: light, set: abs(abs(x) - 0.27) < 0.07 ? 0.9 : 0.6 } : eyes(x, y - 0.07) || eyes(x, y + 0.05) ? { add: -0.3 } : crack(x, y, l));
  r.of(ramp, { kind: 'skin', mark }).clay(kind === 'clay' ? [[0, 0.1, -0.1, 0.66, 0.72, 0.62], [0, 0.28, 0.3, 0.52, 0.18, 0.34], [0, -0.5, 0.2, 0.48, 0.34, 0.46], [0, -0.1, 0.55, 0.14, 0.24, 0.2], [-0.42, -0.2, 0.25, 0.22, 0.2, 0.26], [0.42, -0.2, 0.25, 0.22, 0.2, 0.26]] : [[0, 0.2, -0.1, 0.62, 0.66, 0.6, 0.3], [-0.2, 0.36, 0.3, 0.4, 0.2, 0.34, 0.3], [0.26, 0.34, 0.3, 0.36, 0.17, 0.3, -0.4], [0.05, -0.5, 0.22, 0.5, 0.3, 0.44, 0.15], [0, -0.12, 0.5, 0.17, 0.26, 0.26], [0.4, -0.16, 0.2, 0.26, 0.3, 0.3], [-0.42, -0.2, 0.2, 0.24, 0.26, 0.3]], { soft: kind === 'clay' ? 0.06 : 0.015 });
  S.push(line(r, [[-0.32, -0.5, 0.7], [0, -0.53, 0.74], [0.32, -0.48, 0.66]], 2.4, { deep: 0.4 })); r.of(ramp, { kind: 'skin', mark: crack });
  r.clay([[-1.25, -1.35, -0.2, 0.75, 0.62, 0.6, 0.3], [1.25, -1.35, -0.2, 0.75, 0.62, 0.6, -0.3], [0, -1.75, -0.1, 1.1, 0.85, 0.7], [-1.6, -2, 0.1, 0.5, 0.6, 0.5], [1.6, -2, 0.1, 0.5, 0.6, 0.5]], { soft: kind === 'clay' ? 0.08 : 0.02 });
  if (kind === 'rock') for (const [x, y, a, k] of [[-0.3, 0.7, -0.3, 0.7], [0.25, 0.78, 0.2, 0.9], [-1.4, -0.95, -0.5, 1], [-0.95, -0.95, -0.1, 0.7], [1.45, -0.95, 0.5, 1.1], [1.0, -0.95, 0.15, 0.7]]) r.of(ramp, { kind: 'skin', mark: (u, v) => ({ add: u > 0.1 ? -0.16 : 0.06 }) }).lock([[x, y, -0.2, 0.26 * k], [x + a * 0.3, y + 0.35 * k, -0.2, 0.2 * k], [x + a * 0.6, y + 0.75 * k, -0.2, 0.02]]);
  if (kind === 'clay') r.of('gold', { kind: 'metal', mark: (u, v) => null }).ball(0, 0.56, 0.42, 0.14, 0.14, 0.1); return S;
};
export const skull = ({ ramp = 'bone', light = null, jaw = 0.05 } = {}) => (r, m) => {
  const S = [], gape = jaw + (m.gape ?? 0) * 0.22, hole = (x, y) => { const a = abs(x), socket = Math.hypot((a - 0.275) / 0.185, (y - 0.0 + a * 0.12) / 0.165), nose = a < 0.1 * smooth(-0.12, -0.36, y) && y > -0.4 && y < -0.12; return socket < 1 ? socket : nose ? 0.4 : 9; };
  const mark = (x, y) => { const h = hole(x, y); if (h < 9) { if (light) { const q = Math.hypot(abs(x) - 0.275, y + 0.01); if (q < 0.045) return { ramp: light, set: 0.95 }; if (q < 0.085 && abs(x) > 0.15) return { ramp: light, set: 0.55 }; } return { ramp, set: h > 0.86 ? 0.2 : 0.06 }; } const teeth = y < -0.5 && y > -0.64 && abs(x) < 0.27; return { add: (teeth && abs(((x * 15 + 0.5) % 1 + 1) % 1 - 0.5) > 0.36 ? -0.35 : teeth ? 0.06 : 0) + (abs(noise(x * 3, y * 4, 3) - 0.5) < 0.014 && y > 0.3 ? -0.24 : 0) + (noise(x * 8, y * 8, 5) - 0.5) * 0.12 }; };
  r.of(ramp, { kind: 'skin', mark }).clay([[0, 0.4, -0.16, 0.7, 0.7, 0.84], [0, -0.1, 0.32, 0.4, 0.4, 0.38], [0, 0.2, 0.5, 0.46, 0.11, 0.24], [-0.46, -0.14, 0.26, 0.2, 0.11, 0.3, -0.2], [0.46, -0.14, 0.26, 0.2, 0.11, 0.3, 0.2], [0, -0.48, 0.42, 0.29, 0.18, 0.3]], { soft: 0.05, dent: (x, y) => { const h = hole(x, y); return h < 1 ? -0.16 * (1 - h * h) : 0; } });
  r.push().move(0, -0.4, -0.1).rot('x', gape).move(0, 0.4, 0.1).of(ramp, { kind: 'skin', bias: -0.04, mark: (x, y) => ({ add: y > -0.8 && abs(x) < 0.25 ? (abs(((x * 15 + 0.5) % 1 + 1) % 1 - 0.5) > 0.36 ? -0.35 : 0.06) : (noise(x * 8, y * 8, 5) - 0.5) * 0.12 }) }).clay([[0, -0.76, 0.42, 0.26, 0.12, 0.25], [0, -0.95, 0.4, 0.28, 0.13, 0.27], [-0.4, -0.78, 0.1, 0.11, 0.2, 0.3, 0.3], [0.4, -0.78, 0.1, 0.11, 0.2, 0.3, -0.3], [-0.5, -0.5, -0.1, 0.08, 0.32, 0.16], [0.5, -0.5, -0.1, 0.08, 0.32, 0.16]], { soft: 0.05 }).pop();
  S.push(line(r, [[-0.28, -0.65, 0.66], [0, -0.67, 0.76], [0.28, -0.65, 0.66]], 1.6 + gape * 5, { taper: false, deep: 0.3 })); return S;
};
/** Nothing under the hood but two lights. */
export const hollow = ({ light = 'glow', dark = 'night' } = {}) => (r) => { r.of(dark, { kind: 'cloth', bias: -0.5 }).ball(0, -0.1, -0.15, 0.7, 0.95, 0.7); const S = []; for (const d of both) { r.of(light, { kind: 'glow', grain: 0 }).lock([[d * 0.14, -0.03, 0.56, 0.03], [d * 0.27, 0.03, 0.55, 0.075], [d * 0.42, 0.1, 0.48, 0.02]]); } return S; };

/** The god under the earth: a crowned skull, half in black hide, with a third eye that burns in its brow. */
export const god = () => (r, m) => {
  const S = [], gape = 0.3 + (m.gape ?? 0) * 0.16 + (m.stern > 0.5 ? 0.08 : 0);
  const hole = (x, y) => { const a = abs(x), up = y - 0.01 - (a - 0.3) * 0.62, socket = Math.hypot((a - 0.3) / 0.2, up / (up > 0 ? 0.13 : 0.19)), nose = a < 0.13 * smooth(-0.1, -0.36, y) && a > 0.012 && y > -0.42 && y < -0.1; return socket < 1 ? socket : nose ? 0.4 : 9; };
  const third = (x, y) => Math.hypot(x / (0.105 * Math.sqrt(Math.max(0.02, 1 - ((y - 0.56) / 0.27) ** 2)) + 0.004), 0);
  const mark = (x, y) => {
    const a = abs(x), h = hole(x, y), q = abs(y - 0.56) < 0.27 ? third(x, y) : 9;
    if (q < 1) return a < 0.022 && abs(y - 0.56) < 0.17 ? { ramp: 'night', set: 0.02 } : { ramp: q < 0.42 ? 'fire' : 'scarlet', set: q < 0.42 ? 0.45 : q < 0.75 ? 0.5 : 0.3 };
    if (q < 1.6 || (abs(y - 0.56) < 0.31 && a < 0.05)) return { ramp: 'blood', set: 0.1 };
    if (h < 9) { const e = Math.hypot(a - 0.3, y - 0.0); return e < 0.032 ? { ramp: 'fire', set: 0.3 } : e < 0.05 ? { ramp: 'fire', set: 0.1 } : { ramp: 'night', set: h > 0.88 ? 0.2 : 0.04 }; }
    // Cracks run out from the eye, and the bone round it is lit red
    const from = Math.hypot(x, y - 0.56), way = Math.atan2(x, y - 0.56), crack = abs(sin(way * 3.5 + noise(from * 9, way * 2, 3) * 1.6)) < 0.05 / (from + 0.2) && from < 0.62 && y > 0.22;
    if (crack) return { ramp: from < 0.42 ? 'scarlet' : 'bone', set: from < 0.42 ? 0.42 : 0.14 };
    const hide = a > 0.44 + 0.22 * noise(y * 6, x > 0 ? 3 : 8, 4) - 0.1 * smooth(-0.1, -0.5, y);
    if (hide && y < 0.62) return { ramp: 'onyx', add: (noise(x * 5, y * 16, 6) - 0.5) * 0.3 };
    return { add: -0.05 - 0.1 * smooth(0.5, 1, y) + (noise(x * 5, y * 6, 5) - 0.5) * 0.26 + (noise(x * 14, y * 14, 8) > 0.72 ? -0.1 : 0) };
  };
  r.of('bone', { kind: 'skin', mark }).clay([[0, 0.42, -0.16, 0.7, 0.74, 0.84], [0, -0.1, 0.3, 0.42, 0.42, 0.4], [-0.27, 0.27, 0.56, 0.32, 0.11, 0.25, 0.55], [0.27, 0.27, 0.56, 0.32, 0.11, 0.25, -0.55], [-0.5, -0.13, 0.28, 0.23, 0.12, 0.32, -0.3], [0.5, -0.13, 0.28, 0.23, 0.12, 0.32, 0.3], [0, -0.42, 0.44, 0.3, 0.17, 0.3]], { soft: 0.05, dent: (x, y) => { const h = hole(x, y); return (h < 1 ? -0.2 * (1 - h * h) : 0) - (abs(y - 0.56) < 0.27 && third(x, y) < 1.5 ? 0.04 : 0); } });
  r.of('onyx', { kind: 'hair', massy: 0.4, bias: -0.06 }); for (const i of range(34)) { const a = -1.7 + (i / 33) * 3.4; r.lock([[sin(a) * 0.56, -0.1, cos(a) * 0.3 - 0.35, 0.09], [sin(a) * 0.5, -0.9, cos(a) * 0.34 - 0.3, 0.1], [sin(a) * 0.72, -1.9, cos(a) * 0.4 - 0.3, 0.09]], { flat: 0.6 }); }
  // The throat glows behind the teeth
  r.of('fire', { kind: 'cloth', mark: (s, t) => ({ set: 0.06 + 0.5 * bell((s - 0.5) / 0.2) * smooth(0.1, 0.9, t) }) }).sheet(14, 8, (s, t) => [mix(-0.25, 0.25, s), mix(-0.5, -1.0 - gape * 0.4, t), 0.2 + 0.26 * sin(s * Math.PI)]);
  const tooth = (x, y, long, k, up) => { const z = 0.3 + 0.44 * Math.sqrt(Math.max(0, 1 - (x / 0.38) ** 2)); r.of('bone', { kind: 'cloth', gloss: 0.3, bias: 0.05, mark: (u, v) => (v < 0.22 ? { add: -0.16 } : null) }).lock([[x, y, z, k], [x * 1.03, y + up * long * 0.55, z + 0.05, k * 0.85], [x * 0.97, y + up * long, z + 0.02, 0.008]], { flat: 0.9 }); };
  for (const i of range(9)) { const x = (i - 4) * 0.078; tooth(x, -0.52, abs(i - 4) === 3 ? 0.36 : 0.15 + 0.07 * hash2(i, 2, 6), abs(i - 4) === 3 ? 0.055 : 0.04, -1); }
  r.push().move(0, -0.4, -0.1).rot('x', gape).move(0, 0.4, 0.1);
  r.of('bone', { kind: 'skin', bias: -0.05, mark: (x, y) => (abs(x) > 0.36 + 0.12 * noise(y * 8, 2, 3) ? { ramp: 'onyx', add: (noise(x * 5, y * 16, 6) - 0.5) * 0.3 } : { add: (noise(x * 6, y * 7, 5) - 0.5) * 0.24 - (abs(x) < 0.015 && y < -0.86 ? 0.2 : 0) }) }).clay([[0, -0.84, 0.42, 0.29, 0.12, 0.27], [0, -1.04, 0.44, 0.22, 0.17, 0.25], [-0.4, -0.84, 0.12, 0.12, 0.19, 0.34, 0.35], [0.4, -0.84, 0.12, 0.12, 0.19, 0.34, -0.35], [-0.54, -0.5, -0.08, 0.09, 0.36, 0.18], [0.54, -0.5, -0.08, 0.09, 0.36, 0.18]], { soft: 0.05 });
  for (const i of range(8)) { const x = (i - 3.5) * 0.08; tooth(x, -0.8, i === 1 || i === 6 ? 0.3 : 0.12 + 0.07 * hash2(i, 3, 6), i === 1 || i === 6 ? 0.052 : 0.038, 1); }
  for (const i of range(3)) r.of('bone', { kind: 'cloth' }).lock([[(i - 1) * 0.15, -1.12, 0.56, 0.06], [(i - 1) * 0.19, -1.4 - 0.1 * (i === 1), 0.58, 0.01]]);
  r.pop();
  const horn = (points, turns) => r.of('onyx', { kind: 'cloth', gloss: 0.5, bias: 0.05, mark: (u, v) => ({ add: (v < 0.86 && sin(v * turns) > 0.45 ? -0.17 : 0) + (noise(u * 4, v * 30, 7) - 0.5) * 0.12 }) }).lock(points, { flat: 1 });
  for (const d of both) {
    horn([[d * 0.5, 0.56, -0.05, 0.27], [d * 0.98, 0.6, 0, 0.27], [d * 1.42, 0.86, 0.05, 0.2], [d * 1.62, 1.36, 0.12, 0.12], [d * 1.5, 1.92, 0.2, 0.015]], 58);
    horn([[d * 0.6, 0.12, 0, 0.14], [d * 0.92, 0.0, 0.16, 0.16], [d * 1.04, -0.42, 0.34, 0.13], [d * 0.92, -0.86, 0.5, 0.08], [d * 0.7, -1.14, 0.62, 0.012]], 44);
  }
  return S;
};
/** What burns or freezes behind a head: tongues of fire, or spikes of ice. */
export const rays = (ramp, { n = 17, long = 0.9, thick = 0.13, kind = 'hair', bias = 0.1, y = 0.2, z = -0.5, spread = 2, wild = 0.4 } = {}) => (r) => {
  for (const i of range(n)) { const a = mix(-spread, spread, i / (n - 1)) + (hash2(i, 2, 7) - 0.5) * 0.2, L = long * (0.55 + 0.7 * hash2(i, 1, 7)), bend = kind === 'hair' ? wild * (hash2(i, 4, 7) - 0.3) : 0, at = (k, q) => [sin(a + q) * k * 0.95, y + cos(a + q) * k, z - 0.1 * k]; r.of(ramp, { kind, massy: 0, gloss: 0.5, bias: bias + 0.1 * hash2(i, 3, 7) }).lock([[...at(0.34, 0), thick], [...at(0.34 + L * 0.5, bend * 0.5), thick * 0.8], [...at(0.34 + L, bend), 0.01]], { flat: 0.7 }); }
};
/** Thorns of bone down a neck. */
export const thorns = () => (r) => { for (const i of range(8)) { const t = i / 7, y = mix(0.1, -2.2, t); r.of('bone', { kind: 'cloth' }).lock([[0, y, -1.0 - 0.3 * sin(t * 2.6), 0.14], [0, y + 0.16, -1.4 - 0.3 * sin(t * 2.6), 0.08], [0, y + 0.42, -1.75 - 0.3 * sin(t * 2.6), 0.01]], { flat: 1 }); } };
/** Icicles under a jaw. */
export const icicles = () => (r) => { for (const d of both) for (const i of range(6)) r.of('blueScale', { kind: 'cloth', gloss: 0.6, bias: 0.16 }).lock([[d * 0.22, -0.42 - 0.03 * i, 0.9 - i * 0.18, 0.06], [d * 0.24, -0.72 - 0.3 * hash2(i, d + 2, 5), 0.9 - i * 0.18, 0.01]], { flat: 0.9 }); };
