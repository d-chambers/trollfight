// Battle grounds: a high shelf of land, seen at the angle of the figures, with a misty valley far below it. The two sides
// face each other along the diagonal, so the lower left and upper right corners stay free for the readouts. What each ground
// looks like and what stands on it is told by terrains.js.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { RAMPS, pack } from './palette.js';
import { FRONT, PITCH } from './solid.js';
import { COLORS } from './land.js';
import { TERRAINS, TERRAIN_IDS, terrainId } from './terrains.js';
import { renderStanding } from './standing.js';
import { missingProp, renderProp } from './props.js';

const W = 640, H = 360, S = Math.sin(FRONT), C = Math.cos(FRONT), P = Math.sin(PITCH), MID = [320, 198];
export const FIELD_IDS = TERRAIN_IDS;
export const TIMES = ['day', 'dusk', 'night'];
/** A place on the ground: `u` along the way the enemy faces, `v` to their left. */
const spot = (u, v) => ({ x: MID[0] + S * u + C * v, y: MID[1] + (C * u - S * v) * P });
/**
 * Where a unit stands: `row` 0 front, 1 back; `col` 0 to 2 as the side itself sees them, left to right; a large unit takes
 * the middle of `col` and `col` + 1.
 */
export function fieldSpot(side, row, col, large = false) {
  const own = side === 'player', c = col + (large ? 0.5 : 0) - 1, u = 78 + row * 84, p = spot(own ? u : -u, c * 74 * (own ? 1 : -1));
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

const N = 512;
let banks = null; // two tiling blocks of noise, made once
function noises() {
  const make = (cell, seed, octaves) => {
    const o = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let a = 0, k = 0.5, t = 0, c = cell;
      for (let i = 0; i < octaves; i++) {
        const m = N / c, X = x / c, Y = y / c, p = Math.floor(X), q = Math.floor(Y), u = X - p, v = Y - q, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (g, j) => hash2(g % m, j % m, seed + i);
        a += ((h(p, q) * (1 - e) + h(p + 1, q) * e) * (1 - f) + (h(p, q + 1) * (1 - e) + h(p + 1, q + 1) * e) * f) * k;
        t += k; k *= 0.5; c = Math.max(2, c / 2);
      }
      o[y * N + x] = a / t;
    }
    return o;
  };
  return (banks ||= [make(128, 3, 6), make(16, 9, 3)]);
}
const B8 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const at = (b, x, y) => b[((y | 0) & 511) * N + ((x | 0) & 511)];
const smooth = (b, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(b, i, j) * (1 - u) + at(b, i + 1, j) * u) * (1 - v) + (at(b, i, j + 1) * (1 - u) + at(b, i + 1, j + 1) * u) * v; };

/** Light of the time of day: factors for red, green and blue, and what is added. */
const GRADE = { day: [[1, 1, 1], [0, 0, 0]], dusk: [[1, 0.84, 0.74], [16, 0, 20]], night: [[0.44, 0.52, 0.74], [4, 7, 20]] };
const FARLAND = { day: ['46688c', '6b8fa6', '9dbcc0', 'd8e4dc'], dusk: ['4c3a68', '8a5878', 'd08c78', 'f6cf9c'], night: ['0e1430', '1a2448', '2e3d6a', '5a6c98'] };
/** Colours that give light of their own: they stay as they are at night. */
const GLOWING = new Set(RAMPS.fire.slice(2).map((c) => pack(c)));
/** How far from the middle the shelf ends, and how high its face is. */
const EDGE = 246, DROP = 54;

/** One battle ground, as wide as the screen. `time` is day, dusk or night. */
export function renderField(id, time = 'day') {
  const def = TERRAINS[terrainId(id)], { field = {} } = def, { near = [], far = [] } = field, [big, fine] = noises(), bmp = new Bitmap(W * D, H * D, D), [, lo, hi] = def.ramp;
  const own = COLORS[def.ramp[0]], base = COLORS[field.base] ?? own, face = COLORS[field.edge ?? (def.wet ? def.ramp[0] : def.snowy ? 'slate' : 'rock')], foam = pack('d8ece0'), { earth, leaf, stone } = COLORS;
  const farC = FARLAND[time].map((c) => pack(c)), [mul, add] = GRADE[time], sheet = def.wet && field.edge !== 'rock'; // water falls over the edge as a sheet
  const grade = (c) => ((255 << 24) | (cl(((c >> 16) & 255) * mul[2] + add[2], 0, 255) << 16) | (cl(((c >> 8) & 255) * mul[1] + add[1], 0, 255) << 8) | cl((c & 255) * mul[0] + add[0], 0, 255)) >>> 0;
  const height = (x, z) => smooth(big, x * 0.42 + 40, z * 0.42) * 34 * (def.rough + 0.25) + smooth(fine, x * 0.5, z * 0.5) * 3.4;
  const slopes = new Float32Array(W * H).fill(NaN); // one for each logical pixel, worked out where it is wanted
  const slopeAt = (i, sx, z) => (Number.isNaN(slopes[i]) ? (slopes[i] = (height(sx + 1.4, z) - height(sx - 1.4, z)) * 0.55 + (height(sx, z + 2) - height(sx, z - 2)) * 0.5) : slopes[i]);
  const valley = new Uint8Array(bmp.px.length); // where the land beyond is seen
  const q = { t: 0, f1: 0, f2: 0, b1: 0, slope: 0, u: 0, v: 0, sx: 0, z: 0, big: (x, y) => smooth(big, x, y), fine: (x, y) => at(fine, x, y) }; // one object for all pixels: they are many

  /** The colour of the shelf at the point in `q`, which lies in the logical pixel `cell`. */
  const land = (dith, cell) => {
    const { sx, z, u, v, f1, f2, b1 } = q;
    q.t = (lo + hi) / 2 + (b1 - 0.5) * 2 + dith * 0.6;
    if (def.wet) {
      const rip = at(fine, sx * 0.45, z * 0.75) + (smooth(big, sx * 0.9, z) - 0.5) * 0.5, bright = field.bright ?? 4;
      q.t += (rip - 0.5) * 1.4;
      return field.touch?.(q, COLORS) ?? (rip > 0.76 && !field.calm ? own[bright === 3 ? 3 : 5] : own[cl(Math.round(q.t), 1, bright)]);
    }
    if (field.slabs) {
      const s = field.slabs, k = Math.floor(u / s), along = v + (k & 1 ? s * 0.6 : 0), m = Math.floor(along / (s * 1.2)), pu = u - k * s, pv = along - m * s * 1.2;
      if ((pu < 3 || pv < 3) && b1 > 0.55) return leaf[2 + (f2 > 0.5)];
      const joint = pu < 2.2 || pv < 2.2 ? -1.8 : pu < 4.4 || pv < 4 ? 0.6 : 0;
      return stone[cl(Math.round(3.1 + (hash2(k, m, 5) - 0.5) * 1.5 + (f1 - 0.5) + (b1 - 0.5) * 1.6 + joint), 1, 5)];
    }
    if (field.way) {
      const d = Math.abs(v + (smooth(big, u * 0.5, 90) - 0.5) * 90);
      if (d < 62 + (f1 - 0.5) * 16) return earth[cl(Math.round(3.6 + (f1 - 0.5) * 2 + (b1 - 0.5) * 1.6 - (Math.abs(d - 30) < 6 ? 0.8 : 0) - (d > 54 ? 1 : 0)), 1, 5)];
    }
    q.slope = slopeAt(cell, sx, z);
    q.t += q.slope + (f1 - 0.5) * 1.5;
    return field.touch?.(q, COLORS) ?? base[cl(Math.round(q.t), 1, 5)];
  };
  /** The face of the shelf below the near edge, or 0 where the mist has taken it. */
  const cliff = (X, Y, down, dith) => {
    const deep = DROP + (at(fine, X * 0.35, 90) - 0.5) * 44;
    if (down >= deep || (down - deep + 26) / 26 + dith > 0.4) return 0;
    const col = at(fine, X * 0.7, Y * 0.16 + 60);
    if (sheet) return down < 3 && !field.calm ? foam : face[cl(Math.round(3.6 - down * 0.03 + (col - 0.5) * 4), 1, 5)];
    if (def.wet && down < 3) return foam;
    if (down < 5 + at(fine, X * 0.5, Y * 0.1) * 5 && !field.slabs) return earth[2];
    return face[cl(Math.round(3.4 + (col - 0.5) * 4.4 + (at(fine, X * 0.22, Y * 1.1) > 0.6 ? 0.6 : 0) - down * 0.034), 0, 5)];
  };

  let cloud = 0, last = -1;
  for (let Y = 0; Y < H * D; Y++) for (let X = 0; X < W * D; X++) {
    const sx = X / D - MID[0], sy = Y / D - MID[1], z = sy / P, v = sx * C - z * S, u = sx * S + z * C, dith = B8[(Y & 3) * 4 + (X & 3)] / 15 - 0.5, i = Y * W * D + X;
    const over = Math.abs(v) - EDGE - (smooth(big, u * 0.55 + 300, 7) - 0.5) * 66 - (at(fine, u * 1.2, 40) - 0.5) * 10;
    let c;
    if (over < 0) {
      q.sx = sx; q.z = z; q.u = u; q.v = v;
      q.f1 = at(fine, sx * 1.3 + 200, z * 0.62); q.f2 = at(fine, X * 0.9, Y * 1.7); q.b1 = smooth(big, sx * 0.6, z * 0.5);
      c = over > -7 - q.f1 * 5 && !def.wet ? base[v > 0 ? 4 : 5] : land(dith, (Y >> 1) * W + (X >> 1));
    } else {
      c = v < 0 ? cliff(X, Y, over * S * P * 1.62, dith) : 0;
      if (!c) {
        if (!(X & 1) || last !== i - 1) cloud = smooth(big, sx * 0.5 + 100, sy * 1.5) * 0.65 + smooth(big, sx * 1.2, sy * 3 + 200) * 0.35; // broad shapes: once for two pixels
        last = i;
        const low = (sy + 180) / 360, t = (v < 0 ? 0.6 + (low - 0.5) * 0.9 : 1.1 + low * 1.6) + (cloud - 0.45) * 6 + dith * 0.8;
        bmp.px[i] = farC[cl(Math.round(t), 0, 3)];
        if (v > 0) valley[i] = 1;
        continue;
      }
    }
    bmp.px[i] = grade(c);
  }

  const width = W * D, height2 = H * D;
  /** Goes over the pixels of a picture that fall on the screen: fn(colour, place, how far down the picture). */
  const over = ({ bmp: b, ax, ay }, x, y, fn) => {
    const x0 = Math.round((x - ax) * D), y0 = Math.round((y - ay) * D);
    for (let j = Math.max(0, -y0); j < b.h && y0 + j < height2; j++) for (let k = Math.max(0, -x0); k < b.w && x0 + k < width; k++) { const c = b.px[j * b.w + k]; if (c >>> 24) fn(c, (y0 + j) * width + x0 + k, (y0 + j) / D - y, x0 + k, y0 + j); }
  };
  for (const [pic, x, y, size] of far) {
    const made = renderStanding(pic, { scale: size });
    if (!made) { missingProp(pic); continue; }
    const tall = made.ay * 0.8;
    over(made, x, y, (c, i, down, X, Y) => {
      const dith = B8[(Y & 3) * 4 + (X & 3)] / 15 - 0.5, mist = (down + tall * 0.42) / (tall * 0.4); // from none, half way up, to all at the foot
      if (!valley[i] || c >>> 24 !== 255 || mist + dith * 0.9 > 0.6) return;
      if (GLOWING.has(c)) { bmp.px[i] = c; return; }
      const light = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.5 + ((c >> 16) & 255) * 0.2) / 255;
      bmp.px[i] = farC[cl(Math.round(light * 2.5 - 0.2 + Math.max(0, mist) * 0.8 + dith * 0.5), 0, 3)];
    });
  }
  for (const [pic, u, v, { turn, size } = {}] of near.toSorted((a, b) => C * (a[1] - b[1]) - S * (a[2] - b[2]))) {
    const made = renderProp(pic, { turn, size, dark: time !== 'day' }) ?? renderStanding(pic, { scale: size });
    if (!made) { missingProp(pic); continue; }
    const { x, y } = spot(u, v);
    over(made, x, y, (c, i) => {
      const a = c >>> 24;
      if (a === 255) { bmp.px[i] = GLOWING.has(c) ? c : grade(c); return; }
      if (valley[i]) return; // a shadow does not fall on air
      const d = bmp.px[i], k = 1 - a / 255;
      bmp.px[i] = ((255 << 24) | ((((d >> 16) & 255) * k) << 16) | ((((d >> 8) & 255) * k) << 8) | ((d & 255) * k)) >>> 0;
    });
  }
  return { bmp, ax: 0, ay: 0 };
}
