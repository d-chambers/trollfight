// The realm between stages: a painted chart on a table, the places where stages can lie, and the coins that mark them.
import { DETAIL as D } from '../core/draw.js';
import { hash2 } from './raster.js';
import { RAMPS, pack } from './palette.js';
import { Solid } from './solid.js';
import { ground, model, badge, raven } from './scene.js';
import { renderStanding } from './standing.js';
import { both, flag, hoop, put, sword } from './shapes.js';
import { warnOnce } from './warn.js';

const { sin, cos, hypot, min, max, abs, floor, PI } = Math;
/** Where each stage lies, in logical pixels. Give a new stage a place of its own here, or one of `SPARE` is used. */
const PLACES = { stage01: [212, 236], trial: [366, 150] };
/** Free places, from the landing in the southwest to the Empress's rock. All are on land, clear of rivers and each other. */
const SPARE = [
  [168, 262], [256, 262], [170, 206], [258, 214], [300, 240], [214, 190], [262, 168], [306, 194], [214, 144], [344, 268], [346, 226], [390, 262], [310, 148],
  [258, 122], [388, 200], [306, 104], [408, 158], [352, 108], [434, 196], [440, 238], [398, 112], [446, 142], [480, 216], [440, 88], [484, 128], [490, 172], [520, 104],
];
export const CHART_PLACES = [...Object.values(PLACES), ...SPARE];
const given = new Map();
/** The place of a stage as [x, y]. One without its own gets the next spare place, with a warning, and keeps it. */
export function chartPlace(id) {
  if (PLACES[id]) return PLACES[id];
  if (!given.has(id)) { warnOnce('chart place', id, 'a spare one'); given.set(id, SPARE[given.size % SPARE.length]); }
  return given.get(id);
}

const SHEET = { x0: 78, y0: 20, x1: 562, y1: 340 };
/** Land off the edge of the chart, and an island. The rest of the coast follows from the places: there is land around each. */
const LANDS = [...CHART_PLACES.map(([x, y]) => [x, y, 36]), [250, 30, 70], [350, 30, 80], [470, 40, 90], [570, 90, 90], [580, 180, 80], [570, 262, 62], [118, 132, 17], [128, 118, 12]];
const RIVERS = [
  [[418, 62], [421, 100], [424, 128], [427, 152], [412, 178], [411, 206], [413, 238], [416, 262], [398, 296], [394, 330]],
  [[284, 72], [284, 120], [286, 158], [284, 182], [282, 208], [278, 240], [278, 268], [270, 300]],
];
/** What is drawn on the land: pictures of standing.js, their size, the ramp they are inked in, how close they stand, and where. */
const FEATURES = [
  { ids: ['snowmount1', 'snowmount0'], k: 0.625, ramp: 'slate', gap: 25, at: [[462, 62, 60, 20], [530, 66, 34, 14]] },
  { ids: ['mount0', 'mount1', 'mount2'], k: 0.625, ramp: 'rock', gap: 23, at: [[536, 148, 26, 40], [468, 108, 20, 14], [350, 78, 26, 12], [470, 182, 18, 14], [244, 88, 40, 14], [336, 186, 14, 14]] },
  { ids: ['tree0', 'tree2', 'tree1', 'tree3'], k: 0.5, ramp: 'olive', gap: 9, at: [[236, 160, 18, 26], [330, 128, 20, 18], [366, 232, 20, 24], [186, 236, 18, 12], [416, 218, 20, 20], [520, 222, 24, 26], [282, 118, 14, 18], [196, 168, 14, 12], [318, 262, 18, 12], [236, 262, 10, 20], [192, 190, 10, 40], [410, 78, 14, 14], [466, 216, 12, 40], [230, 128, 14, 10], [330, 206, 12, 14], [376, 180, 16, 10], [462, 160, 10, 18], [190, 270, 16, 14], [326, 282, 22, 8], [280, 226, 10, 30], [152, 232, 12, 14], [540, 262, 16, 16], [516, 140, 10, 10], [380, 92, 10, 12]] },
  { ids: ['hill0', 'hill1'], k: 0.5, ramp: 'olive', gap: 22, at: [[330, 176, 12, 8], [236, 206, 10, 26], [410, 246, 10, 10], [420, 288, 20, 8], [230, 280, 10, 6], [238, 238, 16, 26], [460, 262, 40, 10], [324, 214, 14, 8], [380, 128, 10, 12], [190, 214, 10, 10]] },
];

const noise = (x, y, seed) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => hash2(a, b, seed); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };
const rough = (x, y, cell, seed) => noise(x / cell, y / cell, seed) * 0.6 + noise((x * 2.3) / cell, (y * 2.3) / cell, seed + 1) * 0.28 + noise((x * 5) / cell, (y * 5) / cell, seed + 2) * 0.12;
/** How far from the coast a point is: below 0 on land. */
function offshore(x, y) {
  let best = 999;
  for (const [a, b, r] of LANDS) best = min(best, hypot(x - a, y - b) - r);
  return best + (rough(x, y, 24, 5) - 0.5) * 26;
}
const alongLine = (line, x, y) => { let best = 99; for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [c, d] = line[i], t = max(0, min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); best = min(best, hypot(x - a - (c - a) * t, y - b - (d - b) * t)); } return best; };
const toRiver = (x, y) => { const X = x + (noise(x / 9, y / 9, 31) - 0.5) * 11, Y = y + (noise(x / 9, y / 9, 32) - 0.5) * 11; return min(...RIVERS.map((r) => alongLine(r, X, Y))); };

/** Table, scroll, sea and land. */
function sheet() {
  const step = 2, W = 640 / step + 2, shore = new Float32Array(W * (360 / step + 2)), banks = new Uint8Array(shore.length); // the coast is worked out on a coarse grid
  for (let j = 0; j < 360 / step + 2; j++) for (let i = 0; i < W; i++) { shore[j * W + i] = offshore(i * step, j * step); banks[j * W + i] = min(...RIVERS.map((r) => alongLine(r, i * step, j * step))) < 11; }
  const coast = (x, y) => { const X = x / step, Y = y / step, i = floor(X), j = floor(Y), u = X - i, v = Y - j, q = j * W + i; return (shore[q] * (1 - u) + shore[q + 1] * u) * (1 - v) + (shore[q + W] * (1 - u) + shore[q + W + 1] * u) * v; };
  const { x0, y0, x1, y1 } = SHEET;
  const b = ground(640, 360, (x, y, X, Y) => {
    const tear = (noise(X / 9, Y / 9, 3) - 0.5) * 5, top = y - y0 + tear, low = y1 - y + tear, edge = min(top, low);
    for (const cx of [x0 - 10, x1 + 10]) { // the rolled ends
      const u = (x - cx) / 17;
      if (abs(u) < 1 && y > 9 && y < 351) return ['cream', 3.9 - abs(u + 0.3) * 2.6 + (abs(u - 0.55) < 0.05 || abs(u + 0.78) < 0.04 ? -1.2 : 0) + (noise(x / 3, y / 40, 6) - 0.5) * 0.8 - (y < 11 || y > 349 ? 1.4 : 0), 0.7];
      if (abs(u) < 0.42 && y > 2 && y < 358) return ['wood', 3.6 - abs(u + 0.12) * 6, 0.6];
    }
    if (x < x0 || x > x1 || edge < 0) { // boards of the table, in the shadow of the scroll
      const plank = floor((y + 6) / 27), seam = (y + 6) % 27, grain = noise(x / 46 + plank * 7, y / 1.7, 9) * 0.7 + noise(x / 13, y / 2.6 + plank * 3, 10) * 0.4, shade = y > y1 - 4 && y < y1 + 9 && x > x0 - 20 && x < x1 + 34 ? 0.9 : x > x1 + 20 && x < x1 + 36 && y > 14 ? 0.8 : 0;
      return ['wood', (seam < 1 ? 0.2 : seam < 1.6 ? 2 : 0.7 + grain * 1.5 + hash2(plank, 1, 8) * 0.4) - shade, 0.6];
    }
    if (edge < 1) return ['wood', 2];
    const stain = (rough(x, y, 60, 12) - 0.5) * 2, worn = max(0, 1 - min(edge, x - x0, x1 - x) / 16), d = coast(x, y);
    if (d > 0) {
      if (d < 1.1) return ['umber', 1, 0];
      for (const [far, wide, gaps] of [[4.4, 0.55, 0], [8.4, 0.5, 0.35], [13, 0.45, 0.55]]) if (abs(d - far) < wide && noise(x / 7, y / 7, 14 + far) > gaps) return ['teal', 2, 0.3];
      const ripple = d > 18 && abs(((y + sin(x / 5) * 1.3 + hash2(floor(x / 23), 1, 6) * 9) % 15) - 7) < 0.45 && noise(x / 11, floor(y / 15), 17) > 0.63;
      return ripple ? ['teal', 2.6, 0.3] : ['spirit', 3.4 - min(0.9, d * 0.022) + stain * 0.4 - worn * 0.8, 1.1];
    }
    const river = banks[floor(y / step) * W + floor(x / step)] ? toRiver(x, y) : 99, wide = 1.1 + max(0, y - 120) * 0.006;
    if (river < wide) return ['teal', 3, 0.4];
    if (river < wide + 0.6) return ['umber', 2, 0];
    return ['cream', 3.9 + stain * 0.8 - worn * 1.3 - max(0, 1 + d / 6) * 0.9, 1.2];
  });
  return { b, coast };
}
/** A picture of standing.js in shades of one ramp, as if inked and washed on the paper. */
function inked(id, scale, ramp) {
  const made = renderStanding(id, { scale }), shades = RAMPS[ramp].map((c) => pack(c));
  made.bmp = made.bmp.map((c) => { if (c >>> 24 !== 255) return 0; const l = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.55 + ((c >> 16) & 255) * 0.15) / 255; return shades[l < 0.1 ? 0 : max(1, min(5, Math.round(0.9 + l * 5)))]; });
  return made;
}
/** The chart as a picture for the whole screen. */
export function renderChart() {
  const { b, coast } = sheet(), pictures = new Map(), things = [];
  const clear = (x, y, w, h) => CHART_PLACES.every(([a, c]) => abs(x - a) > w / 2 + 14 || y < c - 15 || y - h > c + 15) && [[-w / 3, 0], [w / 3, 0], [0, -4]].every(([i, j]) => coast(x + i, y + j) < -5 && toRiver(x + i, y + j) > 4) && x + w / 2 < SHEET.x1 - 4 && y - h > SHEET.y0 + 3;
  FEATURES.forEach(({ ids, k, ramp, gap, at }, f) => at.forEach(([cx, cy, rx, ry], g) => {
    for (let j = -ry, r = 0; j <= ry; j += gap * 0.6, r++) for (let i = -rx + (r % 2) * gap * 0.5; i <= rx; i += gap) {
      const n = things.length, x = cx + i + (hash2(n, f, 1) - 0.5) * gap * 0.4, y = cy + j + (hash2(n, f, 2) - 0.5) * gap * 0.3, id = ids[floor(hash2(n, g, 3 + f) * ids.length)], key = id + ramp;
      if (!pictures.has(key)) pictures.set(key, inked(id, k, ramp));
      const made = pictures.get(key), tree = f === 2, w = made.bmp.w / D - 6;
      if ((!tree || hypot(i / rx, j / ry) < 1.05) && clear(x, y, w, made.ay * 0.7) && (tree || things.every((o) => o.tree || hypot(o.x - x, (o.y - y) * 1.6) > gap * 0.8))) things.push({ x, y, made, tree });
    }
  }));
  // Paths of dots from each place to the nearest one before it.
  CHART_PLACES.forEach(([x, y], n) => {
    const [a, c] = CHART_PLACES.slice(0, n).reduce((m, p) => (!m || hypot(p[0] - x, p[1] - y) < hypot(m[0] - x, m[1] - y) ? p : m), null) ?? [x, y], far = hypot(a - x, c - y);
    for (let d = 16; d < far - 14; d += 4) { const t = d / far, X = x + (a - x) * t + sin(t * PI) * 4 * (n % 2 ? 1 : -1), Y = y + (c - y) * t; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) b.set(floor(X * D) + i, floor(Y * D) + j, pack(RAMPS.leather[2])); }
  });
  for (const { x, y, made } of things.sort((p, q) => p.y - q.y)) lay(b, made, x, y);
  // Something small lies at every place but the last; a coin covers it when there is a stage.
  const small = ['town', 'hidden', 'ruin', 'town', 'temple', 'hidden'].map((id) => inked(id, 0.5, 'leather'));
  CHART_PLACES.slice(0, -1).forEach(([x, y], n) => lay(b, small[n % small.length], x, y + 7));
  // Her rock, in the far corner.
  const [ex, ey] = CHART_PLACES.at(-1);
  model(b, ex + 17, ey - 12, (s) => {
    s.part('raven', { bias: -0.1 }).loft([{ y: 12, rx: 7 }, { y: 6, rx: 10 }, { y: -4, rx: 17 }], { seg: 11, flat: true, folds: 5, deep: 0.14 });
    for (const [x, y, r, h, z] of [[-5, 9, 2, 13, 3], [6, 9, 2, 11, 4], [0, 10, 3, 21, 1]]) s.part('raven', { bias: -0.04 }).loft([{ y: y + h + r * 3, x, z, rx: 0.1 }, { y: y + h, x, z, rx: r * 1.5 }, { y: y + h - 1, x, z, rx: r }, { y, x, z, rx: r }], { seg: 8 });
  });
  for (const [x, y, k] of [[ex - 6, ey - 40, 0.55], [ex - 22, ey - 34, 0.42], [ex - 14, ey - 50, 0.4]]) raven(b, x, y, k, 0.8);
  // A compass, a ship, and her badge as the seal of whoever drew this.
  model(b, 106, 306, (s) => { s.part('umber').tube(hoop(13, 0.7), { seg: 6 }); for (let i = 0; i < 8; i++) { const a = (i / 4) * PI + (i > 3 ? PI / 4 : 0), r = i > 3 ? 10 : 19; for (const d of [-1, 1]) s.part(d > 0 ? 'crimson' : 'cream', { line: false }).fan([[0, 0, i > 3 ? 0 : 2], [sin(a + d * 0.5) * 4, cos(a + d * 0.5) * 4, i > 3 ? 0 : 2], [sin(a) * r, cos(a) * r, i > 3 ? 0 : 2]]); } });
  model(b, 112, 200, (s) => { s.part('umber').plate([[-12, 3], [12, 4], [8, -4], [-8, -4]], { thick: 2 }).limb([0, 2, 0], 0.7, [0, 22, 0], 0.5); s.part('cream').plate([[-8, 19], [6, 19], [9, 12], [6, 5], [-8, 5], [-5, 12]], { thick: 0.6, z: 1 }); s.stroke([[-6, 12, 3], [8, 12, 3]], 'crimson', 3, { over: 3, wide: 3 }); });
  model(b, 470, 306, (s) => { s.part('crimson').ball(0, 0, -6, 15, 14, 3, 24); });
  model(b, 470, 306, (s) => badge(s, { span: 24, up: 18, wide: 3.4, tail: 2.6, bias: -0.1 }), { scale: 0.42 });
  return { bmp: b, ax: 0, ay: 0 };
}
const lay = (b, { bmp, ax, ay }, x, y) => { const X = Math.round((x - ax) * D), Y = Math.round((y - ay) * D); for (let j = 0; j < bmp.h; j++) for (let i = 0; i < bmp.w; i++) { const c = bmp.px[j * bmp.w + i]; if (c) b.set(X + i, Y + j, c); } };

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
