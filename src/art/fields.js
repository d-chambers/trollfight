// Battle grounds: a high shelf of land, seen at the angle of the figures, with a misty valley far below it. The two sides
// face each other along the diagonal, so the lower left and upper right corners stay free for the readouts.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { RAMPS, pack } from './palette.js';
import { FRONT, PITCH } from './solid.js';
import { GROUND, groundId } from './land.js';
import { renderStanding } from './standing.js';

const W = 640, H = 360, S = Math.sin(FRONT), C = Math.cos(FRONT), P = Math.sin(PITCH), MID = [320, 198];
export const FIELD_IDS = Object.keys(GROUND);
export const TIMES = ['day', 'dusk', 'night'];
/** A place on the ground: `u` along the way the enemy faces, `v` to their left. */
const spot = (u, v) => ({ x: MID[0] + S * u + C * v, y: MID[1] + (C * u - S * v) * P });
/**
 * Where a unit stands: `row` 0 front, 1 back; `col` 0 to 2 as the side itself sees them, left to right; a large unit takes
 * the middle of `col` and `col` + 1.
 */
export function fieldSpot(side, row, col, large = false) {
  const own = side === 'player', c = col + (large ? 0.5 : 0) - 1, u = 78 + row * 84, p = spot(own ? u : -u, c * 74 * (own ? 1 : -1)); return { x: Math.round(p.x), y: Math.round(p.y) };
}
const N = 512;
let banks = null; // two tiling blocks of noise, made once
function noises() {
  if (banks) return banks;
  const make = (cell, seed, oct) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0, k = 0.5, t = 0, c = cell; for (let i = 0; i < oct; i++) { const m = N / c, X = x / c, Y = y / c, p = Math.floor(X), q = Math.floor(Y), u = X - p, v = Y - q, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (g, j) => hash2(g % m, j % m, seed + i); a += ((h(p, q) * (1 - e) + h(p + 1, q) * e) * (1 - f) + (h(p, q + 1) * (1 - e) + h(p + 1, q + 1) * e) * f) * k; t += k; k *= 0.5; c = Math.max(2, c / 2); } o[y * N + x] = a / t; } return o; };
  return (banks = [make(128, 3, 6), make(16, 9, 3)]);
}
const B8 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

// What grows or lies on each ground: [picture, u, v, scale]. The middle is left to the fighters.
const far = 205, near = -205;
const DRESS = {
  plain: [['tree0', -150, far - 5, 2.6], ['tree1', -30, far + 5, 2.8], ['tree0', -330, 60, 2.6], ['rocks', 250, near + 40, 1.7]],
  forest: [['tree1', -300, 150, 3.2], ['tree2', -215, far - 5, 3.3], ['tree0', -120, far, 3], ['tree3', -30, far + 8, 3.3], ['tree1', 60, far + 10, 3], ['tree2', -360, 40, 3.3], ['tree0', -350, -60, 3], ['tree3', -290, -170, 3], ['tree1', 330, near + 20, 2.8]],
  hill: [['hill0', -110, far + 5, 3], ['rocks', 20, far - 10, 2.6], ['hill1', -330, 80, 3], ['rocks', 260, near + 40, 2.2]],
  waste: [['deadtree', -120, far - 15, 2.8], ['rocks', 10, far - 10, 2.4], ['ruin', -315, 70, 2.4], ['rocks', 260, near + 35, 2]],
  desert: [['rocks', -140, far - 10, 2.6], ['cactus', -20, far - 10, 2.4], ['cactus', -300, 90, 2.4], ['ruin', -330, -30, 2.2]],
  swamp: [['deadtree', -160, far - 10, 2.8], ['reeds', -60, far - 15, 2.4], ['reeds', 40, far - 10, 2.4], ['deadtree', -330, 50, 2.6], ['reeds', -270, -150, 2.4], ['reeds', 270, near + 40, 2.4]],
  snow: [['snowtree1', -140, far - 5, 2.6], ['snowtree0', -330, 60, 2.6], ['rocks', 30, far - 12, 2]],
  snow_forest: [['snowtree0', -300, 150, 3], ['snowtree1', -210, far - 5, 3.2], ['snowtree0', -110, far, 3], ['snowtree1', -20, far + 6, 3.2], ['snowtree0', -360, 40, 3], ['snowtree1', -330, -80, 3], ['snowtree0', 330, near + 20, 2.6]],
  snow_hill: [['snowhill0', -110, far + 5, 3], ['snowtree1', 30, far, 2.6], ['snowhill1', -330, 70, 3]], snow_peak: [['snowmount1', -110, far + 15, 2.8], ['snowmount0', -350, 60, 2.8], ['rocks', 40, far - 5, 2.6]],
  volcano: [['mount2', -120, far + 15, 2.8], ['rocks', 30, far - 5, 2.6], ['mount1', -350, 60, 2.8]], cliff: [['mount2', -110, far + 15, 3], ['mount1', -350, 50, 2.8], ['rocks', 40, far - 5, 2.6], ['rocks', 260, near + 35, 2.2]],
  road: [['tree0', -170, far - 5, 2.6], ['rocks', -10, far - 10, 1.8], ['tree1', -340, 110, 2.6]], snow_road: [['snowtree1', -150, far - 5, 2.6], ['snowtree0', -340, 90, 2.6]],
  town: [['town', -210, far - 10, 3], ['town', 10, far + 30, 3]], wall: [['walltower', -130, far, 3.4], ['wallx', -60, far, 3.4], ['walltower', 20, far, 3.4], ['walltower', -340, 60, 3.4]],
  shallows: [['reeds', -130, far - 15, 2.2], ['rocks', 10, far - 12, 2.2], ['rocks', -310, 70, 2]], reef: [['rocks', -130, far - 15, 2.8], ['rocks', 20, far - 12, 2.4], ['rocks', -310, 70, 2.6], ['rocks', 260, near + 35, 2.2]], deep: [], sky: [],
};
const GRADE = { day: [[1, 1, 1], [0, 0, 0]], dusk: [[1, 0.84, 0.74], [16, 0, 20]], night: [[0.44, 0.52, 0.74], [4, 7, 20]] };
const FARLAND = { day: ['46688c', '6b8fa6', '9dbcc0', 'd8e4dc'], dusk: ['4c3a68', '8a5878', 'd08c78', 'f6cf9c'], night: ['0e1430', '1a2448', '2e3d6a', '5a6c98'] };

/** One battle ground, as wide as the screen. `time` is day, dusk or night. */
export function renderField(id, time = 'day') {
  const g = GROUND[id] ? id : groundId(id), def = GROUND[g], bmp = new Bitmap(W * D, H * D, D), [big, fine] = noises(), at = (b, x, y) => b[((y | 0) & 511) * N + ((x | 0) & 511)];
  const smooth = (b, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(b, i, j) * (1 - u) + at(b, i + 1, j) * u) * (1 - v) + (at(b, i, j + 1) * (1 - u) + at(b, i + 1, j + 1) * u) * v; };
  const ramp = (n) => RAMPS[n].map((c) => pack(c)), own = ramp(def.ramp[0]), rock = ramp(g.startsWith('snow') ? 'slate' : g === 'volcano' ? 'ember' : 'rock'), leaf = ramp('leaf'), earth = ramp('earth'), moor = ramp('moor'), snow = ramp('snow'), stone = ramp('stone'), mud = ramp('teal'), fire = ramp('fire'), sand = ramp('sand'), foam = pack('d8ece0');
  const farC = FARLAND[time].map((c) => pack(c)), [mul, add] = GRADE[time], paved = g === 'town' || g === 'wall', way = g === 'road' || g === 'snow_road', wet = !!def.wet, base = way ? (g === 'road' ? ramp('grass') : snow) : own, [, lo, hi] = def.ramp;
  const grade = (c) => ((255 << 24) | (cl(((c >> 16) & 255) * mul[2] + add[2], 0, 255) << 16) | (cl(((c >> 8) & 255) * mul[1] + add[1], 0, 255) << 8) | cl((c & 255) * mul[0] + add[0], 0, 255)) >>> 0;
  const EDGE = 246, DROP = 54;
  const height = (x, z) => smooth(big, x * 0.42 + 40, z * 0.42) * 34 * (def.rough + 0.25) + smooth(fine, x * 0.5, z * 0.5) * 3.4;
  for (let Y = 0; Y < H * D; Y++) for (let X = 0; X < W * D; X++) {
    const sx = X / D - MID[0], sy = Y / D - MID[1], z = sy / P, v = sx * C - z * S, dith = B8[(Y & 3) * 4 + (X & 3)] / 15 - 0.5, i = Y * W * D + X;
    const u = sx * S + z * C, rag = (smooth(big, u * 0.55 + 300, 7) - 0.5) * 66 + (at(fine, u * 1.2, 40) - 0.5) * 10, over = Math.abs(v) - EDGE - rag;
    let c;
    if (over < 0) {
      const f1 = at(fine, sx * 1.3 + 200, z * 0.62), f2 = at(fine, X * 0.9, Y * 1.7), b1 = smooth(big, sx * 0.6, z * 0.5), slope = (height(sx + 1.4, z) - height(sx - 1.4, z)) * 0.55 + (height(sx, z + 2) - height(sx, z - 2)) * 0.5;
      let t = (lo + hi) / 2 + (b1 - 0.5) * 2 + dith * 0.6;
      if (wet) {
        const rip = at(fine, sx * 0.45, z * 0.75) + (smooth(big, sx * 0.9, z) - 0.5) * 0.5; t += (rip - 0.5) * 1.4 + (g === 'sky' ? (b1 - 0.4) * 5 : 0); c = (g === 'sky' ? ramp0(own, snow, t) : own)[cl(Math.round(t), 1, g === 'deep' ? 3 : 4)]; if (rip > 0.76 && g !== 'sky') c = own[g === 'deep' ? 3 : 5]; if (g === 'reef' && b1 > 0.56) c = rock[cl(Math.round(2 + (f1 - 0.4) * 4), 1, 4)];
      } else if (paved) {
        const q = g === 'town' ? 30 : 38, k = Math.floor(u / q), vv = v + (k & 1 ? q * 0.6 : 0), m = Math.floor(vv / (q * 1.2)), pu = u - k * q, pv = vv - m * q * 1.2, tone = hash2(k, m, 5); t = 3.1 + (tone - 0.5) * 1.5 + (f1 - 0.5) * 1 + (b1 - 0.5) * 1.6; if (pu < 2.2 || pv < 2.2) t -= 1.8; else if (pu < 4.4 || pv < 4) t += 0.6; c = stone[cl(Math.round(t), 1, 5)]; if ((pu < 3 || pv < 3) && b1 > 0.55) c = leaf[2 + (f2 > 0.5)];
      } else {
        t += slope + (f1 - 0.5) * 1.5; c = base[cl(Math.round(t), 1, 5)];
        if (g === 'plain' || g === 'hill' || g === 'forest' || g === 'road') { if (b1 > 0.55 && f1 > 0.48) c = leaf[cl(Math.round(t), 1, 4)]; if (g === 'forest' && f1 > 0.7) c = ramp1(moor, t); else if (f2 > 0.86 && f1 > 0.4) c = base[5]; }
        if (g === 'swamp' && b1 > 0.52) c = mud[cl(Math.round(1.6 + (at(fine, sx * 0.4, z * 0.8) - 0.3) * 4), 1, 4)]; if (g === 'desert' && Math.sin(z * 0.1 + smooth(big, sx, z) * 14) > 0.86) c = own[3];
        if (g === 'volcano') { const cr = Math.abs(smooth(big, sx * 0.8, z * 0.8) - 0.5); if (cr < 0.006) c = fire[4]; else if (cr < 0.014) c = fire[2]; } if ((g === 'snow_peak' || g === 'snow_hill') && slope < -1) c = rock[3]; if (g === 'waste' && b1 < 0.42 && f1 > 0.5) c = rock[3];
        if (way) { const d = Math.abs(v + (smooth(big, u * 0.5, 90) - 0.5) * 90); if (d < 62 + (f1 - 0.5) * 16) c = earth[cl(Math.round(3.6 + (f1 - 0.5) * 2 + (b1 - 0.5) * 1.6 - (Math.abs(Math.abs(d) - 30) < 6 ? 0.8 : 0) - (d > 54 ? 1 : 0)), 1, 5)]; }
      }
      if (over > -7 - f1 * 5 && !wet) c = base[v > 0 ? 4 : 5];
    } else {
      // Below the near edge, the face of the shelf; beyond it, the valley.
      const down = v < 0 ? over * S * P * 1.62 : 1e9, deep = DROP + (at(fine, X * 0.35, 90) - 0.5) * 44;
      if (down < deep && v < 0) { const col = at(fine, X * 0.7, Y * 0.16 + 60), st = at(fine, X * 0.22, Y * 1.1); c = wet && g !== 'reef' ? (g === 'sky' ? snow : own)[cl(Math.round(3.6 - down * 0.03 + (col - 0.5) * 4), 1, 5)] : down < 5 + f(Y, X) && !paved ? earth[2] : rock[cl(Math.round(3.4 + (col - 0.5) * 4.4 + (st > 0.6 ? 0.6 : 0) - down * 0.034), 0, 5)]; if (wet && g !== 'sky' && down < 3) c = foam; const fog = (down - deep + 26) / 26 + dith; if (fog > 0.4) c = 0; }
      if (!c) { const Yk = (sy + 180) / 360, cloud = smooth(big, sx * 0.5 + 100, sy * 1.5) * 0.65 + smooth(big, sx * 1.2, sy * 3 + 200) * 0.35, t = (v < 0 ? 0.6 + (Yk - 0.5) * 0.9 : 1.1 + Yk * 1.6) + (cloud - 0.45) * 6 + dith * 0.8; bmp.px[i] = farC[cl(Math.round(t), 0, 3)]; continue; }
    }
    bmp.px[i] = grade(c);
  }
  function f(a, b) { return at(fine, b * 0.5, a * 0.1) * 5; }
  for (const [pic, u, v, k] of [...(DRESS[g] || [])].sort((a, b) => (C * a[1] - S * a[2]) - (C * b[1] - S * b[2]))) {
    const r = renderStanding(pic, { scale: k }), q = spot(u, v), x0 = Math.round((q.x - r.ax) * D), y0 = Math.round((q.y - r.ay) * D);
    for (let y = 0; y < r.bmp.h; y++) for (let x = 0; x < r.bmp.w; x++) { const c = r.bmp.px[y * r.bmp.w + x], a = c >>> 24; if (!a || x0 + x < 0 || y0 + y < 0 || x0 + x >= W * D || y0 + y >= H * D) continue; const i = (y0 + y) * W * D + x0 + x; if (a === 255) bmp.px[i] = grade(c); else { const d = bmp.px[i], q2 = 1 - a / 255; bmp.px[i] = ((255 << 24) | ((((d >> 16) & 255) * q2) << 16) | ((((d >> 8) & 255) * q2) << 8) | ((d & 255) * q2)) >>> 0; } }
  }
  return { bmp, ax: 0, ay: 0 };
}
const ramp0 = (own, snow, t) => (t > 2.4 ? snow : own), ramp1 = (earth, t) => earth[cl(Math.round(t), 1, 4)];
