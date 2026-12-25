// The risen as people. Every figure is someone: height, hat, cloth and tool come from `n`; posture and candle never vary.
import { hash2 } from './raster.js';
import { solve } from './rig.js';
import { leg, arm, torso, head } from './body.js';
import { robe, hood, hair, candle, tufts } from './dress.js';

const LIVING = { skin: ['moss', 'mosstuft', 'bark', 'clay', 'forest'], cloth: ['russet', 'mustard', 'indigo', 'leather', 'turnip', 'linen', 'wool'], hats: ['kerchief', 'straw', 'cap', 'bonnet', 'tufts', 'bun', 'straw', 'nightcap'] };
const no = { shade: false }, pick = (list, n, k) => list[Math.floor(hash2(n, k, 61) * list.length)];
const SKIN = ['pale', 'pale', 'corpse'], CLOTH = ['shroud', 'linen', 'pale', 'shroud', 'wax', 'ash'], KEPT = ['russet', 'mustard', 'teal', 'forest', 'indigo', 'turnip'];
const brim = (s, ramp, w, y = -4.6) => s.part(ramp, (q) => q.ball(-0.2, y, w, 1.8, 0.05), no);

/** Each draws in head space and returns the height the candle stands at. `c` is the cloth, `k` the one thing kept in colour. */
const HATS = {
  sheet(s, c) { s.part(c, (q) => q.poly([[4, -6], [0, -8.4], [-5, -7], [-7.6, -2], [-8, 6], [-4, 8], [-3.4, 1], [-1.4, -3.4]], { bevel: 3 })); return -7.6; },
  hood(s, c) { hood(s, c, { peak: 1 }); return -8.6; },
  kerchief(s, c, k) { s.part(k, (q) => { q.poly([[5, -4.6], [2, -8], [-4, -8], [-7, -3], [-5, 2], [-2.6, -2]], { bevel: 2.4 }); q.limb(-6, 1, 1.6, -9, 5, 0.8); }); return -7.6; },
  straw(s) { s.part('wax', (q) => q.poly([[-5, -5], [-3, -10], [3, -10], [5, -5]], { bevel: 1.6 })); brim(s, 'wax', 10.5); return -9.6; },
  cap(s, c, k) { s.part(k, (q) => q.ball(-1.4, -5.8, 6.8, 3)); s.part(k, (q) => q.limb(3, -4.6, 1.2, 8, -4, 0.9), no); return -8.2; },
  tall(s) { s.part('ash', (q) => q.poly([[-4.8, -5], [-5, -14], [4.6, -14.4], [4.4, -5]], { bevel: 1.8 })); brim(s, 'ash', 8.6); return -14; },
  bun(s) { hair(s, 'shroud', [[-2.6, -4.4, 5, 3.2], [2, -5.8, 3.6, 1.8], [-7, -5.6, 2.8]]); return -7.2; },
  bonnet(s, c) { s.part(c, (q) => { q.ball(-3, -3, 6, 6.4); q.ball(1.4, -6, 4.6, 2.6); }); s.line(-2, 4, 1, 7, c, 2); return -8.6; },
  helm(s) { s.part('steel', (q) => { q.ball(-0.6, -4, 6.8, 5.2); q.limb(-6, -2.6, 1.3, 6.4, -3.6, 1.3); }); return -8.6; },
  tufts(s) { tufts(s, 'ash', [[-4, -4, -1, 5, 2], [-1, -6, -0.2, 5, 2], [2, -6, 0.5, 4, 1.8]]); return -7; },
  nightcap(s, c) { s.part(c, (q) => { q.poly([[5, -4.6], [1, -9], [-5, -7], [-6, -2]], { bevel: 2.4 }); q.chain([[-3, -7, 3], [-8, -5, 2], [-10, 0, 1.2]]); }); return -8.4; },
  bare(s) { s.line(-3, -5, 1, -6, 'shroud', 5); return -6.8; },
};
/** Held upright in the near hand; the grip is the origin. */
const pole = (s, up = 20, down = 11) => s.part('wood', (q) => q.limb(0, down, 0.9, 0, -up, 0.9), no);
const TOOLS = {
  none() {}, folded() {},
  hoe(s) { pole(s); s.part('iron', (q) => q.poly([[-0.6, -21], [6, -19.6], [6, -15.4], [4, -16.6]], { bevel: 1 }), no); },
  fork(s) { pole(s, 16); s.part('iron', (q) => { q.limb(-3, -16, 0.8, 3, -16, 0.8); for (const x of [-3, 0, 3]) q.limb(x, -16, 0.8, x, -23, 0.5); }, no); },
  broom(s) { pole(s, 15); s.part('wax', (q) => q.poly([[-1.4, -14], [1.4, -14], [3.6, -23], [-3.6, -23]], { bevel: 1.4 }), no); },
  spade(s) { pole(s, 14); s.part('steel', (q) => q.poly([[-2.8, -14], [2.8, -14], [2.8, -20], [0, -23], [-2.8, -20]], { bevel: 1.2 }), no); },
  crook(s) { pole(s, 17); s.part('wood', (q) => q.chain([[0, -17, 0.9], [0.4, -21, 0.9], [3.4, -22, 0.9], [4.4, -19, 0.8]]), no); },
  ladle(s) { s.part('wood', (q) => q.limb(0, 3, 0.8, 0, -9, 0.8), no); s.part('iron', (q) => q.ball(0.8, -11, 2.9, 2.5), no); },
  basket(s) { s.part('leather', (q) => q.poly([[-5, 2], [5, 2], [3.6, 8], [-3.6, 8]], { bevel: 1.8 }), no); s.part('leather', (q) => q.chain([[-4.4, 2, 0.7], [0, -2.4, 0.7], [4.4, 2, 0.7]]), no); s.part('wax', (q) => { q.ball(-1.8, 1.6, 2.2, 1.5); q.ball(2, 1.6, 2, 1.4); }, no); },
  book(s) { s.part('russet', (q) => q.poly([[-3.4, -4], [3, -4], [3, 3], [-3.4, 3]], { bevel: 1 }), no); s.line(3, -3, 3, 2, 'linen', 5); },
  hammer(s) { s.part('wood', (q) => q.limb(0, 4, 0.9, 0, -9, 0.9), no); s.part('stone', (q) => q.poly([[-3.6, -13], [3.6, -13], [3.6, -8.6], [-3.6, -8.6]], { bevel: 1.2 }), no); },
};
const HAT_IDS = Object.keys(HATS), TOOL_IDS = Object.keys(TOOLS);

/** One risen person standing at x, y. `pose`: stand, march (all on the same foot) or hoe. `face` -1 looks left. */
export function person(S, x, y, k, n, { face = 1, pose = 'stand', child = hash2(n, 9, 61) > 0.9, candles = true, hat = pick(HAT_IDS, n, 1), tool = pose === 'hoe' ? 'hoe' : pick(TOOL_IDS, n, 2), living = false } = {}) {
  if (living) { candles = false; hat = pick(LIVING.hats, n, 1); }
  const skin = pick(living ? LIVING.skin : SKIN, n, 3), cloth = pick(living ? LIVING.cloth : CLOTH, n, 4), over = pick(CLOTH, n, 5), kept = pick(KEPT, n, 6), wide = (hash2(n, 7, 61) - 0.4) * 2.6, tall = child ? 0.66 : 0.88 + hash2(n, 8, 61) * 0.26;
  const free = tool === 'none', p = { x: 0, crouch: 0, lean: pose === 'hoe' ? 0.24 : pose === 'nod' ? 0.3 : 0, ang: 0, step: 0, head: [0, 0], eyes: 1, sway: 0, near: tool === 'folded' ? [3, 9.4] : free ? [-5, 11] : [8.6, 6.6], far: free ? [6, 11] : tool === 'folded' ? [5.4, 9.8] : [7, 8] };
  if (pose === 'march') { p.stride = 1; p.lift = null; }
  if (pose === 'hoe') { p.near = [8, 7]; p.far = [12, 9]; }
  const j = solve({ leg: 10.6, torso: 10.4, chest: 5 + wide * 0.6, hip: 3.6 + wide * 0.7, legR: 2, armR: 1.7, hand: 2.6, headX: 1.5, headY: -5.9, head: child ? 1.24 : 0.94, stance: 3, upper: 6.6, fore: 6.6 }, p), c = j.chest, h = j.hip;
  S.push(x, y, 0, k * tall * face, k * tall);
  arm(S, j, false, { skin, sleeve: cloth, long: true });
  leg(S, j, false, { skin, cloth: 'ash' }); leg(S, j, true, { skin, cloth: 'ash' });
  if (hash2(n, 10, 61) > 0.45) robe(S, j, cloth, { flare: 1 + wide * 0.4, lift: 2 + hash2(n, 11, 61) * 4, folds: 2, ragged: hash2(n, 12, 61) > 0.5 ? 2.4 : 0 }); else torso(S, j, cloth, { hem: 3, belly: wide > 0.8 ? 1.5 : 0 });
  const dress = Math.floor(hash2(n, 13, 61) * 5);
  if (dress === 0) S.part(kept, (s) => { s.poly([[c[0] - 7, c[1] + 2], [c[0], c[1] - 1.6], [c[0] + 7, c[1] + 2], [c[0] + 3, c[1] + 6], [c[0] + 1, c[1] + 11], [c[0] - 4, c[1] + 7]], { bevel: 2.6 }); }); // a shawl
  if (dress === 1) S.part(over, (s) => s.poly([[c[0] - 1, c[1] + 4], [c[0] + 5, c[1] + 4], [h[0] + 6, h[1] + 6], [h[0] - 1.6, h[1] + 6]], { bevel: 1.4 }), no); // an apron
  if (dress === 2) S.part(kept, (s) => { s.limb(c[0] - 4, c[1] + 0.4, 1.9, c[0] + 4.6, c[1] + 0.8, 1.9); s.limb(c[0] + 2, c[1] + 1, 1.7, c[0] + 2.6, c[1] + 9, 1.2); }, no); // a scarf
  if (dress === 3) S.part('ash', (s) => { s.poly([[c[0] - 6, c[1] + 1], [c[0] - 0.6, c[1]], [h[0] - 0.6, h[1] + 2], [h[0] - 5, h[1] + 2]], { bevel: 2 }); s.poly([[c[0] + 3.6, c[1] + 0.4], [c[0] + 6, c[1] + 1.4], [h[0] + 5.4, h[1] + 2], [h[0] + 3.4, h[1] + 2]], { bevel: 1.4 }); }, no); // a waistcoat
  const big = k * tall > 0.5;
  head(S, j, { skin, nose: [3 + hash2(n, 14, 61) * 1.6, 2.4 + hash2(n, 15, 61) * 1.8, 1.8 + hash2(n, 16, 61) * 0.9], ear: hat === 'bonnet' || hat === 'hood' ? null : [4 + hash2(n, 17, 61) * 3, -3 + hash2(n, 18, 61) * 4], jaw: 3.6 + hash2(n, 19, 61), tusk: big ? 1 : 0, eye: living ? 'normal' : pose === 'lie' ? 'none' : big ? 'hollow' : 'none', brow: big ? 1 : 0, over: (s) => {
    const top = HATS[hat](s, cloth === 'ash' ? 'shroud' : cloth, kept); if (!big || pose === 'lie') s.dot(2, 0, 'dark', 0).dot(1, 0, 'dark', 0);
    if (candles) candle(s, -0.4, top, 3.4, 1.2);
  } });
  S.at(j.nearH[0], j.nearH[1], pose === 'hoe' ? 2.3 : 0, TOOLS[tool]);
  arm(S, j, true, { skin, sleeve: cloth, long: true });
  S.pop();
}
/** Someone lying down for good: on the back, no candle, hands folded. */
export function lying(S, x, y, k, n, o = {}) {
  S.push(x + 14 * k, y - 5 * k, -1.5); person(S, 0, 0, k, n, { pose: 'lie', candles: false, tool: 'folded', ...o }); S.pop();
}
/** A straight row. `gap` leaves one place empty. */
export function row(S, x0, x1, y, count, k, { seed = 1, gap = -1, ...o } = {}) {
  for (let i = 0; i < count; i++) if (i !== gap) person(S, x0 + ((x1 - x0) * i) / Math.max(1, count - 1), y, k, seed * 37 + i, o);
}
