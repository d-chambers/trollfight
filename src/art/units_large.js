// Two-slot units. Quadrupeds and constructs are posed directly; the giant uses the troll skeleton at scale.
import { leg, arm, torso, head } from './body.js';
import { charge, debris } from './gear.js';
import { shroom, tufts, seams, candle } from './dress.js';

const TAU = Math.PI * 2;
// Eight drawings each: dip, wind up, hold, strike, full reach, weight, recover, settle.
const ATTACKS = {
  // Paws the ground, then runs its tusks under you and up.
  mossback: [{ x: -2, y: 1, hy: 4, hr: 0.25, legs: [0, 0, 1, 0] }, { x: -5, y: 2, hx: -3, hy: 6, hr: 0.4, legs: [0, 0, -1, 0], scrape: 1 }, { x: -9, y: 3, hx: -5, hy: 7, hr: 0.5, legs: [0, 0, -0.4, 0], scrape: 2 }, { x: 9, y: -1, hx: 6, hy: 5, hr: 0.25, legs: [1, -1, -1, 1] },
    { x: 15, y: -1, tilt: -0.1, hx: 7, hy: -8, hr: -0.7, jaw: 1, toss: 1 }, { x: 15, y: 0, tilt: -0.13, hx: 5, hy: -11, hr: -0.9, jaw: 1, toss: 2 }, { x: 7, y: 1, hx: 3, hy: -2, hr: -0.2, jaw: 0.4 }, { x: 2 }],
  // Draws its neck back like a spring and strikes low.
  bridgewyrm: [{ x: -2, y: 1, hx: -5, hy: 1, hr: 0.1 }, { x: -5, y: 2, hx: -11, hy: -1, hr: 0.05, jaw: 0.3 }, { x: -7, y: 3, hx: -15, hy: 1, hr: -0.15, jaw: 0.7 }, { x: 5, y: 0, hx: 9, hy: 9, hr: 0.2, jaw: 1.6 },
    { x: 9, y: 1, hx: 16, hy: 15, hr: 0.35, jaw: 0.3 }, { x: 9, y: 1, hx: 14, hy: 13, hr: -0.1 }, { x: 5, y: 1, hx: 5, hy: 4 }, { x: 1 }],
  // Climbs, folds, and comes down feet first.
  gloomgriff: [{ x: -2, y: 1, hy: 2, hr: 0.1 }, { x: -5, hy: -1, hr: 0.1, tilt: -0.1 }, { x: -7, hx: -1, hy: 1, hr: 0.4, tilt: -0.2 }, { x: 8, hx: 3, hy: 3, hr: 0.3, tilt: 0.24, jaw: 1 },
    { x: 15, hx: 0, hy: -3, hr: 0.1, tilt: -0.3, jaw: 1 }, { x: 14, hx: 2, hy: 1, hr: 0.4, tilt: -0.22, jaw: 1 }, { x: 7, tilt: -0.06 }, { x: 2 }],
  // Rears on its back wheels and drops the whole load.
  bonewagon: [{ x: -3, y: 1, hy: 2, hr: 0.1 }, { x: -6, tilt: -0.2, hy: -3, hr: -0.2, jaw: 0.4 }, { x: -7, tilt: -0.36, hy: -6, hr: -0.35, jaw: 1 }, { x: 5, tilt: -0.14, hx: 4, hy: -2, hr: -0.1, jaw: 1.8 },
    { x: 13, y: 2, tilt: 0.05, hx: 9, hy: 5, hr: 0.2, jaw: 2.2, slam: 1 }, { x: 13, y: 1, hx: 8, hy: 3, hr: 0.1, jaw: 1.6, slam: 2 }, { x: 7, hx: 3, hy: 1, jaw: 0.6 }, { x: 2 }],
};
/** Beast pose: body offset, head reach, jaw, and the gait phase of each leg. */
function beast(p, { anim, frame }, id) {
  const b = { x: 0, y: p.breath || 0, hx: 0, hy: (p.breath || 0) * 0.6, hr: 0, jaw: 0, legs: [0, 0, 0, 0], shut: false, cast: 0, sag: 0, tilt: 0 };
  if (anim === 'walk') { const g = [1, 0, -1, 0][frame]; b.legs = [g, -g, -g, g]; b.y = frame % 2 ? -1 : 0; b.hy = frame % 2 ? 1 : 0; }
  if (anim === 'attack') Object.assign(b, ATTACKS[id][frame]);
  if (anim === 'cast') Object.assign(b, [{ y: 1, hy: 3, hr: 0.15 }, { y: 0, hx: -2, hy: -3, hr: -0.2, cast: 1 }, { y: -1, hx: -3, hy: -6, hr: -0.4, cast: 2 }, { x: 3, y: 0, hx: 5, hy: 0, hr: 0.05, jaw: 1.3, cast: 3 }, { hx: 1 }][frame]);
  if (anim === 'hurt') Object.assign(b, [{ x: -7, y: 2, hx: -5, hy: -4, hr: -0.5, jaw: 1.2, shut: true, tilt: -0.07 }, { x: -5, y: 3, hx: -3, hy: -1, hr: -0.3, jaw: 0.8, shut: true, tilt: -0.03 }, { x: -2, y: 1, hx: -1, hr: -0.1, shut: true }][frame]);
  if (anim === 'dead') Object.assign(b, [{ x: -4, y: 4, hy: -2, hr: -0.3, jaw: 1, sag: 0.3 }, { x: -3, y: 9, hx: 2, hy: 5, hr: 0.1, jaw: 0.6, sag: 0.8 }, { x: -3, y: 13, hx: 4, hy: 11, hr: 0.4, sag: 1 }, { x: -3, y: 12, hx: 4, hy: 10, hr: 0.3, sag: 1 }][frame], { shut: true });
  return b;
}
/** Moves to the beast's place, tipped about its hind feet at `px`. */
const place = (S, b, x, px) => { S.push(b.x + x + px, 0, b.tilt); S.push(-px, 0); };
function pillar(S, x, top, r, ramp, o, k, { far = false, splay = 0 } = {}) {
  const fx = x + k * 5 + splay;
  S.part(ramp, (s) => { s.limb(x, top + o.y, r + 1, fx, -4, r); s.ball(fx + 1, -2.6, r + 1.6, 2.9); }, { bias: far ? -0.2 : 0 });
  for (let i = 0; i < 3; i++) S.dot(fx + r + 0.6 - i * 2.4, -1.6, 'bone', far ? 2 : 4).dot(fx + r - 0.6 - i * 2.4, -2.4, ramp, 1);
}

export const BEASTS = {
  // Tortoise-boar: a hillock of shell with a garden on it, and a great deal of tusk.
  mossback: {
    large: true, style: 'fist', magic: 'earth',
    draw(S, p, info) {
      const b = beast(p, info, 'mossback'), skin = 'bark', sp = b.sag * 5;
      place(S, b, -4, -14);
      pillar(S, 14, -14, 4, skin, b, b.legs[0], { far: true, splay: sp }); pillar(S, -18, -14, 4, skin, b, b.legs[1], { far: true, splay: -sp });
      S.push(0, b.y);
      S.part(skin, (s) => s.chain([[-24, -14, 3], [-31, -10 - p.sway, 2], [-35, -12 + p.sway, 1]]));
      S.part(skin, (s) => s.ball(-2, -14, 25, 8.5));
      S.pop();
      pillar(S, 9, -13, 4.8, skin, b, b.legs[2], { splay: sp }); pillar(S, -13, -13, 4.8, skin, b, b.legs[3], { splay: -sp });
      S.push(0, b.y);
      // Shell: dome, rim, then hand-set scutes.
      S.part('stone', (s) => s.poly([[-31, -14], [-30, -24], [-24, -35], [-14, -42], [-2, -43.6], [9, -41], [18, -33], [22, -23], [22.6, -14]], { bevel: 17, puff: 1 }));
      S.part('stone', (s) => { for (let i = -5; i <= 5; i++) s.ball(-4 + i * 4.8, -14.5 + (25 - i * i) * 0.12, 3.6, 3.2); });
      for (const pts of [[[-10, -42], [2, -42.6], [7, -34], [1, -26], [-10, -26], [-15, -34]], [[7, -40], [14, -35], [20, -26], [14, -20], [6, -25], [10, -34]], [[-16, -40], [-13, -33], [-15, -25], [-22, -20], [-28, -26], [-23, -35]]]) {
        S.part('stone', (s) => s.poly(pts, { bevel: 3.4 }), { shade: false });
        const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
        for (const [x, y] of pts) S.line(cx + (x - cx) * 0.5, cy + (y - cy) * 0.5, cx + (x - cx) * 0.62, cy + (y - cy) * 0.62, 'stone', 2, { over: true });
      }
      S.part('mosstuft', (s) => { s.ball(-9, -42, 9, 4); s.ball(-19, -36, 5, 4); s.ball(-1, -42.6, 6, 2.6); s.limb(-16, -38, 2.4, -18, -28, 1); s.limb(-6, -40, 2, -5, -33, 1); s.limb(4, -41, 1.8, 7, -36, 0.8); });
      S.dots([[-12, -44], [-5, -44], [-20, -38], [-17, -31], [0, -44], [-9, -41]], 'mosstuft', 5).dots([[-8, -40], [-15, -36], [-3, -41]], 'mosstuft', 1);
      shroom(S, -14, -48, 3.6); shroom(S, -8.6, -46, 2.2); shroom(S, 3, -46, 2.6, 'mustard');
      tufts(S, 'mosstuft', [[-22, -38, -0.6, 6, 1.2], [-20, -40, -0.2, 7, 1.2], [8, -40, 0.5, 5, 1.1]]);
      S.at(23 + b.hx, -17 + b.hy, b.hr, (s) => {
        s.part(skin, (q) => q.limb(-12, 2, 7.6, -2, 0, 7));
        s.part('hair', (q) => { for (let i = 0; i < 5; i++) q.poly([[-11 + i * 3, -5], [-13 + i * 3, -11 - (i % 2) * 2], [-7 + i * 3, -6]], { bevel: 1.2 }); });
        s.part(skin, (q) => q.poly([[-5, -6], [-9, -13], [-1, -8]], { bevel: 1.6 }));
        if (b.jaw) s.part('blood', (q) => q.poly([[4, 3], [14, 4], [12, 7 + b.jaw * 3], [3, 7 + b.jaw * 2]], { bevel: 1 }), { flat: 1 });
        s.part(skin, (q) => q.limb(0, 5 + b.jaw * 3, 3.4, 10, 6 + b.jaw * 3.4, 2.4));
        s.part(skin, (q) => { q.ball(0, 0, 8, 7.4); q.limb(3, 0, 5.4, 12, 2, 3.8); q.limb(-1, -4, 2, 6, -4, 2, 5); }, { bias: 0.05 });
        s.part('plum', (q) => q.ball(15, 2, 2.6, 3.8)); s.dots([[15, 1], [15, 4]], 'plum', 0).dot(14, 0, 'plum', 5);
        s.part('bone', (q) => q.chain([[7, 6, 2], [11, 5, 1.7], [13, -1, 1.3], [12, -5, 0.7]])); s.part('bone', (q) => q.chain([[3, 7, 1.6], [5, 5, 1.4], [6, 1, 0.8]]));
        if (b.shut) s.line(2, -1, 5, -1, skin, 0); else s.dots([[3, -2], [4, -2], [3, -1]], 'wax', 5).dots([[5, -2], [5, -1], [4, -1]], 'dark', 0).line(1, -3, 6, -3, skin, 0);
      });
      S.pop();
      if (b.cast === 3) for (let i = 0; i < 9; i++) { const x = 18 + i * 3.6, h = 3 + ((i * 7) % 5) * 2; S.part('earth', (s) => s.poly([[x - 2.4, 0], [x, -h - 3], [x + 2.4, 0]], { bevel: 1.5 }), { shade: false }); }
      else if (b.cast) charge(S, 20, -4, b.cast, 'earth');
      S.pop(); S.pop();
      if (b.scrape) debris(S, 2, 0, 5, b.scrape - 1, 'earth', -1); if (b.toss) debris(S, 46, 0, 9, b.toss - 1, 'earth', 0, 1.4);
    },
  },
  // Dragon of the river spans: it surfaced under a bridge one spring and kept it, toll house and all. Its beard is weed.
  bridgewyrm: {
    large: true, token: 0.5, style: 'fist', magic: 'fire',
    draw(S, p, info, o = {}) { // `o`: skin, a bridge of their own, and what is on their head
      const b = beast(p, info, 'bridgewyrm'), skin = o.skin || 'teal', sp = b.sag * 6, w = p.sway;
      place(S, b, -8, -14);
      // A whole span of somebody's bridge, with the toll house still on it and a lamp in the window.
      const span = () => {
        S.push(-3, -30 + b.y, info.anim === 'dead' ? b.sag * 0.05 : 0);
        for (const [x, h] of [[-19, 8], [-8, 14], [4, 14], [15, 8]]) S.part('linen', (s) => s.poly([[x - 3.4, 6], [x - 2.6, -h], [x + 2.6, -h], [x + 3.4, 6]], { bevel: 1.8 }), { bias: -0.08 });
        const deck = [[-29, -4], [-19, -11.6], [-8, -16], [4, -16], [15, -11.6], [24, -5]];
        S.part('linen', (s) => s.chain(deck.map(([x, y]) => [x, y, 2.8]))); for (let i = 1; i < deck.length; i++) for (const t of [0.25, 0.75]) { const x = deck[i - 1][0] + (deck[i][0] - deck[i - 1][0]) * t, y = deck[i - 1][1] + (deck[i][1] - deck[i - 1][1]) * t; S.line(x, y - 2.4, x, y + 2, 'linen', 2, { over: true }); }
        S.part('mosstuft', (s) => { s.ball(-19, -9, 4, 1.8); s.limb(-20, -9, 1.6, -21, -2, 0.8); s.ball(12, -11, 3.4, 1.5); }, { shade: false });
        for (const [x, y] of deck.slice(0, 5)) S.part('wood', (s) => s.limb(x, y - 2, 0.8, x, y - 8, 0.8), { shade: false }); S.part('wood', (s) => s.chain(deck.slice(0, 3).map(([x, y]) => [x, y - 7, 0.8])), { shade: false });
        S.at(3, -18, 0.08, (s) => { s.part('linen', (q) => q.poly([[-6, 0], [-6, -9], [6, -9], [6, 0]], { bevel: 1.4 })); s.line(-2, -9, -2, 0, 'wood', 2).line(-6, -5, 6, -5, 'wood', 2, { over: true }); s.part('fire', (q) => q.poly([[1, -7], [4, -7], [4, -3], [1, -3]], { bevel: 0.6 }), { flat: b.shut ? 1 : 4, shade: false }); s.part('russet', (q) => q.poly([[-9, -8], [-4, -16.6], [3.6, -17], [9, -8.6]], { bevel: 2 })); s.line(-6, -12, 6, -12.4, 'russet', 2, { over: true }); s.part('stone', (q) => q.limb(-3, -15, 1.4, -3, -20, 1.4), { shade: false }); if (!b.shut) for (const [x, y] of [[-3, -23], [-5, -25], [-4, -27]]) s.raw(...s.pt(x - w, y), s.id('shroud'), 4, 1); }, 1.25);
        S.pop();
      };
      pillar(S, 16, -18, 3.6, skin, b, b.legs[0], { far: true, splay: sp }); pillar(S, -12, -18, 4, skin, b, b.legs[1], { far: true, splay: -sp });
      S.push(0, b.y);
      S.part(skin, (s) => s.chain([[-14, -20, 7], [-26, -13, 5], [-34, -8 + b.sag * 2, 3.4], [-40, -11 + w, 2.2], [-43, -17 + w * 2, 1.2]]));
      S.part('brass', (s) => s.poly([[-42, -16 + w * 2], [-45, -21 + w * 2], [-43, -25 + w * 2], [-39.6, -19 + w * 2]], { bevel: 1.4 }));
      S.pop(); if (o.span) { S.push(-3, -30 + b.y, info.anim === 'dead' ? b.sag * 0.05 : 0); o.span(S, b, w); S.pop(); } else span(); S.push(0, b.y);
      S.part(skin, (s) => { s.ball(-11, -22, 12, 11); s.ball(7, -22, 12, 11.4); s.limb(-10, -26, 9, 7, -26, 9); });
      S.part('linen', (s) => s.poly([[-4, -13], [14, -13], [18, -20], [15, -15], [8, -10.4], [-2, -10.6]], { bevel: 2 }), { shade: false });
      for (const [x, y] of [[-20, -24], [-16, -21], [-12, -24], [-8, -20], [-4, -25], [0, -21], [-22, -19]]) S.dots([[x, y], [x + 1, y + 1], [x + 2, y]], skin, 2);
      S.pop();
      pillar(S, 10, -16, 4.2, skin, b, b.legs[2], { splay: sp }); pillar(S, -16, -16, 5, skin, b, b.legs[3], { splay: -sp });
      S.push(0, b.y);
      const H = [27 + b.hx * 1.3 + b.sag * 5, -45 + b.hy * 1.6 + b.sag * 11];
      const neck = [[12, -26, 7.4], [21, -30 + b.sag * 7, 6], [22 + b.hx * 0.5 + b.sag * 5, -39 + b.hy * 0.7 + b.sag * 16, 5], [H[0] - 2, H[1] + 1, 4.8]];
      S.part(skin, (s) => s.chain(neck));
      for (let i = 1; i < 9; i++) { const k = i / 3, q = Math.min(2, Math.floor(k)), f = k - q, x = neck[q][0] + (neck[q + 1][0] - neck[q][0]) * f + 4, y = neck[q][1] + (neck[q + 1][1] - neck[q][1]) * f; S.line(x - 1, y, x + 2, y + 0.6, 'linen', i % 2 ? 4 : 3, { over: true }); }
      S.at(H[0], H[1], b.hr * 0.8, (s) => {
        s.part('stone', (q) => q.chain([[-3, -4, 2], [-9, -8, 1.6], [-14, -7, 0.8]])); s.part('stone', (q) => q.chain([[0, -5, 1.7], [-4, -11, 1.4], [-9, -13, 0.7]]));
        if (b.jaw) s.part('blood', (q) => q.poly([[3, 2], [15, 1], [13, 5 + b.jaw * 3], [2, 6 + b.jaw * 2]], { bevel: 1 }), { flat: 2 });
        s.at(1, 3, b.jaw * 0.35, (q) => { q.part(skin, (r) => r.limb(0, 1, 2.8, 12, 1.4, 1.7)); q.dots([[6, -1], [9, -1], [12, -1]], 'bone', 5); q.part('mosstuft', (r) => r.poly([[1, 3], [2, 10 + w], [4, 4], [6, 8 - w], [8, 3]], { bevel: 1.2 })); });
        s.part(skin, (q) => { q.ball(0, -1, 6.4, 5.4); q.limb(3, -1, 4.4, 14, 0, 2.8); q.ball(14, -1.6, 2.4, 2.2); }, { bias: 0.05 });
        s.dot(15, -2, skin, 0).dots([[5, 3], [8, 3], [11, 3], [14, 2]], 'bone', 5).line(0, -4, 6, -3.4, 'stone', 4);
        if (b.shut) s.line(2, -2, 5, -2, skin, 0); else s.dots([[3, -2], [4, -2]], 'fire', 5).dots([[5, -2], [2, -3]], 'dark', 0);
        o.over?.(s, b, w);
        if (b.cast === 3) for (let i = 0; i < 26; i++) { const t = i / 26, y = Math.sin(i * 2.4) * (1 + t * 8); s.part('fire', (q) => q.ball(16 + t * 24, 3 + y + t * 6, 2 + t * 2.6), { flat: t < 0.35 ? 5 : t < 0.7 ? 4 : 3, soft: true, line: false, shade: false }); }
      });
      if (b.cast && b.cast < 3) charge(S, H[0] + 12, H[1] + 4, b.cast, 'fire');
      S.pop(); S.pop(); S.pop();
    },
  },
  // Golem: dressed stone and field stone stacked in the shape of a temper. It used to be a cottage.
  cragling: {
    large: true, style: 'pound', magic: 'earth',
    draw(S, p, { anim, frame }) {
      const dead = anim === 'dead' ? [0.3, 0.8, 1, 1][frame] : 0, x = p.x * 1.4, rk = 'stone';
      const rock = (pts, o = {}) => S.part(rk, (s) => s.poly(pts, { bevel: o.bevel || 4, puff: 0.9 }), o);
      const block = (cx, cy, r, a, sq = 1, o = {}) => S.at(cx, cy, a, () => {
        rock([[-r, -r * 0.6 * sq], [-r * 0.5, -r * sq], [r * 0.6, -r * 0.95 * sq], [r, -r * 0.35 * sq], [r * 0.9, r * 0.6 * sq], [r * 0.3, r * sq], [-r * 0.7, r * 0.85 * sq]], o);
        S.line(-r * 0.3, -r * 0.5, r * 0.1, 0, rk, 1, { over: true }).line(r * 0.1, 0, 0, r * 0.4, rk, 1, { over: true }).dot(r * 0.4, -r * 0.4, rk, 5);
      });
      if (dead === 1) { // a cairn, with one eye going out
        block(-20, -7, 8, 0.4, 0.9); block(20, -6, 7, -0.3, 0.9); block(-3, -9, 11, 0.1, 0.85); block(9, -7, 7, 0.8); block(-12, -17, 8, 1.1, 0.8); block(6, -19, 9, -0.2, 0.8);
        S.dots([[9, -19], [10, -19]], 'storm', 2).part('mosstuft', (s) => { s.ball(-13, -23, 6, 2.4); s.ball(4, -26, 5, 2); }); block(30, -3, 4, 0.2, 0.8); block(-31, -3, 4, 0.9, 0.8);
        return;
      }
      const cy = -30 + (p.breath || 0) + p.crouch * 2 + dead * 13, cx = x - 2, sh = p.lean * 14;
      const arms = { near: [cx - 20 + (p.near[0] + 3) * 2.6, cy + 13 + (p.near[1] - 6) * 2.4], far: p.far ? [cx + 18 + (p.far[0] - 8) * 1.5, cy + 12 + (p.far[1] - 3) * 2] : [cx + 14, cy + 14] };
      if (anim === 'cast') { arms.near = [cx - 22 + frame * 2, cy - [0, 12, 26, -16, -10][frame]]; arms.far = [cx + 22, cy - [0, 12, 26, -18, -10][frame]]; }
      if (anim === 'hurt') arms.near = [cx - 25, cy + 4];
      const drawArm = (near) => {
        const s0 = near ? [cx - 15 + sh, cy - 8] : [cx + 15 + sh, cy - 8], h = near ? arms.near : arms.far, bias = near ? 0 : -0.18;
        const e = [(s0[0] + h[0]) / 2 + (near ? -4 : 4), (s0[1] + h[1]) / 2 + 1];
        S.part('earth', (s) => s.chain([[...s0, 4], [...e, 3], [...h, 3]]), { bias });
        block(e[0], e[1], 6, 0.3, 1, { bias }); block(h[0], h[1], 9, near ? 0.2 : -0.4, 0.95, { bias });
        S.dots([[h[0] + 3, h[1] + 4], [h[0] + 6, h[1] + 3], [h[0] + 3, h[1] + 5]], rk, 1);
      };
      const step = p.stride || 0;
      drawArm(false);
      S.at(8 + x * 0.6 - step * 4 + p.step * 6, -6, 0, () => { block(0, -4, 6, 0.1, 1, { bias: -0.15 }); block(2, 2, 6.6, 0, 0.62, { bias: -0.15 }); });
      S.at(-10 + x * 0.3 + step * 4, -6, 0, () => { block(0, -4, 6.6, -0.2); block(2, 2.2, 7.4, 0, 0.6); });
      block(cx + 1, cy + 11, 12, 0.05, 0.75);
      // The torso is a bridge arch with a light burning under it.
      rock([[cx - 18 + sh, cy - 8], [cx - 13 + sh, cy - 18], [cx + 8 + sh, cy - 19], [cx + 18 + sh, cy - 9], [cx + 14, cy + 8], [cx + 4, cy + 13], [cx - 13, cy + 8]], { bevel: 6 });
      seams(S, [[cx - 14, cy - 4, cx - 5, cy - 2], [cx - 5, cy - 2, cx - 6, cy + 7], [cx + 6, cy - 3, cx + 15, cy - 5], [cx + 6, cy - 3, cx + 7, cy + 8], [cx - 5, cy - 2, cx + 6, cy - 3], [cx - 9, cy - 14, cx - 7, cy - 8]], rk, 1);
      S.at(cx + 1, cy + 1, 0.04, (s) => { // the front door, with somebody's lamp still on behind it
        s.part('wood', (q) => q.poly([[-6.4, 9], [-6.4, -5], [-3, -9], [3, -9], [6.4, -5], [6.4, 9]], { bevel: 1.4 }), { shade: false }); s.part('storm', (q) => q.poly([[-4.4, 8], [-4.4, -4], [-2, -7], [2, -7], [4.4, -4], [4.4, 8]], { bevel: 1 }), { flat: dead ? 1 : 4, shade: false, line: false });
        s.part('russet', (q) => q.poly([[-4.4, 8.4], [-4.4, -4], [-1.6, -7], [1.6, -5], [1.6, 10]], { bevel: 1 }), { shade: false }); s.dot(0.4, 2, 'brass', 5).line(-3, -2, 0, -1, 'russet', 1).line(-3, 3, 0, 4, 'russet', 1);
      });
      S.at(cx - 13 + sh, cy - 15, -0.12 + p.lean * 0.4, (s) => { // it was a cottage, until the rent went up
        s.part('clay', (q) => q.poly([[-4, 2], [-3.6, -17], [4, -17], [4.4, 2]], { bevel: 1.6 })); s.part(rk, (q) => q.limb(-4.6, -17.6, 1.6, 5, -17.6, 1.6)); for (const [a, b] of [[-3, -13], [0, -10], [-3, -7], [1, -14], [1, -5]]) s.line(a, b, a + 2.4, b, 'clay', 1, { over: true });
        if (!dead) for (const [a, b] of [[0, -21], [-2, -23], [-1, -25], [-4, -26], [-3, -28]]) s.raw(...s.pt(a - p.sway, b), s.id('shroud'), 4, 1);
      });
      S.part('mosstuft', (s) => { s.ball(cx - 15 + sh, cy - 16, 8, 4); s.ball(cx - 18 + sh, cy - 12, 4, 6); s.limb(cx + 14 + sh, cy - 13, 3, cx + 17 + sh, cy - 6, 1.4); });
      S.dots([[cx - 18 + sh, cy - 18], [cx - 12 + sh, cy - 18], [cx - 20 + sh, cy - 11]], 'mosstuft', 5);
      S.at(cx + 8 + sh * 1.6 + p.head[0], cy - 20 + p.head[1], p.lean * 0.4, (s) => {
        s.part(rk, (q) => q.poly([[-8, 2], [-7.4, -6], [-2, -10], [6, -9], [10, -3], [9.4, 5], [2, 7], [-6, 6]], { bevel: 3.6 }), { bias: 0.05 });
        s.part(rk, (q) => q.poly([[-3, -4.4], [10.6, -5], [11, -1.4], [-3, -1]], { bevel: 1.5 })); s.part(rk, (q) => q.poly([[4, -2], [9.6, -1], [10.6, 3.6], [5, 3.6]], { bevel: 1.8 }));
        s.dots([[1, 0], [2, 0], [1, 1], [2, 1]], 'storm', p.eyes ? 5 : 2).dots([[0, 0], [3, 0]], 'storm', p.eyes ? 3 : 1).line(-2, 5, 6, 5, rk, 0);
        tufts(s, 'mosstuft', [[-4, -8, -0.5, 5, 1.6], [-1, -9, 0, 6, 1.6], [2, -9, 0.4, 5, 1.4]]);
      });
      drawArm(true);
      if (anim === 'attack' && (frame === 4 || frame === 5)) debris(S, Math.min(52, arms.far[0]), 0, 12, frame - 4, 'stone', 0, 1.7);
      if (p.charge === 3) for (let i = 0; i < 4; i++) block(cx + 24 + i * 5, -4 - ((i * 5) % 9), 3.4, i);
      else if (p.charge) charge(S, cx + 2, cy - 38, p.charge, 'earth');
    },
  },
  // Dusk griffin: owl face, crow wings, cat haunches, and a laundry basket for passengers. Never seen to land.
  gloomgriff: {
    large: true, flying: true, style: 'fist', magic: 'storm',
    draw(S, p, info) {
      const b = beast(p, info, 'gloomgriff'), { anim, frame } = info, f = 'indigo', fur = 'plum', sw = p.sway;
      const beat = { dead: [6, -10, -26, -24], hurt: [14, 8, 2], attack: [10, 12, 12, -10, 16, 4, -8, 6], cast: [6, 14, 20, -12, 0], walk: [12, 2, -9, 1], idle: [12, 2, -9, 1] }[anim][frame];
      const down = anim === 'dead', alt = down ? [-15, -6, 2, 1][frame] : anim === 'attack' ? [-14, -22, -26, -14, -12, -9, -14, -17][frame] : -17 + beat * 0.14;
      S.push(b.x - 2, alt, b.tilt);
      const wing = (ox, oy, near) => {
        const bias = near ? 0 : -0.24, k = near ? 1 : 0.86, dir = near ? -1 : 0.7, tipx = dir * 38 * k, tipy = -26 - beat;
        S.push(ox, oy);
        for (let i = 0; i < 7; i++) { // primaries, longest at the tip
          const t = i / 6, bx = tipx * (0.35 + t * 0.6), by = tipy * (0.35 + t * 0.6), L = (15 - Math.abs(t - 0.75) * 9) * k;
          S.part(f, (s) => s.poly([[bx - 2.4, by - 1], [bx + 2.6, by], [bx + dir * (2 + t * 7) + 1, by + L], [bx + dir * (2 + t * 7) - 1.6, by + L * 0.92]], { bevel: 1.5 }), { bias: bias - 0.08 + (i & 1) * 0.08 });
        }
        S.part(f, (s) => { s.limb(0, 0, 5, tipx * 0.45, tipy * 0.62, 4.4); s.limb(tipx * 0.45, tipy * 0.62, 4.4, tipx, tipy, 1.8); }, { bias });
        for (let i = 1; i < 7; i++) { const t = i / 7; S.dots([[tipx * t, tipy * t * 1.12 + 2], [tipx * t + 1, tipy * t * 1.12 + 3]], f, near ? 5 : 3).dot(tipx * t, tipy * t * 1.12 + 5, f, 1); }
        S.pop();
      };
      wing(6, -20, false);
      S.part(fur, (s) => s.chain([[-20, -12, 2], [-28, -8 + sw, 1.6], [-34, -13 - sw, 1.4], [-36, -18 - sw, 1.2]])); S.part('dark', (s) => s.ball(-36.6, -20 - sw, 3, 3.8, -0.4));
      const hang = down ? 2 : 6 + b.y;
      S.part(fur, (s) => s.chain([[-14, -8, 4.6], [-19, -2, 3.4], [-15, hang, 2.2], [-11, hang + 1, 1.8]]), { bias: -0.18 });
      S.part(fur, (s) => { s.ball(-12, -12, 10.4, 8.4); s.limb(-10, -13, 8, 6, -17, 9); });
      S.part(fur, (s) => s.chain([[-10, -8, 5.4], [-14, -1, 4], [-9, hang + 1, 2.6], [-4, hang + 2, 2]])); S.dots([[-3, hang + 3], [-1, hang + 2]], 'bone', 5);
      const claw = anim === 'attack' ? [0, 0, 2, 7, 11, 9, 2, 0][frame] : 0;
      for (const [ox, bias] of [[11, -0.16], [6, 0]]) {
        S.part('brass', (s) => s.chain([[ox, -8, 2.6], [ox + 3 + claw, -2 - claw * 0.3, 1.7], [ox + 4 + claw * 1.5, hang - 1 - claw * 0.6, 1.4]]), { bias });
        for (const q of [-2, 1, 4]) S.part('bone', (s) => s.limb(ox + 4 + claw * 1.5, hang - claw * 0.6, 1, ox + 4 + q + claw * 1.6, hang + 4 - claw * 0.5, 0.7), { bias, shade: false });
      }
      S.at(-5, -22, 0, (s) => { // two up, if they are fond of each other
        for (const [x, y, k] of [[-5, -8, 'clay'], [4, -9, 'moss']]) { s.part(k, (q) => { q.ball(x, y, 4, 3.8); q.limb(x + 2, y, 1.4, x + 6, y + 1.4, 1.6); q.poly([[x - 3, y - 1], [x - 9, y - 4 + sw], [x - 3, y + 2]], { bevel: 1 }); }); s.dots([[x + 1, y - 1]], 'dark', 0); }
        s.part('mustard', (q) => q.ball(-5, -11, 4.4, 1.8)); s.part('mushroom', (q) => q.ball(4, -12.4, 3.4, 1.8));
        s.part('leather', (q) => q.poly([[-12, -5], [11, -5], [8.6, 6], [-9.6, 6]], { bevel: 2.4 })); for (const y of [-2, 1, 4]) s.line(-11, y, 10, y, 'leather', y === 1 ? 5 : 1, { over: true }); for (let i = -8; i < 9; i += 4) s.line(i, -4, i, 5, 'leather', 2, { over: true }); s.part('wood', (q) => q.limb(-12, -5, 1.2, 11, -5, 1.2), { shade: false });
      });
      S.part('linen', (s) => s.ball(10, -15, 8, 8.6));
      for (const [x, y] of [[8, -17], [12, -17], [6, -13], [10, -13], [14, -13], [9, -9], [12, -9]]) S.dots([[x, y], [x + 1, y + 1], [x + 2, y]], fur, 3);
      S.at(17 + b.hx, -26 + b.hy * 0.8, b.hr * 0.7, (s) => {
        s.part(f, (q) => q.limb(-6, 5, 7, 0, 0, 7));
        tufts(s, f, [[-4, -4, -1.1, 11, 2.2], [-2, -5, -0.7, 10, 2]]);
        s.part(f, (q) => q.ball(0, 0, 8.4, 7.8)); s.part('linen', (q) => q.ball(3.6, 0.6, 5.4, 5.8), { shade: false });
        s.part('brass', (q) => q.chain([[6, 0, 2.6], [11, 1.6, 2.1], [12, 5.6, 0.9]])); if (b.jaw) s.part('brass', (q) => q.limb(5, 5, 1.6, 9, 7.4, 0.8));
        if (b.shut) s.line(1, 0, 4, 0, 'dark', 1); else { s.part('fire', (q) => q.ball(2.6, -0.6, 2.6), { shade: false, flat: 4 }); s.dots([[3, -1], [3, 0]], 'dark', 0); }
        s.line(-1, -4, 6, -2, f, 1); tufts(s, f, [[1, -6, 0.2, 7, 1.8]]);
      });
      wing(-3, -20, true);
      if (b.cast === 3) for (const [x0, y0] of [[30, -40], [40, -34]]) { let x = x0, y = y0; for (const [dx, dy] of [[-4, 12], [6, -1], [-6, 14], [5, 0], [-5, 18]]) { S.line(x, y, x + dx, y + dy, 'storm', 5, { soft: 1 }).line(x + 1, y, x + dx + 1, y + dy, 'storm', 3, { soft: 1 }); x += dx; y += dy; } }
      else if (b.cast) charge(S, 18, -44, b.cast, 'storm');
      S.pop();
    },
  },
  // Giant: a hillside that sat up. Turf hair, a real tree, and another tree to hit people with.
  barrow_giant: {
    large: true, style: 'fell', reach: 50, arcW: 14, arc: 'earth', tall: 1.8, wick: [-2, -10],
    build: { leg: 15, torso: 22, chest: 15, hip: 11, legR: 6, armR: 5, hand: 7.6, headX: 8, headY: -5, head: 1.85, stance: 10, upper: 13, fore: 13, foot: 6, reach: 2, reachY: 2 },
    draw(S, j, p, o = {}) {
      const skin = 'bark', c = j.chest, h = j.hip, mid = (t) => [j.nearE[0] + (j.nearH[0] - j.nearE[0]) * t, j.nearE[1] + (j.nearH[1] - j.nearE[1]) * t];
      arm(S, j, false, { skin });
      leg(S, j, false, { skin, cloth: skin }); leg(S, j, true, { skin, cloth: skin });
      torso(S, j, skin, { belly: 5, w: 1 });
      seams(S, [[c[0] - 4, c[1] + 9, c[0] + 9, c[1] + 9], [c[0] + 4, c[1] + 2, c[0] + 4, c[1] + 8], [h[0] + 3, h[1] - 8, h[0] + 4, h[1] - 6], [h[0] - 8, h[1] - 10, h[0] - 5, h[1] - 8]], skin, 1);
      S.part('wool', (s) => { for (let i = -4; i <= 4; i++) s.poly([[h[0] + i * 3.4 - 3, h[1] - 4], [h[0] + i * 3.4 + 3, h[1] - 4], [h[0] + i * 3.8, h[1] + 7 + (i & 1) * 3]], { bevel: 2 }); });
      for (let i = -3; i <= 3; i++) S.part('stone', (s) => s.ball(h[0] + i * 4.4, h[1] - 3 + (i & 1), 2.6, 2.4), { shade: false });
      S.part('mosstuft', (s) => { for (let i = -4; i <= 3; i++) s.ball(c[0] + i * 3.6, c[1] + 0.5 + Math.abs(i) * 0.7, 4.4, 3.4); s.limb(c[0] - 10, c[1] + 2, 3, c[0] - 9, c[1] + 11, 1.4); });
      for (let i = -4; i <= 3; i++) S.dot(c[0] + i * 3.6, c[1] - 1, 'mosstuft', 5).dot(c[0] + i * 3.6 + 1, c[1] + 3, 'mosstuft', 1);
      head(S, j, { skin, nose: [3.6, 3.4, 2.5], ear: [5, 0], jaw: 5.2, tusk: 0, ...o.head, over: (s) => {
        s.dots([[1, 5], [3, 5], [5, 5]], 'stone', 5);
        if (j.p.eyes) s.dots([[0, 0], [1, 0], [0, 1], [1, 1]], skin, 1).at(0, 0, 0, (q) => q.dots([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]], 'shroud', 5).dots([[2, 0], [2, 1], [1, 1]], 'dark', 0), 0.55);
        if (o.hat) return o.hat(s, p);
        s.part('mosstuft', (q) => { q.ball(-1.5, -5.4, 7, 3); q.ball(-6, -1.6, 2.4, 4.4); q.ball(-6, 3, 1.8, 3); });
        s.dots([[-4, -7], [-1, -7.4], [2, -6.6], [-6, -3], [-6, 1]], 'mosstuft', 5).dots([[-2, -5], [1, -5], [-5, -4], [-6, 2]], 'mosstuft', 1);
        s.part('wood', (q) => q.chain([[-1, -7, 0.8], [-1.4, -10, 0.6]]), { shade: false }); s.part('forest', (q) => { q.ball(-1.6, -12, 3.2, 2.6); q.ball(0.2, -10.8, 2, 1.6); }, { shade: false }); s.dots([[-3, -13], [-1, -13]], 'forest', 5);
        shroom(s, 3.4, -7, 1.4);
      } });
      S.at(j.nearH[0], j.nearH[1], j.ang * 0.9, (s) => {
        s.part('wood', (q) => q.chain([[0, 7, 2.2], [0, -8, 2.8], [1, -24, 4.6]])); s.part('wood', (q) => q.limb(1, -14, 2, 7, -19, 1.2)); s.part('forest', (q) => q.ball(8.6, -20.6, 2.8, 2.4));
        s.part('linen', (q) => q.ball(1.4, -27, 4.6, 2.2), { shade: false }); s.line(0, -27, 3, -27, 'wood', 3).line(-1, -8, 0, -20, 'wood', 1, { over: true }).line(2, -10, 3, -22, 'wood', 2, { over: true });
      });
      arm(S, j, true, { skin }); S.part('leather', (s) => s.limb(...mid(0.45), 5.6, ...mid(0.75), 5.6));
      if (j.p.anim === 'attack' && (j.p.key === 4 || j.p.key === 5)) debris(S, Math.min(52, j.nearH[0] + 24), 0, 12, j.p.key - 4, 'earth', 0, 1.8);
    },
  },
  // Ossuary on wheels: ribs for a roof, long bones for spokes, its own dead for a team.
  bonewagon: {
    large: true, parade: true, style: 'fist', magic: 'shadow',
    draw(S, p, info) {
      const { anim, frame } = info, b = beast(p, info, 'bonewagon'), dead = b.sag, roll = anim === 'walk' ? frame * 0.4 : p.x * 0.12 + 0.2, y = b.y * (dead ? 0.6 : 0.8);
      const wheel = (x, yy, r, bias, tilt = 0) => S.at(x, yy, roll + tilt, (s) => {
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.part('bone', (q) => q.limb(0, 0, 1, Math.sin(a) * (r - 1), Math.cos(a) * (r - 1), 1), { shade: false, bias }); }
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, c = ((i + 1) / 12) * TAU; s.part('bone', (q) => q.limb(Math.sin(a) * r, Math.cos(a) * r, 1.7, Math.sin(c) * r, Math.cos(c) * r, 1.7), { shade: false, line: false, bias: bias + (i & 1 ? -0.1 : 0) }); }
        s.part('steel', (q) => q.ball(0, 0, 2.6), { shade: false, bias });
      });
      const skull = (x, yy, k, a = 0, open = 0) => S.at(x, yy, a, (s) => {
        s.part('bone', (q) => q.limb(-0.6, 4 + open * 2, 1.6, 3.4, 4 + open * 2, 1.4)); s.part('bone', (q) => { q.ball(0, -0.6, 4.8, 4.6); q.limb(1, 2, 2.4, 4, 2.4, 1.7); });
        s.dots([[1, -1], [2, -1], [1, 0], [2, 0], [5, -1], [5, 0], [4, 2]], 'dark', 0).dots([[1, 0], [5, 0]], b.shut ? 'dark' : 'frost', b.shut ? 1 : 5).dots([[1, 4], [3, 4]], 'dark', 1);
      }, k);
      place(S, b, -2, -19);
      wheel(20, -11, 10, -0.24, dead);
      S.push(0, y, dead * -0.12);
      S.part('wood', (s) => s.limb(14, -16, 1.8, 40 + b.hx, -13 + b.hy * 0.5 - b.hr * 10, 1.3));
      S.part('dark', (s) => s.poly([[-24, -44], [16, -44], [22, -20], [-28, -20]], { bevel: 5 }), { flat: 1 });
      // The load: skulls and a cold light between the ribs.
      S.part('shadow', (s) => s.ball(-3, -30, 14, 9), { flat: 3, shade: false, line: false }); S.part('frost', (s) => s.ball(-3, -28, 9, 5), { flat: 2, shade: false, line: false });
      skull(-15, -26, 1); skull(-5, -25, 1, 0.3); skull(6, -26, 1, -0.2); skull(-10, -33, 0.95, -0.4); skull(1, -33, 0.95, 0.15);
      for (let i = 0; i < 6; i++) { const x = -26 + i * 8.6; S.part('bone', (s) => s.chain([[x, -20, 1.7], [x - 2.4, -32, 1.6], [x + 1, -43, 1.6], [x + 5, -48, 1.3]])); }
      S.part('bone', (s) => { for (let i = 0; i < 9; i++) s.ball(-22 + i * 5, -48 + Math.abs(i - 4) * 0.7, 2.6, 2.2); });
      S.part('wood', (s) => s.poly([[-31, -22], [25, -22], [23, -14], [-28, -14]], { bevel: 2.4 })); S.line(-28, -18, 22, -18, 'wood', 1, { over: true });
      for (let i = 0; i < 6; i++) S.dots([[-26 + i * 9, -20], [-26 + i * 9, -16]], 'steel', 5);
      S.part('shroud', (s) => s.poly([[-30, -21], [-8, -21], [-10, -11], [-13, -14], [-17, -9], [-21, -13], [-25, -8], [-29, -12]], { bevel: 2 })); S.line(-24, -17, -14, -17, 'gold', 4);
      for (const [x, yy, h] of [[-18, -49, 5], [-8, -51, 7], [2, -51, 5], [12, -50, 4]]) candle(S, x, yy, h, 1.3, !dead);
      // Lantern skull on the prow.
      skull(27 + b.hx, -26 + b.hy, 1.5, b.hr, b.jaw); S.part('bone', (s) => s.limb(18, -19, 1.8, 24 + b.hx, -20 + b.hy, 1.6));
      candle(S, 25 + b.hx, -33 + b.hy, 4, 1.4, !dead);
      const reach = anim === 'attack' ? [0, -3, -5, 6, 12, 10, 3, 0][frame] : 0;
      S.part('bone', (s) => s.chain([[20, -20, 1.5], [30 + reach * 0.6, -14 - reach * 0.5, 1.3], [36 + reach, -17 - reach * 0.6, 1.2]]));
      for (const a of [-3, 0, 3]) S.part('bone', (s) => s.limb(36 + reach, -17 - reach * 0.6, 0.8, 41 + reach, -17 + a - reach * 0.6, 0.6), { shade: false });
      S.pop();
      wheel(-19, -11, 11, 0, -dead); wheel(11, -10.5, 10.5, 0, dead * 0.5);
      if (b.cast) charge(S, -3, -30, b.cast, 'shadow');
      S.pop(); S.pop();
      if (b.slam) debris(S, 34, 0, 10, b.slam - 1, 'stone', 0, 1.3);
    },
  },
};
