// How each kind of terrain looks, on the map and in a battle. To add one, add its record here: nothing else in the art
// names a terrain. The key is the terrain's id in src/data/terrain.js.
// Only `map` and `field` are needed.
//
//   wet       1 shallow, 2 deep: the coast runs around it;  sky: open air instead
//   snowy     under snow: its shores have no sand, and its edge in battle is slate
//   road      drawn as a way over the ground around it;  built: covers the ground around it (a town, a wall)
//   names     other ids for the same ground
//   map       how it is painted on the map: `ramps` of the land (palette.js), the second and third in patches; `tone`, the
//             step of flat ground; `relief` peaks, crater, downs or dunes; `shine`, how strongly the light picks that out;
//             `grove` leaf or whitefir; `pools`, `cracks`, `reef`; `strew` [stamp of strew.js, ramp, share, crowd, second
//             ramp]: how much lies about, and from 0 to 1 how much it keeps together
//   plants    what stands on the map as pictures: `wall` names those of a wall, `grove` is a wood of upright firs, `alone` the share of tiles with one
//   field     the battle ground: `ramps` and `tone` as above, `relief` how much it heaves, `distance` a name in `FAR` of
//             fields.js, `edge` the ramp of the cliff below, `slabs` the size of its paving, `weeds` between them, `way` a
//             road down the middle, `strew` [stamp, ramp, share], `touch` what is painted over it, `near` what stands around the fighters, `far` a place
//             seen beyond the edge
//
// For `touch`, the second argument holds the ramps of the land by name, C.turf[4]; the first has b1 (broad noise), f1
// (streaks), f2 (specks), t (the step so far), slope, u and v on the ground, sx and z on the screen, big(x, y), fine(x, y).
//
// `near` is [prop, u, v, { turn, size }]: props of props.js are drawn at the size of the fighters, pictures of standing.js
// at the scale `size`. u runs the way the enemy faces, v to their left; the fighters need the middle, within 170 and 100.
// `far` is [picture, x, y, size] in screen places: only what the edge does not hide is seen, through haze.
import { RAMPS, pack } from './palette.js';
import { hash2 } from './raster.js';
import { warnOnce } from './warn.js';

const step = (t, low = 0, high = 7) => { const v = Math.round(t); return v < low ? low : v > high ? high : v; };
/** Faces the fighters from the far edge; without a turn, things face down the field from behind the enemy. */
const IN = { turn: -Math.PI / 2 };
const CLOTH = RAMPS.blood.map((c) => pack(c));
const carpet = (u, v, f1, b1) => CLOTH[step(1.7 + (f1 - 0.5) * 1.5 + (b1 - 0.5) + (Math.abs(((u + 1000) % 36) - 18) + Math.abs(v) < 13 ? 1 : 0), 1, 3)];
// The touches of the battle grounds: what makes each more than its colours. Each gives a colour, or nothing.
/** Fallen leaves and roots in the half light. */
const litter = ({ f1, f2, t, b1 }, C) => (f2 > 0.7 && f1 > 0.46 ? C.straw[step(t - 0.2, 1, 4)] : b1 > 0.6 ? C.ash[step(t - 0.6, 1, 4)] : undefined);
const outcrops = ({ slope, t, f1 }, C) => (slope < -0.75 - f1 * 0.5 ? C.crag[step(t + 1.4, 1, 6)] : undefined);
/** Black water, with a pale rim where it meets the mud. */
function pools({ b1, sx, z, big, fine, t }, C) { const w = b1 * 0.6 + big(sx * 1.2 + 30, z * 1.3) * 0.4; return w > 0.535 ? C.murk[step(2.6 + (fine(sx * 0.3, z * 1.1) - 0.5) * 4, 1, 6)] : w > 0.525 ? C.murk[5] : w > 0.505 ? C.bog[step(t - 1.4, 1)] : undefined; }
function cracked({ sx, z, big, t }, C) { const c = Math.abs(big(sx * 1.5 + 80, z * 1.6) - 0.5); return c < 0.007 ? C.ash[1] : c < 0.013 ? C.ash[step(t + 1)] : undefined; }
/** Wind in the sand. */
const ripples = ({ sx, z, t, big }, C) => { const w = Math.sin(z * 0.42 + sx * 0.1 + big(sx * 0.8, z * 0.8) * 30); return w > 0.7 ? C.dune[step(t + 0.9)] : w < -0.8 ? C.dune[step(t - 0.9)] : undefined; };
const bareRock = ({ slope, f1, t }, C) => (slope < -0.7 - f1 * 0.7 ? C.scree[step(t - 0.6, 1, 6)] : undefined);
/** Shelves of rock, each falling to the next in a worn step: light on its lip, shade below, grass where it is broken. */
function ledges({ u, v, f1, f2, b1, big, t }, C) {
  const level = big(u * 0.5 + 60, v * 0.34 + 200) * 6 + (f1 - 0.5) * 0.34, up = level - Math.floor(level), worn = big(u * 1.1 + 20, v * 1.3), cut = up < 0.16 && worn > 0.44, split = Math.abs(big(u * 1.7 + 130, v * 0.7) - 0.5) < 0.006;
  if (worn < 0.4 && b1 > 0.46 && f2 > 0.3) return C.moss[step(t - 0.6 + (f1 - 0.5) * 2, 1, 6)];
  return C.crag[step(t + 0.1 - (worn > 0.56 && f1 > 0.4 ? 0.7 : 0) + (f1 - 0.5) * 1.2 - (cut ? 1.3 - up * 5 : 0) + (up > 0.9 && worn > 0.44 ? 1.1 : 0) - (split ? 1.4 : 0), 1, 7)];
}
function embers({ sx, z, big, b1 }, C) { const c = Math.abs(big(sx * 0.8, z * 0.8) - 0.5) + (b1 > 0.5 ? 0 : 0.006); return c < 0.004 ? C.lava[6] : c < 0.008 ? C.lava[4] : c < 0.014 ? C.lava[2] : c < 0.022 ? C.cinder[1] : undefined; }
const skerries = ({ b1, f1, f2, t }, C) => (b1 > 0.58 ? C.crag[step(2.4 + (f1 - 0.35) * 5 + (f2 - 0.5), 1, 6)] : b1 > 0.565 ? C.lagoon[6] : undefined);
/** A floor of cloud with gaps, and the country far below in them. */
function clouds({ sx, z, big, f2 }, C) { const at = (x, y) => big(x * 0.9, y * 1.1) * 0.65 + big(x * 2.1 + 90, y * 2.3) * 0.35, c = at(sx, z), up = at(sx - 4, z - 5); return c < 0.43 ? C.below[step(2.6 + (big(sx * 2 + 200, z * 2.4) - 0.5) * 7, 0, 5)] : C.cloud[step(3.4 + (c - 0.43) * 9 + (c - up) * 26 + (f2 - 0.5), 1, 7)]; }

export const TERRAINS = {
  // ---- Green land
  plain: {
    names: ['farm'],
    map: { ramps: ['turf', 'straw', 'moss'], tone: 4.1, strew: [['leaf', 'needle', 0.012, 1], ['bush', 'needle', 0.05, 0.9], ['tuft', 'straw', 0.12, 0.6]] },
    field: { ramps: ['turf', 'straw', 'moss'], tone: 4, relief: 0.35, strew: [['tuft', 'straw', 0.5], ['tuft', 'moss', 0.3]], near: [['tree1', -175, 196, { size: 3.6 }], ['gorse', -80, 194], ['tree0', -350, 40, { size: 3.6 }], ['gorse', -300, 120], ['rocks', 262, -150, { size: 1.7 }], ['gorse', 180, 196, { size: 0.8 }]], far: [['town', 508, 104, 0.75]] },
  },
  forest: {
    map: { ramps: ['needle'], tone: 2.4, grove: 'leaf' },
    field: {
      ramps: ['moss', 'bog', 'needle'], tone: 3, relief: 0.4, distance: 'wood', touch: litter,
      near: [
        ['tree2', -330, 150, { size: 5 }], ['tree1', -252, 188, { size: 4.8 }], ['tree3', -168, 200, { size: 5 }], ['tree2', -92, 206, { size: 4.6 }], ['tree0', -8, 208, { size: 4.8 }], ['tree3', 76, 210, { size: 4.6 }], ['tree2', 156, 214, { size: 4.4 }], ['tree1', 236, 214, { size: 4.6 }],
        ['tree3', -372, 40, { size: 5 }], ['tree1', -368, -70, { size: 4.6 }], ['tree2', -300, -176, { size: 4.4 }], ['tree0', 332, -182, { size: 4.2 }], ['stump', -226, 128],
      ],
    },
  },
  hill: {
    map: { ramps: ['straw', 'turf', 'turf'], tone: 3.5, relief: 'downs', shine: 1.5, strew: [['stones', 'crag', 0.05, 0.5], ['bush', 'needle', 0.09, 0.7]] },
    field: { ramps: ['straw', 'turf'], tone: 3.9, relief: 1.25, distance: 'dry', touch: outcrops, strew: [['tuft', 'straw', 0.35]], near: [['boulders', -190, 196, { size: 1.25 }], ['gorse', -100, 200], ['tree1', 10, 204, { size: 3.4 }], ['boulders', 130, 202, { size: 0.9 }], ['gorse', -310, 120], ['crag', -350, 6, { size: 0.7 }], ['boulders', 266, -160]] },
  },
  swamp: {
    names: ['marsh'],
    map: { ramps: ['bog', 'moss'], tone: 3, pools: true, noBeach: true, strew: [['reeds', 'bog', 0.3], ['bare', 'ash', 0.03], ['bush', 'needle', 0.05]] },
    field: { ramps: ['bog', 'moss'], tone: 3.2, relief: 0.25, distance: 'fen', touch: pools, near: [['deadtree', -190, 190, { size: 5 }], ['rushes', -100, 186], ['rushes', 10, 194], ['deadtree', 120, 200, { size: 4 }], ['deadtree', -344, 40, { size: 4.8 }], ['rushes', -270, -150], ['stump', -250, 130], ['rushes', 272, -160]] },
  },

  // ---- Dry land
  waste: {
    names: ['wasteland'],
    map: { ramps: ['ash', 'bog'], tone: 3.7, mottle: 1.3, strew: [['stones', 'ash', 0.08, 0.6], ['bare', 'ash', 0.035]] },
    field: { ramps: ['ash', 'bog'], tone: 3.7, relief: 0.6, distance: 'dry', touch: cracked, near: [['deadtree', -150, 188, { size: 4.8 }], ['boulders', 10, 198], ['columns', -320, 70, { size: 0.9 }], ['bones', -240, 160], ['deadtree', 170, 204, { size: 3.6 }], ['boulders', 268, -160]] },
  },
  desert: {
    map: { ramps: ['dune'], tone: 4.3, relief: 'dunes', shine: 1.3, mottle: 0.6, strew: [['stones', 'crag', 0.012], ['thorn', 'moss', 0.012]] },
    field: { ramps: ['dune'], tone: 4.5, relief: 0.8, distance: 'dry', touch: ripples, near: [['boulders', -170, 194], ['cactus', -60, 196, { size: 3.4 }], ['columns', -330, 30, { size: 0.9 }], ['bones', 258, -158], ['boulders', 150, 204, { size: 0.7 }]] },
  },

  // ---- Under snow
  snow: {
    names: ['ice'], snowy: true,
    map: { ramps: ['drift'], tone: 5.6, mottle: 0.8, strew: [['stones', 'scree', 0.015, 0.5]] },
    plants: { alone: 0.045 },
    field: { ramps: ['drift'], tone: 5.4, relief: 0.5, distance: 'snow', near: [['snowtree1', -170, 196, { size: 4 }], ['snowtree0', -344, 50, { size: 4 }], ['snowrocks', 20, 200, { size: 0.8 }], ['fence', 130, 214, IN], ['fence', 216, 214, IN]] },
  },
  snow_forest: {
    snowy: true,
    map: { ramps: ['drift'], tone: 3.7, grove: 'whitefir' },
    plants: { grove: true },
    field: {
      ramps: ['drift'], tone: 4.6, relief: 0.5, distance: 'snow',
      near: [
        ['snowtree0', -330, 150, { size: 5 }], ['snowtree1', -248, 190, { size: 4.8 }], ['snowtree0', -160, 200, { size: 4.6 }], ['snowtree1', -84, 206, { size: 4.8 }], ['snowtree0', 0, 208, { size: 4.6 }], ['snowtree1', 86, 212, { size: 4.6 }], ['snowtree0', 170, 214, { size: 4.4 }],
        ['snowtree0', -372, 40, { size: 4.8 }], ['snowtree1', -344, -80, { size: 4.6 }], ['snowtree0', 332, -182, { size: 4 }],
      ],
    },
  },
  snow_hill: {
    snowy: true,
    map: { ramps: ['drift'], tone: 4.9, relief: 'downs', shine: 1.7, strew: [['stones', 'scree', 0.06, 0.4]] },
    field: { ramps: ['drift'], tone: 4.9, relief: 1.35, distance: 'alps', touch: bareRock, near: [['snowrocks', -200, 196, { size: 1.5 }], ['snowtree1', -60, 200, { size: 3.6 }], ['snowrocks', 90, 206], ['snowtree0', -344, 60, { size: 4 }], ['snowrocks', 266, -160]] },
  },
  snow_peak: {
    snowy: true,
    map: { ramps: ['drift'], tone: 5, relief: 'peaks', shine: 1.7 },
    field: { ramps: ['drift', 'scree'], tone: 4.7, relief: 1.6, distance: 'alps', touch: bareRock, near: [['icecrag', -210, 206], ['snowrocks', -80, 200], ['crag', 60, 220, { size: 0.8 }], ['icecrag', -354, 40, { size: 1.15 }], ['snowrocks', 266, -160]] },
  },

  // ---- Heights
  cliff: { // bare ledges, one above the other, with grass in the cracks
    names: ['mountain', 'peak'],
    map: { ramps: ['crag'], tone: 3.7, relief: 'peaks', shine: 1.7, strew: [['stones', 'crag', 0.03]] },
    field: { ramps: ['crag', 'scree'], tone: 4, relief: 0.8, distance: 'peaks', touch: ledges, near: [['crag', -240, 206], ['crag', -110, 222, { size: 0.85 }], ['boulders', 20, 200], ['crag', 150, 232, { size: 0.7 }], ['crag', -354, 40, { size: 1.1 }], ['crag', -345, -120, { size: 0.7 }], ['boulders', 268, -160]] },
  },
  volcano: {
    map: { ramps: ['cinder'], tone: 3.2, relief: 'crater', cracks: true, shine: 1.5 },
    field: { ramps: ['cinder', 'ash'], tone: 3.1, relief: 0.8, edge: 'cinder', distance: 'fire', touch: embers, near: [['basalt', -230, 206], ['vent', -100, 190], ['basalt', 40, 216, { size: 0.8 }], ['basalt', -354, 40, { size: 1.1 }], ['cinders', -290, -130], ['cinders', 266, -160]], far: [['volcano', 520, 112, 1.5]] },
  },

  // ---- Water and air
  shallows: { names: ['river'], wet: 1, map: { ramps: ['lagoon'], tone: 3 }, field: { ramps: ['lagoon'], tone: 3, near: [['rushes', -160, 184], ['boulders', -20, 190], ['rushes', 110, 196], ['boulders', -330, 60]] } },
  reef: { wet: 1, map: { ramps: ['sea'], tone: 3, reef: true, strew: [['stones', 'crag', 0.12]] }, field: { ramps: ['sea'], tone: 3.4, edge: 'crag', distance: 'sea', touch: skerries, near: [['boulders', -150, 186], ['crag', 10, 206, { size: 0.6 }], ['boulders', -330, 60], ['boulders', 266, -160]] } },
  deep: { names: ['water', 'sea', 'deep_sea'], wet: 2, map: { ramps: ['sea'], tone: 2 }, field: { ramps: ['sea'], tone: 2.6, distance: 'sea' } },
  sky: { wet: 2, sky: true, map: { ramps: ['cloud'], tone: 3 }, field: { ramps: ['cloud'], tone: 4, edge: 'cloud', distance: 'sky', touch: clouds } },

  // ---- What people have made
  road: { names: ['bridge'], road: true, map: { ramps: ['turf'], tone: 4 }, field: { ramps: ['turf', 'straw'], tone: 3.8, relief: 0.3, way: true, strew: [['tuft', 'straw', 0.45]], near: [['tree1', -190, 200, { size: 3.6 }], ['signpost', -90, 168], ['fence', 20, 210, IN], ['fence', 108, 210, IN], ['gorse', 200, 196, { size: 0.8 }], ['tree0', -350, 100, { size: 3.6 }]], far: [['town', 512, 104, 0.75]] } },
  snow_road: { road: true, snowy: true, map: { ramps: ['drift'], tone: 5 }, field: { ramps: ['drift'], tone: 5.2, relief: 0.4, way: true, distance: 'snow', near: [['snowtree1', -180, 198, { size: 4 }], ['signpost', -80, 168], ['snowtree0', -350, 90, { size: 4 }], ['fence', 40, 212, IN], ['fence', 128, 212, IN]] } },
  town: {
    names: ['stone'], built: true,
    map: { ramps: ['straw'], tone: 4 },
    field: {
      ramps: ['crag', 'ash'], tone: 4, slabs: 30, weeds: true,
      near: [
        ['stonehouse', -300, 236, IN], ['cottage', -184, 244, IN], ['lamp', -118, 196], ['barrels', -214, 180], ['stall', -344, 104], ['well', -340, -10], ['crates', -306, -140],
        ['parapet', -62, 226, IN], ['parapet', 38, 226, IN], ['parapet', 138, 226, IN], ['parapet', 238, 226, IN], ['cart', 266, -164],
      ],
      far: [['town', 548, 128, 1.4]],
    },
  },
  wall: {
    built: true,
    map: { ramps: ['straw'], tone: 4 },
    plants: { wall: { across: 'wallx', along: 'wally', corner: 'walltower' } },
    field: {
      ramps: ['crag', 'scree'], tone: 3.8, slabs: 38,
      near: [
        ['turret', -306, 224], ['battlement', -196, 226, IN], ['battlement', -76, 226, IN], ['battlement', 44, 226, IN], ['battlement', 164, 226, IN], ['battlement', 284, 226, IN],
        ['brazier', -150, 188], ['brazier', -336, 60], ['shot', -30, 194], ['barrels', -344, -50], ['shot', 266, -160],
      ],
      far: [['town', 560, 132, 1.2]],
    },
  },
};
/** Grounds that no tile has: under a roof, or within walls. `wall` is the far side of the room: its stone, `cloth` hung there, `window` glass. */
export const INSIDE = {
  /** The great hall of an enemy's castle. */
  hall: {
    field: {
      ramps: ['scree', 'crag'], tone: 3.7, slabs: 34, wall: { stone: 'scree', cloth: 'crimson', window: 'pale' },
      touch: ({ v, u, f1, b1 }, C) => { const d = Math.abs(v); return d < 46 ? (d > 41 ? C.dune[step(3.4 + (f1 - 0.5) * 2, 1, 5)] : carpet(u, v, f1, b1)) : undefined; },
      near: [['brazier', -300, 150], ['brazier', -100, 164], ['brazier', 110, 164], ['brazier', -336, -110], ['brazier', 250, -176]],
    },
  },
  /** The floor of a temple. */
  sanctum: {
    field: {
      ramps: ['ash', 'crag'], tone: 4.7, slabs: 44, wall: { stone: 'ash', window: 'amber' },
      touch({ u, v, f1, b1 }, C) { const d = Math.hypot(u, v * 1.02); return (d > 132 && d < 141) || (d > 60 && d < 64) ? C.dust[step(2.6 + (f1 - 0.5) * 2, 1, 5)] : d < 60 && Math.abs(Math.sin(Math.atan2(v, u) * 4)) * 60 > d + 4 ? C.murk[step(4 + (b1 - 0.5) * 3, 2, 6)] : undefined; },
      near: [['columns', -330, 60], ['brazier', -170, 162], ['brazier', 60, 162], ['brazier', 262, -170]],
    },
  },
  /** The court of a castle, under the sky. */
  court: {
    field: {
      ramps: ['crag', 'scree'], tone: 3.8, slabs: 28, weeds: true, distance: 'peaks',
      near: [['turret', -310, 222], ['battlement', -196, 226, IN], ['battlement', -76, 226, IN], ['turret', 40, 232], ['battlement', 150, 226, IN], ['battlement', 270, 226, IN], ['brazier', -150, 188], ['brazier', 100, 190], ['well', -338, 20], ['crates', -300, -140], ['barrels', 266, -164]],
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
