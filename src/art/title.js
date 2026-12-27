// The title picture and the lettering of Trollfight. The picture: a ledge above a drowned valley at moonrise, a
// company under a blue banner, and far off the Empress's rock, with the ravens coming off it like smoke.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { RAMPS, pack } from './palette.js';
import { ground, model, actor, ridge, raven, badge, glowAt, wave, lay } from './scene.js';
import { renderStanding } from './standing.js';

/** Smooth noise over the plane, 0 to 1. */
const mist = (x, y, seed) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (a, b) => hash2(a, b, seed); return (h(i, j) * (1 - e) + h(i + 1, j) * e) * (1 - f) + (h(i, j + 1) * (1 - e) + h(i + 1, j + 1) * e) * f; };
// The letters of the logo, drawn for it: strokes on a grid one high, thick going down and thin across, with wedges at the
// feet. [width, [x0, y0, x1, y1, half width at the start, at the end], ...].
const A = 0.075, C = 0.036, LETTERS = {
  ' ': [0.3],
  O: [0.72,
    [0.36, 0.03, 0.17, 0.2, C, A], [0.17, 0.2, 0.12, 0.5, A, A], [0.12, 0.5, 0.17, 0.8, A, A], [0.17, 0.8, 0.36, 0.97, A, C],
    [0.36, 0.97, 0.55, 0.8, C, A], [0.55, 0.8, 0.6, 0.5, A, A], [0.6, 0.5, 0.55, 0.2, A, A], [0.55, 0.2, 0.36, 0.03, A, C]],
  L: [0.56,
    [0.13, 0.04, 0.13, 0.96, A, A], [0.01, 0.04, 0.26, 0.04, C, C],
    [0.01, 0.96, 0.53, 0.96, C, C], [0.52, 0.96, 0.54, 0.74, C, 0.012]],
  F: [0.56,
    [0.13, 0.04, 0.13, 0.96, A, A], [0.01, 0.04, 0.53, 0.04, C, C], [0.52, 0.04, 0.52, 0.24, C, 0.012],
    [0.13, 0.48, 0.42, 0.48, C, C], [0.42, 0.38, 0.42, 0.58, 0.02, 0.02], [0.01, 0.96, 0.26, 0.96, C, C]],
  I: [0.3, [0.14, 0.04, 0.14, 0.96, A, A], [0.01, 0.04, 0.27, 0.04, C, C], [0.01, 0.96, 0.27, 0.96, C, C]],
  G: [0.72,
    [0.58, 0.24, 0.57, 0.08, 0.012, 0.03], [0.57, 0.1, 0.36, 0.03, C, C], [0.36, 0.03, 0.17, 0.2, C, A],
    [0.17, 0.2, 0.12, 0.5, A, A], [0.12, 0.5, 0.17, 0.8, A, A], [0.17, 0.8, 0.36, 0.97, A, C],
    [0.36, 0.97, 0.57, 0.9, C, C], [0.57, 0.92, 0.57, 0.56, A, A], [0.42, 0.55, 0.69, 0.55, C, C]],
  T: [0.62, [0.31, 0.04, 0.31, 0.96, A, A], [0.02, 0.05, 0.6, 0.05, C, C], [0.03, 0.05, 0.03, 0.24, C, 0.012], [0.59, 0.05, 0.59, 0.24, C, 0.012], [0.18, 0.96, 0.44, 0.96, C, C]],
  H: [0.72, [0.13, 0.04, 0.13, 0.96, A, A], [0.59, 0.04, 0.59, 0.96, A, A], [0.13, 0.48, 0.59, 0.48, C, C], [0.01, 0.04, 0.25, 0.04, C, C], [0.47, 0.04, 0.71, 0.04, C, C], [0.01, 0.96, 0.25, 0.96, C, C], [0.47, 0.96, 0.71, 0.96, C, C]],
  E: [0.58, [0.13, 0.04, 0.13, 0.96, A, A], [0.01, 0.04, 0.55, 0.04, C, C], [0.13, 0.48, 0.44, 0.48, C, C], [0.01, 0.96, 0.56, 0.96, C, C], [0.54, 0.04, 0.54, 0.22, C, 0.012], [0.44, 0.38, 0.44, 0.58, 0.02, 0.02], [0.55, 0.96, 0.57, 0.76, C, 0.012]],
  R: [0.68, [0.13, 0.04, 0.13, 0.96, A, A], [0.01, 0.04, 0.38, 0.04, C, C], [0.38, 0.04, 0.53, 0.16, C, A], [0.53, 0.16, 0.53, 0.34, A, A], [0.53, 0.34, 0.38, 0.48, A, C], [0.38, 0.48, 0.13, 0.48, C, C], [0.34, 0.5, 0.6, 0.94, 0.05, A], [0.01, 0.96, 0.26, 0.96, C, C], [0.58, 0.95, 0.7, 0.96, C, C]],
  A: [0.74, [0.36, 0.02, 0.12, 0.96, 0.03, C], [0.36, 0.02, 0.61, 0.96, 0.05, A], [0.2, 0.62, 0.52, 0.62, C, C], [0.01, 0.96, 0.23, 0.96, C, C], [0.48, 0.96, 0.73, 0.96, C, C]],
  V: [0.74, [0.13, 0.04, 0.38, 0.98, A, 0.05], [0.62, 0.04, 0.38, 0.98, C, 0.03], [0.01, 0.04, 0.26, 0.04, C, C], [0.51, 0.04, 0.73, 0.04, C, C]],
  N: [0.76, [0.14, 0.04, 0.14, 0.96, C, C], [0.14, 0.04, 0.62, 0.96, A, A], [0.62, 0.04, 0.62, 0.96, C, C], [0.01, 0.04, 0.16, 0.04, C, C], [0.51, 0.04, 0.74, 0.04, C, C], [0.02, 0.96, 0.26, 0.96, C, C]],
  M: [0.92, [0.14, 0.04, 0.14, 0.96, C, C], [0.16, 0.04, 0.45, 0.8, A, 0.05], [0.75, 0.04, 0.45, 0.8, C, 0.03], [0.77, 0.04, 0.77, 0.96, A, A], [0.02, 0.04, 0.17, 0.04, C, C], [0.74, 0.04, 0.9, 0.04, C, C], [0.02, 0.96, 0.26, 0.96, C, C], [0.65, 0.96, 0.9, 0.96, C, C]],
  P: [0.62, [0.13, 0.04, 0.13, 0.96, A, A], [0.01, 0.04, 0.38, 0.04, C, C], [0.38, 0.04, 0.54, 0.18, C, A], [0.54, 0.18, 0.54, 0.38, A, A], [0.54, 0.38, 0.38, 0.54, A, C], [0.38, 0.54, 0.13, 0.54, C, C], [0.01, 0.96, 0.26, 0.96, C, C]],
  S: [0.56, [0.5, 0.22, 0.49, 0.06, 0.012, 0.03], [0.49, 0.08, 0.28, 0.03, C, C], [0.28, 0.03, 0.09, 0.15, C, A], [0.09, 0.15, 0.11, 0.32, A, A], [0.11, 0.32, 0.46, 0.64, A, A], [0.46, 0.64, 0.46, 0.82, A, A], [0.46, 0.82, 0.27, 0.97, A, C], [0.27, 0.97, 0.05, 0.91, C, C], [0.05, 0.93, 0.04, 0.75, 0.03, 0.012]],
};
const W = 640, H = 360, MOON = [446, 104, 62];
/** `company` false leaves the ledge empty, for a quiet scene behind words. */
export function renderTitle({ company = true } = {}) {
  const lake = 262, b = ground(W, H, (x, y) => {
    const g = glowAt(x, y, ...MOON, 3.4), d = Math.hypot(x - MOON[0], y - MOON[1]);
    if (y < lake) {
      if (y > ridge(x, 4, 262, 44, 60)) return ['cobalt', 1.1 + (y - 220) * 0.016 + g * 0.6];
      if (y > ridge(x, 9, 244, 66, 96)) return ['azure', 1.3 + (y - 180) * 0.017 + g * 0.6];
      if (d < MOON[2]) { const m = mist(x / 21, y / 17, 3) + mist(x / 9, y / 8, 8) * 0.5; return ['cream', 4.9 - (m > 0.92 ? 1 : 0) - (d > MOON[2] - 4 ? 0.5 : 0), 0.7]; }
      const cloud = mist(x / 130 + y / 90, y / 26, 12) + mist(x / 46 + 9, y / 12, 13) * 0.5 + mist(x / 18, y / 6, 14) * 0.2, band = Math.max(0, cloud - 0.92) * 2.4;
      if (hash2(x | 0, y | 0, 41) > 0.9982 && y < 190) return ['light', 5]; const dusk = Math.max(0, (y - 120) / 140); return dusk > 0.55 + (wave(x, 3, 30) - 0.5) * 0.2 ? ['violet', 1.6 + dusk * 1.4 + g + band * 0.6] : ['cobalt', 0.5 + y * 0.006 + g * 1.5 + band];
    }
    const shine = Math.max(0, 1 - Math.abs(x - MOON[0] + Math.sin(y * 1.3) * 5) / (16 + (y - lake) * 0.5)), rip = Math.sin(y * 1.9 + Math.sin(x * 0.07 + y * 0.3) * 2.4); return shine > 0.15 && rip > 0.1 ? ['light', 2.6 + shine * 2.4] : ['cobalt', 1.3 + rip * 0.35 + shine];
  });
  // Her rock and the hold on it.
  model(b, 452, 264, (s) => {
    const spire = (x, y, r, h, hat, z = 0) => { s.part('raven', { bias: -0.16 }).loft([{ y: y + h, x, z, rx: r * 1.24 }, { y: y + h - 4, x, z, rx: r * 1.24 }, { y: y + h - 6, x, z, rx: r }, { y, x, z, rx: r * 1.1 }], { seg: 10, flat: true }); s.part('raven', { bias: -0.26 }).loft([{ y: y + h + hat, x, z, rx: 0.1 }, { y: y + h, x, z, rx: r * 1.1 }], { seg: 8, flat: true }); for (let i = 0; i < 3; i++) if (hash2(x + 90, i, 5) > 0.35) s.part('fire', { glow: 0.99, line: false }).ball(x + (hash2(x + 90, i, 6) - 0.5) * r, y + h * (0.3 + i * 0.22), z + r + 1, 0.8, 1.5, 0.5); };
    s.part('raven', { bias: -0.2 }).loft([{ y: 74, x: 4, rx: 30 }, { y: 60, x: 2, rx: 38 }, { y: 34, x: 6, rx: 46 }, { y: 10, x: 0, rx: 66 }, { y: -4, x: 0, rx: 86 }], { seg: 15, flat: true, folds: 5, deep: 0.12 });
    spire(-16, 60, 7, 40, 24, 12); spire(20, 62, 8, 34, 22, 14); spire(2, 70, 11, 62, 40, 4); spire(-28, 48, 5, 24, 15, 22); spire(33, 46, 5, 22, 14, 24); spire(12, 66, 4, 74, 20, -4); spire(-7, 66, 4, 58, 18, 0);
    s.part('raven', { bias: -0.2 }).limb([-27, 64, 24], 3, [32, 62, 26], 3);
  }, { light: [-0.5, 0.5, 0.7], ambient: 0.12 });
  // Mist on the water.
  for (let Y = 236 * D; Y < 290 * D; Y++) for (let X = 0; X < b.w; X++) { const x = X / D, y = Y / D, v = 1 - Math.abs(y - 264) / 24 + (wave(x + y * 2, 21, 46) - 0.5) * 1.1; if (v > 0.35 + (((X & 1) + (Y & 1) * 2) / 4)) b.px[Y * b.w + X] = pack(v > 1.05 ? 'aebfe0' : '7f94c8'); }
  for (let i = 0; i < 34; i++) { const t = i / 34, a = t * 2.6, x = 470 + Math.cos(a + 0.9) * (30 + t * 190) + hash2(i, 1, 6) * 26, y = 118 - Math.sin(a) * 60 * (0.4 + t) - hash2(i, 2, 6) * 26; if (y > 8 && x < 634) raven(b, x, y, 0.45 + t * 0.95, 1 - hash2(i, 3, 6) * 1.6); }
  // The near ledge, dark, with grass along its lip.
  const edge = (x) => 300 + (x > 300 ? ((x - 300) / 340) ** 2 * 70 : 0) - (x < 90 ? ((90 - x) / 90) * 22 : 0) + (wave(x, 31, 22) - 0.5) * 7;
  for (let X = 0; X < b.w; X++) { const x = X / D, e = edge(x) * D, blade = hash2(X >> 1, 3, 9) > 0.45 ? hash2(X, 1, 9) * 9 : 0; for (let Y = Math.floor(e - blade); Y < b.h; Y++) { const v = (Y - e) / D, l = 2.5 - v * 0.05 + (wave(x * 1.6 + v * 2, 33, 9) - 0.5) * 1.4 + (v < 2 ? 0.9 : 0), r = RAMPS.moor.map((c) => c); b.set(X, Y, pack(r[Math.max(0, Math.min(3, Math.round(l + (((X + Y) & 1) - 0.5) * 0.4)))])); } }
  const tree = (id, x, y, k) => { const t = renderStanding(id, { scale: k }); lay(b, t.bmp.map ? darken(t.bmp) : t.bmp, Math.round((x - t.ax) * D), Math.round((y - t.ay) * D)); };
  tree('deadtree', 46, 300, 4.4); tree('rocks', 560, 356, 3.4);
  if (company) {
    const people = [['amazon', 118, 330, 0.5], ['wizard', 162, 322, 0.9], ['knight', 262, 334, 0.9], ['beast_tamer', 304, 344, 0.7]]; for (const [id, x, y, turn] of people) actor(b, id, x, y, 1.75, { yaw: Math.PI - turn, pitch: 0.14, light: [0.5, 0.45, 0.4] });
    model(b, 224, 342, (s) => { s.part('wood').limb([0, 0, 0], 0.9, [0, 128, 0], 0.9); s.part('gold', { metal: true }).ball(0, 130, 0, 2.6); s.part('azure').mesh([0, 1, 2, 3].map((r) => Array.from({ length: 13 }, (_, i) => [-1 - i * 4.4, 124 - r * 15 + Math.sin(i * 0.62) * 3 - i * 0.5 + (r === 3 && i > 9 ? (i - 9) * 3 : 0), Math.sin(i * 0.75 + r * 0.3) * 4])), { open: true, paint: (r) => (r === 1 ? 'azure' : null) }); s.stroke(Array.from({ length: 12 }, (_, i) => [-1 - i * 4.4, 96 + Math.sin(i * 0.62) * 3 - i * 0.5, 6]), 'gold', 4, { over: 3, wide: 2 }); }, { light: [0.4, 0.5, 0.6] });
    actor(b, 'lord_sword', 212, 342, 2.1, { yaw: Math.PI - 0.62, pitch: 0.12, light: [0.5, 0.5, 0.4], own: { R: [-6, -8, 4], w: [-0.1, -0.9, 0.3] } });
  }
  return { bmp: b, ax: 0, ay: 0 };
}
const darken = (bmp) => { const o = new Bitmap(bmp.w, bmp.h, bmp.density); for (let i = 0; i < o.px.length; i++) { const c = bmp.px[i]; o.px[i] = c >>> 24 === 255 ? (0xff000000 | ((((c >> 16) & 255) * 0.62) << 16) | ((((c >> 8) & 255) * 0.44) << 8) | ((c & 255) * 0.36)) >>> 0 : 0; } return o; };

/** The lettering, on nothing: TROLLFIGHT tall, THE RAVEN EMPRESS small below it, in cold silver over a dark edge, a raven across the top. */
export function renderLogo() {
  const w = 380, h = 154, b = new Bitmap(w * D, h * D, D), face = new Uint8Array(b.w * b.h);
  const word = (text, top, tall, gap) => {
    const wide = [...text].reduce((n, ch) => n + LETTERS[ch][0] * tall + gap, -gap); let left = b.w / 2 - wide / 2;
    for (const ch of text) {
      const [adv, ...strokes] = LETTERS[ch];
      for (let y = -4; y < tall + 4; y++) for (let x = -6; x < adv * tall + 6; x++) {
        const u = (x + 0.5) / tall, v = (y + 0.5) / tall, hit = strokes.some(([x0, y0, x1, y1, r0, r1]) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(u - x0 - dx * t, v - y0 - dy * t) < r0 + (r1 - r0) * t; });
        if (hit) { const X = Math.round(left + x), Y = top + y; if (X >= 0 && X < b.w && Y >= 0 && Y < b.h) face[Y * b.w + X] = 1 + Math.max(0, Math.min(100, Math.round(v * 100))); }
      }
      left += adv * tall + gap;
    }
  };
  word('TROLLFIGHT', 92, 112, 8); word('THE RAVEN EMPRESS', 232, 44, 8);
  const ink = pack('0b0a18'), at = (x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : face[y * b.w + x]), S = ['323d6a', '5a6aa0', '8fa2cc', 'c0cfe6', 'eef4fb', 'ffffff'].map((c) => pack(c)), side = [pack('161a3a'), pack('252c58')];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (at(x, y)) for (let j = -3; j <= 8; j++) for (let i = -3; i <= 3; i++) if (Math.abs(i) + Math.max(0, -j, j - 5) <= 4) b.set(x + i, y + j, ink);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (at(x, y)) for (let j = 1; j <= 5; j++) b.set(x, y + j, side[j < 3 ? 1 : 0]);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const f = at(x, y); if (!f) continue; const u = f / 100, lit = !at(x, y - 1) || !at(x - 1, y) || !at(x, y - 2), low = !at(x, y + 1) || !at(x + 1, y) || !at(x, y + 2); let l = u < 0.48 ? 4.2 - u * 1.4 : 1.3 + (u - 0.48) * 4; l += ((x + y) & 1) * 0.5 - 0.25; b.px[y * b.w + x] = S[lit ? 5 : low ? 0 : Math.max(1, Math.min(4, Math.round(l)))]; }
  // A raven over the word, wings open, with a thin crown. It is the badge of the game.
  model(b, w / 2, 20, badge);
  return { bmp: b, ax: w / 2, ay: 0 };
}
