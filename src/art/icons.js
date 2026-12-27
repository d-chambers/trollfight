// Icons, 16 by 16 logical pixels, modelled like everything else so that they share its light. An icon is a shape from
// shapes.js and its colours. To add one, put it in the list it belongs to, under its own id; every item needs its own.
import { Solid } from './solid.js';
import { SIDES as SWAP } from './palette.js';
import { warnOnce } from './warn.js';
import {
  METAL, SLANT, TAU, amulet, around, arrow, axe, bell, bolt, book, boot, both, bow, candle, chart, circlet, cloak, coat, cross, crown, crystal, dart, engraved,
  fan, fang, flag, flail, flame, flask, globe, glove, gourd, gown, grass, heart, helm, hoop, house, maul, moon, openBook, orb, paint, peak, pendant, put, rays,
  ribbon, ring, roundShield, scroll, shield, sickle, skull, spear, staff, star, sun, sword, tent, tick, tree, triangle, waves, whip, wing, zed,
} from './shapes.js';

const { sin, cos, PI } = Math;
const HOLE = { line: false, bias: -0.3 };
/** A drawing made small and put somewhere: a sign on a shield, a thing on a staff. */
const small = (draw, size, x = 0, y = 0, z = 5, turn = 0) => (s) => put(s, { x, y, z, size, turn }, draw);

const WEAPONS = {
  // ---- Swords
  iron_sword: sword({ hilt: 'iron' }),
  toll_blade: sword({ blade: 'notched', hilt: 'bronze', gem: 'azure' }),
  ember_blade: sword({ metal: 'fire', gem: 'scarlet' }),
  rime_blade: sword({ metal: 'frost', hilt: 'steel', gem: 'azure' }),
  gloam_blade: sword({ blade: 'leaf', metal: 'violet', hilt: 'iron', gem: 'shadow' }),
  dawn_blade: sword({ metal: 'light', gem: 'white' }),
  whisper_edge: sword({ blade: 'slim', metal: 'silver', guard: 'disc', hilt: 'charcoal', grip: 'teal' }),
  long_regret: sword({ blade: 'great', metal: 'shadow', guard: 'wide', gem: 'scarlet', extra: engraved('violet', 5, { from: 0, to: 11, gap: 5.4, wide: 1 }) }),
  moonless_blade: sword({ blade: 'sabre', metal: 'raven', guard: 'disc', hilt: 'silver', grip: 'violet', gem: 'onyx' }),
  west_wind: sword({ blade: 'falchion', metal: 'violet', hilt: 'bronze', gem: 'fire' }),
  hoarders_tooth: sword({ blade: 'saw', metal: 'wine', guard: 'thorns', gem: 'gold' }),
  harbour_light: sword({
    metal: 'silver',
    guard: 'none',
    extra: (s) => { // a ship's lamp for a hilt
      s.part('bronze', METAL).loft([{ y: -1, rx: 5 }, { y: -2.4, rx: 5 }], { seg: 14 }).loft([{ y: -8.4, rx: 5 }, { y: -9.8, rx: 5 }], { seg: 14 });
      paint(s, 'fire', 4).ball(0, -5.4, 2, 4.4, 3.4, 3);
      paint(s, 'fire', 5).ball(0, -5.4, 6, 2.2);
    },
  }),
  skykey: sword({ blade: 'key', metal: 'light', guard: 'none', extra: (s) => s.part('gold', METAL).tube(hoop(5, 1.6, { y: -14 }), { seg: 8 }) }),
  needle_sword: sword({ blade: 'needle', guard: 'cup' }),
  conquerors_sword: sword({ blade: 'broad', guard: 'wings', grip: 'crimson', gem: 'scarlet' }),
  crown_sword: sword({ metal: 'silver', guard: 'crown', grip: 'violet', gem: 'jade', extra: (s) => orb(s, 'scarlet', 0, -6, 2, 1.9) }),
  giants_bane: sword({ blade: 'slab', metal: 'iron', hilt: 'leather', extra: engraved('iron', 5, { from: 4, to: 12, gap: 4, wide: 2.4 }) }),
  twin_ember: sword({ blade: 'wavy', metal: 'fire', guard: 'thorns', hilt: 'bronze', gem: 'scarlet' }),
  red_governor: sword({ blade: 'short', metal: 'scarlet', guard: 'wide', gem: 'gold' }),
  frost_sickle: sickle({ metal: 'frost' }),
  greenglass_sword: sword({ blade: 'leaf', metal: 'jade', hilt: 'silver', gem: 'frost' }),
  east_wind: sword({
    blade: 'sabre',
    metal: 'frost',
    guard: 'disc',
    grip: 'azure',
    extra: (s) => ribbon(s, 'white', [[0, -15, 1], [4, -13, 1.4], [6, -9, 1.6], [10, -8, 0.4]], {}),
  }),
  glacier_sword: sword({ blade: 'icy', metal: 'frost', hilt: 'cobalt', gem: 'white' }),
  night_thunder: sword({ blade: 'zigzag', metal: 'storm', hilt: 'iron', gem: 'violet' }),
  south_wind: sword({ blade: 'wavy', metal: 'storm', guard: 'wide', grip: 'coral', gem: 'fire' }),
  oathkeeper: sword({
    blade: 'broad',
    metal: 'storm',
    hilt: 'silver',
    gem: 'azure',
    extra: (s) => { // the break, and what holds it together
      s.stroke([[-4.6, 3, 2], [-1.4, 6, 2], [1, 3.4, 2], [4.6, 6.4, 2]], 'ink', 0, { over: 3 });
      for (const y of [1, 8.6]) s.part('gold', METAL).plate([[-5.2, y - 1], [5.2, y - 1], [5.2, y + 1], [-5.2, y + 1]], { thick: 3 });
    },
  }),
  snapped_hexblade: sword({ blade: 'snapped', metal: 'violet', guard: 'thorns', hilt: 'iron', gem: 'venom' }),
  grudgeblade: sword({ blade: 'broad', metal: 'charcoal', hilt: 'iron', gem: 'scarlet', extra: engraved('scarlet', 3) }),
  tomb_sword: sword({ metal: 'rot', guard: 'bone', hilt: 'bone', grip: 'umber', extra: small((s) => skull(s), 0.36, 0, -15, 2, -SLANT) }),
  river_claw: sword({ blade: 'claws', metal: 'bone', guard: 'halo', grip: 'teal', gem: 'water' }),
  shrine_sword: sword({ metal: 'white', guard: 'halo', grip: 'crimson', extra: (s) => orb(s, 'spirit', 0, -4, 1, 3) }),
  hill_splitter: sword({ blade: 'wedge', metal: 'light', hilt: 'stone', gem: 'gold' }),

  // ---- Spears and axes
  ash_spear: spear(),
  storm_spear: spear({ metal: 'storm', extra: (s) => s.part('storm').limb([-4, 2, 2], 1, [4, 0, 2], 1) }),
  bridge_glaive: spear({ head: 'glaive', extra: (s) => ribbon(s, 'crimson', [[0, 3, 1.2], [-4, 1, 1.6], [-5, -4, 0.4]], {}) }),
  winter_lance: spear({ head: 'lance', metal: 'frost' }),
  harvest_axe: axe({ metal: 'frost', extra: (s) => { for (const [x, y] of [[4, 3], [7, 0], [10, -1]]) s.part('frost').limb([x, y, 1], 1.1, [x + 1.4, y - 4.4, 1], 0.1); } }),
  quarry_axe: axe({ metal: 'raven', double: true }),
  north_wind: axe({ metal: 'fire', beard: 7 }),
  rune_axe: axe({ metal: 'light', double: true, extra: (s) => { for (const d of [-1, 1]) s.stroke([[d * 4.4, 5.6, 3], [d * 4.4, 10.4, 3], [d * 7, 8.6, 3], [d * 4.4, 7.6, 3]], 'cobalt', 3, { over: 4 }); } }),

  // ---- Staves, and other things to hold
  willow_staff: staff((s) => { // the tip has burnt, and smokes
    s.part('leaf').limb([-0.6, 0, 1], 1.8, [-7, 3, 1], 0.4).limb([0.6, -5, 1], 1.8, [6, -2, 1], 0.4);
    s.part('charcoal').limb([0, 7, 0], 1.9, [0, 10, 0], 1.6);
    paint(s, 'fire', 3).ball(0, 11, 2, 1.7);
    s.part('white', { line: false }).tube([[0, 13, 1, 0.7], [2, 15.4, 1, 1.1], [0, 18, 1, 1.3], [2.4, 21, 1, 0.5]], { seg: 6 });
  }),
  candle_staff: flail((s) => {
    s.part('charcoal').limb([0, -3, 0], 2.1, [0, 1, 0], 2.1);
    paint(s, 'fire', 3).loft([{ y: 8, rx: 0.1 }, { y: 4.4, rx: 2.2 }, { y: 2.4, rx: 0.6 }], { seg: 8 });
    paint(s, 'fire', 5).ball(0, 3.8, 3, 1);
  }),
  vigil_staff: staff((s) => { s.part('gold', METAL).tube(hoop(5, 1.3, { y: 13 }), { seg: 8 }); orb(s, 'white', 0, 13, 0, 2.6); }),
  hollow_staff: maul({ ramp: 'violet' }),
  grave_staff: staff(small((s) => skull(s), 0.5, 0, 12, 0), { wood: 'umber' }),
  war_fan: fan(),
  storm_whip: both(whip({ ramp: 'storm' }), small(bolt, 0.42, 11, 11, 8)),
  pilgrims_rod: staff((s) => { // a crook with a gourd of water tied to it
    s.part('wood').tube([[0, 8, 0, 1.5], [0, 14, 0, 1.5], [3, 18, 0, 1.5], [7, 16, 0, 1.4], [7, 12.4, 0, 1]], { seg: 8 });
    s.part('tawny').ball(3.6, 0.6, 3, 2.6).ball(3.6, -3.6, 3, 3.8);
    s.part('crimson').limb([0, 4, 2], 1, [3.6, 3, 3], 0.9);
  }),
  ripple_rod: staff((s) => {
    for (const [r, w] of [[8.4, 0.9], [5.6, 1.1]]) s.part('water', { bias: 0.1 }).tube(hoop(r, w, { y: 13, squash: 0.62 }), { seg: 6 });
    orb(s, 'frost', 0, 13, 2, 2.8);
  }),
  hedge_bow: (s) => { // three small darts
    dart(s, { x: -5, y: 5, size: 0.84, shaft: 'charcoal', head: 'raven', vane: 'violet' });
    dart(s, { x: 5, y: -5, size: 0.84, shaft: 'charcoal', head: 'raven', vane: 'violet' });
    dart(s, { x: 1, y: 1, size: 0.84, shaft: 'charcoal', head: 'raven', vane: 'violet' });
  },
  heron_bow: bow({ ramp: 'silver' }),
};

/** The bells that hang on a cord. */
const smallBell = (ramp, clapper, sign) => pendant((s) => {
  s.part(ramp, METAL).ball(0, 7.6, 0, 1.8).loft([{ y: 7, rx: 2.4 }, { y: 3, rx: 5.4 }, { y: -5, rx: 6.6 }, { y: -8, rx: 9.6 }], { seg: 22 });
  s.part(clapper, METAL).ball(0, -9.4, 0, 2.2);
  sign?.(s);
});

const ORNAMENTS = {
  // ---- Neck
  glass_beads: (s) => around(12, (a, i) => orb(s, ['azure', 'jade', 'coral'][i % 3], sin(a) * 10, cos(a) * 11, 0, 2.9)),
  raven_chain: both(amulet({ gem: null, metal: 'silver' }), (s) => { // a raven's head in black stone
    s.part('onyx').ball(-0.6, -4.8, 3, 3.6, 3.4, 2);
    s.part('gold', METAL).limb([2, -5.2, 5], 1.4, [6.6, -7, 5], 0.2);
    s.dot([0.4, -4, 8], 'scarlet', 4, { over: 4 });
  }),
  elder_seal: pendant((s) => { // an old stone; the line on it winds inwards and has three tails
    s.part('stone').ball(0, 0, 0, 9.4, 9.4, 3, 26);
    s.stroke(Array.from({ length: 22 }, (_, i) => { const a = i * 0.52, r = 0.6 + i * 0.26; return [sin(a) * r, cos(a) * r, 5]; }), 'gold', 4, { over: 4 });
    for (const x of [-4, 0, 4]) s.part('stone', { bias: 0.08 }).limb([x, -8.6, 1], 1.3, [x, -11.6, 1], 0.8);
  }),
  kiln_bell: smallBell('bronze', 'fire', small(flame(), 0.36, 0, -0.4, 9)),
  icicle_bell: smallBell('frost', 'frost', (s) => { for (const [x, l] of [[-8, 4], [-4.4, 6], [4.4, 7], [8, 4]]) s.part('frost').limb([x, -8.4, 5], 1.3, [x, -8.4 - l, 5], 0.1); }),
  storm_bell: smallBell('slate', 'storm', small(bolt, 0.46, 0, -1, 9)),
  hydra_fang: pendant((s) => { // one of a great many
    for (const [x, long] of [[-5, 11], [5, 11], [0, 16]]) fang({ ramp: 'venom', x, long, wide: 2.6, bend: 3 })(s);
    s.part('jade').limb([-6, 7, 1], 2.6, [6, 7, 1], 2.6);
  }),
  white_tiger_fang: pendant((s) => {
    fang({ ramp: 'white', long: 18, wide: 4.4, bend: 7 })(s);
    s.part('snow').limb([-2.4, 9, 2], 3.4, [2.4, 9, 2], 3.4);
    for (const x of [-2.4, 0.4, 3.2]) s.stroke([[x, 11.6, 6], [x + 0.8, 7.4, 6]], 'ink', 0, { over: 4 });
  }),
  snow_globe: globe({ glass: 'cobalt' }, (s) => {
    s.part('snow').ball(0, -5, 5, 9.4, 4.4, 2, 20);
    put(s, { x: -1, y: 0.6, z: 9, size: 0.5 }, house({ roof: 'umber' }));
    paint(s, 'fire', 4).ball(0.6, -3.4, 16, 1.2);
    for (const [x, y] of [[-6, 4], [5, 8], [7, 2], [-1, 10]]) s.dot([x, y, 12], 'white', 5, { over: 9 });
  }),
  storm_globe: globe({ glass: 'raven', foot: 'iron' }, small(bolt, 0.66, 0, 2.4, 8)),
  mistletoe_sprig: (s) => {
    s.part('forest').limb([0, 14, 0], 1.1, [0, 0, 0], 1.1).limb([0, 4, 0], 1, [-6, -2, 0], 0.8).limb([0, 4, 0], 1, [6, -2, 0], 0.8);
    for (const [x, y, turn] of [[-10, -5, 2.1], [-6, -9, 2.8], [10, -5, -2.1], [6, -9, -2.8], [-7, 5, 1.2], [7, 5, -1.2]]) put(s, { x, y, turn }, () => s.part('leaf', { bias: 0.08 }).ball(0, 0, 1, 2.6, 6, 1.4));
    for (const [x, y] of [[-2.6, -2], [2.6, -2], [0, -6]]) orb(s, 'white', x, y, 5, 2.7);
    s.part('crimson').ball(-3, 13, 3, 3, 2, 1).ball(3, 13, 3, 3, 2, 1).ball(0, 13, 4, 1.5);
  },
  archangels_feather: (s) => put(s, { turn: SLANT * 0.7 }, () => {
    s.part('white', { bias: 0.06 }).plate([[0, 17], [-4.4, 12], [-6, 4], [-5.4, -4], [-2, -9], [0, -9.6]], { thick: 1.2, ridge: 1.4 });
    s.part('white', { bias: -0.06 }).plate([[0, 17], [3.4, 11], [5.4, 4], [5, -4], [2, -9], [0, -9.6]], { thick: 1.2, ridge: 1.4 });
    s.stroke([[0, 16, 3], [0, -8, 3]], 'gold', 3, { over: 3 }).stroke([[-5, 5, 3], [-1, 1, 3]], 'white', 2, { over: 3 }).stroke([[5, 3, 3], [1, -1, 3]], 'white', 2, { over: 3 });
    s.part('gold', METAL).limb([0, -9, 1], 1.4, [0, -17, 1], 0.7);
  }),

  // ---- Fingers
  copper_ring: ring({ metal: 'bronze', wide: 3 }, (s) => { // the head of an ox
    for (const d of [-1, 1]) s.part('bone').tube([[d * 3, 10, 2, 1.7], [d * 8, 10.6, 2, 1.4], [d * 9.4, 15, 2, 0.2]], { seg: 7 });
    s.part('bronze', METAL).ball(0, 9, 3, 4.6, 4, 3).ball(0, 4.8, 5, 3, 2.6, 2.4);
    for (const d of [-1, 1]) s.dot([d * 1.8, 9.4, 8], 'ink', 0, { over: 4 });
  }),
  tide_ring: ring({ metal: 'silver' }, small(bolt, 0.56, 0, 9, 4)),
  word_ring: ring({ wide: 4.4 }, (s) => { // no stone, only writing
    const signs = [[[0, 2], [0, -2], [1.6, 0]], [[0, 2], [1.6, 2], [0, -2]], [[0.8, 2], [0, 0], [1.6, 0], [0.8, -2]], [[0, 2], [1.6, 0], [0, -2]], [[1.6, 2], [0, 2], [0, -2]]];
    [[-9, -7.4], [-5.4, -10.4], [-0.8, -11.4], [3.6, -10.4], [7.2, -7.4]].forEach(([x, y], i) => s.stroke(signs[i].map(([a, b]) => [x + a, y + b, 12]), 'light', 5, { over: 12 }));
  }),
  firedrake_ring: (s) => { // a drake that bites its tail
    s.part('scarlet').tube(Array.from({ length: 24 }, (_, i) => { const a = 0.75 + (i / 23) * 5.2; return [sin(a) * 9.6, cos(a) * 9.6 - 2, 0, 3.2 - (i / 23) * 2.6]; }), { seg: 9 });
    s.part('scarlet', { bias: 0.06 }).ball(5, 6.6, 3, 4.6, 3.8, 3).limb([3, 6, 4], 2.8, [-2.4, 7.4, 4], 1.6);
    s.part('gold', METAL).limb([7, 9, 3], 1.2, [12, 13.6, 2], 0.2);
    s.dot([3.4, 8, 9], 'light', 5, { over: 5, wide: 2 });
  },
  brand_ring: ring({ metal: 'iron' }, (s) => { // a seal, still hot
    s.part('iron', METAL).ball(0, 8, 2, 7, 6.4, 2, 20);
    s.stroke([[-3.4, 11, 6], [0, 5, 6], [3.4, 11, 6]], 'fire', 4, { over: 5, wide: 2 }).stroke([[-3, 6.4, 6], [3, 6.4, 6]], 'fire', 3, { over: 5 });
  }),
  fallen_star_ring: ring({ metal: 'silver' }, small(star({ ramp: 'violet', r: 13 }), 0.62, 0, 9, 3, 0.35)),
  ring_of_shelter: ring({}, (s) => { // a roof over a pearl
    orb(s, 'white', 0, 6.6, 3, 3.2);
    s.part('gold', METAL).limb([-8, 8, 4], 1.4, [0, 14.6, 4], 1.5).limb([0, 14.6, 4], 1.5, [8, 8, 4], 1.4);
  }),
  grave_ring: ring({ metal: 'iron' }, small((s) => skull(s), 0.62, 0, 7.6, 2)),
};

/** Where the plates of scaled and laced armour go: rows of short strokes over a coat. */
const rowsOn = (ramp, step, { top = 7, gap = 3.4, wide = 7, dash = 2.6 } = {}) => (s) => {
  for (let y = top, r = 0; y > -13; y -= gap, r++) for (let x = -wide + (r % 2) * (dash / 2 + 0.6); x < wide; x += dash + 1.2) s.stroke([[x, y, 8], [x + dash / 2, y - 1.2, 8], [x + dash, y, 8]], ramp, step, { over: 4 });
};

const CLOTHES = {
  // ---- Body
  boiled_leather: coat({ trim: 'bronze', sleeves: false }),
  ring_mail: coat({ ramp: 'iron', mail: true, trim: 'leather' }),
  warden_plate: coat({ ramp: 'steel', metal: true }),
  salamander_coat: coat({ ramp: 'scarlet', trim: 'bronze', extra: rowsOn('scarlet', 1) }),
  seal_cloak: cloak({ ramp: 'water', clasp: 'silver' }),
  laced_armour: coat({
    ramp: 'crimson',
    trim: 'charcoal',
    sleeves: false,
    extra: (s) => {
      for (const d of [-1, 1]) s.part('crimson').plate([[d * 7, 10], [d * 15, 8], [d * 14, -1], [d * 8, 1]], { thick: 2, z: 3 });
      for (const y of [7, 3.4, -6.4, -10]) s.stroke([[-8, y, 7], [8, y, 7]], 'charcoal', 1, { over: 4 });
      for (const x of [-5, 0, 5]) s.stroke([[x, 8, 8], [x, -12, 8]], 'light', 4, { over: 4 });
    },
  }),
  earth_mail: coat({ ramp: 'olive', trim: 'umber', extra: both(rowsOn('olive', 1), (s) => put(s, { y: 3, z: 9, turn: 0.4 }, () => s.part('leaf', { bias: 0.1 }).ball(0, 0, 0, 2.4, 4.4, 1))) }),
  pitch_armour: coat({
    ramp: 'onyx',
    trim: 'iron',
    metal: true,
    extra: (s) => { for (const [x, l] of [[-7, 3], [-2, 5], [3, 2.6], [7, 4.4]]) s.part('onyx', METAL).limb([x, -13, 3], 1.7, [x, -13 - l * 0.6, 3], 1.2); },
  }),
  reapers_cloak: cloak({ ramp: 'charcoal', lining: 'onyx', clasp: 'bone', hood: true }),
  saints_habit: gown({
    ramp: 'tawny',
    trim: null,
    extra: (s) => {
      s.part('cream').loft([{ y: 0, rx: 7.4, rz: 5.4 }, { y: -2, rx: 7.4, rz: 5.4 }], { seg: 20 }).limb([2.6, -2, 6], 0.9, [3.4, -9, 7], 0.9);
      s.part('umber').plate([[-7, -7], [-2.4, -6.4], [-2.6, -11], [-7, -11.4]], { thick: 0.6, z: 6.4 });
      s.part('ochre').plate([[2, 7], [5.4, 7.4], [5.4, 3.4], [2, 3]], { thick: 0.6, z: 5.4 });
    },
  }),
  vow_vestment: gown({
    ramp: 'white',
    extra: (s) => {
      for (const d of [-1, 1]) s.part('gold').plate([[d * 1.6, 11], [d * 4.6, 10.4], [d * 5.6, -9], [d * 2.4, -9]], { thick: 0.6, z: 6.6 });
      s.part('crimson').limb([0, 7, 7.4], 0.9, [0, 1, 7.4], 0.9);
    },
  }),

  // ---- Head
  padded_cap: (s) => {
    s.part('tawny').ball(0, 0, 0, 11, 10, 10, 20);
    s.part('leather').loft([{ y: -1, rx: 11.6 }, { y: -5, rx: 11.8 }], { seg: 24 });
    for (const [a, b] of [[[0, 9, 9], [0, 0, 12]], [[-6, 7, 9], [-7, 0, 9]], [[6, 7, 9], [7, 0, 9]]]) s.stroke([a, b], 'leather', 1, { over: 4 });
  },
  crested_helm: helm({ ramp: 'silver', trim: 'steel', top: (s) => s.part('silver', METAL).ball(0, 13, 0, 2.4) }),
  silver_tiara: circlet({ ramp: 'silver', y: -5 }, (s) => {
    for (const [x, h] of [[-8, 4], [-4.4, 8], [4.4, 8], [8, 4], [0, 13]]) s.part('silver', METAL).limb([x, -6, 11], 1.5, [x * 0.9, -4 + h, 11], 0.6);
    orb(s, 'frost', 0, -0.6, 13, 2.6);
  }),
  mystic_veil: (s) => { // cloth from brow to breast, with two eyes over it
    s.part('violet', { bias: -0.05 }).ball(0, 5, 0, 10.6, 10, 8, 20);
    s.part('fair').plate([[-7.6, 6.4], [7.6, 6.4], [7, 1], [-7, 1]], { thick: 1, z: 8 });
    for (const d of [-1, 1]) s.stroke([[d * 2.4, 3.6, 10], [d * 5, 4, 10]], 'ink', 0, { over: 4, wide: 2 });
    s.part('spirit').loft([{ y: 2, rx: 9.6, rz: 8.6 }, { y: -14, rx: 12, rz: 9 }], { from: -1.6, to: 1.6, seg: 20, folds: 9, deep: 0.08 });
    s.part('gold', METAL).loft([{ y: 9, rx: 10.4, rz: 8.8 }, { y: 7, rx: 10.8, rz: 9 }], { seg: 24 });
    orb(s, 'coral', 0, 8, 9, 1.9);
  },
  overlords_crown: crown({ ramp: 'bronze', gem: 'violet', points: 5, high: 12 }),
  ember_band: circlet({ ramp: 'bronze', band: 3 }, small(flame(), 0.6, 0, 2.4, 13)),
  frost_scarf: (s) => {
    s.part('frost').tube(hoop(9, 4, { y: 5, squash: 0.5 }), { seg: 10 });
    for (const [x, x1, l] of [[2, 1, 16], [7, 9, 12]]) {
      ribbon(s, 'frost', [[x, 3, 3.4], [x1, -l * 0.4, 3.2], [x1 + 0.6, 2 - l, 3.4]], {}, 1.4);
      for (const d of [-2, 0, 2]) s.stroke([[x1 + 0.6 + d, 2 - l, 2], [x1 + 0.6 + d, -1.6 - l, 2]], 'white', 4, { over: 3 });
      s.stroke([[x1 - 2, 5 - l, 4], [x1 + 3, 5 - l, 4]], 'azure', 2, { over: 3 });
    }
  },
  thunder_helm: helm({ ramp: 'cobalt', top: (s) => { s.part('silver', METAL).limb([0, 11, 0], 1.7, [0, 18, 0], 0.2); s.part('storm', { glow: 0.99, line: false }).limb([0, 18, 1], 0.9, [4, 15, 1], 0.7).limb([4, 15, 1], 0.7, [7, 18, 1], 0.4); } }),
  devil_mask: (s) => {
    for (const d of [-1, 1]) s.part('bone').tube([[d * 5, 7, 0, 2.6], [d * 10.6, 9, 0, 2], [d * 11, 15.4, 0, 0.2]], { seg: 8 });
    s.part('scarlet').loft([{ y: 11, rx: 6, rz: 3 }, { y: 5, rx: 9.6, rz: 6 }, { y: -3, rx: 8.4, rz: 6 }, { y: -9, rx: 5, rz: 5 }, { y: -14, rx: 0.6, rz: 3 }], { seg: 22 });
    s.part('scarlet', { bias: 0.08 }).limb([0, 4, 6], 1.3, [0, -1.6, 8], 2);
    for (const d of [-1, 1]) {
      paint(s, 'sulphur', 5).plate([[d * 2, 2], [d * 7, 4.6], [d * 6, 0.8]], { thick: 0.6, z: 8 });
      s.stroke([[d * 1.6, 4.4, 9], [d * 7.4, 7.4, 9]], 'ink', 0, { over: 5, wide: 2 });
      s.part('bone').limb([d * 3.4, -6, 8], 1.1, [d * 3.4, -2.4, 9], 0.2);
    }
    s.stroke([[-6, -3.6, 9], [-3, -6.4, 9], [3, -6.4, 9], [6, -3.6, 9]], 'ink', 0, { over: 5, wide: 2 });
  },
  halo_crown: (s) => { // light that floats over an empty brow
    s.part('gold', METAL).tube(hoop(9, 1.6, { y: 1, squash: 0.5 }), { seg: 8 });
    for (let i = -3; i < 4; i++) paint(s, 'light', i % 2 ? 3 : 4).limb([i * 3, 3.6, 2], 1, [i * 4.3, 14 - Math.abs(i) * 1.6, 2], 0.3);
    circlet({ ramp: 'silver', band: 1.6, y: -9 })(s);
  },
  dream_circlet: circlet({ ramp: 'gold', y: -4 }, both(small(moon, 0.62, 0.6, 4, 12), (s) => { for (const d of [-1, 1]) orb(s, 'violet', d * 7.4, -5.6, 12, 1.9); })),

  // ---- Hands
  work_gloves: glove(),
  iron_grip: glove({ ramp: 'cobalt', extra: small(bolt, 0.42, 0, -1, 6, 0.3) }),
};

const SHIELDS = {
  oak_shield: roundShield({ ramp: 'wood', rim: 'iron', boss: 'iron' }, (s) => { for (const x of [-5.6, 0, 5.6]) s.stroke([[x, -11, 5], [x, 11, 5]], 'wood', 0, { over: 5 }); }),
  storm_shield: shield({ ramp: 'cobalt', rim: 'umber' }, both(small(bolt, 0.5, 0, 1), (s) => { // tarred rope around the rim
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) s.stroke([[d * 9.4, 9 - i * 1.7, 3], [d * 11, 8 - i * 1.7, 3]], 'tawny', i % 2 ? 4 : 1, { over: 3 });
  })),
  vesper_shield: shield({ ramp: 'violet', rim: 'gold' }, small(moon, 0.5, 0, 1)),
  stubborn_shield: roundShield({ ramp: 'iron' }, (s) => { // dents, and rivets that held
    around(8, (a) => s.part('steel', METAL).ball(sin(a) * 9.6, cos(a) * 9.6, 5, 1.3));
    for (const [x, y] of [[-5, 4], [5.4, -2], [-2, -7]]) s.stroke([[x - 1.4, y, 6], [x + 1, y + 1, 6]], 'ink', 1, { over: 5, wide: 2 });
  }),
  giants_door: (s) => {
    s.push().rot('y', 0.3);
    s.part('wood').plate([[-9.6, -15], [9.6, -15], [9.6, 15], [-9.6, 15]], { thick: 3 });
    for (const x of [-4.8, 0, 4.8]) s.stroke([[x, -14, 3], [x, 14, 3]], 'wood', 0, { over: 3 });
    for (const y of [9, -9]) s.part('iron', METAL).limb([-10.6, y, 2.4], 1.7, [6, y, 2.4], 1).ball(-10.6, y, 2.4, 2.4);
    s.part('gold', METAL).tube(hoop(2.4, 0.8, { x: 6, z: 4 }), { seg: 6 });
    s.pop();
  },
  furnace_shield: shield({ ramp: 'crimson', rim: 'iron' }, (s) => { // a grate with the fire behind it
    paint(s, 'fire', 3).plate([[-6, -4], [6, -4], [6, 6], [0, 9], [-6, 6]], { thick: 0.6, z: 4.6 });
    paint(s, 'fire', 5).ball(0, -0.6, 6, 3.4, 2.6, 0.6);
    for (const x of [-4.4, 0, 4.4]) s.part('iron', METAL).limb([x, -4.4, 8], 0.8, [x, 7, 8], 0.8);
  }),
  icebound_shield: (s) => {
    s.push().rot('y', 0.25);
    s.part('frost').plate([[-4, 15], [-11, 9], [-12, -2], [-6, -11], [1, -16], [8, -10], [12, 1], [9, 11], [2, 13]], { thick: 2, ridge: 3.4 });
    s.stroke([[-7, 7, 6], [-2, 2, 6], [-4, -5, 6]], 'white', 5, { over: 5 }).stroke([[-2, 2, 6], [5, 5, 6]], 'white', 5, { over: 5 });
    s.pop();
  },
  war_bugle: (s) => {
    s.part('gold', METAL).tube([[-12, 6, 0, 1.6], [-4, 2, 0, 1.9], [4, -1, 0, 2.6], [9, -3, 0, 4.6], [12, -4, 0, 7]], { seg: 14 });
    s.part('crimson').plate([[-5, 0], [3, -3], [2, -13], [-1, -10], [-4, -12]], { thick: 0.8 });
  },
};

const GOODS = {
  herb_poultice: flask({ ramp: 'leaf', big: 0.86 }),
  strong_poultice: flask({ big: 1.05 }),
  field_kit: (s) => {
    s.push().rot('y', 0.3);
    s.part('leather').plate([[-12, -10], [12, -10], [12, 7], [-12, 7]], { thick: 8 });
    s.part('leather', { bias: 0.08 }).plate([[-13, 0], [13, 0], [12, 9], [-12, 9]], { thick: 9, z: 0.6 });
    s.part('white').plate([[-4, -9], [4, -9], [4, -1], [-4, -1]], { thick: 1, z: 5 });
    s.part('leaf').limb([0, -8, 6], 1, [0, -2, 6], 2);
    s.part('gold', METAL).ball(0, 1, 6, 2);
    s.pop();
  },
  phoenix_ash: (s) => {
    s.part('stone').loft([{ y: 2, rx: 11 }, { y: -5, rx: 9 }, { y: -11, rx: 4.6 }, { y: -13, rx: 6 }], { seg: 20 });
    s.part('umber').ball(0, 2, 0, 10, 3, 9);
    put(s, { y: 7.6, z: 12, size: 0.62 }, flame());
  },
  old_diary: book(),
  oat_loaf: (s) => {
    s.push().rot('z', 0.2);
    s.part('tawny').ball(0, -1, 0, 13, 8, 8, 20);
    for (const x of [-7, 0, 7]) s.part('cream', { line: false }).limb([x - 2, 4.4, 5], 1, [x + 2, 0, 8], 1);
    s.pop();
  },
  bull_horn: (s) => {
    s.part('bone').tube([[11, 10, 0, 0.6], [10, 1, 0, 2.6], [4, -7, 0, 4.2], [-5, -7, 0, 5.6], [-12, -1, 0, 7]], { seg: 14 });
    s.part('gold', METAL).tube([[-9, -4, 0, 6.9], [-12, -1, 0, 7.6]], { seg: 14 });
  },
  hare_foot: (s) => {
    s.part('tawny').limb([-3, 9, 0], 4, [0, -4, 0], 5).limb([0, -6, 0], 5, [7, -9, 1], 4);
    s.part('gold', METAL).loft([{ y: 13, x: -3.6, rx: 3 }, { y: 9, x: -3, rx: 4.8 }], { seg: 14 });
  },
  owl_primer: book({ ramp: 'teal' }, (s) => { for (const d of [-1, 1]) s.part('white').ball(d * 2, 0.6, 5.4, 1.7); }),
  silver_comb: (s) => {
    s.push().rot('z', 0.3);
    s.part('silver', METAL).plate([[-12, 2], [12, 2], [10, 9], [0, 11], [-10, 9]], { thick: 2.4, ridge: 0.6 });
    for (let i = 0; i < 9; i++) s.part('silver', METAL).limb([-10.6 + i * 2.65, 2, 0], 0.9, [-10.6 + i * 2.65, -10, 0], 0.5);
    s.pop();
  },
  prayer_ribbon: (s) => {
    s.part('crimson').tube([[-8, 13, 0, 2.6, 0.6], [0, 3, 1, 2.8, 0.6], [6, -4, 0, 2.8, 0.6], [9, -14, 0, 2.6, 0.5]], { seg: 8 }).tube([[8, 13, 1, 2.6, 0.6], [0, 3, 2, 2.8, 0.6], [-6, -4, 1, 2.8, 0.6], [-9, -14, 1, 2.6, 0.5]], { seg: 8 });
    s.part('gold', METAL).ball(0, 3, 3, 3.6);
  },
  crooked_penny: (s) => {
    s.push().rot('y', 0.5).rot('z', 0.3);
    s.part('bronze', METAL).ball(0, 0, 0, 11.4, 10.4, 2.4, 24);
    s.part('ink', { line: false, bias: -0.2 }).ball(2, 1, 2.4, 2.4, 2.4, 1);
    s.stroke([[-7, 5, 4], [-2, 8, 4]], 'light', 5, { over: 4 });
    s.pop();
  },
  drake_stone: (s) => {
    s.part('scarlet', { bias: 0.05 }).loft([{ y: 13, rx: 0.2 }, { y: 6, rx: 9 }, { y: -4, rx: 9.6 }, { y: -13, rx: 0.2 }], { seg: 7, flat: true });
    s.part('ink', HOLE).ball(0, 0, 9, 1.4, 6, 1);
  },
  blood_charter: scroll((s) => s.part('blood').ball(3, -6, 5, 3.6, 3.6, 1.4)),
  paid_in_full: scroll((s) => s.part('jade').limb([-5, -4, 5], 1.5, [-1, -8, 5], 1.5).limb([-1, -8, 5], 1.5, [7, 3, 5], 1.5)),
  hiring_fair: scroll((s) => s.part('iron', METAL).ball(0, 9, 5, 2.2)),
  smudged_map: chart((s) => s.part('umber', { line: false }).ball(4, 2, 6, 5, 4, 0.6)),
  rotten_squash: gourd(),
  glass_squash: gourd({ ramp: 'frost' }),
  worn_card: (s) => {
    s.push().rot('z', 0.2);
    s.part('tawny').plate([[-8, -12], [8, -12], [8, 9], [5, 12], [-8, 12]], { thick: 1 });
    s.part('cobalt').plate([[-6, -10], [6, -10], [6, 10], [-6, 10]], { thick: 1, z: 1 });
    put(s, { z: 4, size: 0.42 }, moon);
    s.pop();
  },
  bridge_whistle: (s) => {
    s.part('bronze', METAL).limb([-3, -3, 0], 6.4, [-3, -3, 1], 6.4).limb([0, 1.4, 0], 3, [12, 1.4, 0], 2.6);
    s.part('ink', HOLE).ball(-1, 2.6, 5, 2, 1.6, 2);
    s.part('crimson').tube([[-8, 1, 0, 0.9], [-12, 8, 0, 0.9], [-5, 13, 0, 0.9]], { seg: 6 });
  },
  rally_drum: (s) => {
    s.push().rot('x', 0.5);
    s.part('crimson').loft([{ y: 6, rx: 11 }, { y: -8, rx: 11 }], { seg: 24 });
    s.part('cream').ball(0, 6, 0, 10.6, 1.4, 10.6, 24);
    for (const y of [6, -8]) s.part('gold', METAL).loft([{ y: y + 1.4, rx: 11.8 }, { y: y - 1.4, rx: 11.8 }], { seg: 24 });
    s.pop();
    s.part('wood').limb([-12, 13, 10], 1, [2, 7, 12], 1).limb([13, 14, 10], 1, [3, 6, 12], 1);
  },
  ferry_token: (s) => {
    s.part('silver', METAL).ball(0, 0, 0, 12, 12, 2.6, 26);
    put(s, { y: -2, z: 4, size: 0.62 }, () => {
      s.part('wood').loft([{ y: 0, rx: 12, rz: 4 }, { y: -6, rx: 7, rz: 3 }], { seg: 18 }).limb([0, 0, 0], 1.2, [0, 14, 0], 1.2);
      s.part('white').fan([[1, 13, 1], [10, 3, 1], [1, 3, 1]]);
    });
  },
  noon_candle: candle({ hue: 'sulphur' }),
  dusk_candle: candle({ hue: 'violet' }),
  hazel_fork: (s) => s.part('wood').limb([0, -14, 0], 2.2, [0, -1, 0], 2.2).limb([0, -1, 0], 2, [-9, 13, 0], 1.3).limb([0, -1, 0], 2, [9, 13, 0], 1.3),
  miners_powder: (s) => {
    s.part('wood').loft([{ y: 9, rx: 7.6 }, { y: 0, rx: 10 }, { y: -12, rx: 7.6 }], { seg: 22 });
    for (const y of [6, -8]) s.part('iron', METAL).loft([{ y: y + 1.2, rx: 9 }, { y: y - 1.2, rx: 9.4 }], { seg: 22 });
    s.part('cream').tube([[0, 9, 0, 0.9], [4, 13, 0, 0.9], [9, 11, 0, 0.8]], { seg: 6 });
    s.part('fire', { glow: 0.95, line: false }).ball(10, 11, 1, 2.6);
  },
  bait_bell: bell(),
  tiger_claw: (s) => {
    s.part('bone').tube([[-9, 10, 0, 5.4], [0, 8, 0, 5], [7, 0, 0, 3.6], [8, -8, 0, 2], [4, -14, 0, 0.3]], { seg: 12 });
    s.part('tawny').limb([-11, 11, 0], 5.4, [-7, 10, 0], 5.6);
    s.stroke([[-9, 15, 6], [-8, 6, 7]], 'ink', 0, { over: 3, wide: 2 });
  },
  peddler_flag: flag({ stripes: ['sulphur', 'coral', 'sulphur', 'coral'] }),
};

/** One for each kind of item. They stand in for an item that has no picture of its own. */
const KINDS = {
  sword: sword({ gem: 'steel' }),
  spear: spear(),
  axe: axe(),
  staff: staff((s) => orb(s, 'cobalt', 0, 12, 0, 4.4)),
  bow: bow({ arrow: false }),
  whip: whip(),
  bag: (s) => {
    s.part('leather').ball(0, -4.6, 0, 11, 9, 7, 18);
    s.part('leather').loft([{ y: 11, rx: 6.4 }, { y: 6, rx: 3 }, { y: 1, rx: 6.4 }], { seg: 14, folds: 6, deep: 0.12 });
    s.part('crimson').tube(hoop(3.6, 1.1, { n: 14, squash: 0.3, y: 6 }).map(([x, y, , w]) => [x, y, 3, w]), { seg: 6 }).limb([2, 5, 4], 1, [6, 0, 5], 0.6);
  },
  necklace: amulet(),
  ring: ring({ gem: 'scarlet' }),
  armour: coat({ ramp: 'steel', metal: true }),
  helmet: helm(),
  glove: glove({ ramp: 'tawny' }),
  shield: shield(),
  consumable: flask({ ramp: 'cobalt' }),
  book: book(),
  scroll: scroll(),
  treasure: (s) => {
    s.push().rot('y', 0.5).rot('x', 0.25);
    s.part('wood').plate([[-12, -11], [12, -11], [12, 1], [-12, 1]], { thick: 14 });
    s.part('wood', { bias: 0.06 }).loft([{ y: 8, rx: 12, rz: 2 }, { y: 6, rx: 12.4, rz: 6 }, { y: 1, rx: 12.6, rz: 8 }], { seg: 24, sq: 6 });
    for (const x of [-7, 7]) s.part('gold', METAL).plate([[x - 1.6, -11], [x + 1.6, -11], [x + 1.6, 1], [x - 1.6, 1]], { thick: 15 });
    s.part('gold', METAL).ball(0, 0, 8, 3);
    s.pop();
  },
};

/** What a blow is made of, and the numbers of a fighter. */
const NUMBERS = {
  physical: (s) => { sword()(s); s.push().rot('y', PI).move(0, 0, 3); sword()(s); s.pop(); },
  fire: flame(),
  ice: crystal,
  lightning: bolt,
  dark: (s) => {
    s.part('shadow').ball(0, 0, 0, 11.4, 11.4, 6, 24);
    s.part('ink', HOLE).ball(1, 0, 5, 7.6, 7.6, 2, 20);
    around(5, (a) => s.part('violet').tube([[sin(a) * 9, cos(a) * 9, 3, 2], [sin(a + 0.5) * 13, cos(a + 0.5) * 13, 3, 1.4], [sin(a + 1) * 14.6, cos(a + 1) * 14.6, 3, 0.2]], { seg: 6 }));
  },
  holy: both(rays('light', 8, 3, 15, 3), (s) => s.part('white', { glow: 0.99, line: false }).ball(0, 0, 3, 3.6)),

  hp: heart(),
  str: (s) => {
    s.part('tan').limb([-9, -9, 0], 5, [6, -9, 0], 5).limb([7, -8, 0], 4.4, [5, 7, 0], 3.6).ball(-1, -4, 1, 6.4, 5);
    s.part('tan').ball(3, 10, 1, 5, 4.6);
    for (let i = 0; i < 3; i++) s.stroke([[1 + i * 2, 13, 6], [i * 2, 9, 6]], 'tan', 1, { over: 4 });
  },
  agi: both(boot(), small(wing(), 0.5, -9, 5, 7)),
  int: (s) => { // a quill in its ink
    s.part('raven').loft([{ y: -4, rx: 4 }, { y: -6, rx: 8 }, { y: -14, rx: 9 }], { seg: 20 });
    s.part('gold', METAL).loft([{ y: -2.4, rx: 4.6 }, { y: -4.6, rx: 4.6 }], { seg: 16 });
    put(s, { x: 3.4, y: 5, z: 4, turn: SLANT * 0.6 }, () => {
      s.part('white', { bias: 0.06 }).plate([[0, 13], [-4, 7], [-3.4, -1], [0, -4]], { thick: 1, ridge: 1 }).plate([[0, 13], [3.4, 6], [3, -1], [0, -4]], { thick: 1, ridge: 1 });
      s.part('cream').limb([0, -4, 1], 0.7, [0, -9, 1], 0.6);
    });
  },
  cha: (s) => {
    around(5, (a) => s.part('coral').ball(sin(a) * 6.4, cos(a) * 6.4 + 2, 0, 5.4, 5.4, 3));
    s.part('gold').ball(0, 2, 3, 3.8);
    s.part('leaf').limb([0, -5, -3], 1.3, [2, -15, -3], 1.1);
  },
  ali: (s) => {
    s.part('gold', METAL).limb([0, -13, 0], 1.6, [0, 11, 0], 1.4).limb([-11, 9, 0], 1.2, [11, 9, 0], 1.2).limb([-5, -13, 0], 1.6, [5, -13, 0], 1.6);
    for (const [d, load] of [[-1, 'white'], [1, 'shadow']]) {
      s.part('gold', METAL).loft([{ y: -1, x: d * 10, rx: 5.4 }, { y: -4.6, x: d * 10, rx: 1 }], { seg: 14 });
      s.part(load).ball(d * 10, 0.6, 0, 3.6);
      for (const e of [-4, 4]) s.stroke([[d * 10, 9, 2], [d * 10 + e, 0, 2]], 'gold', 4, { over: 1 });
    }
  },
  luk: (s) => {
    for (let i = 0; i < 4; i++) put(s, { turn: (i * PI) / 2 + PI / 4 }, () => s.part('leaf').ball(-2.6, 7, 0, 4, 4.4, 2.4).ball(2.6, 7, 0, 4, 4.4, 2.4));
    s.part('forest').limb([0, 0, -2], 1.2, [5, -14, -2], 1);
  },
};

/** What befalls a fighter, what he can do, and whom to strike. */
const FIGHTING = {
  sleep: (s) => { zed(s, -6, -5, 1.6); zed(s, 9, 8, 1.05); },
  stun: (s) => around(5, (a) => put(s, { x: sin(a) * 9.4, y: cos(a) * 9.4, size: 0.46 }, () => { rays('sulphur', 5, 3, 13, 5)(s); s.part('light').ball(0, 0, 1, 6); })),
  charm: both(heart({ ramp: 'coral' }), (s) => dart(s, { z: 9, turn: SLANT * 1.3, size: 1.06, shaft: 'gold', head: 'gold', vane: 'white' })),
  petrify: (s) => {
    s.part('stone').loft([{ y: 12, rx: 6 }, { y: 5, rx: 7.4 }, { y: 0, rx: 5 }, { y: -4, rx: 11 }, { y: -13, rx: 12 }], { seg: 9, flat: true });
    s.stroke([[-3, 12, 9], [0, 5, 9], [-2, 0, 9], [2, -8, 13]], 'ink', 0, { over: 5 });
  },
  kissed: both(heart({ ramp: 'crimson' }), (s) => { for (const d of [-1, 1]) s.part('white').loft([{ y: 2, x: d * 3.6, z: 7, rx: 1.6 }, { y: -5, x: d * 3.6, z: 7, rx: 0.1 }], { seg: 6 }); }),
  guard: shield({ rim: 'gold' }, (s) => s.part('gold', METAL).plate([[-2, 10], [2, 10], [2, 3], [8, 3], [8, -1], [2, -1], [2, -10], [-2, -10], [-2, -1], [-8, -1], [-8, 3], [-2, 3]], { thick: 1, z: 4 })),
  dead: (s) => { // a stone with a mound before it
    s.part('stone').plate([[-8, -12], [8, -12], [8, 6], [6, 11], [0, 14], [-6, 11], [-8, 6]], { thick: 5 });
    s.stroke([[0, 9, 4], [0, -2, 4]], 'ink', 0, { over: 4, wide: 2 }).stroke([[-4, 5, 4], [4, 5, 4]], 'ink', 0, { over: 4, wide: 2 });
    s.part('leaf').ball(0, -13, 5, 13, 4, 4, 18);
  },
  skull,

  melee: (s) => { // a mailed fist
    s.part('iron', METAL).loft([{ y: -5, rx: 6, rz: 5 }, { y: -15, rx: 8.6, rz: 6 }], { seg: 18 });
    s.part('steel', METAL).ball(0, 1.6, 0, 9.4, 7.6, 6, 18);
    for (let i = 0; i < 4; i++) s.part('steel', METAL).limb([-7 + i * 4.5, 8, 3], 2.7, [-6.6 + i * 4.3, 2, 6], 2.6);
    s.part('steel', METAL).limb([8, -2, 5], 2.8, [0, -3.4, 8], 2.4);
  },
  ranged: (s) => dart(s, { size: 1.3 }),
  magic: (s) => {
    put(s, { x: -3, y: -3, turn: SLANT }, () => { s.part('umber').limb([0, -14, 0], 1.7, [0, 7, 0], 1.3); s.part('gold', METAL).ball(0, 8, 0, 2.2); });
    put(s, { x: 6, y: 6, z: 4, size: 0.62 }, star({ ramp: 'storm', bias: 0.1 }));
    for (const [x, y] of [[-6, 9], [10, -6]]) put(s, { x, y, size: 0.24 }, star({ ramp: 'light', bias: 0.2 }));
  },
  heal: (s) => s.part('jade').plate([[-4, 12], [4, 12], [4, 4], [12, 4], [12, -4], [4, -4], [4, -12], [-4, -12], [-4, -4], [-12, -4], [-12, 4], [-4, 4]], { thick: 4 }),

  best: both(rays('gold', 5, 3, 15, 5), (s) => s.part('gold').ball(0, 0, 1, 5)),
  strong: (s) => NUMBERS.str(s),
  weak: (s) => { heart()(s); s.stroke([[1, 9, 8], [-3, 4, 8], [3, 0, 8], [-1, -8, 8]], 'ink', 0, { over: 5, wide: 3 }); },
  leader: (s) => { // head and shoulders under a crown
    s.part('team').loft([{ y: -4, rx: 4, rz: 4 }, { y: -7, rx: 11, rz: 6 }, { y: -15, rx: 12, rz: 6 }], { seg: 22 });
    s.part('fair').ball(0, 0.6, 1, 5.8, 6.4, 5.4, 18);
    s.part('gold', METAL).plate([[-7.4, 4], [-9, 14], [-4, 9], [0, 15.6], [4, 9], [9, 14], [7.4, 4]], { thick: 3, z: 5 });
    orb(s, 'scarlet', 0, 6.4, 7, 1.7);
  },
  crown: crown(),
  boss: both(crown({ ramp: 'iron', points: 5, high: 11 }), small((s) => skull(s), 0.44, 0, -4, 12)),
};

/** A pointer up or down that lies over a book: into it, or out of it. */
const pointer = (ramp, turn, y) => (s) => put(s, { y, z: 12, size: 0.74 }, arrow({ ramp, turn }));

/** Orders, windows and the speed of the clock. */
const INTERFACE = {
  move: boot(),
  march: (s) => { // the prints of two boots
    for (const [x, y] of [[-6, -3], [6, 4]]) put(s, { x, y, turn: -0.3 }, () => s.part('umber', { bias: 0.1 }).ball(0, 4.6, 0, 3.8, 5.4, 2).ball(-0.4, 0, 0, 2.7, 4, 2).ball(0, -7, 0, 3, 2.8, 2));
  },
  stop: (s) => {
    s.part('scarlet').plate(Array.from({ length: 8 }, (_, i) => [sin((i / 8) * TAU + PI / 8) * 13, cos((i / 8) * TAU + PI / 8) * 13]), { thick: 3 });
    s.part('cream').limb([-6, 0, 4], 2.2, [6, 0, 4], 2.2);
  },
  attack: sword({ blade: 'broad', gem: 'scarlet' }),
  retreat: both(flag({ ramp: 'white' }), (s) => put(s, { x: 3, y: -9, z: 6, size: 0.6 }, arrow({ ramp: 'coral', turn: PI / 2 }))),
  deploy: both(flag(), (s) => put(s, { x: 6, y: -8, z: 6, size: 0.6 }, arrow({ ramp: 'leaf' }))),
  recall: both(tent(), (s) => put(s, { x: 0, y: -3, z: 16, size: 0.72 }, arrow({ ramp: 'coral', turn: PI }))),
  flag: flag(),
  shop: (s) => {
    s.part('leather').ball(0, -4, 0, 10, 9, 8, 18);
    s.part('leather').loft([{ y: 11, rx: 6 }, { y: 6, rx: 3 }, { y: 2, rx: 6 }], { seg: 14, folds: 6, deep: 0.1 });
    s.part('gold', METAL).loft([{ y: 7, rx: 3.8 }, { y: 4.6, rx: 3.8 }], { seg: 14 }).ball(0, -4, 8, 4, 4, 1.4);
  },
  gold: (s) => { for (const [x, y] of [[-4, -8], [5, -7], [-3, -2], [5, -1], [0, 5]]) s.part('gold', METAL).ball(x, y, y * 0.3 + 4, 7.4, 3.4, 5); },
  save: both(book({ ramp: 'azure' }), pointer('jade', PI, 3)),
  load: both(openBook(), pointer('sulphur', 0, 4)),
  options: (s) => { // a cog
    around(8, (a) => put(s, { turn: a }, () => s.part('steel', { ...METAL, line: false }).plate([[-3, 8], [-2.4, 14.4], [2.4, 14.4], [3, 8]], { thick: 3 })));
    s.part('steel', METAL).tube(hoop(7.4, 3.6), { seg: 8 });
  },
  delete: cross(),
  close: (s) => { // a pane with a pale cross
    s.part('slate').plate([[-13, -13], [13, -13], [13, 13], [-13, 13]], { thick: 2 });
    put(s, { z: 4 }, cross({ ramp: 'cream', long: 8, thick: 2 }));
  },
  ok: tick(),
  pause: (s) => { for (const x of [-6, 6]) s.part('cream').limb([x, -9, 0], 3, [x, 9, 0], 3); },
  play: (s) => triangle(s, 0, 1.2),
  fast: (s) => { triangle(s, -6); triangle(s, 6); },
  faster: (s) => { for (const x of [-9, 0, 9]) triangle(s, x, 0.8); },
  up: arrow(),
  down: arrow({ turn: PI }),
  left: arrow({ turn: PI / 2 }),
  right: arrow({ turn: -PI / 2 }),
  army: helm({ crest: 'crimson' }),
  cards: (s) => {
    for (const [turn, ramp, z] of [[0.3, 'wine', 0], [0, 'cobalt', 2], [-0.3, 'forest', 4]]) put(s, { turn, z }, () => {
      s.part('gold').plate([[-6.6, -11], [6.6, -11], [6.6, 11], [-6.6, 11]], { thick: 0.6 });
      s.part(ramp).plate([[-5, -9.4], [5, -9.4], [5, 9.4], [-5, 9.4]], { thick: 0.6, z: 0.6 });
    });
  },
  map: chart(),
  reputation: (s) => {
    s.part('gold', METAL).ball(0, 3, 0, 9, 9, 3, 22);
    s.part('azure').limb([-3, -4, -3], 2.6, [-6, -15, -3], 2.4).limb([3, -4, -3], 2.6, [6, -15, -3], 2.4);
    put(s, { y: 3, z: 4, size: 0.44 }, rays('light', 5, 3, 15, 5));
  },
  time: (s) => {
    s.part('wood').limb([-9, 13, 0], 1.8, [9, 13, 0], 1.8).limb([-9, -13, 0], 1.8, [9, -13, 0], 1.8);
    s.part('spirit').loft([{ y: 11, rx: 7.6 }, { y: 5, rx: 6 }, { y: 0, rx: 1.4 }, { y: -5, rx: 6 }, { y: -11, rx: 7.6 }], { seg: 18 });
    s.part('sand').loft([{ y: -5, z: 2, rx: 0.4 }, { y: -10.6, z: 2, rx: 6.8 }], { seg: 14 });
  },
  sun,
  moon,
};

/** Kinds of ground, how they are crossed, and places. */
const GROUNDS = {
  high_sky: wing(),
  low_sky: wing({ ramp: 'raven' }),
  plains: grass,
  forest: tree(),
  mountain: peak(),
  snow: peak({ cap: true }),
  swamp: (s) => {
    waves({ rows: 1, ramp: 'olive' })(s);
    put(s, { y: -2, z: -2 }, () => {
      s.part('leaf').limb([-4, -8, 0], 1, [-5, 8, 0], 1).limb([4, -8, 0], 1, [5, 5, 0], 1);
      s.part('umber').limb([-5, 7, 0], 2.3, [-5.4, 13, 0], 2).limb([5, 4, 0], 2.3, [5.4, 10, 0], 2);
    });
  },
  shallows: waves({ ramp: 'teal' }),
  deep_sea: waves({ rows: 3 }),
  slow: (s) => {
    s.part('umber').ball(2, 0, 0, 9.6, 9.6, 6, 20);
    s.part('cream', { line: false }).tube(Array.from({ length: 16 }, (_, i) => { const a = i * 0.7; return [2 + sin(a) * (8 - i * 0.48), cos(a) * (8 - i * 0.48), 6, 0.8]; }), { seg: 5 });
    s.part('tawny').limb([-11, -9, 0], 3, [12, -10, 0], 2.4).limb([-11, -9, 0], 3, [-12, 1, 0], 2.2);
  },
  town: house(),
  temple: (s) => {
    s.part('marble').plate([[-13, 4], [13, 4], [0, 13]], { thick: 6 });
    for (const x of [-10, -3.4, 3.4, 10]) s.part('marble').limb([x, 3, 0], 1.7, [x, -10, 0], 1.7);
    s.part('marble').plate([[-13, -14], [13, -14], [13, -10], [-13, -10]], { thick: 8 });
  },
  base: (s) => {
    s.part('stone').loft([{ y: 6, rx: 8 }, { y: -13, rx: 10 }], { seg: 12, flat: true });
    for (let i = 0; i < 5; i++) s.part('stone').limb([-8 + i * 4, 6, 4], 1.6, [-8 + i * 4, 10, 4], 1.6);
    s.part('ink', HOLE).ball(0, -8, 9, 3, 6, 2);
    put(s, { x: 4, y: 14, size: 0.5 }, flag());
  },
  camp: tent(),
};

export const ICONS = { ...WEAPONS, ...ORNAMENTS, ...CLOTHES, ...SHIELDS, ...GOODS, ...KINDS, ...NUMBERS, ...FIGHTING, ...INTERFACE, ...GROUNDS };
export const ICON_IDS = Object.keys(ICONS);

/** Other names for the same drawing. */
const ALIAS = {
  armor: 'armour', accessory: 'ring', equipment: 'sword', frost: 'ice', storm: 'lightning', light: 'holy', health: 'hp', luck: 'luk', potion: 'consumable',
  money: 'gold', goth: 'gold', war: 'army', tarot: 'cards', site_town: 'town', settings: 'options', castle: 'base', village: 'town', poison: 'dead', bat: 'low_sky',
  clock: 'time', status: 'stun', fight: 'attack',
};
/** Words inside an unknown id that tell what it is. */
const WORDS = [
  ['blade|sword|sabre|knife|dagger', 'sword'],
  ['spear|lance|pike|halberd', 'spear'],
  ['axe|hammer|mace|maul', 'axe'],
  ['staff|rod|wand', 'staff'],
  ['bow', 'bow'],
  ['whip|lash', 'whip'],
  ['bead|chain|necklace|amulet|pendant|charm', 'necklace'],
  ['ring|band', 'ring'],
  ['mail|plate|coat|cloak|robe|leather|armou?r|vest', 'armour'],
  ['helm|cap|hat|hood|crown|circlet', 'helmet'],
  ['glove|grip|gauntlet', 'glove'],
  ['shield|buckler', 'shield'],
  ['potion|poultice|herb|salve|kit|ash|elixir', 'consumable'],
  ['book|diary|primer|tome|scroll', 'book'],
  ['stone|gem|egg|orb', 'drake_stone'],
];
/** A cursor's hotspot is the top left of its icon; the target's is the middle. */
const CURSORS = {
  cursor: (s) => s.part('cream').plate([[-15, 15], [-13, -8], [-7.4, -3.4], [-3, -13], [1.6, -11], [-2.6, -1.4], [4.6, -1]], { thick: 2 }),
  cursor_target: (s) => { for (let i = 0; i < 4; i++) put(s, { turn: (i * PI) / 2 }, () => s.part('gold').plate([[-4, 15], [4, 15], [0, 5]], { thick: 2 })); },
};

/** The drawing that shows an id: its own, or the nearest thing. Null when nothing fits. */
export function iconFor(id, kind) {
  if (typeof id !== 'string') return null;
  if (ICONS[id] || CURSORS[id]) return id;
  if (ALIAS[id]) return ALIAS[id];
  if (ICONS[kind]) return kind;
  const site = id.match(/^site_([a-z]+)/)?.[1];
  if (site) return ICONS[site] ? site : ALIAS[site] || 'town';
  const word = WORDS.find(([words]) => new RegExp(`(^|_)(${words})(_|$)`).test(id))?.[1];
  return word || (kind === 'consumable' ? 'consumable' : null);
}
/** `kind` is an item's kind: an item without a picture of its own shows that, with a warning. Null when nothing fits. */
export function renderIcon(id, { side = 'player', kind } = {}) {
  const name = iconFor(id, kind);
  if (!name) return null;
  if (name !== id && !ALIAS[id] && !id.startsWith('site_')) warnOnce('icon', id, `"${name}"`);
  const s = new Solid(16, 16, { ox: 8, oy: 8, yaw: 0, pitch: 0, scale: 0.46, swap: SWAP[side] || SWAP.player, ambient: 0.24 });
  (ICONS[name] || CURSORS[name])(s);
  return { bmp: s.resolve(), ax: 0, ay: 0 };
}
