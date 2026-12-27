// The shapes that icons are made of. Each one takes its colours and variants as options and returns a function that models
// it on a Solid. Units: 32 across, the middle at 0, y up. Weapons are modelled upright and turned to lie along the diagonal.
import { hash2 } from './raster.js';

const { sin, cos, abs, PI } = Math;
export const TAU = PI * 2, SLANT = -PI / 4;
export const METAL = { metal: true };
const DARK = { line: false, bias: -0.3 };

// ---- Small helpers
/** Draws `fn` moved, turned and sized. */
export function put(s, { x = 0, y = 0, z = 0, turn = 0, size = 1 }, fn) {
  s.push().move(x, y, z).rot('z', turn).size(size);
  fn(s);
  s.pop();
}
/** Calls `fn` with n angles around the circle. */
export const around = (n, fn) => { for (let i = 0; i < n; i++) fn((i / n) * TAU, i); };
/** Several drawings on top of each other. */
export const both = (...drawings) => (s) => drawings.forEach((draw) => draw(s));
/** A part in one single step of its ramp: a flat layer of paint, without inner lines. */
export const paint = (s, ramp, step) => s.part(ramp, { line: false, min: step, max: step });
export const orb = (s, ramp, x, y, z, r) => s.part(ramp, { bias: 0.08 }).ball(x, y, z, r);
/** Points of a ring for `tube`: radius, thickness, `squash` up and down. */
export const hoop = (r, w, { n = 28, squash = 1, x = 0, y = 0, z = 0 } = {}) => Array.from({ length: n + 1 }, (_, i) => [x + sin((i / n) * TAU) * r, y + cos((i / n) * TAU) * r * squash, z, w]);
/** A flat band along a path of [x, y, half width]: blades, ribbons, tassels. */
export const ribbon = (s, ramp, path, opts = METAL, thick = 0.7) => s.part(ramp, opts).tube(path.map(([x, y, w]) => [x, y, 0, w, thick]), { seg: 8 });

// ---- Swords
const mirrored = (...right) => [...right.map(([x, y]) => [-x, y]), ...right.filter(([x]) => x).reverse()];
const blade = (...right) => (s, metal) => s.part(metal, METAL).plate(mirrored(...right), { thick: 0.6, ridge: 1.6 });
const swept = (...path) => (s, metal) => ribbon(s, metal, path);
/** Every blade starts at the guard, y -5, and ends near 18. */
export const BLADES = {
  straight: blade([2.6, -5], [2.4, 13], [0, 18]),
  short: blade([4, -5], [3, 1], [4.4, 8], [0, 15]),
  broad: blade([4.4, -5], [4.6, 11], [0, 18]),
  leaf: blade([1.8, -5], [2, -1], [4.4, 8], [0, 18]),
  great: blade([5.4, -5], [6.2, 11], [0, 20]),
  wedge: blade([2.4, -5], [8, 13], [5, 18], [0, 19.6]),
  slab: (s, metal) => s.part(metal, METAL).plate([[-5, -6], [-5.8, 21], [5.8, 14], [5, -6]], { thick: 1.4, ridge: 1 }),
  needle: (s, metal) => s.part(metal, METAL).limb([0, -5, 0], 1.5, [0, 20, 0], 0.4),
  slim: swept([0, -6, 1.7], [0.5, 2, 1.8], [0, 10, 1.7], [-1.6, 16, 1.4], [-3.6, 20, 0.2]),
  sabre: swept([-0.6, -6, 1.8], [1.8, 1, 2.3], [2, 8, 2.8], [-0.4, 14, 2.6], [-5.6, 19, 0.2]),
  falchion: swept([-0.4, -6, 2], [0.8, 1, 2.6], [1.6, 8, 4], [0.4, 13.4, 4.6], [-5.4, 18, 0.3]),
  wavy: (s, metal) => ribbon(s, metal, Array.from({ length: 13 }, (_, i) => [sin(i * 1.25) * 1.9, -6 + i * 2.1, i === 12 ? 0.2 : 2.7 - i * 0.08])),
  zigzag: (s, metal) => s.part(metal, METAL).plate([[-2.4, -5], [-4.4, 4], [-0.8, 3.4], [-3, 12], [0, 11.4], [0.6, 21], [4.4, 7.4], [1.4, 8], [4, -1], [1.4, 0], [2.4, -5]], { thick: 0.8, ridge: 1 }),
  saw: (s, metal) => s.part(metal, METAL).plate([[-3, -5], [-3, 12], [2, 19], [2.4, 14], [5.4, 13.6], [2.8, 10], [5.8, 9], [3, 5.6], [6, 4.4], [3, 1], [5.6, -0.4], [3, -5]], { thick: 0.8, ridge: 1.4 }),
  notched: (s, metal) => {
    s.part(metal, METAL).plate([[-3.2, -5], [-3, 13], [0, 18], [3, 13], [3.2, -5]], { thick: 0.6, ridge: 1.6 });
    for (const y of [10.5, 6.5, 2.5, -1.5]) s.stroke([[2.6, y, 1.6], [0.8, y, 1.6]], 'ink', 0, { over: 3 });
  },
  snapped: (s, metal) => {
    s.part(metal, METAL).plate([[-3.6, -5], [-3.8, 5.4], [-1.6, 2.4], [0.4, 7.4], [1.6, 3.2], [3.8, 5.4], [3.6, -5]], { thick: 0.8, ridge: 1.4 });
    put(s, { x: 1, y: 14, turn: 0.5 }, () => s.part(metal, METAL).plate([[-2.6, -3], [0, -1.4], [2.6, -3.6], [2, 2], [0, 5], [-2, 2]], { thick: 0.6, ridge: 1 }));
  },
  icy: (s, metal) => {
    for (const [x, y, r, h, lean] of [[2.8, -3, 2.6, 11, 3], [-2.8, -3, 2.8, 14, -2.4], [0, -4, 4, 24, 0.6]]) s.part(metal, { bias: 0.06 }).loft([{ y: y + h, x: x + lean, rx: 0.2 }, { y: y + h * 0.66, x: x + lean * 0.6, rx: r }, { y, x, rx: r * 0.7 }], { seg: 6, flat: true });
  },
  key: (s, metal) => {
    s.part(metal, METAL).limb([0, -5, 0], 1.7, [0, 17, 0], 1.7);
    s.part(metal, METAL).plate([[1, 17], [8, 17], [8, 13.6], [5.4, 13.6], [5.4, 11.6], [8, 11.6], [8, 8], [1, 8]], { thick: 1.6 });
  },
  claws: (s, metal) => { for (const [d, k] of [[-1, 0.86], [1, 0.86], [0, 1]]) s.part(metal, { bias: 0.04 }).tube([[d * 3.6, -5, 0, 2.2], [d * 5.4, 3 * k, 0, 2.1], [d * 5 - 0.6, 11 * k, 0, 1.6], [d * 2.4 - 3, 18 * k, 0, 0.2]], { seg: 9 }); },
};
/** What parts blade from grip, around y -5.6. */
const GUARDS = {
  cross: (s, hilt) => s.part(hilt, METAL).limb([-6.6, -5.6, 0], 1.5, [6.6, -5.6, 0], 1.5),
  wide: (s, hilt) => s.part(hilt, METAL).limb([-9, -4, 0], 1.6, [0, -6, 0], 2.2).limb([0, -6, 0], 2.2, [9, -4, 0], 1.6),
  disc: (s, hilt) => s.part(hilt, METAL).ball(0, -5.6, 0, 5, 1.8, 3),
  cup: (s, hilt) => { s.part(hilt, METAL).loft([{ y: -4, rx: 5.4 }, { y: -7, rx: 4.4 }, { y: -9, rx: 1.4 }], { seg: 16 }); s.part(hilt, METAL).limb([-6, -4, 0], 1, [6, -4, 0], 1); },
  wings: (s, hilt) => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) s.part(hilt, METAL).limb([d * 1.4, -5.4 - i * 0.6, i], 1.5, [d * (10 - i * 2.6), -1.4 - i * 2.6, i], 0.8); },
  crown: (s, hilt) => { s.part(hilt, METAL).limb([-6, -6, 0], 1.7, [6, -6, 0], 1.7); for (const x of [-6, 0, 6]) s.part(hilt, METAL).limb([x, -5, 1], 1.7, [x * 1.1, 0, 1], 0.4); },
  bone: (s, hilt) => { s.part(hilt).limb([-6, -5.6, 0], 1.5, [6, -5.6, 0], 1.5); for (const d of [-1, 1]) s.ball(d * 7, -4.4, 0, 1.9).ball(d * 7, -7, 0, 1.9); },
  thorns: (s, hilt) => { for (const d of [-1, 1]) s.part(hilt, METAL).tube([[0, -5.6, 0, 1.8], [d * 5, -5, 0, 1.5], [d * 8.4, -0.6, 0, 0.2]], { seg: 7 }).tube([[d * 2, -6, 0, 1.4], [d * 5.6, -8, 0, 1], [d * 6.6, -11, 0, 0.2]], { seg: 7 }); },
  halo: (s, hilt) => s.part(hilt, METAL).tube(hoop(5.4, 1.2, { y: -4 }), { seg: 7 }),
  none: () => {},
};
/**
 * A sword: `blade` and `guard` name the shapes above, `metal` and `hilt` their ramps; `gem` colours the pommel. `extra` adds
 * what only this sword has.
 */
export const sword = ({ blade: form = 'straight', metal = 'steel', guard = 'cross', hilt = 'gold', gem = null, grip = 'leather', extra } = {}) => (s) => put(s, { turn: SLANT }, () => {
  BLADES[form](s, metal);
  GUARDS[guard](s, hilt);
  s.part(grip).limb([0, -7, 0], 1.4, [0, -13, 0], 1.4);
  s.part(gem || hilt, gem ? {} : METAL).ball(0, -15, 0, 2.4);
  extra?.(s);
});
/** Marks cut into a blade: short strokes across it between two heights. */
export const engraved = (ramp, step, { from = -2, to = 12, gap = 3.4, wide = 1.2 } = {}) => (s) => { for (let y = from, i = 0; y <= to; y += gap, i++) s.stroke([[-wide, y, 1.6], [wide, y + (i % 2 ? 1.6 : -0.4), 1.6]], ramp, step, { over: 2 }); };
export const sickle = ({ metal = 'steel', grip = 'wood' } = {}) => (s) => {
  ribbon(s, metal, [[-3, -3, 1.6], [-8, 4, 2.6], [-6.6, 11, 3.2], [0, 14.6, 3], [7, 12.4, 2.2], [12, 6, 0.2]], METAL, 1);
  s.part(grip).limb([-2.6, -4, 0], 1.7, [4, -14, 0], 1.9);
  s.part('silver', METAL).ball(-2.6, -4, 0, 2.6);
};

// ---- Other weapons
const HEADS = {
  leaf: (s, metal) => s.part(metal, METAL).plate([[-1.4, 6], [-4, 9.4], [0, 19], [4, 9.4], [1.4, 6]], { ridge: 1.8 }),
  glaive: (s, metal) => s.part(metal, METAL).tube([[0, 4, 0, 2, 0.8], [1.4, 9, 0, 3.2, 0.8], [1, 14, 0, 3, 0.8], [-3.6, 20, 0, 0.2, 0.2]], { seg: 8 }).plate([[1, 6], [6, 7.4], [2.6, 9.4]], { thick: 0.8 }),
  lance: (s, metal) => { s.part(metal, METAL).loft([{ y: 20, rx: 0.2 }, { y: -4, rx: 3.6 }], { seg: 12 }); for (const y of [-1, 4, 9]) s.stroke([[-3, y, 3], [3, y + 2.6, 3]], 'azure', 1, { over: 3 }); },
};
export const spear = ({ metal = 'steel', head = 'leaf', extra } = {}) => (s) => put(s, { turn: SLANT }, () => {
  s.part('wood').limb([0, -18, 0], 1.3, [0, 9, 0], 1.3);
  HEADS[head](s, metal);
  if (head === 'lance') s.part('silver', METAL).loft([{ y: -3, rx: 5.6 }, { y: -6, rx: 2 }], { seg: 14 });
  else s.part('gold', METAL).ball(0, 6, 0, 2.2, 1.6);
  extra?.(s);
});
/** One curved cutting edge; `d` is the side it is on, `beard` drops its lower corner. */
const axeHead = (s, metal, d, { beard = 0, reach = 11 } = {}) => {
  const edge = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [d * (reach + 1 - u * u * 3.4), 8 - u * 8 - (u > 0 ? beard * u : 0)]; });
  s.part(metal, METAL).plate([[d * 0.6, 10.6], [d * 4, 11.4], ...edge, [d * 4, 4.6], [d * 0.6, 5.4]], { thick: 1, ridge: 1.2 });
  s.stroke(edge.map(([x, y]) => [x - d * 0.9, 8 + (y - 8) * 0.86, 2]), metal, 5, { over: 3 });
};
export const axe = ({ metal = 'steel', double = false, beard = 0, extra } = {}) => (s) => put(s, { turn: SLANT * 0.8 }, () => {
  s.part('wood').limb([0, -16, 0], 1.5, [0, 14, 0], 1.5);
  for (const d of double ? [-1, 1] : [1]) axeHead(s, metal, d, { beard, reach: double ? 9 : 11 });
  extra?.(s);
});
export const staff = (head, { wood = 'wood' } = {}) => (s) => put(s, { turn: SLANT * 0.8 }, () => {
  s.part(wood).limb([0, -17, 0], 1.6, [0, 9, 0], 1.5);
  head(s);
});
export const maul = ({ ramp = 'violet', band = 'iron' } = {}) => (s) => put(s, { turn: SLANT * 0.8 }, () => {
  s.part('wood').limb([0, -17, 0], 1.6, [0, 6, 0], 1.5);
  put(s, { y: 9 }, () => {
    s.push().rot('z', PI / 2).rot('y', 0.5);
    s.part(ramp, METAL).loft([{ y: 9, rx: 6 }, { y: -9, rx: 6 }], { seg: 8, flat: true });
    for (const y of [8.6, -6.4]) s.part(band, METAL).loft([{ y, rx: 6.8 }, { y: y - 2.4, rx: 6.8 }], { seg: 8, flat: true });
    s.pop();
    s.part('ink', DARK).ball(0, 0, 7, 3, 3, 1);
  });
});
/** Three chains from one handle; `end` draws what hangs on each. */
export const flail = (end) => (s) => {
  s.part('wood').limb([-12, -13, 0], 1.8, [-2, 6, 0], 1.6);
  s.part('gold', METAL).ball(-2, 7, 0, 2.6);
  for (const [x, y] of [[2, -9], [8, -3], [12, 5]]) {
    for (let i = 1; i < 5; i++) s.part('iron', METAL).ball(-2 + ((x + 2) * i) / 5, 7 + ((y - 7) * i) / 5 + sin((i / 5) * PI) * 2, 0, 1.1);
    put(s, { x, y, z: 3 }, end);
  }
};
export const whip = ({ ramp = 'leather', grip = 'leather' } = {}) => (s) => {
  const path = Array.from({ length: 34 }, (_, i) => { const t = i / 33, a = 2.6 - t * 9.4, r = 11.6 - t * 7.4; return [sin(a) * r + 1, cos(a) * r + 2, t * 4, 1.8 - t * 1.4]; });
  s.part(ramp).tube(path, { seg: 7 });
  s.part(grip).limb([path[0][0], path[0][1], 0], 2.1, [-3, -15, 0], 2.3);
  s.part('gold', METAL).ball(-3, -15, 1, 2.6);
};
export const bow = ({ ramp = 'wood', arrow: nocked = true } = {}) => (s) => put(s, { turn: SLANT }, () => {
  const p = Array.from({ length: 11 }, (_, i) => { const a = -1.25 + i * 0.25; return [cos(a) * 11 - 7, sin(a) * 15, 0, 1.9 - abs(i - 5) * 0.2]; });
  s.part(ramp).tube(p, { seg: 8 });
  s.stroke([p[0].slice(0, 3), p[10].slice(0, 3)], 'white', 5, { over: 2 });
  if (!nocked) return;
  s.part('wood').limb([-12, 0, 2], 0.7, [8, 0, 2], 0.7);
  s.part('steel', METAL).limb([8, 0, 2], 1.8, [12, 0, 2], 0.2);
});
/** An arrow or a dart, pointing up and to the right. */
export const dart = (s, { x = 0, y = 0, z = 0, turn = SLANT, size = 1, shaft = 'wood', head = 'steel', vane = 'crimson', long = 14 }) => put(s, { x, y, z, turn, size }, () => {
  s.part(shaft).limb([0, -long, 0], 0.9, [0, long * 0.6, 0], 0.9);
  s.part(head, METAL).plate([[-3, long * 0.5], [0, long], [3, long * 0.5], [0, long * 0.62]], { ridge: 1 });
  for (const d of [-1, 1]) s.part(vane).plate([[0, -long + 6], [d * 3.6, -long + 3], [d * 3.6, -long - 2], [0, -long + 1]], { thick: 0.6, z: 0.6 });
});
export const fan = ({ ramp = 'crimson', rib = 'gold' } = {}) => (s) => {
  const at = (i, r) => { const a = -1.25 + (i / 8) * 2.5; return [sin(a) * r * 0.64, -11 + cos(a) * r, (i % 2) * 1.2]; };
  s.part(ramp).mesh([25, 9].map((r) => Array.from({ length: 9 }, (_, i) => at(i, r))), { open: true, flat: true });
  for (let i = 0; i < 9; i += 2) s.part(rib, METAL).limb([0, -11, 2], 0.8, [at(i, 25)[0], at(i, 25)[1], 2], 0.7);
  s.part(rib, METAL).ball(0, -11.6, 3, 2.4);
};

// ---- Worn on the neck and the fingers
export const amulet = ({ gem = 'scarlet', metal = 'gold' } = {}) => (s) => {
  s.part(metal, METAL);
  for (let i = 0; i < 13; i++) { const a = (i / 12) * PI; s.ball(cos(a) * 9, 13 - sin(a) * 15, 0, 1.4); }
  s.part(metal, METAL).ball(0, -5.6, 0, 6, 6.6, 2);
  if (gem) orb(s, gem, 0, -5.6, 2, 4);
};
/** Anything hung on a cord; `thing` is modelled around its own middle, about 16 high. */
export const pendant = (thing, { cord = 'leather' } = {}) => (s) => {
  s.part(cord).tube(Array.from({ length: 11 }, (_, i) => { const a = -1 + (i / 10) * 2; return [a * 8, 4 + abs(a) ** 1.4 * 11, -2, 0.9]; }), { seg: 6 });
  put(s, { y: -4 }, thing);
};
export const bell = ({ ramp = 'gold', clapper = 'iron' } = {}) => (s) => {
  s.part(ramp, METAL).ball(0, 12, 0, 2.6).loft([{ y: 11, rx: 3 }, { y: 5, rx: 6.6 }, { y: -5, rx: 8 }, { y: -9, rx: 12 }], { seg: 24 });
  s.part(clapper, METAL).ball(0, -11, 0, 3);
};
export const fang = ({ ramp = 'bone', x = 0, long = 20, wide = 4.6, bend = 7 } = {}) => (s) => s.part(ramp, { bias: 0.04 }).tube([[x, long / 2, 0, wide], [x + bend * 0.1, long * 0.2, 0, wide * 0.9], [x - bend * 0.1, -long * 0.2, 0, wide * 0.6], [x - bend, -long / 2, 0, 0.2]], { seg: 10 });
/** A glass ball on a foot; `inside` is drawn in front of the glass. */
export const globe = ({ glass = 'frost', foot = 'wood' } = {}, inside) => (s) => {
  s.part(glass).ball(0, 2, 0, 12, 12, 3, 28);
  inside(s);
  s.part(foot).loft([{ y: -8, rx: 8 }, { y: -10, rx: 10 }, { y: -14, rx: 11 }], { seg: 20 });
  s.stroke([[-8, 7, 6], [-6, 10, 6], [-3, 11.6, 6]], 'white', 5, { over: 9 });
};
export const ring = ({ metal = 'gold', gem = null, wide = 2.4 } = {}, top) => (s) => {
  s.push().move(0, -4, 0).rot('x', 0.7).rot('y', 0.4);
  s.part(metal, METAL).tube(hoop(9.4, wide), { seg: 10 });
  s.pop();
  if (gem) s.part(gem, { bias: 0.08 }).loft([{ y: 13, rx: 3 }, { y: 10, rx: 5 }, { y: 4, rx: 0.2 }], { seg: 6, flat: true });
  top?.(s);
};

// ---- Clothes and armour
export const coat = ({ ramp = 'leather', trim = 'gold', metal = false, mail = false, sleeves = true, extra } = {}) => (s) => {
  const o = metal ? METAL : {};
  if (sleeves) for (const d of [-1, 1]) s.part(ramp, { ...o, bias: -0.04 }).limb([d * 9, 8, 0], 4.4, [d * 13, 0, 0], 3.4);
  s.part(ramp, o).loft([{ y: 12, rx: 5, rz: 4 }, { y: 10, rx: 9.4, rz: 6 }, { y: -1, rx: 8, rz: 5.6 }, { y: -13, rx: 10, rz: 6 }], { seg: 24, sq: 2.6 });
  s.part(trim, METAL).loft([{ y: 12.6, rx: 5.2, rz: 4.2 }, { y: 10.8, rx: 6, rz: 4.8 }], { seg: 20 }).loft([{ y: -2, rx: 8.6, rz: 6.2 }, { y: -4.6, rx: 8.8, rz: 6.4 }], { seg: 24, sq: 2.6 });
  if (mail) for (let y = 8; y > -13; y -= 2.6) for (let x = -7; x < 8; x += 2.6) s.dot([x + (y % 5.2 ? 1.3 : 0), y, 8], ramp, 1, { over: 4 });
  if (metal) s.stroke([[0, 9, 8], [0, -1, 8]], ramp, 5, { over: 3 });
  extra?.(s);
};
/** A long gown with wide sleeves, down to the ground. */
export const gown = ({ ramp = 'cream', trim = 'gold', extra } = {}) => (s) => {
  for (const d of [-1, 1]) s.part(ramp, { bias: -0.04 }).limb([d * 6, 10, 0], 3.6, [d * 12.4, -1, 0], 4.4);
  s.part(ramp).loft([{ y: 13, rx: 4, rz: 4 }, { y: 10.6, rx: 7.6, rz: 5 }, { y: 0, rx: 6.8, rz: 5 }, { y: -15, rx: 11, rz: 6 }], { seg: 24, folds: 7, deep: 0.07 });
  if (trim) s.part(trim).loft([{ y: 13.6, rx: 4.2, rz: 4.2 }, { y: 11.8, rx: 5, rz: 4.6 }], { seg: 18 }).loft([{ y: -13.4, rx: 11.4, rz: 6.4 }, { y: -15.4, rx: 11.6, rz: 6.6 }], { seg: 24 });
  extra?.(s);
};
/** A cloak on nobody's shoulders; `hood` puts one over an empty dark face. */
export const cloak = ({ ramp = 'water', lining = 'slate', clasp = 'gold', hood = false } = {}) => (s) => {
  const top = hood ? 5 : 11;
  s.part(lining, { bias: -0.2 }).loft([{ y: top, rx: 5, rz: 3 }, { y: -14, rx: 10, rz: 3 }], { seg: 16 });
  s.part(ramp).loft([{ y: top + 1, z: 1, rx: 4.6, rz: 5 }, { y: top - 3, z: 1, rx: 10, rz: 6 }, { y: -15, z: 1, rx: 14, rz: 7 }], { from: 0.32, to: TAU - 0.32, seg: 28, folds: 9, deep: 0.08 });
  if (hood) {
    s.part(ramp).loft([{ y: 16, z: -2, rx: 0.4 }, { y: 13, z: 0, rx: 5.6 }, { y: 7, z: 1, rx: 7 }, { y: 3, z: 1, rx: 6 }], { seg: 20 });
    s.part('ink', DARK).ball(0, 7.6, 6.4, 4, 5, 2);
  } else s.part(ramp, { bias: 0.08 }).loft([{ y: 14.6, rx: 7, rz: 5 }, { y: 10.6, z: 1, rx: 6, rz: 6 }], { from: 0.5, to: TAU - 0.5, seg: 20 });
  s.part(clasp, METAL).ball(0, top - 1.4, 8, 2.3);
};
export const glove = ({ ramp = 'leather', extra } = {}) => (s) => {
  s.push().rot('z', -0.3);
  s.part(ramp).loft([{ y: -4, rx: 5, rz: 3.6 }, { y: -14, rx: 7.4, rz: 5 }], { seg: 18 });
  s.part(ramp).ball(0, 0, 0, 6.2, 6, 3.6);
  for (let i = 0; i < 4; i++) s.part(ramp).limb([-4.4 + i * 3, 3, 0], 1.8, [-5 + i * 3.4, 10 + (i === 1 || i === 2 ? 2.4 : 0), 1], 1.6);
  s.part(ramp).limb([5, -1, 1], 2, [10, 4, 2], 1.7);
  s.part('gold', METAL).loft([{ y: -12, rx: 7.4, rz: 5 }, { y: -14.4, rx: 8, rz: 5.4 }], { seg: 18 });
  extra?.(s);
  s.pop();
};

// ---- On the head
/** An open helmet with a nose guard. `crest` is the ramp of a plume, `top` draws something else there. */
export const helm = ({ ramp = 'steel', trim = 'gold', crest = null, top } = {}) => (s) => {
  s.push().rot('y', 0.5);
  s.part(ramp, METAL).loft([{ y: 12, rx: 0.2 }, { y: 11, rx: 5 }, { y: 6, rx: 9.6 }, { y: 0, rx: 10.4 }, { y: -10, rx: 9.6 }], { seg: 26 });
  s.part('ink', DARK).loft([{ y: -1, z: 0.6, rx: 7.6, rz: 10.4 }, { y: -10, z: 0.6, rx: 6.6, rz: 9.8 }], { from: -0.7, to: 0.7, seg: 8 });
  s.part(trim, METAL).loft([{ y: 2, rx: 10.8 }, { y: -0.6, rx: 11 }], { seg: 26 }).limb([0, 0, 11], 1.4, [0, -6, 11.6], 1);
  if (crest) s.part(crest).tube([[0, 11, 5, 1.6], [0, 15.4, 0, 2.6, 3.4], [0, 13, -8, 2.6, 3.4], [0, 3, -13, 1]], { seg: 8 });
  top?.(s);
  s.pop();
};
export const crown = ({ ramp = 'gold', gem = 'scarlet', points = 7, high = 8 } = {}) => (s) => {
  s.push().rot('x', 0.3);
  s.part(ramp, METAL).loft([{ y: -4, rx: 11 }, { y: -9, rx: 10.4 }], { seg: 24 });
  around(points, (a) => s.part(ramp, METAL).loft([{ y: high, x: sin(a) * 12, z: cos(a) * 12, rx: 0.2 }, { y: -5, x: sin(a) * 10.4, z: cos(a) * 10.4, rx: 4.2 }], { seg: 6 }).ball(sin(a) * 12, high + 1, cos(a) * 12, 1.8));
  orb(s, gem, 0, -6.6, 11, 2.4);
  s.pop();
};
/** A thin band seen from a little above; `front` is drawn where the brow is. */
export const circlet = ({ ramp = 'silver', band = 1.4, y = -3 } = {}, front) => (s) => {
  s.push().rot('x', 0.42);
  s.part(ramp, METAL).loft([{ y: y + band, rx: 12.4 }, { y: y - band, rx: 12 }], { seg: 30 });
  s.pop();
  front?.(s);
};

// ---- Shields
const shieldEdge = (k) => Array.from({ length: 21 }, (_, i) => { const u = (i / 20) * 2 - 1; return [u * 11 * k, (-14 + abs(u) ** 2.2 * 14) * k + 1]; }).concat([[11.4 * k, 11 * k], [0, 14 * k], [-11.4 * k, 11 * k]]);
export const shield = ({ ramp = 'team', rim = 'steel' } = {}, sign) => (s) => {
  s.push().rot('y', 0.25);
  s.part(rim, METAL).plate(shieldEdge(1), { thick: 2 });
  s.part(ramp).plate(shieldEdge(0.8), { thick: 2, ridge: 2.4, z: 1.2 });
  sign?.(s);
  s.pop();
};
export const roundShield = ({ ramp = 'iron', rim = 'steel', boss = 'steel' } = {}, sign) => (s) => {
  s.part(rim, METAL).ball(0, 0, 0, 14, 14, 3, 30);
  s.part(ramp).ball(0, 0, 2, 11.4, 11.4, 3.4, 28);
  sign?.(s);
  if (boss) s.part(boss, METAL).ball(0, 0, 6, 3.8);
};

// ---- Things to use
export const flask = ({ ramp = 'scarlet', big = 1 } = {}) => (s) => {
  s.part('leaf').ball(0, -5, 0, 9.4 * big, 8.4 * big, 6);
  s.part(ramp).ball(0, -4, 4, 7 * big, 6 * big, 4);
  s.part('cream').loft([{ y: 11, rx: 4 }, { y: 5, rx: 2.8 }, { y: 1, rx: 6 }], { seg: 14, folds: 5, deep: 0.1 });
  s.part('wine').tube(hoop(3.4, 1, { n: 12, squash: 0.3 }).map(([x, y, z, w]) => [x, y + 5, x ? 3 : z, w]), { seg: 6 });
};
export const book = ({ ramp = 'leather' } = {}, sign) => (s) => {
  s.push().rot('y', 0.4).rot('z', 0.12);
  s.part('cream').plate([[-8, -11], [9, -11], [9, 11], [-8, 11]], { thick: 5, z: -1 });
  s.part(ramp).plate([[-9, -12], [9.6, -12], [9.6, 12], [-9, 12]], { thick: 1.6, z: 2.6 });
  s.part('gold', METAL).ball(0, 0, 4, 3.4, 3.4, 1.4);
  for (const [x, y] of [[-7, -10], [8, -10], [8, 10], [-7, 10]]) s.ball(x, y, 3.6, 1.6);
  sign?.(s);
  s.pop();
};
/** A book lying open. */
export const openBook = ({ ramp = 'crimson' } = {}, sign) => (s) => {
  for (const d of [-1, 1]) {
    s.part(ramp).plate([[0, -13], [d * 15, -10.6], [d * 15, 5], [0, 3]], { thick: 1 });
    s.part('cream').plate([[0, -11], [d * 13.4, -9], [d * 13.4, 6.6], [0, 5]], { thick: 1, z: 1.6 });
    for (let i = 0; i < 3; i++) s.stroke([[d * 3, 1 - i * 3.6, 4], [d * 11, 2.4 - i * 3.6, 4]], 'umber', 1, { over: 3 });
  }
  sign?.(s);
};
export const scroll = (sign) => (s) => {
  s.part('cream').plate([[-8, -10], [8, -10], [8, 10], [-8, 10]], { thick: 1.4 });
  for (const y of [-11, 11]) s.part('cream').limb([-9.6, y, 1], 2.6, [9.6, y, 1], 2.6);
  for (let i = 0; i < 4; i++) s.stroke([[-5, 6 - i * 3, 3], [5 - (i % 2) * 3, 6 - i * 3, 3]], 'umber', 1, { over: 3 });
  sign?.(s);
};
export const chart = (sign) => (s) => {
  s.part('cream').mesh([12, -12].map((y) => Array.from({ length: 7 }, (_, i) => [-13 + i * 4.33, y + (i % 2) * 1.6, (i % 2) * 1.6])), { open: true, flat: true });
  s.part('leaf', { line: false }).ball(-6, 5, 2, 4.4, 3.4, 0.6).ball(5, -7, 2, 5, 3, 0.6);
  s.stroke([[-9, -7, 6], [-3, -1, 6], [3, -1, 6], [8, 6, 6]], 'crimson', 3, { over: 6, wide: 2 });
  sign?.(s);
};
export const gourd = ({ ramp = 'olive' } = {}) => (s) => {
  for (let i = 0; i < 7; i++) { const a = ((i - 3) / 3) * 1.3; s.part(ramp).ball(sin(a) * 6.4, -2, cos(a) * 5, 5.6, 9.4, 5); }
  s.part('wood').limb([0, 6, 2], 2, [3, 13, 2], 1.4);
  s.part('leaf').ball(-5, 8, 4, 4.4, 1.8, 2);
};
export const candle = ({ hue = 'fire' } = {}) => (s) => {
  s.part('cream').loft([{ y: 3, rx: 5 }, { y: -9, rx: 5.4 }], { seg: 16 });
  s.part('bronze', METAL).loft([{ y: -9, rx: 11 }, { y: -12, rx: 8 }], { seg: 22 });
  for (const [k, l] of [[1, 0.75], [0.55, 0.99]]) s.part(hue, { glow: l, line: false }).loft([{ y: 4 + 11 * k, z: 4 - k * 3, rx: 0.1 }, { y: 4 + 4 * k, z: 4 - k * 3, rx: 3.6 * k }, { y: 3.4, z: 4 - k * 3, rx: 0.8 }], { seg: 10 });
};
/** `stripes` names the ramps of the cloth from top to bottom. */
export const flag = ({ ramp = 'team', stripes = null } = {}) => (s) => {
  s.part('wood').limb([-8, -15, 0], 1.3, [-8, 14, 0], 1.3);
  s.part('gold', METAL).ball(-8, 15, 0, 2);
  const rows = stripes ? stripes.length : 1, at = (i, r) => [-7 + i * 2.4, 12 - r * 14 + sin(i * 0.9) * 1.6 + (r * 2 - 1) * i * 0.1, sin(i * 0.9 + 1) * 2];
  s.part(ramp).mesh(Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: 9 }, (_, i) => at(i, r / rows))), { open: true, paint: stripes && ((r) => stripes[r]) });
};
export const boot = ({ ramp = 'leather' } = {}) => (s) => {
  s.part(ramp).loft([{ y: 14, x: -4, rx: 5.6 }, { y: 0, x: -3.4, rx: 4.8 }, { y: -8, x: -2, rx: 6 }, { y: -11, x: -1, rx: 6.4 }], { seg: 16 });
  s.part(ramp).limb([-2, -8, 0], 4.4, [8, -9.6, 0], 3.6);
  s.part('charcoal').limb([-6, -13, 0], 1.6, [10, -13, 0], 1.6);
  s.part('cream').loft([{ y: 15, x: -4, rx: 6.4 }, { y: 10.6, x: -4, rx: 6.2 }], { seg: 16 });
};
export const tent = ({ ramp = 'cream' } = {}) => (s) => {
  s.push().rot('y', 0.4);
  s.part(ramp).loft([{ y: 13, rx: 0.3 }, { y: -12, rx: 14, rz: 11 }], { seg: 6, flat: true });
  s.part('ink', DARK).fan([[0, 5, 6], [-4, -12, 12], [4, -12, 12]]);
  s.pop();
};

// ---- Signs
/** Flat layers, each in front of the last and smaller: red outside, white hot within. */
export const flame = ({ hue = 'fire', low = 2 } = {}) => (s) => [1, 0.72, 0.44].forEach((k, i) => {
  const z = i * 14, foot = -13 + (1 - k) * 2;
  paint(s, hue, low + i).tube([[0, foot, z, 3 * k], [-1, foot + 5 * k, z, 9.4 * k], [1, foot + 12 * k, z, 8.4 * k], [-2.4 * k, foot + 19 * k, z, 4.6 * k], [2.4 * k, foot + 28 * k, z, 0.2]], { seg: 14 });
  if (i === 0) s.tube([[6, foot + 8, z, 4], [9.4, foot + 15, z, 2.6], [8.4, foot + 21, z, 0.2]], { seg: 8 }).tube([[-6, foot + 8, z, 4], [-10, foot + 13, z, 2.2], [-9.6, foot + 18, z, 0.2]], { seg: 8 });
});
export const bolt = (s) => {
  for (const [k, l, z] of [[1.24, 0.5, 0], [1, 0.99, 2]]) s.part('storm', { glow: l, line: false }).plate([[3, 15], [-8, 0], [-1.6, 0], [-4, -15], [8, 3.4], [1.6, 3.4], [7, 15]].map(([x, y]) => [x * k, y * k]), { thick: 0.5, z });
};
export const crystal = (s) => {
  for (let i = 0; i < 3; i++) put(s, { turn: (i * PI) / 3 }, () => { s.part('frost').limb([0, -13, 0], 1.5, [0, 13, 0], 1.5); for (const d of [-1, 1]) for (const e of [-1, 1]) s.limb([0, d * 7, 0], 1.2, [e * 4.6, d * 11.4, 0], 1); });
  s.ball(0, 0, 1, 3);
};
/** A star of n points, every second one shorter. */
export const rays = (ramp, n, r0, r1, w = 2.4) => (s) => { for (let i = 0; i < n; i++) put(s, { turn: (i / n) * TAU }, () => s.part(ramp).plate([[-w, r0], [0, r1 * (i % 2 ? 0.78 : 1)], [w, r0]], { thick: 0.8, ridge: 1 })); };
/** A star with five even points. */
export const star = ({ ramp = 'gold', r = 14, bias = 0 } = {}) => (s) => s.part(ramp, { bias }).plate(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, q = i % 2 ? r * 0.44 : r; return [sin(a) * q, cos(a) * q]; }), { thick: 1, ridge: 2.6 });
export const skull = (s, k = 1) => {
  s.part('bone').ball(0, 3 * k, 0, 10 * k, 9.6 * k, 9 * k, 18).ball(0, -6 * k, 1, 6 * k, 5 * k, 6 * k);
  for (const d of [-1, 1]) s.part('ink', DARK).ball(d * 4.2 * k, 0.6 * k, 7.6 * k, 2.8 * k, 3 * k, 2);
  s.part('ink', DARK).ball(0, -4 * k, 8 * k, 1.1 * k, 1.7 * k, 1);
  for (const x of [-3, 0, 3]) s.stroke([[x * k, -7.6 * k, 8 * k], [x * k, -10.6 * k, 7 * k]], 'bone', 1, { over: 4 });
};
export const heart = ({ ramp = 'scarlet' } = {}) => (s) => s.part(ramp).ball(-4.4, 4, 0, 6.6).ball(4.4, 4, 0, 6.6).loft([{ y: 3, rx: 10.8, rz: 5 }, { y: -3, rx: 7.6, rz: 4.6 }, { y: -12, rx: 0.4 }], { seg: 24 });
export const arrow = ({ ramp = 'cream', turn = 0 } = {}) => (s) => put(s, { turn }, () => s.part(ramp).plate([[0, 14], [-11, 2], [-4.6, 2], [-4.6, -13], [4.6, -13], [4.6, 2], [11, 2]], { thick: 3, ridge: 1 }));
export const cross = ({ ramp = 'scarlet', long = 13, thick = 2.8 } = {}) => (s) => { for (const turn of [SLANT, -SLANT]) put(s, { turn }, () => s.part(ramp).limb([0, -long, 0], thick, [0, long, 0], thick)); };
export const tick = ({ ramp = 'jade' } = {}) => (s) => s.part(ramp).limb([-10, -1, 0], 2.8, [-3, -9, 0], 2.8).limb([-3, -9, 0], 2.8, [11, 10, 0], 2.8);
export const triangle = (s, x, k = 1) => s.part('cream').plate([[x - 5 * k, 10 * k], [x + 7 * k, 0], [x - 5 * k, -10 * k]], { thick: 3 });
export const moon = (s) => s.part('light', { line: false, bias: 0.3 }).tube(Array.from({ length: 21 }, (_, i) => { const a = 0.75 + (i / 20) * 4.4; return [sin(a) * 9 - 1, cos(a) * 9, 0, 0.3 + sin((i / 20) * PI) * 4.6]; }), { seg: 12 });
export const sun = (s) => { rays('gold', 12, 9, 15)(s); s.part('light').ball(0, 0, 2, 8.6); };
export const zed = (s, x, y, k) => {
  s.part('spirit').limb([x + 3.4 * k, y + 5 * k, 0], 1.1 * k, [x - 3.4 * k, y - 5 * k, 0], 1.1 * k);
  for (const d of [-1, 1]) s.part('spirit').limb([x - 4 * k, y + d * 5 * k, 1], 1.3 * k, [x + 4 * k, y + d * 5 * k, 1], 1.3 * k);
};
export const wing = ({ ramp = 'white' } = {}) => (s) => {
  for (let i = 0; i < 6; i++) s.part(ramp, { bias: 0.02 * i }).limb([-9 + i * 0.6, 7 - i * 1.6, i * 0.5], 2.6, [12 - i * 2.4, 9 - i * 4.6, i * 0.5], 1.6, { flat: 0.5 });
  s.part(ramp).limb([-10, -6, 3], 2.6, [-9, 7, 3], 3.4);
};

// ---- Places and ground
export const tree = ({ ramp = 'leaf' } = {}) => (s) => { s.part('wood').limb([0, -14, 0], 2.2, [0, -4, 0], 1.8); s.part(ramp).ball(0, 5, 0, 8.6, 8, 7).ball(-6, -1, 2, 6, 5).ball(6, -1, 2, 6, 5); };
export const peak = ({ cap = false } = {}) => (s) => {
  s.part('rock').loft([{ y: 13, x: 2, rx: 0.2 }, { y: 4, x: 1, rx: 6 }, { y: -12, rx: 14 }], { seg: 7, flat: true });
  if (cap) s.part('snow').loft([{ y: 14, x: 2, rx: 0.2, z: 1 }, { y: 5, x: 1.2, rx: 6, z: 1 }, { y: 3, x: 1.2, rx: 5.6, z: 1 }], { seg: 7, folds: 5, deep: 0.2 });
};
export const waves = ({ rows = 2, ramp = 'azure' } = {}) => (s) => { for (let r = 0; r < rows; r++) s.part(ramp).tube(Array.from({ length: 13 }, (_, i) => [-13 + i * 2.2, 8 - r * 8 + sin(i * 1.05 + r) * 3, 0, 2.2]), { seg: 7 }); };
const SQUARE = { seg: 4, flat: true, from: PI / 4, to: TAU + PI / 4 - 0.02 };
export const house = ({ roof = 'ember', wall = 'cream' } = {}) => (s) => {
  s.push().rot('y', 0.6).rot('x', 0.2);
  s.part(wall).loft([{ y: 2, rx: 9, rz: 7 }, { y: -12, rx: 9, rz: 7 }], SQUARE);
  s.part(roof).loft([{ y: 13, rx: 0.4 }, { y: 1, rx: 13, rz: 11 }], SQUARE);
  s.pop();
};
export const grass = (s) => { for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.6; s.part('grass').limb([x, -12, 0], 1.7, [x + (hash2(i, 1, 2) - 0.5) * 9, 6 + hash2(i, 2, 2) * 6, 0], 0.3); } };
