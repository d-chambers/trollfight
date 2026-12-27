// Trees, bushes and rocks, painted dab by dab instead of modelled: leaves, boughs, bark and broken faces of stone. They are
// drawn in the quiet ramps of the land and have no line round them, so that they belong to the ground they stand on.
// Sizes are in units of the picture; `scale` says how many logical pixels a unit has.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { LAND, LAND_NAMES } from './palette.js';

const { abs, ceil, cos, floor, hypot, max, min, round, sin, sqrt, PI } = Math;
const G = Object.fromEntries(LAND_NAMES.map((name, i) => [name, LAND[i]])), clip = (v, a, b) => (v < a ? a : v > b ? b : v);
const tone = (ramp, l) => G[ramp][clip(round(l), 0, 7)];
const noise = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v); return (hash2(i, j, s) * (1 - e) + hash2(i + 1, j, s) * e) * (1 - f) + (hash2(i, j + 1, s) * (1 - e) + hash2(i + 1, j + 1, s) * e) * f; };
/** A run of chances for one plant, always the same for its seed. */
const chances = (seed) => { let n = 0; return () => hash2(seed, ++n, 137); };

/** A few leaves together: lit above, dark where they end. */
function dab(b, x, y, size, ramp, l) {
  const X = round(x), Y = round(y), n = max(1, round(size));
  for (let j = 0; j < n; j++) for (let i = -(n >> 1) - (j & 1); i <= n >> 1; i++) if (abs(i) + abs(j - n / 2) <= n * 0.8) b.set(X + i, Y + j, tone(ramp, l - (j > n * 0.6 ? 1 : 0)));
}
/** A crown of leaves in lobes, open at its edge. `bare` is how much of it the wind has taken. */
function crown(b, cx, cy, rx, ry, seed, { ramp = 'moss', leaf = 3, lift = 0, bare = 0 } = {}) {
  const r = chances(seed), lobes = [];
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI + r() * 0.7, d = i % 3 ? 0.62 + r() * 0.16 : 0.28 * r(); lobes.push([cx + cos(a) * rx * d, cy + sin(a) * ry * d, min(rx, ry) * (0.3 + r() * 0.17)]); }
  lobes.sort((p, q) => p[1] - q[1]);
  for (const [lx, ly, R] of lobes) {
    if (r() < bare) continue;
    const whole = lift - ((lx - cx) / rx) * 0.8 - ((ly - cy) / ry) * 0.95, dabs = [];
    for (let j = -R; j < R; j++) for (let i = -R; i < R; i++) if (hypot(i, j) / R < 0.84 + (noise((lx + i) / 3, (ly + j) / 3, seed) - 0.5) * 0.6) b.set(round(lx + i), round(ly + j), tone(ramp, 1 + whole * 0.4));
    for (let k = (R * R * 3.4) / (leaf * leaf); k > 0; k--) { const a = r() * 2 * PI, d = sqrt(r()) * 1.1, u = cos(a) * d, v = sin(a) * d; dabs.push([lx + u * R, ly + v * R, 2.7 + whole - u * 0.9 - v * 1.5 + (r() - 0.5) * 1.7]); }
    dabs.sort((p, q) => p[2] - q[2]);
    for (const [x, y, l] of dabs) dab(b, x, y, leaf * (0.75 + r() * 0.5), ramp, clip(l, 0, 6));
  }
}
/** A limb of wood from a to b, thinner towards its end, with its bark. */
function limb(b, [ax, ay], [bx, by], wide, thin, seed, ramp = 'ash', lift = 0) {
  const n = max(1, ceil(hypot(bx - ax, by - ay) * 1.4)), dx = (bx - ax) / n, dy = (by - ay) / n, len = hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, left = nx < 0 || (nx === 0 && ny < 0) ? 1 : -1;
  for (let k = 0; k <= n; k++) {
    const w = (wide + ((thin - wide) * k) / n) / 2, x = ax + dx * k, y = ay + dy * k;
    for (let t = -w; t <= w; t += 0.5) { const u = (t / max(0.6, w)) * left, bark = noise((t + 40) * 0.8, k * 0.16 + seed, seed); b.set(round(x + nx * t), round(y + ny * t), tone(ramp, wide < 2.4 ? 2 + lift : 2.7 + lift + u * 1.4 + (bark - 0.5) * 3.2)); }
  }
}
/** A trunk that spreads into roots at the ground. */
function trunk(b, x, foot, top, wide, seed, ramp = 'ash', lift = 0) {
  const lean = (hash2(seed, 1, 7) - 0.5) * wide;
  for (const [d, k] of [[-1, 0.9], [1, 1.1], [0.35, 0.6]]) limb(b, [x + d * wide * 0.2, foot - wide * 0.9], [x + d * wide * k, foot + wide * 0.12], wide * 0.5, 1, seed + 3, ramp, lift - (d > 0 ? 0.8 : 0));
  limb(b, [x, foot], [x + lean, top], wide, wide * 0.6, seed, ramp, lift);
  return [x + lean, top];
}
/** A bough that forks again and again. */
export function fork(b, x, y, way, len, wide, seed, depth, ramp, snow) {
  const r = chances(seed), parts = 3;
  let [px, py, a] = [x, y, way];
  for (let i = 0; i < parts; i++) {
    a += (r() - 0.5) * 0.5; // it bends as it grows, and strives upwards
    const l = len / parts, qx = px + sin(a) * l, qy = py - cos(a) * l, w = wide * (1 - (i / parts) * 0.42);
    limb(b, [px, py], [qx, qy], w, wide * (1 - ((i + 1) / parts) * 0.42), seed + i, ramp);
    if (snow && abs(sin(a)) > 0.4) for (let t = 0; t < 1; t += 0.5 / l) b.set(round(px + (qx - px) * t), round(py + (qy - py) * t - w / 2), tone('drift', 6));
    [px, py] = [qx, qy];
    if (depth > 0 && (i || depth > 2)) fork(b, px, py, a + (i % 2 ? 1 : -1) * (0.45 + r() * 0.5), len * (0.5 + r() * 0.24), wide * 0.48, seed * 3 + i + 11, depth - 1, ramp, snow);
  }
  if (depth > 0) fork(b, px, py, a + (r() - 0.5) * 0.7, len * 0.6, wide * 0.5, seed * 3 + 17, depth - 1, ramp, snow);
}
function dead(b, x, foot, tall, wide, seed, { ramp = 'ash', snow = false } = {}) {
  const [tx, ty] = trunk(b, x, foot, foot - tall * 0.34, wide, seed, ramp);
  for (const [a, k, w] of [[-0.7, 0.42, 0.6], [0.75, 0.38, 0.55], [0.06, 0.5, 0.72]]) fork(b, tx, ty + wide * 0.3, a, tall * k, wide * w, seed + round(a * 10) + 20, 3, ramp, snow);
}
/** A fir: boughs in rows, hanging, each row over the one below. */
function fir(b, x, foot, tall, half, seed, { ramp = 'needle', leaf = 3, snow = 0, lift = 0 } = {}) {
  const r = chances(seed), rows = max(4, round(tall / (leaf * 3.6)));
  limb(b, [x, foot], [x, foot - tall * 0.5], max(1.5, tall * 0.055), 1, seed, 'ash', -0.6);
  for (let k = 0; k < rows; k++) {
    const t = k / rows, y = foot - tall * (0.08 + t * 0.9), w = half * (1 - t) ** 0.86 * (0.86 + r() * 0.3) + leaf * 0.5, deep = (tall / rows) * 1.6, dabs = [];
    for (let n = (w * deep * 2.6) / (leaf * leaf); n > 0; n--) {
      const u = (r() * 2 - 1) * (0.98 + r() * 0.12), v = r(), hang = abs(u) ** 1.6 * deep * 0.5;
      dabs.push([x + u * w, y - deep * (1 - v) * (1 - abs(u) * 0.75) + hang, v, 3 + lift - u * 1.3 - v * 1.7 + (r() - 0.5) * 1.2]);
    }
    dabs.sort((p, q) => q[2] - p[2]);
    for (const [px, py, v, l] of dabs) { const white = snow && v < snow + (r() - 0.5) * 0.3; dab(b, px, py, leaf * (white ? 1.1 : 0.9), white ? 'drift' : ramp, white ? 4.6 + l * 0.55 : clip(l, 0, 5)); }
  }
  dab(b, x, foot - tall * 1.01, max(1, leaf * 0.5), snow ? 'drift' : ramp, snow ? 6 : 3);
}
/** A rock with broken faces: `wide` and `tall` in image pixels, its foot in the ground. */
function rock(b, cx, foot, wide, tall, seed, { ramp = 'crag', snow = false, moss = 0.5 } = {}) {
  const r = chances(seed), peak = (r() - 0.6) * 0.34, left = 0.4 + r() * 0.3, tops = [[-0.54, 0], [-0.48, 0.2 + r() * 0.2], [-0.4, left], [-0.27, left + 0.05], [peak - 0.09, 0.9 + r() * 0.08], [peak, 1], [peak + 0.1, 0.94], [peak + 0.15, 0.66 + r() * 0.14], [0.36, 0.5 + r() * 0.2], [0.42, 0.2 + r() * 0.16], [0.56, 0]];
  const height = (u) => { for (let i = 1; i < tops.length; i++) if (u <= tops[i][0]) { const [[a, p], [c, q]] = [tops[i - 1], tops[i]]; return p + ((q - p) * (u - a)) / (c - a); } return 0; };
  // Faces: the nearest of some points, which lie closer together across than upwards.
  const faces = Array.from({ length: 6 + round(tall / 26) }, (_, i) => { const u = (r() - 0.5) * 1.04, v = r() * height(u); return [u * wide, v * tall, 3.9 - u * 3.6 + (v > height(u) * 0.72 ? 1.1 : 0) - (1 - v) * 0.6 + (r() - 0.5) * 2.6, i]; }), stretch = 0.62;
  for (let Y = 0; Y <= tall * 1.04 + 4; Y++) for (let X = round(-wide * 0.6); X <= wide * 0.6; X++) {
    const ragged = (noise((X + 90) / 4, Y / 4, seed) - 0.5) * 7 + (noise((X + 90) / 1.6, Y / 1.6, seed + 1) - 0.5) * 2.4, u = X / wide, top = height(u + ragged / wide / 2) * tall + ragged * 0.3;
    if (Y > top || Y < (noise(X / 3 + 50, 1, seed) - 0.45) * 5) continue;
    const x = X + ragged, y = Y + (noise(X / 6, Y / 6 + 30, seed) - 0.5) * 9;
    let [d1, d2, face] = [1e9, 1e9, null];
    for (const f of faces) { const d = hypot(x - f[0], (y - f[1]) * stretch); if (d < d1) { d2 = d1; d1 = d; face = f; } else if (d < d2) d2 = d; }
    const seam = d2 - d1, down = top - Y, grain = noise(X / 2 + 9, Y / 2, seed + 2), bed = noise(X / 22, (Y + X * 0.16) / 2.6, seed + 4);
    let l = face[2] + (grain - 0.5) * 1.5 + (bed > 0.66 ? -0.9 : 0) - (Y < 5 ? 1 : 0);
    if (seam < 1.4 && noise(X / 8, Y / 8, seed + 5) > 0.36) l = 0.8 + grain; else if (seam < 3 && x < face[0]) l += 0.9;
    if (down < 1.6 && u < peak + 0.2) l += 1.2;
    let c = tone(ramp, clip(l, 0, 7));
    const lie = noise(X / 9 + 4, Y / 5, seed + 6);
    if (snow && (down < 3 + lie * tall * 0.22 || (l > 4.4 && lie > 0.5))) c = tone('drift', clip(l * 0.5 + 3.6 - max(0, u) * 1.6, 3, 7));
    else if (moss && face[2] > 2.6 && lie > 1.02 - moss * 0.62 && grain > 0.32) c = tone('moss', clip(l, 1, 6));
    b.set(round(cx + X), round(foot - Y), c);
  }
}
/** Grass, or a drift of snow, over the foot of something, from x0 to x1. */
function skirt(b, x0, x1, y, seed, { ramp = 'moss', tall = 6, snow = false } = {}) {
  for (let x = x0, k = 0; x < x1; x += 2, k++) {
    const bend = sin(((x - x0) / (x1 - x0)) * PI), foot = y + bend * 3 + (hash2(k, 1, seed) - 0.5) * 2, h = tall * (0.3 + hash2(k, 2, seed)) * (0.5 + bend * 0.5);
    if (hash2(k, 4, seed) < 0.22) continue;
    if (snow) { for (let j = 0; j < h * 0.7; j++) for (let i = 0; i < 3; i++) b.set(round(x + i), round(foot - j), tone('drift', j > h * 0.4 ? 6 : 5)); continue; }
    for (let j = 0; j < h; j++) b.set(round(x + ((hash2(k, 3, seed) - 0.5) * 5 * j) / h), round(foot - j), tone(ramp, 2 + (j / h) * 2.4 + (k % 3 ? 0 : 0.8)));
  }
}

/** Each: the room beside and above the foot, the reach of its shadow, and how it is painted. `u` is image pixels to a unit. */
const oak = (seed, tall, rx, ry, ramp = 'moss') => (b, x, y, u, leaf) => {
  const [tx, ty] = trunk(b, x, y, y - tall * 0.52 * u, rx * 0.3 * u, seed);
  for (const a of [-0.7, 0.6, 0]) fork(b, tx, ty + rx * 0.2 * u, a, tall * 0.2 * u, rx * 0.17 * u, seed + 5, 1, 'ash');
  crown(b, x + rx * 0.05 * u, y - (tall - ry) * u, rx * u, ry * u, seed, { ramp, leaf });
};
const pine = (seed, x0, y0, tall, half, more = {}) => (b, x, y, u, leaf) => fir(b, x + x0 * u, y + y0 * u, tall * u, half * u, seed, { leaf, ...more });
const both = (...list) => (...all) => list.forEach((draw) => draw(...all));
const at = (x0, y0, draw) => (b, x, y, u, leaf) => draw(b, x + x0 * u, y + y0 * u, u, leaf);
const stones = (list, more = {}, skirts = {}) => (b, x, y, u) => { for (const [x0, y0, wide, tall, seed] of list) { rock(b, x + x0 * u, y + y0 * u, wide * u, tall * u, seed, more); skirt(b, x + (x0 - wide * 0.52) * u, x + (x0 + wide * 0.54) * u, y + y0 * u, seed, { snow: more.snow, ...skirts }); } };
const WHITE = { snow: 0.42 };
/** Firs under snow and bare trees between them, scattered over a tile and a bit. */
const grove = (seed, n, spread = 1) => (b, x, y, u, leaf) => {
  const r = chances(seed * 13 + 5), list = Array.from({ length: n }, (_, i) => [(r() - 0.5) * 21 * spread, (r() - 0.5) * 15 * spread, 0.62 + r() * 0.62, r(), i]).sort((p, q) => p[1] - q[1]);
  for (const [dx, dy, k, kind, i] of list) if (kind > 0.87) dead(b, x + dx * u, y + dy * u, 9 * k * u, max(1.5, 0.9 * k * u), seed + i, { ramp: 'ash' }); else fir(b, x + dx * u, y + dy * u, 11.5 * k * u, 3 * (0.8 + kind * 0.4) * u * sqrt(k), seed * 9 + i, { leaf: max(1.5, leaf * 0.6), snow: kind > 0.62 ? 0.16 : 0.46, lift: kind > 0.62 ? 0.2 : 0 });
};
const TREE = [0.3, 0.09];
const GROWN = {
  tree0: { size: [28, 30], cast: TREE, draw: oak(1, 25, 10, 8.6) },
  tree1: { size: [38, 32], cast: [0.36, 0.09], draw: both(at(-7, -2, oak(7, 26, 8.6, 8)), at(7, 2, oak(13, 21, 7.4, 6.6, 'needle'))) },
  tree2: { size: [32, 36], cast: [0.34, 0.09], draw: both(pine(3, -6, -2, 31, 6.4), pine(5, 6, 1, 24, 5.4)) },
  tree3: { size: [38, 34], cast: [0.36, 0.09], draw: both(at(6, -2, oak(21, 26, 8.6, 8)), pine(9, -8, 1, 25, 5.6)) },
  snowtree0: { size: [32, 36], cast: [0.34, 0.09], draw: both(pine(23, -6, -2, 30, 6.4, WHITE), pine(25, 6, 1, 23, 5.2, WHITE)) },
  snowtree1: { size: [26, 38], cast: TREE, draw: pine(22, 0, 0, 34, 7.6, WHITE) },
  deadtree: { size: [40, 32], cast: [0.26, 0.07], draw: (b, x, y, u) => dead(b, x, y, 27 * u, 3 * u, 4) },
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`snowgrove${i}`, { size: [36, 24], foot: 10, draw: grove(i + 1, 7 + (i % 3)) }])),
  // The last six are sparse: the edge of a wood, or trees by themselves.
  ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`snowgrove${i + 8}`, { size: [36, 24], foot: 10, draw: grove(i + 31, 2 + (i % 3), 0.95) }])),
  // ---- For the battle grounds, in the size of the fighters
  stump: { size: [44, 22], foot: 8, cast: [0.34, 0.12], draw(b, x, y, u) {
    trunk(b, x, y, y - 15 * u, 17 * u, 6);
    for (let j = -4.2 * u; j <= 4.2 * u; j++) for (let i = -8 * u; i <= 8 * u; i++) { const q = hypot(i / (8 * u), j / (4.2 * u)); if (q < 0.94 + (noise(i / 3 + 40, j / 3 + 40, 2) - 0.5) * 0.3) b.set(round(x + i), round(y - 15 * u + j), tone('dust', q > 0.84 ? 1.6 : 4.2 - (floor(q * 9) % 2) * 1.1 + (noise(i / 2 + 9, j / 2 + 9, 3) - 0.5) * 2)); }
    skirt(b, x - 12 * u, x + 13 * u, y + u, 5);
  } },
  gorse: { size: [84, 44], foot: 12, cast: [0.36, 0.13], draw: (b, x, y, u) => { for (const [dx, dy, rx, ry, seed] of [[-13, -2, 17, 12, 3], [14, -1, 14, 10, 8], [1, 5, 15, 9, 12]]) crown(b, x + dx * u, y + (dy - ry * 0.7) * u, rx * u, ry * u, seed, { ramp: 'needle', leaf: 2.6 * sqrt(u / 2), lift: 0.7 }); skirt(b, x - 30 * u, x + 30 * u, y + 5 * u, 4); } },
  boulders: { size: [100, 44], foot: 18, cast: [0.36, 0.15], draw: stones([[-14, -3, 42, 29, 3], [15, 3, 32, 17, 8], [-4, 11, 16, 8, 5], [33, -1, 12, 7, 12]]) },
  snowrocks: { size: [100, 44], foot: 18, cast: [0.36, 0.15], draw: stones([[-14, -3, 42, 30, 3], [15, 3, 32, 18, 8], [-4, 11, 16, 8, 5]], { ramp: 'scree', snow: true }) },
  crag: { size: [150, 118], foot: 36, cast: [0.38, 0.15], draw: stones([[14, -14, 58, 66, 9], [-16, -8, 62, 98, 4], [36, 2, 34, 34, 2], [-34, 8, 40, 36, 14], [6, 16, 36, 20, 6]], { ramp: 'crag', moss: 0.55 }) },
  icecrag: { size: [150, 118], foot: 36, cast: [0.38, 0.15], draw: stones([[14, -14, 58, 66, 9], [-16, -8, 62, 98, 4], [36, 2, 34, 34, 2], [-34, 8, 40, 36, 14], [6, 16, 36, 20, 6]], { ramp: 'scree', snow: true }) },
  rocks: { size: [24, 12], foot: 6, cast: [0.36, 0.16], draw: stones([[-4, -1, 11, 7, 3], [4, 1, 9, 5, 8], [0, 3, 5, 2.6, 5]], {}, { tall: 3 }) },
};
export const GROWN_IDS = Object.keys(GROWN);
/** A plant or a rock as { bmp, ax, ay, quiet, cast }, or null. `cast` is the reach of its shadow in logical pixels, for the caller to lay. */
export function renderGrown(id, scale = 1) {
  const it = GROWN[id];
  if (!it) return null;
  const { size: [w, h], foot = 5, cast, draw } = it, W = ceil(w * scale) + 8, up = ceil(h * scale) + 8, bmp = new Bitmap(W * D, (up + ceil(foot * scale) + 6) * D, D), u = scale * D;
  draw(bmp, (W / 2) * D, up * D, u, clip(sqrt(u) * 1.15, 1.4, 4.2));
  return { bmp, ax: W / 2, ay: up, quiet: true, cast: cast && [w * cast[0] * scale, w * cast[1] * scale] };
}
