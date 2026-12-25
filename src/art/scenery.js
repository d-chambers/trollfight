// Things bigger than a tile: clumps of trees, long hills, landmarks. Placed once per map from its terrain, off the roads.
import { Sculpt, hash2 } from './raster.js';
import { MAT, pack } from './palette.js';
import { COURT_IDS, planCourt, renderCourt } from './court.js';
import { shroom, tufts } from './dress.js';

const no = { shade: false };
const canopy = (s, x, y, r, ramp, bias = 0) => {
  s.part(ramp, (q) => { q.ball(x, y, r, r * 0.84); for (let i = 0; i < 7; i++) { const a = i * 0.9 + x; q.ball(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.5, r * 0.45, r * 0.4); } }, { bias: bias - 0.06 });
  s.dots([[x - r * 0.2, y + r * 0.3], [x + r * 0.3, y + r * 0.1], [x + r * 0.5, y + r * 0.4], [x - r * 0.5, y + r * 0.1]], ramp, 1).dots([[x - r * 0.4, y - r * 0.5], [x - r * 0.1, y - r * 0.6], [x - r * 0.6, y - r * 0.2]], ramp, 5);
};
const trunk = (s, x, y, h, r = 1.8, ramp = 'wood') => s.part(ramp, (q) => { q.limb(x, y, r, x, y - h, r * 0.8); q.limb(x - r * 1.6, y + 0.4, r * 0.5, x, y - 2, r * 0.8); q.limb(x + r * 1.6, y + 0.4, r * 0.5, x, y - 2, r * 0.8); }, no);
const oak = (r, ramp) => (s) => { trunk(s, 0, -1, r * 0.9, r * 0.2); canopy(s, -r * 0.5, -r * 1.2, r * 0.7, ramp); canopy(s, r * 0.55, -r * 1.15, r * 0.66, ramp, -0.06); canopy(s, 0, -r * 1.75, r * 0.7, ramp, 0.05); };
const bare = (h) => (s) => s.part('bark', (q) => { q.chain([[0, -1, 2], [0.6, -h * 0.4, 1.5], [-0.6, -h * 0.75, 1]]); for (const [t, a, l] of [[0.4, -1, 0.42], [0.5, 0.9, 0.46], [0.66, -0.7, 0.36], [0.75, 0.35, 0.32], [0.75, -0.2, 0.3]]) { const y = -h * t; q.chain([[0, y, 1], [Math.sin(a) * h * l * 0.6, y - Math.cos(a) * h * l * 0.5, 0.7], [Math.sin(a) * h * l, y - Math.cos(a) * h * l, 0.4]]); } }, { ...no, bias: -0.12 });
const pine = (s, x, y, k, snow = true) => { trunk(s, x, y, 3, 1.1); for (const [dy, w] of [[-2, 7], [-7, 5.6], [-12, 4], [-16, 2.6]]) { s.part('teal', (q) => q.poly([[x - w * k, y + dy * k], [x, y + (dy - 7) * k], [x + w * k, y + dy * k], [x, y + (dy + 1) * k]], { bevel: 1.8 }), { bias: -0.14 }); if (snow) s.line(x - w * 0.7 * k, y + (dy - 1) * k, x - 0.6, y + (dy - 5) * k, 'shroud', 5).line(x + 1, y + (dy - 4.6) * k, x + w * 0.5 * k, y + (dy - 1.6) * k, 'shroud', 4); } };
const stone = (s, x, y, w, h, lean = 0, ramp = 'stone') => s.part(ramp, (q) => q.poly([[x - w, y], [x - w * 0.8 + lean, y - h * 0.9], [x + lean, y - h], [x + w * 0.8 + lean, y - h * 0.84], [x + w, y]], { bevel: 1.6 }));
/** A long hill, shaded like the hill tiles so that it sits among them. */
const hill = (w, h, seed, ramp, extra) => (s) => { s.part(ramp, (q) => { q.poly([[-w, 0], [-w * 0.8, -h * 0.5], [-w * 0.35, -h * 0.95], [w * 0.1, -h], [w * 0.55, -h * 0.66], [w, 0]], { bevel: h * 0.62, puff: 0.9 }); }, { line: false, bias: -0.06, dither: 0.2 }); s.part(ramp, (q) => q.poly([[-w * 0.2, 1], [w * 0.05, -h * 0.4], [w * 0.4, -h * 0.5], [w * 0.8, 1]], { bevel: h * 0.35 }), { line: false, bias: -0.02, dither: 0.2 }); for (let i = 0; i < 6; i++) { const x = (hash2(i, 1, seed) - 0.5) * w * 1.2, y = -h * 0.2 - hash2(i, 2, seed) * h * 0.4; s.dots([[x, y], [x - 1, y - 1], [x + 1, y - 1]], ramp, 1); } extra?.(s, w, h); };
const chalk = (s, w, h) => { const y = -h * 0.55; s.line(-6, y, 0, y + 5, 'shroud', 5).line(0, y + 5, 6, y, 'shroud', 5).line(-6, y, -4, y - 4, 'shroud', 5).line(6, y, 4, y - 4, 'shroud', 5).line(-4, y - 4, 4, y - 4, 'shroud', 5).line(-1, y - 4, -3, y - 8, 'shroud', 5).line(1, y - 4, 3, y - 8, 'shroud', 5); }; // the great chalk turnip
const flame = (s, x, y) => s.dots([[x, y], [x, y - 1]], 'fire', 5).dots([[x, y - 2]], 'fire', 3);

const ART = {
  willow: (s) => { trunk(s, 0, -1, 12, 2.4); canopy(s, 0, -17, 9, 'forest', 0.05); s.part('mosstuft', (q) => { for (let i = -4; i <= 4; i++) q.limb(i * 2.5, -18 + Math.abs(i), 1.3, i * 3, -4 - (i & 1) * 3, 0.6); }, { bias: -0.1 }); },
  marsh_oak: oak(9.5, 'forest'), great_oak: oak(12, 'mosstuft'), gold_oak: oak(9, 'mustard'), copse: (s) => { for (const [x, y, r] of [[-9, -6, 6], [8, -5, 6.4], [0, -1, 7]]) s.at(x, y, 0, oak(r, 'mosstuft')); }, thicket: (s) => { for (const [x, y, r] of [[-8, -5, 6.6], [9, -4, 5.6], [1, -1, 6.4]]) s.at(x, y, 0, oak(r, x > 5 ? 'teal' : 'forest')); },
  pines: (s) => { pine(s, -8, -4, 1); pine(s, 9, -5, 0.9); pine(s, 1, 0, 1.25); }, tall_pine: (s) => pine(s, 0, 0, 1.5), dead_tree: bare(26), dead_grove: (s) => { s.at(-8, -3, 0, bare(17)); s.at(8, -1, 0, bare(21)); },
  long_hill: hill(23, 17, 3, 'mosstuft'), chalk_hill: hill(24, 22, 4, 'mosstuft', chalk), marsh_hill: hill(22, 14, 5, 'forest'), snow_hill: hill(23, 16, 6, 'shroud'), stone_hill: hill(22, 17, 7, 'mosstuft', (s) => { for (const x of [-7, 0, 7]) stone(s, x, -9 - (x ? 0 : 3), 1.8, 7); }),
  crag: (s) => { s.part('pale', (q) => q.poly([[-20, 0], [-13, -14], [-8, -11], [0, -30], [6, -17], [10, -20], [20, 0]], { bevel: 5 }), { bias: -0.04 }); s.part('pale', (q) => q.poly([[0, -30], [6, -17], [10, -20], [20, 0], [5, 0], [2, -12]], { bevel: 1 }), { line: false, shade: false, flat: 1 }); s.part('shroud', (q) => { q.poly([[0, -30], [-6, -17], [-2, -20], [1, -14], [3, -19], [5, -17]], { bevel: 1 }); q.poly([[-13, -14], [-15, -9], [-10, -12]], { bevel: 1 }); }, { line: false, shade: false, min: 4 }); },
  // Landmarks
  standing_stones: (s) => { stone(s, -11, -5, 2.4, 11, 1); stone(s, 10, -6, 2.4, 10, -1); stone(s, -4, 0, 2.6, 13); stone(s, 6, 0, 2.8, 11, 1); s.part('mosstuft', (q) => { q.ball(-4, -13, 2.6, 1.2); q.ball(7, -11, 2.4, 1); }, no); },
  stilt_hut: (s) => { for (const x of [-7, 0, 7]) s.part('wood', (q) => q.limb(x, 0, 1, x, -9, 1), no); s.part('wood', (q) => q.poly([[-9, -8], [-9, -17], [9, -17], [9, -8]], { bevel: 1.2 })); s.part('dark', (q) => q.poly([[-2, -8], [-2, -14], [2, -14], [2, -8]], { bevel: 1 }), { flat: 1 }); s.part('mustard', (q) => q.poly([[-12, -16], [-5, -25], [5, -25], [12, -16]], { bevel: 3 }), { bias: -0.1 }); s.dots([[5, -12], [6, -12], [5, -11], [6, -11]], 'fire', 4); },
  wreck: (s) => { s.part('wood', (q) => q.poly([[-14, -7], [-9, 0], [8, 0], [15, -10], [6, -5], [-6, -4]], { bevel: 2.4 })); for (const x of [-7, -2, 3, 8]) s.part('wood', (q) => q.chain([[x, -4, 0.8], [x - 1, -9, 0.8], [x + 1, -12, 0.6]]), no); s.part('linen', (q) => q.poly([[-1, -20], [6, -17], [4, -12], [-1, -13]], { bevel: 1 }), no); s.part('wood', (q) => q.limb(-2, -3, 0.9, -1, -21, 0.8), no); },
  windmill: (s) => { s.part('linen', (q) => q.poly([[-7, 0], [-4.6, -20], [4.6, -20], [7, 0]], { bevel: 3 })); s.part('russet', (q) => q.poly([[-6.4, -19], [0, -28], [6.4, -19]], { bevel: 2 })); s.part('wood', (q) => q.poly([[-2, 0], [-2, -6], [2, -6], [2, 0]], { bevel: 1 }), { flat: 1 }); for (let i = 0; i < 4; i++) s.at(0, -20, i * Math.PI / 2 + 0.5, (q) => { q.part('wood', (r) => r.limb(0, 0, 0.7, 0, -15, 0.7), no); q.part('linen', (r) => r.poly([[0.6, -4], [4.4, -4], [4.4, -15], [0.6, -15]], { bevel: 0.8 }), no); q.line(0.6, -9, 4, -9, 'wood', 2); }); },
  scarecrow: (s) => { s.part('wood', (q) => { q.limb(0, 0, 0.9, 0, -16, 0.9); q.limb(-8, -11, 0.8, 8, -12, 0.8); }, no); s.part('indigo', (q) => q.poly([[-7, -13], [7, -14], [4, -10], [4, -4], [-4, -4], [-4, -9]], { bevel: 1.6 })); s.part('mustard', (q) => { q.ball(0, -17, 3); q.ball(0, -19.4, 5.6, 1.2); }); s.dots([[-1, -17], [1, -17]], 'dark', 0); },
  haystacks: (s) => { for (const [x, y, r] of [[-8, -3, 6], [8, -4, 5.4], [0, 0, 6.8]]) { s.part('mustard', (q) => q.poly([[x - r, y], [x - r * 0.8, y - r], [x, y - r * 1.7], [x + r * 0.8, y - r], [x + r, y]], { bevel: 3 }), { dither: 0.25, bias: -0.05 }); s.line(x - r * 0.4, y - r * 0.8, x - r * 0.5, y - 1, 'mustard', 2).line(x + r * 0.3, y - r, x + r * 0.4, y - 2, 'mustard', 2); } },
  beehives: (s) => { for (const [x, y] of [[-8, -2], [0, 0], [8, -2]]) { s.part('wax', (q) => q.ball(x, y - 4, 3.6, 4.4), {}); s.line(x - 3, y - 5, x + 3, y - 5, 'wax', 2).line(x - 3, y - 3, x + 3, y - 3, 'wax', 2).dot(x, y - 2, 'dark', 0); } s.dots([[-4, -10], [4, -9], [11, -10]], 'gold', 5); },
  cairn: (s) => { for (const [x, y, r] of [[-5, -2, 4], [5, -2, 4], [0, -2, 4], [-2.6, -7, 3.6], [3, -7, 3.4], [0, -12, 3]]) s.part('stone', (q) => q.ball(x, y, r, r * 0.75)); s.part('shroud', (q) => { q.ball(0, -14, 2.8, 1); q.ball(-4, -9, 2, 0.8); }, { ...no, line: false, min: 4 }); s.part('wood', (q) => q.limb(0, -13, 0.6, 1, -21, 0.6), no); s.part('ash', (q) => q.poly([[1, -21], [8, -19], [5, -17], [7, -15], [1, -16]], { bevel: 1 }), no); },
  candle_posts: (s) => { for (const x of [-12, -4, 4, 12]) { stone(s, x, 0, 1.8, 9, 0, 'ash'); s.part('wax', (q) => q.limb(x, -9, 1, x, -12, 1), no); flame(s, x, -14); } },
  lost_cart: (s) => { s.at(0, -5, -0.22, (q) => { q.part('wood', (r) => r.poly([[-11, -6], [9, -6], [7, 2], [-9, 2]], { bevel: 1.8 })); q.line(-9, -2, 7, -2, 'wood', 1); q.part('wood', (r) => r.limb(8, -1, 0.8, 18, 3, 0.8), no); }); s.part('wood', (q) => q.ball(-6, -3, 4)); s.part('dark', (q) => q.ball(-6, -3, 2.2), { flat: 1, ...no }); s.part('shroud', (q) => { q.ball(4, 0, 12, 3); q.ball(-3, -13, 6, 1.6); }, { min: 4, line: false, ...no }); },
  bones: (s) => { for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4, h = 8 + Math.sin(i * 0.6) * 7; s.part('bone', (q) => q.chain([[x, 0, 1], [x - 2, -h * 0.6, 1], [x + 2, -h, 0.7]]), no); } s.part('bone', (q) => { q.ball(17, -4, 5, 4.4); q.limb(18, -2, 2, 22, -1, 1.4); }); s.dots([[18, -5], [19, -5], [18, -4]], 'dark', 0); s.part('shroud', (q) => q.ball(0, 0.6, 15, 1.8), { min: 4, line: false, ...no }); },
  signpost: (s) => { s.part('wood', (q) => q.limb(0, 0, 1, 0.6, -17, 0.9), no); s.part('wood', (q) => q.poly([[-8, -15], [5, -16], [8, -13.6], [5, -11.6], [-8, -11]], { bevel: 0.8 }), no); s.part('wood', (q) => q.poly([[7, -9.6], [-5, -10], [-8, -7.8], [-5, -5.6], [7, -6]], { bevel: 0.8 }), no); s.line(-5, -13, 3, -14, 'linen', 4).line(-3, -8, 4, -8, 'linen', 4); shroom(s, 4, -1, 1.8); },
  // The Drowned Toll
  sunk_roof: (s) => { s.part('leather', (q) => q.poly([[-14, -2], [-8, -13], [8, -14], [14, -2]], { bevel: 3 }), { bias: -0.2 }); s.line(-11, -6, 11, -6, 'leather', 1).line(-9, -10, 9, -10, 'leather', 1); s.part('stone', (q) => q.limb(5, -11, 1.6, 5, -18, 1.6), no); for (let x = -15; x < 15; x += 2) s.dot(x, -1, 'water', 5); },
  ferry: (s) => { s.part('wood', (q) => q.poly([[-14, -7], [14, -7], [11, -1], [-11, -1]], { bevel: 1.6 })); for (const x of [-12, 12]) s.part('wood', (q) => q.limb(x, -6, 0.9, x, -14, 0.9), no); s.line(-12, -12, 12, -12, 'linen', 4); for (const x of [-7, -1, 5]) s.line(x, -6, x, -2, 'wood', 1); for (let x = -14; x < 14; x += 2) s.dot(x, 0, 'water', 5); },
  chain_posts: (s) => { for (const x of [-12, 0, 12]) s.part('stone', (q) => q.limb(x, 0, 2, x, -10, 1.7)); for (const a of [-12, 0]) for (let i = 1; i < 6; i++) s.dot(a + i * 2, -8 + Math.round(Math.sin((i / 6) * Math.PI) * 3), 'iron', i % 2 ? 4 : 2); },
  toll_lamp: (s) => { s.part('wood', (q) => { q.limb(0, 0, 1.1, 0, -22, 0.9); q.limb(0, -21, 0.8, 6, -21, 0.8); }, no); s.part('iron', (q) => q.poly([[3, -20], [9, -20], [8, -13], [4, -13]], { bevel: 1 }), no); s.part('fire', (q) => q.ball(6, -16, 1.6, 2), { ...no, flat: 5 }); shroom(s, -4, 0, 1.8); },
  // The Night Fair
  fair_tent: (s) => { for (let i = 0; i < 6; i++) { const r = i % 2 ? 'russet' : 'linen', l = -14 + i * 4.7; s.part(r, (q) => q.poly([[l, -11], [-1 + i * 0.4, -27], [0 + i * 0.4, -27], [l + 4.7, -11]], { bevel: 1 }), { ...no, line: false }); s.part(r, (q) => q.poly([[l, 0], [l, -11], [l + 4.7, -11], [l + 4.7, 0]], { bevel: 1 }), { line: false, bias: -0.14 }); } s.part('fire', (q) => q.poly([[-3, 0], [0, -10], [3, 0]], { bevel: 1 }), { flat: 4 }); s.line(0, -27, 0, -31, 'wood', 3); s.dots([[1, -31], [2, -31], [3, -30], [1, -30]], 'mustard', 4); },
  fair_stall: (s) => stand(s, 'mustard', 'russet', 'turnip'), parade_stall: (s) => stand(s, 'shroud', 'ash', 'wax'), cloth_stall: (s) => stand(s, 'teal', 'linen', 'indigo'),
  lantern_rope: (s) => { for (const x of [-14, 14]) s.part('wood', (q) => q.limb(x, 0, 1, x, -24, 0.9), no); for (let x = -13; x < 14; x++) s.dot(x, -23 + Math.round(Math.cos((x / 14) * 1.57) * 5), 'wood', 2); ['russet', 'mustard', 'teal', 'turnip'].forEach((r, i) => { const x = -9 + i * 6, y = -14 + (i % 3 ? 1 : 0); s.part(r, (q) => q.ball(x, y, 2.6, 3), { ...no, flat: 4 }); s.dots([[x, y], [x, y + 1]], 'fire', 5); }); },
  // The Quiet Quarry
  cut_blocks: (s) => { for (const [x, y, w] of [[-8, -8, 7], [7, -7, 7], [-1, 0, 8]]) { s.part('stone', (q) => q.poly([[x - w, y], [x - w, y - 9], [x + w, y - 9], [x + w, y]], { bevel: 2 })); s.part('shroud', (q) => q.limb(x - w + 1, y - 9.4, 1.5, x + w - 1, y - 9.4, 1.5), { ...no, min: 4, line: false }); } },
  quarry_crane: (s) => { s.part('wood', (q) => { q.limb(-8, 0, 1.4, -8, -32, 1.1); q.limb(-8, -9, 1.1, 14, -35, 1); q.limb(-15, 0, 1, -8, -16, 0.9); q.limb(-1, 0, 1, -8, -16, 0.9); }, no); s.line(14, -34, 14, -18, 'linen', 4); s.part('stone', (q) => q.poly([[8, -10], [8, -18], [20, -18], [20, -10]], { bevel: 1.6 })); s.line(9, -19, 19, -19, 'shroud', 5); },
  headstones: (s) => { for (const [x, y] of [[-10, -8], [0, -9], [10, -8], [-6, 0], [5, 0], [15, -1]]) { s.part('stone', (q) => { q.poly([[x - 3, y], [x - 3, y - 7], [x + 3, y - 7], [x + 3, y]], { bevel: 1 }); q.ball(x, y - 7, 3.2, 2.6); }); s.line(x - 1, y - 6, x + 1, y - 6, 'stone', 1).line(x - 1, y - 4, x + 1, y - 4, 'stone', 1); } },
  stone_sledge: (s) => { s.part('wood', (q) => { q.limb(-13, 0, 1.2, 12, 0, 1.2); q.limb(12, 0, 1.2, 17, -5, 1); q.limb(-13, -4, 1, 13, -4, 1); }, no); s.part('stone', (q) => q.poly([[-10, -5], [-10, -15], [8, -15], [8, -5]], { bevel: 2.4 })); s.line(-6, -15, -6, -5, 'linen', 4).line(4, -15, 4, -5, 'linen', 4); s.line(-9, -16, 7, -16, 'shroud', 5); },
  ring: (s) => { for (let i = 0; i < 9; i++) shroom(s, Math.cos(i * 0.7) * 11, -5 + Math.sin(i * 0.7) * 4.6, 1.8 + (i % 3) * 0.4); tufts(s, 'mosstuft', [[0, -4, -0.3, 5, 1.2], [1, -4, 0.3, 5, 1.2]]); },
};
/** A market stall: awning in two cloths, goods on the counter. */
function stand(s, a, b, goods) { for (const x of [-10, 10]) s.part('wood', (q) => q.limb(x, 0, 0.9, x, -17, 0.9), no); s.part('wood', (q) => q.poly([[-12, 0], [-12, -7], [12, -7], [12, 0]], { bevel: 1.2 })); for (let i = 0; i < 5; i++) s.part(goods, (q) => q.ball(-8 + i * 4, -8.6, 2, 1.8), no); for (let i = 0; i < 6; i++) s.part(i % 2 ? a : b, (q) => q.poly([[-13 + i * 4.4, -15], [-11 + i * 3.7, -21], [-7.4 + i * 3.7, -21], [-8.6 + i * 4.4, -15]], { bevel: 1 }), { ...no, line: false }); }
/** Per theme: what may cover [terrain, tiles wide, tiles high, one per so many tiles, choices], then the landmarks in order of rank. */
const PLAN = {
  marsh: { cover: [['forest', 2, 2, 7, ['marsh_oak', 'thicket', 'willow', 'thicket']], ['hill', 3, 2, 8, ['marsh_hill']]], marks: ['stilt_hut', 'standing_stones', 'wreck', 'willow', 'signpost', 'ring', 'willow', 'dead_tree'] },
  hills: { cover: [['forest', 2, 2, 7, ['great_oak', 'copse', 'gold_oak', 'copse']], ['hill', 3, 2, 8, ['long_hill', 'stone_hill', 'chalk_hill', 'long_hill']], ['farm', 2, 2, 26, ['scarecrow', 'haystacks']]], marks: ['windmill', 'haystacks', 'great_oak', 'beehives', 'windmill', 'signpost', 'gold_oak', 'haystacks', 'ring', 'great_oak'] },
  snow: { cover: [['forest', 2, 2, 6, ['pines', 'dead_grove', 'tall_pine', 'pines']], ['hill', 3, 2, 7, ['snow_hill']], ['mountain', 3, 2, 7, ['crag']]], marks: ['bones', 'candle_posts', 'lost_cart', 'dead_tree', 'cairn', 'candle_posts', 'dead_grove', 'cairn', 'dead_tree', 'candle_posts'] },
  drowned: { cover: [['forest', 2, 2, 8, ['dead_grove', 'willow', 'thicket', 'dead_tree']], ['shallows', 2, 2, 9, ['sunk_roof', 'wreck', 'sunk_roof']], ['water', 3, 2, 34, ['ferry', 'sunk_roof']], ['marsh', 2, 2, 12, ['chain_posts', 'dead_tree', 'toll_lamp']], ['hill', 3, 2, 8, ['marsh_hill']]], marks: ['stilt_hut', 'toll_lamp', 'chain_posts', 'stilt_hut', 'toll_lamp', 'dead_tree', 'standing_stones', 'toll_lamp'] },
  fair: { cover: [['forest', 2, 2, 7, ['great_oak', 'copse', 'gold_oak', 'copse']], ['hill', 3, 2, 8, ['long_hill', 'stone_hill', 'chalk_hill']], ['farm', 2, 2, 26, ['scarecrow', 'haystacks']]], near: ['stone', 4.5, ['lantern_rope', 'fair_stall', 'cloth_stall', 'fair_tent', 'parade_stall', 'lantern_rope', 'fair_stall', 'cloth_stall', 'lantern_rope', 'fair_tent', 'fair_stall', 'lantern_rope', 'parade_stall', 'cloth_stall', 'lantern_rope', 'fair_tent', 'fair_stall', 'lantern_rope', 'parade_stall', 'lantern_rope', 'cloth_stall', 'fair_tent', 'lantern_rope']], marks: ['great_oak', 'signpost', 'haystacks', 'ring', 'gold_oak'] },
  quarry: { room: 0, apart: 5, cover: [['stone', 2, 2, 9, ['headstones', 'cut_blocks']], ['stone', 2, 1, 12, ['headstones']], ['forest', 2, 2, 6, ['pines', 'dead_grove', 'tall_pine']], ['hill', 3, 2, 7, ['snow_hill']]], marks: ['quarry_crane', 'cut_blocks', 'stone_sledge', 'headstones', 'quarry_crane', 'cut_blocks', 'cairn', 'stone_sledge', 'cut_blocks', 'candle_posts', 'headstones', 'dead_tree', 'cut_blocks', 'quarry_crane'] },
  court: { cover: [['forest', 2, 2, 6, ['pines', 'dead_grove']], ['hill', 3, 2, 7, ['snow_hill']]], marks: [] },
};
/** One landmark drawn straight into a larger picture. */
export const drawLandmark = (S, id, x, y, k = 1) => { S.push(x, y, 0, k); ART[id](S); S.pop(); };
export const SCENERY_IDS = [...Object.keys(ART), ...COURT_IDS];
// Hills wear the colours of the hill tiles around them, darkest first.
const SLOPE = { marsh_hill: '2f3c2b 46573a 5f7444 7a8c4e a3ad66', snow_hill: '8390a6 aebaca d0d9de e4eaea ffffff', other: '4a3a22 686032 86804a 9c9a54 bdb868' };
export function renderScenery(id) {
  if (id.startsWith('court_')) return renderCourt(id);
  if (!Object.hasOwn(ART, id)) return null;
  const S = new Sculpt(64, 50), slope = id.endsWith('hill'); S.push(32, 46); ART[id](S); S.pop();
  if (!slope) S.outline();
  const bmp = S.bitmap();
  if (slope) { const c = (SLOPE[id] || SLOPE.other).split(' ').map((q) => pack(q)), ground = new Set([MAT.mosstuft, MAT.forest, id === 'snow_hill' ? MAT.shroud : -1]); bmp.px.forEach((q, i) => { if (q && ground.has(S.mat[i])) bmp.px[i] = c[Math.max(0, S.lev[i] - 1)]; }); } else if (id !== 'crag') {
    // A see-through shadow to the lower right.
    const w = id.includes('grove') || id.includes('copse') || id === 'thicket' || id === 'pines' ? 17 : 12;
    for (let y = 42 * bmp.density; y < bmp.h; y++) for (let x = 0; x < bmp.w; x++) if (!bmp.get(x, y) && ((x / bmp.density - 34) / w) ** 2 + ((y / bmp.density - 45.6) / 2.8) ** 2 < 1) bmp.set(x, y, 0x50140a0d);
  }
  return { bmp, ax: 32, ay: 46 };
}
/**
 * What to draw over the ground, back to front: [{ id, x, y }] in pixels at the foot of each piece.
 * `idAt(x, y)` gives the terrain id of a tile; `busy(x, y)` is true for roads and sites.
 */
export function planScenery({ theme, width, height, idAt, busy }) {
  const plan = PLAN[theme] || PLAN.marsh, used = new Set(), out = [], key = (x, y) => y * 1000 + x;
  const fits = (id, x, y, w, h, clear = 0) => { for (let j = -clear; j < h + clear; j++) for (let i = -clear; i < w + clear; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= width || Y >= height || busy(X, Y) || used.has(key(X, Y)) || idAt(X, Y) !== id) return false; } return true; };
  const place = (id, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add(key(x + i, y + j)); out.push({ id, x: (x + w / 2) * 16, y: (y + h) * 16 - 2 }); };
  const order = []; for (let y = 1; y < height; y++) for (let x = 0; x < width; x++) order.push([hash2(x, y, 71), x, y]); order.sort((a, b) => a[0] - b[0]);
  for (const [terrain, w, h, per, ids] of plan.cover) {
    let left = 0; for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) left += idAt(x, y) === terrain; left = Math.round(left / per);
    for (const [, x, y] of order) { if (!left) break; const id = ids[left % ids.length]; if (fits(terrain, x, y, w, h) && !(terrain === 'farm' && out.some((o) => o.id === id && Math.hypot(o.x / 16 - x, o.y / 16 - y) < 9))) { place(id, x, y, w, h); left--; } }
  }
  const open = theme === 'snow' || theme === 'quarry' ? 'snow' : theme === 'court' ? 'stone' : 'plain', marks = [];
  if (plan.near) { // things that keep close to one kind of ground, like stalls to a market
    const [terrain, reach, ids] = plan.near, home = order.filter(([, x, y]) => idAt(x, y) === terrain), close = order.filter(([, x, y]) => home.some(([, a, b]) => Math.hypot(a - x, b - y) < reach));
    for (const id of ids) { const spot = close.find(([, x, y]) => (idAt(x, y) === 'plain' || idAt(x, y) === terrain) && fits(idAt(x, y), x, y, 2, 2)); if (!spot) break; place(id, spot[1], spot[2], 2, 2); }
  }
  for (const id of plan.marks) {
    const spot = order.find(([, x, y]) => (idAt(x, y) === open || idAt(x, y) === 'plain') && fits(idAt(x, y), x, y, 2, 2, plan.room ?? 1) && marks.every(([a, b]) => Math.hypot(a - x, b - y) > (plan.apart ?? 6))); if (!spot) break;
    marks.push([spot[1], spot[2]]); place(id, spot[1], spot[2], 2, 2);
  }
  out.sort((a, b) => a.y - b.y);
  return theme === 'court' ? [...out, ...planCourt({ width, height, idAt, busy })] : out;
}
