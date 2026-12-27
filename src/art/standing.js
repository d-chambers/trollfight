// What stands on the map: trees, mountains, towns, temples, bases and walls. Sizes are in map pixels (16 to a tile), the
// anchor is the middle of the foot. They are drawn at the scale they will be shown at, so they are always sharp.
import { Solid } from './solid.js';
import { MAT, PACKED, SIDES, sideOf } from './palette.js';
import { Bitmap, hash2 } from './raster.js';
import { TERRAINS, terrainId } from './terrains.js';
import { TAU, banner, box, deadTree, gateway, leafy, mound, mountain, pane, pick, pine, rocks, roof, stonework, teeth, tower } from './builds.js';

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
const TREE = [0.3, 0.1], PLACE = [0.42, 0.2];
const PICTURES = {
  // ---- Trees and plants
  tree0: { size: [26, 34], shadow: TREE, draw: (s) => leafy(s, 'leaf', 0, 0, 8.5, 14, 1) },
  tree1: { size: [32, 32], shadow: TREE, draw: (s) => { leafy(s, 'leaf', -5, -2, 7, 12.5, 7); leafy(s, 'forest', 5, 2, 6.5, 10.5, 13); } },
  tree2: { size: [30, 38], shadow: TREE, draw: (s) => { pine(s, 'forest', -5, -2, 5.6, 21, 3); pine(s, 'leaf', 5, 1, 5, 17, 5); } },
  tree3: { size: [34, 34], shadow: TREE, draw: (s) => { leafy(s, 'forest', 5, -3, 7, 13, 21); pine(s, 'leaf', -6, 1, 5.2, 18, 9); } },
  snowtree0: { size: [30, 38], shadow: TREE, draw: (s) => { pine(s, 'teal', -5, -2, 5.6, 21, 3, { snow: true }); pine(s, 'forest', 5, 1, 5, 17, 5, { snow: true }); } },
  snowtree1: { size: [28, 40], shadow: TREE, draw: (s) => pine(s, 'forest', 0, 0, 7, 25, 2, { snow: true }) },
  deadtree: { size: [24, 30], shadow: TREE, draw: (s) => deadTree(s) },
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
  rocks: { size: [24, 14], shadow: PLACE, draw: (s) => rocks(s, 6, 8, 3) },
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
    size: [58, 46],
    shadow: PLACE,
    draw(s) {
      house(s, -13, -8, [10, 7, 8], 'cream', 'ember', 1);
      house(s, 1, -10, [9, 7, 8], 'cream', 'umber', 2);
      house(s, 14, -5, [9, 6.4, 8], 'cream', 'ember', 4);
      tower(s, 'marble', [4, 0, 0], 3.2, 17, { cap: 'slate' });
      house(s, -12, 5, [10, 6.4, 8], 'cream', 'umber', 3);
      house(s, 13, 8, [10, 6.4, 8], 'cream', 'ember', 6);
      house(s, 0, 11, [8, 5.6, 7], 'cream', 'umber', 5);
      pane(s, [4, 12, 3.4], 2);
      banner(s, 4, 23, 0, 9, 0.9);
    },
  },
  city: {
    size: [84, 62],
    foot: 17,
    shadow: PLACE,
    drop: 4,
    draw(s) {
      s.part('stone', { bias: 0.2 }).loft([{ y: 9, rx: 30, rz: 23 }, { y: 0, rx: 31, rz: 24 }], { seg: 12, flat: true });
      if (s.zoom >= 1) for (const y of [2.6, 5.4]) s.stroke(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * PI; return [sin(a) * 31, y, cos(a) * 24]; }), 'stone', 2, { over: 0.8 });
      s.part('earth', { line: false }).loft([{ y: 6, rx: 0.1 }, { y: 6, rx: 29, rz: 22 }], { seg: 12 });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; tower(s, 'stone', [sin(a) * 30, 0, cos(a) * 23], 3.4, 13); }
      s.at(() => {
        s.move(0, 6, 0);
        for (const [x, z, i] of [[-14, -6, 1], [0, -11, 2], [13, -6, 4], [-9, 5, 3], [11, 6, 6], [1, 9, 5]]) house(s, x, z, [9, 6, 7], 'cream', i % 2 ? 'ember' : 'slate', i);
      });
      gateway(s, [2, 0, 24.2], 2.6, 6.6);
      tower(s, 'marble', [1, 0, -1], 4, 24, { cap: 'slate' });
      pane(s, [1, 19, 4.4], 2);
      banner(s, 1, 32, 0, 11);
    },
  },
  hidden: {
    size: [50, 34],
    shadow: PLACE,
    draw(s) {
      house(s, -10, -3, [9, 5.6, 7], 'umber', 'moor', 1);
      house(s, 7, 1, [10, 5.6, 8], 'umber', 'moor', 2);
      leafy(s, 'leaf', 16, -5, 6, 11, 4);
      leafy(s, 'forest', -18, 2, 5.6, 9, 6);
      banner(s, -1, 0, 6, 12, 0.8);
    },
  },
  temple: {
    size: [54, 52],
    foot: 17,
    shadow: PLACE,
    drop: 4,
    draw(s) {
      for (let i = 0; i < 3; i++) s.part('marble', { bias: -0.05 * i }).loft([{ y: 6 - i * 2, rx: 0.1 }, { y: 6 - i * 2, rx: 14 + i * 3, rz: 12 + i * 3 }, { y: 4 - i * 2, rx: 14 + i * 3, rz: 12 + i * 3 }], { seg: 8, flat: true });
      s.part('slate').loft([{ y: 20, rx: 6.4 }, { y: 6, rx: 6.4 }], { seg: 12 });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.4; s.part('marble', { bias: 0.08 }).limb([sin(a) * 11, 6.6, cos(a) * 10], 1.2, [sin(a) * 11, 19, cos(a) * 10], 1.05); }
      s.part('marble', { bias: 0.05 }).loft([{ y: 23, rx: 12.4, rz: 11.4 }, { y: 19.6, rx: 13.4, rz: 12.4 }], { seg: 24 });
      s.part('teal', { metal: true }).loft([{ y: 33, rx: 0.2 }, { y: 31.6, rx: 4.6 }, { y: 28, rx: 9 }, { y: 23, rx: 12, rz: 11 }], { seg: 20 });
      s.part('gold', { metal: true }).tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 4.6 + 0.85; return [sin(a) * 3.1, 37.6 - cos(a) * 3.1, 0, 0.75 * sin((i / 10) * PI) + 0.2]; }), { seg: 6 });
    },
  },
  keep: {
    size: [84, 74],
    foot: 17,
    shadow: PLACE,
    drop: 4,
    draw(s) {
      s.part('rock').loft([{ y: 6, rx: 26, rz: 21 }, { y: 0, rx: 33, rz: 27 }], { seg: 14, folds: 5, deep: 0.05, flat: true });
      s.part('grass', { line: false }).loft([{ y: 6, rx: 0.1 }, { y: 6, rx: 26, rz: 21 }], { seg: 14 });
      s.at(() => {
        s.move(0, 6, 0);
        stonework(s, [0, 0, -13], [36, 11, 3], { bias: 0.12 });
        for (const x of [-18, 18]) box(s, 'stone', [x, 0, 0], [3, 11, 26], { bias: 0.1 });
        stonework(s, [0, 0, 0], [17, 22, 14]);
        for (const z of [6.3, -6.3]) teeth(s, [-7.6, -3.8, 0, 3.8, 7.6], [22, z], [2.1, 2.4, 1.8]);
        tower(s, 'stone', [-7, 0, -4], 4.4, 29, { cap: 'slate' });
        stonework(s, [0, 0, 13], [36, 10, 3]);
        teeth(s, [-15.6, -11.7, -7.8, -3.9, 3.9, 7.8, 11.7, 15.6], [10, 13], [2, 2, 3]);
        for (const [x, z] of [[-18, -13], [18, -13], [-18, 13], [18, 13]]) tower(s, 'stone', [x, 0, z], 4, 15);
        gateway(s, [0, 0, 14.8], 2.8, 7.4);
        for (const [x, y, z] of [[-3, 16, 7.2], [4, 16, 7.2], [-7, 24, 0.8]]) pane(s, [x, y, z], 2);
        banner(s, 5, 22, 0, 13, 1.25);
      });
    },
  },
  camp: {
    size: [70, 46],
    foot: 13,
    shadow: PLACE,
    draw(s) {
      for (let i = 2; i < 21; i++) {
        const a = (i / 22) * TAU, x = sin(a) * 25, z = cos(a) * 18;
        s.part('wood').limb([x, 0, z], 1.4, [x, 7.4, z], 1.1);
        s.limb([x, 7.6, z], 1.1, [x, 9.4, z], 0.1);
      }
      for (const [x, z, R, h, ramp] of [[-11, -5, 6.6, 11, 'cream'], [12, -4, 6.6, 11, 'cream'], [0, 2, 9, 16, 'team']]) {
        s.part(ramp).loft([{ y: h, x, z, rx: 0.3 }, { y: h * 0.45, x, z, rx: R * 0.7 }, { y: 0, x, z, rx: R }], { seg: 24, folds: 8, deep: 0.07 });
        s.stamp([x, 1.6, z + R * 0.75], ['.k.', '.k.', 'kkk', 'kkk'], { k: ['ink', 1] }, { over: 4 });
      }
      s.part('fire', { glow: 0.8 }).ball(11, 1.6, 9, 1.4, 1.8, 1.4);
      banner(s, 0, 15, 2, 12, 1.2);
    },
  },
  ruin: {
    size: [34, 28],
    shadow: PLACE,
    draw(s) {
      box(s, 'marble', [0, 0, 0], [22, 1.6, 14]);
      for (const [x, z, h] of [[-8, -4, 14], [0, -5, 9], [8, -4, 12], [-8, 4, 6], [8, 4, 3]]) s.part('marble').limb([x, 1.6, z], 1.4, [x, h, z], 1.3);
      s.part('marble').limb([-1, 2.4, 3], 1.3, [5, 2.4, 5], 1.3);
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
  wallx: { size: [22, 22], draw: (s) => { stonework(s, [0, 0, 0], [17, 10, 5]); teeth(s, [-6, 0, 6], [10, 1.4], [3, 2.4, 2]); } },
  wally: { size: [16, 32], draw: (s) => { stonework(s, [0, 0, 0], [5, 10, 17]); for (const z of [-6, 0, 6]) box(s, 'stone', [0, 10, z], [5, 2.2, 3], { line: false, bias: 0.16 }); } },
  walltower: { size: [22, 32], draw: (s) => tower(s, 'stone', [0, 0, 0], 5.4, 15) },
  gate: {
    size: [36, 34],
    shadow: PLACE,
    draw(s) {
      stonework(s, [0, 0, 0], [18, 13, 6]);
      for (const x of [-10, 10]) tower(s, 'stone', [x, 0, 1], 4, 17);
      gateway(s, [0, 0, 3.4], 3, 8.4);
      banner(s, 0, 13, 0, 9, 0.8);
    },
  },
};
export const STANDING_IDS = Object.keys(PICTURES);
const SITE = { base: 'keep', enemybase: 'keep', castle: 'keep', village: 'town', trading_town: 'town', walled_town: 'city', shrine: 'temple', treasure: 'chest', landfall: 'camp' };
export const standingId = (id) => (PICTURES[id] ? id : SITE[id] || null);
/** Sizes grow in steps, so that a few drawings serve the whole depth of the view. */
export const stepScale = (k) => Math.max(0.5, Math.round(k * 8) / 8);
export function renderStanding(id, { side = 'neutral', scale = 1.5, lit = false } = {}) {
  const picture = PICTURES[standingId(id)];
  if (!picture) return null;
  const { size: [w, h], foot = 8.5, shadow: cast, drop = 0, soft, draw } = picture, k = stepScale(scale);
  const W = Math.ceil(w * k) + 4, H = Math.ceil(h * k * 1.12) + 12, ax = W / 2, ay = H - 2;
  const s = new Solid(W, H + Math.ceil(foot * k), { ox: ax, oy: ay, yaw: 0, pitch: 0.66, scale: k, swap: SIDES[sideOf(side)], ambient: 0.16 });
  draw(s);
  const bmp = s.resolve({ outline: !soft });
  if (lit) return { bmp: glows(bmp, s), ax, ay, scale: k };
  if (soft) settle(bmp, PACKED[MAT[soft]][1]);
  if (cast) shadow(bmp, ax + w * 0.1 * k, ay + drop * k, w * cast[0] * k, w * cast[1] * k);
  return { bmp, ax, ay, scale: k };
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
 * Trees, mountains and the like for a whole map, off roads and sites: [{ id, x, y }] in map pixels, far to near. What grows
 * where is the `plants` of each terrain.
 */
export function planStanding({ width, height, idAt, busy = () => false, seed = 1 }) {
  const out = [], taken = new Set(), chance = (x, y, k) => hash2(x, y, seed * 13 + k);
  const at = (x, y) => { const id = idAt(x, y); return id && terrainId(id); };
  const add = (id, x, y, sway = 5) => out.push({ id, x: x * 16 + 8 + (chance(x, y, 0) - 0.5) * sway, y: y * 16 + 9 + (chance(x, y, 1) - 0.5) * sway });
  /** Takes a square of four tiles of one ground, if it is free. */
  const claim = (x, y, ground) => {
    const four = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
    if (four.some(([i, j]) => at(i, j) !== ground || busy(i, j) || taken.has(`${i},${j}`))) return false;
    for (const [i, j] of four) taken.add(`${i},${j}`);
    return true;
  };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const ground = at(x, y), v = chance(x, y, 7), { plants } = TERRAINS[ground] ?? {};
    if (!plants) continue;
    const { wall, large, grove, scattered = [] } = plants;
    if (wall) {
      const across = at(x - 1, y) === ground || at(x + 1, y) === ground, along = at(x, y - 1) === ground || at(x, y + 1) === ground;
      add(across && along ? wall.corner : along ? wall.along : wall.across, x, y, 0);
      continue;
    }
    if (busy(x, y) || taken.has(`${x},${y}`)) continue;
    if (large) {
      if (large.whole && at(x + 2, y) === ground && claim(x, y, ground)) out.push({ id: large.whole, x: x * 16 + 16, y: y * 16 + large.y });
      else if (claim(x, y, ground)) out.push({ id: large.ids[v > large.split ? 0 : 1], x: x * 16 + 16 + (v - 0.5) * large.sway, y: y * 16 + large.y });
      else if (v > (large.bare ?? -1)) add(large.small, x, y);
    }
    if (grove) for (const [dx, dy, k] of [[-0.25, -0.24, 1], [0.27, 0.2, 5]]) out.push({ id: grove[Math.floor(chance(x, y, k + 20) * grove.length)], x: (x + 0.5 + dx) * 16 + (chance(x, y, k) - 0.5) * 6, y: (y + 0.5 + dy) * 16 + (chance(x, y, k + 2) - 0.5) * 5 });
    const lone = scattered.find(([, from, to]) => v > from && v < to);
    if (lone) add(lone[0], x, y);
  }
  return out.sort((a, b) => a.y - b.y);
}
