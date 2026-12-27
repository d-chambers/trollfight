// Battle grounds: a shoulder of land seen at the angle of the figures. Behind it, at the upper right, lies painted country in
// layers of haze, or the wall of a hall; at the lower left it breaks off into the dark. The two sides face each other along the
// diagonal, so those two corners stay quiet for the readouts. What each ground looks like and what stands on it is told by
// `field` in terrains.js.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { LAND, LAND_NAMES, RAMPS, pack } from './palette.js';
import { FRONT, PITCH } from './solid.js';
import { INSIDE, TERRAINS, TERRAIN_IDS, terrainId } from './terrains.js';
import { renderStanding } from './standing.js';
import { renderPit } from './pit.js';
import { missingProp, renderProp } from './props.js';
import { press, stamps } from './strew.js';

const W = 640, H = 360, S = Math.sin(FRONT), C = Math.cos(FRONT), P = Math.sin(PITCH), MID = [320, 198];
export const FIELD_IDS = [...TERRAIN_IDS, ...Object.keys(INSIDE), 'pit'];
export const TIMES = ['day', 'dusk', 'night'];
/** A place on the ground: `u` along the way the enemy faces, `v` to their left. */
const spot = (u, v) => ({ x: MID[0] + S * u + C * v, y: MID[1] + (C * u - S * v) * P });
/**
 * Where a unit stands: `row` 0 front, 1 back; `col` 0 to 2 as the side itself sees them, left to right; a large unit takes
 * the middle of `col` and `col` + 1. A side with large units needs `room`: its rows and places lie further apart, or two beasts
 * would grow into one.
 */
export function fieldSpot(side, row, col, large = false, room = large) {
  const own = side === 'player', c = col + (large ? 0.5 : 0) - 1, u = room ? 86 + row * 112 : 78 + row * 84, p = spot(own ? u : -u, c * (room ? 88 : 74) * (own ? 1 : -1));
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

const N = 512, { abs, floor, max, min, round } = Math;
let banks = null; // two tiling blocks of noise, made once
function noises() {
  const make = (cell, seed, octaves) => {
    const o = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let a = 0, k = 0.5, t = 0, c = cell;
      for (let i = 0; i < octaves; i++) {
        const m = N / c, X = x / c, Y = y / c, p = floor(X), q = floor(Y), u = X - p, v = Y - q, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (g, j) => hash2(g % m, j % m, seed + i);
        a += ((h(p, q) * (1 - e) + h(p + 1, q) * e) * (1 - f) + (h(p, q + 1) * (1 - e) + h(p + 1, q + 1) * e) * f) * k;
        t += k; k *= 0.5; c = max(2, c / 2);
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
const smooth = (b, x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j; return (at(b, i, j) * (1 - u) + at(b, i + 1, j) * u) * (1 - v) + (at(b, i, j + 1) * (1 - u) + at(b, i + 1, j + 1) * u) * v; };
/** The ramps of the land by name, eight steps each. */
const G = Object.fromEntries(LAND_NAMES.map((name, i) => [name, LAND[i]]));
const rgb = (h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** The light of the time of day: factors for red, green and blue, and what is added. */
const GRADE = { day: [[1, 1, 1], [0, 0, 0]], dusk: [[1.06, 0.82, 0.62], [14, 2, 12]], night: [[0.42, 0.47, 0.66], [4, 6, 18]] };
/** The sky from above to the horizon. */
const SKY = { day: ['4a6070', '8c9a94', 'c6bf9e'], dusk: ['33284a', '8a4a4c', 'dc9858'], night: ['0a0d22', '182046', '34406e'] };
/** The country far off: its colour, and what makes the ridges. */
const FAR = { green: ['4c5a38', 0.5], wood: ['2c4030', 0.7], dry: ['7a6440', 0.35], peaks: ['5a5450', 1.5], snow: ['8c9cb0', 0.8], alps: ['7c8ca6', 1.7], fen: ['3e4a3c', 0.2], sea: ['24505a', 0.1], fire: ['4a2a26', 1.4], sky: ['5a7078', 0] };
/** Colours that give light of their own: they stay as they are at night. */
const GLOWING = new Set([...RAMPS.fire.slice(2).map((c) => pack(c)), ...G.lava.slice(3)]);
/** How far from the middle the ground ends, and how high its face is. */
const EDGE = 232, DROP = 60;

/** One battle ground, as wide as the screen. `time` is day, dusk or night. */
export function renderField(id, time = 'day') {
  if (id === 'pit') return renderPit(); // no day reaches it
  const def = INSIDE[id] ?? TERRAINS[terrainId(id)], { field } = def, { near = [], far = [], relief = 0.4, ramps, tone = 4 } = field, [big, fine] = noises(), bmp = new Bitmap(W * D, H * D, D), { px } = bmp, inside = !!field.wall;
  const colours = ramps.map((name) => G[name]), face = G[field.edge ?? (def.snowy ? 'scree' : 'crag')], [mul, add] = GRADE[inside && time === 'day' ? 'day' : time], [farHex, tall] = FAR[field.distance ?? 'green'], sky = SKY[time].map(rgb), sheet = def.wet && !field.edge; // water falls over the edge as a sheet
  const grade = (c) => ((255 << 24) | (cl(((c >> 16) & 255) * mul[2] + add[2], 0, 255) << 16) | (cl(((c >> 8) & 255) * mul[1] + add[1], 0, 255) << 8) | cl((c & 255) * mul[0] + add[0], 0, 255)) >>> 0;
  const put = (c, k = 1) => (0xff000000 | (cl(c[2] * k, 0, 255) << 16) | (cl(c[1] * k, 0, 255) << 8) | cl(c[0] * k, 0, 255)) >>> 0;
  const height = (x, z) => smooth(big, x * 0.5 + 40, z * 0.5) * 70 * relief + smooth(big, x * 1.4 + 9, z * 1.4) * 14 * (relief + 0.2) + smooth(fine, x * 0.6, z * 0.6) * 2.6;
  const slopes = new Float32Array(W * H).fill(NaN); // one for each logical pixel, worked out where it is wanted
  const slopeAt = (i, sx, z) => (Number.isNaN(slopes[i]) ? (slopes[i] = (height(sx + 1.6, z) - height(sx - 1.6, z)) * 0.6 + (height(sx, z + 2) - height(sx, z - 2)) * 0.42) : slopes[i]);
  const valley = new Uint8Array(px.length); // where the land beyond is seen
  const q = { t: 0, f1: 0, f2: 0, b1: 0, slope: 0, u: 0, v: 0, sx: 0, z: 0, big: (x, y) => smooth(big, x, y), fine: (x, y) => at(fine, x, y) }; // one object for all pixels: they are many
  const step = (list, t) => list[cl(round(t), 0, 7)];

  /** The colour of the ground at the point in `q`, which lies in the logical pixel `cell`. */
  const land = (dith, cell) => {
    const { sx, z, u, v, f1, f2, b1 } = q, patch = b1 * 0.7 + smooth(fine, sx * 0.22 + 70, z * 0.36) * 0.3;
    q.t = tone + (b1 - 0.5) * 3 + dith * 0.55 + (f2 - 0.5) * 0.7;
    // Darker towards the rim, so that the eye stays on the fighters.
    const rim = max(0, abs(v) / EDGE - 0.55) * 2.4 + max(0, abs(u) - 210) * 0.008;
    q.t -= rim;
    if (def.wet) {
      const long = smooth(fine, sx * 0.32, z * 1.15), swell = Math.sin(z * 0.16 + smooth(big, sx * 0.6, z * 0.5) * 12);
      q.t += swell * 0.55 + (long - 0.5) * 2.6;
      return field.touch?.(q, G) ?? step(long > 0.71 && swell > 0.2 ? G.lagoon : colours[0], q.t + (long > 0.71 ? 0.8 : 0));
    }
    if (field.slabs) {
      const s = field.slabs, k = floor(u / s), along = v + (k & 1 ? s * 0.6 : 0), m = floor(along / (s * 1.2)), pu = u - k * s, pv = along - m * s * 1.2, worn = hash2(k, m, 5);
      const own = field.touch?.(q, G);
      if (own !== undefined) return own;
      const joint = pu < 1.8 || pv < 1.8 ? -2.1 : pu < 3.6 || pv < 3.4 ? 0.6 : 0, crack = worn > 0.86 && abs(pu - s / 2 + (smooth(fine, v * 0.8, k * 40) - 0.5) * 26) < 0.9 ? -1.7 : 0;
      if (field.weeds && joint < 0 && patch > 0.52) return step(G.moss, 2.4 + f2 * 2 - rim);
      return step(colours[worn > 0.72 && colours[1] ? 1 : 0], q.t + (worn - 0.5) * 1.3 + (f1 - 0.5) * 1.1 + joint + crack);
    }
    q.slope = slopeAt(cell, sx, z);
    if (field.way) {
      const d = abs(v + (smooth(big, u * 0.5, 90) - 0.5) * 90) + (f1 - 0.5) * 15;
      if (d < 60) return step(d > 53 ? G.crag : G.dust, 4.1 - rim + (f1 - 0.5) * 2.2 + (b1 - 0.5) * 2.4 - (abs(d - 30 - (f2 - 0.5) * 5) < 5 ? 1.2 : 0) - (d > 53 ? 1.6 : 0) + q.slope * 0.5);
    }
    q.t += q.slope * 1.5 + (f1 - 0.5) * 1.3;
    const own = field.touch?.(q, G);
    if (own !== undefined) return own;
    return step(colours[1] && patch > 0.53 ? colours[1] : colours[2] && patch < 0.42 ? colours[2] : colours[0], q.t);
  };
  /** The face below the near edge, or 0 where the dark has taken it. */
  const cliff = (X, Y, down, dith) => {
    const deep = DROP + (smooth(big, X * 0.5, 90) - 0.5) * 90;
    if (down >= deep) return 0;
    const col = at(fine, X * 0.55 + at(fine, X * 0.2, Y * 0.2) * 14, Y * 0.13 + 60), ledge = at(fine, X * 0.16, Y * 0.9), fade = (down / deep) * 3.2;
    if (sheet) return down < 2.5 ? step(G.lagoon, 5.6 + dith) : step(G.sea, 4.6 - fade * 1.1 + (col - 0.5) * 5 + dith * 0.5);
    if (!field.slabs && down < 3 + at(fine, X * 0.5, Y * 0.1) * 6) return step(def.snowy ? G.drift : colours[0], 2.6 - down * 0.2 + dith * 0.5);
    return step(face, 4 - fade + (col - 0.5) * 5 + (ledge > 0.62 ? 0.9 : 0) + dith * 0.5);
  };
  /** The painted country beyond: sky, then ridge before ridge, each darker and clearer than the last. */
  const hue = rgb(farHex), ridges = [];
  for (let k = 0; k < 5; k++) {
    const line = new Float32Array(W * D), base = 46 + k * k * 9 + k * 15, amp = (16 + k * 9) * tall;
    for (let X = 0; X < W * D; X++) { const x = X / D; line[X] = base - amp * (1 - abs(smooth(big, x * (0.9 - k * 0.09) + k * 91, k * 57 + 11) - 0.5) * 4.6) - (smooth(fine, x * 0.5 + k * 40, k * 9) - 0.5) * (4 + tall * 5); }
    ridges.push(line);
  }
  const haze = [0.62, 0.46, 0.32, 0.18, 0.06].map((h) => blend(hue, blend(sky[2], sky[1], 0.35), h));
  const beyond = (X, Y, dith) => {
    const y = Y / D;
    if (field.distance === 'sky') { const c = smooth(big, X * 0.2, y * 0.9) * 0.65 + smooth(big, X * 0.5 + 90, y * 2) * 0.35, l = round((c - 0.38) * 14 + dith) / 3; return put(blend(blend(sky[0], sky[1], cl(y / 230, 0, 1)), sky[2], cl(l, 0, 1))); }
    let k = 4;
    while (k >= 0 && y < ridges[k][X]) k--;
    if (k < 0) {
      const c = smooth(big, X * 0.22 + 31, y * 1.5) + (smooth(big, X * 0.55, y * 3.2 + 60) - 0.5) * 0.4, t = cl(y / 74, 0, 1), base = t < 0.5 ? blend(sky[0], sky[1], t * 2) : blend(sky[1], sky[2], t * 2 - 1);
      return put(blend(base, c > 0.5 ? sky[2] : sky[0], cl(round((abs(c - 0.5) * 9 + dith * 0.8) * 2) / 8, 0, 0.55)));
    }
    if (field.distance === 'sea' && k > 0) { const r = smooth(fine, X * 0.12, y * 2.6); return put(blend(haze[k], sky[2], r > 0.64 ? 0.3 : 0), 0.96 + round((r - 0.5) * 4 + dith) * 0.05); }
    const down = y - ridges[k][X], lean = ridges[k][min(W * D - 1, X + 5)] - ridges[k][max(0, X - 5)];
    const lump = smooth(fine, X * (0.5 - k * 0.05) + k * 77, y * 1.1) - 0.5, tones = 1 + round(cl(-lean * 0.7, -1.4, 1.4) * max(0, 1 - down / 46) + lump * (1.4 + k * 0.7) + dith * 0.7) * (0.07 + k * 0.03) + (down < 1.2 ? 0.06 : 0);
    return put(blend(haze[k], sky[2], cl(down / 80, 0, 0.3) * (1 - k * 0.2)), tones);
  };
  /** The far wall of a hall: `along` it, and how high above its foot. */
  const pillar = 104, wall = (along, h, dith, sp) => {
    const { wall: kind } = field, m = ((along % pillar) + pillar) % pillar, n = floor(along / pillar), col = abs(m - pillar / 2), stone = G[kind.stone];
    if (h < 5) return step(stone, h > 3.6 ? 5 : 2.2 + dith);
    if (m < 15 || m > pillar - 15) { const r = m < 15 ? m + 15 : m - pillar + 15; return step(stone, 5.4 - abs(r - 9) * 0.19 - (h < 14 ? -0.7 : 0) - (floor(h / 24) !== floor((h + 1.4) / 24) ? 1.4 : 0) + dith * 0.6 + (sp - 0.5)); }
    if (kind.window && col < 15 && h > 46 && h < 104 + Math.sqrt(max(0, 225 - col * col))) {
      if (col > 12 || h < 49 || (col < 1.4) || abs((h - 49) % 22) < 1.2) return step(stone, 1.4);
      return time === 'night' ? step(G.below, 2 + hash2(floor(col / 5), floor(h / 7), n) * 2) : step(kind.window === 'amber' ? G.dune : G.lagoon, (time === 'dusk' ? 4.2 : 5) + hash2(floor(col / 5), floor(h / 7), n) * 2);
    }
    if (kind.cloth && (n & 1) && col < 21 && h > 30 + (21 - col) * 0.5 && h < 132) { const fold = Math.sin(along * 0.42) * 0.9; return col > 18 ? step(G.dune, 4.4 + fold) : pack(RAMPS[kind.cloth][cl(round(2.5 + fold + dith * 0.6 - (h < 60 ? 0.6 : 0)), 1, 4)]); }
    const r = floor(h / 12), off = along + (r & 1 ? 13 : 0), joint = h - r * 12 < 1.3 || ((off % 26) + 26) % 26 < 1.3;
    return step(stone, 3 - h * 0.009 + (joint ? -1.5 : 0) + (hash2(floor(off / 26), r, 8) - 0.5) * 1.1 + dith * 0.6 + (sp - 0.5) * 0.9 - (m < 24 ? 0.9 : 0));
  };

  for (let Y = 0, i = 0; Y < H * D; Y++) for (let X = 0; X < W * D; X++, i++) {
    const sx = X / D - MID[0], sy = Y / D - MID[1], z = sy / P, v = sx * C - z * S, u = sx * S + z * C, dith = B8[(Y & 3) * 4 + (X & 3)] / 15 - 0.5;
    const line = inside ? v - (EDGE - 28) : abs(v) - EDGE - (smooth(big, u * 0.55 + 300, 7) - 0.5) * 70 - (at(fine, u * 1.2, 40) - 0.5) * 11 + (v < 0 ? 0 : 16);
    if (line < 0) {
      q.sx = sx; q.z = z; q.u = u; q.v = v;
      q.f1 = smooth(fine, sx * 0.9 + 200, z * 0.8); q.f2 = at(fine, X * 0.9, Y * 1.7); q.b1 = smooth(big, sx * 0.6, z * 0.5);
      let c = land(dith, (Y >> 1) * W + (X >> 1));
      if (inside && line > -26 && ((X + Y) & 1 || line > -13)) c = (0xff000000 | (((c >> 1) & 0x7f7f7f) + ((c >> 2) & 0x3f3f3f))) >>> 0; // the shadow at the foot of the wall
      px[i] = GLOWING.has(c) ? c : grade(c);
      continue;
    }
    if (inside) { const along = (sx - C * (EDGE - 28)) / S, foot = (C * along - S * (EDGE - 28)) * P; const h = (foot - sy) / Math.cos(PITCH); px[i] = grade(wall(along, h, dith, at(fine, X * 0.7, Y * 0.7))); continue; }
    if (v < 0) {
      const down = line * S * P * 1.62, c = cliff(X, Y, down, dith);
      if (c) { px[i] = grade(c); continue; }
      const m = smooth(big, sx * 0.5 + 100, sy * 1.4), l = round((m - 0.42) * 7 + dith) * 0.09; // mist in the depth
      px[i] = put(blend(blend(hue, sky[0], 0.6), sky[1], cl(l, 0, 0.4)), 0.42);
      continue;
    }
    px[i] = beyond(X, Y, dith);
    valley[i] = 1;
  }

  const width = W * D, height2 = H * D;
  // Tufts and small growth, in clusters.
  const kit = stamps(), shaded = new Map();
  for (const [name, ramp, share] of field.strew ?? []) {
    if (!shaded.has(ramp)) shaded.set(ramp, Uint32Array.from(G[ramp], grade));
    for (let y = 6, n = 0; y < height2; y += 7) for (let x = (y % 2) * 6; x < width; x += 13, n++) {
      const X = x + round(hash2(n, 1, 77) * 12), Y = y + round(hash2(n, 2, 77) * 6), sx = X / D - MID[0], z = (Y / D - MID[1]) / P, v = sx * C - z * S;
      if (abs(v) > EDGE - 46 || (field.way && abs(v) < 100) || hash2(n, 3, 77) > share * cl((smooth(big, sx * 1.3 + 7, z * 1.2) - 0.4) * 9, 0, 1)) continue;
      const list = kit[name];
      press({ w: width, h: height2, px }, list[floor(hash2(n, 4, 77) * list.length)], X, Y, shaded.get(ramp), abs(v) > 150 ? -1 : 0);
    }
  }
  /** Goes over the pixels of a picture that fall on the screen: fn(colour, place). */
  const over = ({ bmp: b, ax, ay }, x, y, fn) => {
    const x0 = round((x - ax) * D), y0 = round((y - ay) * D);
    for (let j = max(0, -y0); j < b.h && y0 + j < height2; j++) for (let k = max(0, -x0); k < b.w && x0 + k < width; k++) { const c = b.px[j * b.w + k]; if (c >>> 24) fn(c, (y0 + j) * width + x0 + k); }
  };
  for (const [pic, x, y, size] of far) {
    const made = renderStanding(pic, { scale: size, side: 'neutral' });
    if (!made) { missingProp(pic); continue; }
    const air = haze[y < 90 ? 1 : 2];
    over(made, x, y, (c, i) => { if (valley[i] && c >>> 24 === 255) px[i] = put(blend(air, [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((n, k) => n * mul[k]), 0.34)); });
  }
  /** What stands near is painted in the quiet colours of the land. */
  const mute = (c) => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, l = r * 0.32 + g * 0.5 + b * 0.18; return (0xff000000 | (cl((l + (b - l) * 0.62) * 0.8, 0, 255) << 16) | (cl((l + (g - l) * 0.62) * 0.8, 0, 255) << 8) | cl((l + (r - l) * 0.66) * 0.86, 0, 255)) >>> 0; };
  for (const [pic, u, v, { turn, size } = {}] of near.toSorted((a, b) => C * (a[1] - b[1]) - S * (a[2] - b[2]))) {
    const made = renderProp(pic, { turn, size, dark: inside || time !== 'day' }) ?? renderStanding(pic, { scale: size });
    if (!made) { missingProp(pic); continue; }
    const { x, y } = spot(u, v);
    over(made, x, y, (c, i) => {
      const a = c >>> 24;
      if (a === 255) { px[i] = GLOWING.has(c) ? c : grade(made.quiet ? c : mute(c)); return; }
      if (valley[i]) return; // a shadow does not fall on air
      const d = px[i], k = 1 - a / 255;
      px[i] = ((255 << 24) | ((((d >> 16) & 255) * k) << 16) | ((((d >> 8) & 255) * k) << 8) | ((d & 255) * k)) >>> 0;
    });
  }
  // Firelight, and the last of the light in the corners.
  if (inside || time !== 'day') for (const [pic, u, v, { size = 1 } = {}] of near) if (pic === 'brazier' || pic === 'lamp' || pic === 'vent') {
    const { x, y } = spot(u, v), cx = x * D, cy = (y - 30 * size) * D, r = 104 * D;
    for (let Y = max(0, floor(cy - r)); Y < min(height2, cy + r); Y++) for (let X = max(0, floor(cx - r)); X < min(width, cx + r); X++) {
      const e = 1 - Math.hypot(X - cx, (Y - cy) * 1.2) / r;
      if (e <= 0) continue;
      const i = Y * width + X, c = px[i], k = round((e * e + (B8[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.06) * 14) / 14;
      px[i] = (0xff000000 | (min(255, ((c >> 16) & 255) * (1 + k * 0.1) + k * 2) << 16) | (min(255, ((c >> 8) & 255) * (1 + k * 0.7) + k * 14) << 8) | min(255, (c & 255) * (1 + k * 1.3) + k * 34)) >>> 0;
    }
  }
  return { bmp, ax: 0, ay: 0 };
}
