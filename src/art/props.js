// Things on a battle ground, as large beside the fighters as they should be: a man is about 55 high, a door 66. Units are
// logical pixels. In a prop's own space its front looks along z; the ground decides where it turns.
import { FRONT, PITCH, Solid } from './solid.js';
import { warnOnce } from './warn.js';
import { shadow } from './standing.js';
import { TAU, box, pick, roof, stonework } from './builds.js';

const { sin, cos, abs } = Math;
const METAL = { metal: true };
/** Light that is not dimmed at night: `resolve` gives it colours of the fire ramp, which fields.js leaves alone. */
const fire = (s, step) => s.part('fire', { line: false, min: step, max: step });
const flames = (s, x, y, z, k) => [[1, 2], [0.7, 3], [0.42, 4]].forEach(([r, step], i) => {
  fire(s, step);
  for (const [dx, high] of [[0, 1], [-0.55, 0.62], [0.55, 0.7]]) s.tube([[x + dx * 8 * k * r, y, z + i * 5, 3 * k * r], [x + dx * 9 * k * r, y + 6 * k * r, z + i * 5, 5 * k * r], [x + dx * 7 * k * r + 1.4, y + 13 * k * r * high, z + i * 5, 3 * k * r], [x + dx * 8 * k * r, y + 22 * k * r * high, z + i * 5, 0.2]], { seg: 8 });
});

// ---- Rock
/** A standing rock with a broken top: flat faces, a little narrower as it rises. */
function crag(s, ramp, x, z, R, h, seed, { cap = null } = {}) {
  const seg = 8, rows = [0, 0.34, 0.68, 0.94, 1].map((t, i) => Array.from({ length: seg }, (_, j) => {
    const a = (j / seg) * TAU + seed, r = R * (1.08 - t * 0.42) * (0.8 + pick(seed + j, 1) * 0.36 + (pick(seed + j, i + 2) - 0.5) * 0.14) * (i === 4 ? 0.62 : 1);
    return [x + sin(a) * r + t * R * 0.16, h * t + (i > 2 ? (pick(seed + j, 9) - 0.5) * R * 0.4 : 0), z + cos(a) * r];
  }));
  rows.push(rows[4].map(() => [x + R * 0.16, h, z]));
  s.part(ramp).mesh(rows.reverse(), { flat: true, paint: (i) => (cap && i < 2 ? cap : null) });
  s.stroke([[x - R * 0.1, h * 0.7, z + R * 0.8], [x + R * 0.1, h * 0.46, z + R * 0.9], [x - R * 0.05, h * 0.26, z + R]], ramp, 1, { over: 6 });
}
const stones = (s, ramp, list) => { for (const [x, z, R, k, seed] of list) crag(s, ramp, x, z, R, R * k, seed); };
const column = (s, x, z, h, { R = 7, broken = true } = {}) => {
  box(s, 'marble', [x, 0, z], [R * 2.7, 4, R * 2.7]);
  s.part('marble').loft([{ y: h, x, z, rx: 0.1 }, { y: h - (broken ? 3 : 0), x, z, rx: R * 0.9 }, { y: 5, x, z, rx: R }, { y: 4, x, z, rx: R * 1.24 }], { seg: 24, folds: 12, deep: 0.05 });
};

// ---- Buildings
/** A house front with its door. Only its lower part is in the picture where it stands at the far edge. */
function houseFront(s, { wall, trim, top, stone = false, w = 96, h = 78, d = 46 }) {
  if (stone) stonework(s, [0, 0, 0], [w, h, d], { ramp: wall, step: 8, long: 15, tone: 2, bias: 0.12 });
  else {
    box(s, wall, [0, 0, 0], [w, h, d]);
    stonework(s, [0, 0, 1], [w + 2, 12, d + 2], { step: 6, long: 13, bias: 0.06 });
    for (const x of [-w / 2 + 3, -w * 0.16, w * 0.2, w / 2 - 3]) box(s, trim, [x, 12, d / 2], [5, h - 12, 2.4]);
    for (const y of [h * 0.6, h - 5]) box(s, trim, [0, y, d / 2 + 0.4], [w, 5, 2.4]);
  }
  const door = w * 0.02 - 1;
  box(s, 'stone', [door, 0, d / 2 + 2], [34, 3.4, 8], { bias: 0.1 });
  box(s, trim, [door, 3, d / 2], [31, 56, 4]);
  box(s, 'wood', [door, 3, d / 2 + 0.6], [25, 52, 5]);
  for (const x of [-6, 0, 6]) s.stroke([[door + x, 4, d / 2 + 3.4], [door + x, 54, d / 2 + 3.4]], 'wood', 1, { over: 1 });
  s.part('iron', METAL).ball(door + 8, 28, d / 2 + 5, 1.8);
  for (const x of [-w * 0.33, w * 0.35]) {
    box(s, trim, [x, 27, d / 2], [21, 23, 3]);
    s.part(s.dark ? 'fire' : 'slate', s.dark ? { line: false, min: 4, max: 4 } : { bias: -0.2 });
    s.fan([[x - 8, 30, d / 2 + 1.8], [x + 8, 30, d / 2 + 1.8], [x + 8, 47, d / 2 + 1.8], [x - 8, 47, d / 2 + 1.8]]);
    for (const [a, b] of [[[x, 30], [x, 47]], [[x - 8, 38.4], [x + 8, 38.4]]]) s.stroke([[...a, d / 2 + 2.4], [...b, d / 2 + 2.4]], trim, 1, { over: 1, wide: 2 });
  }
  roof(s, top, [0, h, 0], [w, 40, d], { over: 7 });
}

/** `size` is the room above the foot; `below` the room under it. `shadow` is [reach sideways, reach down]. */
const PROPS = {
  // ---- Nature
  boulders: { size: [96, 52], below: 24, shadow: [34, 13], draw: (s) => stones(s, 'rock', [[-10, -4, 17, 1.4, 3], [13, 5, 12, 1.1, 8], [-1, 17, 7, 0.9, 5], [26, -4, 6, 1, 12]]) },
  snowrocks: { size: [96, 52], below: 24, shadow: [34, 13], draw(s) { crag(s, 'rock', -10, -4, 17, 25, 3, { cap: 'snow' }); crag(s, 'rock', 13, 5, 12, 14, 8, { cap: 'snow' }); crag(s, 'rock', -1, 17, 7, 6, 5); } },
  crag: { size: [150, 130], below: 44, shadow: [54, 22], draw: (s) => { stones(s, 'rock', [[-14, -10, 25, 3.7, 4], [18, -4, 21, 2.7, 9], [-26, 16, 16, 1.9, 14], [8, 22, 15, 1.2, 6], [34, 18, 9, 0.9, 2]]); for (const [x, y, z] of [[-24, 31, 26], [10, 18, 34], [20, 58, 6]]) s.part('leaf', { bias: 0.04 }).ball(x, y, z, 6, 2.6, 4).ball(x + 5, y - 1.4, z, 4, 2, 3); } },
  icecrag: {
    size: [150, 130],
    below: 44,
    shadow: [54, 22],
    draw(s) {
      crag(s, 'rock', -14, -10, 25, 92, 4, { cap: 'snow' });
      crag(s, 'rock', 18, -4, 21, 58, 9, { cap: 'snow' });
      crag(s, 'rock', -26, 16, 16, 30, 14, { cap: 'snow' });
      for (const [x, z, h, lean] of [[8, 24, 34, 4], [17, 20, 24, 9], [0, 28, 20, -4], [26, 24, 13, 7]]) s.part('frost', { bias: 0.04 }).loft([{ y: h, x: x + lean, z, rx: 0.2 }, { y: h * 0.7, x: x + lean * 0.7, z, rx: 5 }, { y: 0, x, z, rx: 5.6 }], { seg: 6, flat: true });
      s.part('snow').ball(-8, 0, 30, 28, 6, 9, 20).ball(26, 0, 26, 17, 5, 8, 18);
    },
  },
  basalt: { // six-sided pillars of black rock
    size: [150, 130],
    below: 44,
    shadow: [54, 22],
    draw(s) {
      for (const [x, z, h] of [[-24, -14, 66], [-8, -18, 92], [9, -16, 78], [25, -12, 48], [-32, 2, 40], [-16, 0, 74], [1, 2, 56], [18, 4, 36], [-24, 17, 25], [-7, 19, 34], [11, 20, 17], [33, 18, 11]]) s.part('charcoal', { bias: 0.06 }).loft([{ y: h, x, z, rx: 0.1 }, { y: h, x, z, rx: 9.4 }, { y: 0, x, z, rx: 9.8 }], { seg: 6, flat: true });
      fire(s, 3).tube([[-12, 0, 34, 2], [-4, 0.6, 31, 2.6], [6, 0.4, 34, 2.2], [16, 0.4, 32, 1]], { seg: 6 });
    },
  },
  cinders: { size: [96, 52], below: 24, shadow: [34, 13], draw(s) { stones(s, 'charcoal', [[-10, -4, 16, 1.2, 3], [13, 5, 12, 1.1, 8], [26, -6, 6, 1, 12]]); s.stroke([[-14, 14, 12], [-8, 9, 13], [-12, 3, 14]], 'fire', 3, { over: 12, wide: 2 }).stroke([[12, 9, 15], [17, 4, 16]], 'fire', 4, { over: 12, wide: 2 }); } },
  vent: { // a cone with fire in its mouth
    size: [104, 46],
    below: 34,
    shadow: [42, 17],
    draw(s) {
      s.part('ember', { bias: -0.08 }).loft([{ y: 27, rx: 11 }, { y: 24, rx: 14 }, { y: 10, rx: 24 }, { y: 0, rx: 38 }], { seg: 13, flat: true, folds: 5, deep: 0.12 });
      fire(s, 4).ball(0, 25, 0, 11, 1.6, 11, 16);
      fire(s, 3).tube([[4, 26, 10, 3], [9, 14, 20, 3], [8, 4, 31, 2.6], [13, 0, 38, 1]], { seg: 7 });
    },
  },
  gorse: {
    size: [80, 48],
    below: 20,
    shadow: [27, 10],
    draw(s) {
      for (const [x, z, R] of [[-11, -4, 12], [10, -2, 13], [0, 8, 10]]) { s.part('leaf').ball(x, R * 0.7, z, R, R * 0.86, R); for (let i = 0; i < 9; i++) { const a = pick(x + 30, i) * TAU, y = pick(x + 31, i); s.ball(x + cos(a) * R * 0.7, R * (0.5 + y * 0.8), z + sin(a) * R * 0.7, R * 0.36, undefined, undefined, 7); } }
      for (let i = 0; i < 22; i++) { const x = (pick(i, 61) - 0.5) * 40; s.dot([x, 6 + pick(i, 62) * 13, 14], 'sulphur', i % 3 ? 4 : 5, { over: 14, wide: 2 }); }
    },
  },
  rushes: {
    size: [80, 66],
    below: 20,
    draw(s) {
      for (let i = 0; i < 34; i++) {
        const x = (pick(i, 71) - 0.5) * 52, z = (pick(i, 72) - 0.5) * 24, h = 20 + pick(i, 73) * 26, lean = (pick(i, 74) - 0.5) * 11;
        s.stroke([[x, 0, z], [x + lean * 0.3, h * 0.6, z], [x + lean, h, z]], i % 3 ? 'olive' : 'grass', 2 + (i % 3), { over: 1, wide: i % 2 ? 2 : 1, soft: true });
        if (i % 5 === 0) s.part('umber').limb([x + lean, h - 2, z], 1.9, [x + lean, h + 6, z], 1.9);
      }
    },
  },
  stump: { size: [60, 36], below: 18, shadow: [18, 8], draw(s) { s.part('umber').loft([{ y: 17, rx: 9 }, { y: 6, rx: 10 }, { y: 0, rx: 15 }], { seg: 18, folds: 5, deep: 0.16 }); s.part('wood').ball(0, 17, 0, 8.6, 1.2, 8.6, 18); s.stroke([[-4, 18.4, 2], [0, 18.4, 5], [4, 18.4, 1], [0, 18.4, -3], [-4, 18.4, 2]], 'wood', 2, { over: 2 }); s.part('leaf', { bias: 0.04 }).ball(10, 3, 9, 4, 2, 3); } },
  bones: { // the ribs of something large
    size: [100, 56],
    below: 24,
    shadow: [32, 10],
    draw(s) {
      s.part('bone').tube([[-30, 3, 0, 2.4], [-10, 5, 0, 3], [14, 4, 0, 2.6], [32, 1, 0, 1.4]], { seg: 8 });
      for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { const x = -18 + i * 8, h = 27 - abs(i - 1.6) * 4.4; s.part('bone').tube([[x, 5, 0, 1.6], [x + 1, h * 0.7, d * 13, 1.5], [x + 3, h, d * 11, 1.2], [x + 4, h + 3, d * 5, 0.4]], { seg: 6 }); }
      s.part('bone').ball(-37, 6, 4, 8, 6.4, 6.4).limb([-40, 4, 7], 4, [-48, 2, 11], 3);
      s.part('ink', { line: false, bias: -0.3 }).ball(-38, 7.4, 10, 2, 2, 1.4);
    },
  },

  // ---- Remains and country things
  columns: {
    size: [150, 112],
    below: 44,
    shadow: [52, 20],
    draw(s) {
      column(s, -32, -14, 86);
      column(s, 2, -20, 54);
      column(s, 34, -10, 70);
      column(s, -16, 18, 21);
      s.part('marble').limb([14, 7, 25], 7, [44, 7, 18], 7, { seg: 14 });
      s.part('marble', { bias: -0.06 }).ball(13, 7, 25, 3, 7, 7);
    },
  },
  fence: { size: [110, 44], below: 40, draw(s) { for (const x of [-40, 0, 40]) s.part('wood').limb([x, 0, 0], 2.8, [x, 30, 0], 2.6); for (const y of [12, 23]) s.part('wood', { bias: -0.03 }).limb([-46, y + 1, 2.4], 1.9, [46, y - 1, 2.4], 1.9); } },
  signpost: { size: [60, 74], below: 14, shadow: [9, 4], draw(s) { s.part('wood').limb([0, 0, 0], 2.8, [0, 58, 0], 2.4); for (const [y, d] of [[47, 1], [34, -1]]) { s.part('wood', { bias: 0.04 }).plate([[-d * 5, y], [d * 19, y], [d * 26, y + 5], [d * 19, y + 10], [-d * 5, y + 10]], { thick: 3, z: 3 }); s.stroke([[d * 1, y + 5, 5], [d * 16, y + 5, 5]], 'wood', 1, { over: 2, wide: 2 }); } } },

  // ---- In a town
  cottage: { size: [190, 140], below: 60, draw: (s) => houseFront(s, { wall: 'cream', trim: 'umber', top: 'ember' }) },
  stonehouse: { size: [190, 140], below: 60, draw: (s) => houseFront(s, { wall: 'stone', trim: 'wood', top: 'slate', stone: true }) },
  parapet: { size: [140, 54], below: 50, draw(s) { stonework(s, [0, 0, 0], [101, 19, 12], { step: 6.4, long: 14, bias: 0.14 }); box(s, 'stone', [0, 19, 0], [101, 4, 16], { bias: 0.1 }); } },
  lamp: {
    size: [40, 96],
    below: 14,
    shadow: [9, 4],
    draw(s) {
      s.part('iron', METAL).loft([{ y: 6, rx: 3 }, { y: 0, rx: 6 }], { seg: 10 }).limb([0, 4, 0], 1.9, [0, 64, 0], 1.6);
      s.part(s.dark ? 'fire' : 'cream', { min: s.dark ? 4 : 2, line: false }).loft([{ y: 79, rx: 5.6 }, { y: 66, rx: 4 }], { seg: 6 });
      s.part('iron', METAL).loft([{ y: 86, rx: 0.4 }, { y: 79, rx: 7.6 }], { seg: 6, flat: true }).loft([{ y: 67, rx: 5 }, { y: 64, rx: 4 }], { seg: 6 });
    },
  },
  well: {
    size: [80, 92],
    below: 28,
    shadow: [26, 12],
    draw(s) {
      s.part('stone', { bias: 0.1 }).loft([{ y: 22, rx: 21 }, { y: 0, rx: 21 }], { seg: 22 });
      for (const y of [7, 14]) s.stroke(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 3.2; return [sin(a) * 21, y, cos(a) * 21]; }), 'stone', 1, { over: 1.5 });
      s.part('stone', { bias: 0.16 }).loft([{ y: 25, rx: 15 }, { y: 25, rx: 23 }, { y: 21, rx: 23 }], { seg: 22 });
      s.part('ink', { line: false, bias: -0.3 }).ball(0, 24.6, 0, 15, 0.8, 15, 20);
      for (const x of [-19, 19]) s.part('wood').limb([x, 20, 0], 2.4, [x, 60, 0], 2.2);
      s.part('wood').limb([-21, 47, 0], 2, [21, 47, 0], 2);
      s.stroke([[0, 47, 2], [0, 34, 2]], 'cream', 3, { over: 4 });
      s.part('wood', { bias: -0.06 }).loft([{ y: 36, rx: 5 }, { y: 27, rx: 4 }], { seg: 12 });
      roof(s, 'ember', [0, 59, 0], [50, 19, 36]);
    },
  },
  barrels: {
    size: [90, 74],
    below: 26,
    shadow: [31, 12],
    draw(s) {
      for (const [x, y, z] of [[-13, 0, -4], [13, 0, -2], [2, 0, 16]]) {
        s.part('wood').loft([{ y: y + 31, x, z, rx: 0.1 }, { y: y + 31, x, z, rx: 9.6 }, { y: y + 16, x, z, rx: 12.6 }, { y, x, z, rx: 9.8 }], { seg: 20 });
        for (const h of [7, 24]) s.part('iron', METAL).loft([{ y: y + h + 1.5, x, z, rx: 12 }, { y: y + h - 1.5, x, z, rx: 12 }], { seg: 20 });
      }
    },
  },
  crates: {
    size: [96, 74],
    below: 30,
    shadow: [32, 13],
    draw(s) {
      for (const [x, y, z, a, k] of [[-12, 0, -4, 0.1, 27], [17, 0, 6, -0.25, 23], [-10, 27, -5, -0.3, 20]]) s.at(() => {
        s.move(x, y, z).rot('y', a);
        box(s, 'wood', [0, 0, 0], [k, k, k]);
        for (const [u, v, w, h] of [[0, 0, k, 4], [0, k - 4, k, 4], [-k / 2 + 2, 0, 4, k], [k / 2 - 2, 0, 4, k]]) { box(s, 'wood', [u, v, k / 2], [w, h, 2.4], { bias: 0.08 }); box(s, 'wood', [-k / 2, v, u], [2.4, h, w], { bias: 0.08 }); }
      });
    },
  },
  stall: { // a market stand under striped cloth
    size: [130, 116],
    below: 44,
    shadow: [44, 18],
    draw(s) {
      for (const x of [-36, 36]) for (const [z, h] of [[-14, 72], [16, 60]]) s.part('wood').limb([x, 0, z], 2, [x, h, z], 2);
      box(s, 'wood', [0, 0, 8], [76, 29, 20]);
      box(s, 'wood', [0, 29, 8], [82, 3.4, 26], { bias: 0.08 });
      for (let i = 0; i < 11; i++) for (const z of [4, 14]) s.part(['scarlet', 'sulphur', 'leaf'][Math.floor(i / 4)]).ball(-32 + i * 6.4, 35.4, z, 3.4);
      const cloth = Array.from({ length: 5 }, (_, i) => Array.from({ length: 13 }, (_, j) => [-42 + j * 7, 80 - i * 6.4 - (i === 4 ? 3 + (j % 2) * 3 : 0), -20 + Math.min(i, 3.4) * 14]));
      s.part('cream', { bias: 0.04 }).mesh(cloth, { open: true, paint: (i, j) => (j % 4 < 2 ? 'crimson' : null) });
    },
  },
  cart: {
    size: [130, 74],
    below: 36,
    shadow: [44, 15],
    draw(s) {
      box(s, 'wood', [-4, 17, 0], [58, 4, 32]);
      for (const z of [-15, 15]) box(s, 'wood', [-4, 21, z], [58, 12, 3], { bias: 0.04 });
      box(s, 'wood', [-32, 21, 0], [3, 12, 32]);
      for (let i = 0; i < 16; i++) s.part('gold', { line: i % 3 === 0 }).ball(-24 + pick(i, 51) * 40, 28 + pick(i, 52) * 9, -9 + pick(i, 53) * 18, 9, 6.4, 7, 8);
      for (const z of [-10, 10]) s.part('wood').limb([25, 19, z], 2, [54, 5, z], 1.8);
      for (const z of [-19, 20]) {
        s.part('umber').tube(Array.from({ length: 23 }, (_, i) => { const a = (i / 22) * TAU; return [-6 + sin(a) * 15, 16 + cos(a) * 15, z, 2.2]; }), { seg: 6 });
        for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.3; s.part('wood').limb([-6 + sin(a) * 14, 16 + cos(a) * 14, z], 1.2, [-6 - sin(a) * 14, 16 - cos(a) * 14, z], 1.2); }
        s.part('iron', METAL).ball(-6, 16, z, 3.6);
      }
    },
  },

  // ---- On a wall
  battlement: { size: [160, 66], below: 60, draw(s) { stonework(s, [0, 0, 0], [121, 24, 15], { step: 8, long: 17, bias: 0.14 }); for (const x of [-45, -15, 15, 45]) stonework(s, [x, 24, 0], [18, 20, 15], { step: 10, long: 30, bias: 0.14 }); } },
  turret: {
    size: [120, 130],
    below: 40,
    shadow: [44, 18],
    draw(s) {
      s.part('stone', { bias: 0.1 }).loft([{ y: 88, rx: 36 }, { y: 80, rx: 36 }, { y: 73, rx: 31 }, { y: 0, rx: 33 }], { seg: 26 });
      for (let y = 9; y < 72; y += 9) s.stroke(Array.from({ length: 17 }, (_, i) => { const a = (i / 16 - 0.5) * 3.4; return [sin(a) * 32.4, y, cos(a) * 32.4]; }), 'stone', 2, { over: 2 });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.at(() => { s.rot('y', a); box(s, 'stone', [0, 88, 32], [13, 15, 7], { bias: 0.12 }); }); }
      s.at(() => { s.rot('y', -0.5); box(s, 'ink', [0, 36, 31.6], [4.4, 21, 3], { bias: 0.1, line: false }); });
    },
  },
  brazier: {
    size: [60, 92],
    below: 18,
    shadow: [15, 6],
    draw(s) {
      for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; s.part('iron', METAL).limb([sin(a) * 13, 0, cos(a) * 13], 1.6, [sin(a) * 4, 33, cos(a) * 4], 1.5); }
      s.part('iron', METAL).loft([{ y: 43, rx: 14 }, { y: 34, rx: 10 }, { y: 30, rx: 4 }], { seg: 18 });
      flames(s, 0, 42, 2, 1.25);
    },
  },
  shot: { size: [80, 56], below: 24, shadow: [26, 11], draw(s) { for (const [y, n, z0] of [[8, 3, 0], [21, 2, 0], [34, 1, 0]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s.part('stone', { bias: 0.04 }).ball((i - (n - 1) / 2) * 16, y, z0 + (j - (n - 1) / 2) * 16, 8.6, undefined, undefined, 14); } },
};

/** A prop as { bmp, ax, ay }, or null. `dark` lights its lamps and windows. */
export function renderProp(id, { turn = 0, size = 1, dark = false } = {}) {
  const prop = PROPS[id];
  if (!prop) return null;
  const { size: [w, h], below, shadow: cast, draw } = prop, W = Math.ceil(w * size) + 8, H = Math.ceil(h * size) + 8, ax = Math.round(W / 2);
  const s = new Solid(W, H + Math.ceil(below * size), { ox: ax, oy: H, yaw: FRONT + turn, pitch: PITCH, scale: size });
  s.dark = dark;
  draw(s);
  const bmp = s.resolve();
  if (cast) shadow(bmp, ax + cast[0] * 0.14 * size, H + cast[1] * 0.2 * size, cast[0] * size, cast[1] * size);
  return { bmp, ax, ay: H };
}
/** For a ground that asks for a prop nobody has drawn. */
export const missingProp = (id) => warnOnce('prop', id, 'nothing');
