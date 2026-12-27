// How each kind of terrain looks, on the map and in a battle. To add one, add its record here: nothing else in the art
// names a terrain. The key is the terrain's id in src/data/terrain.js.
// Only ramp, h and rough are needed; the rest is for what sets the ground apart.
//
//   ramp      [colour ramp, darkest step, brightest step]
//   h, rough  how high it lies for the light on the map, and how much it ripples
//   wet       1 shallow, 2 deep: the coast runs around it
//   snowy     under snow: its shores have no sand, and its edge in battle is slate
//   road      drawn as a way over the ground around it;  built: covers the ground around it (a town, a wall)
//   names     other ids for the same ground
//   land      touches on the map:   (q, C) => a colour, or undefined to leave it
//   plants    what stands on the map: `large` needs four tiles, `grove` fills them, `scattered` lists [picture, from, to] of
//             a chance in 0..1, `wall` names the pictures of a wall
//   field     the battle ground: `base` another ramp under a road, `edge` the ramp of the cliff below, `slabs` the size of
//             its paving, `way` a road down the middle, `bright` the lightest step of water, `touch` as `land`,
//             `near` what stands around the fighters, `far` what is seen beyond the edge
//
// C holds the packed colours of every ramp, C.leaf[3]. For `land`, q has g1 (broad noise), g2 (fine), fr (specks), slope and
// grain(x, y). For `touch`: b1 (broad), f1 (streaks), f2 (specks), t (the step so far), slope, u and v on the ground, sx and
// z on the screen, big(x, y) and fine(x, y).
//
// `near` is [prop, u, v, { turn, size }]: props of props.js are drawn at the size of the fighters, pictures of standing.js
// at the scale `size`. u runs the way the enemy faces, v to their left; the fighters need the middle, within 170 and 100.
// `far` is [picture, x, y, size] in screen places: only what the edge does not hide is seen, through haze.
import { hash2 } from './raster.js';
import { warnOnce } from './warn.js';

const step = (t, low = 1, high = 5) => { const v = Math.round(t); return v < low ? low : v > high ? high : v; };
/** Faces the fighters from the far edge; without a turn, things face down the field from behind the enemy. */
const IN = { turn: -Math.PI / 2 };

/** Grass with patches of a deeper green and pale blades. */
const meadow = ({ b1, f1, f2, t }, C) => (f2 > 0.86 && f1 > 0.4 ? C.grass[5] : b1 > 0.55 && f1 > 0.48 ? C.leaf[step(t, 1, 4)] : undefined);
const mud = ({ b1, sx, z, fine }, C) => (b1 > 0.52 ? C.teal[step(1.6 + (fine(sx * 0.4, z * 0.8) - 0.3) * 4, 1, 4)] : undefined);
const bareRock = ({ slope }, C) => (slope < -1 ? C.rock[3] : undefined);
const HILLS = [['hill0', 470, 112, 5], ['hill1', 590, 176, 4.6]], SNOWHILLS = [['snowhill0', 470, 112, 5], ['snowhill1', 590, 176, 4.6]];
const PEAKS = [['mount1', 428, 92, 3], ['mount0', 520, 146, 3.4], ['mount1', 622, 186, 3.2]], SNOWPEAKS = [['snowmount1', 428, 92, 3], ['snowmount0', 520, 146, 3.4], ['snowmount1', 622, 186, 3.2]];

export const TERRAINS = {
  // ---- Green land
  plain: {
    names: ['farm'],
    ramp: ['grass', 2.1, 4.2], h: 0.34, rough: 0.5,
    land: ({ g1, fr }, C) => (g1 > 0.6 && fr > 0.55 ? C.leaf[3] : undefined),
    plants: { scattered: [['tree0', 0.965, 1]] },
    field: { touch: meadow, near: [['tree0', -150, 200, { size: 3.75 }], ['tree1', -30, 210, { size: 4 }], ['tree0', -330, 60, { size: 3.75 }], ['gorse', -250, 190], ['rocks', 250, -165, { size: 1.7 }]], far: HILLS },
  },
  forest: {
    ramp: ['leaf', 1, 3], h: 0.42, rough: 0.5,
    plants: { grove: ['tree0', 'tree1', 'tree2', 'tree3'] },
    field: {
      touch: (q, C) => (q.f1 > 0.7 ? C.moor[step(q.t, 1, 4)] : meadow(q, { ...C, grass: C.leaf })),
      near: [
        ['tree1', -300, 150, { size: 4.5 }], ['tree2', -215, 200, { size: 4.5 }], ['tree0', -120, 205, { size: 4.25 }], ['tree3', -30, 213, { size: 4.5 }], ['tree1', 60, 215, { size: 4.25 }],
        ['tree2', -360, 40, { size: 4.5 }], ['tree0', -350, -60, { size: 4.25 }], ['tree3', -290, -170, { size: 4.25 }], ['tree1', 330, -185, { size: 4 }], ['stump', -230, 120],
      ],
      far: [['tree1', 560, 172, 2.2], ['tree2', 596, 186, 2.4], ['tree3', 630, 196, 2.2]],
    },
  },
  hill: {
    ramp: ['grass', 2, 4.6], h: 0.62, rough: 0.9,
    land: ({ slope, fr }, C) => (slope < -0.9 && fr > 0.5 ? C.rock[2] : undefined),
    plants: { large: { ids: ['hill0', 'hill1'], split: 0.5, y: 20, sway: 0, small: 'hill1', bare: 0.4 } },
    field: { touch: meadow, near: [['tree1', -190, 205, { size: 4 }], ['boulders', -70, 205], ['fence', 30, 220, IN], ['fence', 118, 220, IN], ['gorse', -300, 130], ['boulders', -340, 20], ['gorse', 262, -166]], far: HILLS },
  },
  swamp: {
    names: ['marsh'],
    ramp: ['moor', 1, 3], h: 0.2, rough: 0.3,
    noBeach: true,
    land: ({ g1, fr, x, y, grain }, C) => (g1 > 0.52 + (fr - 0.5) * 0.06 ? C.teal[step(2 + (g1 - 0.52) * 6 + (grain(x * 0.4, y * 1.4) > 0.6 ? 1 : 0), 1, 4)] : undefined),
    plants: { scattered: [['reeds', 0.55, 1], ['deadtree', -1, 0.06]] },
    field: { touch: mud, near: [['deadtree', -160, 195, { size: 4.6 }], ['rushes', -60, 190], ['rushes', 40, 195], ['deadtree', -330, 50, { size: 4.5 }], ['rushes', -270, -150], ['stump', -240, 150], ['rushes', 270, -165]], far: [] },
  },

  // ---- Dry land
  waste: {
    names: ['wasteland'],
    ramp: ['moor', 2, 4], h: 0.36, rough: 0.5,
    land: ({ g2, fr }, C) => (g2 > 0.66 ? C.rock[2 + (fr > 0.5)] : undefined),
    plants: { scattered: [['deadtree', 0.93, 1], ['rocks', -1, 0.1]] },
    field: { touch: ({ b1, f1 }, C) => (b1 < 0.42 && f1 > 0.5 ? C.rock[3] : undefined), near: [['deadtree', -120, 190, { size: 4.6 }], ['boulders', 10, 200], ['columns', -310, 80], ['bones', -235, 170], ['boulders', 265, -170]], far: [['mount2', 470, 112, 3], ['mount2', 600, 178, 2.6]] },
  },
  desert: {
    ramp: ['sand', 2.6, 4.4], h: 0.34, rough: 0.35,
    plants: { scattered: [['cactus', 0.965, 1], ['rocks', -1, 0.04], ['palm', 0.5, 0.52]] },
    field: { touch: ({ sx, z, big }, C) => (Math.sin(z * 0.1 + big(sx, z) * 14) > 0.86 ? C.sand[3] : undefined), near: [['boulders', -150, 200], ['cactus', -40, 200, { size: 3.6 }], ['cactus', -290, 110, { size: 4 }], ['columns', -330, -20], ['bones', 255, -165]], far: [['mount2', 480, 118, 2.8]] },
  },

  // ---- Under snow
  snow: {
    names: ['ice'],
    ramp: ['snow', 3, 5], h: 0.36, rough: 0.25, snowy: true,
    plants: { scattered: [['snowtree1', 0.975, 1]] },
    field: { near: [['snowtree1', -140, 200, { size: 3.75 }], ['snowtree0', -330, 60, { size: 3.75 }], ['fence', 30, 222, IN], ['fence', 118, 222, IN]], far: SNOWHILLS },
  },
  snow_forest: {
    ramp: ['snow', 2.6, 4.6], h: 0.42, rough: 0.4, snowy: true,
    plants: { grove: ['snowtree0', 'snowtree1'] },
    field: {
      near: [
        ['snowtree0', -300, 150, { size: 4.25 }], ['snowtree1', -210, 200, { size: 4.5 }], ['snowtree0', -110, 205, { size: 4.25 }], ['snowtree1', -20, 211, { size: 4.5 }],
        ['snowtree0', -360, 40, { size: 4.25 }], ['snowtree1', -330, -80, { size: 4.25 }], ['snowtree0', 330, -185, { size: 3.75 }],
      ],
      far: [['snowtree1', 560, 172, 2.2], ['snowtree0', 600, 188, 2.2]],
    },
  },
  snow_hill: {
    ramp: ['snow', 2.4, 5], h: 0.62, rough: 0.9, snowy: true,
    plants: { large: { ids: ['snowhill0', 'snowhill1'], split: 0.5, y: 20, sway: 0, small: 'snowhill1', bare: 0.4 } },
    field: { touch: bareRock, near: [['snowrocks', -190, 205, { size: 1.5 }], ['snowtree1', -40, 205, { size: 3.6 }], ['snowrocks', 70, 212], ['snowtree0', -335, 60, { size: 4 }], ['snowrocks', 262, -166]], far: SNOWHILLS },
  },
  snow_peak: {
    ramp: ['snow', 1.6, 5], h: 1, rough: 1.4, snowy: true,
    plants: { large: { ids: ['snowmount0', 'snowmount1'], split: 0.45, y: 24, sway: 6, small: 'snowmount1' } },
    field: { touch: bareRock, near: [['icecrag', -200, 215], ['snowrocks', -70, 205], ['icecrag', -350, 50, { size: 1.15 }], ['snowrocks', 262, -166]], far: SNOWPEAKS },
  },

  // ---- Heights
  cliff: { // bare ledges, one above the other, with grass in the cracks
    names: ['mountain', 'peak'],
    ramp: ['rock', 1.4, 4.4], h: 0.95, rough: 1.3,
    plants: { large: { ids: ['mount0', 'mount1'], split: 0.45, y: 24, sway: 6, small: 'mount2' } },
    field: {
      touch({ u, v, f1, f2, b1, big }, C) {
        const level = big(u * 0.62 + 60, v * 0.4 + 200) * 8 + (f1 - 0.5) * 0.12, ledge = Math.floor(level), up = level - ledge, tone = hash2(ledge, 4, 7);
        if (up < 0.05) return C.rock[1];
        if (up < 0.14) return f2 > 0.62 && b1 > 0.48 ? C.leaf[f1 > 0.5 ? 4 : 3] : C.rock[2];
        return C.rock[up > 0.94 ? 4 : step(3 + tone * 1.2 + (f1 - 0.5) * 1.8 - (1 - up) * 0.7, 2, 4)];
      },
      near: [['crag', -230, 215], ['crag', -110, 232, { size: 0.8 }], ['boulders', 10, 205], ['crag', -350, 40, { size: 1.1 }], ['crag', -345, -120, { size: 0.7 }], ['boulders', 265, -168]],
      far: PEAKS,
    },
  },
  volcano: {
    ramp: ['ember', 1, 4], h: 0.9, rough: 1.3,
    plants: { large: { ids: ['mount0', 'mount1'], split: 0.45, y: 24, sway: 6, small: 'mount2', whole: 'volcano' } },
    field: {
      edge: 'ember',
      touch({ sx, z, big }, C) { const crack = Math.abs(big(sx * 0.8, z * 0.8) - 0.5); return crack < 0.006 ? C.fire[4] : crack < 0.014 ? C.fire[2] : undefined; },
      near: [['basalt', -220, 215], ['vent', -90, 195], ['basalt', 20, 225, { size: 0.7 }], ['basalt', -350, 50, { size: 1.1 }], ['cinders', -290, -130], ['cinders', 262, -166]],
      far: [['volcano', 512, 146, 3.4], ['mount2', 620, 190, 2.4]],
    },
  },

  // ---- Water and air
  shallows: { names: ['river'], ramp: ['water', 2.6, 4], h: 0.06, rough: 0, wet: 1, field: { near: [['rushes', -130, 190], ['boulders', 10, 193], ['boulders', -320, 60]], far: HILLS } },
  reef: {
    ramp: ['water', 2, 3.8], h: 0.04, rough: 0.1, wet: 1,
    land: ({ g2, fr }, C) => (g2 > 0.62 ? C.rock[2 + (fr > 0.5)] : undefined),
    field: { edge: 'rock', touch: ({ b1, f1 }, C) => (b1 > 0.56 ? C.rock[step(2 + (f1 - 0.4) * 4, 1, 4)] : undefined), near: [['boulders', -130, 190], ['boulders', 20, 193], ['boulders', -320, 60], ['boulders', 262, -170]], far: [] },
  },
  deep: { names: ['water', 'sea', 'deep_sea'], ramp: ['water', 1, 2.7], h: -0.2, rough: 0, wet: 2, field: { bright: 3, near: [], far: [] } },
  sky: { ramp: ['slate', 1, 3], h: -0.2, rough: 0, wet: 2, field: { edge: 'snow', calm: true, touch({ t, b1 }, C) { const l = t + (b1 - 0.4) * 5; return (l > 2.4 ? C.snow : C.slate)[step(l, 1, 4)]; }, near: [], far: [] } },

  // ---- What people have made
  road: { names: ['bridge'], road: true, ramp: ['earth', 3, 4.6], h: 0.34, rough: 0.1, field: { base: 'grass', way: true, touch: meadow, near: [['tree0', -170, 200, { size: 3.75 }], ['signpost', -70, 160], ['rocks', 10, 195, { size: 1.8 }], ['tree1', -340, 110, { size: 3.75 }], ['fence', -20, 222, IN], ['fence', 68, 222, IN]], far: HILLS } },
  snow_road: { road: true, ramp: ['earth', 3.4, 4.8], h: 0.34, rough: 0.1, snowy: true, field: { base: 'snow', way: true, near: [['snowtree1', -150, 200, { size: 3.75 }], ['signpost', -60, 160], ['snowtree0', -340, 90, { size: 3.75 }], ['fence', 30, 222, IN], ['fence', 118, 222, IN]], far: SNOWHILLS } },
  town: {
    names: ['stone'],
    built: true, ramp: ['earth', 2.6, 4], h: 0.35, rough: 0.1,
    field: {
      slabs: 30,
      near: [
        ['cottage', -262, 252, IN], ['stonehouse', -158, 254, IN], ['lamp', -100, 205], ['barrels', -196, 196], ['stall', -330, 120], ['well', -330, 0], ['crates', -300, -140],
        ['parapet', -46, 238, IN], ['parapet', 54, 238, IN], ['parapet', 154, 238, IN], ['parapet', 254, 238, IN], ['cart', 262, -172],
      ],
      far: [['town', 520, 142, 2.2], ['town', 624, 186, 2]],
    },
  },
  wall: {
    built: true, ramp: ['stone', 2, 3.6], h: 0.4, rough: 0.1,
    plants: { wall: { across: 'wallx', along: 'wally', corner: 'walltower' } },
    field: {
      slabs: 38,
      near: [
        ['turret', -300, 236], ['battlement', -190, 238, IN], ['battlement', -70, 238, IN], ['battlement', 50, 238, IN], ['battlement', 170, 238, IN], ['battlement', 290, 238, IN],
        ['brazier', -140, 200], ['brazier', -330, 70], ['shot', -20, 205], ['barrels', -340, -40], ['shot', 262, -170],
      ],
      far: [['hill0', 480, 106, 4], ['town', 596, 172, 1.6]],
    },
  },
};
export const TERRAIN_IDS = Object.keys(TERRAINS);
const ALIAS = Object.fromEntries(TERRAIN_IDS.flatMap((id) => (TERRAINS[id].names ?? []).map((name) => [name, id])));
/** The record's id for a terrain or one of its other names. An unknown one looks like the plain, with a warning. */
export function terrainId(id) {
  if (TERRAINS[id]) return id;
  if (!ALIAS[id]) warnOnce('terrain', id, '"plain"');
  return ALIAS[id] ?? 'plain';
}
