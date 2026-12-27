// What stands on the map: trees, mountains, towns, temples, bases and walls. Sizes are in map pixels (16 to a tile), the
// anchor is the middle of the foot. They are drawn at the scale they will be shown at, so they are always sharp.
import { Solid } from './solid.js';
import { MAT, PACKED, SIDES, sideOf } from './palette.js';
import { Bitmap, hash2 } from './raster.js';
import { GROWN_IDS, renderGrown } from './growth.js';
import { TERRAINS, terrainId } from './terrains.js';
import { TAU, banner, box, gateway, leafy, mound, mountain, pane, pick, pine, rocks, roof, stonework, teeth, tower } from './builds.js';

const { sin, cos, PI } = Math;
const house = (s, x, z, [w, h, d], wall, top, seed) => s.at(() => {
  s.move(x, 0, z).rot('y', (seed % 2 ? 0.5 : -0.35) + pick(seed, 4) * 0.2);
  box(s, wall, [0, 0, 0], [w, h, d]);
  roof(s, top, [0, h, 0], [w, h * 0.95, d]);
  pane(s, [-w * 0.22, h * 0.6, d / 2 + 0.1]);
  pane(s, [w * 0.24, h * 0.6, d / 2 + 0.1]);
  if (seed % 3 === 0) box(s, 'stone', [w * 0.28, h * 1.2, -d * 0.1], [1.2, h * 0.9, 1.2]);
});

/**
 * `size` is the room above the foot, `foot` the room below it. `shadow` is its reach to the sides and downwards, `drop` moves
 * it down; without one there is none. `soft` names the ground a hill grows out of: it gets no ink line at its foot.
 */
const PLACE = [0.38, 0.14];
/** What rises over the roofs of a walled city; each looks at the gate. */
function minster(s) {
  box(s, 'hewn', [3, 0, -2], [12, 15, 17], { bias: 0.1 });
  roof(s, 'shingle', [3, 15, -2], [12, 9, 17]);
  for (const x of [-4, 10]) tower(s, 'hewn', [x, 0, 6], 2.8, 23, { cap: 'shingle', high: 12 });
  pane(s, [3, 11, 6.8], 2);
  banner(s, 3, 23, -2, 15, 1.5);
}
function citadel(s) { // a square keep on a rise, with a turret at each corner
  s.part('hewn', { bias: -0.06 }).loft([{ y: 8, x: 2, z: -3, rx: 12, rz: 9 }, { y: 0, x: 2, z: -3, rx: 17, rz: 13 }], { seg: 11, flat: true });
  stonework(s, [2, 7, -4], [16, 21, 12], { ramp: 'hewn', bias: 0.1 });
  for (const x of [-6, 10]) for (const z of [-10, 2]) tower(s, 'hewn', [x, 7, z], 2.6, 23);
  for (const x of [-2, 6]) pane(s, [x, 20, 2.4], 1);
  banner(s, 2, 28, -4, 15, 1.5);
}
function rotunda(s) { // a lead dome over a drum, between two slim towers
  s.part('daub', { bias: 0.06 }).loft([{ y: 15, x: 2, z: -3, rx: 10.4 }, { y: 0, x: 2, z: -3, rx: 11 }], { seg: 16 });
  s.part('shingle', { bias: 0.04 }).loft([{ y: 30, x: 2, z: -3, rx: 0.3 }, { y: 28, x: 2, z: -3, rx: 4.6 }, { y: 23, x: 2, z: -3, rx: 9.6 }, { y: 15, x: 2, z: -3, rx: 11.6 }], { seg: 18 });
  for (const x of [-13, 17]) tower(s, 'daub', [x, 0, 2], 2.2, 23, { cap: 'thatch', high: 9 });
  for (const x of [-3, 2, 7]) pane(s, [x, 8, 8], 1);
  banner(s, 2, 29, -3, 14, 1.4);
}
function market(s) { // a wide square with stalls before a hall and its one tall clock tower
  s.part('earth', { line: false, bias: 0.02 }).fan([[-12, 0.8, -1], [15, 0.8, -1], [17, 0.8, 13], [-13, 0.8, 13]]);
  box(s, 'daub', [5, 0, -8], [20, 11, 8], { bias: 0.06 });
  roof(s, 'tile', [5, 11, -8], [20, 8, 8]);
  tower(s, 'hewn', [-8, 0, -7], 3.6, 27, { cap: 'shingle', high: 13 });
  pane(s, [-8, 23, -3], 2);
  for (const x of [0, 5, 10]) pane(s, [x, 6, -3.8], 1);
  for (const [x, z, ramp] of [[-5, 4, 'crimson'], [2, 7, 'cream'], [9, 4, 'crimson']]) { box(s, 'umber', [x, 0, z], [4.4, 3.4, 3]); roof(s, ramp, [x, 3.4, z], [4.6, 2, 3.4]); }
  banner(s, 14, 18, -8, 13, 1.4);
}
/** A walled city: `wall` is the run of its corners, the two at the front with the gate between them, `middle` what stands inside. */
const ROUND = [[-36, 4], [-28, 20], [-8, 26], [12, 26], [31, 18], [37, 2], [28, -16], [6, -23], [-18, -21], [-33, -11]];
function walled({ seed, middle, wall = ROUND, roofs = ['tile', 'tile', 'shingle', 'thatch'], ramp = 'hewn', cap = 'shingle' }) {
  return {
    size: [96, 72],
    foot: 20,
    shadow: PLACE,
    drop: 4,
    draw(s) {
      const stretch = ([ax, az], [bx, bz]) => {
        const n = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 4));
        s.part(ramp, { bias: 0.1 }).mesh([[9, 0], [0, 0.6]].map(([y, out]) => [[ax * (1 + out / 40), y, az * (1 + out / 40)], [bx * (1 + out / 40), y, bz * (1 + out / 40)]]), { open: true });
        for (let i = 1; i < n; i++) box(s, ramp, [ax + ((bx - ax) * i) / n, 9, az + ((bz - az) * i) / n], [2, 1.9, 1.6], { line: false, bias: 0.16 });
      };
      s.part('earth', { line: false, bias: -0.1 }).fan(wall.map(([x, z]) => [x, 0.4, z]));
      for (let i = 5; i < 9; i++) stretch(wall[i], wall[i + 1]);
      for (const i of [6, 7, 8]) tower(s, ramp, [wall[i][0], 0, wall[i][1]], 3.4, 13);
      let n = seed;
      for (let z = -15; z <= 17; z += 7.4) for (let x = -29; x <= 30; x += 8.4) {
        const X = x + (pick(++n, 1) - 0.5) * 3 + ((n & 1) * 2), Z = z + (pick(n, 2) - 0.5) * 3;
        if ((X / 31) ** 2 + (Z / 19) ** 2 < 1 && Math.hypot((X - 3) * 0.8, Z + (middle === market ? 0 : 3)) > 11) house(s, X, Z, [7.4, 5.6 + pick(n, 5) * 3, 6.4], 'daub', roofs[Math.floor(pick(n, 6) * roofs.length)], n);
      }
      middle(s);
      stretch(wall[9], wall[0]);
      for (let i = 0; i < 5; i++) stretch(wall[i], wall[i + 1]);
      for (const i of [9, 0, 1, 4, 5]) tower(s, ramp, [wall[i][0], 0, wall[i][1]], 3.8, 14, i === 1 || i === 4 ? { cap } : {});
      const front = wall[2][1];
      for (const x of [-4, 8]) tower(s, ramp, [x, 0, front + 1], 3.6, 16);
      gateway(s, [2, 0, front + 2], 3, 8.4, { ring: ramp });
    },
  };
}
const PICTURES = {
  // ---- Plants. Trees and rocks are in growth.js.
  palm: {
    size: [30, 34],
    shadow: PLACE,
    draw(s) {
      s.part('umber').tube([[-1, 0, 0, 1.3], [0.4, 8, 0, 1], [2, 17, 0, 0.8]]);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; s.part('forest', { line: i % 2 === 0 }).tube([[2, 17, 0, 0.5], [2 + sin(a) * 5, 18.4, cos(a) * 5, 1.5, 0.4], [2 + sin(a) * 9, 13.8, cos(a) * 9, 0.2]]); }
    },
  },
  cactus: { size: [16, 20], shadow: PLACE, draw: (s) => s.part('forest').limb([0, 0, 0], 1.7, [0, 11, 0], 1.6).tube([[0, 5, 0, 1.1], [3.6, 5.4, 0, 1.1], [3.8, 9, 0, 1]]).tube([[0, 4, 0, 1], [-3.4, 4.4, 0, 1], [-3.6, 7.4, 0, 0.9]]) },
  reeds: {
    size: [24, 16],
    draw(s) {
      for (let i = 0; i < 16; i++) {
        const x = (pick(i, 1) - 0.5) * 17, z = (pick(i, 2) - 0.5) * 9, h = 5 + pick(i, 3) * 5;
        s.stroke([[x, 0, z], [x + (pick(i, 4) - 0.5) * 2, h, z]], i % 3 ? 'olive' : 'grass', 2 + (i % 3), { soft: true });
        if (i % 4 === 0) s.part('umber').limb([x, h - 1, z], 0.55, [x, h + 1, z], 0.55);
      }
    },
  },

  // ---- Rocks and heights
  hill0: { size: [46, 28], soft: 'grass', draw: (s) => mound(s, 'grass', 0, 0, 18, 9.6, 4) },
  hill1: { size: [40, 24], soft: 'grass', draw: (s) => { mound(s, 'grass', -3, 0, 13, 7.6, 9); mound(s, 'grass', 9, 3, 9, 5, 2); } },
  snowhill0: { size: [46, 28], soft: 'snow', draw: (s) => mound(s, 'snow', 0, 0, 18, 9.6, 4, { max: 5 }) },
  snowhill1: { size: [40, 24], soft: 'snow', draw: (s) => { mound(s, 'snow', -3, 0, 13, 7.6, 9, { max: 5 }); mound(s, 'snow', 9, 3, 9, 5, 2, { max: 5 }); } },
  mount0: { size: [66, 58], draw: (s) => { mountain(s, 'rock', 8, -5, 21, 36, 11, { cap: 0.2 }); mountain(s, 'rock', -8, 3, 22, 30, 3); } },
  mount1: { size: [58, 50], draw: (s) => mountain(s, 'rock', 0, 0, 25, 33, 6, { cap: 0.14 }) },
  mount2: { size: [50, 38], draw: (s) => { mountain(s, 'rock', -6, 0, 17, 21, 15); mountain(s, 'rock', 9, 2, 13, 15, 8); } },
  snowmount0: { size: [66, 60], draw: (s) => { mountain(s, 'rock', 8, -5, 21, 39, 11, { cap: 0.62 }); mountain(s, 'rock', -8, 3, 22, 31, 3, { cap: 0.5 }); } },
  snowmount1: { size: [58, 52], draw: (s) => mountain(s, 'rock', 0, 0, 25, 36, 6, { cap: 0.6 }) },
  volcano: {
    size: [80, 60],
    foot: 13,
    draw(s) {
      mountain(s, 'ember', 0, 0, 34, 34, 5, { crater: 0.26, sharp: 1 });
      s.part('fire', { glow: 0.75, line: false }).tube([[1, 32, 7, 1.1], [3, 24, 12, 0.9], [2, 16, 17, 0.7], [4, 9, 21, 0.3]]);
    },
  },

  // ---- Places
  town: {
    size: [66, 50],
    foot: 16,
    shadow: PLACE,
    draw(s) {
      const roofs = ['tile', 'thatch', 'shingle'];
      for (const [x, z, w, i] of [[-19, -9, 8, 1], [-9, -13, 9, 2], [3, -14, 8, 3], [14, -11, 9, 4], [23, -4, 7, 5], [-23, 1, 7, 6], [-12, -2, 9, 8], [12, -1, 9, 9], [-15, 9, 9, 10], [22, 7, 8, 11], [9, 11, 9, 12], [-4, 13, 8, 13]]) house(s, x, z, [w, 5.4 + pick(i, 3) * 1.6, w * 0.8], 'daub', roofs[Math.floor(pick(i, 9) * 3)], i);
      box(s, 'hewn', [0, 0, 2], [7, 9, 10], { bias: 0.1 });
      roof(s, 'shingle', [0, 9, 2], [7, 6, 10]);
      tower(s, 'hewn', [0, 0, -3], 3, 19, { cap: 'shingle', high: 11 });
      pane(s, [0, 5, 7.2], 2);
      banner(s, 5, 14, 2, 12, 1.2);
    },
  },
  village: { // a green with a pond's worth of thatch round it
    size: [58, 38],
    foot: 14,
    shadow: PLACE,
    draw(s) {
      for (const [x, z, w, i] of [[-17, -6, 9, 21], [-5, -11, 9, 22], [9, -10, 8, 23], [18, -2, 9, 24], [-16, 6, 9, 26], [13, 9, 9, 28]]) house(s, x, z, [w, 4.6, w * 0.8], 'daub', i === 23 ? 'shingle' : 'thatch', i);
      leafy(s, 'forest', 1, 0, 4.2, 7, 4, 0);
      for (let i = 0; i < 6; i++) s.part('umber').limb([-6 + i * 2.6, 0, 12], 0.4, [-6 + i * 2.6, 2.6, 12], 0.4);
      banner(s, 6, 0, 2, 13, 1.1);
    },
  },
  hilltown: { // steps of houses up a knoll, with a tower on top
    size: [62, 60],
    foot: 16,
    shadow: PLACE,
    draw(s) {
      s.part('hewn', { bias: -0.02 }).loft([{ y: 13, z: -5, rx: 11, rz: 8 }, { y: 7, z: -2, rx: 18, rz: 13 }, { y: 0, rx: 27, rz: 18 }], { seg: 13, folds: 5, deep: 0.08, flat: true });
      for (const [x, y, z, w, i] of [[-7, 12, -8, 7, 31], [8, 12, -7, 7, 32], [-15, 6, -4, 8, 33], [15, 6, -3, 8, 34], [-7, 6, 4, 8, 36], [5, 6, 5, 8, 37], [-20, 0, 8, 8, 38], [-8, 0, 14, 9, 39], [6, 0, 15, 8, 41], [19, 0, 9, 8, 42]]) s.at(() => { s.move(0, y, 0); house(s, x, z, [w, 5.6, w * 0.8], 'hewn', i % 3 ? 'shingle' : 'tile', i); });
      tower(s, 'hewn', [0, 12, -8], 3.8, 17);
      pane(s, [0, 23, -4], 2);
      banner(s, 0, 31, -8, 11, 1.2);
    },
  },
  borough: { // a long street of tall red gables, and a hall with a belfry
    size: [74, 52],
    foot: 16,
    shadow: PLACE,
    draw(s) {
      for (let i = 0; i < 7; i++) house(s, -27 + i * 9, -11 + (i % 2), [8, 7 + pick(i, 8) * 3, 8], 'daub', 'tile', i * 2 + 51);
      box(s, 'daub', [2, 0, -1], [17, 10, 8], { bias: 0.08 });
      roof(s, 'shingle', [2, 10, -1], [17, 6, 8]);
      box(s, 'daub', [2, 14, -1], [4.6, 7, 4.6], { bias: 0.1 });
      s.part('shingle').loft([{ y: 30, x: 2, z: -1, rx: 0.1 }, { y: 21, x: 2, z: -1, rx: 4.2 }], { seg: 4 });
      for (const x of [-4, 2, 8]) pane(s, [x, 5, 3.2], 2);
      for (let i = 0; i < 6; i++) if (i !== 3) house(s, -24 + i * 9.6, 11 - (i % 2) * 2, [8, 5.6 + pick(i, 9) * 1.6, 7], 'daub', i === 1 ? 'thatch' : 'tile', i * 2 + 70);
      for (const [x, ramp] of [[-14, 'crimson'], [-9, 'cream'], [18, 'crimson']]) { box(s, 'umber', [x, 0, 3], [4, 3, 3]); roof(s, ramp, [x, 3, 3], [4, 2, 3.4]); }
      banner(s, 12, 12, -1, 13, 1.3);
    },
  },
  city: walled({ seed: 0, middle: minster }),
  city1: walled({ seed: 40, middle: citadel, roofs: ['shingle', 'shingle', 'tile'], cap: 'tile', wall: [[-34, 1], [-31, 16], [-13, 24], [10, 24], [33, 20], [35, 4], [33, -13], [13, -22], [-10, -23], [-31, -15]] }),
  city2: walled({ seed: 80, middle: rotunda, roofs: ['thatch', 'tile', 'thatch'], ramp: 'daub', cap: 'thatch' }),
  city3: walled({ seed: 120, middle: market, roofs: ['tile', 'tile', 'tile', 'shingle'], cap: 'tile', wall: [[-38, 3], [-33, 17], [-10, 25], [14, 25], [36, 15], [39, 0], [30, -12], [8, -18], [-16, -17], [-34, -8]] }),
  hidden: {
    size: [58, 38],
    foot: 14,
    shadow: PLACE,
    draw(s) {
      pine(s, 'forest', -22, -7, 4, 14, 4);
      pine(s, 'forest', 20, -9, 4.2, 15, 6);
      house(s, -10, -6, [9, 4.6, 7], 'umber', 'thatch', 1);
      house(s, 4, -8, [8, 4.4, 7], 'umber', 'thatch', 3);
      house(s, 12, 2, [10, 4.8, 8], 'umber', 'thatch', 2);
      house(s, -5, 6, [9, 4.6, 7], 'umber', 'moor', 4);
      leafy(s, 'forest', 23, 5, 4.4, 6.4, 4, 0);
      leafy(s, 'forest', -20, 6, 5.4, 7.4, 6, -0.1);
      banner(s, 3, 0, 4, 12, 0.8);
    },
  },
  temple: {
    size: [62, 58],
    foot: 18,
    shadow: PLACE,
    drop: 4,
    draw(s) {
      for (let i = 0; i < 3; i++) box(s, 'hewn', [0, 4 - i * 2, 0], [32 + i * 5, 2, 26 + i * 5], { bias: 0.08 });
      s.at(() => {
        s.move(0, 6, 0);
        box(s, 'gloom', [0, 0, -2], [21, 14, 17], { bias: 0.1 });
        for (const x of [-12.4, -7.4, -2.5, 2.5, 7.4, 12.4]) for (const z of x < -12 || x > 12 ? [-9, -3, 3, 9] : [9.4]) s.part('hewn', { bias: 0.22 }).limb([x, 0, z], 1.25, [x, 14, z], 1.05);
        box(s, 'hewn', [0, 14, 0], [29, 2.6, 23], { bias: 0.2 });
        // The gable looks at the road; a drum with a lead dome rises behind it.
        s.part('shingle').fan([[-15.4, 16.6, 12], [0, 24, 12], [0, 24, -12], [-15.4, 16.6, -12]]).fan([[15.4, 16.6, -12], [0, 24, -12], [0, 24, 12], [15.4, 16.6, 12]]);
        s.part('hewn', { bias: 0.16 }).fan([[-14.6, 16.6, 12.4], [14.6, 16.6, 12.4], [0, 23.4, 12.4]]);
        s.part('hewn', { bias: 0.1 }).loft([{ y: 28, z: -4, rx: 6.6 }, { y: 18, z: -4, rx: 6.8 }], { seg: 14 });
        s.part('shingle', { bias: 0.06 }).loft([{ y: 37, z: -4, rx: 0.3 }, { y: 35.6, z: -4, rx: 3 }, { y: 32, z: -4, rx: 6.4 }, { y: 28, z: -4, rx: 7.6 }], { seg: 16 });
        s.part('bronze', { metal: true }).ball(0, 39, -4, 1.5).limb([0, 38, -4], 0.5, [0, 44, -4], 0.3);
        for (const x of [-5, 0, 5]) pane(s, [x, 7, 7], x ? 1 : 2);
        banner(s, 17, -6, 12, 17, 1.1);
      });
    },
  },
  keep: {
    size: [104, 104],
    foot: 21,
    shadow: PLACE,
    drop: 5,
    draw(s) {
      // Black stone on a crag: a ring of walls, and a hold whose towers climb to one side.
      s.part('gloom', { bias: 0.04 }).loft([{ y: 9, rx: 33, rz: 24 }, { y: 5, rx: 36, rz: 27 }, { y: 0, rx: 42, rz: 31 }], { seg: 17, folds: 7, deep: 0.08, flat: true });
      s.part('earth', { line: false, bias: -0.16 }).loft([{ y: 9, rx: 0.1 }, { y: 9, rx: 33, rz: 24 }], { seg: 17 });
      s.at(() => {
        s.move(0, 9, 0);
        const spire = (x, z, r, h, high) => { tower(s, 'gloom', [x, 0, z], r, h, { cap: 'raven', high }); for (let i = 0; i < 2; i++) pane(s, [x, h * (0.52 + i * 0.28), z + r], 1); };
        box(s, 'gloom', [0, 0, -18], [50, 12, 3], { bias: 0.12 });
        for (const x of [-26, 26]) box(s, 'gloom', [x, 0, -1], [3, 12, 34], { bias: 0.12 });
        for (const x of [-26, 26]) tower(s, 'gloom', [x, 0, -18], 4.6, 18);
        spire(13, -10, 5, 34, 17);
        spire(-12, -9, 5.4, 43, 21);
        stonework(s, [0, 0, -3], [27, 25, 16], { ramp: 'gloom', bias: 0.2 });
        teeth(s, [-11.6, -7, -2.4, 2.4, 7, 11.6], [25, 4.4], [2.6, 3, 2], 'gloom');
        spire(1, -6, 6.4, 53, 27);
        spire(-15, 5, 3.8, 27, 15);
        spire(15, 5, 3.8, 23, 13);
        for (const x of [-6, 0, 6]) pane(s, [x, 16, 5.6], 2);
        stonework(s, [0, 0, 16], [50, 12, 3.4], { ramp: 'gloom', bias: 0.2 });
        teeth(s, [-22, -17.6, -13.2, 13.2, 17.6, 22], [12, 16], [2.6, 2.4, 3.4], 'gloom');
        for (const x of [-26, 26]) tower(s, 'gloom', [x, 0, 16], 5, 19);
        for (const x of [-7, 7]) tower(s, 'gloom', [x, 0, 18], 4, 19);
        gateway(s, [0, 0, 19.4], 3.4, 10, { ring: 'hewn' });
        for (const x of [-26, 26]) banner(s, x, 20, 16, 13, 1.4);
        banner(s, 1, 80, -6, 14, 1.8);
      });
    },
  },
  camp: {
    size: [78, 50],
    foot: 15,
    shadow: PLACE,
    draw(s) {
      for (let i = 2; i < 27; i++) {
        const a = (i / 28) * TAU, x = sin(a) * 30, z = cos(a) * 20, h = 6.6 + pick(i, 1) * 1.8;
        s.part('umber').limb([x, 0, z], 1.4, [x, h, z], 1.2);
        s.limb([x, h, z], 1.2, [x + 0.3, h + 2.2, z], 0.1);
      }
      for (const [x, z, R, h, ramp] of [[-17, -5, 6, 9.6, 'daub'], [-4, -10, 5.6, 9, 'daub'], [17, -6, 6.2, 10, 'daub'], [-13, 7, 5.6, 8.8, 'daub'], [5, 1, 9, 17, 'team']]) {
        s.part(ramp, { bias: -0.04 }).loft([{ y: h, x, z, rx: 0.3 }, { y: h * 0.42, x, z, rx: R * 0.66 }, { y: 0, x, z, rx: R }], { seg: 20, folds: 7, deep: 0.08, flat: true });
        s.stamp([x, 1.6, z + R * 0.75], ['.k.', '.k.', 'kkk', 'kkk'], { k: ['ink', 1] }, { over: 4 });
      }
      s.part('wood').limb([15, 0.8, 9], 0.9, [20, 0.8, 10], 0.9);
      s.part('fire', { glow: 0.8 }).ball(17.5, 2.2, 9.4, 1.5, 2.2, 1.5);
      pane(s, [17.5, 2, 9.6], 2);
      pane(s, [5, 3, 9.6], 1);
      banner(s, 5, 16, 1, 14, 1.6);
    },
  },
  tent: {
    size: [30, 26],
    draw(s) {
      s.part('daub', { bias: -0.04 }).loft([{ y: 17, rx: 0.4 }, { y: 7, rx: 8 }, { y: 0, rx: 12 }], { seg: 20, folds: 7, deep: 0.08, flat: true });
      s.stamp([0, 2, 9.4], ['.k.', '.k.', 'kkk', 'kkk', 'kkk'], { k: ['ink', 1] }, { over: 4 });
      banner(s, 0, 16, 0, 7, 0.9);
    },
  },
  stones: { // an old ring; the uprights lean
    size: [58, 34],
    foot: 16,
    shadow: PLACE,
    draw(s) {
      s.part('moor', { line: false, bias: -0.24 }).loft([{ y: 0.3, rx: 0.1 }, { y: 0.3, rx: 15, rz: 11 }], { seg: 18 });
      const at = (i) => { const a = (i / 9) * TAU + 0.2; return [sin(a) * 20, cos(a) * 14]; };
      for (const i of [5, 4, 6, 3, 7, 2, 8, 1, 0]) {
        const [x, z] = at(i), h = i === 2 ? 5 : 13 + pick(i, 4) * 4;
        s.at(() => { s.move(x, 0, z).rot('z', (pick(i, 5) - 0.5) * 0.24).rot('y', x * 0.04); box(s, 'hewn', [0, 0, 0], [5 - pick(i, 6), h, 3.4], { bias: 0.08 }); if (s.zoom >= 1) s.stamp([0, h * 0.62, 2], ['k.k', '.k.', '.k.'], { k: ['hewn', 1] }, { over: 1 }); });
      }
      const [ax, az] = at(4), [bx, bz] = at(5);
      box(s, 'hewn', [(ax + bx) / 2, 14.6, (az + bz) / 2], [Math.abs(ax - bx) + 6, 3, 4], { bias: 0.12 });
      box(s, 'gloom', [0, 0, 0], [8, 2.6, 5], { bias: 0.1 });
      pane(s, [0, 2.6, 2.7], 2);
    },
  },
  tower: { // a lone watchtower
    size: [34, 48],
    shadow: PLACE,
    draw(s) {
      rocks(s, 7, 10, 4, 'hewn');
      tower(s, 'hewn', [0, 0, 0], 5, 27, { cap: 'shingle', high: 11 });
      gateway(s, [0, 0, 5], 1.7, 5.4, { ring: 'hewn' });
      for (const y of [11, 20]) pane(s, [0, y, 5.2], 1);
      banner(s, 0, 38, 0, 9, 1.1);
    },
  },
  harbour: {
    size: [70, 48],
    foot: 13,
    shadow: PLACE,
    draw(s) {
      for (const [x, z, i] of [[-20, -8, 1], [-9, -10, 2], [3, -9, 3], [15, -8, 4], [-14, 0, 5]]) house(s, x, z, [9, 5.6, 7], 'daub', i % 2 ? 'tile' : 'shingle', i);
      tower(s, 'hewn', [25, 0, -3], 3.4, 22, { cap: 'tile', high: 7 });
      pane(s, [25, 20, 0.6], 2);
      for (const [x, z, w, d] of [[-7, 10, 2.6, 13], [-7, 16, 13, 2.6]]) box(s, 'umber', [x, 0, z], [w, 1.4, d], { bias: -0.3 });
      for (const [x, z] of [[-13, 17], [-7, 17], [-1, 17], [-8, 8]]) s.part('umber', { bias: -0.1 }).limb([x, -1.4, z], 0.7, [x, 3, z], 0.7);
      s.part('wood').loft([{ y: 3.6, x: 18, z: 12, rx: 7.4, rz: 2.8 }, { y: 0, x: 18, z: 12, rx: 5.4, rz: 1.7 }], { seg: 12 });
      s.part('umber').limb([18, 3, 12], 0.6, [18, 19, 12], 0.4);
      s.part('daub', { bias: 0.1 }).fan([[13, 16, 12.4], [23, 16, 12.4], [24, 7, 12.8], [12, 7, 12.8]]);
      banner(s, -14, 10, 0, 10, 1);
    },
  },
  ruin: {
    size: [54, 40],
    foot: 15,
    shadow: PLACE,
    draw(s) {
      rocks(s, 12, 18, 3, 'hewn');
      box(s, 'hewn', [0, 0, 0], [30, 1.6, 20]);
      // A gable that still stands, with its window, and stumps of the nave.
      s.part('hewn', { bias: 0.14 }).fan([[-12, 1, -8], [-5, 1, -8], [-5, 12, -8], [0, 16, -8], [0, 24, -8], [-6, 19, -8], [-10, 13, -8]]).fan([[12, 1, -8], [5, 1, -8], [5, 12, -8], [0, 16, -8], [0, 24, -8], [4, 19, -8], [7, 18, -8], [11, 9, -8]]);
      for (const [x, z, h] of [[-13, -1, 9], [-13, 7, 4], [13, 0, 13], [13, 7, 6]]) box(s, 'hewn', [x, 1, z], [3, h, 3], { bias: 0.1 });
      s.part('hewn').limb([-3, 2.6, 5], 1.5, [5, 2.6, 7], 1.5);
      for (const [x, y] of [[-9, 9], [9, 6], [-13, 4]]) s.part('leaf', { bias: -0.1 }).ball(x, y, -6.6, 2.4, 1.8, 1.4, 6);
    },
  },
  chest: {
    size: [14, 13],
    shadow: PLACE,
    draw(s) {
      s.rot('y', 0.5);
      box(s, 'wood', [0, 0, 0], [8, 4, 5]);
      s.part('wood', { bias: 0.1 }).tube([[-4, 4, 0, 2.6], [4, 4, 0, 2.6]]);
      for (const x of [-3, 3]) s.part('gold', { metal: true }).limb([x, 0.4, 2.6], 0.5, [x, 5.4, 2], 0.5);
      s.part('gold', { metal: true }).ball(0, 3.8, 2.8, 0.9);
    },
  },

  // ---- Walls, a tile at a time
  wallx: { size: [22, 24], draw: (s) => { stonework(s, [0, 0, 0], [17.4, 12, 6], { ramp: 'hewn', bias: 0.18 }); teeth(s, [-6.4, -2.1, 2.1, 6.4], [12, 1.6], [2.5, 2.4, 2.4], 'hewn'); } },
  wally: { size: [16, 34], draw: (s) => { stonework(s, [0, 0, 0], [6, 12, 17.4], { ramp: 'hewn', bias: 0.18 }); for (const z of [-6.4, -2.1, 2.1, 6.4]) for (const x of [-2, 2]) box(s, 'hewn', [x, 12, z], [1.6, 2.2, 2.4], { line: false, bias: 0.16 }); } },
  walltower: { size: [24, 36], draw: (s) => tower(s, 'hewn', [0, 0, 0], 5.6, 18) },
  gate: {
    size: [36, 34],
    shadow: PLACE,
    draw(s) {
      stonework(s, [0, 0, 0], [18, 13, 6], { ramp: 'hewn' });
      for (const x of [-10, 10]) tower(s, 'hewn', [x, 0, 1], 4, 17);
      gateway(s, [0, 0, 3.4], 3, 8.4);
      banner(s, 0, 13, 0, 9, 0.8);
    },
  },
};
export const STANDING_IDS = [...Object.keys(PICTURES), ...GROWN_IDS];
const TOWNS = ['town', 'borough', 'village'], WATER = new Set(['shallows', 'deep']), HEIGHTS = new Set(['hill', 'cliff', 'snow_hill', 'snow_peak', 'volcano']);
const CITIES = ['city', 'city1', 'city2', 'city3'];
/** The same number for the same place, always. */
const markOf = (id) => [...id].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) >>> 7;
/** The picture of a town, always the same for one place: a walled one is one of the cities, an open one by the sea a harbour, in the hills a hill town, else by its id. */
export function townOf({ id, x, y, population = 9999, walled: closed = false }, idAt) {
  if (closed) return CITIES[markOf(id) % CITIES.length];
  let wet = 0, steep = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const ground = idAt(Math.floor(x) + i, Math.floor(y) + j); if (WATER.has(ground)) wet++; if (HEIGHTS.has(ground)) steep++; }
  if (wet > 5) return 'harbour';
  if (steep > 5) return 'hilltown';
  if (population < 4000) return 'village';
  return TOWNS[markOf(id) % TOWNS.length];
}
const SITE = { base: 'keep', enemybase: 'keep', castle: 'keep', village: 'town', trading_town: 'town', walled_town: 'city', shrine: 'temple', treasure: 'chest', landfall: 'camp' };
export const standingId = (id) => (PICTURES[id] || GROWN_IDS.includes(id) ? id : SITE[id] || null);
/** Sizes grow in steps, so that a few drawings serve the whole depth of the view. */
export const stepScale = (k) => Math.max(0.5, Math.round(k * 8) / 8);
export function renderStanding(id, { side = 'neutral', scale = 1.5, lit = false } = {}) {
  const grown = renderGrown(id, stepScale(scale));
  if (grown) { if (lit) grown.bmp.px.fill(0); else if (grown.cast) shadow(grown.bmp, grown.ax + grown.cast[0] * 0.24, grown.ay + 1, ...grown.cast); return { ...grown, scale: stepScale(scale) }; }
  const picture = PICTURES[standingId(id)];
  if (!picture) return null;
  const { size: [w, h], foot = 8.5, shadow: cast, drop = 0, soft, draw } = picture, k = stepScale(scale);
  const W = Math.ceil(w * k) + 4, H = Math.ceil(h * k * 1.12) + 12, ax = W / 2, ay = H - 2;
  const s = new Solid(W, H + Math.ceil(foot * k), { ox: ax, oy: ay, yaw: 0, pitch: 0.66, scale: k, swap: SIDES[sideOf(side)], ambient: 0.16 });
  draw(s);
  const bmp = s.resolve({ outline: !soft });
  if (lit) return { bmp: glows(bmp, s), ax, ay, scale: k };
  weather(bmp);
  if (cast) bed(bmp, k); else if (id.startsWith('wall')) bed(bmp, k, false);
  if (soft) settle(bmp, PACKED[MAT[soft]][1]);
  if (cast) shadow(bmp, ax + w * 0.1 * k, ay + drop * k, w * cast[0] * k, w * cast[1] * k);
  return { bmp, ax, ay, scale: k };
}

/** Stains and worn places, so that no wall or roof is one flat colour. */
function weather({ w, h, px }) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = px[y * w + x];
    if (c >>> 24 !== 255) continue;
    const v = hash2(x >> 1, y >> 1, 3) * 0.6 + hash2(x >> 2, y >> 3, 4) * 0.4, k = v < 0.3 ? 0.8 : v > 0.74 ? 1.12 : 0.97;
    if (k !== 1) px[y * w + x] = (0xff000000 | (Math.min(255, ((c >> 16) & 255) * k) << 16) | (Math.min(255, ((c >> 8) & 255) * k) << 8) | Math.min(255, (c & 255) * k)) >>> 0;
  }
}
/**
 * Sets a place into its land: the line round it is brown and broken, the light leaves it towards the lower right, and the
 * ground comes up ragged over its foot, so that grass, sand or snow shows there. A piece of a wall is not `alone`: it must meet
 * the next one without a gap or a change of light.
 */
function bed({ w, h, px }, k, alone = true) {
  const old = px.slice(), solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && old[y * w + x] >>> 24 === 255;
  let [x0, x1, y0, y1] = [w, 0, h, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let x = x0; x <= x1; x++) {
    let foot = y1;
    while (foot > y0 && !solid(x, foot)) foot--;
    const eaten = foot > y1 - (y1 - y0) * 0.45 ? hash2(x >> 1, 3, 21) * 2.2 * k + (hash2(x, 4, 21) > 0.6 ? 1.6 * k : 0) : 0;
    for (let y = y0; y <= foot; y++) {
      const i = y * w + x, c = old[i];
      if (c >>> 24 !== 255) continue;
      if (y > foot - eaten) { px[i] = 0; continue; }
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, rim = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1), dark = r + g + b < 84;
      if (alone && dark && rim && hash2(x >> 1, y >> 1, 22) < 0.36) { px[i] = 0; continue; }
      const down = (x - x0) / (x1 - x0) * 0.62 + (y - y0) / (y1 - y0) * 0.38, l = (alone ? Math.min(1.06, 1.24 - down * 0.56) : 0.88) - (y > foot - eaten - 3 * k ? 0.12 : 0), grey = r * 0.34 + g * 0.5 + b * 0.16, keep = g > r * 1.15 && g > b ? 0.5 : 0.8, [R, Q, U] = dark ? [44 + r * 0.4, 31 + g * 0.4, 24 + b * 0.4] : [r, g, b].map((v) => grey + (v - grey) * keep);
      px[i] = (0xff000000 | (Math.min(255, U * l) << 16) | (Math.min(255, Q * l) << 8) | Math.min(255, R * l)) >>> 0;
    }
  }
}
/** Lets a hill grow out of the ground: a dark line over its back only, and a ragged foot. */
function settle(bmp, line) {
  const { w, h, px } = bmp, old = px.slice(), filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && old[y * w + x] !== 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!old[i]) continue;
    if (!filled(x, y - 1)) px[i] = line;
    else if (!filled(x, y + 1) || !filled(x, y + 2)) { if ((x + y) & 1) px[i] = 0; } else if (!filled(x, y + 4) && !(x & 1) && !(y & 1)) px[i] = 0;
  }
}
/** A soft shadow on the ground, behind whatever is drawn already. Places are in logical pixels. */
export function shadow(bmp, x, y, rx, ry, alpha = 88) {
  const D = bmp.density;
  for (let Y = Math.floor((y - ry) * D); Y <= (y + ry) * D; Y++) for (let X = Math.floor((x - rx) * D); X <= (x + rx) * D; X++) {
    const q = ((X / D - x) / rx) ** 2 + ((Y / D - y) / ry) ** 2;
    if (q < 1 && !bmp.get(X, Y)) bmp.set(X, Y, (((q > 0.72 ? alpha * 0.55 : alpha) << 24) | 0x1c1410) >>> 0);
  }
}
/** Only the windows, lit, with a little light around them, to lay over a place at night. */
function glows(bmp, s) {
  const out = new Bitmap(bmp.w, bmp.h, bmp.density);
  for (const [[X, Y], l] of s.panes || []) {
    const x = Math.floor(X / 2), y = Math.floor(Y / 2), R = l > 1 ? 9 : 6;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j) / R, a = Math.round((1 - q) * 110);
      if (q < 1 && a > out.get(x + i, y + j) >>> 24) out.set(x + i, y + j, ((a << 24) | 0x3a9cf0) >>> 0);
    }
    for (let j = 0; j < (l > 1 ? 3 : 2); j++) for (let i = 0; i < l; i++) out.set(x + i, y + j, j ? 0xff50c8fd : 0xffc0f6ff);
  }
  return out;
}

/**
 * What stands on a map by itself, off its places: the walls, tile by tile, and the firs of the snows, which are pictures so
 * that they stand upright wherever they are seen. [{ id, x, y }] in map pixels, far to near.
 */
export function planStanding({ width, height, idAt, road = () => false, busy = road, seed = 1 }) {
  const out = [], at = (x, y) => { const id = idAt(x, y); return id && terrainId(id); }, r = (x, y, k) => hash2(x, y, seed * 23 + k);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const ground = at(x, y), plants = TERRAINS[ground]?.plants;
    if (!plants) continue;
    const { wall } = plants, like = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => at(x + i, y + j) === ground).length;
    if (wall) {
      const across = at(x - 1, y) === ground || at(x + 1, y) === ground, along = at(x, y - 1) === ground || at(x, y + 1) === ground;
      // A wall that just stops gets a tower, as a corner does.
      out.push({ id: like < 2 || (across && along) ? wall.corner : along ? wall.along : wall.across, x: x * 16 + 8, y: y * 16 + 9 });
      continue;
    }
    // Not in the mist at the edge, nor before the steps of a place.
    if (busy(x, y) || (busy(x, y - 1) && !road(x, y - 1)) || x < 1 || y < 1 || x > width - 2 || y > height - 2) continue;
    const place = (n, from = 0) => out.push({ id: `snowgrove${from + Math.floor(r(x, y, 1) * n)}`, x: Math.round(x * 16 + 8 + (r(x, y, 2) - 0.5) * 15), y: Math.round(y * 16 + 9 + (r(x, y, 3) - 0.5) * 13) });
    if (!plants.grove) { if (r(x, y, 4) < plants.alone) place(6, 8); continue; }
    const rim = like < 4 || busy(x + 1, y) || busy(x - 1, y) || busy(x, y + 1) || busy(x, y - 1);
    if (r(x, y, 4) < (rim ? 0.14 : 0.05)) continue; // a glade
    if (rim && r(x, y, 5) < 0.6) place(6, 8); else place(8);
  }
  return out.sort((a, b) => a.y - b.y);
}
