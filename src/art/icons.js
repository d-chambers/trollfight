// 16x16 icons (sites are 34x32). Origin is the centre; light from the upper left, same ramps as the sprites.
import { Sculpt } from './raster.js';
import { shroom, tufts } from './dress.js';

const D = Math.PI / 4, no = { shade: false };
const tilt = (s, fn, a = D) => s.at(-0.5, 0.5, a, fn);
const blade = (ramp, w, len, tip = 2, hilt = 'brass', grip = 'leather') => (s) => tilt(s, (q) => {
  q.part(ramp, (r) => r.poly([[-w, 3], [w, 3], [w, -len + tip], [0, -len - 1], [-w, -len + tip]], { bevel: 1.2 }), no);
  q.part(hilt, (r) => r.limb(-2.8, 3.4, 0.9, 2.8, 3.4, 0.9), no); q.part(grip, (r) => r.limb(0, 4.6, 0.9, 0, 7, 0.9), no); q.dot(0, 7, hilt, 5);
});
const hammer = (head, k = 1) => (s) => tilt(s, (q) => { q.part('wood', (r) => r.limb(0, 8, 0.9, 0, -4, 0.9), no); q.part(head, (r) => r.poly([[-5 * k, -7], [5 * k, -7], [5 * k, -2], [-5 * k, -2]], { bevel: 1.6 }), no); q.line(-3 * k, -6, -3 * k, -3, 'iron', 1).line(3 * k, -6, 3 * k, -3, 'iron', 1); });
/** A stonecutter's maul: an iron-bound block, one end worn round, on a handle mended with cord. */
const maul = (s) => tilt(s, (q) => {
  q.part('wood', (r) => r.limb(0, 9, 1.2, 0, -3, 1.2), no); for (const y of [2, 4]) q.line(-1.4, y, 1.4, y - 1, 'linen', 5);
  q.part('stone', (r) => { r.poly([[-7.4, -8], [4, -8], [4, -0.6], [-7.4, -0.6]], { bevel: 1.8 }); r.ball(4, -4.3, 2.6, 3.8); }, { bias: 0.1 });
  for (const x of [-4.6, 2.4]) q.part('iron', (r) => r.limb(x, -7.6, 0.8, x, -1, 0.8), no); q.dots([[-7, -7], [-7, -8]], 'dark', 1);
});
const bow = (ramp, dot) => (s) => tilt(s, (q) => { q.line(-1, -7, -1, 7, 'linen', 5); q.part(ramp, (r) => r.chain([[-1, -8, 0.8], [2.4, -5, 1.1], [4, 0, 1.3], [2.4, 5, 1.1], [-1, 8, 0.8]]), no); if (dot) q.dots([[2, -5], [4, 1], [2, 5]], dot, 5); q.line(-4, 0, 6, 0, 'wood', 4).dots([[6, 0], [7, 0]], 'steel', 5); }, -D);
const staff = (top, o = {}) => (s) => tilt(s, (q) => { q.part('wood', (r) => r.chain([[0, 9, 0.8], [0.6, 2, 0.9], [0, -3, 1]]), no); if (o.fork) q.part('wood', (r) => { r.limb(0, -3, 0.9, -2.6, -6, 0.7); r.limb(0, -3, 0.9, 2.6, -6, 0.7); }, no); if (top) q.part(top, (r) => r.ball(0, -5.6, 2.7), no); if (top) q.dot(-1, -7, top, 5); if (o.leaf) q.dots([[2, 0], [3, -1], [-2, -2], [-3, -3], [1, -5], [-1, -6], [2, -6]], 'sap', 4); });
const ladle = (bowl, handle) => (s) => tilt(s, (q) => { q.part(handle, (r) => r.limb(0, 8, 0.9, 0, -2, 0.9), no); q.part(bowl, (r) => r.ball(0.6, -4.6, 3.8, 3.4), no); q.part(bowl, (r) => r.ball(0.6, -5.2, 2.6, 1.7), { ...no, line: false, flat: 1 }); q.dots([[-2, -5]], bowl, 5); });
const claw = (ramp) => (s) => { s.part(ramp, (q) => q.limb(-4, 3, 3, 4, 3, 3), no); for (const x of [-5, -2, 1, 4]) s.part(ramp, (q) => q.ball(x + 0.5, -1.4, 1.9), no); s.line(-5, 3, 5, 3, ramp, 1).line(-5, 5, 5, 5, ramp, 2); };
const robe = (ramp, trim) => (s) => { s.part(ramp, (q) => q.poly([[-3, -7], [3, -7], [7.4, -2], [5, 0.6], [4, -0.6], [5, 7], [-5, 7], [-4, -0.6], [-5, 0.6], [-7.4, -2]], { bevel: 2.6 })); s.line(0, -5, 0, 6, ramp, 1).dots([[-1, -7], [0, -6], [1, -7]], trim, 5).line(-4, 6, 4, 6, trim, 4, { over: true }); };
const armour = (ramp, trim) => (s) => { s.part(ramp, (q) => q.poly([[-6, -6], [-2, -5], [2, -5], [6, -6], [7, -1], [5, 0], [4, 7], [-4, 7], [-5, 0], [-7, -1]], { bevel: 2.6 })); s.line(0, -3, 0, 6, ramp, 5).line(-4, 2, 4, 2, ramp, 1, { over: true }).dots([[-5, -4], [4, -4]], trim, 5); };
const shield = (ramp, rim, round) => (s) => { s.part(rim, (q) => (round ? q.ball(0, 0, 7.4) : q.poly([[-6.6, -7], [6.6, -7], [6, 2], [0, 8], [-6, 2]], { bevel: 1.4 }))); s.part(ramp, (q) => (round ? q.ball(0, 0, 5.8) : q.poly([[-5, -5.6], [5, -5.6], [4.6, 1.4], [0, 6], [-4.6, 1.4]], { bevel: 2.4 })), no); s.part(rim, (q) => q.ball(0, -0.5, 1.8), no); };
const bead = (ramp) => (s) => { s.line(-6, -7, -2, -3, 'leather', 4).line(5, -7, 2, -3, 'leather', 4); s.part(ramp, (q) => q.ball(0, 1.6, 5.2), no); s.part(ramp, (q) => q.ball(-1, 0.6, 3), { ...no, line: false, flat: 4 }); s.dots([[-3, -1], [-2, -1], [-3, 0]], ramp, 5); };
const flame = (s, k = 1) => { s.part('fire', (q) => { q.ball(0, 3, 4.6 * k, 4 * k); q.poly([[-4.4 * k, 3], [-3, -3], [-1, -1], [0.6, -8 * k], [3.4, -2], [4.6 * k, 3]], { bevel: 2 }); }, { flat: 3 }); s.part('fire', (q) => { q.ball(0, 4, 2.8 * k); q.poly([[-2.6 * k, 4], [0, -3 * k], [2.6 * k, 4]], { bevel: 1 }); }, { ...no, line: false, flat: 4 }); s.part('fire', (q) => q.ball(0, 5, 1.5 * k, 2 * k), { ...no, line: false, flat: 5 }); };
const bolt = (ramp) => (s) => { s.part(ramp, (q) => q.poly([[1, -8], [-4.6, 1], [-0.6, 1], [-2.6, 8], [5, -2], [1, -2], [4.4, -8]], { bevel: 1.2 }), { flat: 4 }); s.line(1, -6, -2, 0, ramp, 5).line(1, 0, -1, 4, ramp, 5); };
const flake = (s) => { for (let i = 0; i < 3; i++) s.at(0, 0, (i * Math.PI) / 3, (q) => q.part('frost', (r) => { r.limb(0, -6.6, 0.8, 0, 6.6, 0.8); r.limb(0, -4, 0.7, -2, -6, 0.6); r.limb(0, -4, 0.7, 2, -6, 0.6); r.limb(0, 4, 0.7, -2, 6, 0.6); r.limb(0, 4, 0.7, 2, 6, 0.6); }, { ...no, line: false, min: 4 })); s.dot(0, 0, 'frost', 5); };
const rays = (ramp, r) => (s) => { for (let i = 0; i < 8; i++) { const a = i * D; s.part(ramp, (q) => q.limb(Math.sin(a) * (r + 1.4), Math.cos(a) * (r + 1.4), 0.8, Math.sin(a) * (r + (i % 2 ? 2.6 : 4)), Math.cos(a) * (r + (i % 2 ? 2.6 : 4)), 0.5), { ...no, flat: 4 }); } s.part(ramp, (q) => q.ball(0, 0, r), { min: 3 }); s.dot(-1, -2, ramp, 5); };
const moon = (ramp) => (s) => { s.part(ramp, (q) => q.ball(0, 0, 6.8), { min: 3 }); s.part('dark', (q) => q.ball(3, -1.6, 5.4), { ...no, flat: 1 }); };
const heart = (ramp) => (s) => { s.part(ramp, (q) => { q.ball(-3, -2, 3.8); q.ball(3, -2, 3.8); q.poly([[-6.4, -0.6], [6.4, -0.6], [0, 7]], { bevel: 3 }); }); s.dots([[-4, -4], [-3, -4], [-5, -3]], ramp, 5); };
const coin = (s, x = 0, y = 0, r = 5.6, ramp = 'gold') => { s.part(ramp, (q) => q.ball(x, y, r, r), { min: 2 }); s.part(ramp, (q) => q.ball(x, y, r - 1.6, r - 1.6), { ...no, line: false, flat: 3 }); s.line(x, y - 2, x, y + 2, ramp, 1).dots([[x - 2, y - 2], [x - 1, y - 3]], ramp, 5); };
const arm = (s) => { s.part('moss', (q) => { q.chain([[-5, 6, 2.6], [-4, -1, 2.6], [1, 3, 2.6]]); q.ball(-3, -4, 2.8); q.ball(2.6, 2, 3.2, 2.8); }); s.dots([[-4, -6], [2, 0]], 'moss', 5).line(-5, -3, -2, -3, 'moss', 1); };
const arrow = (ramp, a) => (s) => s.at(0, 0, a, (q) => q.part(ramp, (r) => r.poly([[0, -7], [6, 0], [2.4, 0], [2.4, 7], [-2.4, 7], [-2.4, 0], [-6, 0]], { bevel: 1.6 })));
const bars = (s, xs) => { for (const [x, h] of xs) s.part('linen', (q) => q.poly([[x - 1.6, -h], [x + 1.6, -h], [x + 1.6, h], [x - 1.6, h]], { bevel: 1 })); };
const tri = (s, x) => s.part('linen', (q) => q.poly([[x - 3, -5.5], [x + 4, 0], [x - 3, 5.5]], { bevel: 1.4 }));
const bottle = (fill) => (s) => { s.part('teal', (q) => { q.ball(0, 2.6, 5, 4.8); q.limb(0, -5, 1.8, 0, -1, 1.8); }); s.part(fill, (q) => q.ball(0, 3.4, 3.8, 3.4), { ...no, line: false }); s.part('wood', (q) => q.limb(-0.6, -6.6, 1.5, 0.6, -6.6, 1.5), no); s.dots([[-3, 1], [-3, 2]], 'teal', 5); };
const skull = (s, k = 1) => { s.part('bone', (q) => { q.ball(0, -1.4, 6 * k, 5.4 * k); q.limb(-2 * k, 4 * k, 2 * k, 2 * k, 4 * k, 2 * k); }); s.dots([[-3, -1], [-2, -1], [-3, 0], [-2, 0], [2, -1], [3, -1], [2, 0], [3, 0], [0, 2]], 'dark', 0).line(-2, 5, 2, 5, 'bone', 1).dots([[-1, 4], [1, 4]], 'bone', 1); };
const zed = (s) => s.grid(['..........bbbb..', '............b...', '...........b....', '....aaaaa.bbbb..', '.......a........', '......a.........', '.....a..........', '....aaaaa.......', 'cccccc..........', '....c...........', '...c............', '..c.............', '.c..............', 'cccccc..........'], -7, -7, { a: ['frost', 4], b: ['frost', 3], c: ['frost', 5] });
const boot = (s) => { s.part('leather', (q) => { q.limb(-2, -6, 2.4, -2, 2, 2.4); q.limb(-2, 4, 2.6, 4, 4.4, 2.2); }); s.line(-4, 7, 6, 7, 'wood', 2).line(-4, -5, 0, -5, 'leather', 5); s.part('linen', (q) => q.poly([[-3, -3], [-8, -6], [-7, -2], [-8, 0], [-4, 1]], { bevel: 1 })); };
const turnip = (s) => { tufts(s, 'forest', [[-1, -3, -0.5, 5, 1.2], [0, -3, 0, 6, 1.3], [1, -3, 0.5, 5, 1.2]]); s.part('turnip', (q) => { q.ball(0, 1.4, 6, 4.8); q.poly([[-2, 5], [0, 9], [2, 5]], { bevel: 1 }); }); s.part('linen', (q) => q.poly([[-5, 3], [5, 3], [2, 6], [0, 8], [-2, 6]], { bevel: 1.6 }), { ...no, line: false }); };
const flag = (ramp) => (s) => { s.part('wood', (q) => q.limb(-5, 7, 0.9, -5, -7, 0.9), no); s.part(ramp, (q) => q.poly([[-4, -7], [6, -6], [4, -3], [7, 0.6], [-4, 1]], { bevel: 1.6 })); s.dots([[-1, -4], [1, -4], [-1, -3], [1, -3]], 'mustard', 5); };
const star = (s) => { const p = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 3 : 7.4; p.push([Math.sin(a) * r, -Math.cos(a) * r]); } s.part('gold', (q) => q.poly(p, { bevel: 2 })); s.dot(-1, -2, 'gold', 5); };

const ICONS = {
  // Weapons
  old_cleaver: (s) => tilt(s, (q) => { q.part('iron', (r) => r.poly([[-1.6, 2], [-1.6, -7], [4, -7], [4.6, 0], [2, 2]], { bevel: 1.2 }), no); q.part('leather', (r) => r.limb(0, 4, 1, 0, 8, 1), no); q.dot(2, -5, 'dark', 1); }),
  bridge_iron: hammer('iron', 0.9), yew_sling: (s) => { s.part('wood', (q) => { q.limb(0, 8, 1.2, 0, 1, 1.2); q.chain([[0, 1, 1.2], [-4, -2, 1.1], [-4, -6, 1]]); q.chain([[0, 1, 1.2], [4, -2, 1.1], [4, -6, 1]]); }); s.line(-4, -6, 0, -3, 'leather', 4).line(4, -6, 0, -3, 'leather', 4); s.part('stone', (q) => q.ball(0, -3, 2), no); },
  ash_staff: staff(null, { fork: 1 }), good_ladle: ladle('iron', 'wood'), knuckle_rags: claw('linen'),
  hill_axe: (s) => tilt(s, (q) => { q.part('wood', (r) => r.limb(0, 9, 0.9, 0, -6, 0.9), no); q.part('steel', (r) => r.poly([[0, -6], [4, -8], [7, -3], [4, 1], [0, -1]], { bevel: 1.4 }), no); }),
  pier_hammer: hammer('steel', 1.1), thorn_bow: bow('forest', 'mushroom'), willow_staff: staff(null, { fork: 1, leaf: 1 }), silver_ladle: ladle('steel', 'steel'), iron_knuckles: claw('iron'),
  ember_staff: staff('fire'), sky_staff: staff('storm', { fork: 1 }), pier_maul: hammer('stone', 1.35), orlas_maul: maul, causeway_blade: blade('steel', 1.8, 8), moon_bow: bow('frost', 'shroud'),
  star_staff: (s) => { staff(null)(s); s.at(4, -4, 0, star, 0.55); }, grandmothers_ladle: ladle('gold', 'gold'), hearth_blade: blade('fire', 1.8, 8, 3, 'gold'),
  sextons_spade: (s) => tilt(s, (q) => { q.part('wood', (r) => { r.limb(0, 8, 0.8, 0, 0, 0.8); r.limb(-2.4, 8, 0.9, 2.4, 8, 0.9); }, no); q.part('steel', (r) => r.poly([[-3, 1], [3, 1], [3, -5], [0, -9], [-3, -5]], { bevel: 1.6 }), no); q.line(0, 0, 0, -3, 'iron', 1); }),
  // Armour, shields, charms
  thick_shawl: (s) => { s.part('russet', (q) => q.poly([[-7, -4], [0, -7], [7, -4], [5, 3], [0, 7], [-5, 3]], { bevel: 3 })); for (let i = -4; i <= 4; i += 2) s.dot(i, 5 - Math.abs(i) * 0.7, 'mustard', 5); s.line(0, -6, 0, 3, 'russet', 1); },
  long_stilts: (s) => tilt(s, (q) => { for (const x of [-2.6, 2.6]) { q.part('linen', (r) => r.limb(x, 8, 0.9, x, -8, 0.9), no); for (const y of [5, 0, -6]) q.part('russet', (r) => r.limb(x, y, 1, x, y + 1.6, 1), no); q.part('wood', (r) => r.limb(x, -2, 1, x + 2.6, -2, 1), no); } }),
  oilskin: robe('mustard', 'leather'), moss_robe: robe('mosstuft', 'mushroom'), quilted_coat: (s) => { robe('indigo', 'linen')(s); for (const [x, y] of [[-3, -2], [2, -2], [-3, 2], [2, 2]]) s.dots([[x, y], [x + 1, y + 1]], 'indigo', 5); },
  chain_apron: (s) => { armour('iron', 'leather')(s); for (let y = -2; y < 6; y += 2) for (let x = -3; x < 4; x += 2) s.dot(x + ((y / 2) & 1), y, 'iron', 1); }, snow_cloak: robe('shroud', 'frost'), pier_plate: armour('steel', 'brass'),
  pot_lid: (s) => { shield('iron', 'steel', true)(s); s.part('wood', (q) => q.limb(-1.6, -0.6, 1.2, 1.6, -0.6, 1.2), no); }, toll_shield: (s) => { shield('wood', 'iron')(s); s.line(-3, 2, 3, 2, 'linen', 5).line(-3, -4, 3, -4, 'linen', 5); }, gate_shield: (s) => { shield('iron', 'brass')(s); s.line(-3, -5, -3, 2, 'iron', 1).line(3, -5, 3, 2, 'iron', 1); },
  ember_bead: bead('fire'), rime_bead: bead('frost'), sky_bead: bead('storm'), clay_bead: bead('earth'), lucky_penny: (s) => coin(s, 0, 0, 5.8, 'mushroom'),
  warm_scarf: (s) => { s.part('mushroom', (q) => { q.chain([[-5, -3, 2.2], [0, -1, 2.4], [5, -3, 2.2], [0, -5, 2], [-5, -3, 2]]); q.chain([[2, 0, 2.2], [3, 6, 2]]); }); s.line(1, 4, 5, 4, 'linen', 5).dots([[2, 7], [4, 7]], 'linen', 4); },
  hearth_charm: (s) => { s.line(-4, -7, 0, -2, 'iron', 4).line(4, -7, 0, -2, 'iron', 4); s.at(0, 2, 0, (q) => flame(q, 0.8)); s.line(-4, 5, 4, 5, 'iron', 4); },
  pale_ribbon: (s) => s.part('shroud', (q) => { q.chain([[-6, -4, 1.6], [0, -6, 1.7], [5, -2, 1.7], [0, 1, 1.7], [-4, 4, 1.6], [3, 7, 1.2]]); }), saddle_bells: (s) => { s.part('leather', (q) => q.limb(-6, -5, 1.4, 6, -5, 1.4)); for (const x of [-4.4, 0.4, 5]) { s.part('brass', (q) => q.ball(x, 0.6 + (x > -1 && x < 2 ? 2 : 0), 2.8), no); s.dot(x, 2 + (x > -1 && x < 2 ? 2 : 0), 'dark', 0); } },
  iron_harness: (s) => { s.part('leather', (q) => { q.limb(-6, -6, 1.4, 5, 6, 1.4); q.limb(6, -6, 1.4, -5, 6, 1.4); }); s.part('iron', (q) => q.ball(0, 0, 3.8), no); s.part('dark', (q) => q.ball(0, 0, 1.8), { ...no, flat: 1 }); for (const [x, y] of [[-6, -6], [5, -6], [-5, 5], [5, 5]]) s.dot(x, y, 'iron', 5); },
  // Consumables and keepsakes
  soup_flask: bottle('mustard'),
  second_helping: (s) => { s.part('linen', (q) => q.poly([[-7, 0], [7, 0], [4, 6], [-4, 6]], { bevel: 2.4 })); s.part('mustard', (q) => q.ball(0, 0, 6, 2), no); s.dots([[-2, 0], [2, -1]], 'mushroom', 4).dots([[0, 0]], 'forest', 4); for (const [x, y] of [[-3, -4], [-4, -6], [1, -4], [2, -6], [1, -8]]) s.raw(...s.pt(x, y), s.id('shroud'), 5, 1); },
  sharp_onion: (s) => { s.part('mustard', (q) => { q.ball(0, 2, 6, 5); q.poly([[-3, -2], [0, -8], [3, -2]], { bevel: 2 }); }); s.line(-2, -1, -3, 5, 'mustard', 2).line(2, -1, 3, 5, 'mustard', 2).line(0, -4, 0, 6, 'mustard', 2); s.dots([[-2, 7], [0, 7], [2, 7]], 'linen', 4); },
  honest_bread: (s) => { s.part('leather', (q) => q.ball(0, 1, 7.4, 5)); for (const x of [-4, 0, 4]) s.line(x - 1, -2, x + 1, 1, 'linen', 5); }, bitter_root: (s) => { s.part('wood', (q) => { q.chain([[1, -4, 2.4], [-1, 1, 2.2], [1, 7, 0.7]]); q.chain([[-1, 1, 1.4], [-5, 5, 0.6]]); q.chain([[1, 0, 1.4], [5, 3, 0.6]]); }); tufts(s, 'shadow', [[1, -5, -0.5, 4, 1.2], [1, -5, 0.5, 4, 1.2]]); },
  songbook: (s) => { s.part('russet', (q) => q.poly([[-6, -7], [5, -7], [5, 7], [-6, 7]], { bevel: 1.6 })); s.part('linen', (q) => q.poly([[4, -5], [6.4, -5], [6.4, 6], [4, 6]], { bevel: 1 }), no); s.line(1, -4, 1, 2, 'gold', 5).line(1, -4, 3, -3, 'gold', 5).dots([[0, 2], [-1, 2], [0, 3], [-1, 3]], 'gold', 5); },
  four_leaf_nettle: (s) => { s.line(0, 1, 1, 8, 'forest', 3); for (let i = 0; i < 4; i++) s.at(0, -1, i * Math.PI / 2 + D, (q) => { q.part('mosstuft', (r) => r.poly([[0, 0], [-2.6, -3], [0, -7], [2.6, -3]], { bevel: 1.4 }), no); q.line(0, -1, 0, -4, 'mosstuft', 2); }); }, giant_turnip: turnip,
  chalk_slate: (s) => { s.part('wood', (q) => q.poly([[-7, -6], [7, -6], [7, 6], [-7, 6]], { bevel: 1.2 })); s.part('ash', (q) => q.poly([[-5.4, -4.4], [5.4, -4.4], [5.4, 4.4], [-5.4, 4.4]], { bevel: 1 }), { ...no, flat: 1 }); s.line(-4, 2, -2, -2, 'shroud', 5).line(-2, -2, 0, 2, 'shroud', 5).line(-3, 0, -1, 0, 'shroud', 5).line(2, -1, 4, -1, 'shroud', 4).line(2, 1, 4, 1, 'shroud', 4); },
  grave_ribbon: (s) => s.part('dark', (q) => { q.poly([[-7, -5], [0, 0], [-7, 4]], { bevel: 1.6 }); q.poly([[7, -5], [0, 0], [7, 4]], { bevel: 1.6 }); q.ball(0, 0, 2.2, 2.2, 0, 3); q.limb(0, 0, 1.4, -3, 7, 1); q.limb(0, 0, 1.4, 3, 7, 1); }, { min: 3 }), old_banner: flag('russet'),
  // Elements
  physical: (s) => { blade('steel', 1.4, 7, 2)(s); }, fire: (s) => flame(s), frost: flake, storm: bolt('gold'), earth: (s) => { s.part('earth', (q) => q.poly([[-7, 6], [-4, -2], [0, -7], [4, -1], [7, 6]], { bevel: 2.6 })); s.part('mosstuft', (q) => q.poly([[-4, -2], [0, -7], [4, -1], [1, 0], [-1, -2]], { bevel: 1.4 }), { ...no, line: false }); s.line(1, 1, -1, 5, 'earth', 1); }, light: rays('light', 3.6), dark: moon('shadow'),
  // Stats
  hp: heart('blood'), str: arm, vit: (s) => shield('russet', 'iron')(s), int: (s) => { s.part('linen', (q) => { q.poly([[-7.4, -4], [0, -2.6], [0, 6], [-7.4, 4]], { bevel: 1.4 }); q.poly([[7.4, -4], [0, -2.6], [0, 6], [7.4, 4]], { bevel: 1.4, tilt: [0.2, 0] }); }); for (const y of [-1, 1, 3]) s.line(-6, y - 0.6, -2, y, 'ash', 2).line(2, y, 6, y - 0.6, 'ash', 2); }, men: (s) => { s.part('shroud', (q) => q.ball(0, 0, 7.4, 4.4)); s.part('indigo', (q) => q.ball(0, 0, 3.2), no); s.dots([[0, 0], [1, 0], [0, 1], [1, 1]], 'dark', 0).dot(-1, -1, 'shroud', 5); }, agi: boot, dex: (s) => { s.part('shroud', (q) => q.ball(0, 0, 7)); s.part('blood', (q) => q.ball(0, 0, 5), { ...no, line: false }); s.part('shroud', (q) => q.ball(0, 0, 3), { ...no, line: false }); s.dots([[0, 0], [-1, 0], [0, -1], [-1, -1]], 'blood', 3); },
  luck: (s) => ICONS.four_leaf_nettle(s), charisma: (s) => { s.part('leather', (q) => q.chain([[-6, 4, 1.4], [-1, 1, 2], [4, -3, 3.4]])); s.part('dark', (q) => q.ball(5.4, -4, 2.2, 3, 0.6), { ...no, flat: 1 }); s.line(-6, 4, -4, 3, 'brass', 5); }, alignment: (s) => { s.part('light', (q) => q.ball(0, 0, 7)); s.part('shadow', (q) => { q.poly([[0, -7], [6, -4], [7, 0], [6, 4], [0, 7]], { bevel: 1 }); }, { ...no, line: false, max: 3 }); }, reputation: (s) => { star(s); }, exp: arrow('gold', 0), level: arrow('mosstuft', 0),
  gold: (s) => { coin(s, 2.6, 2.6, 4.6); coin(s, -2.6, -1.4, 4.6); }, upkeep: (s) => ICONS.honest_bread(s), time: (s) => { s.part('wood', (q) => { q.limb(-5, -7, 1, 5, -7, 1); q.limb(-5, 7, 1, 5, 7, 1); }); s.part('frost', (q) => q.poly([[-4, -6], [4, -6], [0.8, 0], [4, 6], [-4, 6], [-0.8, 0]], { bevel: 1.6 }), no); s.dots([[-1, -3], [0, -3], [1, -3], [0, -2], [-2, 5], [-1, 5], [0, 5], [1, 5], [2, 5], [0, 4], [-1, 4], [1, 4]], 'gold', 4); },
  day: rays('gold', 3.8), night: moon('frost'),
  // Statuses
  poison: bottle('sap'), sleep: zed, stun: (s) => { s.at(-3, 1, 0.2, star, 0.6); s.at(4, -3, -0.2, star, 0.5); s.at(4, 5, 0.4, star, 0.4); }, charm: heart('turnip'), weaken: arrow('turnip', Math.PI), shielded: shield('light', 'gold'), inspired: arrow('fire', 0),
  // Kinds of action
  melee: (s) => { s.at(0, 0, 0, blade('steel', 1.3, 7)); s.at(0, 0, -Math.PI / 2, blade('steel', 1.3, 7)); }, ranged: bow('wood'), magic: (s) => { staff('shadow')(s); }, heal: (s) => s.part('mosstuft', (q) => q.poly([[-2.4, -7], [2.4, -7], [2.4, -2.4], [7, -2.4], [7, 2.4], [2.4, 2.4], [2.4, 7], [-2.4, 7], [-2.4, 2.4], [-7, 2.4], [-7, -2.4], [-2.4, -2.4]], { bevel: 1.6 })), status: (s) => { s.part('shadow', (q) => q.chain([[0, 0, 1.2], [2, -1, 1.2], [1, -4, 1.3], [-4, -2, 1.4], [-3, 4, 1.4], [4, 5, 1.2], [6.4, 0, 0.8]]), { min: 3 }); }, buff: arrow('fire', 0), raise: (s) => { s.part('wax', (q) => q.limb(0, 7, 2, 0, 0, 2)); s.at(0, -4, 0, (q) => flame(q, 0.5)); },
  // Tactics
  best: rays('light', 3), strong: arm, weak: skull, leader: (s) => ICONS.crown(s), crown: (s) => { s.part('gold', (q) => q.poly([[-7, -4], [-3, 0], [0, -7], [3, 0], [7, -4], [6, 6], [-6, 6]], { bevel: 1.8 })); s.dots([[0, 3], [-4, 3], [3, 3]], 'blood', 4); },
  // Interface
  shop: (s) => { s.part('leather', (q) => { q.ball(0, 2.4, 6.4, 5.4); q.limb(-2, -4, 1.6, 2, -4, 1.6); }); s.line(-3, -3, 3, -3, 'mustard', 5); s.line(0, 1, 0, 5, 'gold', 5).line(-2, 3, 2, 3, 'gold', 4); }, delete: (s) => { s.part('blood', (q) => { q.limb(-5, -5, 1.6, 5, 5, 1.6); q.limb(5, -5, 1.6, -5, 5, 1.6); }, { min: 3 }); }, army: (s) => { flag('russet')(s); }, camp: (s) => { s.part('linen', (q) => q.poly([[-8, 6], [0, -6], [8, 6]], { bevel: 2 })); s.part('dark', (q) => q.poly([[-2.4, 6], [0, 0], [2.4, 6]], { bevel: 1 }), { ...no, flat: 1 }); }, cards: (s) => { s.at(-2, 0, -0.25, (q) => q.part('indigo', (r) => r.poly([[-4, -6], [3, -6], [3, 5], [-4, 5]], { bevel: 1.2 }))); s.at(2, 1, 0.2, (q) => { q.part('linen', (r) => r.poly([[-4, -6], [3, -6], [3, 5], [-4, 5]], { bevel: 1.2 })); q.at(-0.5, -0.5, 0, star, 0.45); }); },
  save: (s) => { ICONS.songbook(s); }, options: (s) => { for (let i = 0; i < 8; i++) s.at(0, 0, i * D, (q) => q.part('iron', (r) => r.limb(0, -5, 1.3, 0, -6.6, 1.2), no)); s.part('iron', (q) => q.ball(0, 0, 5.4)); s.part('dark', (q) => q.ball(0, 0, 2.2), { ...no, flat: 1 }); }, help: (s) => { s.part('indigo', (q) => q.ball(0, 0, 7.4)); s.line(-2, -3, 0, -5, 'linen', 5).line(1, -5, 2, -3, 'linen', 5).line(2, -2, 0, 0, 'linen', 5).dots([[0, 1], [0, 4]], 'linen', 5); }, lock: (s) => { s.part('iron', (q) => q.chain([[-3.4, 0, 1.2], [-3.4, -4, 1.2], [0, -6.4, 1.2], [3.4, -4, 1.2], [3.4, 0, 1.2]])); s.part('brass', (q) => q.poly([[-6, 0], [6, 0], [6, 7], [-6, 7]], { bevel: 1.8 })); s.line(0, 3, 0, 5, 'dark', 0); }, check: (s) => s.part('mosstuft', (q) => q.chain([[-6, 0, 1.6], [-2, 5, 1.7], [6, -5, 1.6]]), { min: 3 }), warning: (s) => { s.part('mustard', (q) => q.poly([[0, -8], [8, 6], [-8, 6]], { bevel: 1.8 })); s.line(0, -3, 0, 1, 'dark', 0).line(1, -3, 1, 1, 'dark', 0).dots([[0, 3], [1, 3]], 'dark', 0); },
  pause: (s) => bars(s, [[-3, 6], [3, 6]]), play: (s) => tri(s, 0), fast: (s) => { tri(s, -3); tri(s, 3); }, faster: (s) => { tri(s, -5); tri(s, 0); tri(s, 5); }, retreat: arrow('linen', -Math.PI / 2), move: boot, deploy: flag('teal'), recall: (s) => ICONS.camp(s), music: (s) => { s.part('gold', (q) => { q.limb(3, -7, 0.9, 3, 4, 0.9); q.limb(-4, -5, 0.9, -4, 5, 0.9); q.limb(-4, -5.4, 1.3, 3, -7, 1.3); q.ball(1.4, 4.6, 2.4, 1.9); q.ball(-5.4, 5.6, 2.4, 1.9); }); }, sound: (s) => { s.part('linen', (q) => q.poly([[-7, -2.4], [-4, -2.4], [0, -6.6], [0, 6.6], [-4, 2.4], [-7, 2.4]], { bevel: 1.4 })); s.line(3, -3, 4, 0, 'linen', 4).line(4, 0, 3, 3, 'linen', 4).line(5, -6, 7, 0, 'linen', 3).line(7, 0, 5, 6, 'linen', 3); },
  weapon: (s) => ICONS.causeway_blade(s), armor: (s) => ICONS.pier_plate(s), shield: (s) => ICONS.toll_shield(s), accessory: (s) => ICONS.rime_bead(s), skull: (s) => skull(s), soup: (s) => ICONS.second_helping(s), penny: (s) => ICONS.lucky_penny(s), mushroom: (s) => shroom(s, 0, -1, 6),
  // Movement
  foot: boot, heavy: (s) => ICONS.pier_plate(s), forest: (s) => { s.part('wood', (q) => q.limb(0, 7, 1.4, 0, 2, 1.4)); s.part('forest', (q) => { q.ball(0, -2, 6, 5); q.ball(-2, -4, 3.6); }); }, water: (s) => { s.part('frost', (q) => { q.ball(0, 2.4, 5, 5); q.poly([[-4.4, 0.6], [0, -8], [4.4, 0.6]], { bevel: 2.4 }); }); s.dots([[-2, 2], [-2, 3]], 'frost', 5); }, snow: flake, mountain: (s) => { s.part('stone', (q) => { q.poly([[-8, 6], [-1, -7], [1, 6]], { bevel: 1.4, tilt: [-0.4, -0.2] }); q.poly([[-1, -7], [8, 6], [1, 6]], { bevel: 1, tilt: [0.6, 0] }); }); s.dots([[-1, -6], [-1, -5], [-2, -4], [0, -5], [0, -4]], 'shroud', 5); }, air: (s) => s.part('indigo', (q) => { q.chain([[6, -5, 1.4], [0, -3, 2.4], [-5, 1, 1.6]]); for (const [x, y] of [[5, 0], [2.4, 2.4], [-1, 4], [-4, 5]]) q.limb(x - 1, -3, 1.4, x, y, 1); }),
};
// Pointers: hotspot at the top left of the 16x16 frame, except cursor_target (centre).
const CURSORS = {
  cursor: (s) => s.grid(['abb.............', 'bccb............', '.bccb...........', '..bccb..........', '...bccbbb.......', '...bcccccbb.....', '..bbccccdccb....', '.bccccccddcb....', '.bccccccccddb...', '..bccccccccdb...', '...bbcccccddee..', '.....bbdddeefe..', '.......beeffe...', '.........eee....'], -8, -8, { a: ['bone', 5], b: ['moss', 1], c: ['moss', 4], d: ['moss', 3], e: ['russet', 1], f: ['russet', 4] }),
  cursor_target: (s) => { for (let i = 0; i < 4; i++) s.at(0, 0, i * Math.PI / 2, (q) => q.part('gold', (r) => r.poly([[-2, -7.6], [2, -7.6], [0, -2.6]], { bevel: 1 }))); },
};

const OWNER = { neutral: { roof: 'leather', wall: 'linen', flag: 'linen', base: 'earth' }, player: { roof: 'russet', wall: 'linen', flag: 'mustard', base: 'mosstuft' }, enemy: { roof: 'ash', wall: 'shroud', flag: 'shroud', base: 'shroud' } };
const lit = (s, x, y, night) => s.dots([[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], night ? 'fire' : 'dark', night ? 5 : 1);
function house(s, x, y, w, h, o, k, enemy) {
  s.part(o.wall, (q) => q.poly([[x - w, y], [x - w, y - h], [x + w, y - h], [x + w, y]], { bevel: 1.4 }));
  if (!enemy) s.line(x - w + 1, y - h + 1, x - 1, y - 1, 'wood', 2, { over: true });
  if (enemy) s.part(o.roof, (q) => q.poly([[x - w - 1, y - h + 1], [x, y - h - 10], [x + w + 1, y - h + 1]], { bevel: 2 })); // steep, matching gables
  else s.part(o.roof, (q) => q.poly([[x - w - 2.4, y - h + 1.6], [x - w + 1 + k, y - h - 5.4], [x + w - 1 + k, y - h - 6], [x + w + 2.4, y - h + 1]], { bevel: 2.4 }));
}
const SITES = {
  town(s, o, who, night) {
    s.part(o.base, (q) => q.ball(0, 9, 16, 5), { flat: 2 });
    house(s, 8, 5, 4.4, 6, o, 1, who === 'enemy'); house(s, -8, 6, 4.8, 6, o, -1, who === 'enemy'); house(s, 0, 11, 5.4, 7, o, 0.6, who === 'enemy');
    lit(s, -10, 2, night); lit(s, 8, 1, night); lit(s, 2, 6, night); s.dots([[-2, 10], [-2, 9], [-2, 8], [-3, 10], [-3, 9], [-3, 8]], 'wood', 1);
    if (who === 'enemy') { for (const x of [-14, 13]) { s.part('wax', (q) => q.limb(x, 11, 1, x, 6, 1)); s.dots([[x, 3], [x, 4]], 'fire', 5); } } else { s.part('stone', (q) => q.limb(4, -2, 1.3, 4, -4, 1.3), no); for (const [x, y] of who === 'player' ? [[4, -7], [5, -9], [4, -11], [5, -12]] : []) s.raw(...s.pt(x, y), s.id('shroud'), 4, 1); }
    if (who === 'player') { shroom(s, -14, 10, 2); shroom(s, 13, 11, 1.6); }
  },
  temple(s, o, who, night) {
    s.part(o.base, (q) => q.ball(0, 10, 15, 4.6), { flat: 2 });
    s.part('stone', (q) => q.poly([[-12, 12], [-11, 8], [11, 8], [12, 12]], { bevel: 1.6 }));
    s.part('dark', (q) => q.poly([[-8, 8], [-8, -4], [8, -4], [8, 8]], { bevel: 1 }), { ...no, flat: 1 });
    s.part('stone', (q) => q.poly([[-3, 8], [-3, 2], [0, -1], [3, 2], [3, 8]], { bevel: 1.4 }), no); s.part(night || who !== 'neutral' ? 'fire' : 'stone', (q) => q.ball(0, 5, 1.8, 2.6), { ...no, flat: night ? 5 : who === 'neutral' ? 2 : 4 });
    for (const x of [-9, -4.6, 4.6, 9]) s.part(who === 'enemy' ? 'shroud' : 'stone', (q) => q.limb(x, 8, 1.6, x, -4, 1.5));
    s.part(who === 'neutral' ? 'stone' : o.roof, (q) => q.poly([[-13, -4], [0, who === 'enemy' ? -15 : -12], [13, -4], [12, -2], [-12, -2]], { bevel: 2 }));
    if (who === 'enemy') { s.part('wax', (q) => q.limb(0, -13, 1.2, 0, -14.4, 1.2)); } else s.part('mosstuft', (q) => { q.ball(-7, -7, 3.4, 1.6); q.ball(6, -6, 2.6, 1.4); }, no);
    s.part('brass', (q) => q.ball(0, -6.4, 2), no);
  },
  base(s, o, who, night) {
    s.part(o.base, (q) => q.ball(0, 9.6, 16.4, 5), { flat: 2 }); const enemy = who === 'enemy', wall = enemy ? 'shroud' : 'stone';
    s.part(wall, (q) => q.poly([[-11, 11], [-11, -1], [11, -1], [11, 11]], { bevel: 1.6 }), { bias: -0.08 }); for (let x = -10; x < 11; x += 4) s.part(wall, (q) => q.poly([[x - 1.4, -1], [x - 1.4, -3.6], [x + 1.4, -3.6], [x + 1.4, -1]], { bevel: 1 }), no);
    for (const x of [-12, 12]) { s.part(wall, (q) => q.poly([[x - 3.6, 12], [x - 3.4, -6], [x + 3.4, -6], [x + 3.6, 12]], { bevel: 2.4 })); s.part(o.roof, (q) => q.poly([[x - 5, -5], [x, enemy ? -15 : -12], [x + 5, -5]], { bevel: 2 })); lit(s, x - 1, 0, night); }
    s.part('dark', (q) => q.poly([[-4, 12], [-4, 4], [0, 1], [4, 4], [4, 12]], { bevel: 1 }), { flat: 1 }); for (const x of [-2, 1]) s.line(x, 3, x, 11, 'iron', 2); s.line(-3, 7, 3, 7, 'iron', 2);
    s.part('wood', (q) => q.limb(0, -3, 0.8, 0, -14, 0.8), no); s.part(o.flag, (q) => q.poly(enemy ? [[-3, -14], [3, -14], [3, -5], [0, -7], [-3, -5]] : [[0, -14], [9, -12.6], [6, -10.4], [9, -8], [0, -8]], { bevel: 1.4 }));
    if (enemy) s.dots([[0, -12], [-1, -11], [1, -11], [0, -10]], 'ash', 1); else s.dots([[2, -12], [3, -13], [4, -12], [2, -11], [4, -11]], who === 'player' ? 'russet' : 'wood', 2);
  },
  // Places on the side maps with a look of their own (`look` on the site)
  fair(s, o, who, night) {
    s.part('earth', (q) => q.ball(0, 9.6, 16.4, 4.8), { flat: 3 });
    for (const [x, y, k, a] of [[-8, 6, 0.9, 'teal'], [8, 7, 0.9, 'mustard'], [0, 12, 1.15, who === 'enemy' ? 'ash' : 'russet']]) { for (let i = 0; i < 4; i++) { const r = i % 2 ? a : who === 'enemy' ? 'shroud' : 'linen', l = x + (-7 + i * 3.5) * k; s.part(r, (q) => q.poly([[l, y], [l, y - 6 * k], [x - 0.6, y - 15 * k], [x + 0.6, y - 15 * k], [l + 3.5 * k, y - 6 * k], [l + 3.5 * k, y]], { bevel: 1 }), no); } s.part(night ? 'fire' : 'dark', (q) => q.poly([[x - 2, y], [x, y - 6 * k], [x + 2, y]], { bevel: 1 }), { ...no, flat: night ? 5 : 1 }); }
    for (const x of [-16, 16]) s.part('wood', (q) => q.limb(x, 11, 0.8, x, -11, 0.8), no); for (let x = -15; x < 16; x++) s.dot(x, -10 + Math.round(Math.cos((x / 16) * 1.57) * 4), 'wood', 2); ['russet', 'mustard', 'frost', 'turnip', 'teal'].forEach((r, i) => { const x = -11 + i * 5.5, y = -6 + (i === 2 ? 1 : i % 4 ? 0 : -1); s.part(night ? 'fire' : r, (q) => q.ball(x, y, 1.9, 2.1), { ...no, flat: night ? 5 : 4 }); });
  },
  chain(s, o, who, night) {
    s.part('water', (q) => q.ball(0, 9.6, 17, 5), { flat: 2 }); s.part('stone', (q) => q.poly([[-12, 12], [-11, 7], [11, 7], [12, 12]], { bevel: 1.6 }));
    s.part(who === 'enemy' ? 'shroud' : 'stone', (q) => q.poly([[-7.4, 8], [-6.6, -5], [6.6, -5], [7.4, 8]], { bevel: 2 })); s.part(o.roof, (q) => q.poly([[-9.4, -4], [-3, -14], [4, -14.6], [9.4, -4]], { bevel: 2.4 }));
    s.part('dark', (q) => q.poly([[-2, 8], [-2, 3], [0, 1], [2, 3], [2, 8]], { bevel: 1 }), { ...no, flat: 1 }); lit(s, -5, -2, night); lit(s, 3, -2, night);
    for (const d of [-1, 1]) { s.part('iron', (q) => q.ball(d * 7.6, 2, 2.4), no); for (let i = 0; i < 5; i++) s.dot(d * (10 + i * 1.7), 3 + Math.round(Math.sin(i * 0.8) * 2), 'iron', i % 2 ? 5 : 3); } s.part(o.flag, (q) => q.poly([[0, -19], [7, -17.6], [0, -15]], { bevel: 1 }), no); s.line(0, -19, 0, -14, 'wood', 3);
  },
  cutting(s, o, who, night) {
    s.part('shroud', (q) => q.ball(0, 10, 16.4, 4.6), { flat: 4 }); for (const [x0, x1, y0, y1] of [[-15, 9, -10, 3], [-11, 15, -2, 11]]) { s.part('stone', (q) => q.poly([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], { bevel: 1.8 })); s.part('shroud', (q) => q.limb(x0 + 1, y0 - 0.6, 1.5, x1 - 1, y0 - 0.6, 1.5), { ...no, min: 4 }); }
    for (let r = 0; r < 4; r++) for (let x = -8; x < 6; x++) if ((x * 7 + r * 5) % 4 && x !== -1) s.dot(x, 1.5 + r * 2.2, 'stone', 1);
    s.part('dark', (q) => q.poly([[8, 11], [8, 5], [10.5, 3], [13, 5], [13, 11]], { bevel: 1 }), { ...no, flat: 1 }); if (night) s.dots([[10, 7], [11, 7], [10, 8], [11, 8]], 'fire', 5);
    s.part('wood', (q) => { q.limb(10, -2, 0.9, 10, -15, 0.8); q.limb(10, -8, 0.8, 2, -15.4, 0.7); }, no); if (who !== 'neutral') s.part(o.flag, (q) => q.poly([[10, -15], [16, -13], [10, -10.6]], { bevel: 1 }), no); if (who === 'enemy') { s.part('wax', (q) => q.limb(-14, 11, 1, -14, 6, 1)); s.dots([[-14, 3], [-14, 4]], 'fire', 5); }
  },
  hidden(s, o, who, night) {
    s.part('earth', (q) => q.ball(0, 9, 14, 4.4), { flat: 2 }); s.part('stone', (q) => q.poly([[-11, 10], [-9, 0], [-5, -7], [3, -8], [9, -2], [11, 10]], { bevel: 5 }));
    s.part('dark', (q) => q.poly([[-4, 10], [-4, 3], [0, -1], [4, 3], [4, 10]], { bevel: 1 }), { flat: 1 }); s.part('mosstuft', (q) => { q.ball(-4, -6, 6, 2.6); q.ball(5, -5, 4, 2); q.limb(-9, -3, 1.6, -9, 4, 0.8); }, no); tufts(s, 'mosstuft', [[6, 10, 0.3, 5, 1.2], [-8, 10, -0.3, 5, 1.2]]);
    shroom(s, 9, 6, 2.6); shroom(s, -11, 7, 2); if (night) s.dots([[-1, 4], [2, 4]], 'fire', 5);
  },
};
export const ICON_IDS = [...Object.keys(ICONS), ...Object.keys(CURSORS)];
export const SITE_IDS = Object.keys(SITES).flatMap((t) => [`site_${t}`, ...['player', 'enemy', 'neutral'].flatMap((w) => [`site_${t}_${w}`, `site_${t}_${w}_night`])]);
export function renderIcon(id) {
  const site = /^site_([a-z]+?)(?:_(player|enemy|neutral))?(_night)?$/.exec(id);
  if (site && SITES[site[1]]) { const S = new Sculpt(38, 34), who = site[2] || 'neutral'; S.push(19, 18); SITES[site[1]](S, OWNER[who], who, !!site[3]); S.pop(); return { bmp: S.outline().bitmap(), ax: 0, ay: 0 }; }
  const fn = Object.hasOwn(ICONS, id) ? ICONS[id] : CURSORS[id]; if (!fn) return null;
  const S = new Sculpt(16, 16); S.push(8, 8); fn(S); S.pop();
  return { bmp: S.outline().bitmap(), ax: 0, ay: 0 };
}
