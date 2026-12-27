// Portraits, 64 by 64 logical pixels: head and shoulders in a dim room of their own colour, lit from the upper left. The face
// is carved in face.js; hair, helms and clothes are ordinary parts, in units of the head (one head is about 2 high).
import { Solid, V } from './solid.js';
import { SIDES, sideOf, RAMPS, pack } from './palette.js';
import { carve, carveBeast } from './face.js';
import { LOOKS, lookId, pose as poseFigure } from './figures.js';
import { plumage } from './wardrobe.js';
import { hash2 } from './raster.js';
import { model } from './scene.js';

export const SIZE = 64;
const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  rnd = (i, k) => hash2(i, k, 17);
const TURN = 0.42;

// --- Hair and what is worn, in head units, already turned with the head -------------------------------------------------
/** Locks over a skull: each is a strand from a root on the scalp to a tip. */
const lock = (s, a, b, r0, r1 = 0.02, bend = [0, 0, 0]) => {
  const m = V.add(V.lerp(a, b, 0.5), bend);
  s.tube(
    [
      [...a, r0 * 0.6, r0 * 0.5],
      [...V.lerp(a, m, 0.6), r0, r0 * 0.7],
      [...m, r0 * 0.95, r0 * 0.66],
      [...V.lerp(m, b, 0.6), (r0 + r1) / 2, (r0 + r1) / 3],
      [...b, r1],
    ],
    { seg: 7 },
  );
};
const scalp = (s, k = 1) => s.ball(0, 0.38, -0.2, 0.84 * k, 0.84 * k, 0.9 * k, 18);
const fringe = (s, n, { y = 0.86, down = 0.36, part = 0.2, r = 0.16, sweep = 0.24, seed = 1 } = {}) => {
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1,
      d = u < part ? -1 : 1;
    lock(
      s,
      [u * 0.42 + part * 0.4, y + 0.28 - Math.abs(u) * 0.12, 0.34],
      [u * 0.74 + d * sweep * 0.5, y - down - Math.abs(u) * 0.32 + rnd(i, seed) * 0.1, 0.62 - Math.abs(u) * 0.34],
      r,
      0.02,
      [d * 0.08, 0.1, 0.14],
    );
  }
};
const sides = (s, y, { r = 0.17, n = 4, out = 0.1, z = 0, seed = 2 } = {}) => {
  for (const d of [-1, 1])
    for (let i = 0; i < n; i++)
      lock(
        s,
        [d * 0.72, 0.62 - i * 0.05, 0.2 - i * 0.2],
        [d * (0.76 + out + rnd(i, seed) * 0.12), y + rnd(i, seed + 3) * 0.16, 0.22 - i * 0.24 + z],
        r,
        0.03,
        [d * 0.16, 0, 0.04],
      );
};
export const HAIR = {
  /** What shows under a hood. */
  under: (s) => {
    s.ball(0, 0.4, 0, 0.8, 0.78, 0.76, 18);
    fringe(s, 7, { down: 0.3 });
    for (const d of [-1, 1]) lock(s, [d * 0.6, 0.8, 0.4], [d * 0.66, -0.5, 0.42], 0.12, 0.03, [d * 0.08, 0, 0.06]);
  },
  // Under a helm or a mitre: nothing on the brow or crown, only what comes out below the rim.
  helm_short: (s) => {
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++)
        lock(s, [d * 0.68, 0.36, 0.34 - i * 0.2], [d * (0.72 + i * 0.03), -0.24 - i * 0.12, 0.34 - i * 0.22], 0.11, 0.02, [d * 0.06, 0, 0.03]);
  },
  helm_long: (s) => {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        lock(s, [d * 0.7, 0.34, 0.3 - i * 0.2], [d * (0.92 + rnd(i, 2) * 0.12), -1.5 + rnd(i, 5) * 0.16, 0.36 - i * 0.24], 0.2, 0.03, [
          d * 0.16,
          0,
          0.05,
        ]);
      lock(s, [d * 0.64, 0.36, 0.44], [d * 0.72, -1.2, 0.56], 0.11, 0.02, [d * 0.16, 0, 0.05]);
    }
  },
  crop: (s) => {
    scalp(s, 0.99);
    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * 2 - 1;
      lock(s, [u * 0.5, 1.02, 0.3], [u * 0.66, 0.68 - Math.abs(u) * 0.24, 0.66 - Math.abs(u) * 0.3], 0.13, 0.04);
    }
    sides(s, 0.06, { r: 0.12, n: 3, out: 0.02 });
  },
  short: (s) => {
    scalp(s, 1.03);
    fringe(s, 8, { down: 0.3 });
    sides(s, -0.14, { n: 3, out: 0.04 });
  },
  wild: (s) => {
    scalp(s, 1.02);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU,
        h = rnd(i, 5);
      lock(
        s,
        [sin(a) * 0.5, 0.9, cos(a) * 0.4 - 0.2],
        [sin(a) * (1.15 + h * 0.2), 0.7 + h * 0.75 - (cos(a) > 0 ? 0.2 : 0.4), cos(a) * 0.8 - 0.2],
        0.2,
        0.02,
        [0, 0.24, 0],
      );
    }
    fringe(s, 6, { down: 0.4, r: 0.17, seed: 4 });
    sides(s, -0.3, { out: 0.16 });
  },
  bob: (s) => {
    scalp(s, 1.04);
    sides(s, -0.62, { n: 5, r: 0.2, out: 0.08 });
    fringe(s, 8, { down: 0.34 });
  },
  long: (s) => {
    scalp(s, 1.04);
    sides(s, -1.5, { n: 6, r: 0.21, out: 0.16, z: 0.1 });
    for (const d of [-1, 1]) lock(s, [d * 0.6, 0.8, 0.42], [d * 0.72, -1.2, 0.56], 0.13, 0.02, [d * 0.2, 0, 0.06]);
    fringe(s, 7, { down: 0.34 });
  },
  tail: (s) => {
    scalp(s, 1.02);
    fringe(s, 7, { down: 0.36 });
    s.tube(
      [
        [0.1, 0.98, -0.9, 0.24],
        [0.66, 1.0, -1.16, 0.3],
        [1.06, 0.6, -1, 0.32],
        [1.1, -0.4, -0.8, 0.24],
        [0.96, -1.2, -0.6, 0.04],
      ],
      { seg: 9 },
    );
    sides(s, -0.1, { n: 2, r: 0.1, out: 0.02 });
  },
  /** Parted and drawn back to a knot. */
  bun: (s) => {
    scalp(s, 1.01);
    for (let i = 0; i < 12; i++) {
      const u = (i / 11) * 2 - 1,
        d = Math.sign(u);
      lock(s, [u * 0.1, 1.08, 0.42], [d * (0.7 + Math.abs(u) * 0.12), 0.66 - Math.abs(u) * 0.62, 0.36 - Math.abs(u) * 0.3], 0.13, 0.05, [
        d * 0.16,
        0.18,
        0.1,
      ]);
    }
    sides(s, 0, { n: 2, r: 0.1, out: 0 });
    s.ball(-0.3, 1.24, -0.6, 0.42, 0.36, 0.4, 14);
  },
  thin: (s) => {
    sides(s, -0.56, { n: 5, r: 0.18, out: 0.14 });
    s.ball(0, 0.2, -0.42, 0.86, 0.72, 0.72, 16);
  },
  /** Combed back from the brow in locks that arch over the crown and close behind it. */
  swept: (s) => {
    scalp(s, 1.02);
    for (let i = 0; i < 11; i++) {
      const u = (i / 10) * 2 - 1,
        across = Math.sqrt(1 - u * u * 0.8),
        R = 0.93 + 0.05 * (i & 1),
        from = 0.5 + 0.16 * Math.abs(u);
      s.tube(
        Array.from({ length: 8 }, (_, k) => {
          const a = from + (k / 7) * 2.5,
            up = across * (R + 0.16 * sin((k / 7) * Math.PI));
          return [u * 0.86 + 0.08 * sin(a * 2 + i), 0.36 + sin(a) * up, -0.2 + cos(a) * up, 0.05 + 0.13 * sin(0.35 + (k / 7) * 2.6)];
        }),
        { seg: 7 },
      );
    }
    sides(s, -0.24, { n: 3, out: 0.04, z: -0.2 });
  },
};
const band = (s, ramp, y0, y1, k = 1.07) =>
  s.part(ramp, { metal: true }).loft(
    [
      { y: y1, z: -0.16, rx: 0.8 * k, rz: 0.86 * k },
      { y: y0, z: -0.16, rx: 0.82 * k, rz: 0.88 * k },
    ],
    { seg: 30 },
  );
const spikes = (s, ramp, n, y, h, k = 1.07, gem = null) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      H = h * (i ? 1 : 1.4);
    s.part(ramp, { metal: true }).loft(
      [
        { y: y + H, x: sin(a) * 0.9 * k, z: -0.16 + cos(a) * 0.96 * k, rx: 0.012 },
        { y, x: sin(a) * 0.82 * k, z: -0.16 + cos(a) * 0.88 * k, rx: 0.13 },
      ],
      { seg: 6 },
    );
  }
  if (gem) s.part(gem, { bias: 0.15 }).ball(0, y - 0.02, 0.8, 0.1);
};
const dome = (s, ramp, { rim = ramp, nasal = false, cheeks = true, peak = 0.1, low = -0.7 } = {}) => {
  s.part(ramp, { metal: true }).loft(
    [
      { y: 1.36 + peak, z: -0.2, rx: 0.02 },
      { y: 1.34, z: -0.2, rx: 0.3 },
      { y: 1.22, z: -0.2, rx: 0.56 },
      { y: 1.0, z: -0.18, rx: 0.78, rz: 0.82 },
      { y: 0.66, z: -0.16, rx: 0.93, rz: 0.98 },
      { y: 0.4, z: -0.16, rx: 0.95, rz: 1 },
    ],
    { seg: 32 },
  );
  s.part(ramp, { metal: true, bias: -0.04 }).loft(
    [
      { y: 0.5, z: -0.2, rx: 0.93, rz: 0.96 },
      { y: -0.1, z: -0.2, rx: 0.93, rz: 0.94 },
      { y: low, z: -0.22, rx: 0.9, rz: 0.88 },
    ],
    { from: cheeks ? 0.98 : 1.7, to: TAU - (cheeks ? 0.98 : 1.7), seg: 24 },
  );
  s.part(rim, { metal: true, bias: 0.08 }).loft(
    [
      { y: 0.62, z: -0.16, rx: 0.97, rz: 1.02 },
      { y: 0.4, z: -0.16, rx: 0.99, rz: 1.04 },
    ],
    { seg: 32 },
  );
  if (nasal)
    s.part(rim, { metal: true }).tube(
      [
        [0, 0.6, 0.86, 0.1],
        [0, 0.2, 0.93, 0.07],
        [0, -0.16, 1.02, 0.06],
      ],
      { seg: 7 },
    );
};
const visor = (s, ramp, trim) => {
  s.part(ramp, { metal: true }).loft(
    [
      { y: 1.46, z: -0.1, rx: 0.04 },
      { y: 1.3, z: -0.1, rx: 0.4 },
      { y: 0.9, z: -0.08, rx: 0.84, rz: 0.9 },
      { y: 0.3, z: -0.06, rx: 0.95, rz: 1.02 },
      { y: -0.6, z: -0.06, rx: 0.86, rz: 0.94 },
      { y: -1.06, z: -0.06, rx: 0.68, rz: 0.72 },
    ],
    { seg: 34 },
  );
  s.part(ramp, { metal: true, bias: 0.05 }).loft(
    [
      { y: 0.32, z: 0.02, rx: 0.93, rz: 1.04 },
      { y: 0.02, z: 0.16, rx: 0.88, rz: 1.12 },
      { y: -0.5, z: 0.12, rx: 0.78, rz: 0.98 },
      { y: -0.98, z: 0, rx: 0.6, rz: 0.78 },
    ],
    { from: -1.4, to: 1.4, seg: 26 },
  );
  s.part(trim, { metal: true }).loft(
    [
      { y: 1.34, z: -0.1, rx: 0.1, rz: 0.4 },
      { y: 1.52, z: -0.1, rx: 0.06, rz: 0.36 },
    ],
    { seg: 10 },
  );
  for (const [y, l] of [
    [0.3, 0],
    [0.24, 0],
    [0.27, 0],
    [0.2, 1],
  ])
    s.stroke(
      [
        [-0.7, y, 0.68],
        [-0.36, y, 1],
        [0, y - 0.03, 1.14],
        [0.36, y, 1],
        [0.7, y, 0.68],
      ],
      l ? ramp : 'ink',
      l ? 5 : 0,
      { over: 2, wide: 2 },
    );
  for (let i = 0; i < 4; i++)
    for (const d of [-1, 1])
      s.stroke(
        [
          [d * 0.22, -0.12 - i * 0.13, 1.12 - i * 0.05],
          [d * 0.44, -0.12 - i * 0.13, 0.98 - i * 0.05],
        ],
        'ink',
        0,
        { over: 2, wide: 2 },
      );
  s.stroke(
    [
      [0, 0.14, 1.2],
      [0, -0.9, 0.8],
    ],
    ramp,
    5,
    { over: 2 },
  );
};
const horns = (s, ramp, k = 1) => {
  for (const d of [-1, 1])
    s.part(ramp).tube(
      [
        [d * 0.7, 0.86, -0.1, 0.24],
        [d * 1.12, 1, -0.06, 0.21],
        [d * 1.36 * k, 1.34, 0, 0.15],
        [d * 1.28 * k, 1.78, 0.1, 0.02],
      ],
      { seg: 10 },
    );
};
const plume = (s, ramp) =>
  s.part(ramp).tube(
    [
      [0, 1.36, 0, 0.12],
      [0, 1.72, -0.2, 0.24, 0.3],
      [0.2, 1.64, -0.7, 0.26, 0.34],
      [0.5, 1, -1.14, 0.24, 0.3],
      [0.7, 0.1, -1.2, 0.05],
    ],
    { seg: 10 },
  );
const wingsOn = (s, ramp) => {
  for (const d of [-1, 1])
    for (let i = 0; i < 4; i++)
      s.part(ramp).limb([d * 0.9, 0.5 + i * 0.05, 0.1 - i * 0.12], 0.12, [d * (1.16 + i * 0.05), 1.18 + i * 0.16, -0.24 - i * 0.2], 0.03, {
        flat: 0.5,
      });
};
const hood = (s, ramp, { deep = 0.12, lining = null } = {}) => {
  const R = (k) => [
    { y: 1.4, z: -0.3, rx: 0.02 },
    { y: 1.36, z: -0.26, rx: 0.4 * k },
    { y: 1.2, z: -0.2, rx: 0.7 * k, rz: 0.72 * k },
    { y: 0.92, z: -0.1, rx: 0.92 * k, rz: (0.96 + deep) * k },
    { y: 0.2, z: -0.1, rx: 1.06 * k, rz: (1 + deep) * k },
    { y: -0.6, z: -0.1, rx: 1.04 * k, rz: 0.96 * k },
    { y: -1.3, z: -0.1, rx: 1.12 * k, rz: 0.9 * k },
  ];
  s.part(ramp)
    .loft(R(1), { from: 0.7, to: TAU - 0.7, seg: 30, folds: 7, deep: 0.02 })
    .loft(R(1).slice(0, 4), { seg: 30 });
  s.part(lining || ramp, { line: false, bias: -0.16 }).loft(R(0.95), { from: 0.76, to: TAU - 0.76, seg: 30 });
};
const pointed = (s, ramp, trim, { brim = 1.7, bend = 1 } = {}) => {
  s.push().move(0, 0.12, 0).rot('x', -0.16);
  s.part(ramp).loft(
    [
      { y: 0.86, rx: 0.9, rz: 0.94 },
      { y: 0.66, rx: brim, rz: brim },
      { y: 0.56, rx: brim * 0.98, rz: brim },
      { y: 0.62, rx: 0.9 },
    ],
    { seg: 36, folds: 3, deep: 0.05 },
  );
  s.part(ramp).tube(
    [
      [0, 0.6, -0.1, 0.94, 0.98],
      [0, 1.1, -0.14, 0.76],
      [0.06, 1.7, -0.3, 0.46],
      [0.3 * bend, 2.1, -0.6, 0.24],
      [0.8 * bend, 2.1, -0.8, 0.03],
    ],
    { seg: 20 },
  );
  s.part(trim, { line: false }).loft(
    [
      { y: 0.96, z: -0.12, rx: 0.85, rz: 0.88 },
      { y: 0.72, z: -0.1, rx: 0.93, rz: 0.97 },
    ],
    { seg: 30 },
  );
  s.pop();
};
const wideHat = (s, ramp, trim) => {
  s.push().move(0, 0.62, -0.1).rot('x', -0.1).rot('z', 0.1);
  s.part(ramp).loft(
    [
      { y: 0.24, rx: 0.9 },
      { y: 0.02, rx: 1.7 },
      { y: -0.06, rx: 1.72 },
      { y: 0.02, rx: 0.9 },
    ],
    { seg: 36, folds: 2, deep: 0.06 },
  );
  s.part(ramp).loft(
    [
      { y: 0.86, rx: 0.05 },
      { y: 0.8, rx: 0.66 },
      { y: 0.1, rx: 0.9 },
    ],
    { seg: 28 },
  );
  s.part(trim, { line: false }).loft(
    [
      { y: 0.32, rx: 0.89 },
      { y: 0.1, rx: 0.94 },
    ],
    { seg: 28 },
  );
  s.part('white').tube(
    [
      [-0.8, 0.2, 0.3, 0.08],
      [-1.2, 0.8, -0.1, 0.2, 0.06],
      [-1.3, 1.2, -0.7, 0.03],
    ],
    { seg: 8 },
  );
  s.pop();
};
const mitre = (s, ramp, trim, h = 1) => {
  s.part(ramp).loft(
    [
      { y: 0.9 + h, z: -0.1, rx: 0.05 },
      { y: 0.7 + h * 0.62, z: -0.1, rx: 0.62, rz: 0.4 },
      { y: 0.52, z: -0.14, rx: 0.9, rz: 0.94 },
    ],
    { seg: 30 },
  );
  s.part(trim, { metal: true }).loft(
    [
      { y: 0.72, z: -0.14, rx: 0.9, rz: 0.94 },
      { y: 0.48, z: -0.14, rx: 0.93, rz: 0.98 },
    ],
    { seg: 30 },
  );
  s.part('light', { bias: 0.1 }).ball(0, 0.6, 0.86, 0.12);
  for (const d of [-1, 1])
    s.part(ramp).fan([
      [d * 0.86, 0.5, 0],
      [d * 1, 0.5, -0.5],
      [d * 1.1, -1.5, -0.3],
      [d * 0.9, -1.5, 0.2],
    ]);
};
const mask = (s, ramp) =>
  s.part(ramp).loft(
    [
      { y: -0.14, z: 0, rx: 0.8, rz: 0.94 },
      { y: -0.5, z: 0.06, rx: 0.7, rz: 0.92 },
      { y: -0.98, z: 0, rx: 0.56, rz: 0.72 },
    ],
    { from: -1.7, to: 1.7, seg: 24, folds: 5, deep: 0.02 },
  );

// Shoulders do not turn with the head. y -1 is the pit of the neck.
const neck = (s, ramp, k = 1) =>
  s.part(ramp, { bias: -0.1 }).loft(
    [
      { y: -0.5, z: -0.16, rx: 0.4 * k, rz: 0.42 * k },
      { y: -1.1, z: -0.2, rx: 0.42 * k, rz: 0.42 * k },
      { y: -1.4, z: -0.2, rx: 0.8 * k, rz: 0.5 * k },
    ],
    { seg: 18 },
  );
const chest = (s, ramp, { k = 1, metal = false, low = 0, folds = 0, paint = null } = {}) =>
  s.part(ramp, { metal, bias: metal ? -0.2 : -0.1 }).loft(
    [
      { y: -1.14 - low, z: -0.22, rx: 0.56 * k + low * 0.6, rz: 0.52 },
      { y: -1.36 - low * 0.8, z: -0.22, rx: 1.2 * k, rz: 0.66 },
      { y: -1.62, z: -0.2, rx: 1.66 * k, rz: 0.8 },
      { y: -2.1, z: -0.16, rx: 1.84 * k, rz: 0.96 },
      { y: -2.9, z: -0.16, rx: 1.8 * k, rz: 1 },
    ],
    { seg: 32, sq: 2.4, folds, deep: 0.03, paint },
  );
const pads = (s, ramp, trim, k = 1) => {
  for (const d of [-1, 1]) {
    s.part(ramp, { metal: true, bias: -0.18 }).ball(d * 1.62 * k, -2.16, -0.1, 0.72, 0.5, 0.7, 16);
    s.part(ramp, { metal: true, bias: -0.14 }).ball(d * 1.5 * k, -1.84, -0.1, 0.72, 0.52, 0.72, 16);
    if (trim)
      s.part(trim, { metal: true }).tube(
        Array.from({ length: 9 }, (_, i) => {
          const a = -1.4 + (i / 8) * 2.8;
          return [d * 1.5 * k + sin(a) * 0.72, -2 + 0.02, -0.1 + cos(a) * 0.74, 0.07];
        }),
        { seg: 6 },
      );
  }
};
const collar = (s, ramp, { h = 0.16, open = 1.05, k = 1 } = {}) =>
  s.part(ramp).loft(
    [
      { y: -0.86 + h, z: -0.2, rx: 0.92 * k, rz: 0.82 },
      { y: -1.3, z: -0.2, rx: 0.74 * k, rz: 0.6 },
      { y: -1.7, z: -0.1, rx: 1.3 * k, rz: 0.9 },
    ],
    { from: open, to: TAU - open, seg: 26 },
  );
const gorget = (s, ramp, trim) => {
  s.part(ramp, { metal: true, bias: -0.16 }).loft(
    [
      { y: -0.92, z: -0.16, rx: 0.56, rz: 0.56 },
      { y: -1.24, z: -0.18, rx: 0.62, rz: 0.6 },
      { y: -1.52, z: -0.14, rx: 1.02, rz: 0.82 },
    ],
    { seg: 26 },
  );
  if (trim)
    s.part(trim, { metal: true }).loft(
      [
        { y: -0.88, z: -0.16, rx: 0.59, rz: 0.59 },
        { y: -1, z: -0.16, rx: 0.61, rz: 0.61 },
      ],
      { seg: 26 },
    );
};
const cloak = (s, ramp, { clasp = 'trim' } = {}) => {
  s.part(ramp, { bias: -0.1 }).loft(
    [
      { y: -1.02, z: -0.3, rx: 0.78, rz: 0.6 },
      { y: -1.4, z: -0.26, rx: 1.4, rz: 0.84 },
      { y: -2, z: -0.24, rx: 2, rz: 1.06 },
      { y: -2.9, z: -0.24, rx: 2.1, rz: 1.2 },
    ],
    { from: 0.62, to: TAU - 0.62, seg: 36, folds: 11, deep: 0.05 },
  );
  if (clasp) for (const d of [-1, 1]) s.part(clasp, { metal: true }).ball(d * 0.72, -1.5, 0.52, 0.17);
  if (clasp)
    s.stroke(
      [
        [-0.72, -1.5, 0.6],
        [0, -1.68, 0.8],
        [0.72, -1.5, 0.6],
      ],
      'gold',
      4,
      { over: 1, wide: 2 },
    );
};
const fur = (s, ramp) => {
  s.part(ramp);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + rnd(i, 8) * 0.2,
      R = 1.06 + rnd(i, 9) * 0.3;
    s.limb(
      [sin(a) * R * 0.9, -1.34 - rnd(i, 3) * 0.2, cos(a) * 0.62 - 0.1],
      0.26,
      [sin(a) * (R + 0.34), -1.62 - rnd(i, 4) * 0.3, cos(a) * 0.92 - 0.1],
      0.04,
      { seg: 7 },
    );
  }
};
const beads = (s, ramp) => {
  for (let i = -5; i <= 5; i++)
    s.part(ramp, { bias: 0.05 }).ball(i * 0.17, -1.3 - (1 - (i / 5) ** 2) * 0.52, 0.62 + (1 - Math.abs(i) / 5) * 0.2, 0.105);
};
const scarf = (s, ramp) => {
  s.part(ramp).loft(
    [
      { y: -0.78, z: -0.1, rx: 0.66, rz: 0.72 },
      { y: -1.1, z: -0.06, rx: 0.86, rz: 0.86 },
      { y: -1.46, z: -0.1, rx: 0.96, rz: 0.8 },
    ],
    { seg: 28, folds: 6, deep: 0.05 },
  );
};
/** How far forward the breast comes at a point: the front of `chest`. */
const breast = (x, y) => {
  const rows = [
    [-1.14, 0.56, 0.52, -0.22],
    [-1.36, 1.2, 0.66, -0.22],
    [-1.62, 1.66, 0.8, -0.2],
    [-2.1, 1.84, 0.96, -0.16],
    [-2.9, 1.8, 1, -0.16],
    [-3.4, 1.8, 1, -0.16],
  ];
  const i = Math.max(0, Math.min(4, rows.findIndex((r) => r[0] <= y) - 1)),
    a = rows[i],
    b = rows[i + 1],
    t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))),
    at = (n) => a[n] + (b[n] - a[n]) * t;
  return at(3) + at(2) * Math.max(0, 1 - Math.abs(x / at(1)) ** 2.4) ** (1 / 2.4);
};
/** A flat band over the left shoulder and across the breast. */
const strap = (s, ramp, { wide = 0.21, puff = 0.09 } = {}) => {
  const rows = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12,
      x = 0.98 - t * 1.9,
      y = -1.24 - t * 1.9;
    return [-1, 0, 1].map((e) => {
      const px = x + e * wide * 0.72,
        py = y - e * wide * 0.72 + (i ? 0 : 0.04);
      return [px, py, breast(px, Math.min(-1.2, py)) + puff * (1.9 - t) + (e ? 0 : 0.05)];
    });
  });
  s.part(ramp, { bias: 0.04 }).mesh(rows, { open: true });
};
/** The fan of a bat's wing behind each shoulder. */
const webs = (s, ramp, bone) => {
  for (const d of [-1, 1]) {
    const hub = [d * 1.05, 0.75, -1.2],
      tips = [
        [d * 2.1, 1.5, -1.5],
        [d * 2.3, -0.2, -1.6],
        [d * 1.9, -1.6, -1.6],
        [d * 1.2, -2.2, -1.5],
      ];
    for (let i = 0; i < 3; i++)
      s.part(ramp, { bias: 0.04 - i * 0.04 }).fan([hub, tips[i], V.lerp(V.lerp(tips[i], tips[i + 1], 0.5), hub, 0.2), tips[i + 1]]);
    s.part(bone).limb([d * 0.9, -1.4, -1.1], 0.13, hub, 0.1);
    for (const t of tips) s.part(bone).limb(hub, 0.08, t, 0.03);
  }
};
/** The bones of a neck and a rib cage. */
const ribs = (s) => {
  s.part('ink').ball(0, -2.3, -0.2, 1.05, 0.95, 0.6);
  for (let i = 0; i < 4; i++) {
    const y = -0.86 - i * 0.21;
    s.part('bone', { bias: -0.04 })
      .ball(0, y, -0.1, 0.2, 0.12, 0.19)
      .limb([-0.18, y, -0.14], 0.07, [-0.34, y - 0.06, -0.2], 0.04)
      .limb([0.18, y, -0.14], 0.07, [0.34, y - 0.06, -0.2], 0.04);
  }
  for (let i = 0; i < 4; i++)
    for (const d of [-1, 1])
      s.part('bone').tube(
        [
          [d * 0.08, -1.94 - i * 0.3, 0.62, 0.1],
          [d * 0.62, -1.86 - i * 0.3, 0.5, 0.11],
          [d * 1.12, -2 - i * 0.3, 0.02, 0.11],
          [d * 1, -2.1 - i * 0.3, -0.5, 0.08],
        ],
        { seg: 7 },
      );
  s.part('bone').loft(
    [
      { y: -1.62, z: 0.6, rx: 0.17, rz: 0.1 },
      { y: -2.9, z: 0.66, rx: 0.12, rz: 0.1 },
    ],
    { seg: 10 },
  );
  for (const d of [-1, 1])
    s.part('bone')
      .limb([d * 1.5, -1.5, 0.2], 0.14, [d * 0.12, -1.66, 0.6], 0.11)
      .ball(d * 1.56, -1.58, 0.1, 0.27, 0.24, 0.27);
};
/** A long scar down the near cheek, crossing the eye without touching it: a dark cleft with a light lip, a little bent. */
const scar = (s, skin, side) => {
  for (const line of [
    [
      [0.29, 0.42, 0.74],
      [0.32, 0.34, 0.74],
      [0.35, 0.25, 0.72],
    ],
    [
      [0.38, -0.08, 0.68],
      [0.37, -0.2, 0.7],
      [0.44, -0.34, 0.62],
      [0.43, -0.44, 0.58],
    ],
  ]) {
    s.stroke(
      line.map(([x, y, z]) => [side * x, y, z]),
      skin,
      1,
      { over: 1.6, wide: 2 },
    );
    s.stroke(
      line.map(([x, y, z]) => [side * x + 0.045, y, z]),
      skin,
      5,
      { over: 1.8 },
    );
  }
};
/** A hood that is all there is: cloth over a dark hollow, one piece with the shoulders and torn below. */
const shroud = (ramp, glow) => (s) => {
  const hoodRows = [
    { y: 1.42, z: -0.5, rx: 0.02 },
    { y: 1.36, z: -0.4, rx: 0.42 },
    { y: 1.16, z: -0.26, rx: 0.74, rz: 0.78 },
    { y: 0.8, z: -0.12, rx: 0.96, rz: 1.06 },
    { y: 0.1, z: -0.1, rx: 1.02, rz: 1.06 },
    { y: -0.6, z: -0.14, rx: 0.94, rz: 0.92 },
    { y: -0.94, z: -0.16, rx: 0.88, rz: 0.8 },
  ];
  s.push().rot('y', 0.3);
  s.part(ramp, { soft: true, bias: 0.02 })
    .loft(hoodRows, { from: 0.56, to: TAU - 0.56, seg: 40, folds: 9, deep: 0.03 })
    .loft(hoodRows.slice(0, 4), { seg: 40 });
  s.loft(
    [
      { y: -0.86, z: -0.16, rx: 0.88, rz: 0.82, fold: 0.1 },
      { y: -1.3, z: -0.2, rx: 1.1, rz: 0.8, fold: 0.4 },
      { y: -1.8, z: -0.2, rx: 1.72, rz: 0.95, fold: 0.8 },
      { y: -2.9, z: -0.2, rx: 1.86, rz: 1.1, fold: 1 },
    ],
    { seg: 44, folds: 9, deep: 0.08 },
  );
  // The hem of the hood, an arch round the hollow.
  s.part(ramp, { soft: true, bias: 0.08 }).tube(
    Array.from({ length: 21 }, (_, i) => {
      const a = (i / 20) * 5.6 - 2.8;
      return [sin(a) * 0.62, 0.16 + cos(a) * 0.8, 0.84 - Math.abs(sin(a)) * 0.2 - Math.max(0, cos(a)) * 0.04, 0.17];
    }),
    { seg: 9 },
  );
  for (const [x, y] of [
    [-0.5, 0.9],
    [0.62, 0.4],
    [-0.66, -0.3],
    [0.5, -0.66],
  ])
    s.part(ramp, { soft: true, line: false, bias: 0.1 }).tube(
      [
        [x, y, 0.82, 0.05],
        [x * 1.05, y - 0.3, 0.86, 0.08, 0.05],
        [x * 0.96, y - 0.62, 0.84, 0.01],
      ],
      { seg: 6 },
    );
  s.part('ink', { line: false, soft: true, bias: -0.1 }).ball(0, 0.12, 0.14, 0.86, 0.96, 0.74, 24);
  for (const d of [-1, 1]) {
    s.part(glow, { glow: 0.6, soft: true, line: false })
      .ball(d * 0.28, 0.16, 0.86, 0.17, 0.11, 0.06)
      .tube(
        [
          [d * 0.36, 0.18, 0.84, 0.08],
          [d * 0.6, 0.32, 0.72, 0.05],
          [d * 0.74, 0.5, 0.62, 0.01],
        ],
        { seg: 6 },
      );
    s.part(glow, { glow: 0.99, soft: true, line: false }).ball(d * 0.27, 0.16, 0.95, 0.09, 0.07, 0.05);
  }
  strap(s, 'team', { puff: 0.24 });
  s.pop();
};

/** Plate armour. `cloth` hangs over it or is null; `cape` and `pad`, the colour of the shoulders, are up to the wearer. */
const plateBody =
  (main, cloth = 'team', trim = 'trim', cape = null, pad = main) =>
  (s) => {
    chest(s, main, { metal: true });
    if (cloth) {
      s.part(cloth).loft(
        [
          { y: -1.5, z: -0.14, rx: 1.06, rz: 0.86 },
          { y: -1.8, z: -0.12, rx: 1.34, rz: 1.02 },
          { y: -3, z: -0.12, rx: 1.36, rz: 1.12 },
        ],
        { from: -0.62, to: 0.62, seg: 14, folds: 13, deep: 0.02 },
      );
      for (const d of [-1, 1])
        s.stroke(
          [
            [d * 0.6, -1.5, 0.7],
            [d * 0.78, -3, 0.94],
          ],
          trim,
          d < 0 ? 4 : 3,
          { over: 1, wide: 3 },
        );
    } else
      s.stroke(
        [
          [0, -1.6, 0.8],
          [0, -3, 1],
        ],
        main,
        5,
        { over: 1 },
      ).stroke(
        [
          [0.03, -1.6, 0.8],
          [0.03, -3, 1],
        ],
        main,
        1,
        { over: 1 },
      );
    pads(s, pad, trim);
    gorget(s, main, trim);
    if (cape) cloak(s, cape, { clasp: null });
  };
const robeBody =
  (main, { edge = 'trim', mantle = null, skin = 'fair', neckline = 0.1, coll = null } = {}) =>
  (s) => {
    neck(s, skin);
    chest(s, main, { low: neckline, folds: 9 });
    s.part(edge, { bias: 0.05 })
      .tube(
        [
          [-0.62, -1.24 - neckline, 0.2, 0.09],
          [-0.3, -1.66, 0.62, 0.1],
          [0, -2.1, 0.84, 0.1],
          [0, -3, 0.94, 0.1],
        ],
        { seg: 7 },
      )
      .tube(
        [
          [0.62, -1.24 - neckline, 0.2, 0.09],
          [0.3, -1.66, 0.62, 0.1],
          [0, -2.1, 0.84, 0.1],
        ],
        { seg: 7 },
      );
    if (mantle) cloak(s, mantle);
    if (coll) collar(s, coll);
  };
const bare = (skin, more) => (s) => {
  neck(s, skin, 1.12);
  chest(s, skin, { k: 1.05 });
  s.stroke(
    [
      [0, -1.7, 0.7],
      [0, -2.6, 0.9],
    ],
    skin,
    1,
    { over: 0.6, wide: 2 },
  );
  s.stroke(
    [
      [-0.9, -1.56, 0.4],
      [-0.2, -1.5, 0.6],
    ],
    skin,
    4,
    { over: 0.6, wide: 2 },
  ).stroke(
    [
      [0.9, -1.56, 0.4],
      [0.2, -1.5, 0.6],
    ],
    skin,
    2,
    { over: 0.6, wide: 2 },
  );
  more?.(s);
};
/** Open wings behind the shoulders: the same wing as on the figures, close to. */
const feathers = (s, ramp, tips = ramp, { rise = 11, fan = 0.55, span = 25 } = {}) => {
  for (const d of [-1, 1]) {
    s.push()
      .move(d * 0.7, -1.3, -1.25)
      .size(0.125);
    plumage(s, { d, span, ramp, tips, rise, fan });
    s.pop();
  }
};
const halo = (s) => {
  s.push().move(0, 1.36, -0.2).rot('x', 0.34);
  s.part('light', { glow: 0.8, soft: true, line: false }).tube(
    Array.from({ length: 33 }, (_, i) => [sin((i / 32) * TAU) * 0.82, 0, cos((i / 32) * TAU) * 0.82, 0.06]),
    { seg: 6 },
  );
  s.pop();
};

const LADY = { female: true, jaw: 0.84, chin: 0.8, nose: 0.84, noseW: 0.84, eye: 1.1, brow: 0.75 };
const circle = (s, metal, gem, r = 0.1) => {
  band(s, metal, 0.5, 0.63, 1.1);
  s.part(gem, { bias: 0.15 }).ball(0, 0.565, 0.84, r);
};
const cloth = (s, ramp) =>
  s.part(ramp).loft(
    [
      { y: 0.68, z: -0.16, rx: 0.9, rz: 0.95 },
      { y: 0.46, z: -0.16, rx: 0.92, rz: 0.97 },
    ],
    { seg: 30 },
  );
/** Bare shoulders in a low bodice. */
const bodice =
  (ramp, { k = 0.84, low = 0.58, skin = 'fair' } = {}) =>
  (s) => {
    neck(s, skin, k);
    chest(s, skin, { k });
    chest(s, ramp, { k: k + 0.04, low });
  };
const crown = (s, h, gem) => {
  band(s, 'gold', 0.52, 0.7, 1.1);
  spikes(s, 'gold', 9, 0.68, h, 1.1, gem);
};
const PLAYERS_LEADER = {
  bg: 'azure',
  hair: 'chestnut',
  iris: 'azure',
  body: plateBody('steel', null, 'gold', 'team', 'gold'),
  top: (s) => circle(s, 'gold', 'azure'),
};
const ICE_LORD = {
  bg: 'cobalt',
  hair: 'silver',
  iris: 'frost',
  turn: -0.42,
  body: (s) => {
    chest(s, 'frost');
    pads(s, 'steel', 'team');
    cloak(s, 'white', { clasp: 'steel' });
    fur(s, 'white');
  },
  top: (s) => circle(s, 'steel', 'frost'),
};
const DARK_LORD = {
  bg: 'violet',
  hair: 'raven',
  iris: 'violet',
  nod: 0.16,
  body: (s) => {
    plateBody('iron', null, 'violet', 'violet')(s);
    strap(s, 'team');
  },
};
const BEAST_LORD = {
  bg: 'ember',
  skin: 'tan',
  hair: 'auburn',
  iris: 'gold',
  body: (s) => {
    chest(s, 'leather');
    cloak(s, 'team');
    fur(s, 'tawny');
  },
};

/**
 * Who has a face of their own. bg: the ramp of the room (`room` if the face wants another). `face`: how it differs from FACE;
 * `turn` and `nod` how it is held; `style` one of HAIR. `body` draws shoulders, `top` what is on the head, in its frame.
 * `beast` carves an animal's head instead. What is worn here must be what the figure in people.js or beasts.js wears.
 */
const WHO = {
  // The story
  leader: {
    ...PLAYERS_LEADER,
    style: 'short',
    face: { stern: 0.35, jaw: 0.96 },
  },
  leader_f: {
    ...PLAYERS_LEADER,
    style: 'long',
    face: { ...LADY, stern: 0.3, nose: 0.8, noseW: 0.8, eye: 1.12, brow: 0.7, lips: 0.95 },
  },
  osmer: {
    bg: 'teal',
    skin: 'tan',
    hair: 'silver',
    style: 'thin',
    iris: 'teal',
    turn: 0.34,
    nod: 0.16,
    face: { age: 1, hollow: 0.9, nose: 1.25, hook: 1, brow: 1.4, stern: 0.4, cheek: 1.3, long: 1.05, eye: 0.94 },
    beard: { kind: 'long', long: 1.2 },
    body: robeBody('forest', { edge: 'gold', mantle: 'umber', skin: 'tan' }),
    top: (s) => {
      band(s, 'gold', 0.52, 0.66, 1.08);
      s.part('teal', { bias: 0.15 }).ball(0, 0.6, 0.82, 0.13);
    },
    after: (s) => {
      s.part('gold', { metal: true }).tube(
        Array.from({ length: 15 }, (_, i) => {
          const a = 0.75 + (i / 14) * 4.8;
          return [-1.5 + sin(a) * 0.5, 0.5 - cos(a) * 0.5, 0.6, 0.02 + 0.15 * sin((i / 14) * Math.PI)];
        }),
        { seg: 8 },
      );
      s.part('wood').limb([-1.5, 0, 0.5], 0.09, [-1.5, -3, 0.5], 0.1);
    },
  },
  aldous_fenn: {
    bg: 'forest',
    skin: 'tan',
    hair: 'chestnut',
    style: 'swept',
    iris: 'forest',
    turn: -0.4,
    face: { jaw: 1.14, chin: 1.2, stern: 0.5, brow: 1.2, age: 0.6, wide: 1.03 },
    beard: { kind: 'full' },
    scar: true,
    body: plateBody('steel', 'forest', 'bronze', 'umber'),
  },
  ysolt_marr: {
    bg: 'wine',
    skin: 'tan',
    hair: 'silver',
    style: 'tail',
    iris: 'steel',
    turn: -0.3,
    face: { female: true, stern: 0.8, jaw: 0.96, chin: 0.92, brow: 1.05, nose: 0.98, hollow: 0.5, age: 0.5 },
    scar: true,
    body: (s) => {
      robeBody('wine', { edge: 'gold', skin: 'tan' })(s);
      pads(s, 'iron', 'gold');
      cloak(s, 'charcoal', { clasp: null });
      fur(s, 'fur');
    },
  },
  old_woman: {
    bg: 'water',
    skin: 'tan',
    hair: 'silver',
    style: 'bun',
    iris: 'steel',
    turn: 0.3,
    nod: 0.22,
    size: 0.96,
    face: {
      female: true,
      age: 1.2,
      hollow: 0.7,
      jaw: 0.94,
      chin: 0.94,
      nose: 1.15,
      hook: 0.7,
      noseW: 1.05,
      brow: 0.9,
      cheek: 1.3,
      eye: 0.98,
      lips: 0.8,
      smile: 0.4,
    },
    lip: 'ember',
    body: (s) => {
      neck(s, 'tan', 0.9);
      chest(s, 'slate', { k: 0.8 });
      wrapped(s, 'wine', 'ochre');
    },
  },
  // Men at arms
  fighter: {
    bg: 'umber',
    skin: 'tan',
    hair: 'chestnut',
    style: 'helm_short',
    turn: 0.36,
    nod: 0.02,
    face: { jaw: 1.08, stern: 0.5, brow: 1.15, noseW: 1.12, nose: 0.9 },
    body: (s) => {
      neck(s, 'tan');
      chest(s, 'leather', { low: 0.06 });
      s.part('team').loft(
        [
          { y: -1.36, z: -0.14, rx: 0.9, rz: 0.72 },
          { y: -1.8, z: -0.12, rx: 1.34, rz: 1.02 },
          { y: -3, z: -0.12, rx: 1.36, rz: 1.12 },
        ],
        { from: -0.6, to: 0.6, seg: 14, folds: 13, deep: 0.02 },
      );
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++) s.part('leather', { bias: 0.08 }).ball(d * (1.36 + i * 0.12), -1.76 - i * 0.26, 0, 0.56, 0.34, 0.6, 14);
    },
    top: (s) => dome(s, 'iron', { nasal: true, cheeks: false, low: -0.4 }),
  },
  knight: {
    bg: 'slate',
    closed: true,
    body: plateBody('steel', 'team', 'trim', 'team'),
    top: (s) => {
      visor(s, 'steel', 'trim');
      plume(s, 'team');
    },
  },
  paladin: {
    bg: 'light',
    room: 'ochre',
    hair: 'blond',
    style: 'helm_short',
    iris: 'azure',
    turn: 0.3,
    nod: -0.04,
    face: { stern: 0.2, jaw: 1.1, chin: 1.12, wide: 1.02, brow: 1.1 },
    body: plateBody('steel', 'white', 'gold', 'team'),
    top: (s) => {
      dome(s, 'steel', { rim: 'gold' });
      wingsOn(s, 'white');
    },
  },
  black_knight: {
    bg: 'crimson',
    closed: true,
    body: plateBody('iron', 'team', 'trim', 'charcoal'),
    top: (s) => {
      visor(s, 'iron', 'iron');
      horns(s, 'iron', 1.05);
      for (const d of [-1, 1]) s.stamp([d * 0.32, 0.24, 1.06], ['gg'], { g: ['fire', 4] }, { over: 4, dx: -1 });
    },
  },
  brawler: {
    bg: 'ochre',
    skin: 'tan',
    hair: 'raven',
    style: 'tail',
    iris: 'umber',
    turn: 0.18,
    nod: 0.1,
    face: { jaw: 1.22, chin: 1.2, brow: 1.4, stern: 0.9, noseW: 1.3, nose: 0.86, wide: 1.05 },
    body: bare('tan', (s) => strap(s, 'leather')),
    top: (s) => cloth(s, 'team'),
  },
  swordsman: {
    bg: 'slate',
    hair: 'raven',
    style: 'tail',
    iris: 'umber',
    turn: -0.56,
    face: { stern: 0.6, jaw: 0.9, wide: 0.96, long: 1.06, eye: 0.86 },
    body: robeBody('team', { edge: 'cream' }),
  },
  swordmaster: {
    bg: 'wine',
    skin: 'tan',
    hair: 'silver',
    style: 'tail',
    iris: 'umber',
    turn: -0.34,
    nod: 0.14,
    face: { stern: 0.8, age: 1, hollow: 0.7, long: 1.08, wide: 0.96, eye: 0.84, brow: 1.2 },
    beard: { kind: 'goat', long: 0.2, tache: true },
    scar: true,
    body: (s) => {
      robeBody('charcoal', { edge: 'cream', skin: 'tan' })(s);
      pads(s, 'bronze', 'gold', 1);
    },
  },
  ninja: {
    bg: 'charcoal',
    room: 'slate',
    hair: 'raven',
    iris: 'steel',
    turn: 0.5,
    face: { stern: 0.9, eye: 0.95 },
    body: (s) => {
      chest(s, 'charcoal', { folds: 7 });
      scarf(s, 'team');
    },
    top: (s) => {
      mask(s, 'charcoal');
      hood(s, 'charcoal', { deep: 0 });
      band(s, 'steel', 0.42, 0.66, 1.1);
    },
  },
  ninja_master: {
    bg: 'wine',
    hair: 'raven',
    iris: 'gold',
    turn: 0.24,
    nod: 0.14,
    face: { stern: 1, eye: 0.92, age: 0.4, brow: 1.2 },
    body: (s) => {
      chest(s, 'charcoal');
      pads(s, 'iron', 'gold');
      scarf(s, 'team');
    },
    top: (s) => {
      mask(s, 'wine');
      dome(s, 'iron', { rim: 'gold' });
      horns(s, 'gold', 0.9);
    },
  },
  // Learning
  wizard: {
    bg: 'azure',
    hair: 'silver',
    style: 'thin',
    iris: 'azure',
    nod: 0.16,
    turn: 0.5,
    face: { age: 1, nose: 1.3, hook: 0.8, brow: 1.5, stern: 0.3, hollow: 0.6, long: 1.06 },
    beard: { kind: 'long', long: 1.4 },
    body: robeBody('team', { mantle: 'slate' }),
    top: (s) => pointed(s, 'team', 'trim'),
  },
  mage: {
    bg: 'violet',
    hair: 'chestnut',
    style: 'swept',
    iris: 'fire',
    turn: 0.28,
    nod: 0.02,
    face: { stern: 0.6, hollow: 0.5, nose: 1.1, cheek: 1.2, wide: 0.95, long: 1.05 },
    beard: { kind: 'goat', tache: true },
    body: robeBody('violet', { edge: 'gold', mantle: 'team', coll: 'team' }),
    top: (s) => circle(s, 'gold', 'scarlet', 0.13),
  },
  sorcerer: {
    bg: 'shadow',
    skin: 'ashen',
    hair: 'raven',
    style: 'under',
    iris: 'violet',
    nod: 0.28,
    turn: 0.3,
    face: { stern: 1, hollow: 1.2, cheek: 1.4, eye: 0.94, nose: 1.15, long: 1.08 },
    body: robeBody('charcoal', { edge: 'wine', skin: 'ashen', mantle: 'team', coll: 'charcoal' }),
    top: (s) => hood(s, 'charcoal', { deep: 0.1, lining: 'wine' }),
  },
  witch: {
    bg: 'violet',
    hair: 'violet',
    style: 'long',
    iris: 'venom',
    turn: 0.52,
    nod: 0.12,
    face: { ...LADY, stern: 0.5, jaw: 0.78, chin: 0.72, eye: 1.08, smile: 0.6, lips: 1.05, cheek: 1.2, nose: 1.05 },
    lip: 'wine',
    body: (s) => {
      robeBody('charcoal', { edge: 'violet', neckline: 0.2, mantle: 'team' })(s);
      beads(s, 'gold');
    },
    top: (s) => pointed(s, 'charcoal', 'violet', { brim: 1.8, bend: 1.3 }),
  },
  puppeteer: {
    bg: 'umber',
    hair: 'auburn',
    style: 'bob',
    iris: 'forest',
    turn: 0.24,
    nod: -0.02,
    face: { smile: 0.9, nose: 1.15, brow: 0.9, chin: 0.86, long: 1.04, wide: 0.97 },
    body: robeBody('team', { edge: 'cream', mantle: 'umber' }),
    top: (s) => wideHat(s, 'umber', 'team'),
  },
  puppet_master: {
    bg: 'wine',
    hair: 'silver',
    style: 'bob',
    iris: 'gold',
    turn: 0.46,
    nod: 0.16,
    face: { smile: 0.9, stern: 0.7, nose: 1.25, hollow: 0.8, age: 0.9, brow: 1.2, long: 1.05 },
    beard: { kind: 'goat', long: 0.3, tache: true },
    body: robeBody('wine', { edge: 'gold', mantle: 'team', coll: 'charcoal' }),
    top: (s) => wideHat(s, 'charcoal', 'gold'),
  },
  // Tamers
  beast_tamer: {
    bg: 'ochre',
    skin: 'brown',
    hair: 'raven',
    style: 'wild',
    iris: 'gold',
    turn: 0.3,
    face: { jaw: 1.14, noseW: 1.35, lips: 1.15, stern: 0.5, brow: 1.2 },
    beard: { kind: 'full' },
    body: (s) => {
      neck(s, 'brown', 1.12);
      chest(s, 'leather', { k: 1.05, low: 0.1 });
      strap(s, 'team');
      fur(s, 'fur');
    },
    top: (s) => band(s, 'team', 0.46, 0.64, 1.1),
  },
  beast_master: {
    bg: 'ember',
    skin: 'brown',
    hair: 'raven',
    style: 'helm_short',
    iris: 'gold',
    turn: 0.46,
    nod: 0.12,
    face: { jaw: 1.2, noseW: 1.35, lips: 1.15, stern: 0.9, brow: 1.4, age: 0.5, wide: 1.04 },
    beard: { kind: 'full', long: 0.4 },
    body: bare('brown', (s) => {
      cloak(s, 'tawny', { clasp: null });
      fur(s, 'tawny');
      beads(s, 'bone');
    }),
    top: (s) => {
      dome(s, 'bronze', { cheeks: false, low: -0.4 });
      horns(s, 'bone', 1.1);
    },
  },
  dragon_tamer: {
    bg: 'forest',
    skin: 'tan',
    hair: 'blond',
    style: 'short',
    iris: 'jade',
    turn: -0.32,
    face: { stern: 0.4, jaw: 1.02, noseW: 1.05 },
    scar: true,
    body: (s) => {
      chest(s, 'jade');
      pads(s, 'jade', 'bronze');
      scarf(s, 'team');
    },
  },
  dragon_master: {
    bg: 'jade',
    skin: 'tan',
    hair: 'blond',
    style: 'helm_short',
    iris: 'gold',
    turn: -0.4,
    nod: 0.1,
    face: { stern: 0.8, jaw: 1.12, age: 0.6, brow: 1.2, noseW: 1.05 },
    scar: true,
    body: plateBody('jade', null, 'gold', 'team'),
    top: (s) => {
      dome(s, 'jade', { rim: 'gold' });
      horns(s, 'bone', 0.95);
    },
  },
  // Women
  amazon: {
    bg: 'forest',
    skin: 'tan',
    hair: 'auburn',
    style: 'tail',
    iris: 'forest',
    turn: 0.54,
    nod: 0,
    face: { ...LADY, stern: 0.5, jaw: 0.88, chin: 0.84, eye: 1.08, brow: 0.9, cheek: 1.15 },
    body: (s) => {
      bodice('team2', { skin: 'tan', k: 0.86, low: 0.62 })(s);
      strap(s, 'leather');
    },
    top: (s) => cloth(s, 'team'),
  },
  valkyrie: {
    bg: 'slate',
    hair: 'blond',
    style: 'helm_long',
    iris: 'azure',
    turn: -0.52,
    nod: -0.02,
    face: { ...LADY, stern: 0.3, jaw: 0.82, chin: 0.78, eye: 1.12, wide: 0.97, lips: 0.92 },
    body: (s) => {
      plateBody('steel', null, 'trim')(s);
      scarf(s, 'team');
    },
    top: (s) => {
      dome(s, 'steel', { cheeks: false, low: -0.4 });
      wingsOn(s, 'white');
    },
  },
  battle_maiden: {
    bg: 'ochre',
    hair: 'blond',
    style: 'helm_long',
    iris: 'forest',
    turn: 0.3,
    nod: 0.1,
    face: { ...LADY, stern: 0.7, jaw: 0.94, chin: 0.9, eye: 1.02, brow: 1, nose: 0.98, cheek: 1.25, lips: 1.08, age: 0.3 },
    body: plateBody('gold', 'team', 'white', 'team'),
    top: (s) => {
      dome(s, 'gold', { cheeks: false, low: -0.4 });
      wingsOn(s, 'white');
      plume(s, 'team');
    },
  },
  cleric: {
    bg: 'teal',
    hair: 'blond',
    style: 'under',
    iris: 'teal',
    turn: 0.34,
    nod: 0.18,
    face: { ...LADY, jaw: 0.8, chin: 0.76, eye: 1.16, brow: 0.6, nose: 0.76, noseW: 0.8, smile: 0.5 },
    body: robeBody('white', { edge: 'team' }),
    top: (s) => hood(s, 'white', { lining: 'cream' }),
  },
  priestess: {
    bg: 'azure',
    hair: 'chestnut',
    style: 'helm_long',
    iris: 'umber',
    turn: -0.34,
    nod: 0.1,
    face: { ...LADY, jaw: 0.82, chin: 0.78, eye: 1.12, brow: 0.7, nose: 0.9, wide: 0.96, long: 1.03, smile: 0.2 },
    body: robeBody('team', { edge: 'gold', mantle: 'white' }),
    top: (s) => mitre(s, 'white', 'team', 0.7),
  },
  high_priestess: {
    bg: 'light',
    room: 'ochre',
    hair: 'silver',
    style: 'helm_long',
    iris: 'violet',
    turn: 0.2,
    nod: 0.02,
    face: { ...LADY, jaw: 0.82, chin: 0.8, eye: 1.04, nose: 0.92, cheek: 1.2, long: 1.05, age: 0.6 },
    body: robeBody('white', { edge: 'gold', mantle: 'team' }),
    top: (s) => mitre(s, 'white', 'gold', 1.1),
  },
  princess: {
    bg: 'coral',
    hair: 'blond',
    style: 'long',
    iris: 'azure',
    nod: 0.1,
    turn: 0.4,
    face: { ...LADY, jaw: 0.76, chin: 0.72, eye: 1.22, brow: 0.6, nose: 0.72, noseW: 0.74, smile: 0.5 },
    lip: 'coral',
    body: (s) => {
      bodice('coral', { low: 0.5 })(s);
      cloak(s, 'team');
      beads(s, 'gold');
    },
    top: (s) => crown(s, 0.34, 'crimson'),
  },
  // The leader's four callings
  lord_sword: { like: 'leader' },
  lord_sword_f: { like: 'leader_f' },
  lord_dark: {
    ...DARK_LORD,
    style: 'wild',
    face: { stern: 0.9, hollow: 0.4, jaw: 0.98, eye: 0.96 },
  },
  lord_dark_f: {
    ...DARK_LORD,
    style: 'bob',
    face: { ...LADY, stern: 0.8, eye: 1.05, brow: 0.9 },
    lip: 'wine',
  },
  lord_ice: {
    ...ICE_LORD,
    style: 'bob',
    face: { stern: 0.6, hollow: 0.4, jaw: 0.94, nose: 1.06 },
  },
  lord_ice_f: {
    ...ICE_LORD,
    style: 'long',
    face: { ...LADY, stern: 0.5, jaw: 0.82, chin: 0.78, eye: 1.08, nose: 0.86 },
  },
  lord_beast: {
    ...BEAST_LORD,
    style: 'wild',
    face: { stern: 0.7, jaw: 1.1, brow: 1.2 },
  },
  lord_beast_f: {
    ...BEAST_LORD,
    style: 'tail',
    face: { ...LADY, stern: 0.6, jaw: 0.88, chin: 0.84, eye: 1.06, brow: 0.9 },
  },
  // Shape changers, the dead and the fallen
  werewolf_day: {
    bg: 'slate',
    skin: 'tan',
    hair: 'chestnut',
    style: 'wild',
    iris: 'gold',
    nod: 0.24,
    turn: 0.52,
    face: { stern: 1, brow: 1.6, hollow: 0.6, jaw: 1.1 },
    beard: { kind: 'full' },
    body: (s) => {
      neck(s, 'tan');
      chest(s, 'team', { low: 0.16 });
      fur(s, 'slate');
    },
  },
  weretiger_day: {
    bg: 'ochre',
    skin: 'brown',
    hair: 'auburn',
    style: 'wild',
    iris: 'venom',
    nod: 0.12,
    turn: 0.3,
    face: { stern: 0.8, brow: 1.3, noseW: 1.3, jaw: 1.16, lips: 1.1 },
    body: bare('brown', (s) => {
      strap(s, 'team');
      beads(s, 'bone');
    }),
  },
  werewolf: {
    bg: 'slate',
    turn: 0.62,
    nod: 0.12,
    size: 0.94,
    beast: { kind: 'wolf', ramp: 'slate', coat: 'pale', belly: 'white', iris: 'gold', stern: 0.9 },
    body: (s) => {
      chest(s, 'slate', { k: 1.12, folds: 13 });
      mane(s, 'slate', { long: 0.7 });
      strap(s, 'team');
    },
  },
  weretiger: {
    bg: 'ochre',
    turn: 0.46,
    nod: 0.08,
    size: 0.94,
    beast: { kind: 'tiger', ramp: 'auburn', coat: 'tiger', belly: 'white', nose: 'coral', iris: 'venom', slit: true, stern: 0.7 },
    body: (s) => {
      chest(s, 'auburn', { k: 1.14, folds: 13 });
      bars(s);
      strap(s, 'team');
    },
    top: (s) => whiskersOn(s),
  },
  vampire: {
    bg: 'blood',
    skin: 'ashen',
    hair: 'raven',
    style: 'swept',
    iris: 'crimson',
    nod: 0.12,
    turn: 0.34,
    face: { stern: 0.9, hollow: 1.1, cheek: 1.4, nose: 1.15, smile: 0.4, eye: 0.98, ears: 1.5, long: 1.06, wide: 0.96 },
    lip: 'blood',
    fangs: true,
    body: (s) => {
      neck(s, 'ashen');
      chest(s, 'charcoal');
      s.part('white').fan([
        [-0.4, -1.2, 0.5],
        [0.4, -1.2, 0.5],
        [0.1, -2.6, 1],
      ]);
      strap(s, 'team');
      s.part('charcoal').loft(
        [
          { y: -0.1, z: -0.5, rx: 1.46, rz: 0.9 },
          { y: -1.2, z: -0.3, rx: 0.9, rz: 0.7 },
          { y: -1.9, z: -0.1, rx: 1.7, rz: 1 },
        ],
        { from: 0.95, to: TAU - 0.95, seg: 30 },
      );
      s.part('blood', { line: false }).loft(
        [
          { y: -0.14, z: -0.46, rx: 1.4, rz: 0.84 },
          { y: -1.2, z: -0.26, rx: 0.84, rz: 0.66 },
        ],
        { from: 1.02, to: TAU - 1.02, seg: 30 },
      );
      s.part('crimson', { bias: 0.1 }).ball(0, -1.4, 0.7, 0.16);
    },
  },
  lich: {
    bg: 'venom',
    room: 'violet',
    skull: 'venom',
    body: (s) => {
      chest(s, 'violet', { folds: 9 });
      strap(s, 'team');
      collar(s, 'violet', { h: 0.3 });
      beads(s, 'gold');
    },
    top: (s) => {
      band(s, 'gold', 0.52, 0.72, 1.08);
      spikes(s, 'gold', 9, 0.7, 0.6, 1.08, 'venom');
    },
  },
  skeleton: {
    bg: 'slate',
    skull: 'ink',
    turn: 0.5,
    body: ribs,
    top: (s) => dome(s, 'bronze', { cheeks: false, low: 0.1 }),
  },
  wraith: {
    bg: 'crimson',
    room: 'charcoal',
    skull: 'fire',
    turn: 0.32,
    body: plateBody('iron', 'team', 'iron', 'team'),
    top: (s) => {
      dome(s, 'iron', { low: -0.8 });
      horns(s, 'bone', 1);
    },
  },
  ghost: { bg: 'spirit', closed: true, body: shroud('spirit', 'light') },
  phantom: {
    bg: 'violet',
    closed: true,
    body: shroud('violet', 'fire'),
    top: (s) => {
      band(s, 'gold', 0.72, 0.92, 1.26);
      spikes(s, 'gold', 9, 0.9, 0.36, 1.24);
      s.part('fire', { bias: 0.15 }).ball(0, 0.82, 0.98, 0.13);
    },
  },
  // Winged people
  hawkman: {
    bg: 'azure',
    turn: 0.62,
    nod: 0.06,
    cx: -2,
    size: 0.92,
    beast: { kind: 'hawk', ramp: 'cream', coat: 'falcon', mark: 'umber', back: 'tawny', horn: 'sulphur', iris: 'gold', stern: 0.9 },
    body: (s) => {
      feathers(s, 'tawny', 'umber');
      chest(s, 'tawny', { folds: 11 });
      strap(s, 'team');
    },
    top: (s) => tuft(s, 'tawny'),
  },
  eagleman: {
    bg: 'ochre',
    turn: 0.5,
    nod: -0.02,
    cx: -2,
    size: 0.92,
    beast: { kind: 'hawk', ramp: 'white', horn: 'sulphur', iris: 'gold', stern: 1 },
    body: (s) => {
      feathers(s, 'white', 'ochre');
      plateBody('gold', null, 'gold')(s);
      strap(s, 'team');
      mane(s, 'white', { y: -0.95 });
    },
    top: (s) => tuft(s, 'white', 1.3),
  },
  crowman: {
    bg: 'violet',
    turn: 0.7,
    nod: 0.12,
    cx: -4,
    size: 0.88,
    beast: { kind: 'hawk', beak: 1, ramp: 'charcoal', horn: 'sulphur', iris: 'fire', stern: 0.6 },
    body: (s) => {
      feathers(s, 'charcoal', 'raven', { rise: 13 });
      plateBody('iron', null, 'iron')(s);
      strap(s, 'team');
      mane(s, 'raven', { y: -0.8, long: 0.85 });
    },
  },
  angel: {
    bg: 'light',
    room: 'azure',
    hair: 'blond',
    style: 'long',
    iris: 'azure',
    nod: 0.16,
    turn: 0.34,
    size: 0.9,
    face: { ...LADY, jaw: 0.8, chin: 0.76, eye: 1.16, brow: 0.6, nose: 0.78, smile: 0.5 },
    body: (s) => {
      feathers(s, 'white');
      robeBody('white', { edge: 'team' })(s);
    },
    top: halo,
  },
  cherub: {
    bg: 'azure',
    hair: 'auburn',
    style: 'helm_short',
    iris: 'azure',
    turn: -0.36,
    size: 0.88,
    face: { ...LADY, eye: 1.12, stern: 0.3, nose: 0.82, brow: 0.8, wide: 1.03 },
    body: (s) => {
      feathers(s, 'white', 'azure');
      plateBody('steel', 'team', 'gold')(s);
    },
    top: (s) => {
      dome(s, 'steel', { rim: 'gold', cheeks: false, low: 0.3 });
      plume(s, 'team');
      s.push().move(0, 0.24, 0);
      halo(s);
      s.pop();
    },
  },
  seraph: {
    bg: 'light',
    room: 'ochre',
    hair: 'silver',
    style: 'long',
    iris: 'gold',
    turn: 0.16,
    nod: 0,
    size: 0.88,
    face: { ...LADY, stern: 0.2, nose: 0.9, long: 1.04 },
    body: (s) => {
      feathers(s, 'white', 'gold', { rise: 15, fan: 0.9 });
      feathers(s, 'white', 'gold', { rise: 3, fan: 0 });
      plateBody('gold', 'team', 'gold')(s);
    },
    top: (s) => {
      crown(s, 0.3, 'light');
      s.push().move(0, 0.12, 0);
      halo(s);
      s.pop();
    },
  },
  imp: {
    bg: 'wine',
    room: 'violet',
    skin: 'wine',
    brows: 'charcoal',
    glow: 'gold',
    turn: 0.5,
    nod: 0.18,
    size: 0.92,
    face: { jaw: 0.9, chin: 0.7, brow: 1.5, nose: 1.3, noseW: 1.3, hook: 0.8, smile: 1.6, stern: 0.9, ears: 2, eye: 1.2, cheek: 1.4 },
    fangs: true,
    body: (s) => {
      webs(s, 'wine', 'wine');
      bare('wine', (q) => strap(q, 'team'))(s);
    },
    top: (s) => horns(s, 'charcoal', 0.8),
  },
  demon: {
    bg: 'fire',
    room: 'ember',
    skin: 'crimson',
    brows: 'wine',
    glow: 'sulphur',
    turn: 0.4,
    nod: 0.12,
    size: 1.02,
    face: { jaw: 1.32, chin: 1.3, brow: 2, nose: 0.8, noseW: 1.7, stern: 1.2, ears: 1.8, eye: 1.05, hollow: 0.6, wide: 1.05 },
    tusks: true,
    body: (s) => {
      webs(s, 'wine', 'crimson');
      bare('crimson', (q) => strap(q, 'team'))(s);
    },
    top: (s) => horns(s, 'bone', 1.1),
  },
  devil: {
    bg: 'blood',
    skin: 'slate',
    brows: 'ink',
    glow: 'fire',
    turn: -0.34,
    nod: 0.16,
    size: 1.02,
    face: { jaw: 1.16, chin: 1.35, brow: 1.8, nose: 1.1, noseW: 1.3, hook: 0.6, stern: 1.3, ears: 1.9, hollow: 1.1, cheek: 1.4, long: 1.06 },
    tusks: true,
    body: (s) => {
      webs(s, 'charcoal', 'slate');
      plateBody('iron', null, 'gold')(s);
      strap(s, 'team');
    },
    top: (s) => horns(s, 'gold', 1.1),
  },
  fairy: {
    bg: 'forest',
    hair: 'blond',
    style: 'bob',
    iris: 'jade',
    turn: 0.36,
    face: { ...LADY, jaw: 0.74, chin: 0.68, eye: 1.28, brow: 0.6, nose: 0.66, noseW: 0.7, smile: 0.9, ears: 1.6 },
    body: (s) => {
      gauze(s, 'spirit');
      bodice('forest', { k: 0.74 })(s);
    },
  },
  pixie: {
    bg: 'coral',
    hair: 'auburn',
    style: 'tail',
    iris: 'gold',
    turn: -0.46,
    nod: 0,
    face: { ...LADY, jaw: 0.74, chin: 0.68, eye: 1.26, brow: 0.7, nose: 0.66, noseW: 0.7, smile: 1.2, wide: 1.03, ears: 1.6 },
    body: (s) => {
      gauze(s, 'light');
      bodice('coral', { k: 0.74 })(s);
    },
  },
  sylph: {
    bg: 'cobalt',
    hair: 'silver',
    style: 'long',
    iris: 'violet',
    turn: 0.24,
    nod: 0.12,
    face: { ...LADY, jaw: 0.78, chin: 0.72, eye: 1.18, brow: 0.6, nose: 0.76, long: 1.05, ears: 1.6 },
    body: (s) => {
      gauze(s, 'frost');
      bodice('white', { k: 0.8 })(s);
    },
  },
  mermaid: {
    bg: 'teal',
    hair: 'forest',
    style: 'long',
    iris: 'teal',
    turn: 0.46,
    nod: 0,
    face: { ...LADY, jaw: 0.8, chin: 0.76, eye: 1.18, nose: 0.78, brow: 0.7, ears: 1.5 },
    body: (s) => {
      bodice('coral', { low: 0.66 })(s);
      beads(s, 'white');
    },
    top: (s) => band(s, 'team', 0.5, 0.62, 1.1),
  },
  nixie: {
    bg: 'violet',
    hair: 'azure',
    style: 'long',
    iris: 'violet',
    turn: -0.34,
    nod: 0.08,
    face: { ...LADY, jaw: 0.82, chin: 0.78, nose: 0.9, stern: 0.5, cheek: 1.2, ears: 1.5 },
    body: (s) => {
      bodice('gold', { k: 0.86, low: 0.6 })(s);
      beads(s, 'coral');
    },
    top: (s) => crown(s, 0.5, 'coral'),
  },
  // Giants
  giant: {
    bg: 'umber',
    skin: 'tan',
    hair: 'chestnut',
    style: 'wild',
    size: 1.12,
    turn: 0.32,
    face: { jaw: 1.3, chin: 1.35, brow: 1.7, noseW: 1.6, nose: 1.1, stern: 0.7, eye: 0.8, wide: 1.06 },
    beard: { kind: 'full', long: 0.3 },
    body: bare('tan', (s) => fur(s, 'fur')),
  },
  fire_giant: {
    bg: 'fire',
    room: 'ember',
    skin: 'scarlet',
    hair: 'fire',
    brows: 'fire',
    style: 'wild',
    iris: 'sulphur',
    size: 1.12,
    turn: 0.46,
    nod: 0.12,
    face: { jaw: 1.3, chin: 1.35, brow: 1.7, noseW: 1.5, stern: 1, eye: 0.84, wide: 1.06 },
    beard: { kind: 'full', long: 0.4 },
    body: bare('scarlet', (s) => {
      strap(s, 'team');
      pads(s, 'bronze', 'charcoal');
    }),
  },
  ice_giant: {
    bg: 'frost',
    room: 'cobalt',
    skin: 'cobalt',
    hair: 'white',
    brows: 'white',
    style: 'wild',
    iris: 'frost',
    size: 1.12,
    turn: -0.36,
    face: { jaw: 1.3, chin: 1.35, brow: 1.7, noseW: 1.5, stern: 0.8, eye: 0.84, wide: 1.06, age: 0.5 },
    beard: { kind: 'long', long: 0.8 },
    body: bare('cobalt', (s) => {
      for (const [x, y, h] of [
        [-1.7, -1.6, 1.7],
        [-1.2, -1.4, 1.3],
        [1.7, -1.6, 1.7],
        [1.25, -1.4, 1.2],
      ])
        s.part('frost', { bias: 0.08 }).limb([x, y - 0.4, -0.6], 0.32, [x * 1.16, y + h, -1], 0.02, { flat: 0.7, seg: 5 });
      strap(s, 'team');
      fur(s, 'white');
    }),
  },
  titan: {
    bg: 'ochre',
    skin: 'ashen',
    hair: 'silver',
    style: 'long',
    iris: 'light',
    size: 1.08,
    turn: 0.26,
    nod: 0.02,
    face: { jaw: 1.24, chin: 1.3, brow: 1.6, noseW: 1.3, stern: 0.8, eye: 0.86, age: 0.8 },
    beard: { kind: 'long', long: 0.7 },
    body: plateBody('gold', null, 'gold', 'team'),
    top: (s) => {
      band(s, 'gold', 0.54, 0.72, 1.12);
      spikes(s, 'gold', 9, 0.7, 0.5, 1.12, 'azure');
    },
  },
};
function gauze(s, ramp) {
  for (const d of [-1, 1])
    for (const [x, y, rx, ry, a] of [
      [1.5, 0.2, 0.62, 1.4, -0.5],
      [1.4, -1.4, 0.5, 1, -1.9],
    ])
      s.push()
        .move(d * x, y, -1.3)
        .rot('z', d * a)
        .part(ramp, { bias: 0.1 })
        .plate(
          Array.from({ length: 14 }, (_, i) => [sin((i / 14) * TAU) * rx, cos((i / 14) * TAU) * ry]),
          { thick: 0.04 },
        )
        .pop();
}
/** A shawl drawn close round the neck and crossed on the breast. */
function wrapped(s, ramp, edge) {
  s.part(ramp, { bias: -0.1 }).loft(
    [
      { y: -0.96, z: -0.16, rx: 0.66, rz: 0.62 },
      { y: -1.3, z: -0.16, rx: 1.1, rz: 0.8 },
      { y: -1.8, z: -0.14, rx: 1.66, rz: 1 },
      { y: -2.9, z: -0.14, rx: 1.86, rz: 1.12 },
    ],
    { seg: 36, folds: 9, deep: 0.04 },
  );
  s.part(ramp, { bias: -0.04 }).tube(
    [
      [-0.66, -0.98, 0.3, 0.2, 0.12],
      [-0.2, -1.5, 0.78, 0.3, 0.14],
      [0.6, -2.3, 1.04, 0.36, 0.14],
      [1, -3, 1.04, 0.36, 0.14],
    ],
    { seg: 9 },
  );
  for (const w of [-0.2, 0.2])
    s.stroke(
      [
        [-0.6, -1.1 + w, 0.5],
        [-0.14, -1.56 + w, 0.96],
        [0.66, -2.36 + w, 1.2],
        [1.1, -3 + w, 1.2],
      ],
      edge,
      4,
      { over: 1, wide: 2 },
    );
}
/** Shaggy locks round the neck, of fur or feathers. */
function mane(s, ramp, { y = -0.7, long = 0.6 } = {}) {
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < 20; i++) {
      const a = ((i + ring * 0.5) / 20) * TAU,
        R = 0.66 + ring * 0.24,
        top = y - ring * 0.34;
      lock(
        s.part(ramp, { bias: 0.02 }),
        [sin(a) * R, top, cos(a) * R * 0.8 - 0.16],
        [sin(a) * (R + 0.42), top - long - rnd(i, ring) * 0.24, cos(a) * (R + 0.3) * 0.8 - 0.1],
        0.17,
        0.02,
        [sin(a) * 0.12, 0.05, cos(a) * 0.1],
      );
    }
}
/** Feathers that stand up at the back of a bird's head. */
function tuft(s, ramp, k = 1) {
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1;
    lock(
      s.part(ramp),
      [u * 0.42, 0.92 - Math.abs(u) * 0.14, -0.1],
      [u * 0.66, (1.24 + rnd(i, 7) * 0.2) * (0.85 + 0.15 * k), -0.9 - 0.2 * k],
      0.15,
      0.02,
      [0, 0.16, 0],
    );
  }
}
/** Stripes over the shoulders of a tiger. */
function bars(s) {
  for (const d of [-1, 1])
    for (let i = 0; i < 4; i++)
      s.stroke(
        [
          [d * (0.5 + i * 0.34), -1.34 - i * 0.12, 0.6 - i * 0.14],
          [d * (0.62 + i * 0.36), -1.9, 0.86 - i * 0.14],
          [d * (0.5 + i * 0.36), -2.5, 0.96 - i * 0.12],
        ],
        'ink',
        1,
        { over: 0.8, wide: 4 - (i & 1) },
      );
}
function whiskersOn(s) {
  for (const d of [-1, 1])
    for (const [y, e] of [
      [-0.18, 0],
      [-0.27, -0.16],
      [-0.35, -0.34],
    ])
      s.stroke(
        [
          [d * 0.3, y, 0.86],
          [d * 0.7, y + 0.04 + e * 0.4, 0.8],
          [d * 1.12, y - 0.04 + e, 0.5],
        ],
        'white',
        5,
        { over: 3 },
      );
}
function bareSkull(s, glow, jaw) {
  s.part('bone', { bias: 0.03 })
    .ball(0, 0.36, -0.12, 0.76, 0.76, 0.86, 22)
    .ball(0, 0, 0.1, 0.66, 0.5, 0.66, 18)
    .ball(0, -0.36, 0.32, 0.42, 0.34, 0.44, 16);
  for (const d of [-1, 1]) s.ball(d * 0.48, -0.12, 0.34, 0.22, 0.14, 0.22).limb([d * 0.12, 0.28, 0.72], 0.1, [d * 0.52, 0.32, 0.5], 0.09);
  s.part('bone', { bias: -0.05 }).tube(
    [
      [-0.56, -0.24, 0, 0.12],
      [-0.46, -0.72 - jaw, 0.2, 0.13],
      [-0.14, -0.9 - jaw, 0.54, 0.14],
      [0.14, -0.9 - jaw, 0.54, 0.14],
      [0.46, -0.72 - jaw, 0.2, 0.13],
      [0.56, -0.24, 0, 0.12],
    ],
    { seg: 9 },
  );
  for (const d of [-1, 1]) {
    s.part('ink', { line: false }).ball(d * 0.27, 0.06, 0.66, 0.19, 0.18, 0.12);
    s.part('ink', { line: false }).ball(d * 0.05, -0.2, 0.76, 0.05, 0.1, 0.06);
    if (glow !== 'ink') {
      s.part(glow, { glow: 0.8, line: false, soft: true }).ball(d * 0.27, 0.06, 0.8, 0.075);
      s.part(glow, { glow: 1, line: false, soft: true }).ball(d * 0.27, 0.07, 0.86, 0.04);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.085,
      z = 0.76 - Math.abs(i) * 0.03;
    s.stroke(
      [
        [x, -0.44, z],
        [x, -0.6, z],
      ],
      'bone',
      1,
      { over: 0.8 },
    );
    s.part('bone', { bias: 0.12, line: true }).ball(x + 0.04, -0.72 - jaw, z - 0.06, 0.045, 0.07, 0.04, 6);
  }
  s.stroke(
    [
      [0.2, 0.9, 0.6],
      [0.3, 0.7, 0.66],
      [0.24, 0.6, 0.7],
      [0.36, 0.44, 0.66],
    ],
    'bone',
    1,
    { over: 0.8 },
  );
}

export const PORTRAIT_IDS = [...new Set([...Object.keys(WHO), ...Object.keys(LOOKS)])];
export const MOODS = {
  neutral: {},
  grim: { stern: 0.9, smile: -1.3, open: 0.75 },
  alarmed: { stern: -1.3, open: 1.9, eye: 1.12, smile: -0.8, gape: 1 },
  pale: { open: 0, smile: -0.6, stern: -0.4 },
  glad: { smile: 1.9, stern: -0.6, open: 0.8 },
};

/** The room behind a head: a soft light on one side, dark at the edges, in one ramp. */
function room(s, bmp, ramp) {
  const c = RAMPS[ramp].map((h) => pack(h)),
    W = bmp.w,
    B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < bmp.h; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (bmp.px[i] >>> 24 === 255) continue;
      const u = x / W,
        v = y / bmp.h,
        g = 2.5 - Math.hypot(u - 0.74, (v - 0.34) * 1.1) * 3 + Math.sin(u * 9 + v * 5 + Math.sin(v * 11) * 0.8) * 0.16,
        l = Math.round(g + (B[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.9);
      bmp.px[i] = c[l < 0 ? 0 : l > 2 ? 2 : l];
    }
  return bmp;
}
export function renderPortrait(id, { side = 'player', mood = 'neutral' } = {}) {
  const swap = SIDES[sideOf(side)];
  let who = WHO[id];
  if (who?.like) who = WHO[who.like];
  if (!who) return beastPortrait(id, swap);
  const { size = 1, turn = TURN, nod = 0.06, cx = 0, skin = 'fair' } = who,
    k = 18.6 * size,
    m = MOODS[mood] || MOODS.neutral;
  const s = new Solid(SIZE, SIZE, {
    ox: 32 + cx,
    oy: 28.5 + (size > 1 ? 1 : (1 - size) * 24),
    yaw: 0,
    pitch: 0,
    scale: k,
    swap,
    ambient: 0.14,
    light: V.norm([-0.56, 0.52, 0.62]),
  });
  const place = { turn, nod, cx: s.ox, cy: s.oy, size: k * s.k },
    inHead = (fn) => {
      s.push().rot('y', turn).rot('x', nod);
      fn(s);
      s.pop();
    };
  s.push().rot('y', turn * -0.3);
  who.body?.(s);
  s.pop();
  if (who.skull) inHead(() => bareSkull(s, who.skull, m.gape ? 0.16 : 0));
  else if (who.beast) carveBeast(s, { ...who.beast, open: m.open ?? 1, stern: who.beast.stern + (m.stern || 0) * 0.5 }, place);
  else if (!who.closed) {
    const face = { ...who.face, open: m.open ?? 1, gape: m.gape || 0, eye: (who.face?.eye || 1) * (m.eye || 1) };
    for (const q of ['stern', 'smile']) face[q] = Math.max(-1.6, Math.min(2.2, (face[q] || 0) + (m[q] || 0)));
    carve(s, face, {
      ...place,
      skin: mood === 'pale' && !who.glow ? 'ashen' : skin,
      iris: who.iris || 'umber',
      brows: who.brows || who.hair,
      beard: who.beard,
      beardRamp: who.hair || who.brows,
      lip: who.lip || 'crimson',
      glow: who.glow,
      warm: 1,
    });
    inHead(() => {
      if (who.hair && who.style) HAIR[who.style](s.part(who.hair, { bias: 0.02 }));
      if (who.scar) scar(s, skin, turn > 0 ? -1 : 1);
      for (const d of [-1, 1]) {
        if (who.fangs)
          s.stroke(
            [
              [d * 0.09, -0.52, 0.8],
              [d * 0.09, -0.6, 0.8],
            ],
            'white',
            5,
            { over: 2 },
          );
        if (who.tusks)
          s.part('bone', { bias: 0.05 }).tube(
            [
              [d * 0.17, -0.58, 0.66, 0.07],
              [d * 0.21, -0.44, 0.8, 0.055],
              [d * 0.24, -0.26, 0.8, 0.01],
            ],
            { seg: 7 },
          );
      }
    });
  }
  if (who.top) inHead(who.top);
  if (who.after) who.after(s);
  return { bmp: room(s, s.resolve({ steps: [0.27, 0.43, 0.61, 0.82], dither: 0.06 }), who.room || who.bg), ax: 0, ay: 0 };
}
/** Ids whose portrait was made on purpose: a face of their own here, or a figure that names the `room` it is shown in. */
export const OWN_PORTRAITS = new Set([...Object.keys(WHO), ...Object.keys(LOOKS).filter((id) => LOOKS[id].room)]);
/**
 * Beasts are shown by their own figure, close to and from a little below. Its look says how: `room` the ramp of the wall,
 * `close` [scale, x, y] how large and where the ground point goes, `lantern` for a carved gourd with a light in it.
 */
function beastPortrait(id, swap) {
  const look = LOOKS[lookId(id)];
  if (!look) return null;
  const { build, lantern, room: wall = 'slate' } = look,
    tall = build?.hip ? build.hip + build.torso + 5.4 : 33.4;
  const [k, x, y] = look.close || [3.3, 31, 28 + 3.3 * 0.93 * tall];
  const s = new Solid(SIZE, SIZE, { ox: x, oy: y, yaw: lantern ? -0.05 : 0.52, pitch: lantern ? -0.05 : 0.16, scale: k, swap, ambient: 0.16 });
  s.push();
  poseFigure(s, { ...look, floats: 0 }, { anim: look.draw ? 'cast' : 'idle', key: 0, close: true });
  s.pop();
  const bmp = room(s, s.resolve(), wall);
  if (lantern) candle(bmp);
  return { bmp, ax: 0, ay: 0 };
}
/** A crooked face with a candle behind it: a dark cut, and the light a little inside. */
const CUTS = [
  [
    [-13, 7],
    [-4, 3],
    [-6, -1],
    [-12, 0],
  ],
  [
    [4, 3],
    [12, 9],
    [12, 1],
    [6, -1],
  ],
  [
    [-1, 0],
    [1.6, 0],
    [0.6, -4],
  ],
  [
    [-14, -5],
    [-8, -7],
    [-6, -5.4],
    [-3, -8],
    [0, -6.4],
    [3, -8.4],
    [6, -6],
    [9, -8],
    [14, -4],
    [9, -12],
    [2, -14],
    [-6, -13],
  ],
];
function candle(bmp) {
  model(
    bmp,
    31,
    19,
    (q) => {
      for (const p of CUTS) {
        const mid = (k) => p.reduce((n, a) => n + a[k], 0) / p.length,
          cx = mid(0),
          cy = mid(1);
        q.part('leather', { line: false, bias: -0.5 }).plate(p, { thick: 0.4 });
        q.part('fire', { glow: 0.97, line: false }).plate(
          p.map(([a, b]) => [cx + (a - cx) * 0.78 + 0.5, cy + (b - cy) * 0.7 - 0.5]),
          { thick: 0.4, z: 2 },
        );
      }
    },
    { resolve: { outline: false } },
  );
}
