// Pictures for particular moments of the story: the same places after something has happened, and the towns by name.
// What matters stays between y 40 and y 200: the text box covers the bottom, and choices cover the middle down to y 206.
import { W, H } from './paint.js';
import { hash2 } from './raster.js';
import { lying, person, row } from './crowd.js';
import { drawUnitInto } from './units.js';
import { osk, paper, rook, stand } from './cast.js';
import { drawLandmark } from './scenery.js';

export function places({ PIC, no, flat, sky, arches, hut, fire, pot, flags, lantern, furrows, drifts, camp, court, bridgeScene, fence }) {
  const COMPANY = ['hearthlord', 'tollwarden', 'hedgewitch', 'slinger', 'souptender'];
  /** The living, waiting in line. */
  const queue = (p, x0, x1, y, n, k, seed, o = {}) => { for (let i = 0; i < n; i++) person(p, x0 + ((x1 - x0) * i) / (n - 1), y + (hash2(i, 3, seed) - 0.5) * 5, k, seed * 50 + i, { living: true, ...o }); };
  /** One of a crowd too far off to have a face: a pale stroke and a light. */
  const mote = (p, x, y, s, n) => { const h = Math.round(3 + s * 2 + hash2(n, 1, 9) * 1.6); for (let q = 0; q < h; q++) for (let w = 0; w < 1 + s; w++) p.put(x + w, y - q, q > h - 3 ? 'pale' : ['shroud', 'ash', 'linen'][n % 3], w ? 2 : 3); p.put(x, y - h - 1, 'fire', 5); if (s > 1) p.put(x, y - h, 'wax', 5); };
  const table = (p, x, y, w, k = 1) => { p.part('wood', (s) => { for (const d of [-1, 1]) s.limb(x + d * w * 0.8, y, 2 * k, x + d * w * 0.84, y + 22 * k, 2 * k); }, { bias: -0.15 }); p.part('wood', (s) => s.poly([[x - w * 0.9, y - 8 * k], [x + w * 0.9, y - 8 * k], [x + w, y], [x - w, y]], { bevel: 2 })); };
  const doorway = (p, x, y, k, lit) => { p.part('wood', (s) => s.poly([[x - 17 * k, y], [x - 17 * k, y - 56 * k], [x + 17 * k, y - 56 * k], [x + 17 * k, y]], { bevel: 2 })); p.part(lit ? 'fire' : 'dark', (s) => s.poly([[x - 12 * k, y], [x - 12 * k, y - 51 * k], [x + 12 * k, y - 51 * k], [x + 12 * k, y]], { bevel: 1 }), { flat: lit ? 4 : 1 }); };
  /** The schoolroom once the class has gone from it. */
  const classroom = (p, { gone, left = false }) => {
    p.empty = true; PIC.schoolhouse(p); p.empty = false;
    for (const [x, y, k] of [[150, 200, 0.7], [250, 200, 0.7], [390, 200, 0.7], [490, 200, 0.7], [320, 186, 1.25]]) table(p, x, y, 34 * k, k);
    if (gone) { // paid up: seven candles blown out on the sill of the board, and Bo's pencil
      [9, 8, 8, 7, 7, 6, 5].forEach((h, i) => { const x = 236 + i * 28; p.part('wax', (s) => s.limb(x, 141, 2, x, 141 - h, 2), no); p.line(x, 138 - h, x, 136 - h, 'dark', 0); for (let q = 0; q < 9; q++) p.put(x + Math.sin(q * 0.8 + i) * 1.6, 133 - h - q * 2, 'shroud', 3); });
      p.part('mustard', (s) => s.limb(306, 180, 2.2, 334, 177, 2.2), no); p.part('linen', (s) => s.limb(335, 177, 2, 338, 176.6, 1.2), no); p.put(340, 176, 'dark', 0); p.put(341, 176, 'dark', 0); p.part('mushroom', (s) => s.ball(304, 180.2, 2.2, 2.2), no); p.glow(322, 178, 60, 34, { lift: 1.3 });
    } else if (!left) { doorway(p, 596, 212, 1.7, true); p.glow(596, 170, 90, 70, { lift: 1.2 }); [13, 14, 15, 16].forEach((h, i) => person(p, 592 - i * 27, 212, h / 11, 90 + i, { child: true, tool: 'folded', pose: 'march', hat: ['tufts', 'bun', 'kerchief', 'cap'][i] })); }
  };
  const wetNight = (p, o) => bridgeScene(p, { sky: 'night', night: true, ...o });
  /** Four hundred, crossing. They come down the hill road in five bends, and the first of them are already on the deck. */
  const parade = (p, guard) => {
    wetNight(p, { smoke: false });
    p.ridge(92, 46, 0.0045, 11, 'indigo', [1, 0, 0], { to: 170 }); p.ridge(158, 10, 0.012, 7, 'teal', [1, 1, 0], { to: 172 });
    let n = 0; for (let r = 0; r < 5; r++) { const y0 = 74 + r * 12, s = r < 2 ? 0 : r < 4 ? 1 : 2, step = 4.4 + r * 1.2, from = r % 2 ? 20 : -6, to = 560 - r * 44; for (let x = from; x < to; x += step) { const y = y0 + ((r % 2 ? to - x : x) / 560) * 13 + Math.sin(x * 0.02 + r) * 2; mote(p, x, y, s, n++); } p.glow(to * 0.5, y0 + 6, to * 0.6, 9, { lift: 0.9 }); }
    hut(p, 548, 176, 1.05, { lit: true }); lantern(p, 470, 172, 1);
    arches(p, { deck: 184, water: 286, span: 176, pier: 34, thick: 18, phase: 20, ramp: 'ash' }); p.shade((x, y) => (y > 171 ? 0.7 : 0));
    const o = { pose: 'march', child: false }; for (const [y, n, k] of [[138, 24, 0.5], [146, 21, 0.6], [154, 18, 0.72]]) row(p, -10, 350 + k * 20, y, n, k, { seed: 26 + n, ...o }); row(p, -14, 372, 164, 15, 0.86, { seed: 31, ...o }); row(p, -4, 388, 171, 14, 1.04, { seed: 32, ...o }); p.glow(190, 130, 230, 40, { lift: 0.8 });
    drawUnitInto(p, guard, 442, 172, 1.05, { face: -1 }); p.rain(330);
  };
  /** A street in the snow or the hills: two rows of houses with a square between. */
  const street = (p, list, o = {}) => { for (const [x, y, k, roof] of list) hut(p, x, y, k, { roof, lit: false, ...o }); };
  const sack = (p, x, y, k, ramp = 'linen') => { p.part(ramp, (s) => { s.ball(x, y - 9 * k, 11 * k, 9.4 * k); s.ball(x, y - 18 * k, 4 * k, 3 * k); }, { dither: 0.15 }); p.line(x - 4 * k, y - 16 * k, x + 4 * k, y - 16 * k, 'leather', 2); };
  const stall = (p, x, y, k, a, b, goods) => {
    for (const d of [-1, 1]) p.part('wood', (s) => s.limb(x + d * 32 * k, y, 2 * k, x + d * 32 * k, y - 60 * k, 2 * k)); goods(x, y - 24 * k, k);
    p.planks([[x - 36 * k, y - 22 * k], [x + 36 * k, y - 22 * k], [x + 36 * k, y], [x - 36 * k, y]], { size: 9 }); p.part('wood', (s) => s.limb(x - 38 * k, y - 23 * k, 2.6 * k, x + 38 * k, y - 23 * k, 2.6 * k));
    for (let i = 0; i < 8; i++) { const l = x + (-40 + i * 10) * k; p.part(i % 2 ? a : b, (s) => { s.poly([[l + 3 * k, y - 78 * k], [l + 11 * k, y - 78 * k], [l + 10 * k, y - 58 * k], [l, y - 58 * k]], { bevel: 1.4 }); s.ball(l + 5 * k, y - 58 * k, 5 * k, 4 * k); }, no); }
  };
  const eels = (p) => (x, y, k) => { p.line(x - 30 * k, y - 26 * k, x + 30 * k, y - 26 * k, 'leather', 2); for (let i = 0; i < 6; i++) { const X = x + (-26 + i * 10) * k; p.part('slate', (s) => s.chain([[X, y - 26 * k, 2 * k], [X + 2 * k, y - 18 * k, 2.4 * k], [X - 1.5 * k, y - 10 * k, 2 * k], [X + 1 * k, y - 5 * k, 1.2 * k]]), no); } };
  const heaps = (p, ramp) => (x, y, k) => { for (let i = 0; i < 9; i++) p.part(ramp, (s) => s.ball(x + (-26 + i * 6.5) * k, y - (3 + (i % 3) * 3) * k, 4.6 * k, 4 * k), { bias: -0.05 }); };
  const barrel = (p, x, y, k) => { p.part('wood', (s) => s.poly([[x - 9 * k, y], [x - 11 * k, y - 12 * k], [x - 9 * k, y - 24 * k], [x + 9 * k, y - 24 * k], [x + 11 * k, y - 12 * k], [x + 9 * k, y]], { bevel: 5 * k })); for (const d of [5, 19]) p.line(x - 10 * k, y - d * k, x + 10 * k, y - d * k, 'iron', 3); };
  /** Halt with its gate up: the street beyond has open doors and no smoke. */
  const halt = (p) => {
    PIC.halt_gate(p);
    p.part('pale', (s) => s.poly([[261, 214], [261, 122], [288, 90], [352, 90], [379, 122], [379, 214]], { bevel: 1 }), flat(4)); p.gradient(176, 214, [['shroud', 4], ['shroud', 5]], { x0: 262, x1: 379 });
    for (const [x, y, k] of [[284, 186, 0.62], [356, 186, 0.62], [303, 176, 0.42], [338, 176, 0.42]]) hut(p, x, y, k, { lit: false, smoke: false, roof: 'slate', wall: 'pale' });
    for (const [a, b] of [[242, 263], [377, 398]]) p.masonry([[a, 214], [a, 110], [b, 110], [b, 214]], { ramp: 'shroud', bw: 22, bh: 13 }); for (let x = 268; x < 376; x += 12) { p.part('iron', (s) => s.limb(x, 90, 2, x, 101, 2), no); p.part('iron', (s) => s.poly([[x - 2.4, 101], [x + 2.4, 101], [x, 107]], { bevel: 1 }), no); } for (const x of [236, 404]) p.candle(x, 220, 26, 4);
  };
  const mound = (p, x, y) => { p.part('dark', (s) => s.poly([[x - 26, y - 8], [x + 26, y - 8], [x + 32, y + 8], [x - 32, y + 8]], { bevel: 1 }), { flat: 1 }); p.part('leather', (s) => { s.ball(x + 54, y + 2, 24, 8); s.ball(x + 52, y - 5, 15, 7); }, { dither: 0.3 }); };
  /** The camp with Dob in it, one way or the other. */
  const dob = (p, x, y, o = {}, steam = true) => { drawUnitInto(p, 'bridgehand', x, y, 1.2, o); pot(p, x - (o.face || 1) * 15, y - 12, 0.62, 'iron', steam); };

  const flasks = (p, x, y, n) => { for (let i = 0; i < n; i++) { p.part('teal', (s) => { s.ball(x + i * 11, y - 4, 4, 4.6); s.limb(x + i * 11, y - 8, 1.6, x + i * 11, y - 12, 1.4); }, no); p.part('leather', (s) => s.ball(x + i * 11, y - 13, 1.8, 1.4), no); } };

  return {
    schoolhouse_empty(p) { classroom(p, { gone: true }); },
    schoolhouse_back_room(p, left = false) { classroom(p, { gone: false, left }); },
    bridge_parade(p) { parade(p, 'tollwarden'); },
    bridge_crown(p) { parade(p, 'souptender'); },
    bridge_dawn(p) { bridgeScene(p, { sky: 'dawn', lit: false, smoke: false }); COMPANY.forEach((id, i) => drawUnitInto(p, id, 330 - i * 44, 171, 1.02)); dob(p, 404, 171, { face: -1, anim: 'walk' }); },
    bridge_spring(p) { bridgeScene(p, { sky: 'day', lit: true, spring: true }); ['hearthlord', 'tollwarden', 'souptender', 'slinger'].forEach((id, i) => drawUnitInto(p, id, [452, 392, 584, 350][i], 171, 1.02, { face: i % 3 ? 1 : -1 })); queue(p, 40, 240, 171, 6, 0.98, 5); },
    bridge_lamp(p) { bridgeScene(p, { sky: 'night', night: true, lit: false, smoke: false }); lantern(p, 424, 172, 1, true); drawUnitInto(p, 'hearthlord', 396, 171, 1.02); p.rain(200); },
    eelmarket(p) {
      sky(p, 'overcast', 150, { seed: 5 }); p.ridge(132, 10, 0.012, 4, 'teal', [3, 2, 2], { to: 160 }); p.water(146, H, 'water', [3, 2, 1], { glint: 4 });
      for (const [x, k, r] of [[40, 0.72, 'leather'], [118, 0.6, 'russet'], [600, 0.76, 'leather'], [520, 0.56, 'ash']]) { for (const d of [-20, 0, 20]) p.part('wood', (s) => s.limb(x + d * k, 176, 2, x + d * k, 150, 2), { bias: -0.2 }); hut(p, x, 156, k, { lit: false, roof: r }); }
      for (let x = 14; x < W; x += 58) p.part('wood', (s) => s.limb(x, 250, 5, x, 216, 5), { bias: -0.2 }); p.planks([[0, 184], [W, 184], [W, 236], [0, 236]], { size: 12 }); p.part('wood', (s) => s.limb(-6, 236, 5, 646, 236, 5));
      stall(p, 56, 196, 1.05, 'russet', 'linen', eels(p)); stall(p, 150, 192, 0.95, 'teal', 'linen', heaps(p, 'turnip')); stall(p, 592, 196, 1, 'mustard', 'linen', eels(p));
      for (const [x, y, k] of [[108, 204, 0.9], [198, 200, 0.8], [530, 204, 0.9], [548, 210, 1]]) barrel(p, x, y, k);
      drawUnitInto(p, 'mossback', 318, 206, 2.55, { anim: 'attack', frame: 0 }); // as big as a hay barn, with its head in what is left of a stall
      for (const [a, b, c, d] of [[446, 206, 470, 150], [506, 206, 494, 158], [440, 200, 500, 182], [462, 206, 520, 196]]) p.part('wood', (s) => s.limb(a, b, 3, c, d, 2.6)); p.part('mushroom', (s) => s.poly([[430, 176], [470, 150], [492, 158], [484, 172], [460, 186], [444, 190]], { bevel: 3 })); p.part('linen', (s) => s.poly([[448, 172], [474, 153], [480, 157], [456, 180]], { bevel: 2 }), no);
      for (let i = 0; i < 16; i++) p.part(i % 2 ? 'slate' : 'wood', (s) => s.limb(416 + hash2(i, 1, 8) * 110, 208 + hash2(i, 2, 8) * 10, 1.8, 424 + hash2(i, 1, 8) * 110, 206 + hash2(i, 3, 8) * 12, 1.4), no);
      drawUnitInto(p, 'beastkeeper', 226, 212, 1.15); lantern(p, 14, 190, 1.3);
    },
    grudge_island(p) {
      sky(p, 'overcast', 150, { seed: 9 }); p.ridge(138, 8, 0.012, 9, 'teal', [3, 2, 2], { to: 152 }); p.water(148, H, 'water', [3, 2, 2], { glint: 4 });
      for (let y = 158; y < 214; y++) for (let x = 170; x < 470; x++) { const q = Math.hypot((x - 320) / 146, (y - 180) / 24), r = Math.hypot((x - 320) / 146, (y - 187) / 24); if (q < 1) p.put(x, y, 'mosstuft', hash2(x >> 2, y >> 1, 4) > 0.7 ? 3 : 2); else if (r < 1) p.put(x, y, 'leather', 1); }
      hut(p, 330, 180, 1.35, { roof: 'leather' }); p.tree(238, 180, 0.9, 'forest', { bare: true, seed: 3 }); drawUnitInto(p, 'bridgehand', 264, 192, 1.05, { face: -1 });
      p.part('wood', (s) => s.limb(206, 196, 2, 206, 166, 2)); p.part('wood', (s) => s.poly([[184, 154], [230, 152], [231, 170], [185, 172]], { bevel: 1.4 })); p.line(190, 159, 224, 157, 'dark', 0).line(190, 165, 214, 164, 'dark', 0);
      for (let i = 0; i < 5; i++) p.part('wood', (s) => s.limb(60 + i * 17, 230, 2.4, 60 + i * 17, 206 + (i > 2 ? 10 : 0), 2.4)); p.planks([[40, 206], [112, 206], [116, 214], [36, 214]], { size: 6 }); p.tufts(80, 190, 350, 'mosstuft', { h: 18, tip: 'leather', avoid: (x, y) => y < 214 && x > 170 && x < 470 });
    },
    roadside_fallen(p) {
      sky(p, 'overcast', 140, { seed: 6 }); p.ridge(124, 10, 0.012, 9, 'teal', [3, 2, 2], { to: 142 }); p.water(138, 170, 'water', [3, 2, 2], { glint: 3 }); for (const [x, k] of [[60, 1.2], [590, 1.4]]) p.tree(x, 170, k, 'forest', { bare: true, seed: x }); p.gradient(164, H, [['mosstuft', 2], ['mosstuft', 2], ['forest', 2]], { tex: 1.8, persp: true });
      for (let y = 206; y < 290; y++) for (let x = 0; x < W; x++) { const e = Math.sin(x * 0.02) * 4, h = hash2(x >> 2, y >> 1, 7); if (y > 212 + e && y < 282 + e) p.put(x, y, 'leather', h > 0.92 ? 4 : y < 215 + e ? 1 : h < 0.06 ? 2 : 3); }
      p.tufts(70, 172, 350, 'mosstuft', { h: 10, tip: 'leather', avoid: (x, y) => y > 204 && y < 288 }); for (const [x, y, k, n] of [[90, 186, 0.8, 3], [170, 200, 0.95, 4], [470, 188, 0.84, 5], [545, 202, 0.98, 6], [232, 184, 0.76, 7]]) lying(p, x, y, k, 600 + n);
      person(p, 330, 200, 1.05, 14, { living: true, hat: 'cap', tool: 'none' }); p.part('blood', (s) => s.ball(334, 184, 3, 2.4), no); p.part('shroud', (s) => s.limb(337, 184, 1.8, 341, 185, 1.8), no);
    },
    roadside_grumma(p) { this.roadside_fallen(p); drawUnitInto(p, 'souptender', 372, 212, 1.15, { face: -1 }); },
    camp_marsh_school(p) {
      PIC.camp_marsh(p); for (let x = 398; x < 478; x += 15) p.part('ink', (s) => s.limb(x, 188, 1.6, x, 168, 1.6), { flat: 1 }); p.part('ink', (s) => { s.poly([[392, 170], [392, 134], [484, 134], [484, 170]], { bevel: 1 }); s.poly([[384, 136], [402, 114], [474, 114], [492, 136]], { bevel: 1 }); s.poly([[428, 116], [428, 98], [438, 90], [448, 98], [448, 116]], { bevel: 1 }); }, { flat: 1 });
      p.part('fire', (s) => s.poly([[410, 162], [410, 143], [466, 143], [466, 162]], { bevel: 1 }), { flat: 4 }); [11, 10, 9, 8, 8, 7, 6].forEach((h, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < 4; x++) p.put(413 + i * 7.4 + x, 161 - y, 'ink', 0); }); p.glow(438, 160, 70, 46, { lift: 1.2 });
    },
    hollowell(p) {
      sky(p, 'day', 140, { seed: 31 }); p.ridge(124, 22, 0.007, 4, 'forest', [4, 3, 3], { to: 160 }); drawLandmark(p, 'windmill', 470, 158, 3.1); p.gradient(150, H, [['mosstuft', 3], ['leather', 3], ['leather', 3], ['leather', 2]], { tex: 1.8, persp: true });
      street(p, [[70, 172, 1.35, 'russet'], [186, 162, 0.95, 'leather'], [588, 174, 1.35, 'leather']]); p.part('stone', (s) => s.poly([[250, 170], [390, 170], [400, 200], [240, 200]], { bevel: 5 })); p.part('water', (s) => s.poly([[258, 172], [382, 172], [386, 180], [254, 180]], { bevel: 1 }), { flat: 3 }); p.line(268, 175, 292, 175, 'water', 5).line(330, 178, 366, 178, 'water', 5); for (const d of [0, 7]) p.part('wood', (s) => s.limb(346 + d, 169, 1.6, 372 + d, 166, 1.6), no); // his sticks, laid down beside him
      drawUnitInto(p, 'drummer', 304, 172, 1.05); drawUnitInto(p, 'slinger', 216, 200, 1.15); p.stones(8, 214, 350);
    },
    rootmarket(p) {
      sky(p, 'day', 120, { seed: 33 }); p.ridge(112, 20, 0.008, 6, 'forest', [4, 3, 3], { to: 150 }); p.gradient(140, H, [['leather', 3], ['leather', 3], ['leather', 2]], { tex: 1.5, persp: true }); street(p, [[46, 160, 1, 'leather'], [606, 160, 1, 'russet']]);
      p.planks([[150, 192], [150, 62], [420, 62], [420, 192]], { size: 16, vertical: true, bias: -0.3 }); for (const y of [92, 124]) { p.part('wood', (s) => s.limb(166, y, 3, 404, y, 3)); for (let i = 0; i < 11; i++) { const x = 176 + i * 22, r = ['clay', 'linen', 'russet', 'indigo'][i % 4]; p.part(r, (s) => { s.ball(x, y - 8, 5, 6); }); p.part('clay', (s) => s.ball(x, y - 17, 4, 4)); p.put(x - 1, y - 17, 'dark', 0); p.put(x + 2, y - 17, 'dark', 0); } }
      p.part('russet', (s) => s.poly([[134, 66], [170, 30], [400, 30], [436, 66]], { bevel: 8 }), { dither: 0.2 }); for (const x of [150, 420]) p.part('wood', (s) => s.limb(x, 194, 6, x, 60, 6)); table(p, 246, 176, 50); for (const x of [222, 246, 270]) p.part('clay', (s) => s.ball(x, 164, 7, 6));
      p.swap = { stone: 'clay', mosstuft: 'leather', storm: 'fire' }; drawUnitInto(p, 'cragling', 484, 204, 1.5, { anim: 'attack', frame: 2 }); p.swap = null; // the clay one, with the wall upside down over its head
      p.at(486, 72, 0.12, () => { p.planks([[-60, 24], [-60, -22], [60, -22], [60, 24]], { size: 12, vertical: true }); p.part('frost', (s) => s.poly([[-22, 14], [-22, -4], [8, -4], [8, 14]], { bevel: 1 }), { flat: 4 }); }); drawUnitInto(p, 'dollwright', 356, 200, 1.25, { face: -1 });
    },
    dry_cellar(p) {
      p.masonry([[0, 0], [W, 0], [W, 212], [0, 212]], { ramp: 'earth', bw: 34, bh: 16, bias: -0.22 }); p.gradient(204, H, [['earth', 2], ['earth', 2], ['earth', 1]], { tex: 1, persp: true });
      p.part('frost', (s) => s.poly([[270, 0], [370, 0], [360, 26], [282, 26]], { bevel: 1 }), { flat: 4 }); for (const [a, b, c, d] of [[230, 6, 330, 34], [300, -4, 420, 30], [250, 30, 300, -6]]) p.part('dark', (s) => s.limb(a, b, 7, c, d, 6), { min: 1, max: 2 });
      for (const d of [-12, 12]) p.part('wood', (s) => s.limb(320 + d, 206, 3, 322 + d, 12, 3)); for (let y = 30; y < 204; y += 18) p.part('wood', (s) => s.limb(309, y, 2.2, 333, y, 2.2)); let n = 0;
      for (const [x0, dir] of [[40, 1], [600, -1]]) for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { sack(p, x0 + dir * (i * 36 + r * 18), 212 - r * 27, 1.55, n++ % 3 ? 'linen' : 'wax'); }
      table(p, 384, 190, 26); p.part('linen', (s) => s.poly([[366, 180], [394, 177], [398, 184], [370, 187]], { bevel: 1 }), { flat: 5 }); p.line(372, 181, 390, 179, 'dark', 1).line(374, 184, 388, 183, 'dark', 1); p.part('russet', (s) => { s.ball(258, 200, 9, 8); s.ball(258, 191, 4, 3); }); p.line(253, 193, 263, 193, 'gold', 4); p.part('teal', (s) => s.limb(272, 206, 4, 300, 203, 4)); p.glow(322, 90, 150, 170, { lift: 1.4 }); p.vignette(1.3, 0.8);
    },
    hill_lane_dusk(p) {
      sky(p, 'dusk', 150, { seed: 23 }); p.ridge(122, 34, 0.006, 5, 'forest', [3, 2, 1], { to: 180 }); hut(p, 120, 118, 0.42, { lit: true }); hut(p, 168, 112, 0.36, { lit: true }); p.gradient(150, H, [['mosstuft', 2], ['mosstuft', 2], ['forest', 2], ['forest', 1]], { tex: 1.6, persp: true });
      p.part('leather', (s) => s.poly([[300, 148], [318, 148], [420, 362], [170, 362]], { bevel: 1 }), { flat: 2, line: false }); for (const [a, b] of [[292, 120], [326, 470]]) for (let i = 0; i < 15; i++) { const t = (i / 14) ** 1.7, x = a + (b - a) * t, y = 154 + t * 150; const R = 6 + t * 20; for (let q = 0; q < 9; q++) p.part('forest', (s) => s.ball(x + (hash2(i, q, 3) - 0.5) * R * 2.2, y - R * 0.5 - hash2(i, q, 4) * R * 1.3, R * 0.55, R * 0.42), { bias: -0.12 - hash2(i, q, 6) * 0.14, dither: 0.3 }); }
      dob(p, 312, 198, { face: -1, anim: 'walk', frame: 1 }, false); drawUnitInto(p, 'hearthlord', 252, 214, 1.25); p.shade((x, y) => 0.15);
    },
    hill_farm_rest(p) {
      sky(p, 'dusk', 136, { seed: 21 }); p.ridge(112, 22, 0.007, 2, 'forest', [3, 2, 1], { to: 140 }); p.ridge(134, 20, 0.006, 8, 'mosstuft', [3, 2, 1], { to: 170 }); hut(p, 500, 144, 0.8, { lit: true, roof: 'russet' }); p.gradient(146, H, [['leather', 2], ['leather', 2], ['leather', 2], ['leather', 1]], { tex: 1, persp: true }); furrows(p, 148, 'leather');
      for (const [y, n, k] of [[160, 11, 0.42], [174, 9, 0.56], [192, 7, 0.76], [216, 6, 1]]) for (let i = 0; i < n; i++) lying(p, 320 + (i - (n - 1) / 2) * 98 * k ** 0.8, y, k, n * 37 + i); p.part('mustard', (s) => { s.ball(322, 200, 9, 2.6); s.ball(322, 197, 5, 4); }); stand(p, 'harrow', 78, 214, 1.7); // somebody's hat, left on the row
    },
    camp_dob(p) {
      PIC.camp_hills(p); p.part('russet', (s) => s.poly([[210, 196], [290, 192], [304, 214], [196, 218]], { bevel: 2 })); p.push(232, 196, -1.5); drawUnitInto(p, 'bridgehand', 0, 0, 1.25, { anim: 'hurt', frame: 2 }); p.pop();
      p.part('russet', (s) => s.poly([[222, 196], [284, 190], [298, 210], [214, 214]], { bevel: 5 })); p.line(230, 204, 290, 199, 'mustard', 3); pot(p, 178, 222, 0.9, 'iron', false); for (const x of [172, 183]) { p.part('mushroom', (s) => s.ball(x, 197, 4.4, 2.2), no); p.put(x - 1, 196, 'mushroom', 5); }
    },
    camp_dob_called(p) { PIC.camp_hills(p); p.part('russet', (s) => s.poly([[196, 206], [270, 202], [284, 220], [184, 224]], { bevel: 2 })); drawUnitInto(p, 'bridgehand', 236, 212, 1.35, { palette: 'parade' }); pot(p, 178, 222, 0.8, 'iron', false); },
    camp_dob_flasks(p) { this.camp_dob_called(p); flasks(p, 206, 242, 6); },
    hill_grave(p) {
      sky(p, 'dawn', 170, { seed: 6 }); p.ridge(146, 20, 0.006, 4, 'indigo', [4, 3, 3], { to: 190 }); p.ridge(166, 14, 0.009, 9, 'forest', [4, 3, 2], { to: 200 }); p.gradient(180, H, [['mosstuft', 3], ['mosstuft', 2], ['forest', 2]], { tex: 1.8, persp: true }); p.part('mosstuft', (s) => s.ball(320, 226, 250, 58), { bias: -0.1, dither: 0.25, line: false });
      mound(p, 320, 190); p.part('wood', (s) => { s.limb(388, 192, 1.8, 396, 152, 1.8); s.limb(391, 152, 1.8, 401, 153, 1.8); }); queue(p, 90, 250, 200, 5, 1.08, 8); if (!p.plain) drawUnitInto(p, 'gravedancer', 426, 196, 1.15, { face: -1 }); drawUnitInto(p, 'souptender', 278, 188, 1.1); p.tufts(60, 214, 350, 'mosstuft');
    },
    coldkettle(p) {
      sky(p, 'snow', 156, { seed: 7 }); p.peaks(150, [[110, 130, 60, 3], [520, 160, 74, 5]], 'pale'); p.gradient(146, H, [['shroud', 4], ['shroud', 5], ['shroud', 4], ['pale', 4]], { tex: 2, persp: true, sx: 0.012 }); street(p, [[250, 160, 0.72, 'slate'], [396, 160, 0.72, 'slate'], [320, 154, 0.5, 'ash']]);
      p.masonry([[0, 200], [0, 104], [212, 104], [212, 200]], { bw: 34, bh: 16 }); p.masonry([[428, 200], [428, 104], [W, 104], [W, 200]], { bw: 34, bh: 16 }); for (const x of [212, 428]) { p.masonry([[x - 20, 206], [x - 20, 66], [x + 20, 66], [x + 20, 206]], { bw: 22, bh: 14 }); p.part('shroud', (s) => s.ball(x, 64, 24, 6), { min: 4 }); } for (const [a, b] of [[0, 190], [450, 646]]) p.part('shroud', (s) => s.limb(a, 103, 4, b, 103, 4), { min: 4 });
      p.part('wood', (s) => s.limb(204, 78, 5, 436, 78, 5)); for (const x of [308, 332]) p.line(x, 80, x, 94, 'iron', 3); p.part('iron', (s) => { s.ball(320, 108, 19, 15); s.limb(336, 104, 3, 350, 96, 2); s.limb(306, 94, 2, 334, 94, 2); }); p.part('shroud', (s) => s.ball(320, 93, 13, 3), { min: 4 }); // the town's sign, and no steam
      for (const [x, y] of [[92, 210], [122, 212], [106, 192]]) sack(p, x, y, 1.1); stand(p, 'ottoline', 300, 210, 1.75, { face: -1, skin: 'plum' }); barrel(p, 520, 212, 1.1); barrel(p, 548, 214, 1.2); drifts(p, 206, 350); p.snowfall(170);
    },
    halt_gate(p) { halt(p); rook(p, 318, 210, 1.9, { pose: 'salute', face: -1 }); p.snowfall(90); },
    halt_gate_open(p) { halt(p); p.part('mushroom', (s) => s.poly([[298, 208], [334, 203], [346, 210], [306, 215]], { bevel: 2 }), { bias: -0.1 }); p.part('shroud', (s) => s.ball(322, 206, 15, 2.6), { min: 4, line: false }); p.snowfall(120); }, // only the red coat, with the snow settling
    camp_snow_dob(p) {  PIC.camp_snow(p); drawUnitInto(p, 'bridgehand', 436, 200, 1.3, { palette: 'parade', face: -1 }); pot(p, 420, 196, 0.6, 'iron', false); flasks(p, 356, 204, 4); },
    court_roll(p) { // the paper has gone right across the floor, and he has gone after it
      court(p, 'roll'); paper(p, Array.from({ length: 30 }, (_, i) => { const t = i / 29; return [338 + Math.sin(t * 7.5) * (16 + t * 76), 176 + t * 176, 3 + t * 11]; })); osk(p, 286, 226, 1.9, { pose: 'knee' });
    },
    court_fallen(p, last = false) { court(p, 'fallen'); for (let i = 0; i < 30; i++) p.part('linen', (s) => { const x = 236 + hash2(i, 1, 5) * 168, y = 196 + hash2(i, 2, 5) * 60; s.poly([[x, y], [x + 7, y - 2], [x + 9, y + 2], [x + 2, y + 4]], { bevel: 1 }); }, { flat: 5 }); if (!last) osk(p, 300, 222, 1.7, { pose: 'sit', face: -1 }); },
    court_fallen_last(p) { this.court_fallen(p, true); osk(p, 252, 248, 1.32, { pose: 'rest' }); }, // on the end of the row, like anybody
    court_queue(p) { // the doors are open; the living come in on the left, and the rows have thinned
      court(p, 'queue'); for (const [y, k, n] of [[200, 0.44, 9], [214, 0.56, 7], [234, 0.72, 5]]) for (let i = 0; i < n; i++) if (hash2(i, n, 13) > 0.3) person(p, 640 - i * 58 * k ** 0.6, y, k, n * 60 + i, { face: -1 });
      queue(p, -4, 268, 206, 12, 1, 21); drawUnitInto(p, 'tollwarden', 306, 206, 1.1, { face: -1 }); table(p, 344, 200, 24, 0.8); p.part('linen', (s) => { for (let i = 0; i < 4; i++) s.poly([[330, 193 - i * 2], [352, 191 - i * 2], [354, 194 - i * 2], [332, 196 - i * 2]], { bevel: 1 }); }); drawUnitInto(p, 'souptender', 380, 208, 1.1, { face: -1 }); osk(p, 446, 208, 1.5, { pose: 'sit', face: -1 }); p.glow(20, 130, 190, 170, { lift: 1 });
    },
  };
}
