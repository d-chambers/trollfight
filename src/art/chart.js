// The realm between stages: an old chart of the whole continent, the places where stages lie, and the coins that mark them.
// The country is our own: a crooked land round a southern gulf, with the war going from its western cape to the snows.
import { DETAIL as D } from '../core/draw.js';
import { hash2 } from './raster.js';
import { LAND, LAND_NAMES, RAMPS, pack } from './palette.js';
import { Solid } from './solid.js';
import { ground, model, badge, raven } from './scene.js';
import { renderStanding } from './standing.js';
import { both, flag, hoop, put, sword } from './shapes.js';
import { stamps } from './strew.js';
import { warnOnce } from './warn.js';

const { sin, cos, hypot, min, max, abs, floor, round, PI } = Math;
/** Where each stage lies, in logical pixels, at least 34 apart so that no coin covers another. */
export const CHART_SPOTS = {
  stage01: { x: 110, y: 198 }, stage02: { x: 130, y: 240 }, stage03: { x: 168, y: 220 }, stage04: { x: 166, y: 176 }, stage05: { x: 202, y: 254 },
  stage06: { x: 238, y: 288 }, stage07: { x: 216, y: 206 }, stage08: { x: 270, y: 236 }, stage09: { x: 320, y: 264 }, stage10: { x: 254, y: 168 },
  stage11: { x: 236, y: 126 }, stage12: { x: 374, y: 284 }, stage13: { x: 358, y: 230 }, stage14: { x: 410, y: 248 }, stage15: { x: 286, y: 96 },
  stage16: { x: 194, y: 90 }, stage17: { x: 338, y: 156 }, stage18: { x: 394, y: 184 }, stage19: { x: 462, y: 224 }, stage20: { x: 436, y: 146 },
  stage21: { x: 500, y: 184 }, stage22: { x: 530, y: 130 }, stage23: { x: 474, y: 104 }, stage24: { x: 410, y: 84 }, stage25: { x: 356, y: 106 },
  skyholm: { x: 322, y: 306 }, cloudmoor: { x: 304, y: 194 }, stormrest: { x: 452, y: 270 }, underhall: { x: 146, y: 116 }, wyrmrock: { x: 528, y: 288 }, trial: { x: 160, y: 288 },
};
/** Which stage leads to which: the dotted ways. */
const WAYS = [[1, 2], [2, 3], [3, 4], [3, 5], [4, 7], [5, 6], [5, 7], [6, 7], [7, 8], [8, 9], [8, 10], [9, 12], [9, 13], [10, 11], [11, 15], [11, 16], [12, 14], [13, 14], [14, 17], [15, 16], [15, 17], [17, 18], [18, 19], [18, 20], [19, 21], [20, 22], [21, 23], [22, 23], [23, 24], [24, 25]];
const ALOFT = ['skyholm', 'cloudmoor', 'stormrest'], ISLANDS = { stage08: 17, stage09: 13, stage22: 16, wyrmrock: 17 };
const spotOf = (n) => CHART_SPOTS[`stage${String(n).padStart(2, '0')}`];
const SPARE = [[100, 290], [530, 236], [556, 84], [96, 150]], given = new Map();
/** The place of a stage as [x, y]. One without its own gets a spare place, with a warning, and keeps it. */
export function chartPlace(id) {
  const spot = CHART_SPOTS[id];
  if (spot) return [spot.x, spot.y];
  if (!given.has(id)) { warnOnce('chart place', id, 'a spare one'); given.set(id, SPARE[given.size % SPARE.length]); }
  return given.get(id);
}

const SHEET = { x0: 66, y0: 16, x1: 574, y1: 344 };
/** Rounds of land, [x, y, radius]; the coast is what they make together, worn by noise. */
const LANDS = [
  ...Object.entries(CHART_SPOTS).filter(([id]) => !ALOFT.includes(id)).map(([id, { x, y }]) => [x, y, ISLANDS[id] ?? 27]),
  [190, 200, 46], [150, 150, 30], [214, 150, 40], [250, 128, 40], [240, 86, 34], [320, 118, 44], [376, 140, 50], [430, 116, 52], [420, 200, 52], [470, 176, 46], [392, 250, 40], [440, 240, 34], [330, 78, 40], [384, 66, 40], [450, 72, 40], [510, 84, 30],
  [300, 236, 7], [346, 292, 6], [296, 268, 6], [560, 156, 6], [554, 262, 7], [92, 232, 7], [84, 176, 6],
];
/** Water cut into it: the straits, a lake, and the fjords of the north. */
const SEAS = [[286, 212, 15], [294, 252, 15], [250, 246, 10], [246, 262, 9], [508, 144, 13], [548, 110, 14], [456, 150, 10], [448, 160, 8], [214, 106, 8], [268, 70, 10], [492, 262, 26], [512, 214, 9]];
/** Chains of mountains: points of the ridge, its breadth, and whether snow lies on it. */
const RANGES = [
  [[[176, 140], [204, 150], [226, 166], [236, 188]], 9, 0], [[[262, 146], [286, 138], [306, 130]], 8, 0], [[[356, 184], [370, 164], [392, 156], [414, 164]], 9, 0], [[[424, 178], [430, 198], [432, 218]], 8, 0], [[[478, 150], [492, 160]], 7, 0],
  [[[212, 78], [236, 72], [258, 86]], 9, 1], [[[308, 82], [330, 72], [352, 78], [376, 64], [388, 60]], 12, 1], [[[436, 70], [450, 78], [452, 96]], 11, 1], [[[488, 78], [504, 88]], 8, 1], [[[140, 168], [138, 186]], 6, 0],
];
/** Forests: [x, y, reach across, reach down]. */
const WOODS = [[188, 178, 16, 14], [150, 204, 10, 14], [186, 236, 14, 8], [222, 272, 10, 8], [192, 118, 14, 10], [274, 116, 12, 8], [340, 184, 14, 10], [388, 214, 14, 12], [392, 268, 14, 8], [410, 116, 14, 8], [484, 130, 8, 6], [140, 264, 10, 7], [322, 138, 10, 7], [440, 188, 6, 12], [376, 100, 10, 8], [116, 220, 7, 8]];
const RIVERS = [[[234, 176], [236, 196], [244, 214], [252, 232]], [[372, 172], [366, 196], [376, 220], [390, 238], [388, 262], [398, 296]], [[178, 148], [160, 160], [128, 166], [100, 172]], [[330, 86], [324, 100], [306, 112], [310, 150], [300, 176]]];
const DUNES = [470, 236, 24, 14], ICE = 122; // north of ICE the vellum is washed with white

const noise = (x, y, seed) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => hash2(a, b, seed); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };
const rough = (x, y, cell, seed) => noise(x / cell, y / cell, seed) * 0.55 + noise((x * 2.3) / cell, (y * 2.3) / cell, seed + 1) * 0.28 + noise((x * 5) / cell, (y * 5) / cell, seed + 2) * 0.17;
/** How far from the coast a point is: below 0 on land. */
function offshore(x, y) {
  let land = 99, sea = 99;
  for (const [a, b, r] of LANDS) land = min(land, hypot(x - a, y - b) - r);
  for (const [a, b, r] of SEAS) sea = min(sea, hypot(x - a, y - b) - r);
  const worn = (rough(x, y, 17, 5) - 0.5) * 21;
  return max(land + worn, -sea + worn * 0.6);
}
const INKS = RAMPS.umber.map((c) => pack(c)), EARTH = Object.fromEntries(LAND_NAMES.map((name, i) => [name, LAND[i]]));
const lay = (b, { bmp, ax, ay }, x, y) => { const X = round((x - ax) * D), Y = round((y - ay) * D); for (let j = 0; j < bmp.h; j++) for (let i = 0; i < bmp.w; i++) { const c = bmp.px[j * bmp.w + i]; if (c >>> 24 === 255) b.set(X + i, Y + j, c); } };
/** Lays a wash of colour over the paper, `k` strong. */
function wash(b, X, Y, [red, green, blue], k) {
  if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) return;
  const i = Y * b.w + X, c = b.px[i], m = (s, v) => ((c >> s) & 255) * (1 - k) + v * k;
  b.px[i] = (0xff000000 | (m(16, blue) << 16) | (m(8, green) << 8) | m(0, red)) >>> 0;
}
/** A stroke of the pen in image pixels, that swells and thins. */
function pen(b, points, wide = 1.5, colour = INKS[1], seed = 1) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i], n = max(1, Math.ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n, w = wide * (0.7 + noise(x / 9, y / 9, seed) * 0.7); for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) b.set(round(x + u - w / 2), round(y + v - w / 2), colour); }
  }
}

/** Table, vellum, sea and land. */
function sheet() {
  const step = 2, W = 640 / step + 2, shore = new Float32Array(W * (360 / step + 2)); // the coast is worked out on a coarse grid
  for (let j = 0; j < 360 / step + 2; j++) for (let i = 0; i < W; i++) shore[j * W + i] = offshore(i * step, j * step);
  const coast = (x, y) => { const X = x / step, Y = y / step, i = floor(X), j = floor(Y), u = X - i, v = Y - j, q = j * W + i; return (shore[q] * (1 - u) + shore[q + 1] * u) * (1 - v) + (shore[q + W] * (1 - u) + shore[q + W + 1] * u) * v; };
  const { x0, y0, x1, y1 } = SHEET;
  const b = ground(640, 360, (x, y, X, Y) => {
    const tear = (noise(X / 7, Y / 7, 3) - 0.5) * 6 + (noise(X / 40, Y / 40, 4) - 0.5) * 9, edge = min(y - y0, y1 - y, x - x0, x1 - x) + tear;
    if (edge < 0) { // dark boards, in the shadow of the sheet
      const plank = floor((y + 6) / 31), seam = (y + 6) % 31, grain = noise(x / 46 + plank * 7, y / 1.7, 9) * 0.7 + noise(x / 13, y / 2.6 + plank * 3, 10) * 0.4, shade = edge > -9 && (y > y1 - 5 || x > x1 - 5) ? 0.9 : 0;
      return ['wood', (seam < 1 ? 0 : seam < 1.6 ? 1.2 : 0.2 + grain * 1.2 + hash2(plank, 1, 8) * 0.3) - shade, 0.6];
    }
    if (edge < 1) return ['umber', 2];
    const stain = (rough(x, y, 70, 12) - 0.5) * 2.4, worn = max(0, 1 - edge / 26), fold = abs(x - 235) < 0.6 || abs(x - 404) < 0.6 || abs(y - 180) < 0.5 ? 0.6 : 0, d = coast(x, y), fibre = (noise(x * 1.4, y * 0.5, 15) - 0.5) * 0.5;
    if (d > 0) {
      if (d < 1) return ['umber', 0.8, 0];
      // The old way of drawing the sea: lines along the coast, wider and wider apart.
      for (const [far, wide, gaps] of [[3.2, 0.42, 0], [6, 0.4, 0.2], [9.6, 0.36, 0.4], [14, 0.34, 0.56]]) if (abs(d - far) < wide && noise(x / 6, y / 6, 14 + far) > gaps) return ['teal', 1.4, 0.3];
      const swell = d > 19 && abs(((y + sin(x / 5) * 1.3 + hash2(floor(x / 23), 1, 6) * 9) % 15) - 7) < 0.4 && noise(x / 11, floor(y / 15), 17) > 0.6;
      return swell ? ['teal', 1.7, 0.3] : ['teal', 3 - min(1, d * 0.03) + stain * 0.4 - worn * 1.1 - fold + fibre, 1];
    }
    return ['ochre', 3.95 + stain * 0.5 - worn * 1.5 - max(0, 1 + d / 5) * 1.1 - fold + fibre, 1];
  });
  for (let Y = 0; Y < b.h; Y++) for (let X = 0; X < b.w; X++) {
    const x = X / D, y = Y / D;
    if (x < x0 + 5 || y < y0 + 5 || x > x1 - 5 || y > y1 - 5) continue;
    const d = coast(x, y);
    if (d > 0) { if (d > 1) wash(b, X, Y, [44, 74, 80], 0.42); continue; }
    // Watercolour: green lowland, pale north, a yellow waste, and all of it uneven.
    const n = rough(x, y, 34, 40), cold = max(0, min(1, (ICE - y + (n - 0.5) * 50) / 26)), dry = max(0, 1 - hypot((x - DUNES[0]) / 38, (y - DUNES[1]) / 26));
    wash(b, X, Y, [160, 138, 98], 0.5);
    if (dry > 0.1) wash(b, X, Y, [186, 138, 70], min(0.5, dry)); else wash(b, X, Y, [92, 100, 62], (0.16 + max(0, n - 0.4) * 1.1) * (1 - cold));
    if (cold > 0) wash(b, X, Y, [186, 192, 190], cold * 0.6);
  }
  return { b, coast };
}
/** One mountain in ink and wash: a crooked peak, bare on the left, hatched on the right. */
function peak(b, x, y, wide, tall, snow, seed) {
  const X = x * D, Y = y * D, w = wide * D, h = tall * D, lean = (hash2(seed, 1, 50) - 0.5) * w * 0.25, line = (t, side) => [X + lean * (1 - t) + side * w * 0.5 * t ** 0.9 + (noise(t * 6, seed, 51 + side) - 0.5) * 4, Y - h * (1 - t)];
  for (let v = 0; v <= h; v++) {
    const t = v / h, [l] = line(t, -1), [r] = line(t, 1), mid = X + lean * (1 - t) + (noise(t * 5, seed, 60) - 0.5) * w * 0.3 * t + w * 0.05;
    for (let u = floor(l); u <= r; u++) {
      const Q = floor(Y - h + v), dark = u > mid, cap = snow && t < 0.55 + (noise(u / 4, seed, 61) - 0.5) * 0.4, list = cap ? EARTH.drift : snow ? EARTH.scree : EARTH.crag;
      b.set(u, Q, list[dark ? (cap ? 3 : (u + v) % 5 < 2 ? 1 : 3) : cap ? 7 : 5 - (hash2(u >> 1, Q >> 1, 62) > 0.72 ? 1 : 0)]);
    }
  }
  pen(b, Array.from({ length: 9 }, (_, i) => line(i / 8, -1)), 1.6, INKS[1], seed);
  pen(b, Array.from({ length: 9 }, (_, i) => line(i / 8, 1)), 2.4, INKS[0], seed);
}
/** A picture of standing.js in shades of one ramp, as if inked and washed on the paper. */
function inked(id, scale, ramp) {
  const made = renderStanding(id, { scale }), shades = RAMPS[ramp].map((c) => pack(c));
  made.bmp = made.bmp.map((c) => { if (c >>> 24 !== 255) return 0; const l = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.55 + ((c >> 16) & 255) * 0.15) / 255; return shades[l < 0.09 ? 0 : max(1, min(5, round(1 + l * 6)))]; });
  return made;
}
/** A bank of cloud for what lies in the sky, with its shadow below. */
function cloud(b, x, y, seed) {
  const puffs = Array.from({ length: 9 }, (_, i) => [x + (i - 4) * 5 + (hash2(seed, i, 7) - 0.5) * 5, y + 7 + abs(i - 4) * 0.7 + (hash2(seed, i, 8) - 0.5) * 5, 8 - abs(i - 4) * 0.9]);
  const low = (X, Y) => { let q = 9; for (const [a, c, r] of puffs) q = min(q, hypot(X - a, (Y - c) * 1.5) / r); return q; };
  for (let Y = (y - 12) * D; Y < (y + 34) * D; Y++) for (let X = (x - 36) * D; X < (x + 40) * D; X++) {
    if (low(X / D - 7, Y / D - 11) < 1) wash(b, X, Y, [40, 34, 44], 0.34);
    const q = low(X / D, Y / D);
    if (q < 1.08) b.set(X, Y, q > 0.94 ? EARTH.cloud[2] : EARTH.cloud[max(3, min(7, round(6.6 - (Y / D - y) * 0.16 - q * 1.1 + (hash2(X, Y, 3) - 0.5) * 0.7)))]);
  }
}
/** What is known of each place: a small drawing, which a coin covers when there is a stage. */
const KNOWN = { stage01: 'tower', stage04: 'hidden', stage06: 'village', stage07: 'city', stage08: 'temple', stage09: 'harbour', stage10: 'hilltown', stage12: 'village', stage13: 'ruin', stage14: 'city', stage16: 'harbour', stage18: 'keep', stage20: 'temple', stage21: 'gate', stage22: 'harbour', stage23: 'city', stage25: 'ruin', trial: 'camp', underhall: 'stones', wyrmrock: 'ruin', skyholm: 'town', cloudmoor: 'temple', stormrest: 'tower' };
/** The chart as a picture for the whole screen. */
export function renderChart() {
  const { b, coast } = sheet(), spots = Object.values(CHART_SPOTS), things = [];
  const free = (x, y, r) => spots.every((s) => hypot(s.x - x, (s.y - y) * 1.1) > r);
  for (const river of RIVERS) {
    const bent = [];
    for (let i = 1; i < river.length; i++) for (let k = 0; k < 8; k++) { const t = k / 8, x = river[i - 1][0] + (river[i][0] - river[i - 1][0]) * t, y = river[i - 1][1] + (river[i][1] - river[i - 1][1]) * t; bent.push([(x + (noise(x / 7, y / 7, 31) - 0.5) * 12) * D, (y + (noise(x / 7, y / 7, 32) - 0.5) * 12) * D]); }
    const wet = bent.filter(([x, y]) => coast(x / D, y / D) < 1);
    for (const [more, colour] of [[1.4, INKS[2]], [0, EARTH.lagoon[3]]]) wet.forEach((p, i) => { if (i) pen(b, [wet[i - 1], p], 1.6 + (i / wet.length) * 2.2 + more, colour); });
  }
  for (const [from, to] of WAYS) {
    const a = spotOf(from), c = spotOf(to), far = hypot(a.x - c.x, a.y - c.y), bow = ((from * 7 + to) % 2 ? 1 : -1) * min(9, far * 0.12);
    for (let d = 13; d < far - 12; d += 5) { const t = d / far, h = sin(t * PI) * bow, x = a.x + (c.x - a.x) * t - ((c.y - a.y) / far) * h, y = a.y + (c.y - a.y) * t + ((c.x - a.x) / far) * h; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if ((i % 3) + j) b.set(floor(x * D) + i, floor(y * D) + j, pack(RAMPS.blood[1])); }
  }
  RANGES.forEach(([ridge, wide, snow], g) => {
    let n = 0;
    for (let i = 1; i < ridge.length; i++) {
      const [ax, ay] = ridge[i - 1], [bx, by] = ridge[i], count = max(1, round(hypot(bx - ax, by - ay) / 7));
      for (let k = 0; k < count; k++) for (const row of [0, 1]) {
        const t = (k + row * 0.5) / count, s = g * 40 + ++n, x = ax + (bx - ax) * t + (hash2(s, 1, 9) - 0.5) * 5, y = ay + (by - ay) * t + row * 5 + (hash2(s, 2, 9) - 0.5) * 4, big = 0.75 + hash2(s, 3, 9) * 0.55 - row * 0.2;
        if (free(x, y - 5, 18) && coast(x, y) < -2) things.push({ y, draw: () => peak(b, x, y, wide * 1.5 * big, wide * 1.35 * big, snow, s) });
      }
    }
  });
  const { leaf, fir } = stamps();
  WOODS.forEach(([cx, cy, rx, ry], g) => {
    for (let k = 0; k < rx * ry * 0.3; k++) {
      const a = hash2(g, k, 20) * 2 * PI, r = Math.sqrt(hash2(g, k, 21)), x = cx + cos(a) * r * rx, y = cy + sin(a) * r * ry, list = y < 130 ? fir : leaf, stamp = list[k % list.length];
      if (!free(x, y - 3, 15) || coast(x, y) > -3) continue;
      things.push({ y, draw() { for (let j = 0; j < stamp.h; j += 2) for (let i = 0; i < stamp.w; i += 2) { const v = stamp.px[j * stamp.w + i]; if (v !== 255) b.set(round(x * D) + ((i - stamp.ax) >> 1), round(y * D) + ((j - stamp.ay) >> 1), v < 1 ? INKS[0] : EARTH.moss[min(6, 1 + v)]); } } });
    }
  });
  for (let k = 0; k < 16; k++) { const x = DUNES[0] + (hash2(k, 1, 23) - 0.5) * DUNES[2] * 2, y = DUNES[1] + (hash2(k, 2, 23) - 0.5) * DUNES[3] * 2; if (free(x, y, 15) && coast(x - 5, y) < -4 && coast(x + 6, y) < -4) things.push({ y, draw: () => pen(b, Array.from({ length: 7 }, (_, i) => [(x + i * 1.6 - 5) * D, (y - sin((i / 6) * PI) * 2.6) * D]), 1.5, INKS[2], k) }); }
  things.sort((p, q) => p.y - q.y).forEach(({ draw }) => draw());
  const drawn = new Map();
  Object.entries(CHART_SPOTS).forEach(([id, { x, y }], n) => {
    if (id === 'stage24') return;
    const high = ALOFT.includes(id), look = KNOWN[id] ?? 'town', key = look + high;
    if (!drawn.has(key)) drawn.set(key, inked(look, look === 'keep' || look === 'city' ? 0.5 : 0.625, high ? 'slate' : 'leather'));
    if (high) cloud(b, x, y, n);
    lay(b, drawn.get(key), x, y + 7);
  });
  // Ravenhold, larger than anything else, and what flies from it.
  const seat = CHART_SPOTS.stage24;
  lay(b, renderStanding('keep', { scale: 0.625, side: 'enemy' }), seat.x, seat.y + 14);
  for (const [x, y, k] of [[24, -34, 0.5], [38, -26, 0.4], [-22, -36, 0.4]]) raven(b, seat.x + x, seat.y + y, k, 0.8);
  // A compass, a ship, a serpent, and her badge as the seal of whoever drew this.
  model(b, 100, 316, (s) => { s.part('umber').tube(hoop(12, 0.6), { seg: 6 }); for (let i = 0; i < 8; i++) { const a = (i / 4) * PI + (i > 3 ? PI / 4 : 0), r = i > 3 ? 8 : 17; for (const d of [-1, 1]) s.part(d > 0 ? 'blood' : 'daub', { line: false }).fan([[0, 0, i > 3 ? 0 : 2], [sin(a + d * 0.5) * 4, cos(a + d * 0.5) * 4, i > 3 ? 0 : 2], [sin(a) * r, cos(a) * r, i > 3 ? 0 : 2]]); } });
  model(b, 196, 324, (s) => { s.part('umber').plate([[-12, 3], [12, 4], [8, -4], [-8, -4]], { thick: 2 }).limb([0, 2, 0], 0.7, [0, 22, 0], 0.5); s.part('daub').plate([[-8, 19], [6, 19], [9, 12], [6, 5], [-8, 5], [-5, 12]], { thick: 0.6, z: 1 }); });
  model(b, 100, 76, (s) => { s.part('teal', { bias: -0.2 }); for (const [x, r] of [[0, 9], [18, 6.5], [31, 4.4]]) s.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * PI; return [x - cos(a) * r, sin(a) * r, 0, 1.9 - x * 0.03]; }), { seg: 6 }); s.limb([-9, 0, 0], 1.9, [-10, 13, 0], 1.6).ball(-13, 14, 0, 3.4, 2.1, 2); });
  model(b, 546, 324, (s) => { s.part('blood').ball(0, 0, -6, 13, 12, 3, 24); });
  model(b, 546, 324, (s) => badge(s, { span: 24, up: 18, wide: 3.4, tail: 2.6, bias: -0.1 }), { scale: 0.36 });
  return { bmp: b, ax: 0, ay: 0 };
}

const PINS = {
  open: { field: 'crimson', sign: both((s) => sword({ hilt: 'gold' })(s), (s) => { s.push().rot('y', PI).move(0, 0, -5); sword({ hilt: 'gold' })(s); s.pop(); }) },
  won: { field: 'azure', sign: flag({ ramp: 'white' }) },
};
/** The coin that marks a stage, 36 across with its place in the middle: `open` to be won, or `won`. `lit` when it is chosen. */
export function renderPin(state, { lit = false } = {}) {
  const pin = PINS[state];
  if (!pin) return null;
  const s = new Solid(36, 36, { ox: 18, oy: 18, yaw: 0, pitch: 0, scale: 1, ambient: 0.24 });
  if (lit) s.part('light', { line: false, min: 4, max: 4 }).ball(0, 0, -12, 16.6, 16.6, 1, 32);
  s.part(pin.field, { bias: 0.04 }).ball(0, 0, -8, 12.6, 12.6, 2, 32);
  s.part(lit ? 'gold' : 'bronze', { metal: true, bias: lit ? 0.12 : 0 }).tube(hoop(12.6, 1.8, { n: 36 }), { seg: 8 });
  put(s, { z: 4, size: 0.56 }, pin.sign);
  return { bmp: s.resolve(), ax: 18, ay: 18 };
}
