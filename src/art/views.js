// Pictures behind scenes and endings, seen from where a person stands: skies, a road, a harbour, a throne room, a temple.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { LAND, LAND_NAMES, RAMPS, pack } from './palette.js';
import { FRONT } from './solid.js';
import { model, raven } from './scene.js';
import { renderStanding } from './standing.js';
import { renderProp } from './props.js';
import { box, pane, stonework } from './builds.js';

const { abs, floor, hypot, max, min, round, sin, sqrt } = Math, W = 640, H = 360;
const G = Object.fromEntries(LAND_NAMES.map((name, i) => [name, LAND[i]])), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const noise = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v); return (hash2(i, j, s) * (1 - e) + hash2(i + 1, j, s) * e) * (1 - f) + (hash2(i, j + 1, s) * (1 - e) + hash2(i + 1, j + 1, s) * e) * f; };
/** Each finer layer is turned a little, so that the grid behind the noise never shows. */
const rough = (x, y, s) => { let sum = 0; for (let k = 0, w = 0.52; k < 4; k++, w *= 0.52) { sum += noise(x, y, s + k) * w; [x, y] = [x * 1.7 - y * 1.2 + 5.3, x * 1.2 + y * 1.7 + 9.1]; } return sum; };
const rgb = (h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)), clip = (v, a, b) => (v < a ? a : v > b ? b : v);
/** A colour between those of a list, in dithered steps so that it looks painted. */
function tint(list, t, X, Y, steps = 5) {
  const n = (list.length - 1) * steps, v = clip(round(t * n + (B[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.9), 0, n) / steps, i = min(list.length - 2, floor(v)), f = v - i, a = list[i], b = list[i + 1];
  return (0xff000000 | ((a[2] + (b[2] - a[2]) * f) << 16) | ((a[1] + (b[1] - a[1]) * f) << 8) | (a[0] + (b[0] - a[0]) * f)) >>> 0;
}
const step = (list, l, X, Y) => list[clip(round(l + (B[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.7), 0, list.length - 1)];
/** Fills a picture: at(x, y, X, Y) in logical and in image pixels gives a packed colour. */
function paint(at) { const b = new Bitmap(W * D, H * D, D); for (let Y = 0; Y < b.h; Y++) for (let X = 0; X < b.w; X++) b.px[Y * b.w + X] = at(X / D, Y / D, X, Y); return b; }
/** Lays a picture down by its foot, in the light `k` of the scene. */
function lay(b, made, x, y, k = [1, 1, 1]) {
  const X = round((x - made.ax) * D), Y = round((y - made.ay) * D), { bmp } = made;
  for (let j = 0; j < bmp.h; j++) for (let i = 0; i < bmp.w; i++) {
    const c = bmp.px[j * bmp.w + i], a = (c >>> 24) / 255;
    if (!a || X + i < 0 || X + i >= b.w || Y + j < 0 || Y + j >= b.h) continue;
    const at = (Y + j) * b.w + X + i, d = b.px[at], m = (s, q) => min(255, ((c >> s) & 255) * q) * a + ((d >> s) & 255) * (1 - a);
    b.px[at] = (0xff000000 | (m(16, k[2]) << 16) | (m(8, k[1]) << 8) | m(0, k[0])) >>> 0;
  }
}
/** Takes the shine off a modelled thing: grain in it, quieter colours, and a brown line round it. */
function worn(made, keep = 0.6) {
  const { bmp: { w, px } } = made;
  for (let i = 0; i < px.length; i++) {
    const c = px[i];
    if (c >>> 24 !== 255) continue;
    const x = i % w, y = floor(i / w), k = 0.8 + noise(x / 2.2, y / 5, 52) * 0.3 + noise(x / 9, y / 11, 53) * 0.16, r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, l = r * 0.34 + g * 0.5 + b * 0.16, m = (v, more) => clip((l + (v - l) * keep) * k + more, 0, 255);
    px[i] = (0xff000000 | (m(b, l < 30 ? 8 : 0) << 16) | (m(g, l < 30 ? 11 : 0) << 8) | m(r, l < 30 ? 18 : 0)) >>> 0;
  }
  return made;
}
/** Warm light round a flame. */
function warmth(b, cx, cy, reach, strong = 1) {
  for (let Y = max(0, (cy - reach) * D); Y < min(b.h, (cy + reach) * D); Y++) for (let X = max(0, (cx - reach) * D); X < min(b.w, (cx + reach) * D); X++) {
    const e = 1 - hypot(X / D - cx, (Y / D - cy) * 1.15) / reach;
    if (e <= 0) continue;
    const i = Y * b.w + X, c = b.px[i], k = strong * round((e * e + (B[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.07) * 14) / 14;
    b.px[i] = (0xff000000 | (min(255, ((c >> 16) & 255) * (1 + k * 0.1)) << 16) | (min(255, ((c >> 8) & 255) * (1 + k * 0.7) + k * 12) << 8) | min(255, (c & 255) * (1 + k * 1.3) + k * 32)) >>> 0;
  }
}

/** Skies: colours from above to the horizon, those of the clouds from shade to light, where the sun stands, and the hills. */
const SKIES = {
  blue: { air: ['24466c', '3f6c90', '7ea0ac', 'c4cbb8'], cloud: ['5c7488', '93a5ac', 'cfd1c4', 'f3ecd8'], sun: [470, 60], hills: ['5f7a7c', '4a6458', '34462f'], much: 0.5 },
  sunset: { air: ['2c2848', '6c3c58', 'b8604c', 'eeb068'], cloud: ['3c2a48', '7e4052', 'cc7450', 'f8cc84'], sun: [320, 268], hills: ['6c4450', '482e40', '241a28'], much: 0.47 },
  blood: { air: ['120810', '3a0c16', '741a1c', 'b43c24'], cloud: ['0e060c', '2a0a12', '601418', 'a83020'], sun: [330, 250], hills: ['3c0e16', '240810', '0e060a'], much: 0.44 },
  dull: { air: ['3c4a58', '64747c', '96998c', 'c0b592'], cloud: ['4c565e', '757e80', 'a4a497', 'cdc5a8'], sun: [420, 120], hills: ['6e7a70', '56624c', '3a4630'], much: 0.45 },
};
/** The sky down to `low`, with hills before it. Gives a function for `paint`. */
function heaven(kind, low) {
  const { air, cloud, sun: [sx, sy], hills, much } = SKIES[kind], sky = air.map(rgb), white = cloud.map(rgb), range = hills.map(rgb);
  const crest = (x, k) => low - 6 - (2 - k) * 13 - (30 - k * 6) * (1 - abs(rough(x / (74 - k * 14) + k * 9, k * 7 + 2, 60 + k) - 0.5) * 3.6);
  const lines = range.map((_, k) => Float32Array.from({ length: W * D }, (_, X) => crest(X / D, k)));
  return (x, y, X, Y) => {
    for (let k = 2; k >= 0; k--) if (y > lines[k][X]) { const down = y - lines[k][X], lean = lines[k][min(W * D - 1, X + 4)] - lines[k][max(0, X - 4)]; return tint([range[k].map((c) => c * 0.72), range[k], range[k].map((c, i) => c * 0.6 + sky[3][i] * 0.4)], clip(0.45 - lean * 0.09 * max(0, 1 - down / 26) + (rough(x / 9, y / 5, 66 + k) - 0.5) * 1 + (down < 1 ? 0.3 : 0), 0, 1), X, Y, 3); }
    // Clouds are flatter and closer together towards the horizon.
    const t = clip(y / low, 0, 1), near = 1.25 - t * 0.85, u = (x - 320) / (105 * near) + y / 190 + 40, v = y / (46 * near) + t * 2 + x / 260, c = rough(u, v, 21), lit = rough(u + clip((sx - x) / 160, -1, 1) * 0.16, v + clip((sy - y) / 90, -1, 1) * 0.2, 21), glow = max(0, 1 - hypot(x - sx, (y - sy) * 1.3) / 230);
    if (c > much) return tint(white, clip(0.34 + (c - lit) * 5 + glow * 0.42 + (c - much) * -0.9 + t * 0.16, 0, 1), X, Y, 4);
    return tint(sky, clip(t ** 1.25 + glow * 0.3, 0, 1), X, Y, 6);
  };
}
/** An open sky for words to rise over. */
function sky(kind) { const at = heaven(kind, 352); return paint(at); }

/** A road going away over open country under a heavy sky. */
function road() {
  const low = 172, air = heaven('dull', low), middle = (t) => 330 + sin(t * 5.2) * 120 * (1 - t) - 60 * t;
  const b = paint((x, y, X, Y) => {
    if (y < low + (noise(x / 40, 1, 5) - 0.5) * 6) return air(x, y, X, Y);
    const t = (y - low) / (H - low), far = 1 / (t + 0.07), w = 3 + t * t * 118, off = (x - middle(1 - t)) / w, u = (x - 320) * far * 0.02, v = far * 3, n = rough(u + 30, v, 30), g = noise(X / 3, Y / (2 + t * 9), 31);
    if (abs(off) < 1 + (g - 0.5) * 0.5) return step(G.dust, 4 - (abs(abs(off) - 0.5) < 0.12 ? 1.5 : 0) - max(0, abs(off) - 0.76) * 7 + (n - 0.5) * 3 + (g - 0.5) * 1.7 - t, X, Y);
    return step(n > 0.55 ? G.straw : n < 0.43 ? G.moss : G.turf, 4.6 - t * 1.7 + (n - 0.5) * 5 + (g - 0.5) * 2.3, X, Y);
  });
  const dim = [0.78, 0.78, 0.74], plain = [0.92, 0.94, 0.9];
  lay(b, renderStanding('town', { scale: 0.75 }), 250, 186, dim);
  for (const [id, x, y, k] of [['tree2', 508, 204, 1.2], ['tree1', 540, 211, 1.5], ['tree3', 574, 216, 1.6], ['tree1', 120, 208, 1.4], ['tree3', 84, 221, 1.8], ['deadtree', 548, 326, 5.4], ['boulders', 64, 342, 1.1], ['gorse', 118, 350, 0.9], ['gorse', 612, 346, 1.1]]) lay(b, renderProp(id, { size: k }), x, y, plain);
  lay(b, worn(renderProp('signpost', { size: 1.35, turn: -FRONT + 0.3 })), 178, 314, dim);
  for (const [x, y, k] of [[214, 66, 0.8], [240, 54, 0.6], [262, 70, 0.6], [416, 90, 0.5]]) raven(b, x, y, k, 0.6);
  return b;
}
/** A quay at evening, with the town going up behind it. */
function harbour() {
  const low = 170, air = heaven('sunset', low);
  const b = paint((x, y, X, Y) => {
    if (y < low) return air(x, y, X, Y);
    const t = (y - low) / (H - low), edge = 292 + (noise(x / 30, 3, 8) - 0.5) * 3;
    if (y > edge) { const row = floor((y - edge) / (9 + t * 6)), off = x + row * 23, joint = (y - edge) % (9 + t * 6) < 1.2 || ((off % 46) + 46) % 46 < 1.3; return step(G.ash, (y - edge < 3 ? 5.4 : 3.4 - (y - edge) * 0.02) - (joint ? 1.7 : 0) + (hash2(floor(off / 46), row, 9) - 0.5) * 1.3 + (noise(X / 3, Y / 3, 10) - 0.5) * 1.4, X, Y); }
    if (y > edge - 7) return step(G.cinder, 1.2, X, Y);
    const swell = noise(x / (10 + t * 46) + sin(y * 0.7) * 0.3, y / (1.4 + t * 5), 11), shine = max(0, 1 - abs(x - 320 + sin(y * 0.8) * 7) / (26 + t * 70));
    return shine * 0.9 + swell * 0.7 > 1.02 ? step(G.dune, 4.4 + shine * 2, X, Y) : step(G.sea, 2.2 + (1 - t) * 1.8 + (swell - 0.5) * 3.6 + shine, X, Y);
  });
  const glow = [0.98, 0.74, 0.64];
  lay(b, renderStanding('hilltown', { scale: 3 }), 106, 218, glow);
  lay(b, renderStanding('borough', { scale: 2.6 }), 204, 226, glow);
  lay(b, renderStanding('tower', { scale: 2.4 }), 282, 232, glow);
  const ship = (x, y, k) => model(b, x, y, (s) => {
    s.part('umber', { bias: -0.1 }).plate([[-50, 14], [-34, 9], [30, 9], [50, 20], [40, -6], [-34, -6]], { thick: 9 });
    for (const [m, h] of [[-20, 82], [14, 98]]) { s.part('umber').limb([m, 0, 0], 1.6, [m, h, 0], 1); for (const [y0, wide, tall] of [[h * 0.3, 27, 26], [h * 0.64, 20, 20]]) { s.part('daub', { bias: -0.06 }).mesh([0, 1, 2, 3].map((r) => Array.from({ length: 7 }, (_, i) => [m - wide / 2 + (i / 6) * wide, y0 + tall - (r / 3) * tall, 5 + sin((r / 3) * 3.1) * 5])), { open: true }); s.part('umber').limb([m - wide * 0.56, y0 + tall, 4], 0.8, [m + wide * 0.56, y0 + tall, 4], 0.8); } }
    for (const m of [-38, 38]) s.stroke([[m, 14, 2], [14, 96, 2]], 'umber', 1, { wide: 1 });
  }, { scale: k, yaw: 0.35, pitch: 0.1, light: [0.2, 0.4, 0.6] });
  ship(456, 252, 1.25);
  ship(560, 208, 0.5);
  lay(b, renderProp('crates', { turn: -FRONT }), 92, 334, glow);
  lay(b, renderProp('barrels', { turn: -FRONT }), 556, 338, glow);
  lay(b, renderProp('lamp', { turn: -FRONT, size: 1.2, dark: true }), 306, 330, glow);
  warmth(b, 306, 256, 90, 0.8);
  return b;
}

/**
 * A room looked into from its door: a far wall, two rows of columns, a paved floor. `wall`, `floor` and `cloth` are ramps;
 * `glass` gives the colour of a window's pane at (u, v) from its middle.
 */
function room({ wall, floor: ground, cloth, glass, round: rose = false, hangings = [] }) {
  const back = { x0: 176, x1: 464, y0: 34, y1: 226 }, mid = 320, eye = 128;
  return paint((x, y, X, Y) => {
    const grit = noise(X / 3, Y / 3, 40) - 0.5, side = abs(x - mid);
    if (x > back.x0 && x < back.x1 && y > back.y0 && y < back.y1) {
      if (rose) { const d = hypot(x - mid, y - 92); if (d < 42) { const a = Math.atan2(y - 92, x - mid), rib = abs(sin(a * 6)) * d < 1.6 || abs(d - 16) < 1.3 || d > 39; return rib ? step(G[wall], 1, X, Y) : glass(d / 40, a, X, Y); } if (d < 47) return step(G[wall], 5, X, Y); }
      for (const at of hangings) {
        // Heavy cloth: folds that swing towards the foot, a gold hem, a worn crown, and moth holes at the edge.
        const u = x - mid - at, down = (y - 42) / 116, hem = 1 - abs(u) / 21 * 0.1 + (noise(x / 2.4, 1, 57) - 0.5) * 0.05;
        if (abs(u) > 21 + (noise(y / 3, at, 58) - 0.5) * 2.4 || down < 0 || down > hem) continue;
        const fold = sin(u * 0.62 + sin(y * 0.03) * 1.6) * (0.5 + down * 0.8), l = 2.1 + fold + grit * 1.2 - down * 0.5 - (u / 21) * 0.4;
        const sign = (abs(u) < 11 && abs(y - 96 - (abs(u) % 7.4) * -1.1) < 4 && y > 90) || (abs(u) < 11 && y > 100 && y < 104);
        if (sign || abs(u) > 18.6 || down > hem - 0.035) return step(G.dune, l + 0.7 + (hash2(X >> 1, Y >> 1, 59) - 0.7) * 1.5, X, Y);
        return pack(RAMPS.blood[clip(round(l * 0.8), 0, 3)]);
      }
      if (hangings.some((at) => abs(x - mid - at) < 27 && x - mid > at && y > 44 && y < 160)) return step(G[wall], 1.6 + grit, X, Y); // their shadow
      const m = abs(((x - mid + 480) % 60) - 30), n = floor((x - mid + 480) / 60);
      if ((!rose || side > 60) && side > 34 && m < 10 && y > 66 - sqrt(max(0, 100 - m * m)) && y < 150) return m > 8.4 || m < 0.9 || (y - 60) % 18 < 1.2 ? step(G[wall], 1, X, Y) : glass((y - 60) / 90, n, X, Y);
      const r = floor(y / 11), off = x + (r & 1) * 12, joint = y % 11 < 1 || off % 24 < 1;
      return step(G[wall], 2.7 + (y / back.y1) * 0.5 - (joint ? 1.2 : 0) + (hash2(floor(off / 24), r, 41) - 0.5) * 0.9 + grit * 0.9, X, Y);
    }
    // Floor, side walls and vault run to one point.
    const down = (y - eye) / (back.y1 - eye), out = side / ((back.x1 - back.x0) / 2);
    if (down > out && y > eye) {
      const z = 1 / down, u = ((x - mid) * z) / 34, v = z * 9.5, i = floor(u + 100), j = floor(v), a = u + 100 - i, c = v - j;
      if (cloth && abs(u) < 1.15) return abs(u) > 1.02 ? step(G.dune, 4.2 + grit * 2, X, Y) : pack(RAMPS[cloth][clip(round(2.1 + grit * 1.8 + (abs(((v * 2) % 2) - 1) + abs(u) < 0.62 ? 0.8 : 0) - down * 0.2), 1, 4)]);
      return step(G[ground], 4.3 - out * 0.7 - (a < 0.03 || c < 0.05 ? 1.7 : 0) + (hash2(i, j, 42) - 0.5) * 1.6 + grit * 1.2 + max(0, 0.5 - abs(u) * 0.2), X, Y);
    }
    if (y < eye && (eye - y) / (eye - back.y0) > out) { const v = 14 * (eye - back.y0) / (eye - y); return step(G[wall], 1.3 + (v % 2 < 0.34 ? 1.4 : 0) + grit * 0.7 - out * 0.4, X, Y); }
    const z = 1 / out, v = z * 13, h = ((y - eye) * z) / 11, joint = ((h % 1) + 1) % 1 < 0.08 || (v + (floor(h) & 1) * 0.5) % 1 < 0.06;
    return step(G[wall], 2 - (joint ? 1 : 0) + grit * 0.9 + (hash2(floor(v), floor(h), 43) - 0.5) * 0.7, X, Y);
  });
}
/** Columns in pairs, the far ones first. */
function columns(b, ramp, list) {
  for (const [x, foot, r, top] of list) for (const side of [-1, 1]) {
    const cx = 320 + side * x;
    for (let Y = max(0, round((foot - top) * D)); Y < min(b.h, (foot + r * 0.4) * D); Y++) for (let X = round((cx - r * 1.5) * D); X <= (cx + r * 1.5) * D; X++) {
      const y = foot - Y / D, base = y < r * 0.8 ? 1.4 : y < r * 1.2 ? 1.2 : 1, u = (X / D - cx) / (r * base);
      if (abs(u) > 1 || X < 0 || X >= b.w || Y / D > foot + r * 0.3 * sqrt(1 - u * u)) continue;
      const flute = sin(u * 13) * 0.35, lit = -side * u; // each row is lit from the middle of the room
      b.px[Y * b.w + X] = abs(u) > 0.96 ? step(G[ramp], 0, X, Y) : step(G[ramp], 3 + lit * 2 - u * u * 1.4 + flute + (noise(X / 4, Y / 9, 44) - 0.5) * 1.4 - (floor(y / (r * 2.4)) !== floor((y + 0.8) / (r * 2.4)) ? 1.3 : 0), X, Y);
    }
  }
}
function throne() {
  const b = room({ wall: 'scree', floor: 'scree', cloth: 'blood', hangings: [-89, 89], glass: (v, n, X, Y) => step(G.drift, 2.4 + hash2(X >> 3, Y >> 3, 45) * 2 - v, X, Y) });
  model(b, 320, 226, (s) => { for (let i = 0; i < 4; i++) stonework(s, [0, i * 5, -i * 6], [150 - i * 24, 5, 44 - i * 6], { ramp: 'gloom', step: 5, long: 13, bias: -0.06 }); }, { pitch: 0.16 });
  // The seat is carved from one dark block: posts like towers, a pointed back, wings of the raven, and cushions worn dull.
  const seat = { bmp: new Bitmap(120 * D, 150 * D, D), ax: 60, ay: 130 };
  model(seat.bmp, seat.ax, seat.ay, (s) => {
    const post = (x, z, h, r) => s.part('gloom', { bias: 0.12 }).loft([{ y: h + r * 4, x, z, rx: 0.2 }, { y: h, x, z, rx: r * 1.3 }, { y: h - 2, x, z, rx: r }, { y: 5, x, z, rx: r }, { y: 0, x, z, rx: r * 1.5 }], { seg: 6, flat: true });
    s.part('gloom', { bias: 0.02 }).plate([[-19, 0], [-19, 66], [-9, 80], [0, 98], [9, 80], [19, 66], [19, 0]], { thick: 5 });
    s.part('gloom', { bias: 0.16 }).plate([[-15, 62], [-8, 74], [0, 88], [8, 74], [15, 62], [11, 60], [0, 72], [-11, 60]], { thick: 2, z: 5 });
    for (const d of [-1, 1]) for (let i = 0; i < 6; i++) s.part('raven', { bias: 0.02 }).plate([[d * 17, 50 + i * 4], [d * (43 - i * 3), 58 + i * 9], [d * (39 - i * 3), 51 + i * 8], [d * 17, 44 + i * 4]], { thick: 1.4, z: -2 + i * 0.5 });
    for (const x of [-19, 19]) post(x, 2, 70, 3.2);
    s.part('blood', { bias: -0.12 }).plate([[-12, 20], [-12, 54], [0, 66], [12, 54], [12, 20]], { thick: 2, z: 5 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3 - (j & 1); i++) s.part('bronze', { metal: true }).ball(-7 + i * 7 + (j & 1) * 3.5, 28 + j * 8, 7.4, 0.9);
    s.part('bronze', { metal: true }).ball(0, 75, 8, 2.6).ball(-5, 69, 8, 1.2).ball(5, 69, 8, 1.2);
    stonework(s, [0, 0, 11], [35, 15, 20], { ramp: 'gloom', step: 5, long: 12, bias: 0.08 });
    s.part('blood', { bias: -0.08 }).ball(0, 16, 11, 14, 3, 9);
    for (const x of [-19, 19]) { box(s, 'gloom', [x, 0, 11], [6, 25, 21], { bias: 0.1 }); box(s, 'gloom', [x, 25, 11], [8, 3, 24], { bias: 0.2 }); post(x, 22, 25, 2.6); s.part('bronze', { metal: true }).ball(x, 30, 24, 2.6); }
  }, { pitch: 0.16, side: 'enemy' });
  lay(b, worn(seat, 0.7), 320, 207, [0.84, 0.74, 0.74]);
  columns(b, 'scree', [[170, 244, 9, 210], [212, 276, 13, 290], [276, 330, 20, 340]]);
  for (const [x, y, k] of [[214, 248, 0.8], [426, 248, 0.8], [136, 318, 1.3], [504, 318, 1.3]]) { lay(b, renderProp('brazier', { turn: -FRONT, size: k, dark: true }), x, y, [0.9, 0.86, 0.84]); warmth(b, x, y - 50 * k, 96 * k); }
  return b;
}
function temple() {
  const b = room({ wall: 'ash', floor: 'ash', round: true, glass: (v, n, X, Y) => { const k = hash2(floor(v * 5), floor(n * 3 + 20), 46); return step(k > 0.62 ? G.dune : k > 0.34 ? G.lagoon : G.drift, 4.6 + hash2(X >> 2, Y >> 2, 47) * 1.6, X, Y); } });
  model(b, 320, 232, (s) => {
    for (let i = 0; i < 3; i++) box(s, 'hewn', [0, i * 5, -i * 5], [130 - i * 22, 5, 40 - i * 6], { bias: 0.1 });
    box(s, 'hewn', [0, 15, -12], [58, 22, 14], { bias: 0.14 });
    box(s, 'daub', [0, 37, -12], [62, 2.4, 17], { bias: 0.1 });
    for (const x of [-22, -11, 11, 22]) { s.part('daub').limb([x, 39, -10], 1.6, [x, 49 + abs(x) * 0.2, -10], 1.5); s.part('fire', { glow: 0.95, line: false }).ball(x, 53 + abs(x) * 0.2, -10, 1.6, 3, 1.4); }
    s.part('bronze', { metal: true }).limb([0, 39, -12], 1.4, [0, 58, -12], 1.2).ball(0, 63, -12, 5.4, 5.4, 1.6);
    pane(s, [0, 26, -4], 1);
  }, { pitch: 0.16 });
  // Shafts of light from the round window.
  for (let Y = 70 * D; Y < b.h; Y++) for (let X = 0; X < b.w; X++) {
    const x = X / D, y = Y / D, t = (y - 92) / 268, c = 320 - t * 74, wide = 34 + t * 74, d = abs(x - c) / wide;
    if (t < 0.1 || d > 1) continue;
    const beam = noise(((x - c) / wide) * 5 + 9, 2, 48), k = round(clip((beam - 0.36) * (1 - d) * (1 - t * 0.55), 0, 0.3) * 24 + (B[(Y & 3) * 4 + (X & 3)] / 15 - 0.5) * 0.8) / 24, i = Y * b.w + X, p = b.px[i];
    if (k > 0) b.px[i] = (0xff000000 | (min(255, ((p >> 16) & 255) + 110 * k) << 16) | (min(255, ((p >> 8) & 255) + 170 * k) << 8) | min(255, (p & 255) + 205 * k)) >>> 0;
  }
  columns(b, 'ash', [[168, 244, 9, 210], [210, 276, 13, 290], [274, 330, 20, 340]]);
  warmth(b, 320, 182, 84, 0.7);
  return b;
}

const VIEWS = { sky_blue: () => sky('blue'), sky_sunset: () => sky('sunset'), sky_blood: () => sky('blood'), throne_room: throne, temple_inside: temple, harbour, road };
export const VIEW_IDS = Object.keys(VIEWS);
/** One of `VIEW_IDS`, as large as the screen. */
export const renderView = (id) => ({ bmp: VIEWS[id](), ax: 0, ay: 0 });
/** Brings a bright picture into the mood of the land: quieter colours, darker towards the edges. */
export function settle(bmp, keep = 0.72, [r, g, b] = [0.94, 0.9, 0.84]) {
  const { w, h, px } = bmp;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = px[y * w + x], R = c & 255, Q = (c >> 8) & 255, U = (c >> 16) & 255, l = R * 0.3 + Q * 0.5 + U * 0.2, far = hypot((x / w - 0.5) * 1.5, (y / h - 0.5) * 1.5), k = 1 - max(0, far - 0.5) * 0.7;
    px[y * w + x] = (0xff000000 | (min(255, (l + (U - l) * keep) * b * k) << 16) | (min(255, (l + (Q - l) * keep) * g * k) << 8) | min(255, (l + (R - l) * keep) * r * k)) >>> 0;
  }
  return bmp;
}
