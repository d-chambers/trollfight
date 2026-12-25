// Pictures of one moment: who is there, what they are doing, and what the sky is doing while the words are on screen.
// The same rule as places.js: what matters stays above y 200, and left of x 480, where the speaker's portrait stands.
import { DETAIL as D } from '../core/draw.js';
import { W, H } from './paint.js';
import { hash2 } from './raster.js';
import { lying, person, row } from './crowd.js';
import { drawUnitInto } from './units.js';
import { drawLandmark } from './scenery.js';
import { crownDown, emptyCoat, osk, paper, rook, settle, sitter, stand } from './cast.js';

export function moments({ PIC, no, flat, sky, hut, vault, flags, lantern, furrows, drifts, camp, court, bridgeScene }) {
  /** Open road and snowfield, close to the ground. Nothing here says where on the causeway it is. */
  const snowfield = (p, here = false) => { // `here`: we are standing on the road, not beside it
    sky(p, 'snow', 120, { seed: 19 }); p.peaks(122, [[70, 120, 26, 2], [600, 170, 34, 5]], 'pale', 'shroud', [4, 3, 3, 3]); p.gradient(114, H, [['pale', 3], ['pale', 4], ['shroud', 4], ['shroud', 5], ['shroud', 5]], { tex: 1.8, persp: true, sx: 0.012 });
    p.part('pale', (s) => s.poly(here ? [[292, 116], [306, 116], [470, 362], [30, 362]] : [[470, 116], [482, 116], [640, 250], [640, 330]], { bevel: 1 }), flat(3)); for (const [x, y, k] of here ? [[284, 122, 0.4], [316, 122, 0.4], [262, 138, 0.7], [336, 138, 0.7], [376, 178, 1.3], [430, 236, 2]] : [[462, 122, 0.4], [500, 124, 0.45], [446, 136, 0.7], [540, 142, 0.8]]) { p.part('stone', (s) => s.poly([[x - 5 * k, y], [x - 4 * k, y - 26 * k], [x + 4 * k, y - 26 * k], [x + 5 * k, y]], { bevel: 2 * k })); p.part('shroud', (s) => s.ball(x, y - 26 * k, 5 * k, 2 * k), { ...no, min: 4 }); }
    drifts(p, 126, 180, 'shroud', 5); drifts(p, 250, 350, 'shroud', 5);
  };
  /** Snow coming straight down, near and far. */
  const fall = (p, n = 170) => { p.snowfall(n, 23); for (let i = 0; i < n / 5; i++) { const x = hash2(i, 1, 29) * W, y = hash2(i, 2, 29) * H; p.part('shroud', (s) => s.ball(x, y, 2.1, 2.1), flat(5)); } };
  const hollow = (p, x, y, rx, ry) => { p.part('pale', (s) => s.ball(x, y, rx, ry), flat(3)); p.part('shroud', (s) => s.ball(x, y + ry * 0.22, rx * 0.95, ry * 0.8), flat(4)); };
  const sword = (p, x, y, k) => { p.part('steel', (s) => s.limb(x, y, 1.6 * k, x + 2 * k, y - 26 * k, 1.8 * k), no); p.part('gold', (s) => { s.limb(x - 5 * k, y - 26 * k, 1.3 * k, x + 9 * k, y - 25.4 * k, 1.3 * k); s.limb(x + 2 * k, y - 26 * k, 1.3 * k, x + 2.6 * k, y - 33 * k, 1.3 * k); s.ball(x + 2.6 * k, y - 34 * k, 1.9 * k); }, no); p.part('shroud', (s) => s.ball(x, y + 1, 6 * k, 1.8 * k), flat(5)); };

  /** A night on the causeway or noon in a storm: the same grey. `up` once the list has been read. */
  const causeway = (p, up) => {
    p.gradient(0, 160, [['ash', 2], ['ash', 3], ['ash', 4], ['pale', 3]], { tex: 1.4, sx: 0.007, sy: 0.03 }); p.gradient(140, H, [['pale', 3], ['pale', 3], ['pale', 4], ['pale', 3]], { tex: 1.8, persp: true, sx: 0.012 });
    p.part('ash', (s) => s.poly([[0, 208], [W, 196], [W, 250], [0, 268]], { bevel: 1 }), { ...flat(3) }); for (let i = 0; i < 40; i++) p.part('pale', (s) => s.ball(hash2(i, 1, 8) * W, 206 + hash2(i, 2, 8) * 50, 12 + hash2(i, 3, 8) * 26, 2), flat(3 + (i & 1)));
    // the cart, tail to the wind
    for (const x of [62, 150]) { p.part('wood', (s) => s.ball(x, 196, 21, 21)); p.part('ash', (s) => s.ball(x, 196, 15, 15), flat(2)); for (let a = 0; a < 4; a++) p.part('wood', (s) => s.limb(x + Math.cos(a * 0.785) * 17, 196 + Math.sin(a * 0.785) * 17, 1.7, x - Math.cos(a * 0.785) * 17, 196 - Math.sin(a * 0.785) * 17, 1.7), no); p.part('iron', (s) => s.ball(x, 196, 4.4)); }
    p.planks([[20, 182], [28, 140], [190, 140], [196, 182]], { size: 11 }); p.part('linen', (s) => s.poly([[24, 142], [34, 98], [78, 84], [142, 86], [182, 104], [192, 142]], { bevel: 8 }), { bias: -0.2, dither: 0.2 }); for (const x of [66, 108, 150]) p.line(x, 88, x + 2, 140, 'linen', 2); p.part('shroud', (s) => s.chain([[36, 98, 4], [78, 84, 5], [142, 86, 5], [180, 103, 4]]), { ...no, min: 4 });
    lantern(p, 206, 206, 1.7); p.glow(230, 170, 150, 90, { lift: 1.2 });
    stand(p, 'pell', 232, 214, 1.5, { reach: [12, -17], skin: 'moss' }); p.part('linen', (q) => q.poly([[245, 176], [260, 174], [262, 196], [248, 198]], { bevel: 1 }), { flat: 5 }); for (let i = 0; i < 5; i++) p.line(249, 180 + i * 3, 256 + (i % 3), 179.6 + i * 3, 'ash', 2); // she has got the list of them
    const LAID = ['stonefist', 'bridgehand', 'thornbow', 'duskblade', 'slinger', 'mudcaller'], RUG = ['russet', 'teal', 'mustard', 'indigo', 'russet', 'forest'];
    LAID.forEach((id, i) => {
      const x = 280 + i * 39, y = 206 - i, r = RUG[i];
      if (up) { p.part(r, (s) => s.poly([[x - 12, y + 6], [x + 14, y + 4], [x + 22, y + 16], [x - 13, y + 18]], { bevel: 2 }), { bias: -0.12 }); drawUnitInto(p, id, x, y + 10, 1.3, { palette: 'parade' }); return; }
      p.part('wool', (s) => s.ball(x - 1, y - 13, 13, 6)); person(p, x - 2, y + 22, 1.3, 700 + i, { living: true, pose: 'lie', child: false, tool: 'folded' }); // a rolled coat under each head, everything else covered
      p.part(r, (s) => { s.poly([[x - 13, y - 3], [x + 11, y - 4], [x + 22, y + 24], [x - 5, y + 27]], { bevel: 8 }); s.ball(x + 4, y + 22, 7, 7); s.ball(x + 15, y + 21, 7, 7); s.ball(x - 1, y + 6, 12, 10); }, { dither: 0.15 }); p.part('linen', (s) => s.limb(x - 12, y - 3, 2.6, x + 11, y - 4, 2.6), no); settle(p, [[x + 8, y + 16, 9, 2.2], [x + 1, y + 6, 5, 1.4]]);
    });
    p.shade((x, y) => 0.18 + Math.max(0, Math.hypot((x - 230) / 420, (y - 180) / 260) - 0.45)); for (let i = 0; i < 520; i++) { const x = hash2(i, 1, 37) * W, y = hash2(i, 2, 37) * H, l = 2 + hash2(i, 3, 37) * 5; for (let q = 0; q < l; q++) p.put(x + q, y + q * 0.35, 'shroud', 4 + (i & 1)); }
  };

  /** The hall with everyone gone from it, close to the step. The King is on the floor, and somebody has stayed. */
  const lastNight = (p, dawn) => {
    p.gradient(0, 182, dawn ? [['slate', 3], ['wax', 3], ['wax', 4], ['linen', 4]] : [['ink', 0], ['ink', 0], ['indigo', 0], ['indigo', 1]], { tex: 0.6 });
    for (const x of [70, 214, 426, 570]) { p.part(dawn ? 'light' : 'indigo', (s) => s.poly([[x - 30, 150], [x - 30, 30], [x, -14], [x + 30, 30], [x + 30, 150]], { bevel: 1 }), { flat: dawn ? 4 : 1 }); if (!dawn) for (let i = 0; i < 9; i++) p.put(x - 26 + hash2(i, x, 3) * 52, 10 + hash2(i, x, 4) * 120, 'frost', i % 3 ? 3 : 5); p.line(x, -10, x, 150, 'ash', dawn ? 2 : 1).line(x - 29, 64, x + 29, 64, 'ash', dawn ? 2 : 1).line(x - 29, 108, x + 29, 108, 'ash', dawn ? 2 : 1); p.part(dawn ? 'linen' : 'ash', (s) => s.limb(x - 33, 153, 4, x + 33, 153, 4)); }
    vault(p, { x0: -74, x1: 714, n: 5, top: -60, base: 184, ramp: dawn ? 'linen' : 'ash' });
    p.gradient(180, H, dawn ? [['linen', 3], ['linen', 4], ['linen', 4], ['linen', 3]] : [['ash', 1], ['ash', 2], ['ash', 1], ['ash', 1]], { tex: 0.6, persp: true }); flags(p, 182, H, dawn ? 'linen' : 'ash');
    for (const [w, y, h] of [[232, 196, 16], [204, 180, 16]]) p.masonry([[300 - w, y], [300 + w, y], [300 + w + 8, y + h], [300 - w - 8, y + h]], { ramp: dawn ? 'linen' : 'pale', bw: 46, bh: 16, bias: dawn ? 0 : -0.24 });
    if (dawn) { for (let y = 184; y < H; y += 1 / D) for (const x0 of [-20, 330]) for (let q = 0; q < 104; q += 1 / D) { const X = x0 + q + (y - 184) * 0.9; if (((Math.floor(X * D) + y * D) & 1) === 0) p.dab(X, y, 'light', 5); } }
    const trail = Array.from({ length: 34 }, (_, i) => { const t = i / 33; return [262 + t * 330 + Math.sin(t * 5) * 26, 224 + Math.sin(t * 8.5) * 13 + t * 26, 5 + t * 5]; });
    if (dawn) { // he went before it got light; his paper is rolled up, and the two pennies are on the step
      p.part('wool', (s) => s.ball(150, 216, 34, 12)); osk(p, 146, 226, 2.5, { pose: 'rest', crown: false }); crownDown(p, 468, 232, 2.3);
      p.part('russet', (s) => { s.poly([[180, 206], [204, 190], [250, 184], [330, 194], [354, 212], [358, 232], [186, 236]], { bevel: 12 }); s.ball(338, 214, 16, 13); s.ball(262, 206, 40, 13); }, { dither: 0.15 }); p.line(208, 222, 352, 221, 'mustard', 3).line(208, 226, 352, 225, 'mustard', 2); // somebody's shawl
      p.part('linen', (s) => s.limb(396, 216, 9, 432, 218, 9)); p.part('linen', (s) => s.ball(434, 218, 5, 9)); p.line(432, 214, 437, 220, 'ash', 3);
      for (const x of [352, 370]) { p.part('mushroom', (s) => s.ball(x, 188, 7, 3.6)); p.line(x - 4, 186.6, x + 1, 186, 'mushroom', 5); } p.glow(361, 184, 44, 26, { lift: 1 });
      for (const [x, h] of [[112, 4], [470, 5], [486, 3]]) { p.part('wax', (s) => { s.limb(x, 192, 4, x, 192 - h, 4); s.ball(x, 193, 8, 2.6); }, no); p.line(x, 186 - h, x, 183 - h, 'dark', 0); } return;
    }
    for (const [x, y, h, r] of [[104, 194, 14, 4], [120, 196, 7, 3.4], [452, 194, 10, 4], [470, 196, 18, 4]]) p.candle(x, y, h, r); p.glow(112, 176, 170, 120, { lift: 1.6 }); p.glow(462, 174, 170, 120, { lift: 1.6 });
    paper(p, trail); osk(p, 226, 234, 2.55, { pose: 'sit' }); paper(p, [[268, 200, 8], [282, 212, 8], [290, 224, 7]]);
    sitter(p, 372, 236, 1.95); sitter(p, 116, 240, 2.1, { ramp: 'forest', hair: 'hair' }); p.glow(262, 170, 200, 110, { lift: 0.7 }); p.vignette(1.4, 0.66);
  };

  /** Eleven in the reeds, or eleven where the reeve put them. */
  const watch = (p, posted) => {
    bridgeScene(p, { sky: 'night', night: true, lit: true, smoke: true }); if (posted) { for (let i = 0; i < 11; i++) person(p, 30 + i * 34, 171, 1.04, 640 + i, { child: false, tool: 'folded' }); p.glow(200, 150, 210, 40, { lift: 0.6 }); p.rain(150); return; }
    for (let i = 0; i < 11; i++) { const x = 60 + i * 37, y = 236 + (i % 3) * 5; person(p, x, y, 1.3, 640 + i, { child: false, tool: 'folded' }); p.glow(x, y - 44, 17, 13, { lift: 1.2 }); } // standing in it to the waist
    for (let i = 0; i < 11; i++) p.part('water', (s) => s.ball(60 + i * 37, 242 + (i % 3) * 5, 17, 9), { flat: 1, line: false, shade: false }); p.tufts(110, 236, 262, 'teal', { h: 30, x0: 30, x1: 470, tip: 'leather', levels: [0, 2, 3], seed: 44 });
  };
  const loaf = (p, x, y, k, i) => { p.part('mustard', (s) => s.ball(x, y, 8 * k, 5.4 * k), { bias: hash2(i, 5, 3) * 0.2 - 0.2 }); p.line(x - 3 * k, y - 2 * k, x + 2 * k, y - 1.4 * k, 'linen', 5); };

  return {
    // Osk
    standing_court_class(p) { PIC.standing_court(p); for (let i = 0; i < 7; i++) person(p, 244 + i * 26, 248, (1.5 - i * 0.12), 90 + i, { child: true, tool: 'folded', hat: ['tufts', 'bun', 'kerchief', 'bare', 'bonnet', 'cap', 'sheet'][i] }); },
    court_prim(p) { // nobody is reading
      court(p, 'prim'); stand(p, 'prim', 296, 238, 2.5, { kneel: true, reach: [15, -6], skin: 'wax' }); p.part('mustard', (s) => { s.ball(366, 238, 30, 8); s.ball(362, 232, 17, 8); }, { dither: 0.3, bias: 0.05 }); for (let i = 0; i < 60; i++) p.put(330 + hash2(i, 1, 6) * 84, 230 + hash2(i, 2, 6) * 18, 'mustard', 4);
      p.at(412, 232, 1.25, (s) => { s.part('gold', (q) => { q.limb(-10, -17, 2, 10, -17, 2); q.limb(-10, 17, 2, 10, 17, 2); q.limb(-9, -17, 1.2, -9, 17, 1.2); }, no); s.part('frost', (q) => { q.poly([[-7, -15], [7, -15], [1, 0], [-1, 0]], { bevel: 2 }); q.poly([[-1, 0], [1, 0], [7, 15], [-1, 9], [-6, 15]], { bevel: 2 }); }, no); }, 1);
    },
    court_king(p) { // as close as anyone has stood to him in years
      p.gradient(0, 220, [['ink', 0], ['indigo', 0], ['indigo', 1], ['indigo', 1]], { tex: 0.6 }); for (const x of [40, 330, 470, 610]) { p.part('frost', (s) => s.poly([[x - 40, 190], [x - 40, 30], [x, -26], [x + 40, 30], [x + 40, 190]], { bevel: 1 }), { flat: 2 }); p.line(x, -10, x, 190, 'ash', 1).line(x - 39, 62, x + 39, 62, 'ash', 1).line(x - 39, 126, x + 39, 126, 'ash', 1); }
      p.gradient(206, H, [['ash', 2], ['pale', 2], ['pale', 1]], { tex: 0.6, persp: true }); flags(p, 208, H, 'pale'); for (const [y, n, k] of [[212, 15, 0.62], [220, 13, 0.8]]) row(p, 312, 640, y, n, k, { seed: 60 + n, face: -1 }); row(p, -6, 74, 220, 4, 0.8, { seed: 71 }); p.shade((x, y) => (y < 226 ? 0.75 : 0));
      p.masonry([[96, 300], [100, -4], [178, -4], [182, 300]], { ramp: 'pale', bw: 40, bh: 26, bias: -0.1 }); p.masonry([[84, 312], [92, 278], [188, 278], [196, 312]], { ramp: 'pale', bw: 40, bh: 34 });
      for (const [x, h, r] of [[64, 34, 5], [80, 20, 4], [48, 16, 4]]) p.candle(x, 262, h, r); p.glow(66, 206, 150, 130, { lift: 1.8 }); p.glow(300, 120, 190, 150, { lift: 0.8 });
      const back = Array.from({ length: 26 }, (_, i) => { const t = i / 25; return [330 + Math.sin(t * 5.4) * 74 + t * 40, 234 + t * 126, 8 + t * 10]; }); paper(p, back);
      osk(p, 262, 306, 3.75, { pose: 'lean' }); paper(p, [[312, 172, 14], [326, 194, 13], [322, 214, 11], [330, 236, 8]]);
    },
    court_king_out(p) { // he has left his place: the same close view, with nothing to lean on
      p.gradient(0, 214, [['ink', 0], ['indigo', 0], ['indigo', 0], ['indigo', 1]], { tex: 0.6 }); for (const x of [50, 190, 330, 470, 610]) { p.part('indigo', (s) => s.poly([[x - 40, 190], [x - 40, 30], [x, -26], [x + 40, 30], [x + 40, 190]], { bevel: 1 }), { flat: 1 }); p.line(x, -10, x, 190, 'ash', 1).line(x - 39, 62, x + 39, 62, 'ash', 1).line(x - 39, 126, x + 39, 126, 'ash', 1); }
      p.gradient(206, H, [['ash', 2], ['pale', 2], ['pale', 1]], { tex: 0.6, persp: true }); flags(p, 208, H, 'pale'); p.glow(262, 130, 230, 170, { lift: 0.9 });
      person(p, 74, 244, 2.1, 505, { child: false }); person(p, 138, 236, 1.9, 512, { child: false }); // two of his front row have come after him
      paper(p, Array.from({ length: 26 }, (_, i) => { const t = i / 25; return [352 + Math.sin(t * 5.4) * 74 + t * 40, 234 + t * 126, 8 + t * 10]; }));
      osk(p, 272, 306, 3.6, { pose: 'read' }); paper(p, [[345, 166, 14], [354, 190, 13], [346, 212, 11], [352, 236, 8]]); p.vignette(1.2, 0.72);
    },
    court_crown(p) { // the paper is yours for an hour; he is asleep on the step
      court(p, 'crown'); osk(p, 372, 192, 1.36, { pose: 'asleep' }); drawUnitInto(p, 'hearthlord', 306, 174, 1.45); p.part('linen', (s) => s.limb(326, 146, 4.4, 344, 143, 4.4), { max: 5 }); paper(p, [[346, 146, 4], [350, 160, 4], [344, 173, 4]]);
    },
    court_crown_winter(p) { // he answered straight away
      court(p, 'crown'); drawUnitInto(p, 'hearthlord', 314, 174, 1.6, { palette: 'parade' }); p.part('linen', (s) => s.limb(334, 144, 4.6, 354, 141, 4.6), { max: 5 }); paper(p, [[356, 144, 4], [358, 160, 4], [346, 173, 4]]); stand(p, 'prim', 394, 186, 1.24, { face: -1 });
      osk(p, 236, 236, 1.5, { pose: 'read', closed: false }); p.candle(243, 138, 6, 2);
    },
    halt_town(p) { // no smoke, and every door open
      sky(p, 'snow', 170, { seed: 7 }); p.gradient(160, H, [['pale', 4], ['shroud', 4], ['shroud', 5]], { tex: 1.8, persp: true, sx: 0.012 }); p.masonry([[250, 176], [250, 92], [390, 92], [390, 176]], { ramp: 'pale', bw: 18, bh: 9 }); p.part('ash', (s) => s.poly([[240, 94], [320, 50], [400, 94]], { bevel: 4 })); for (const x of [270, 295, 345, 370]) p.part('frost', (s) => s.poly([[x - 6, 150], [x - 6, 114], [x, 104], [x + 6, 114], [x + 6, 150]], { bevel: 1 }), { flat: 3 }); p.part('ink', (s) => s.poly([[308, 176], [308, 128], [320, 114], [332, 128], [332, 176]], { bevel: 1 }), { flat: 0 }); p.glow(320, 150, 60, 50, { lift: 1.2 });
      for (const [x, y, k] of [[222, 180, 0.8], [420, 180, 0.8], [164, 194, 1.25], [478, 194, 1.25], [66, 222, 2.1], [574, 222, 2.1]]) { hut(p, x, y, k, { lit: false, smoke: false, roof: 'slate', wall: 'pale' }); p.part('wood', (s) => s.poly([[x + 6 * k, y], [x + 6 * k, y - 16 * k], [x + 15 * k, y - 13 * k], [x + 15 * k, y + 3 * k]], { bevel: k }), { bias: -0.1 }); settle(p, [[x, y - 50 * k, 20 * k, 3 * k], [x - 26 * k, y - 25 * k, 8 * k, 2 * k], [x + 26 * k, y - 25 * k, 8 * k, 2 * k]]); }
      for (let i = 0; i < 12; i++) { const t = (i / 12) ** 1.6; p.part('pale', (s) => { for (const d of [-0.4, 0.1, 0.5]) s.ball(320 + d * (20 + t * 130), 184 + t * 160 + d * 5, 2 + t * 6, 1 + t * 2.4); }, flat(3)); } drifts(p, 200, 350); fall(p, 130);
    },
    // Roads, camps and fields
    camp_road(p) { camp(p, 'snownight', () => { p.peaks(176, [[80, 130, 60, 2], [280, 140, 40, 3], [520, 150, 64, 6]], 'indigo', 'pale', [3, 3, 2, 2]); p.gradient(170, H, [['pale', 1], ['pale', 2], ['pale', 2], ['indigo', 2]], { tex: 1.8, persp: true }); p.pine(30, 200, 1.6, 'teal', { bias: -0.3 }); p.pine(610, 204, 1.7, 'teal', { bias: -0.3 }); drifts(p, 190, 350, 'pale', 3); }); p.snowfall(130); },
    camp_marsh_day(p) { // the bridge end of the marsh by morning; far off along the road, a roof with a bell on it
      camp(p, 'day', () => { p.ridge(150, 14, 0.009, 3, 'teal', [4, 3, 2], { to: 180 }); p.gradient(168, H, [['forest', 3], ['mosstuft', 3], ['mosstuft', 2], ['forest', 2]], { tex: 1.8, persp: true }); p.water(174, 200, 'water', [4, 3, 3], { glint: 4 }); for (const [x, k] of [[36, 1.5], [612, 1.7]]) p.tree(x, 190, k, 'forest', { bare: x < 100, seed: x }); for (const d of [-17, -6, 6, 17]) p.part('wood', (s) => s.limb(246 + d, 178, 1.6, 246 + d, 160, 1.6)); hut(p, 246, 164, 0.8, { lit: false, smoke: true, roof: 'russet' }); p.part('wood', (s) => { s.limb(240, 122, 1.2, 240, 108, 1.2); s.limb(252, 122, 1.2, 252, 108, 1.2); s.limb(237, 107, 1.6, 255, 107, 1.6); }, no); p.part('brass', (s) => s.ball(246, 115, 4, 4.6)); p.part('leather', (s) => s.poly([[236, 199], [250, 199], [300, 360], [130, 360]], { bevel: 1 }), { flat: 3, line: false }); p.tufts(80, 200, 350, 'mosstuft', { h: 14, tip: 'leather', avoid: (x, y) => Math.abs(x - 330) < 120 || (x > 120 && x < 310) }); });
      stand(p, 'nettle', 218, 254, 1.7, { reach: [15, -30], skin: 'bark' });
    },
    bridge_reeds(p) { watch(p, false); }, bridge_watch(p) { watch(p, true); },
    white_road_fallen_alone(p) { this.white_road_fallen(p, true); }, // when there is nobody left to help you with it
    white_road_fallen(p, alone = false) { // one breath, all over Murrow
      PIC.white_road(p); [[262, 168, 0.4], [386, 172, 0.44], [236, 180, 0.56], [412, 184, 0.6], [180, 196, 0.8], [438, 202, 0.84], [96, 214, 1.1], [32, 192, 0.7], [452, 236, 1.2], [122, 246, 1.4], [330, 176, 0.46]].forEach(([x, y, k], i) => { lying(p, x, y, k, 660 + i); if (k > 0.7) for (const d of [0, 5]) p.part('mushroom', (s) => s.ball(x - 16 * k + d, y - 13 * k, 2, 1.4), no); });
      if (alone) drawUnitInto(p, 'hearthlord', 318, 238, 1.6, { face: -1 }); else { stand(p, 'hodd', 292, 236, 1.9, { face: -1 }); drawUnitInto(p, 'hearthlord', 354, 234, 1.5); }
    },
    hollowell_lane(p) {
      sky(p, 'day', 150, { seed: 31 }); p.ridge(130, 20, 0.007, 4, 'forest', [4, 3, 3], { to: 170 }); drawLandmark(p, 'windmill', 120, 170, 5.4); p.gradient(166, H, [['mosstuft', 3], ['leather', 3], ['leather', 2]], { tex: 1.6, persp: true });
      p.masonry([[-6, 232], [-6, 96], [246, 116], [246, 220]], { bw: 32, bh: 15, moss: 0.3 }); p.part('stone', (s) => s.limb(-6, 94, 6, 248, 114, 5), { bias: 0.08 }); p.tufts(40, 226, 240, 'mosstuft', { x0: 0, x1: 250 });
      person(p, 272, 226, 2, 34, { face: -1, pose: 'march', child: false, tool: 'none', hat: 'bare' }); for (let i = 0; i < 6; i++) p.part('leather', (s) => s.ball(262 + i * 5, 229 + (i % 2) * 3, 4, 1.6), flat(1)); // walking, very slightly, on the spot
      stand(p, 'nettle', 356, 232, 1.95, { face: -1 }); stand(p, 'rush', 414, 230, 2, { face: -1 });
    },
    // Marshals who have come out to meet you
    marsh_road_class(p) { // in order of height, and in step
      sky(p, 'overcast', 140, { seed: 6 }); p.ridge(124, 10, 0.012, 9, 'teal', [3, 2, 2], { to: 142 }); p.water(138, 180, 'water', [3, 2, 2], { glint: 3 }); for (const [x, k] of [[50, 1.2], [600, 1.4]]) p.tree(x, 178, k, 'forest', { bare: true, seed: x }); p.gradient(172, H, [['mosstuft', 2], ['mosstuft', 2], ['forest', 2]], { tex: 1.8, persp: true });
      p.part('leather', (s) => s.poly([[-10, 196], [650, 190], [650, 250], [-10, 260]], { bevel: 1 }), { flat: 3 }); p.stones(10, 200, 250); p.tufts(70, 262, 350, 'mosstuft', { h: 14, tip: 'leather' }); p.tufts(40, 176, 194, 'mosstuft', { h: 9, tip: 'leather' });
      stand(p, 'marrable', 128, 236, 2.4, { face: -1, skin: 'slate' }); for (let i = 0; i < 7; i++) person(p, 198 + i * 40, 234, (16 - i) / 9.4, 90 + i, { child: true, pose: 'march', tool: i === 6 ? 'none' : 'book', face: -1, hat: ['tufts', 'bun', 'kerchief', 'bare', 'bonnet', 'cap', 'sheet'][i] }); p.part('mustard', (s) => s.limb(428, 216, 1.1, 434, 209, 1.1), no); // the smallest has a pencil
    },
    hill_road_carts(p) {
      sky(p, 'day', 140, { seed: 21 }); p.ridge(118, 24, 0.007, 2, 'forest', [4, 3, 3], { to: 160 }); for (const [x, k] of [[40, 1.1], [606, 1.2]]) p.tree(x, 166, k, 'forest', { seed: x }); p.gradient(152, H, [['mosstuft', 3], ['leather', 3], ['leather', 3], ['leather', 2]], { tex: 1.8, persp: true }); let n = 0;
      for (const x0 of [212, 352]) { for (let q = 0; q < 8; q++) for (let i = 0; i < 8 - (q > 5 ? q - 5 : 0); i++) loaf(p, x0 + 8 + i * 15 + (q % 2) * 6 + (q > 5 ? (q - 5) * 7 : 0), 190 - q * 11, 1.1, n++); p.planks([[x0 - 6, 214], [x0 - 4, 190], [x0 + 126, 190], [x0 + 126, 214]], { size: 12 }); for (const x of [x0 + 24, x0 + 98]) { p.part('wood', (s) => s.ball(x, 222, 18, 18)); p.part('dark', (s) => s.ball(x, 222, 12, 12), { flat: 1 }); for (let a = 0; a < 3; a++) p.part('wood', (s) => s.limb(x + Math.cos(a) * 14, 222 + Math.sin(a) * 14, 1.6, x - Math.cos(a) * 14, 222 - Math.sin(a) * 14, 1.6), no); } }
      stand(p, 'harrow', 134, 250, 3.3, { w: 11, reach: [15, -17], skin: 'clay' }); p.stones(8, 256, 350);
    },
    rook_road(p) { snowfield(p, true); for (let i = 0; i < 30; i++) { const t = (i / 30) ** 1.5; for (const d of [-0.28, 0.24]) p.part('ash', (s) => s.ball(299 - t * 49 + d * (14 + t * 426), 122 + t * 236, 1 + t * 6, 0.6 + t * 2.4), flat(4)); } sword(p, 158, 232, 1.7); rook(p, 246, 240, 3.6, { pose: 'salute', face: -1 }); settle(p, [[226, 160, 11, 3], [266, 160, 11, 3], [246, 107, 0.1, 0.1]]); fall(p); },
    // Small things by the road
    milestone_drummer(p) {
      PIC.white_road(p); p.part('stone', (s) => s.poly([[196, 236], [200, 196], [216, 186], [234, 196], [240, 236]], { bevel: 5 })); p.part('shroud', (s) => s.ball(218, 236, 32, 5), flat(5)); p.line(210, 212, 210, 224, 'stone', 1).line(216, 212, 224, 212, 'stone', 1).line(224, 212, 224, 224, 'stone', 1);
      person(p, 218, 214, 2, 21, { living: true, child: false, tool: 'folded', hat: 'tall' }); p.part('shroud', (s) => s.limb(224, 186, 2.4, 232, 188, 2.4), no); // sitting on it, hands under his arms, a white strip at one wrist
    },
    mittens_post(p) {
      snowfield(p); p.part('wood', (s) => s.limb(236, 229, 10, 238, 112, 9)); p.planks([[204, 150], [286, 146], [288, 172], [206, 176]], { size: 13 }); p.line(216, 162, 262, 160, 'dark', 0).line(216, 168, 250, 166, 'dark', 0); settle(p, [[236, 238, 32, 5]]);
      for (const [x, f] of [[222, -1], [254, 1]]) { p.part('mushroom', (s) => { s.ball(x, 91, 13, 15); s.limb(x + f * 11, 98, 5, x + f * 18, 90, 4.6); s.limb(x, 98, 9.6, x, 108, 9.6); }); p.part('linen', (s) => s.limb(x - 8, 109, 4.4, x + 8, 109, 4.4)); p.line(x - 5, 88, x + 5, 88, 'linen', 5).line(x - 5, 93, x + 5, 93, 'linen', 4); }
      p.part('russet', (s) => s.chain([[230, 112, 1.4], [238, 120, 1.4], [246, 112, 1.4]]), no); for (let i = 0; i < 9; i++) { const t = i / 9; p.part('pale', (s) => s.ball(300 + t * 170 + (i % 2) * 7, 236 - t * 88 + (i % 2) * 6, 8 - t * 5.4, 3.4 - t * 2), flat(2)); } // one set of prints, there and back
    },
    // Bases with nobody in them
    schoolhouse_left(p) { // seven slates, in order of size
      PIC.schoolhouse_back_room(p, true); p.part('fire', (s) => s.poly([[78, 176], [104, 176], [104, 190], [78, 190]], { bevel: 1 }), { flat: 3 }); for (let i = 0; i < 7; i++) { const w = 27 - i * 2.4, y = 184 - i * 5; p.part('wood', (s) => s.poly([[320 - w, y - 5], [320 + w, y - 5], [320 + w + 1.5, y], [320 - w - 1.5, y]], { bevel: 1.2 })); p.part('ash', (s) => s.poly([[322 - w, y - 5], [318 + w, y - 5], [318 + w, y - 3], [322 - w, y - 3]], { bevel: 0.5 }), { flat: 1, line: false, shade: false }); }
      p.part('iron', (s) => { s.poly([[66, 210], [66, 158], [116, 158], [116, 210]], { bevel: 5 }); s.limb(91, 158, 5, 91, -4, 5); s.limb(62, 158, 3, 120, 158, 3); }); p.part('fire', (s) => s.poly([[78, 174], [104, 174], [104, 192], [78, 192]], { bevel: 2 }), { flat: 4 }); for (const x of [84, 91, 98]) p.line(x, 174, x, 192, 'iron', 1); p.glow(91, 184, 90, 60, { lift: 1.4 });
    },
    grange_empty(p) { // swept, with a loaf on the gatepost
      p.quiet = true; PIC.grange_yard(p); p.quiet = false; for (const [x, y] of [[196, 252], [444, 252]]) { p.masonry([[x - 17, y], [x - 14, 176], [x + 14, 176], [x + 17, y]], { bw: 17, bh: 13, moss: 0.3 }); p.part('stone', (s) => s.poly([[x - 20, 177], [x - 17, 167], [x + 17, 167], [x + 20, 177]], { bevel: 3 })); } loaf(p, 196, 160, 2.2, 5); p.part('linen', (s) => s.poly([[184, 184], [206, 182], [208, 202], [186, 204]], { bevel: 1 }), { flat: 5 }); for (const y of [188, 192, 196]) p.line(188, y, 203 - (y % 3) * 2, y - 1, 'ash', 2);
    },
    // The hills
    grange_yard(p) { PIC.grange_yard(p); stand(p, 'harrow', 150, 262, 3.1, { w: 11, reach: [15, -17], skin: 'clay' }); loaf(p, 206, 206, 1.5, 3); },
    grange_fallen(p) { // past the wall they are still hoeing
      sky(p, 'day', 100, { seed: 14 }); p.ridge(86, 16, 0.008, 5, 'forest', [4, 3, 3], { to: 120 }); p.gradient(104, 170, [['leather', 3], ['leather', 3], ['leather', 2]], { tex: 1, persp: true }); furrows(p, 106, 'leather'); for (const [y, n, k] of [[116, 17, 0.36], [128, 14, 0.5], [143, 12, 0.68]]) row(p, 10, 630, y, n, k, { seed: n, pose: 'hoe', child: false });
      p.masonry([[0, 172], [0, 146], [W, 146], [W, 172]], { bw: 26, bh: 13, moss: 0.2 }); p.part('stone', (s) => s.limb(-6, 145, 4, 646, 145, 4), { bias: 0.08 }); p.gradient(172, H, [['leather', 2], ['leather', 3], ['leather', 2]], { tex: 1.4, persp: true });
      let n = 0; for (let r = 0; r < 7; r++) for (let i = 0; i < 26 - r * 3; i++) loaf(p, 60 + r * 21 + i * 15 + hash2(n, 1, 7) * 6, 214 - r * 10 + hash2(n, 2, 7) * 4, 1, n++);
      p.push(312, 220, -1.36, 3.1); stand(p, 'harrow', 0, 0, 1, { w: 11, look: { lid: 0.7 } }); p.pop(); for (let i = 0; i < 34; i++) loaf(p, 90 + hash2(i, 3, 7) * 360, 222 + hash2(i, 4, 7) * 26, 1.1, i + 90);
    },
    hill_grave_plain(p) { p.plain = true; PIC.hill_grave(p); p.plain = false; },
    sexton_rest(p) { PIC.sexton_rest(p); drawUnitInto(p, 'isk', 252, 214, 1.7); },
    schoolhouse_after(p) { // on a chair made for someone aged seven
      p.after = true; PIC.schoolhouse(p); p.after = false; p.part('wood', (s) => { s.limb(136, 210, 2, 136, 188, 2); s.limb(168, 210, 2, 168, 192, 2); s.limb(132, 192, 2.4, 172, 192, 2.4); s.limb(134, 192, 2, 132, 164, 2); }); stand(p, 'marrable', 152, 208, 1.75, { kneel: true, skin: 'slate' });
      for (const q of [[[180, 220], [204, 216], [198, 230], [186, 228]], [[208, 222], [226, 218], [230, 230], [212, 234]]]) { p.part('wood', (s) => s.poly(q, { bevel: 1.4 })); p.part('ash', (s) => s.poly(q.map(([x, y]) => [x + (205 - x) * 0.14, y + (225 - y) * 0.24]), { bevel: 1 }), { flat: 1 }); } // her slate, in two pieces
    },
    rook_kneeling(p) { snowfield(p); hollow(p, 226, 232, 96, 15); for (let i = 0; i < 7; i++) p.part('pale', (s) => s.ball(20 + i * 25, 240 + (i % 2) * 7, 7, 3), flat(3)); sword(p, 334, 226, 1.9); rook(p, 220, 234, 3.5, { pose: 'kneel' }); fall(p); },
    rook_snow(p) { // her helmet is off, and she is looking at it come down
      snowfield(p); hollow(p, 262, 212, 206, 25); rook(p, 262, 212, 5, { pose: 'lie' });
      p.part('steel', (s) => { s.ball(438, 214, 24, 19); s.poly([[418, 214], [460, 214], [464, 229], [414, 229]], { bevel: 5 }); }); p.line(416, 218, 461, 218, 'gold', 4); p.part('shroud', (s) => s.chain([[446, 197, 5], [462, 188, 7], [480, 196, 4]])); settle(p, [[434, 196, 13, 3]]); p.candle(92, 226, 15, 3.4); p.glow(92, 200, 46, 34, { lift: 0.6 }); fall(p, 200);
    },
    rook_coat(p) { snowfield(p); hollow(p, 262, 212, 206, 25); emptyCoat(p, 262, 220, 5.4); settle(p, [[214, 178, 26, 5], [262, 174, 30, 5], [316, 180, 34, 5], [178, 190, 16, 4], [350, 200, 18, 4], [236, 200, 14, 3], [290, 214, 22, 4], [326, 222, 20, 3]]); p.part('steel', (s) => { s.ball(438, 214, 24, 19); s.poly([[418, 214], [460, 214], [464, 229], [414, 229]], { bevel: 5 }); }); p.line(416, 218, 461, 218, 'gold', 4); settle(p, [[436, 197, 22, 6], [404, 228, 30, 4]]); p.part('wax', (s) => { s.limb(92, 226, 3.4, 92, 211, 3.4); s.ball(92, 226, 6, 2.4); }, no); p.line(92, 208, 92, 205, 'dark', 0); for (let q = 0; q < 34; q++) p.put(92 + Math.sin(q * 0.34) * (1 + q * 0.12), 203 - q, 'ash', 3); settle(p, [[92, 210, 3.4, 1.4]]); fall(p, 230); },
    rook_up(p) { snowfield(p); hollow(p, 344, 232, 110, 14); hollow(p, 336, 228, 66, 8); rook(p, 220, 236, 3.5, { pose: 'up' }); settle(p, [[204, 158, 8, 2], [238, 160, 6, 2]]); fall(p); },
    causeway_row(p) { causeway(p, false); }, causeway_called(p) { causeway(p, true); },
    court_last_night(p) { lastNight(p, false); }, court_empty_dawn(p) { lastNight(p, true); },
    bridge_eleven(p) { bridgeScene(p, { sky: 'night', night: true, lit: false, smoke: false }); for (let i = 0; i < 11; i++) lying(p, 34 + i * 34, 173, 0.86, 640 + i, { child: false }); p.rain(200); },
  };
}
