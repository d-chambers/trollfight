// Small things painted straight into the land: trees, bushes, boulders, reeds. A stamp holds steps of a ramp instead of
// colours, so one drawing serves in every tone. Sizes are in the image pixels of the land; the anchor is the foot.
import { hash2 } from './raster.js';

const NONE = 255, SNOW = 16; // steps from 16 on are taken from the second ramp
const { max, min, round, sin, sqrt } = Math;
const blank = (w, h, ax = w >> 1, ay = h - 2) => ({ w, h, ax, ay, px: new Uint8Array(w * h).fill(NONE) });
const clump = (x, y, s, c) => hash2((x / c) | 0, (y / c) | 0, s) - 0.5;

/** A crown of lobes, lit from the upper left, open and dark below. */
function broadleaf(seed, wide, tall) {
  const s = blank(wide + 4, tall + 6), r = (k) => hash2(seed, k, 71), lobes = [], cx = s.w / 2, cy = tall * 0.44;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + r(i), d = 0.3 + r(i + 20) * 0.36;
    lobes.push([cx + Math.cos(a) * wide * d * 0.62, cy + sin(a) * tall * d * 0.52, wide * (0.15 + r(i + 40) * 0.1)]);
  }
  lobes.push([cx, cy, wide * 0.3]);
  lobes.sort((a, b) => a[1] - b[1]);
  for (const [lx, ly, R] of lobes) for (let y = max(0, (ly - R) | 0); y <= min(s.h - 1, ly + R); y++) for (let x = max(0, (lx - R) | 0); x <= min(s.w - 1, lx + R); x++) {
    const u = (x - lx) / R, v = (y - ly) / R, q = u * u + v * v;
    if (q > 0.86 + clump(x, y, seed, 2) * 0.5) continue;
    const whole = -(x - cx) / wide * 1.7 - (y - cy) / tall * 2.6, l = 2.9 + whole - u * 1.1 - v * 1.3 + clump(x, y, seed + 3, 2) * 1.7;
    s.px[y * s.w + x] = q > 0.66 && u + v > 0.3 ? 0 : max(0, min(6, round(l)));
  }
  for (let y = (tall * 0.8) | 0; y < s.h - 1; y++) for (let x = -1; x < 2; x++) { const i = y * s.w + (cx | 0) + x; if (s.px[i] === NONE) s.px[i] = x < 0 ? 2 : 0; }
  return s;
}
/** A fir: ragged tiers, the left side lit. With `snow` the lit boughs are white. */
function fir(seed, wide, tall, snow = false) {
  const s = blank(wide + 4, tall + 4), cx = s.w / 2, tiers = 5;
  for (let y = 1; y < tall; y++) {
    const t = y / tall, k = (t * tiers) % 1, half = wide * 0.5 * (t * 0.72 + 0.06 + k * 0.22) + clump(0, y, seed, 1) * 2.4;
    for (let x = (cx - half) | 0; x <= cx + half; x++) {
      const u = (x - cx) / max(1, half), l = 3.1 - u * 1.9 - k * 1.9 + clump(x, y, seed + 5, 2) * 1.5;
      if (x < 0 || x >= s.w) continue;
      s.px[y * s.w + x] = u > 0.72 || (k > 0.86 && u > -0.4) ? 0 : snow && l > 2.6 - (1 - t) * 0.6 ? SNOW + max(3, min(7, round(l + 2))) : max(0, min(5, round(l)));
    }
  }
  for (let y = tall; y < s.h - 1; y++) for (let x = 0; x < 2; x++) s.px[y * s.w + (cx | 0) + x] = 0;
  return s;
}
/** Boulders: a few flat faces each. */
function stones(seed, n, reach, size) {
  const s = blank(reach * 2 + size * 2 + 4, reach + size * 2 + 4);
  const list = Array.from({ length: n }, (_, i) => [s.w / 2 + (hash2(seed, i, 5) - 0.5) * reach * 2, size + 2 + hash2(seed, i, 6) * reach, size * (0.45 + hash2(seed, i, 7) * 0.55)]).sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, R] of list) for (let y = (cy - R) | 0; y <= cy + R * 0.7; y++) for (let x = (cx - R * 1.2) | 0; x <= cx + R * 1.2; x++) {
    const u = (x - cx) / R / 1.15, v = (y - cy) / R, d = Math.abs(u) * 0.75 + Math.abs(v) * 0.72;
    if (d > 0.86 + clump(x, y, seed, 2) * 0.2 || x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
    s.px[y * s.w + x] = d > 0.7 && u + v > 0 ? 0 : v < -0.2 && u < 0.35 ? 5 : u > 0.18 + v * 0.3 ? 2 : 3;
  }
  return s;
}
/** Thin strokes: [x0, y0, x1, y1, step] from the foot, y up. */
function strokes(w, h, list) {
  const s = blank(w, h);
  for (const [x0, y0, x1, y1, step] of list) {
    const n = max(1, Math.ceil(max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) { const x = round(s.ax + x0 + ((x1 - x0) * i) / n), y = round(s.ay - y0 - ((y1 - y0) * i) / n); if (x >= 0 && y >= 0 && x < w && y < h) s.px[y * w + x] = step; }
  }
  return s;
}
const bareTree = (seed) => {
  const r = (k) => hash2(seed, k, 33) - 0.5, tall = 24 + r(1) * 8, lean = r(2) * 6, list = [[0, 0, lean * 0.6, tall * 0.6, 1], [1, 0, 1 + lean * 0.6, tall * 0.6, 1], [-1, 0, lean * 0.6 - 1, tall * 0.5, 3], [lean * 0.6, tall * 0.6, lean, tall, 1]];
  for (let i = 0; i < 7; i++) { const t = 0.34 + i * 0.09, side = i % 2 ? 1 : -1, x = lean * t, l = 6 + r(i + 5) * 6; list.push([x, tall * t, x + side * l, tall * t + 5 + r(i + 9) * 5, i % 3 ? 1 : 2], [x + side * l * 0.6, tall * t + 3, x + side * l * 0.8, tall * t + 9, 1]); }
  return strokes(30, 36, list);
};
const reeds = (seed) => strokes(26, 20, Array.from({ length: 12 }, (_, i) => { const x = (hash2(seed, i, 3) - 0.5) * 18, y = (hash2(seed, i, 4)) * 5, h = 5 + hash2(seed, i, 5) * 7; return [x, y, x + (hash2(seed, i, 6) - 0.4) * 4, y + h, 2 + (i % 4)]; }));
const tuft = (seed) => strokes(14, 9, Array.from({ length: 5 }, (_, i) => { const x = (i - 2) * 2 + hash2(seed, i, 3) * 1.5; return [x, 0, x + (i - 2) * 0.7, 3 + hash2(seed, i, 5) * 3, i % 2 ? 2 : 5]; }));
const thorn = (seed) => strokes(20, 24, [[0, 0, 0, 18, 2], [1, 0, 1, 18, 1], [-1, 1, -1, 17, 4], [0, 7, -5, 8, 2], [-5, 8, -5, 13 + hash2(seed, 1), 3], [0, 9, 5, 10, 1], [5, 10, 5, 15, 2], [6, 10, 6, 14, 1]]);
const palm = (seed) => strokes(34, 34, [...[0, 1].map((i) => [i, 0, 3 + i, 22, i ? 1 : 3]), ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 3.4, l = 11 + hash2(seed, i, 2) * 3; return [[3, 22, 3 + sin(a) * l * 0.6, 22 + Math.cos(a) * 6, 3], [3 + sin(a) * l * 0.6, 22 + Math.cos(a) * 6, 3 + sin(a) * l, 18 + Math.cos(a) * 4, 1 + (i % 2) * 3]]; }).flat()]);

const many = (n, make) => Array.from({ length: n }, (_, i) => make(i + 1));
let made = null;
/** Every stamp by its kind: lists of drawings to choose from. Made once. */
export const stamps = () => (made ||= {
  leaf: many(8, (i) => broadleaf(i, 24 + (i % 4) * 3, 25 + (i % 3) * 3)),
  fir: many(6, (i) => fir(i, 16 + (i % 3) * 2, 32 + (i % 4) * 3)),
  whitefir: many(6, (i) => fir(i, 17 + (i % 3) * 2, 32 + (i % 4) * 3, true)),
  bush: many(5, (i) => broadleaf(i + 20, 12 + i, 10 + i)),
  stones: many(6, (i) => stones(i, 2 + (i % 4), 7 + (i % 3) * 3, 6 + (i % 3))),
  bare: many(5, bareTree), reeds: many(5, reeds), tuft: many(5, tuft), thorn: many(3, thorn), palm: many(3, palm),
});
/** Puts a stamp into the picture: `ramp` and `ramp2` are packed colours, `lift` moves every step. */
export function press({ w, h, px }, stamp, x, y, ramp, lift = 0, ramp2 = ramp) {
  const x0 = x - stamp.ax, y0 = y - stamp.ay, top = ramp.length - 1;
  for (let j = max(0, -y0); j < stamp.h && y0 + j < h; j++) for (let i = max(0, -x0), at = j * stamp.w + i, to = (y0 + j) * w + x0 + i; i < stamp.w && x0 + i < w; i++, at++, to++) {
    const v = stamp.px[at];
    if (v === NONE) continue;
    const l = (v & 15) + lift;
    px[to] = (v >= SNOW ? ramp2 : ramp)[l < 0 ? 0 : l > top ? top : l];
  }
}
/** A shadow on the ground, to the lower right of what throws it. */
export function shade({ w, h, px }, x, y, rx, ry) {
  for (let j = max(0, y - ry); j <= y + ry && j < h; j++) {
    const half = rx * sqrt(1 - ((j - y) / (ry + 0.5)) ** 2);
    for (let i = max(0, round(x - half)); i <= x + half && i < w; i++) { const c = px[j * w + i]; px[j * w + i] = (0xff000000 | ((((c >> 16) & 255) * 0.68) << 16) | ((((c >> 8) & 255) * 0.58) << 8) | ((c & 255) * 0.56)) >>> 0; }
  }
}
