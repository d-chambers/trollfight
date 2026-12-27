// Battle effects around the middle of the target, eight drawings, made of light: nothing here has an outline. The plain ones are
// 72 wide and 80 high; those in GRAND, for the strongest attacks, 112 by 112. A special attack has a picture under its own action id.
import { Solid } from './solid.js';
import { hash2 } from './raster.js';
import { LIGHTS } from './figures.js';

export const FX = { frames: 8, fps: 16, loop: false };
const { abs, sin, cos, PI, max, min } = Math, TAU = PI * 2, STEP = [0, 0.2, 0.4, 0.55, 0.75, 0.99];
const lit = (s, ramp, step) => s.part(ramp, { glow: STEP[max(1, min(5, Math.round(step)))], soft: true, line: false });
/** Loose sparks: fn(a, b, c, i) returns [x, y, radius, step]. */
const sparks = (s, ramp, n, seed, fn) => { for (let i = 0; i < n; i++) { const [x, y, r, l] = fn(hash2(i, 1, seed), hash2(i, 2, seed), hash2(i, 3, seed), i); if (r > 0.3) lit(s, ramp, l).ball(x, y, 20 + i * 0.01, r, r, r, 7); } };
const hoop = (s, ramp, r, w, l, sq = 1, y = 0, z = 0) => { if (w > 0.25) lit(s, ramp, l).tube(Array.from({ length: 33 }, (_, i) => [cos((i / 32) * TAU) * r, y + sin((i / 32) * TAU) * r * sq, z, w]), { seg: 6 }); };
const slash = (s, a, L, t, ramp, bend = 5) => { s.push().rot('z', a); for (const [w, l, z] of [[3.4, 3, 0], [2, 4, 4], [0.9, 5, 8]]) { const n = 13, from = max(-1, -1 + (t - 0.35) * 2.6), to = min(1, -1 + t * 5), p = []; for (let i = 0; i <= n; i++) { const u = from + ((to - from) * i) / n; p.push([u * L, (1 - u * u) * bend, z, max(0.05, sin((i / n) * PI) ** 0.7 * w)]); } if (to > from) lit(s, ramp, l).tube(p, { seg: 6 }); } s.pop(); };
const plus = (s, ramp, x, y, k, l) => { if (k > 0.4) lit(s, ramp, l).limb([x - k, y, 22], k * 0.36, [x + k, y, 22], k * 0.36).limb([x, y - k, 22], k * 0.36, [x, y + k, 22], k * 0.36); };
const ease = (t) => 1 - (1 - min(1, max(0, t))) ** 2;
const swell = (t) => sin(min(1, max(0, t)) * PI);
/** Stones thrown up from the ground at y0: `t` runs from 0 to 1. */
const debris = (s, ramp, n, seed, t, { wide = 30, high = 34, y0 = -20, size = 2 } = {}) => {
  if (t <= 0 || t >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash2(i, 1, seed) * 2 - 1, u = 0.4 + hash2(i, 2, seed) * 0.6;
    s.part(ramp, { soft: true, bias: 0.05 }).ball(a * wide * (0.3 + t), y0 + sin(t * PI) * high * u, 18 + i * 0.1, size * (0.5 + hash2(i, 3, seed)) * (1 - t * 0.5), undefined, undefined, 5);
  }
};
/** Rolling smoke: balls that grow and thin out. */
const smoke = (s, ramp, n, seed, t, { wide = 26, rise = 16, y0 = -18, size = 7, step = 3 } = {}) => {
  for (let i = 0; i < n; i++) {
    const a = hash2(i, 1, seed) * 2 - 1, k = hash2(i, 2, seed), r = size * (0.4 + k * 0.6) * swell(t * 0.9 + 0.08 - k * 0.06);
    if (r > 0.4) lit(s, ramp, step - (i % 2)).ball(a * wide * (0.5 + t * 0.7), y0 + k * 8 + t * rise, -8 + i * 0.2, r, r * 0.8, r, 9);
  }
};
/** A shaft of light from above, `w` wide at its foot, where it lies in a pool. */
const shaft = (s, w, ramp) => {
  if (w < 0.6) return;
  for (const [k, r, l, z] of [[1, ramp, 3, 0], [0.7, ramp, 4, 3], [0.42, 'light', 5, 6]]) {
    lit(s, r, l).fan([[-w * k * 0.55, 42, z], [w * k * 0.55, 42, z], [w * k, -19, z], [-w * k, -19, z]]);
    lit(s, r, l).ball(0, -19, z, w * k * 1.25, w * k * 0.36, 1, 20);
  }
};
/** Dust in the light: slow, small and uneven. */
const motes = (s, ramp, n, seed, t) => sparks(s, ramp, n, seed, (a, b, c) => { const u = (b + t * 0.6) % 1; return [(a - 0.5) * 48 + sin(u * 7 + c * 6) * 3, -20 + u * 54, (0.5 + c * 1.1) * swell(u) * swell(t * 0.9 + 0.08), 4 + (c > 0.5 ? 1 : 0)]; });
/** A jagged crack along the ground from the middle outward. */
const crack = (s, ramp, a, L, t, step, seed, w = 1.5) => {
  const p = Array.from({ length: 7 }, (_, i) => { const u = (i / 6) * ease(t); return [cos(a) * L * u + (hash2(i, seed, 4) - 0.5) * 6 * min(1, i), -20 + sin(a) * L * u * 0.36 + (hash2(i, seed, 5) - 0.5) * 3 * min(1, i), 2, max(0.1, w * (1 - i / 6))]; });
  lit(s, ramp, step).tube(p, { seg: 5 });
};
const skullOf = (s, ramp, x, y, k, l) => {
  lit(s, ramp, l).ball(x, y + 2 * k, 10, 9 * k, 8.4 * k, 6 * k, 18).ball(x, y - 6 * k, 11, 5.6 * k, 4.4 * k, 4 * k, 14);
  for (const d of [-1, 1]) lit(s, 'shadow', 1).ball(x + d * 3.8 * k, y + 1 * k, 18, 2.6 * k, 2.8 * k, 1, 10);
  lit(s, 'shadow', 1).ball(x, y - 3.4 * k, 18, 0.9 * k, 1.5 * k, 1, 6);
  for (const d of [-2, 0, 2]) lit(s, 'shadow', 1).limb([x + d * k, y - 6.4 * k, 18], 0.4 * k, [x + d * k, y - 9.4 * k, 18], 0.4 * k);
};
/** Attacks that fill more of the field than one body. */
const GRAND = new Set(['meteor', 'evil_tide', 'wind_storm', 'supernova', 'earthquake', 'ice_storm', 'storm_call', 'starfall', 'nightmare', 'dread_storm', 'last_toll']);
const SPECIAL = {
  /** Three thin crescents that arrive one behind the other. */
  sonic_blade(s, t) {
    for (let i = 0; i < 3; i++) {
      const u = t * 1.7 - i * 0.24;
      if (u <= 0 || u >= 1) continue;
      const k = swell(u * 0.9 + 0.1), x = 26 - u * 46, r = 15 + i * 4;
      for (const [w, ramp, l, z] of [[2.6, 'frost', 2, 0], [1.5, 'frost', 4, 4], [0.6, 'white', 5, 8]])
        lit(s, ramp, l).tube(Array.from({ length: 13 }, (_, j) => { const a = -1.25 + (j / 12) * 2.5; return [x + cos(a) * r - r, sin(a) * r * 1.35, z + i, max(0.1, w * k * cos(a * 1.1))]; }), { seg: 6 });
    }
    sparks(s, 'white', 10, 31, (a, b, c) => [18 - t * (20 + b * 40), (a - 0.5) * 44, swell(t) * (0.4 + c * 0.8), 5]);
  },
  /** Claws from above: a dark shape falls through the target and leaves four rents. */
  falcon_stoop(s, t) {
    if (t < 0.45) {
      const y = 38 - t * 110;
      for (const [k, l, z] of [[1, 2, 0], [0.6, 3, 3]]) lit(s, 'slate', l).fan([[-4, y + 4, z], [-24 * k, y + 20 * k, z], [-12 * k, y + 2, z], [0, y - 9 * k, z], [12 * k, y + 2, z], [24 * k, y + 20 * k, z], [4, y + 4, z]]);
    }
    if (t > 0.25) for (let i = 0; i < 4; i++) {
      const u = (t - 0.25) / 0.75, x = (i - 1.5) * 9, len = ease(u * 2.4), w = 1 - u;
      for (const [k, ramp, l, z] of [[2.6, 'crimson', 3, 0], [1.1, 'white', 5, 6]]) lit(s, ramp, l).tube(Array.from({ length: 8 }, (_, j) => { const q = (j / 7) * len; return [x + 9 - q * 16, 26 - q * 46, z, max(0.05, sin((j / 7) * PI) * k * w)]; }), { seg: 6 });
    }
    sparks(s, 'umber', 9, 33, (a, b, c) => [(a - 0.5) * 48, 14 - t * 26 * b, (0.6 + c * 1.4) * (1 - t), 3 + c]); // feathers
  },
  /** A stone out of the sky, and the ground's answer. */
  meteor(s, t) {
    if (t < 0.42) {
      const u = t / 0.42, x = 40 - u * 40, y = 52 - u * 62;
      for (const [k, l, z] of [[1, 2, 0], [0.7, 3, 4], [0.4, 5, 8]]) lit(s, 'fire', l).tube([[x + 34 * k, y + 50 * k, z, 0.2], [x + 16 * k, y + 24 * k, z, 6 * k], [x, y, z, 11 * k]], { seg: 10 });
      s.part('rock', { soft: true }).ball(x, y, 14, 8, 8, 6, 9);
    } else {
      const u = (t - 0.42) / 0.58, k = 1 - u;
      for (const [r, l, z] of [[30, 2, 0], [22, 3, 3], [13, 5, 6]]) if (k > 0.05) lit(s, 'fire', l).ball(0, -14 + u * 8, z, r * ease(u * 3) * (0.35 + k * 0.65), r * 0.86 * ease(u * 3) * (0.3 + k * 0.7), 3, 22);
      hoop(s, 'ember', 14 + u * 36, 3 * k, 4, 0.34, -20, 10);
      smoke(s, 'charcoal', 12, 41, u, { wide: 34, rise: 26, size: 9 });
      debris(s, 'rock', 16, 42, u * 0.94 + 0.03, { wide: 42, high: 48, size: 3 });
      for (let i = 0; i < 7; i++) crack(s, 'fire', i * 0.9 + 0.2, 34, u * 2, 3 * k + 1, i + 3);
    }
  },
  /** One stroke like a bell: rings go out from it, and a cross of darkness stands where it fell. */
  last_toll(s, t) {
    slash(s, -1.35, 40, min(1, t * 1.2), 'steel', 3);
    for (let i = 0; i < 4; i++) { const u = t * 1.5 - i * 0.2; if (u > 0 && u < 1) { hoop(s, i % 2 ? 'gold' : 'bronze', 6 + u * 42, 2.4 * (1 - u), 4 - (i % 2), 0.9, 0, -4 - i); } }
    const k = swell(t * 1.1 - 0.1);
    if (k > 0.05) { lit(s, 'shadow', 1).limb([0, -26, 6], 3.4 * k, [0, 30 * k, 6], 1.4 * k).limb([-17 * k, 6, 6], 2.2 * k, [17 * k, 6, 6], 2.2 * k); lit(s, 'wine', 4).limb([0, -22, 12], 1 * k, [0, 25 * k, 12], 0.5 * k).limb([-13 * k, 6, 12], 0.7 * k, [13 * k, 6, 12], 0.7 * k); }
    debris(s, 'stone', 10, 44, t, { wide: 36, high: 26, size: 2.4 });
  },
  /** A wall of black water rolls over, with hands in it. It sinks away before the picture ends. */
  evil_tide(s, t) {
    const x0 = 78 - t * 156;
    for (const [dx, h, ramp, l, z] of [[10, 34, 'shadow', 1, 0], [4, 28, 'shadow', 2, 3], [-2, 21, 'violet', 2, 6], [-9, 13, 'violet', 3, 9]]) {
      const p = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24, x = x0 + dx + (u - 0.5) * 92, env = sin(u * PI) ** 0.7 * min(1, max(0, (55 - abs(x)) / 26)) ** 0.6; p.push([[max(-55, min(55, x)), -28 - sin(u * 13 + dx) * 1.6 * env, z], [max(-55, min(55, x - env * 8)), -28 + env * (h + sin(u * 19 + t * 9 + dx) * 5), z]]); }
      lit(s, ramp, l).mesh([0, 1].map((k) => p.map((q) => q[k])), { open: true });
    }
    for (let i = 0; i < 6; i++) {
      const x = x0 + (i - 2.5) * 13, y = -6 + hash2(i, 2, 47) * 16 + sin(t * 12 + i) * 3;
      if (abs(x) > 38 || abs(x0) > 48) continue;
      lit(s, 'shadow', 4).limb([x + 3, y - 16, 12], 2, [x, y, 12], 1.5);
      for (const d of [-1, -0.3, 0.4, 1]) lit(s, 'shadow', 4).limb([x, y, 12], 0.8, [x + d * 5, y + 6 - abs(d) * 2, 12], 0.25);
    }
    sparks(s, 'shadow', 26, 48, (a, b, c) => [x0 + (a - 0.5) * 96, -20 + b * 46 * swell(a), (0.5 + c * 1.6) * swell(t), 4 + (c > 0.5 ? 1 : 0)]);
  },
  /** A shot of nothing but air: a ring where it bursts, and streaks through it. */
  wind_shot(s, t) {
    const u = ease(t * 1.5);
    for (let i = 0; i < 5; i++) { const y = (i - 2) * 5, x = 34 - u * 60; lit(s, i % 2 ? 'spirit' : 'white', 5 - (i % 2)).tube([[x + 26, y * 1.6, i, 0.1], [x + 10, y, i, 1.6 * (1 - t)], [x - 6, y * 0.4, i, 0.1]], { seg: 5 }); }
    if (t > 0.2) for (const [k, l] of [[1, 3], [0.66, 5]]) hoop(s, 'spirit', (t - 0.2) * 40 * k, 2 * (1 - t), l, 1.15, 0, 6);
    sparks(s, 'leaf', 8, 51, (a, b, c) => [20 - t * 54 * (0.5 + b), (a - 0.5) * 40, (0.7 + c) * swell(t), 4]);
  },
  /** A whirlwind, wide above, with whatever lay about turning in it. */
  wind_storm(s, t) {
    const k = swell(t * 0.94 + 0.05);
    for (let i = 0; i < 11; i++) {
      const u = i / 10, y = -26 + u * 66 * ease(t * 2.4), R = (5 + u ** 1.3 * 26) * (0.5 + k * 0.5), x = sin(t * 9 + u * 4) * 5 * u, from = t * 16 + i * 1.7;
      for (const [w, ramp, l, z] of [[2.6, 'slate', 3, 0], [1.2, 'spirit', 5, 1]])
        lit(s, ramp, l).tube(Array.from({ length: 13 }, (_, j) => { const a = from + (j / 12) * 4.3; return [x + cos(a) * R, y + sin(a) * R * 0.26, z + sin(a) * -R * 0.5, max(0.1, w * k * sin((j / 12) * PI))]; }), { seg: 5 });
    }
    for (let i = 0; i < 16; i++) { const u = (hash2(i, 1, 53) + t * 0.5) % 1, a = t * 14 + i * 2.1, R = 8 + u * 30; s.part(i % 3 ? 'leaf' : 'umber', { soft: true, line: false }).ball(cos(a) * R, -24 + u * 62, sin(a) * -R * 0.5 + 2, 1.7 * k, 0.8 * k, 1.2 * k, 5); }
    smoke(s, 'earth', 8, 54, t, { wide: 26, rise: 4, y0: -26, size: 6, step: 4 });
  },
  /** Light gathers to a point, and then there is nothing but sun. */
  supernova(s, t) {
    if (t < 0.36) {
      const u = t / 0.36;
      for (let i = 0; i < 20; i++) { const a = i * 2.4, d = (1 - u) * (22 + hash2(i, 1, 57) * 30) + 3; lit(s, 'fire', 4 + (i % 2)).limb([cos(a) * d, sin(a) * d, 4], 1.4, [cos(a) * d * 1.35, sin(a) * d * 1.35, 4], 0.2); }
      lit(s, 'light', 5).ball(0, 0, 10, 3 + u * 5, undefined, 2, 14);
    } else {
      const u = (t - 0.36) / 0.64, R = 50 * ease(u * 1.6), k = 1 - u;
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + u, L = R * (1.05 + (i % 2) * 0.3); lit(s, 'fire', 2 + (i % 2)).fan([[cos(a - 0.12) * R * 0.5, sin(a - 0.12) * R * 0.5, -6], [cos(a) * L * (0.4 + k * 0.7), sin(a) * L * (0.4 + k * 0.7), -6], [cos(a + 0.12) * R * 0.5, sin(a + 0.12) * R * 0.5, -6]]); }
      for (const [q, ramp, l, z] of [[0.86, 'fire', 2, 0], [0.7, 'fire', 3, 3], [0.5, 'fire', 4, 6], [0.32, 'light', 5, 9]]) if (k > 0.04) lit(s, ramp, l).ball(0, 0, z, R * q * k ** 0.6, undefined, 2, 26);
      hoop(s, 'light', 8 + u * 46, 2.4 * k, 5, 1, 0, 12);
    }
    sparks(s, 'fire', 26, 58, (a, b, c) => { const d = max(0, t - 0.3) * (30 + b * 50); return [cos(a * TAU) * d, sin(a * TAU) * d, t > 0.3 ? (1 - t) * (1 + c * 2) : 0, 4 + c]; });
  },
  /** Two blows from two sides that meet in the middle. */
  twin_blow(s, t) {
    for (const d of [-1, 1]) if (t < 0.6) for (const [w, ramp, l, z] of [[5, 'bronze', 2, 0], [3, 'gold', 4, 4], [1.3, 'white', 5, 8]]) {
      const u = ease(t * 2.2), x = d * (34 - u * 32);
      lit(s, ramp, l).tube([[d * 35, 18 - u * 4, z, 0.1], [(x + d * 35) / 2, 11, z, w * 0.5], [x, 2, z, w * (1 - t)], [x - d * 3, 0, z, 0.2]], { seg: 8 });
    }
    if (t > 0.3) {
      const u = (t - 0.3) / 0.7;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2, L = (i % 2 ? 20 : 32) * ease(u * 2); lit(s, i % 2 ? 'fire' : 'light', i % 2 ? 3 : 5).tube([[cos(a) * L * u, sin(a) * L * u, 6, 0.2], [cos(a) * L * (0.4 + u * 0.4), sin(a) * L * (0.4 + u * 0.4), 6, 2.8 * (1 - u)], [cos(a) * L, sin(a) * L, 6, 0.1]], { seg: 5 }); }
      hoop(s, 'bronze', 6 + u * 28, 2.2 * (1 - u), 4, 1, 0, 2);
      debris(s, 'rock', 9, 61, u, { wide: 28, high: 24 });
    }
  },
  /** The old man himself, for a moment: a skull in smoke, and the scythe. */
  death(s, t) {
    smoke(s, 'shadow', 14, 63, t, { wide: 24, rise: 30, size: 11, y0: -24, step: 2 });
    const k = swell(t * 0.95 + 0.05);
    if (k > 0.12) skullOf(s, t > 0.6 ? 'violet' : 'spirit', 0, 9 + t * 5, 0.75 + k * 0.6, t > 0.6 ? 4 : 5);
    if (t > 0.32) { const u = min(1, (t - 0.32) * 3); for (const [w, ramp, l, z] of [[3, 'violet', 3, 22], [1.4, 'white', 5, 26]]) lit(s, ramp, l).tube(Array.from({ length: 14 }, (_, i) => { const a = 2.5 - (i / 13) * 2.7 * u; return [cos(a) * 29, -2 + sin(a) * 25, z, max(0.05, sin((i / 13) * PI) * w * (1.3 - t))]; }), { seg: 6 }); }
  },
  /** The ground opens. */
  earthquake(s, t) {
    const shake = sin(t * 40) * 2 * (1 - t);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3; crack(s, 'ink', a, 48, t * 1.8, 1, i + 20, 3.4 * (1.1 - t * 0.5)); crack(s, 'fire', a, 44, t * 1.8, 4 - t * 3, i + 20, 1.5 * (1.1 - t)); }
    // Slabs of the ground stand up at all angles, the near ones lower than the far ones.
    for (let i = 0; i < 13; i++) {
      const near = i % 2, x = (i - 6) * 7.4 + (hash2(i, 4, 66) - 0.5) * 7 + shake, u = swell(t * 1.15 - hash2(i, 1, 66) * 0.2), h = (near ? 9 : 17 + hash2(i, 2, 66) * 17) * (1 - abs(i - 6) * 0.07) * u, foot = -21 - near * 8 - hash2(i, 3, 66) * 3, w = 5 + hash2(i, 5, 66) * 5, lean = (hash2(i, 6, 66) - 0.5) * 16;
      if (h < 1) continue;
      s.part(i % 3 ? 'rock' : 'umber', { soft: true, bias: near ? 0.02 : -0.06 }).loft([{ y: foot + h, x: x + lean, z: near * 9, rx: w * 0.24, rz: 1 }, { y: foot + h * 0.66, x: x + lean * 0.7, z: near * 9, rx: w * 0.72, rz: 3 }, { y: foot, x, z: near * 9, rx: w, rz: 4 }, { y: foot - 2.4, x, z: near * 9, rx: w * 0.5, rz: 3 }], { seg: 5, flat: true, turn: i });
    }
    debris(s, 'rock', 20, 67, t * 0.95 + 0.02, { wide: 46, high: 46, y0: -24, size: 2.6 });
    s.push().move(0, 0, 26);
    smoke(s, 'umber', 14, 68, t, { wide: 46, rise: 8, y0: -31, size: 7, step: 4 });
    s.pop();
  },
  /** Grey breath rolls in, and what it leaves is grey as well. */
  stone_breath(s, t) {
    for (let i = 0; i < 16; i++) { const u = t * 1.5 - i * 0.045; if (u <= 0 || u >= 1) continue; const r = 2 + u * 9; lit(s, i % 3 ? 'stone' : 'slate', 3 + (i % 3 === 1 ? 1 : 0)).ball(-34 + ease(u) * 40 + (hash2(i, 1, 70) - 0.5) * 10, 18 - ease(u) * 22 + (hash2(i, 2, 70) - 0.5) * 24 * u, i * 0.4, r * swell(u) + 0.5, undefined, 2, 10); }
    const g = ease(t * 1.4 - 0.35), out = max(0, t - 0.8) * 5;
    for (let i = 0; i < 13; i++) { const x = (hash2(i, 3, 70) - 0.5) * 32, y = -21 + hash2(i, 4, 70) * 40 * g, r = (2 + hash2(i, 5, 70) * 4) * g * (1 - out); if (r > 0.6) s.part('stone', { soft: true, bias: 0.06 }).loft([{ y: y + r, x, z: 14, rx: 0.2 }, { y: y + r * 0.4, x, z: 14, rx: r }, { y: y - r, x, z: 14, rx: r * 0.5 }], { seg: 6, flat: true }); }
  },
  /** An eye opens over the sleeper, and small faces come out of it. */
  nightmare(s, t) {
    smoke(s, 'shadow', 14, 72, t, { wide: 36, rise: 20, size: 13, y0: -20, step: 2 });
    const k = swell(t), lid = ease(k * 1.4);
    const almond = (w, h, z, ramp, l) => { if (h > 0.4) lit(s, ramp, l).fan([[-w, 8, z], ...Array.from({ length: 11 }, (_, i) => { const u = (i + 1) / 12; return [-w + 2 * w * u, 8 + sin(u * PI) * h, z]; }), [w, 8, z], ...Array.from({ length: 11 }, (_, i) => { const u = (i + 1) / 12; return [w - 2 * w * u, 8 - sin(u * PI) * h, z]; })]); };
    almond(33, 17 * lid, 8, 'violet', 3); almond(29, 13.5 * lid, 12, 'wine', 5);
    if (lid > 0.3) { lit(s, 'crimson', 3).ball(sin(t * 7) * 5, 8, 18, 9 * lid, 11 * lid, 1, 20); lit(s, 'shadow', 1).ball(sin(t * 7) * 5, 8, 22, 2.6, 10 * lid, 1, 12); }
    for (let i = 0; i < 5; i++) { const u = t * 1.4 - i * 0.12; if (u > 0 && u < 1) { const a = 2.7 + i * 0.95; skullOf(s, 'violet', cos(a) * (14 + u * 32), 2 + sin(a) * (10 + u * 26), 0.52 * swell(u), 4); } }
  },
  /** A requiem in ice: a rose window grows, stands, and breaks. */
  ice_storm(s, t) {
    const g = ease(t * 2.2), out = max(0, t - 0.62) / 0.38;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, L = (i % 2 ? 26 : 42) * g, d = out * 16, w = (i % 2 ? 3 : 4.4) * (1 - out);
      if (w < 0.4) continue;
      const at = (u, v, z) => [cos(a) * (u * L + d) - sin(a) * v, 6 + sin(a) * (u * L + d) + cos(a) * v, z];
      s.part('frost', { soft: true, bias: 0.16 }).fan([at(0.14, 0, 8), at(0.6, -w, 6), at(1, 0, 4), at(0.6, w, 6)]);
      s.stroke([at(0.2, 0, 9), at(0.94, 0, 9)], 'frost', 5, { over: 3, soft: true });
    }
    if (out < 0.5) lit(s, 'white', 5).ball(0, 6, 14, 5 * g * (1 - out), undefined, 1, 12);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 10.5, h = (12 + hash2(i, 1, 75) * 20) * g * (1 - out); if (h > 1.5) s.part('frost', { soft: true, bias: 0.08 }).loft([{ y: -26 + h, x: x + (i - 4), z: 12, rx: 0.1 }, { y: -26 + h * 0.6, x, z: 12, rx: 3.4 }, { y: -26 - hash2(i, 2, 75) * 7, x, z: 12, rx: 4.6 }, { y: -30 - hash2(i, 2, 75) * 7, x, z: 12, rx: 0.4 }], { seg: 6, flat: true }); }
    sparks(s, 'frost', 32, 76, (a, b, c) => { const d = 10 + b * 40 * (0.6 + t * 0.6); return [cos(a * TAU) * d, 6 + sin(a * TAU) * d - t * 14, (0.5 + c * 1.2) * swell(t), 5]; });
  },
  /** The sky comes down in many places, and the ground is white with it. */
  storm_call(s, t) {
    const n = Math.floor(t * 8);
    for (let k = 0; k < 4; k++) {
      if ((n + k) % 3 === 2 || t > 0.86) continue;
      const x0 = (k - 1.5) * 25, p = Array.from({ length: 9 }, (_, i) => [x0 + (i && i < 8 ? (hash2(i, n * 5 + k, 78) - 0.5) * 17 : 0), 56 - i * 10.4]);
      for (const [w, l, z] of [[3.6, 2, 0], [2, 4, 4], [0.9, 5, 8]]) for (let i = 0; i < 8; i++) lit(s, 'storm', l).limb([...p[i], z + k * 10], w * (k % 2 ? 0.7 : 1), [...p[i + 1], z + k * 10], w * (k % 2 ? 0.7 : 1));
      lit(s, 'storm', 4).ball(x0, -27, 9 + k * 10, 10, 2.6, 1, 16); lit(s, 'white', 5).ball(x0, -27, 12 + k * 10, 5, 1.3, 1, 12);
    }
    hoop(s, 'storm', 10 + t * 42, 2 * (1 - t), 4, 0.3, -26, -4); hoop(s, 'storm', 4 + t * 30, 1.4 * (1 - t), 5, 0.3, -26, -3);
    sparks(s, 'storm', 30, 79, (a, b, c) => { const d = t * (16 + b * 40); return [cos(a * TAU) * d * 1.2, -26 + abs(sin(a * TAU)) * d, (1 - t) * (0.6 + c * 1.3), 5]; });
  },
  /** A judgement: a cross of light comes down through the clouds, and lances after it. */
  starfall(s, t) {
    const k = swell(t * 0.94 + 0.05), g = ease(t * 1.9);
    for (let i = 0; i < 9; i++) { const u = (t * 1.6 + hash2(i, 1, 81)) % 1, x = (i - 4) * 12, y = 54 - u * 84; if (k > 0.2) { lit(s, 'gold', 4).limb([x, y + 18, -6], 0.3, [x, y, -6], 1.7 * k); lit(s, 'white', 5).limb([x, y + 9, -3], 0.2, [x, y, -3], 0.8 * k); } }
    for (const [w, ramp, l, z] of [[8, 'gold', 3, 0], [5.4, 'light', 4, 4], [2.6, 'white', 5, 8]]) { const q = w * k; if (q > 0.4) { lit(s, ramp, l).fan([[-q * 0.8, 55, z], [q * 0.8, 55, z], [q, 55 - 84 * g, z], [-q, 55 - 84 * g, z]]); if (g > 0.5) lit(s, ramp, l).fan([[-30 * k, 16 + q * 0.8, z], [30 * k, 16 + q * 0.8, z], [30 * k, 16 - q * 0.8, z], [-30 * k, 16 - q * 0.8, z]]); } }
    hoop(s, 'gold', 10 + t * 38, 2.2 * (1 - t * 0.8), 5, 0.32, -27, 10); hoop(s, 'light', 20, 1.5 * k, 5, 1, 16, -4); hoop(s, 'gold', 26 + k * 4, 1.2 * k, 4, 1, 16, -5);
    for (let i = 0; i < 12; i++) { const u = (hash2(i, 2, 82) + t) % 1; plus(s, 'light', (hash2(i, 1, 82) - 0.5) * 92, -24 + u * 64, 3.6 * sin(u * PI) * k, 5); }
  },
  /** Life goes out of one body in red threads, wound up to a bead. */
  life_drain(s, t) {
    const pull = t ** 1.7;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + t * 3, R = 26 * (1 - pull) + 4, p = Array.from({ length: 9 }, (_, j) => { const u = j / 8, q = a + u * 2.2; return [cos(q) * R * (1 - u * 0.8), 14 * u + sin(q) * R * 0.75 * (1 - u * 0.7) + pull * 10, j, max(0.1, sin(u * PI) * 1.9 * (1.15 - t))]; });
      lit(s, i % 2 ? 'crimson' : 'venom', i % 2 ? 4 : 3).tube(p, { seg: 5 });
    }
    const k = swell(t * 0.8 + 0.18); lit(s, 'crimson', 2).ball(0, 14 + pull * 10, 14, 7.6 * k, undefined, 2, 16); lit(s, 'crimson', 4).ball(-1, 15 + pull * 10, 18, 4.6 * k, undefined, 2, 14); lit(s, 'white', 5).ball(-2.4, 17 + pull * 10, 22, 1.6 * k, undefined, 1, 8);
    sparks(s, 'crimson', 14, 84, (a, b, c) => { const d = 32 * (1 - pull) * (0.4 + b); return [cos(a * TAU) * d, sin(a * TAU) * d + pull * 20, 0.6 + c, 4]; });
  },
  /** Every element at once, about a black heart. */
  dread_storm(s, t) {
    const k = swell(t * 0.95 + 0.04);
    ['fire', 'frost', 'storm', 'shadow', 'venom'].forEach((ramp, i) => { for (const [w, l, z] of [[4.4, 2, 0], [2.4, 4, 4], [1, 5, 8]]) lit(s, ramp, l).tube(Array.from({ length: 13 }, (_, j) => { const u = j / 12, a = (i / 5) * TAU + t * 7 + u * 2.6, R = (10 + u * 40) * (0.5 + k * 0.5); return [cos(a) * R, 4 + sin(a) * R * 0.86, z, max(0.1, w * k * sin(u * PI))]; }), { seg: 6 }); });
    lit(s, 'violet', 4).ball(0, 4, 12, 13 * k, undefined, 2, 22); lit(s, 'shadow', 1).ball(0, 4, 16, 10.5 * k, undefined, 2, 22);
    sparks(s, 'white', 20, 86, (a, b, c) => { const d = 12 + b * 40 * k; return [cos(a * TAU + t * 5) * d, 4 + sin(a * TAU + t * 5) * d, (0.4 + c) * k, 5]; });
  },
};
const FXS = {
  ...SPECIAL,
  /** One heavy cut, a shorter one across it, and what flies off the mail. */
  physical(s, t) {
    slash(s, -0.75, 28, t, 'steel', 6);
    if (t > 0.25) slash(s, 0.6, 18, t - 0.22, 'sand', -4);
    sparks(s, 'fire', 16, 3, (a, b, c) => { const d = ease(t) * (12 + b * 24); return [cos(a * TAU) * d, sin(a * TAU) * d - t * t * 12, (1 - t) * (0.4 + c * 1.1), 5 - t * 3]; });
    debris(s, 'iron', 6, 4, t, { wide: 20, high: 16, y0: -8, size: 1.2 });
  },
  /** Fire that has caught: tongues of unequal height on a ragged foot, and black smoke over them. */
  fire(s, t) {
    const h = sin(min(1, t * 1.15) * PI) ** 0.8, n = Math.floor(t * 8);
    smoke(s, 'charcoal', 9, 5, t, { wide: 20, rise: 46, size: 7, y0: -10, step: 2 });
    for (const [k, l, z] of [[1, 1.6, 0], [0.8, 3, 5], [0.56, 4, 10], [0.32, 5, 15]]) for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 6 * k, foot = -20 - (1 - ((i - 3) / 3.4) ** 2) * 3 * k, H = (12 + hash2(i, n, 3) * 24) * h * k * (1.1 - abs(i - 3) * 0.14), w = 5.6 * k * (0.5 + h * 0.5), lean = (hash2(i, n, 5) - 0.5) * 11;
      if (H > 1) lit(s, 'fire', l).tube([[x, foot - w * 0.5, z, 0.2], [x, foot + w * 0.3, z, w], [x + lean * 0.2, foot + H * 0.4, z, w * 0.8], [x + lean * 0.9, foot + H * 0.74, z, w * 0.36], [x + lean * 0.6, foot + H, z, 0.1]], { seg: 9 });
    }
    sparks(s, 'fire', 20, 6, (a, b, c) => { const u = (b + t) % 1; return [(a - 0.5) * 44 + sin(u * 9 + a * 7) * 4, -16 + u * 52, (1 - u) * 1.2 * h * (0.4 + c), 3 + c * 2]; });
  },
  ice(s, t) { const g = min(1, t * 2.4), out = max(0, t - 0.6) / 0.4; for (let i = 0; i < 7; i++) { const k = i - 3, x = k * 6 + k * out * 4, H = (18 + hash2(i, 1, 8) * 20) * g * (1 - out * 0.5), y = -19 - out * 5 - hash2(i, 3, 8) * 5; if (H > 2) s.part('frost', { soft: true, bias: 0.12 }).loft([{ y: y + H, x: x + k * 2, z: -Math.abs(k), rx: 0.1 }, { y: y + H * 0.7, x: x + k * 1.2, z: -Math.abs(k), rx: 3 * (1 - out * 0.6) }, { y, x, z: -Math.abs(k), rx: 3.8 * (1 - out * 0.6) }, { y: y - 3, x, z: -Math.abs(k), rx: 0.4 }], { seg: 6, flat: true }); } sparks(s, 'frost', 16, 9, (a, b, c) => [(a - 0.5) * 52 * (0.6 + t * 0.5), -18 + b * 40 - t * 7, (0.6 + c) * sin(t * PI), 5]); },
  lightning(s, t) { const n = Math.floor(t * 8); if (t < 0.78 && n !== 3) { const at = (i) => [i === 8 ? 0 : (hash2(i, n >> 1, 11) - 0.5) * 20, 38 - i * 7, 0], p = Array.from({ length: 9 }, (_, i) => at(i)); for (const [w, l, z] of [[3.4, 2, 0], [2, 4, 4], [0.9, 5, 8]]) { for (let i = 0; i < 8; i++) lit(s, 'storm', l).limb([p[i][0], p[i][1], z], w, [p[i + 1][0], p[i + 1][1], z], w); if (n % 2 === 0) lit(s, 'storm', l).limb([p[4][0], p[4][1], z], w * 0.7, [p[4][0] + 12, p[4][1] - 8, z], w * 0.4).limb([p[4][0] + 12, p[4][1] - 8, z], w * 0.4, [p[4][0] + 9, p[4][1] - 17, z], 0.2); } } hoop(s, 'storm', 4 + t * 22, 1.6 * (1 - t), 4, 0.34, -18); sparks(s, 'storm', 14, 12, (a, b, c) => { const d = t * (10 + b * 24); return [cos(a * TAU) * d, -16 + abs(sin(a * TAU)) * d * 0.8, (1 - t) * (0.6 + c), 5]; }); },
  /** Daylight through a high window: a shaft with dust in it. */
  holy(s, t) {
    shaft(s, sin(min(1, t * 1.12) * PI) * 13, 'gold');
    hoop(s, 'gold', 6 + t * 20, 1.7 * (1 - t * 0.7), 4, 0.34, -19, 10);
    motes(s, 'light', 16, 15, t);
  },
  dark(s, t) { const r = (t < 0.55 ? 5 + t * 24 : 40 * (1 - t)) * 0.9; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 5, d = 31 * (1 - t) + 8, p = []; for (let j = 0; j < 6; j++) { const q = a + j * 0.24, e = d * (1 - j * 0.13); p.push([cos(q) * e, sin(q) * e, 0, (j / 5) * 2.8 * (1 - t * 0.5) + 0.2]); } lit(s, i % 2 ? 'violet' : 'shadow', i % 2 ? 4 : 5).tube(p, { seg: 6 }); } if (r > 1) { lit(s, 'violet', 3).ball(0, 0, 3, r + 4, r + 4, 2, 24); lit(s, 'violet', 5).ball(-0.8, 0.8, 5, r + 1.6, r + 1.6, 2, 24); lit(s, 'shadow', 1).ball(0, 0, 8, r, r, 2, 24); } sparks(s, 'violet', 12, 18, (a, b, c) => { const d = 30 * (1 - t) * (0.5 + b); return [cos(a * TAU + t * 3) * d, sin(a * TAU + t * 3) * d, 0.6 + c * 0.8, 5]; }); },
  /** Something green and warm comes up out of the ground and winds about the body. */
  heal(s, t) {
    const k = swell(t * 0.94 + 0.05);
    for (let i = 0; i < 3; i++) for (const [w, l, z] of [[2.2, 3, 0], [1, 5, 4]])
      lit(s, 'jade', l).tube(Array.from({ length: 13 }, (_, j) => { const u = j / 12, a = i * 2.1 + t * 5 + u * 3.6; return [cos(a) * (19 - u * 8), -19 + (u * 46 + t * 14) * (0.4 + k * 0.6), z + sin(a) * -10, max(0.1, w * k * sin(u * PI))]; }), { seg: 6 });
    hoop(s, 'jade', 8 + t * 16, 1.5 * (1 - t) + 0.2, 4, 0.34, -19);
    motes(s, 'light', 12, 20, t);
  },
  /** Courage: a flush of gold light that climbs the body like a breath. */
  buff(s, t) {
    for (let i = 0; i < 3; i++) { const u = t * 1.45 - i * 0.18; if (u > 0 && u < 1) for (const [w, l] of [[2.4, 3], [1.1, 5]]) hoop(s, 'gold', 20 - u * 7, w * swell(u), l, 0.32, -19 + ease(u) * 44, 4 + l); }
    for (let i = 0; i < 9; i++) { const u = (hash2(i, 1, 23) * 0.6 + t) % 1, x = (hash2(i, 2, 23) - 0.5) * 36, y = -20 + u * 44; lit(s, 'gold', 4).tube([[x, y, 6, 0.1], [x, y + 5, 6, 1 * swell(u) * swell(t)], [x, y + 13, 6, 0.1]], { seg: 5 }); }
    motes(s, 'light', 10, 22, t);
  },
  status(s, t) { for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i < 11; i++) { const a = k * 2.1 + t * 6 + i * 0.25; p.push([cos(a) * (20 - i * 0.5), sin(a) * 7 + 6 - k * 8, sin(a) * -12, (i / 10) * 2.5 * (1 - t * 0.6) + 0.2]); } lit(s, k === 1 ? 'coral' : 'violet', 4).tube(p, { seg: 6 }); lit(s, 'white', 5).ball(p[10][0], p[10][1], p[10][2], 2 * (1 - t * 0.5)); } },
  /** The shaft again, and white feathers that go up instead of down. */
  raise(s, t) {
    shaft(s, 10 * sin(min(1, t * 1.1) * PI), 'light');
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 1.8, y = -18 + ease(t) * 24 + sin(a) * 6; lit(s, 'white', 4 + (i % 2)).tube([[cos(a) * 21, y, sin(a) * -9, 0.2], [cos(a) * 21 + 1.6, y + 4, sin(a) * -9, 1.7 * (1 - t * 0.6)], [cos(a) * 21 + 0.6, y + 9, sin(a) * -9, 0.1]], { seg: 5 }); }
    hoop(s, 'gold', 20, 1.2, 4, 0.34, -19, 6);
    motes(s, 'light', 12, 24, t);
  },
};
/** Older or shorter names. */
const ALIAS = { sonic_cut: 'sonic_blade', nova: 'supernova', judgement: 'starfall', quake: 'earthquake', frost: 'ice', storm: 'lightning', light: 'holy', earth: 'physical', sleep: 'status', stun: 'status', charm: 'status', petrify: 'status', kissed: 'status' };
export const EFFECT_IDS = Object.keys(FXS).map((k) => `fx_${k}`);
/** The anchor is the middle of the target. An unknown effect shows a plain blow. */
export function renderEffect(id, frame = 3) {
  const name = String(id).replace(/^fx_/, ''), fn = FXS[name] || FXS[ALIAS[name]] || FXS.physical, grand = GRAND.has(name), [w, h, ax, ay] = grand ? [112, 112, 56, 66] : [72, 80, 36, 42], s = new Solid(w, h, { ox: ax, oy: ay, yaw: 0, pitch: 0, finish: LIGHTS }), f = max(0, min(FX.frames - 1, frame)); fn(s, (f + 0.6) / FX.frames);
  return { bmp: s.resolve({ outline: false }), ax, ay };
}
