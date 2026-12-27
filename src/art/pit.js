// The last battle ground: what is left of a floor over the pit where the god beneath was shut in. Its paving breaks off all
// round; fire glows up from the depth behind him and a cold violet light from the rest of it, and above there is only dark.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { LAND, LAND_NAMES } from './palette.js';
import { FRONT, PITCH } from './solid.js';
import { fork } from './growth.js';
import { renderProp } from './props.js';

const { abs, ceil, cos, exp, floor, hypot, max, min, round, sin, PI } = Math;
const W = 640, H = 360, S = sin(FRONT), C = cos(FRONT), P = sin(PITCH), G = Object.fromEntries(LAND_NAMES.map((name, i) => [name, LAND[i]]));
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clip = (v, a, b) => (v < a ? a : v > b ? b : v), rgb = (h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16));
const noise = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v); return (hash2(i, j, s) * (1 - e) + hash2(i + 1, j, s) * e) * (1 - f) + (hash2(i, j + 1, s) * (1 - e) + hash2(i + 1, j + 1, s) * e) * f; };
const rough = (x, y, s) => noise(x, y, s) * 0.55 + noise(x * 1.7 - y * 1.2, x * 1.2 + y * 1.7, s + 1) * 0.29 + noise(x * 4.1, y * 4.3, s + 2) * 0.16;
const FIRE = ['07040a', '1d0810', '46101a', '7e1f1c', 'b8451f', 'e58a3c', 'f8c878'].map(rgb), COLD = ['07050c', '120e22', '251c42', '40326a', '655092', '9a86bc', 'cfc0dc'].map(rgb);
const pack = (c) => (0xff000000 | (clip(c[2], 0, 255) << 16) | (clip(c[1], 0, 255) << 8) | clip(c[0], 0, 255)) >>> 0;
/** The floor: how far it reaches, in the space of the ground, and the size of its stones. */
const FLOOR = { back: -254, front: 330, side: 148 }, SLAB = 38, THICK = 30;
/** What is left of the temple: groups of columns at the rim, [u, v, size]. */
const COLUMNS = [[-150, 150, 0.95], [66, 146, 0.8], [-60, -138, 0.7]];
/** Whether the stone in course k, place m, is still there. The middle, where the fighters stand, always is, and so is what carries a column. */
function lies(k, m) {
  const u = (k + 0.5) * SLAB, v = (m + 0.5) * SLAB * 1.2 - (k & 1 ? SLAB * 0.6 : 0);
  if (COLUMNS.some(([a, b, size]) => hypot(u - a, v - b) < 62 * size)) return true;
  return max(FLOOR.back - u, u - FLOOR.front, abs(v) - FLOOR.side) + (hash2(k, m, 71) - 0.5) * 52 < 0;
}
/** How much of the light at a place on the screen is fire: all of it behind the god, none in the far corners. */
const heat = (x, y) => clip(1.25 - hypot((x - 205) / 330, (y - 60) / 210), 0, 1);

export function renderPit() {
  const b = new Bitmap(W * D, H * D, D), { w, h, px } = b, last = new Float32Array(w).fill(-1e4), over = new Uint8Array(w * h); // 1 where there is floor, 2 its broken side
  const mix = (warm, l, dith) => { const t = clip(round((l + dith * 0.34) * 3) / 3, 0, 5.99), i = floor(t), f = t - i; return [0, 1, 2].map((c) => (FIRE[i][c] + (FIRE[i + 1][c] - FIRE[i][c]) * f) * warm + (COLD[i][c] + (COLD[i + 1][c] - COLD[i][c]) * f) * (1 - warm)); };
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const o = Y * w + X, x = X / D, y = Y / D, sx = x - 320, z = (y - 198) / P, dith = B[(Y & 3) * 4 + (X & 3)] / 15 - 0.5, grit = noise(X / 2.2, Y / 2, 72) - 0.5;
    const chip = (noise(x / 5, y / 4, 73) - 0.5) * 5 + grit * 2, u = sx * S + z * C + chip, v = sx * C - z * S + chip, warm = heat(x, y);
    const k = floor(u / SLAB), along = v + (k & 1 ? SLAB * 0.6 : 0), m = floor(along / (SLAB * 1.2));
    if (lies(k, m)) {
      last[X] = Y; over[o] = 1;
      const pu = u - k * SLAB, pv = along - m * SLAB * 1.2, wide = SLAB * 1.2, worn = hash2(k, m, 74), patch = rough(x / 60, y / 34, 75) - 0.5;
      // The nearest stone that is missing lights this one from its side.
      let edge = 99;
      if (!lies(k - 1, m) && !lies(k - 1, m + 1)) edge = min(edge, pu); if (!lies(k + 1, m)) edge = min(edge, SLAB - pu);
      if (!lies(k, m - 1)) edge = min(edge, pv); if (!lies(k, m + 1)) edge = min(edge, wide - pv);
      const gap = min(pu, pv), split = worn > 0.7 && abs(pu - SLAB / 2 + (noise(v / 7, k * 9, 76) - 0.5) * 24) < 0.8, rim = max(0, abs(v) - 96) * 0.012 + max(0, abs(u) - 200) * 0.006;
      const l = 3.7 + patch * 2.6 + (worn - 0.5) * 1.1 + grit * 1.8 + dith * 0.5 - rim - (gap < 1.7 || split ? 1.9 : 0) + (gap >= 1.7 && gap < 3.2 ? 0.7 : 0);
      let c = G[worn > 0.8 ? 'cinder' : 'scree'][clip(round(l), 0, 7)];
      const glow = exp(-edge / 9) * 0.85 + exp(-edge / 1.6) * 0.5 + (gap < 1.7 || split ? max(0, abs(v) - 60) / 120 : 0) * 0.5, lamp = warm > 0.45 ? FIRE[4] : COLD[4], q = clip(round((glow + dith * 0.08) * 9) / 9, 0, 1) * (0.35 + warm * 0.4);
      if (q > 0) c = pack([c & 255, (c >> 8) & 255, (c >> 16) & 255].map((a, i) => a + lamp[i] * q));
      px[o] = c;
      continue;
    }
    const down = (Y - last[X]) / D, thick = THICK * (0.55 + noise(x / 9, 3, 77) * 0.9);
    if (down < thick) { // the broken side of the floor, lit from beneath
      over[o] = 2;
      const t = down / thick, bed = noise(x / 14, y / 2.4, 78), l = 1.5 + (bed - 0.5) * 3 + grit * 1.8 + dith * 0.5, stone = G.cinder[clip(round(l + (down < 1.4 ? 1.8 : 0)), 0, 5)], lamp = warm > 0.45 ? FIRE[4] : COLD[4], q = round((t * t * 0.7 + max(0, bed - 0.6) * t) * 8) / 8 * (0.5 + warm * 0.4);
      px[o] = pack([stone & 255, (stone >> 8) & 255, (stone >> 16) & 255].map((a, i) => a + lamp[i] * q));
      continue;
    }
    // The depth: smoke that glows from beneath, brightest behind the god, with the far walls of the cavern against it.
    const V = sx * C - z * S, shore = 300 + (rough(x / 50, 4, 79) - 0.5) * 60, coil = rough(x / 74 + noise(x / 40, y / 30, 80) * 1.6, y / 30 + noise(x / 50, y / 36, 81) * 1.4, 82), veil = rough(x / 30, y / 13, 83);
    if (V > shore) {
      const up = (V - shore) * P * 1.6, col = ((x + 14) % 58 + 58) % 58, n = floor((x + 14) / 58), stump = 60 + hash2(n, 1, 84) * 130, pillar = col < 21 && up < stump + (noise(x / 3, 1, 85) - 0.5) * 14, lit = exp(-up / 42);
      const tone = pillar ? 1.1 + lit * 2.2 - abs(col - 7) * 0.09 + (floor(up / 19) !== floor((up + 1.2) / 19) ? -0.6 : 0) : 0.35 + lit * 1.7 + (noise(x / 8, y / 14, 86) - 0.5) * 1.3;
      px[o] = pack(mix(warm * 0.6, tone + grit * 0.5, dith));
      continue;
    }
    const source = exp(-(((x - 205) / 175) ** 2 + ((y - 74) / 78) ** 2)), pale = 0.9 * exp(-(((x - 70) / 210) ** 2 + ((y - 330) / 120) ** 2)) + 0.8 * exp(-(((x - 470) / 150) ** 2 + ((y - 120) / 70) ** 2));
    px[o] = pack(mix(clip(warm * 1.25 - 0.1, 0, 1), 0.7 + source * 3.1 + pale * 1.6 + (coil - 0.5) * (2.4 + source * 2.2) + (veil - 0.5) * 1.1, dith));
  }
  /** Things that hang or stand in this light: dark, with a rim of it from below. */
  const free = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && !over[Y * w + X];
  const chain = (x0, y0, x1, y1, sag, size) => {
    const n = ceil(hypot(x1 - x0, y1 - y0) / (size * 1.35)), at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sin(t * PI) * sag];
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.5) / n), [p, q] = at((i + 1) / n), a = Math.atan2(q - y, p - x), long = size, wide = i & 1 ? size * 0.22 : size * 0.52, warm = heat(x, y);
      for (let Y = floor((y - long) * D); Y <= (y + long) * D; Y++) for (let X = floor((x - long) * D); X <= (x + long) * D; X++) {
        const dx = X / D - x, dy = Y / D - y, s = (dx * cos(a) + dy * sin(a)) / long, t = (dy * cos(a) - dx * sin(a)) / wide, d = hypot(s, t);
        if (d > 1 || (!(i & 1) && d < 0.52) || !free(X, Y)) continue;
        px[Y * w + X] = pack(mix(warm, 0.5 + (t > 0.35 ? 2.7 : 0) + (noise(X / 2, Y / 2, 87) - 0.5) * 1.2, 0));
      }
    }
  };
  chain(-10, 96, 196, 128, 34, 8); chain(262, 128, 452, -8, 30, 8); chain(110, -10, 214, 128, 14, 6.5); chain(420, 176, 652, 60, 34, 7); chain(-8, 214, 74, 372, -14, 7);
  // Roots of whatever grows above have found their way through the floor and hang into the light.
  const roots = new Bitmap(w, h, D);
  for (let k = 0, X = 24; X < w; X += 34 + floor(hash2(k, 1, 88) * 60), k++) for (let Y = h - 8; Y > 40; Y--) if (over[Y * w + X] === 2 && !over[(Y + 4) * w + X]) { fork(roots, X, Y - 14, PI + (hash2(k, 2, 88) - 0.5) * 0.7, 34 + hash2(k, 3, 88) * 46, 4 + hash2(k, 4, 88) * 3, k + 60, 2, 'cinder', false); break; }
  for (let i = 0; i < px.length; i++) if (roots.px[i] && over[i] !== 1) px[i] = roots.px[i];
  // Sparks on the way up.
  for (let k = 0; k < 150; k++) { const X = floor(hash2(k, 1, 89) * w), Y = floor(hash2(k, 2, 89) * h), warm = heat(X / D, Y / D); if (free(X, Y) && free(X, Y + 2) && hash2(k, 3, 89) < 0.25 + warm) { b.set(X, Y, pack(mix(warm, 5.4, 0))); if (k % 3 === 0) b.set(X, Y + 1, pack(mix(warm, 4, 0))); } }
  // The columns, in the half light.
  for (const [u, v, size] of COLUMNS) {
    const { bmp, ax, ay } = renderProp('columns', { size }), x = 320 + S * u + C * v, y = 198 + (C * u - S * v) * P, X0 = round((x - ax) * D), Y0 = round((y - ay) * D);
    for (let j = 0; j < bmp.h; j++) for (let i = 0; i < bmp.w; i++) {
      const c = bmp.px[j * bmp.w + i], X = X0 + i, Y = Y0 + j;
      if (X < 0 || Y < 0 || X >= w || Y >= h || !(c >>> 24)) continue;
      const o = Y * w + X;
      if (c >>> 24 !== 255) { if (over[o] === 1) { const g = px[o]; px[o] = pack([g & 255, (g >> 8) & 255, (g >> 16) & 255].map((a) => a * 0.6)); } continue; }
      const l = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.5 + ((c >> 16) & 255) * 0.2) / 255, g = G.scree[clip(round(0.6 + l * 4.2 + (noise(X / 3, Y / 5, 90) - 0.5) * 1.6), 0, 5)], q = clip(round((j / bmp.h - 0.35) * 8) / 8, 0, 1) * 0.3, lamp = heat(x, y) > 0.45 ? FIRE[4] : COLD[4];
      px[o] = pack([g & 255, (g >> 8) & 255, (g >> 16) & 255].map((a, n) => a + lamp[n] * q));
    }
  }
  return { bmp: b, ax: 0, ay: 0 };
}
