// Named people on the battlefield. Each wears the head from their own portrait, so the two always agree, on the body of their trade or on one of their own.
import { leg, arm, torso, belt, head } from './body.js';
import { robe, cloak } from './dress.js';
import { weapons as W } from './gear.js';
import { chain } from './units_parade.js';
import { NAMED, LOOKS, UNITS } from './units.js';
import { CAST } from './portraits.js';

const near = (S, j, fn, ang = j.ang) => S.at(j.nearH[0], j.nearH[1], ang, fn);
const legs = (S, j, o) => { leg(S, j, false, o); leg(S, j, true, o); };
/** The portrait's face, as options for a sprite's head. */
const faceOf = (id) => { const { skin, nose, ear, jaw, wide, tusk, wart, cheek, eye = 'normal' } = CAST[id]; return { skin, nose, ear, jaw, wide, tusk: Math.round(tusk), wart, cheek, eye }; };
const wear = (id) => (s) => CAST[id].over(s);
/** Somebody of a trade, with their own head and whatever `o` adds. */
const dressed = (id, trade, o = {}, unit = {}) => { const u = UNITS[trade]; NAMED[id] = { ...u, ...unit, build: { ...u.build, ...unit.build }, of: trade, draw: (S, j, p) => u.draw(S, j, p, { skin: CAST[id].skin, head: faceOf(id), hat: wear(id), ...o }) }; };
/** Somebody dressed from the skin out. */
const own = (id, trade, unit) => { const u = UNITS[trade]; NAMED[id] = { ...u, ...unit, of: trade }; };

dressed('grumma', 'souptender');
dressed('dob', 'bridgehand', { empty: true }); // the pot is drawn by whoever draws the picture
// Everything Hodd has ever charged, still attached to the book.
dressed('hodd', 'tollwarden', { roof: 'teal', extra: (S, j, p) => {
  const c = j.chest, h = j.hip, w = p.sway; S.part('linen', (s) => s.chain([[c[0] - 3, c[1] + 6, 1.9], [h[0] - 8, h[1] - 4, 1.9], [h[0] - 13 + w, h[1] + 4, 1.9], [h[0] - 12 + w, h[1] + 8, 1.9], [h[0] - 20 + w * 1.6, h[1] + 9, 1.9]]), { max: 5 });
  for (const [x, y] of [[-6, -6], [-9, -2], [-12 + w, 2], [-13 + w, 6], [-17 + w, 8]]) S.line(h[0] + x - 1, h[1] + y, h[0] + x + 1, h[1] + y, 'ash', 3, { over: true });
} });
dressed('nettle', 'slinger', { torn: true });
// Eleven spoons and a door handle.
dressed('pell', 'hedgewitch', { staff: (s) => {
  W.staff(s, { up: 17, down: 13, top: (q, y) => { q.part('wood', (r) => r.chain([[-8, y + 1, 0.8], [0, y - 1, 1], [8, y + 1, 0.8]]), { shade: false }); q.dots([[0, y - 4], [0, y - 5], [1, y - 4], [1, y - 5]], 'shadow', 5); } });
  for (const [x, l, r] of [[-8, 7, 'steel'], [-4.6, 9, 'brass'], [4, 8, 'steel'], [7.6, 6, 'brass']]) s.at(x, -15.4, 0, (q) => { q.part(r, (t) => { t.limb(0, 0, 0.6, 0, l - 2, 0.6); t.ball(0, l, 1.5, 1.9); }, { shade: false }); });
} });
dressed('tansy', 'beastkeeper');
dressed('isk', 'gravedancer');
dressed('mump', 'dollwright', { extra: (S, j, p) => S.at(j.chest[0] - 5, j.chest[1] - 3, 0.1 + p.sway * 0.05, (s) => { // the one that is not for sale
  s.part('mushroom', (q) => { q.limb(0, -1, 2, 0, 2, 2); q.limb(-1, 0, 1, -4, 2, 0.9); q.limb(1, 0, 1, 4, -2, 0.9); q.ball(0, -5, 2.8); }); s.dots([[0, -6], [2, -6]], 'dark', 0);
}) });
dressed('rush', 'stonefist', { bare: true, extra: (S, j) => { const h = j.hip; for (const [a, x] of [[-0.5, -4], [-0.9, -3]]) S.at(h[0] + x, h[1] - 1, a, (s) => { s.part('bone', (q) => { q.limb(0, 4, 0.8, 0, -9, 0.8); q.ball(0, -10, 1.8); }, { shade: false }); }); } }, { build: { hand: 4, chest: 6.4 } });
// Her war-banner is a shawl now. One sleeve of it has nothing in it.
dressed('ottoline', 'banneret', { shawl: true, onearm: true, extra: (S, j, p) => {
  const c = j.chest, h = j.hip, w = p.sway; S.part('russet', (s) => s.poly([[c[0] - 7, c[1] - 1], [c[0] + 1, c[1] - 2.4], [c[0] + 8.4, c[1] + 0.6], [c[0] + 9, c[1] + 7], [c[0] + 3, c[1] + 9], [h[0] - 1, h[1] + 3], [h[0] - 5, h[1] + 6], [h[0] - 12 + w, -1], [h[0] - 15 + w, -5], [h[0] - 20 + w * 1.5, -2], [h[0] - 16 + w, h[1] - 2]], { bevel: 3 }));
  S.line(c[0] - 4, c[1] + 4, h[0] - 12 + w, -4, 'russet', 1, { over: true }).line(c[0] + 1, c[1] + 2, h[0] - 6, h[1] + 4, 'russet', 1, { over: true }); S.at(c[0] - 6, c[1] + 11, 0.3, (s) => s.grid(['..aaaa..', '.a....a.', 'a......a', 'a.wwww.a'], -5, -2, { a: ['mustard', 5], w: ['linen', 4] })); S.part('brass', (s) => s.ball(c[0] + 5, c[1] + 4, 1.4), { shade: false });
} });
NAMED.olm = { ...UNITS.barrow_giant, of: 'barrow_giant', draw: (S, j, p) => UNITS.barrow_giant.draw(S, j, p, { hat: wear('olm'), head: { nose: CAST.olm.nose, ear: CAST.olm.ear } }) };

// The schoolteacher: a slate as big as a door, today's sum on it, and the bell that ends the day.
own('marrable', 'parade_marshal', {
  build: { ...UNITS.parade_marshal.build, reach: 1.2, chest: 5.6 },
  draw(S, j, p) {
    const f = faceOf('marrable'), c = j.chest, h = j.hip, skin = f.skin;
    cloak(S, j, 'shroud', { w: 4, len: 0, sweep: 6, folds: 3 }); arm(S, j, false, { skin, sleeve: 'ash', long: true }); legs(S, j, { skin, cloth: 'ash', boot: 'dark' });
    robe(S, j, 'ash', { flare: 1.6, lift: 4, folds: 2 }); S.part('shroud', (s) => s.poly([[c[0] - 2, c[1] + 0.6], [c[0] + 5, c[1] + 1], [c[0] + 1.6, c[1] + 6]], { bevel: 1 }), { shade: false }); S.dots([[c[0] - 3, c[1] + 8], [h[0] - 4, h[1]], [h[0] + 2, h[1] + 3]], 'shroud', 5);
    head(S, j, { ...f, over: wear('marrable') });
    if (!p.fall) S.at(j.farH[0] + 2.4, j.farH[1] + 4, 0.06 + j.lean * 0.4, (s) => { s.part('wood', (q) => q.poly([[-7.6, -14], [8, -14], [8, 14], [-7.6, 14]], { bevel: 1.4 })); s.part('ash', (q) => q.poly([[-5.4, -11.8], [5.8, -11.8], [5.8, 11.8], [-5.4, 11.8]], { bevel: 0.8 }), { flat: 1, shade: false });
      s.line(-3, -8, 3, -8, 'shroud', 5).line(-3, -5, 1, -5, 'shroud', 4).line(0, -1, 0, 3, 'shroud', 5).line(-2, 1, 2, 1, 'shroud', 5).line(-3, 6, 4, 6, 'shroud', 5).line(-1, 9, 3, 9, 'shroud', 4); });
    near(S, j, (s) => { s.part('wood', (q) => q.limb(0, 3, 1.1, 0, -5, 1.1), { shade: false }); s.part('gold', (q) => q.poly([[-1.8, -5], [1.8, -5], [3, -10], [5.6, -15], [-5.6, -15], [-3, -10]], { bevel: 2 }), { shade: false }); s.part('gold', (q) => q.ball(0, -16, 1.7), { shade: false }); }, j.ang + Math.PI * (p.smear ? 1 : 0.92));
    arm(S, j, true, { skin, sleeve: 'ash', long: true, cuff: 'shroud' });
  },
});
// The farmer: a haystack with a man in it.
own('harrow', 'parade_marshal', {
  style: 'pole', build: { leg: 11, torso: 13, chest: 9.4, hip: 7.6, legR: 3.6, armR: 3.2, hand: 4, headX: 2, headY: -6, head: 1.08, stance: 5.4, upper: 7.6, fore: 7.6, reach: 1.7 },
  draw(S, j, p) {
    const f = faceOf('harrow'), c = j.chest, h = j.hip, skin = f.skin, w = p.sway;
    arm(S, j, false, { skin, sleeve: 'shroud' }); legs(S, j, { skin, cloth: 'ash', boot: 'dark' }); torso(S, j, 'shroud', { belly: 2, hem: 3 }); belt(S, j, 'leather', { buckle: 'gold' });
    for (const [y, r, l, n] of [[7, 15, 13, 7], [2, 12.6, 11, 6], [-2, 9, 9, 5]]) { S.part('mustard', (s) => { for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5, x = c[0] - 2 + t * r * 1.7; s.poly([[c[0] - 2 + t * r - 3, c[1] + y - 4], [c[0] - 2 + t * r + 3, c[1] + y - 4], [x + 1 - w * 0.5, c[1] + y + l - Math.abs(t) * 6]], { bevel: 1.6 }); } }); }
    for (let i = 0; i < 9; i++) S.line(c[0] - 12 + i * 2.6, c[1] + 1 + (i % 3) * 3, c[0] - 13 + i * 2.8, c[1] + 6 + (i % 3) * 3, 'mustard', i % 2 ? 5 : 1, { over: true });
    head(S, j, { ...f, over: wear('harrow') });
    S.at(j.nearH[0], j.nearH[1] + (p.fall ? 14 : 0), j.ang, (s) => { s.part('wood', (q) => q.limb(0, 15, 1, 0, -22, 1), { shade: false }); s.part('steel', (q) => { q.limb(-6, -22, 1, 6, -22, 1); for (const x of [-6, -2, 2, 6]) q.limb(x, -22, 1, x * 1.05, -34, 0.6); }, { shade: false }); });
    arm(S, j, true, { skin, sleeve: 'shroud', r: 0.3 });
  },
});
// The first to answer: a red coat gone pink, made for somebody broader, and nothing where the medals were.
own('linnet', 'parade_marshal', {
  build: { leg: 14, torso: 11.4, chest: 5, hip: 3.4, legR: 2, armR: 1.8, hand: 2.6, headX: 0.6, headY: -6.4, head: 0.92, stance: 3.4, upper: 7.4, fore: 7.4 },
  draw(S, j, p) {
    const f = faceOf('linnet'), c = j.chest, h = j.hip, skin = f.skin, w = p.sway;
    arm(S, j, false, { skin, sleeve: 'turnip', long: 'bell' }); legs(S, j, { skin, cloth: 'dark', boot: 'dark' });
    S.part('turnip', (s) => { s.poly([[c[0] - 6, c[1] + 2], [h[0] - 5, h[1] - 2], [h[0] - 16 + w * 1.6, -3], [h[0] - 11 + w, -1], [h[0] - 7 + w, -4], [h[0] - 1, h[1] + 3]], { bevel: 2.6 }); s.poly([[h[0] - 2, h[1] - 2], [h[0] + 5, h[1] - 2], [h[0] + 9, -6], [h[0] + 3, -5]], { bevel: 2 }); });
    torso(S, j, 'turnip', { w: 0.8 }); S.line(c[0] + 1, c[1] + 1, h[0] + 1, h[1] - 2, 'turnip', 1, { over: true }); S.dots([[c[0] + 3, c[1] + 4], [c[0] + 5, c[1] + 4], [c[0] + 4, c[1] + 6]], 'dark', 0).dots([[c[0] - 1, c[1] + 4], [c[0] - 1, c[1] + 7]], 'gold', 5); belt(S, j, 'leather', { buckle: 'gold' });
    S.part('turnip', (s) => { s.poly([[c[0] - 7, c[1] + 2], [c[0] - 9, c[1] - 7], [c[0] - 3, c[1] - 2], [c[0], c[1] + 2]], { bevel: 1.6 }); });
    head(S, j, { ...f, over: (s) => { CAST.linnet.over(s); s.part('shroud', (q) => q.chain([[-6, 1, 2.2], [-9, 6, 2.2], [-10 + w, 12, 2], [-13 + w * 1.6, 18, 1.2]])); for (const y of [5, 9, 13]) s.line(-11.4, y, -8, y + 1, 'shroud', 2, { over: true }); } });
    for (const n of [false, true]) S.part('gold', (s) => { const a = n ? j.nearS : j.farS; s.ball(a[0], a[1], 2.8, 1.8); }, { flat: 3, shade: false });
    near(S, j, (s) => { s.part('steel', (q) => q.chain([[0, -2, 1.1], [0.6, -14, 1.1], [3, -27, 0.6]]), { shade: false }); s.part('gold', (q) => { q.limb(-2, -1.6, 0.8, 2.4, -1.6, 0.8); q.chain([[2.4, -1.6, 0.8], [3, 1, 0.8], [0, 3, 0.8]]); }, { shade: false }); });
    arm(S, j, true, { skin, sleeve: 'turnip', long: 'bell' });
  },
});
// The Keeper of the Hour: narrow as a candle, with the hour on their back.
own('prim', 'parade_marshal', {
  style: 'staff', focus: 'near', top: 19, build: { leg: 14, torso: 11, chest: 4, hip: 2.8, legR: 1.7, armR: 1.6, hand: 2.4, headX: 1.4, headY: -5.8, head: 0.86, stance: 2.8, upper: 7, fore: 7, reach: 1.3 },
  draw(S, j, p) {
    const f = faceOf('prim'), c = j.chest, skin = f.skin;
    S.at(c[0] - 10, c[1] + 8, -0.1 + j.lean, (s) => {
      for (const x of [-7, 6]) s.part('gold', (q) => q.limb(x, -20, 0.9, x, 15, 0.9), { shade: false });
      s.part('frost', (q) => q.poly([[-5.6, -19], [5, -19], [4.6, -10], [0.6, -2.6], [4.6, 5], [5, 14], [-5.6, 14], [-5, 5], [-1, -2.6], [-5, -10]], { bevel: 2.4 }), { max: 4 }); s.part('wax', (q) => { q.poly([[-4.4, -10], [4, -10], [0.4, -3.4], [-0.8, -3.4]], { bevel: 1 }); q.poly([[-4.6, 13], [-2, 8], [0, 5.6], [2, 8], [4.2, 13]], { bevel: 1.2 }); }, { shade: false }); s.line(0, -3, 0, 6, 'wax', 5); s.line(-4, -17, -4, -11, 'shroud', 5);
      for (const y of [-20.4, 15]) s.part('gold', (q) => q.limb(-8, y, 1.6, 7, y, 1.6));
    });
    arm(S, j, false, { skin, sleeve: 'shroud', long: 'bell' }); robe(S, j, 'shroud', { flare: 1.4, lift: 0, folds: 2, trim: 'gold' }); S.line(c[0] - 3, c[1] + 1, c[0] + 4, c[1] + 8, 'gold', 4, { over: true });
    head(S, j, { ...f, over: wear('prim') });
    near(S, j, (s) => { s.part('gold', (q) => { q.limb(0, 8, 0.8, 0, -14, 0.8); q.ball(0, -16, 3.4, 3.4); }, { shade: false }); s.part('shroud', (q) => q.ball(0, -16, 2.2), { shade: false, line: false, flat: 5 }); s.line(0, -16, 0, -18, 'dark', 0).line(0, -16, 1, -16, 'dark', 0); });
    arm(S, j, true, { skin, sleeve: 'shroud', long: 'bell' });
  },
});

// The side roads.
// The ferry troll: her boat is on her head, because it is raining.
dressed('sib', 'hedgewitch', { coat: 'teal', staff: (s) => { s.part('wood', (q) => q.limb(0, 14, 1, 0, -14, 1), { shade: false }); s.part('wood', (q) => q.poly([[-1.4, -12], [-3.6, -17], [-3.4, -28], [0, -30], [3.4, -28], [3.6, -17], [1.4, -12]], { bevel: 1.6 }), { shade: false, bias: 0.1 }); s.line(0, -14, 0, -27, 'wood', 2); } });
// Everything she has stolen back and not yet returned.
dressed('mags', 'duskblade', { back: (S, j, p) => S.at(j.chest[0] - 9, j.chest[1] + 3, -0.3 + j.lean, (s) => {
  s.part('brass', (q) => { q.limb(-5, -6, 0.9, -7, -16, 0.9); q.limb(-10, -16, 0.9, -4, -17, 0.9); q.limb(-10, -16, 0.8, -10, -19, 0.8); q.limb(-4, -17, 0.8, -4, -20, 0.8); }, { shade: false }); s.part('gold', (q) => q.ball(2, -11, 4.4)); s.part('shroud', (q) => q.ball(2, -11, 3), { flat: 5, shade: false }); s.line(2, -11, 2, -13, 'dark', 0).line(2, -11, 4, -11, 'dark', 0);
  s.part('wool', (q) => { q.ball(-2, 1, 9, 8); q.poly([[-5, -5], [-3, -10], [3, -9], [3, -5]], { bevel: 1.4 }); }); s.part('mustard', (q) => q.poly([[-6, 0], [-2, -1], [-1, 4], [-5, 5]], { bevel: 1 }), { shade: false }); s.line(-5, -5.4, 3, -5.4, 'linen', 4);
}) });
// Keeper of the chain house: some of the chain, and the hook that brings in what the water has.
own('lull', 'parade_marshal', {
  style: 'pole', build: { leg: 12, torso: 12, chest: 7.4, hip: 5.4, legR: 3, armR: 2.6, hand: 3.4, headX: 1.2, headY: -6.2, stance: 4.2, reach: 1.6 },
  draw(S, j, p) {
    const f = faceOf('lull'), c = j.chest, h = j.hip, skin = f.skin, w = p.sway;
    chain(S, [[c[0] - 7, c[1] + 4], [h[0] - 11 + w, h[1] - 2], [h[0] - 13 + w, -3], [h[0] - 22 + w * 1.6, -1.6]], 'iron'); arm(S, j, false, { skin, sleeve: 'ash', long: true }); legs(S, j, { skin, cloth: 'dark', boot: 'dark' });
    robe(S, j, 'ash', { flare: 3, lift: 4, folds: 3 }); belt(S, j, 'dark', { buckle: 'gold' });
    S.part('linen', (s) => s.poly([[h[0] - 1, h[1] + 1], [h[0] + 6.6, h[1] + 1], [h[0] + 6.8, h[1] + 7], [h[0] - 1, h[1] + 7]], { bevel: 1 })); S.line(h[0], h[1] + 2, h[0] + 3, h[1] + 4, 'linen', 1).line(h[0] + 3, h[1] + 4, h[0] + 6, h[1] + 2, 'linen', 1);
    chain(S, [[c[0] - 7, c[1] + 2], [c[0] - 1, c[1] + 7], [c[0] + 7, c[1] + 3]], 'iron'); chain(S, [[c[0] - 7, c[1] + 4], [c[0], c[1] + 11], [c[0] + 7, c[1] + 6]], 'iron');
    head(S, j, { ...f, over: wear('lull') });
    S.at(j.nearH[0], j.nearH[1] + (p.fall ? 14 : 0), j.ang, (s) => { s.part('wood', (q) => q.limb(0, 15, 1, 0, -22, 1), { shade: false }); s.part('iron', (q) => { q.poly([[-1.4, -21], [0, -32], [1.4, -21]], { bevel: 1 }); q.chain([[0, -22, 1], [5, -24, 1.1], [7.4, -20, 1], [5, -16.6, 0.8]]); }, { shade: false }); });
    arm(S, j, true, { skin, sleeve: 'ash', long: true });
  },
});
// The copyist: a pincushion of quills, one of them as long as she is.
own('verity', 'candlebearer', {
  top: 22, draw(S, j, p) {
    const f = faceOf('verity'), c = j.chest, h = j.hip, skin = f.skin, w = p.sway;
    S.part('linen', (s) => s.chain([[h[0] - 3, h[1] + 2, 2.2], [h[0] - 9 + w, h[1] + 8, 2.2], [h[0] - 12 + w, -2, 2.2], [h[0] - 21 + w * 1.4, -2.4, 2.2]]), { max: 5 }); for (const [x, y] of [[-7, 5], [-11, 9], [-15, 11], [-19, 11]]) S.line(h[0] + x - 1 + w, h[1] + y, h[0] + x + 1 + w, h[1] + y, 'dark', 2, { over: true });
    arm(S, j, false, { skin, sleeve: 'shroud', long: 'bell' }); robe(S, j, 'shroud', { flare: 3, lift: 0, folds: 3, trim: 'ash' }); S.part('dark', (s) => s.poly([[c[0] - 1, c[1] + 4], [c[0] + 5, c[1] + 4], [h[0] + 6, -6], [h[0] - 1, -6]], { bevel: 1.4 }), { shade: false }); S.dots([[c[0] - 3, c[1] + 6], [h[0] - 4, h[1] + 3]], 'dark', 2);
    head(S, j, { ...f, under: (s) => { for (const [x, a, l] of [[-6, -1.3, 13], [-5, -0.9, 15], [-3, -0.5, 15], [-1, -0.1, 13]]) s.at(x * 0.7, -6, a, (q) => { q.part('shroud', (r) => r.poly([[-0.5, 0], [-2, -l * 0.5], [-1.2, -l], [1.4, -l * 0.8], [1.8, -l * 0.4], [0.5, 0]], { bevel: 1 })); q.line(0, 0, 0, -l * 0.9, 'ash', 2, { over: true }); }); }, over: wear('verity') });
    near(S, j, (s) => { s.part('bone', (q) => q.limb(0, 15, 0.7, 0, -14, 0.9), { shade: false }); s.part('dark', (q) => q.poly([[-1, 14], [1, 14], [0, 18]], { bevel: 0.6 }), { shade: false }); s.part('shroud', (q) => q.poly([[-1, -4], [-5, -12], [-4.4, -22], [0, -31], [3.6, -24], [3, -16], [4.4, -12], [1, -4]], { bevel: 2 }), { shade: false }); s.line(0, -5, 0, -27, 'ash', 2); });
    arm(S, j, true, { skin, sleeve: 'shroud', long: 'bell' });
  },
});
// The stonecutter: bent double under the maul, with a stone held up that she would rather you did not read.
own('orla', 'tollwarden', {
  parade: true, lower: false, wick: 0, build: { ...UNITS.tollwarden.build, leg: 8, torso: 9.6, chest: 6.6, hip: 5, headX: 5.4, headY: -2.4, head: 1.04 },
  draw(S, j, p) {
    const f = faceOf('orla'), c = j.chest, h = j.hip, skin = f.skin;
    arm(S, j, false, { skin, sleeve: 'linen' }); legs(S, j, { skin, cloth: 'ash', boot: 'dark' }); torso(S, j, 'linen', { hem: 3 }); S.part('leather', (s) => s.poly([[c[0] - 1, c[1] + 3], [c[0] + 6, c[1] + 3], [h[0] + 7, h[1] + 5], [h[0] - 2, h[1] + 5]], { bevel: 1.8 }), { shade: false }); belt(S, j, 'leather', { buckle: null });
    for (const x of [-4, -1, 2]) S.part('steel', (s) => s.limb(h[0] + x, h[1] - 3, 0.7, h[0] + x, h[1] + 3, 0.6), { shade: false }); S.part('shroud', (s) => { s.ball(c[0] - 5, c[1], 4, 1.5); s.ball(c[0], c[1] - 0.6, 3, 1.2); }, { shade: false });
    head(S, j, { ...f, over: wear('orla') });
    if (!p.fall) S.at(j.farH[0] + 1, j.farH[1] + 3, 0.05 + j.lean * 0.4, (s) => { s.part('stone', (q) => q.poly([[-7, 11], [-7, -7], [-3.6, -12], [3.6, -12], [7, -7], [7, 11]], { bevel: 2 })); s.line(-4, -6, 3, -6, 'stone', 1).line(-4, -3, 1, -3, 'stone', 1).line(-3, 2, 3, 2, 'stone', 1); s.part('shroud', (q) => q.ball(0, -11.6, 4.6, 1.5), { shade: false }); });
    near(S, j, (s) => W.hammer(s, { len: 21, size: 1.5 })); arm(S, j, true, { skin, sleeve: 'linen', cuff: 'leather' });
  },
});

// Asleep under a village for so long that they forgot. The whole bridge came along: the lamp, the bench, and somebody's washing.
NAMED.patience = { ...UNITS.bridgewyrm, of: 'bridgewyrm', draw: (S, p, info) => UNITS.bridgewyrm.draw(S, p, info, {
  skin: 'slate',
  span(s, b, w) {
    for (const x of [-38, -17, 7]) s.part('stone', (q) => q.poly([[x - 5, x < -30 ? 3 : 10], [x - 3.6, -9], [x + 3.6, -9], [x + 5, x < -30 ? 3 : 10]], { bevel: 2 }), { bias: -0.08 });
    s.part('stone', (q) => { q.poly([[-47, -13], [-18, -18], [18, -13], [18, -7], [10, -7], [3, -11], [-5, -12], [-12, -7], [-22, -7], [-27, -12], [-34, -11], [-42, -7], [-47, -7]], { bevel: 2 }); });
    for (let x = -43; x < 17; x += 6) s.line(x, -13.6 - (1 - Math.abs(x + 17) / 34) * 4, x, -10 - (1 - Math.abs(x + 17) / 34) * 4, 'stone', 1, { over: true });
    s.part('stone', (q) => { q.chain([[-47, -15.4, 1.7], [-18, -20.4, 1.7], [18, -15.4, 1.7]]); for (const x of [-47, 18]) q.limb(x, -8, 2.6, x, -19, 2.4); });
    s.part('mosstuft', (q) => { q.ball(-40, -11, 5, 2); q.limb(-42, -11, 1.6, -43, -3, 0.8); q.ball(2, -14, 4, 1.7); q.limb(4, -13, 1.4, 4, -7, 0.7); }, { shade: false });
    s.part('wood', (q) => { q.limb(-38, -22.6, 1, -28, -23.8, 1); q.limb(-38, -27, 0.9, -28, -28.2, 0.9); q.limb(-37, -18, 0.8, -37, -27, 0.8); q.limb(-29, -19, 0.8, -29, -28, 0.8); }, { shade: false }); // the bench
    s.part('iron', (q) => { q.limb(-16, -20, 1.2, -16, -40, 1); q.poly([[-20, -41], [-12, -41], [-13, -50], [-19, -50]], { bevel: 1 }); q.poly([[-21, -49], [-16, -54], [-11, -49]], { bevel: 1 }); }, { shade: false }); s.part(b.shut ? 'dark' : 'fire', (q) => q.ball(-16, -45, 2.6, 3.4), { flat: b.shut ? 1 : 5, shade: false }); // still lit
    s.part('wood', (q) => { q.limb(-46, -17, 0.9, -46, -38, 0.8); q.limb(15, -15, 0.9, 15, -34, 0.8); }, { shade: false }); s.line(-46, -37, -30, -34, 'linen', 5).line(-30, -34, -16, -37, 'linen', 5).line(-16, -37, 0, -32, 'linen', 5).line(0, -32, 15, -33, 'linen', 5);
    for (const [x, y, r, l] of [[-41, -36, 'russet', 7], [-24, -35, 'linen', 9], [-9, -34, 'mustard', 7], [5, -32, 'indigo', 10]]) s.part(r, (q) => q.poly([[x - 3, y], [x + 3, y], [x + 3.4 + w * 0.6, y + l], [x + w * 0.6, y + l - 1.6], [x - 3 + w * 0.6, y + l]], { bevel: 1 }), { shade: false }); // nobody has taken it in
  },
  over(s, b, w) {
    s.part('mosstuft', (q) => q.chain([[-1, -4, 1.2], [2.6, -5.6, 1.5], [7, -6.4, 1]]), { shade: false }); if (b.shut) s.line(2, -2, 5.6, -2, 'slate', 0); else { s.part('shroud', (q) => q.ball(4, -2.2, 1.9, 1.6), { shade: false, flat: 5 }); s.part('dark', (q) => q.ball(4.8, -1.9, 0.8, 0.9), { shade: false, line: false }); } // sorry to have kept you
    s.part('turnip', (q) => { q.chain([[-8, 4, 2.4], [-4, 7.6, 2.6], [1, 7, 2.2]]); q.poly([[-6, 7], [-1.6, 8], [-2 + w * 0.5, 17], [-6 + w * 0.5, 16]], { bevel: 1.2 }); }); s.line(-6, 12, -2, 13, 'turnip', 5, { over: true }).line(-6, 5, -4, 9, 'turnip', 5, { over: true }); // knitted by several generations
    s.part('leather', (q) => q.ball(-4, -6.6, 5.6, 2.4)); s.line(-9, -7, 1, -6, 'mustard', 4, { over: true }); if (!b.shut) { s.part('linen', (q) => { q.ball(-4, -9.4, 3.6, 2.4); q.ball(-1, -12.4, 1.9); }, { shade: false }); s.dot(-0.4, -13, 'dark', 0).dots([[1.4, -12], [2.4, -12]], 'mustard', 4); } else s.part('linen', (q) => { q.ball(-5, -8.4, 1.6, 1.4); q.ball(-2, -8.4, 1.6, 1.4); }, { shade: false });
  },
}) };

// The Surveyor of Bridges: a builder in an undyed apron, with a spirit level where others carry a sword.
own('plumb', 'parade_marshal', {
  build: { leg: 9, torso: 12, chest: 9, hip: 8, legR: 3.4, armR: 3.2, hand: 3.8, headX: 2, headY: -6, head: 1.06, stance: 5, upper: 7, fore: 7 },
  draw(S, j, p) {
    const f = faceOf('plumb'), c = j.chest, h = j.hip, skin = f.skin, w = p.sway;
    arm(S, j, false, { skin, sleeve: 'ash', long: true, cuff: 'shroud' }); legs(S, j, { skin, cloth: 'ash', boot: 'dark' }); torso(S, j, 'ash', { belly: 3, hem: 2 });
    S.part('linen', (s) => s.poly([[c[0] - 2, c[1] + 1], [c[0] + 7, c[1] + 1], [h[0] + 10, h[1] - 1], [h[0] + 9 + w, -5], [h[0] - 4 + w, -5], [h[0] - 5, h[1] - 1]], { bevel: 2.4 }), { shade: false }); belt(S, j, 'leather', { buckle: 'gold' }); S.line(h[0] - 1, h[1] + 3, h[0] + 6, h[1] + 3, 'linen', 1);
    S.part('mustard', (s) => { s.poly([[h[0] + 1, h[1] + 3], [h[0] + 1, h[1] - 3], [h[0] + 3, h[1] - 3], [h[0] + 3, h[1] + 3]], { bevel: 0.6 }); }, { shade: false }); S.line(h[0] - 8, h[1] + 1, h[0] - 9 + w, h[1] + 9, 'linen', 5); S.part('brass', (s) => s.poly([[h[0] - 11 + w, h[1] + 9], [h[0] - 7 + w, h[1] + 9], [h[0] - 9 + w, h[1] + 14]], { bevel: 1 })); // his plumb line
    head(S, j, { ...f, over: wear('plumb') });
    near(S, j, (s) => { s.part('wood', (q) => q.poly([[-2.4, 5], [-2.4, -26], [2.4, -26], [2.4, 5]], { bevel: 1.2 })); for (const y of [4, -25]) s.part('brass', (q) => q.limb(-2, y, 1, 2, y, 1), { shade: false }); s.part('sap', (q) => q.poly([[-1.2, -8], [-1.2, -15], [1.2, -15], [1.2, -8]], { bevel: 0.6 }), { flat: 4, shade: false }); s.dot(0, -12, 'shroud', 5); });
    arm(S, j, true, { skin, sleeve: 'ash', long: true });
  },
});

export const NAMED_IDS = Object.keys(NAMED);
const hash = (text) => { let h = 7; for (const ch of String(text)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h ^ (h >>> 7); };
/** The picture id of a unit, the same every time: a named person while they keep their trade, otherwise one of the looks of their class. */
export function lookOf({ id, class: trade, character }) {
  if (character) return NAMED[character]?.of === trade ? character : trade;
  const u = UNITS[trade], n = u?.build && !u.large ? hash(id) % LOOKS : 0;
  return n ? `${trade}~${n}` : trade;
}
