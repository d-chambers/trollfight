// Pictures for the three roads off the main one: the Drowned Toll, the Night Fair and the Quiet Quarry.
// The same rule as places.js: what matters stays above y 200, and left of x 480, where the speaker's portrait stands.
import { DETAIL as D } from '../core/draw.js';
import { W, H } from './paint.js';
import { hash2 } from './raster.js';
import { person } from './crowd.js';
import { sitter, stand } from './cast.js';
import { chain } from './units_parade.js';
import { drawUnitInto } from './units.js';
import { barrel, eels, heaps, sack, stall, table } from './props.js';

export function sides({ no, flat, sky, hut, lantern, drifts, camp, court }) {
  // The Drowned Toll
  /** A length of causeway standing out of the water, ragged at the ends where it has gone. */
  const bank = (p, x0, x1, y, h) => {
    p.masonry([[x0, y], [x1, y], [x1 + 6, y + h], [x0 - 6, y + h]], { bw: 26, bh: 11, moss: 0.35, seed: x0 | 0 }); p.part('stone', (s) => s.poly([[x0 - 2, y - 7], [x1 + 2, y - 7], [x1 + 5, y + 2], [x0 - 5, y + 2]], { bevel: 2 }), { bias: 0.08 });
    for (const [x, d] of [[x0, -1], [x1, 1]]) for (let i = 0; i < 4; i++) p.part('stone', (s) => s.poly([[x + d * (4 + i * 9), y + h], [x + d * (2 + i * 9), y + 8 + i * 4], [x + d * (12 + i * 9), y + 10 + i * 4], [x + d * (15 + i * 9), y + h]], { bevel: 2 }), { bias: -0.1 });
    for (let x = x0 - 40; x < x1 + 40; x += 3) p.put(x, y + h + (hash2(x | 0, 1, 4) * 3 | 0), 'water', 5);
  };
  const boat = (p, x, y, k = 1) => { p.planks([[x - 46 * k, y - 10 * k], [x + 46 * k, y - 10 * k], [x + 38 * k, y + 5 * k], [x - 38 * k, y + 5 * k]], { size: 6 }); p.part('wood', (s) => s.limb(x - 47 * k, y - 11 * k, 2.4 * k, x + 47 * k, y - 11 * k, 2.4 * k)); for (const d of [-40, 40]) p.part('wood', (s) => s.limb(x + d * k, y - 10 * k, 2 * k, x + d * k, y - 30 * k, 2 * k)); for (let q = -44; q < 44; q += 2) p.put(x + q * k, y + 6 * k, 'water', 5); };
  /** A roof with the water up to its eaves. */
  const drowned = (p, x, y, k, ramp) => { p.part(ramp, (s) => s.poly([[x - 32 * k, y], [x - 20 * k, y - 24 * k], [x + 20 * k, y - 26 * k], [x + 32 * k, y]], { bevel: 5 })); for (let r = 1; r < 4; r++) p.line(x - (32 - r * 3) * k, y - r * 6 * k, x + (32 - r * 3) * k, y - r * 6 * k, ramp, 1, { over: true }); p.part('stone', (s) => s.limb(x + 12 * k, y - 22 * k, 3 * k, x + 12 * k, y - 34 * k, 3 * k)); for (let q = -36; q < 36; q += 2) p.put(x + q * k, y + 1, 'water', 5); };
  /** The house the marsh pays at: a square tower with the great chain going through it. */
  const chainHouse = (p, x, y) => {
    chain(p, [[-10, 128], [90, 150], [190, 152], [x - 40, 128]], 'iron'); chain(p, [[x + 40, 128], [x + 120, 152], [x + 210, 158], [650, 138]], 'iron');
    p.masonry([[x - 46, y], [x - 42, 72], [x + 42, 72], [x + 46, y]], { bw: 24, bh: 12, moss: 0.25 }); p.part('ash', (s) => s.poly([[x - 56, 76], [x - 20, 32], [x + 22, 30], [x + 56, 76]], { bevel: 7 }), { dither: 0.2 }); for (let r = 1; r < 6; r++) p.line(x - 54 + r * 6, 76 - r * 7, x + 54 - r * 6, 76 - r * 7, 'ash', 1, { over: true });
    p.part('mustard', (s) => s.poly([[x + 6, 50], [x + 28, 48], [x + 32, 62], [x + 8, 64]], { bevel: 1 }), { bias: -0.15 }); // a patch, badly matched
    p.part('dark', (s) => s.poly([[x - 11, y - 1], [x - 11, y - 28], [x, y - 37], [x + 11, y - 28], [x + 11, y - 1]], { bevel: 1 }), { flat: 1 });
    for (const [wx, wy] of [[-23, 102], [23, 102]]) { p.part('fire', (s) => s.poly([[x + wx - 6, wy + 9], [x + wx - 6, wy - 6], [x + wx, wy - 12], [x + wx + 6, wy - 6], [x + wx + 6, wy + 9]], { bevel: 1 }), { flat: 4 }); p.line(x + wx, wy - 11, x + wx, wy + 9, 'iron', 1).line(x + wx - 6, wy, x + wx + 6, wy, 'iron', 1); p.glow(x + wx, wy, 46, 34, { lift: 1.2 }); }
    for (const d of [-1, 1]) { p.part('iron', (s) => s.ball(x + d * 43, 128, 10, 10)); p.part('dark', (s) => s.ball(x + d * 43, 128, 4, 4), { flat: 1 }); }
  };
  /** The same house from a long way down the causeway. */
  const chainHouseFar = (p, x, y) => {
    p.masonry([[x - 20, y + 14], [x - 18, y - 30], [x + 18, y - 30], [x + 20, y + 14]], { bw: 12, bh: 7, bias: -0.25 }); p.part('ash', (s) => s.poly([[x - 25, y - 28], [x - 8, y - 50], [x + 10, y - 51], [x + 25, y - 28]], { bevel: 4 }), { bias: -0.2 });
    for (const d of [-9, 9]) p.part('fire', (s) => s.poly([[x + d - 3, y - 12], [x + d - 3, y - 20], [x + d + 3, y - 20], [x + d + 3, y - 12]], { bevel: 1 }), { flat: 4 }); p.glow(x, y - 14, 50, 26, { lift: 1 });
  };
  const flood = (p, k) => {
    sky(p, k, 152, { seed: 14 }); if (k === 'night') p.stars(80, 120); p.ridge(136, 9, 0.012, 9, 'teal', [2, 2, 1], { to: 156 }); p.water(146, H, 'water', k === 'night' ? [2, 1, 1] : [3, 2, 1], { glint: 4 });
    for (const [x, y, s] of [[34, 188, 1.3], [566, 168, 0.9], [616, 192, 1.4], [96, 162, 0.6]]) { p.tree(x, y, s, 'teal', { bare: true, seed: x, bias: -0.2 }); for (let q = -14; q < 14; q += 2) p.put(x + q * s, y + 1, 'water', 5); }
  };

  // The Night Fair
  const PAPER = ['russet', 'mustard', 'teal', 'turnip', 'frost'];
  /** A rope of paper lanterns hung between two points. `out`: they have just been put out, and smoke. */
  const rope = (p, x0, y0, x1, y1, n, k, { out = false, seed = 0 } = {}) => {
    const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 24 * k]; for (let i = 0; i < 24; i++) p.line(...at(i / 24), ...at((i + 1) / 24), 'wood', 2);
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.5) / n), r = PAPER[(i + seed) % 5]; p.part(r, (s) => s.ball(x, y + 8 * k, 6 * k, 6.6 * k), out ? { bias: -0.25 } : { flat: 4 }); p.line(x - 3 * k, y + 1.6 * k, x + 3 * k, y + 1.6 * k, 'wood', 1);
      if (out) { for (let q = 0; q < 12; q++) p.put(x + Math.sin(q * 0.7 + i) * 1.8, y - 1 - q * 2, 'ash', 5); } else { p.part('fire', (s) => s.ball(x, y + 9 * k, 2.6 * k, 3.4 * k), flat(5)); p.glow(x, y + 9 * k, 34 * k, 28 * k, { lift: 1.1 }); }
    }
  };
  const pole = (p, x, y, h) => p.part('wood', (s) => s.limb(x, y, 3, x, y - h, 2.2));
  const fairground = (p) => {
    sky(p, 'night', 160, { seed: 41 }); p.stars(120, 120); p.ridge(128, 26, 0.008, 6, 'indigo', [2, 1, 1], { to: 170 }); p.ridge(150, 10, 0.011, 8, 'forest', [2, 1, 1], { to: 180 }); p.gradient(156, H, [['mosstuft', 1], ['leather', 2], ['leather', 2], ['leather', 1]], { tex: 1.6, persp: true });
  };
  const tent = (p, x, y, k, a, b, lit = true) => {
    for (let i = 0; i < 6; i++) { const l = x + (-42 + i * 14) * k, r = l + 14 * k, tl = x + (-6 + i * 2) * k; p.part(i % 2 ? a : b, (s) => s.poly([[l, y - 34 * k], [tl, y - 78 * k], [tl + 2 * k, y - 78 * k], [r, y - 34 * k]], { bevel: 1.2 }), no); p.part(i % 2 ? a : b, (s) => s.poly([[l + 3 * k, y], [l, y - 34 * k], [r, y - 34 * k], [r - (i === 5 ? 3 * k : 0), y]], { bevel: 1.2 }), { bias: -0.12 }); }
    p.part(lit ? 'fire' : 'dark', (s) => s.poly([[x - 10 * k, y], [x - 2 * k, y - 32 * k], [x + 4 * k, y - 32 * k], [x + 11 * k, y]], { bevel: 1 }), { flat: lit ? 4 : 1 }); p.line(x, y - 78 * k, x, y - 88 * k, 'wood', 3); p.part('mustard', (s) => s.poly([[x, y - 88 * k], [x + 12 * k, y - 85 * k], [x, y - 81 * k]], { bevel: 1 }), no); if (lit) p.glow(x, y - 12 * k, 50 * k, 34 * k, { lift: 1.2 });
  };
  /** A stack of small torn receipts, tied across the middle. */
  const bundle = (p, x, y, k, h) => { for (let i = 0; i < h; i++) { const d = (hash2(i, x | 0, 4) - 0.5) * 5 * k; p.part('linen', (s) => s.poly([[x - 11 * k + d, y - i * 3 * k], [x - 10 * k + d, y - (i * 3 + 3) * k], [x + 10 * k + d, y - (i * 3 + 3.6) * k], [x + 11 * k + d, y - (i * 3 + 0.4) * k]], { bevel: 0.8 }), { flat: 3 + (i % 3) }); } p.line(x, y, x, y - h * 3 * k, 'russet', 3).line(x + 1, y, x + 1, y - h * 3 * k, 'russet', 2); };
  const bundles = (p) => (x, y, k) => { for (let i = 0; i < 3; i++) bundle(p, x + (-22 + i * 22) * k, y, k * 0.85, 3 + i); };
  /** A book lying open, `w` to each side, with lines that are only lines. */
  const book = (p, x, y, w, rows, d = 10) => {
    p.part('leather', (s) => s.poly([[x - w - 6, y + d + 3], [x - w + 2, y - 3], [x + w - 2, y - 3], [x + w + 6, y + d + 3]], { bevel: 1.4 }));
    for (const e of [-1, 1]) { p.part('linen', (s) => s.poly([[x, y], [x + e * (w - 2), y - 2], [x + e * (w + 2), y + d], [x, y + d + 1]], { bevel: 1 }), { flat: 5 }); for (let i = 0; i < rows; i++) p.line(x + e * 5, y + 2 + i * 2.6, x + e * (w - 4 - (i * 7) % 9), y + 1.4 + i * 2.6, 'dark', 2); } p.line(x, y, x, y + d, 'linen', 2);
  };

  // The Quiet Quarry
  /** Rows of names, cut small. Nobody could read them from here; the older ones are nearly gone. */
  const names = (p, x0, y0, x1, y1, step, seed, worn = 0) => {
    for (let y = y0, r = 0; y < y1; y += step, r++) for (let x = x0 + hash2(r, 1, seed) * 8; x < x1 - 14;) { const w = 12 + hash2(x | 0, r, seed) * 20; if (x + w > x1) break; if (hash2(x | 0, r, seed + 1) > worn) for (let q = 0; q < w; q += 3) { const h = 2 + hash2(q, x | 0, seed) * step * 0.36; p.line(x + q, y, x + q + (hash2(q, r, x | 0) - 0.5) * 2, y + h, 'stone', 1, { over: true }); if (hash2(q, r + 3, seed) > 0.5) p.line(x + q, y + h / 2, x + q + 2, y + h / 2, 'stone', 1, { over: true }); } x += w + 7; }
  };
  /** One bench of the quarry: a sawn face in tall blocks, with snow along the top. */
  const face = (p, x0, x1, y0, y1, bw, seed, bias = 0) => { p.masonry([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { ramp: 'stone', bw, bh: (y1 - y0) / 2 + 0.5, bias, seed }); p.part('shroud', (s) => { s.limb(x0, y0 - 2, 4, x1, y0 - 2, 4); for (let x = x0 + 8; x < x1; x += 26) s.ball(x + hash2(x, 1, seed) * 12, y0, 14, 4); }, { ...no, min: 4 }); };
  const crane = (p, x, y) => {
    p.part('wood', (s) => { s.limb(x, y, 4, x, y - 128, 3); s.limb(x, y - 30, 3, x + 86, y - 138, 2.6); s.limb(x - 26, y, 3, x, y - 60, 2.4); s.limb(x + 26, y, 3, x, y - 60, 2.4); }); p.line(x, y - 127, x + 86, y - 138, 'linen', 2); p.line(x + 85, y - 136, x + 85, y - 84, 'linen', 3); p.line(x + 85, y - 84, x + 66, y - 70, 'linen', 3).line(x + 85, y - 84, x + 104, y - 70, 'linen', 3);
    p.part('stone', (s) => s.poly([[x + 62, y - 70], [x + 108, y - 70], [x + 108, y - 44], [x + 62, y - 44]], { bevel: 3 })); p.part('shroud', (s) => s.limb(x + 64, y - 71, 2.6, x + 106, y - 71, 2.6), { min: 4 });
  };
  const cutting = (p, night) => {
    sky(p, night ? 'snownight' : 'snow', 130, { seed: 27 }); if (night) p.stars(60, 60); p.gradient(120, H, [['pale', 3], ['shroud', 4], ['shroud', 4], ['shroud', 5]], { tex: 1.8, persp: true, sx: 0.012 });
    face(p, 330, 660, 48, 110, 58, 3, -0.16); face(p, -10, 250, 28, 104, 66, 4, -0.12); face(p, 210, 660, 96, 180, 74, 5, -0.05);
    face(p, 56, 424, 58, 196, 92, 6, 0.06); names(p, 66, 68, 418, 188, 10, 12, 0.12);
    crane(p, 512, 206); for (const [x, y, w] of [[36, 214, 34], [600, 212, 30], [566, 224, 24]]) { p.part('stone', (s) => s.poly([[x - w, y], [x - w, y - 26], [x + w, y - 26], [x + w, y]], { bevel: 3 })); p.part('shroud', (s) => s.limb(x - w + 2, y - 27, 4, x + w - 2, y - 27, 4), { ...no, min: 4 }); }
    drifts(p, 196, 350, 'shroud', 5); for (let i = 0; i < 12; i++) p.part('shroud', (s) => s.ball(40 + i * 36, 198 + hash2(i, 1, 6) * 4, 26, 5), flat(4 + (i & 1)));
    if (night) { p.shade((x, y) => 2.1 - Math.max(0, 1 - Math.hypot((x - 250) / 210, (y - 150) / 110)) * 2.1); lantern(p, 232, 206, 1.6); p.glow(246, 160, 150, 90, { lift: 1 }); } p.snowfall(120);
  };
  const headstone = (p, x, y, k, o = {}) => p.part('stone', (s) => { s.poly([[x - 11 * k, y], [x - 11 * k, y - 22 * k], [x + 11 * k, y - 22 * k], [x + 11 * k, y]], { bevel: 2 * k }); s.ball(x, y - 22 * k, 11 * k, 9 * k); }, o);

  return {
    drowned_toll(p) {
      flood(p, 'dusk'); drowned(p, 150, 170, 0.8, 'leather'); drowned(p, 458, 164, 0.62, 'russet'); drowned(p, 82, 204, 1.15, 'russet');
      bank(p, 226, 378, 184, 24); chainHouse(p, 302, 178); bank(p, 490, 660, 196, 24); boat(p, 424, 226, 0.9); p.line(388, 199, 340, 180, 'linen', 3); lantern(p, 362, 178, 1.1);
      p.glow(302, 232, 90, 30, { lift: 0.9 }); p.tufts(40, 216, 350, 'forest', { h: 18, tip: 'leather', avoid: (x, y) => y < 246 && x > 180 && x < 480 });
    },
    toll_ledgers(p) { // sixty years of books, the bottom shelf wet through, and one letter
      p.masonry([[0, 0], [W, 0], [W, 216], [0, 216]], { bw: 40, bh: 20, bias: -0.26, moss: 0.2 }); p.water(208, H, 'water', [2, 1, 1], { glint: 4 });
      for (const [x0, x1] of [[24, 176], [344, 474]]) {
        p.planks([[x0, 212], [x0, 36], [x1, 36], [x1, 212]], { size: 14, vertical: true, bias: -0.35 }); let n = x0;
        for (const y of [76, 116, 156, 196]) { for (let x = x0 + 5; x < x1 - 9; n++) { const w = 5 + hash2(n, 1, 4) * 6, h = 20 + hash2(n, 2, 4) * 11; if (hash2(n, 3, 4) < 0.93) { p.part(y === 196 ? 'teal' : ['leather', 'russet', 'wood', 'indigo', 'leather'][n % 5], (s) => s.poly([[x, y], [x, y - h], [x + w, y - h], [x + w, y]], { bevel: 1.4 }), { bias: y === 196 ? -0.25 : -0.05 }); p.line(x + 2, y - h + 5, x + w - 2, y - h + 5, 'gold', 4); } x += w + 1; } p.part('wood', (s) => s.limb(x0 - 3, y + 2, 2.6, x1 + 3, y + 2, 2.6)); }
        for (const x of [x0 - 2, x1 + 2]) p.part('wood', (s) => s.limb(x, 214, 4, x, 32, 4));
      }
      p.part('iron', (s) => s.ball(560, 118, 46, 46)); p.part('dark', (s) => s.ball(560, 118, 34, 34), flat(1)); for (let a = 0; a < 6; a++) p.part('iron', (s) => s.limb(560, 118, 3, 560 + Math.cos(a * 1.047) * 52, 118 + Math.sin(a * 1.047) * 52, 3)); chain(p, [[604, 104], [640, 70]], 'iron'); chain(p, [[520, 134], [508, 220]], 'iron');
      table(p, 260, 180, 78, 1.35); chain(p, [[260, -6], [260, 78]], 'iron'); p.part('iron', (s) => s.poly([[242, 98], [252, 80], [268, 80], [278, 98]], { bevel: 2 })); p.part('fire', (s) => s.ball(260, 101, 6, 5), flat(5)); p.glow(260, 140, 150, 110, { lift: 2 });
      p.part('linen', (s) => s.poly([[232, 168], [286, 166], [294, 180], [230, 182]], { bevel: 1 }), { flat: 5 }); for (let i = 0; i < 4; i++) p.line(238 - i * 0.3, 170 + i * 2.6, 282 - (i * 11) % 17, 169 + i * 2.6, 'dark', 2); p.line(232, 174, 290, 172.6, 'linen', 3, { over: true }); p.part('blood', (s) => s.ball(284, 177, 3.4, 2.4), no); // folded once, and sealed
      p.part('leather', (s) => { for (let i = 0; i < 3; i++) s.poly([[196 + i, 178 - i * 6], [196 + i, 172 - i * 6], [222 - i, 172 - i * 6], [222 - i, 178 - i * 6]], { bevel: 1.4 }); }); p.part('ink', (s) => s.ball(306, 174, 5, 5)); p.part('shroud', (s) => s.limb(307, 169, 0.8, 318, 148, 2), no); p.vignette(1.3, 0.66);
    },
    toll_rope(p) { // one knot for each of them; a length of it is tied in another hand
      p.masonry([[0, 0], [W, 0], [W, 216], [0, 216]], { bw: 40, bh: 20, bias: -0.24, moss: 0.25, seed: 5 }); p.water(208, H, 'water', [2, 1, 1], { glint: 4 });
      for (const x of [30, 250, 470]) p.part('wood', (s) => { s.limb(x, 210, 6, x, -6, 6); }); p.part('wood', (s) => s.limb(-6, 30, 7, 646, 30, 7));
      const loops = [[52, 226, 58], [52, 226, 92], [52, 226, 126], [274, 448, 58], [274, 448, 92], [274, 448, 126]];
      loops.forEach(([x0, x1, y], n) => { // small and hard for four lengths; then a beginner's, which get better as they go
        const late = n > 3, at = (t) => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * 26]; for (const x of [x0, x1]) p.part('iron', (s) => s.limb(x, y - 4, 2.4, x, y + 3, 2.4), no); p.part('linen', (s) => s.chain(Array.from({ length: 17 }, (_, i) => [...at(i / 16), 2.2])), no);
        const count = late ? 9 : 16, seven = n === 3; for (let i = 1; i < count + (seven ? 1 : 0); i++) { if (seven && i === 9) continue; const [x, q] = at(seven && i > 9 ? 0.6 + (i - 10) * 0.036 : i / count), r = late ? 7.6 - (n - 4) * 1.8 - i * 0.2 : seven && i > 9 ? 2.4 : 3.6; // seven together, tied smaller than the rest
          p.part('linen', (s) => { s.ball(x, q, r, r * 0.9); if (r > 5) { s.ball(x + (i % 2 ? 3 : -3), q + 3, r * 0.7, r * 0.6); s.limb(x - 2, q + 3, 1.2, x + (i % 2 ? -6 : 5), q + r + 5, 1); } }); p.line(x - r * 0.5, q - r * 0.5, x + r * 0.5, q + r * 0.5, 'linen', 1); if (r > 5) p.line(x + r * 0.5, q - r * 0.4, x - r * 0.3, q + r * 0.5, 'linen', 2); }
      });
      p.part('linen', (s) => s.chain([[448, 124, 2.2], [454, 160, 2.2], [448, 196, 2.2], [440, 214, 2.2]]), no); p.part('iron', (s) => { s.limb(361, -6, 1.4, 361, 34, 1.4); s.poly([[346, 48], [354, 34], [368, 34], [376, 48]], { bevel: 2 }); }); p.part('fire', (s) => s.ball(361, 50, 5, 4), flat(5)); p.glow(361, 100, 190, 110, { lift: 1.7 });
      table(p, 140, 190, 56, 0.9); p.part('linen', (s) => { for (let i = 0; i < 4; i++) s.ball(140, 184 - i * 4, 24 - i * 3, 5); }); p.vignette(1.3, 0.66);
    },
    step_letters(p) { // the step she had been meaning to fix
      p.gradient(0, 170, [['ink', 1], ['ink', 1], ['bark', 1]], {}); p.planks([[0, 0], [W, 0], [W, 96], [0, 96]], { size: 26, vertical: true, bias: -0.28 }); p.part('dark', (s) => s.poly([[214, 98], [214, -10], [386, -10], [386, 98]], { bevel: 2 }), { flat: 1 }); p.part('wood', (s) => { s.limb(212, 98, 6, 212, -10, 6); s.limb(388, 98, 6, 388, -10, 6); });
      p.gradient(168, H, [['earth', 2], ['earth', 2], ['earth', 1]], { tex: 1.3, persp: true }); p.masonry([[96, 96], [504, 96], [512, 132], [88, 132]], { bw: 52, bh: 18, bias: -0.05, moss: 0.35 });
      p.part('dark', (s) => s.poly([[130, 134], [470, 134], [478, 184], [122, 184]], { bevel: 2 }), { flat: 1 }); p.masonry([[88, 132], [132, 132], [128, 188], [72, 188]], { bw: 24, bh: 14, moss: 0.4 }); p.masonry([[468, 132], [512, 132], [528, 188], [472, 188]], { bw: 24, bh: 14, moss: 0.4 });
      p.part('teal', (s) => s.poly([[140, 176], [152, 142], [330, 138], [440, 150], [452, 180], [330, 194], [214, 198]], { bevel: 4 }), { bias: -0.2, dither: 0.2 }); // the oilcloth, folded back
      for (let i = 0; i < 30; i++) { const x = 178 + (i % 10) * 25 + hash2(i, 1, 7) * 6, y = 178 - Math.floor(i / 10) * 11 - hash2(i, 2, 7) * 3, d = (hash2(i, 3, 7) - 0.5) * 5; p.part('linen', (s) => s.poly([[x - 15, y + d], [x + 13, y - d], [x + 14, y + 10 - d], [x - 14, y + 11 + d]], { bevel: 1.2 }), { flat: 3 + (i % 3) }); p.line(x - 13, y + 1 + d, x, y + 6, 'linen', 2).line(x + 12, y + 1 - d, x, y + 6, 'linen', 2); p.part('ash', (s) => s.ball(x, y + 6, 2, 1.8), no); }
      p.part('linen', (s) => s.poly([[186, 146], [262, 140], [270, 184], [192, 192]], { bevel: 1.2 }), { flat: 5 }); for (let i = 0; i < 7; i++) p.line(196 + i * 0.8, 151 + i * 3.6, 250 - (i * 13) % 19, 147.6 + i * 3.6, 'ash', 2); for (let i = 0; i < 4; i++) p.line(240 + i * 5, 173, 239 + i * 5, 183, 'dark', 1).line(241 + i * 5, 173, 240 + i * 5, 183, 'dark', 1); p.line(235, 182, 261, 174, 'dark', 1).line(235, 183, 261, 175, 'dark', 1); // his mark
      p.part('stone', (s) => s.poly([[330, 214], [356, 118], [520, 142], [506, 236]], { bevel: 6 }), { bias: 0.04, dither: 0.15 }); p.part('stone', (s) => s.poly([[330, 214], [506, 236], [506, 246], [328, 224]], { bevel: 2 }), { bias: -0.2 }); for (const [x, y] of [[392, 158], [452, 190], [420, 204]]) p.part('mosstuft', (s) => s.ball(x, y, 11, 4), { bias: -0.1 }); // worn hollow in the middle, and never mended
      p.part('stone', (s) => s.ball(432, 176, 40, 18), { flat: 2, line: false }); p.shade((x, y) => 1.6 * Math.min(1, Math.max(0, Math.hypot((x - 230) / 330, (y - 160) / 130) - 0.45))); lantern(p, 104, 214, 1.7); p.glow(210, 160, 190, 110, { lift: 1.5 }); p.vignette(1.3, 0.62);
    },
    camp_drowned(p) { camp(p, 'night', () => { flood(p, 'night'); chainHouseFar(p, 440, 146); boat(p, 200, 192, 0.8); p.gradient(200, H, [['stone', 1], ['stone', 2], ['stone', 2], ['stone', 1]], { tex: 1.2, persp: true }); for (let r = 0; r < 7; r++) { const y = 204 + r * r * 3.4; p.line(0, y, W, y, 'stone', 1); for (let i = -9; i < 10; i++) { const x = 320 + (i + (r & 1) / 2) * (44 + r * 9); p.line(x, y, x + i * 1.6, y + 4 + r * 7, 'stone', 1); } } p.part('stone', (s) => s.limb(-6, 200, 5, 646, 200, 5), { bias: -0.15 }); }); },
    night_fair(p) {
      fairground(p); tent(p, 320, 164, 0.9, 'russet', 'linen'); tent(p, 92, 160, 0.7, 'teal', 'linen'); tent(p, 548, 160, 0.74, 'ash', 'shroud'); for (const [x, y, h] of [[36, 186, 140], [210, 178, 136], [420, 178, 136], [606, 186, 140]]) pole(p, x, y, h);
      rope(p, -20, 40, 36, 48, 2, 1); rope(p, 36, 48, 210, 44, 8, 1, { seed: 1 }); rope(p, 210, 44, 420, 44, 9, 1, { seed: 3 }); rope(p, 420, 44, 606, 48, 8, 1, { seed: 2 }); rope(p, 606, 48, 660, 40, 2, 1);
      stall(p, 128, 194, 1, 'russet', 'mustard', heaps(p, 'turnip')); stall(p, 262, 188, 0.86, 'teal', 'linen', eels(p)); stall(p, 392, 188, 0.86, 'shroud', 'ash', (x, y, k) => { for (let i = 0; i < 6; i++) p.candle(x + (-24 + i * 9.6) * k, y, 7 + (i * 5) % 8, 2); }); stall(p, 548, 196, 1, 'shroud', 'pale', bundles(p));
      person(p, 92, 212, 1.1, 41, { living: true, child: false }); drawUnitInto(p, 'paradesman', 160, 212, 1.1, { face: -1 }); drawUnitInto(p, 'slinger', 236, 206, 1.05); person(p, 288, 208, 1, 47, { face: -1, child: false }); person(p, 322, 214, 0.95, 44, { living: true, child: true }); drawUnitInto(p, 'bridgehand', 366, 208, 1.1); drawUnitInto(p, 'candlebearer', 424, 210, 1.1, { face: -1 }); person(p, 516, 214, 1.1, 14, { living: true, child: false }); person(p, 584, 214, 1.15, 52, { face: -1, child: false }); barrel(p, 20, 216, 1.1); sack(p, 54, 218, 0.9);
    },
    night_fair_broken(p) { // the lamps are just out, and there is nobody
      fairground(p); tent(p, 320, 164, 0.9, 'russet', 'linen', false); tent(p, 92, 160, 0.7, 'teal', 'linen', false); tent(p, 548, 160, 0.74, 'ash', 'shroud', false); for (const [x, y, h] of [[36, 186, 140], [420, 178, 136], [606, 186, 140]]) pole(p, x, y, h); p.part('wood', (s) => s.limb(206, 184, 3, 288, 104, 2.2));
      rope(p, 36, 48, 206, 176, 8, 0.9, { seed: 1, out: true }); rope(p, 288, 104, 420, 44, 6, 0.9, { seed: 3, out: true }); rope(p, 420, 44, 606, 48, 8, 1, { seed: 2, out: true });
      const bare = () => {}; p.push(134, 204, 0.42); stall(p, 0, 0, 0.95, 'russet', 'mustard', bare); p.pop(); p.push(372, 204, -1.3); stall(p, 0, 0, 0.85, 'shroud', 'ash', bare); p.pop(); stall(p, 548, 196, 1, 'shroud', 'pale', bare);
      for (let i = 0; i < 26; i++) p.part(i % 4 ? 'turnip' : 'linen', (s) => s.ball(60 + hash2(i, 1, 9) * 420, 206 + hash2(i, 2, 9) * 34, 4.4, 3.6)); for (const [x, y] of [[236, 212], [262, 222], [452, 216]]) p.part('wax', (s) => s.limb(x, y, 2, x + 14, y - 3, 2), no); barrel(p, 20, 216, 1.1); p.vignette(1.2, 0.62);
    },
    paper_stall(p) { // receipts, scales, and the book they are being copied into
      p.gradient(0, 216, [['ash', 1], ['ash', 1], ['ash', 2]], {});
      for (let i = -4; i < 20; i++) p.part(i % 2 ? 'shroud' : 'ash', (s) => s.poly([[i * 44 - 26, 216], [96 + i * 28, -40], [124 + i * 28, -40], [i * 44 + 18, 216]], { bevel: 3 }), { bias: -0.28, line: false }); p.gradient(208, H, [['leather', 2], ['leather', 2], ['leather', 1]], { tex: 1.4, persp: true });
      p.line(20, 36, 620, 34, 'linen', 2); for (let i = 0; i < 21; i++) { const x = 30 + i * 29 + hash2(i, 2, 3) * 8, h = 14 + hash2(i, 2, 4) * 10; p.part('linen', (s) => s.poly([[x, 36], [x + 14, 36], [x + 13, 36 + h], [x + 7, 34 + h], [x + 1, 37 + h]], { bevel: 1 }), { flat: 4 }); for (let q = 0; q < 3; q++) p.line(x + 3, 41 + q * 3, x + 10 - q, 41 + q * 3, 'dark', 2); }
      table(p, 256, 182, 200, 1.4); for (const [x, y, h] of [[84, 178, 9], [112, 180, 5], [98, 184, 3], [438, 178, 7]]) bundle(p, x, y, 1.2, h);
      p.part('brass', (s) => { s.poly([[160, 178], [164, 172], [204, 172], [208, 178]], { bevel: 1.4 }); s.limb(184, 172, 2.4, 184, 98, 2); s.limb(146, 114, 1.8, 222, 92, 1.8); s.ball(184, 96, 4, 4); }); for (const [x, y] of [[146, 114], [222, 92]]) { p.line(x, y, x - 14, y + 34, 'brass', 4).line(x, y, x + 14, y + 34, 'brass', 4); p.part('brass', (s) => s.poly([[x - 17, y + 34], [x + 17, y + 34], [x + 9, y + 41], [x - 9, y + 41]], { bevel: 1.4 })); } bundle(p, 146, 147, 1, 4); p.part('gold', (s) => { s.ball(218, 125, 4, 2); s.ball(225, 125, 4, 2); }); // the paper weighs more
      book(p, 334, 166, 66, 4, 14); for (const [x, y] of [[256, 178], [248, 183], [262, 186]]) p.part('linen', (s) => s.poly([[x - 7, y], [x + 6, y - 2], [x + 8, y + 2], [x + 1, y + 3], [x - 5, y + 4]], { bevel: 1 }), { flat: 4 }); p.part('shroud', (s) => s.limb(372, 170, 0.8, 388, 142, 2.4), no); p.part('ink', (s) => s.ball(412, 175, 5, 5));
      p.candle(268, 168, 16, 3); p.glow(300, 140, 220, 120, { lift: 1.7 }); for (const [x, y] of [[26, 224], [488, 226]]) sack(p, x, y, 1.5); p.vignette(1.3, 0.68);
    },
    camp_fair(p) {
      camp(p, 'night', () => {
        p.ridge(134, 24, 0.008, 6, 'indigo', [2, 1, 1], { to: 190 }); p.ridge(166, 8, 0.012, 3, 'forest', [2, 1, 1], { to: 196 }); for (const [x, k, a, lit] of [[196, 0.34, 'russet', 0], [236, 0.42, 'teal', 1], [288, 0.36, 'mustard', 0], [404, 0.4, 'russet', 1], [448, 0.34, 'ash', 0]]) tent(p, x, 166, k, a, 'linen', !!lit); rope(p, 214, 138, 300, 136, 4, 0.42, { seed: 1 }); rope(p, 392, 136, 462, 138, 3, 0.42, { seed: 4 });
        p.gradient(176, H, [['forest', 1], ['mosstuft', 1], ['leather', 1], ['forest', 1]], { tex: 2, persp: true }); p.tufts(70, 200, 350, 'forest', { levels: [0, 1, 3] }); for (const [x, k] of [[44, 1.5], [604, 1.6]]) p.tree(x, 198, k, 'forest', { seed: x, bias: -0.25 });
      });
    },
    quarry(p) { cutting(p, false); },
    quarry_night(p) { cutting(p, true); },
    quarry_shed(p) { // stones for people who have not needed them yet, and one turned to the wall. In the front row there is a gap, and a small one after it
      p.gradient(0, 60, [['ink', 1], ['bark', 1]], {}); p.planks([[0, 40], [W, 40], [W, 190], [0, 190]], { size: 22, vertical: true, bias: -0.3 }); p.gradient(184, H, [['earth', 1], ['earth', 2], ['earth', 2], ['earth', 1]], { tex: 1.2, persp: true });
      for (const [y, k, n, b] of [[108, 0.7, 40, -0.3], [130, 0.82, 34, -0.24], [156, 0.98, 28, -0.16], [188, 1.2, 23, -0.08]]) for (let i = 0; i < n; i++) { const x = 6 + (i * (W - 6)) / (n - 1); if (!(y > 150 && x > 180 && x < 392) && !(y === 188 && i === 2)) headstone(p, x, y + hash2(i, y, 3) * 3, y === 188 && i === 3 ? 0.74 : k, { bias: b - hash2(i, y, 5) * 0.12 }); }
      p.part('wood', (s) => { s.limb(-6, 42, 6, 646, 42, 6); for (const x of [120, 440]) { s.limb(x, 200, 5, x, 0, 5); s.limb(x, 74, 3, x + 34, 42, 3); s.limb(x, 74, 3, x - 34, 42, 3); } });
      headstone(p, 344, 196, 2.3, { bias: 0.02 }); p.part('stone', (s) => { for (const [x, y] of [[334, 160], [350, 172], [340, 184]]) s.ball(x, y, 5, 3); }, { flat: 2, line: false }); // its rough back is all there is to see
      p.part('stone', (s) => s.poly([[206, 214], [206, 190], [266, 190], [266, 214]], { bevel: 4 })); sitter(p, 236, 214, 1.7, { ramp: 'slate', hair: 'shroud' }); lantern(p, 284, 216, 1.7); p.glow(292, 160, 190, 110, { lift: 1.5 }); p.vignette(1.4, 0.6);
    },
    camp_quarry(p) { camp(p, 'snownight', () => { face(p, -10, 660, 34, 112, 78, 8, -0.32); face(p, -10, 660, 104, 184, 88, 9, -0.22); names(p, 6, 116, 634, 180, 11, 15, 0.3); p.gradient(176, H, [['pale', 1], ['pale', 2], ['pale', 2], ['indigo', 2]], { tex: 1.8, persp: true }); drifts(p, 192, 350, 'pale', 3); }); p.snowfall(130); },
    bridge_walked(p) { // up on the hill road with everything still on her, and a gap in the valley where she used to be
      sky(p, 'dusk', 150, { seed: 17 }); p.ridge(120, 26, 0.007, 12, 'indigo', [3, 2, 2], { to: 160 }); p.gradient(140, 236, [['forest', 3], ['forest', 2], ['forest', 2]], { tex: 1.4, persp: true });
      for (let y = 142; y < 236; y += 1 / D) { const x = 92 + Math.sin(y * 0.07) * 16 - (y - 142) * 0.5, w = 5 + (y - 142) * 0.34; for (let q = -w; q < w; q += 1 / D) p.dab(x + q, y, 'water', hash2((x + q) >> 2, y * D, 4) > 0.86 ? 5 : 3); } // the river, and a road that stops at it on both sides
      for (const [a, b] of [[-4, 74], [106, 196]]) for (let x = a; x < b; x += 1 / D) for (let q = 0; q < 4; q += 1 / D) p.dab(x, 162 + q + Math.sin(x * 0.04) * 1.6, 'leather', q >= 3 ? 2 : 4);
      for (const [x, k, r, lit] of [[20, 0.42, 'russet', true], [48, 0.36, 'leather', true], [136, 0.4, 'leather', true], [168, 0.36, 'russet', false]]) hut(p, x, 160, k, { roof: r, lit });
      const top = (x) => 216 - 26 * Math.exp(-(((x - 330) / 210) ** 2)) + Math.max(0, 200 - x) * 0.1; for (let x = 0; x < W; x += 1 / D) for (let y = Math.round(top(x) * D) / D; y < H; y += 1 / D) { const d = y - top(x), h = hash2(x >> 2, y >> 1, 9), road = d > 10 && d < 34 + h * 2; p.dab(x, y, road ? 'leather' : d < 60 + h * 40 ? 'mosstuft' : 'forest', road ? (d < 12 ? 2 : h > 0.86 ? 4 : 3) : d < 2 ? 4 : h > 0.86 ? 3 : 2); }
      p.tree(590, 214, 1.7, 'forest', { seed: 5, bias: -0.1 }); p.tufts(60, 244, 350, 'mosstuft');
      drawUnitInto(p, 'patience', 320, 210, 2.15, { anim: 'cast' }); p.glow(280, 48, 110, 80, { lift: 1.5 });
      const goat = (s) => { for (const x of [-7, -4.6, 4, 6.4]) s.part('shroud', (q) => q.limb(x, -6, 1.2, x + 0.6, 0, 0.9)); s.part('shroud', (q) => { q.ball(0, -8.6, 9, 4.6); q.limb(-8, -10, 1.4, -11, -14, 0.9); }); s.part('shroud', (q) => { q.limb(7, -11, 2.6, 10, -15, 2.2); q.ball(11.6, -15.6, 3.4, 2.7); q.limb(13, -14.6, 2, 16, -12, 1.5); }); s.part('leather', (q) => q.poly([[7.6, -17], [4.6, -16], [7.4, -14.6]], { bevel: 0.7 })); s.part('stone', (q) => { q.chain([[10.4, -18, 1], [8.6, -22, 0.8], [5.6, -23, 0.5]]); q.chain([[12, -18, 1], [11, -22.6, 0.8], [8.4, -24.6, 0.5]]); }, no); s.part('shroud', (q) => q.poly([[13.4, -11.4], [16, -11], [14, -6.6]], { bevel: 0.7 }), no); s.dots([[12, -16], [13, -16]], 'fire', 5).dot(13, -16, 'dark', 0); };
      p.at(300, 101, 0.04, goat, 1.35); // it was only crossing
    },
    court_prim_hall(p) { court(p, 'walk'); stand(p, 'prim', 262, 244, 2.1); }, // further from him than anybody has seen her, and he reads on
  };
}
