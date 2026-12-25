// Hearthfolk: hunched, lumpy, patched and mismatched. No two outlines share a hat.
import { leg, arm, torso, belt, head } from './body.js';
import { weapons as W, shields as H } from './gear.js';
import { robe, cloak, vest, plate, pauldron, scarf, mantle, hood, hair, tufts, shroom, seams, souwester, longEar, tollRoof } from './dress.js';

const near = (S, j, fn, ang = j.ang) => S.at(j.nearH[0], j.nearH[1], ang, fn);
const far = (S, j, fn, ang = j.ang) => S.at(j.farH[0], j.farH[1], ang, fn);
const legs = (S, j, o) => { leg(S, j, false, o); leg(S, j, true, o); };
export const HEARTH = {
  // Bridge mender: two spare planks on the shoulder, longer than they are, and a coil of rope. A nose that has been hit by both.
  bridgehand: {
    style: 'swing', build: { chest: 6 }, wick: [-1, -7],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'moss', c = j.chest;
      arm(S, j, false, { skin, sleeve: 'linen' });
      if (!o.empty) S.at(c[0] + 1, c[1] + 1, -0.7 + j.lean * 0.5, (s) => {
        s.part('wood', (q) => q.poly([[-20, 0.4], [24, -1], [24, 2.6], [-20, 4]], { bevel: 1.2 }), { bias: -0.16 }); s.part('wood', (q) => q.poly([[-25, -4], [28, -4.6], [28, -0.8], [-25, -0.2]], { bevel: 1.2 }));
        s.line(-16, -2.4, 26, -3, 'wood', 2, { over: true }).dots([[25, -3], [21, -2], [-23, -2]], 'iron', 1); s.part('iron', (q) => { q.limb(20, -4.6, 1, 20, 2.4, 1); q.limb(-17, -4, 1, -17, 3.4, 1); }, { shade: false });
      });
      legs(S, j, { skin, cloth: 'indigo' });
      torso(S, j, 'linen', { belly: 1.5 }); vest(S, j, 'russet'); belt(S, j);
      if (!o.empty) { S.part('linen', (s) => s.chain([[c[0] - 6, c[1] - 0.6, 1.5], [c[0], c[1] + 5, 1.5], [j.hip[0] + 5, j.hip[1] - 3, 1.5]])); for (let i = 0; i < 5; i++) S.dot(c[0] - 5 + i * 2.4, c[1] + 0.8 + i * 2, 'linen', 1); }
      head(S, j, { skin, nose: [4.6, 4.4, 2.9], ear: [5.4, -3.4], ...o.head, over: o.hat || ((s) => {
        s.part('mustard', (q) => { q.ball(-1.5, -5.4, 7.4, 3, -0.1); q.limb(3, -4.8, 1.3, 8, -4, 1); });
        s.dot(-1, -8, 'mustard', 5).line(-7, -4, 4, -3.4, 'mustard', 1, { over: true });
      }) });
      if (!o.empty) near(S, j, (s) => W.hammer(s, { len: 15, size: 0.95 }));
      arm(S, j, true, { skin, sleeve: 'linen', cuff: 'leather' });
    },
  },
  // Toll booth that learned to walk: a shingled roof for a helm, the gate itself for a shield, and its striped pole up in the air until somebody has not paid.
  tollwarden: {
    lower: true, style: 'swing', build: { reach: 1.35, chest: 7, hip: 5, legR: 3.2, stance: 5, headX: 2, armR: 2.6 }, wick: [-1, -13],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'slate', c = j.chest, h = j.hip;
      legs(S, j, { skin, cloth: 'iron', boot: 'iron' });
      arm(S, j, false, { skin, sleeve: 'iron', glove: 'iron' });
      plate(S, j, 'iron', { w: 0.6 }); pauldron(S, j, false, 'iron', { r: 4 });
      S.part('brass', (s) => s.poly([[h[0] - 5.4, h[1] - 3], [h[0] + 0.6, h[1] - 3], [h[0] + 0.6, h[1] + 2.4], [h[0] - 5.4, h[1] + 2.4]], { bevel: 1.2 })); S.line(h[0] - 4, h[1] - 1.6, h[0] - 1, h[1] - 1.6, 'dark', 0);
      head(S, j, { skin, nose: [4, 3.6, 2.5], ear: null, ...o.head, over: (s) => {
        s.part('iron', (q) => q.poly([[-6.6, -6], [4.6, -6.4], [6, -2.6], [1.5, -2.6], [0, 1.5], [0.4, 6.4], [-6.4, 6.4], [-7.2, 0]], { bevel: 2.2, tilt: [-0.05, -0.05] })); s.dots([[-5, 4], [-5, 1]], 'iron', 5);
        tollRoof(s, o.roof);
      } });
      far(S, j, (s) => H.gate(s, { up: p.anim === 'attack' && p.key > 2 && p.key < 6 ? 0.12 : p.fall ? 0.4 : S.portrait ? 0 : 1 }), 0.04 + j.lean * 0.4);
      if (o.extra) o.extra(S, j, p);
      near(S, j, (s) => W.club(s, { len: 13 }));
      arm(S, j, true, { skin, sleeve: 'iron', cuff: 'iron', glove: 'leather' }); pauldron(S, j, true, 'iron', { r: 4.8, trim: 'brass' });
    },
  },
  // Berserker: a jaw wider than the shoulders with a small troll behind it. Lost the way once and brought the signpost.
  ragemaw: {
    style: 'two', reach: 31, arcW: 8, build: { chest: 7.6, hip: 4, torso: 9.5, headX: 5.4, headY: -3.4, armR: 2.9, hand: 3.4, stance: 5.4, head: 1.06 }, wick: [-3, -7],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, cuff: 'leather', r: 0.3 });
      legs(S, j, { skin, cloth: 'wool', wide: 0.3 });
      torso(S, j, skin, { w: 0.6 });
      seams(S, [[c[0] + 3, c[1] + 2, c[0] + 6, c[1] + 4], [c[0] + 2, c[1] + 3.5, c[0] + 5, c[1] + 5.5]], 'russet', 3);
      S.part('wool', (s) => { for (let i = -3; i < 4; i++) s.poly([[h[0] + i * 1.9 - 1.8, h[1] - 2], [h[0] + i * 1.9 + 1.8, h[1] - 2], [h[0] + i * 2.2, h[1] + 5 + (i & 1) * 1.5]], { bevel: 1.4 }); });
      belt(S, j, 'leather', { buckle: 'bone' });
      const m = j.p.mouth ? 3 : 0;
      head(S, j, { skin, nose: [2.4, -0.6, 1.7], ear: [4, 1.5], jaw: 4.2, tusk: 0, mouth: false, eye: 'red', over: (s) => {
        tufts(s, 'mushroom', [[-5, -3, -1.7, 6, 2.2], [-4, -5, -1, 7, 2.4], [-1.5, -6, -0.4, 6, 2.4]]);
        s.part('blood', (q) => q.poly([[-2, 2], [10, 1.6], [12, 5 + m], [-3, 6 + m]], { bevel: 1 }), { flat: 1 });
        // The jaw is a drawer pulled all the way out.
        s.part(skin, (q) => q.poly([[-6.4, 1.6], [-3, 4 + m], [11, 3.4 + m], [14, 2 + m], [14.6, 6 + m], [10.6, 11.4 + m], [0, 12 + m], [-6, 8.6]], { bevel: 3 }));
        s.line(-2, 7 + m, 11, 6.6 + m, skin, 2, { over: true }).line(0, 9.4 + m, 9, 9.2 + m, skin, 2, { over: true });
        s.part('bone', (q) => { q.poly([[0, 5 + m], [0.6, -3.4 + m], [3.4, 5 + m]], { bevel: 1 }); q.poly([[10, 4.6 + m], [13.4, -5 + m], [13.8, 4 + m]], { bevel: 1 }); for (const x of [4.6, 7.4]) q.poly([[x - 1, 4.8 + m], [x, 2 + m], [x + 1.2, 4.8 + m]], { bevel: 0.6 }); }, { shade: false });
        s.line(0, 1.6, 0, 3, 'russet', 4).line(-2, 1, -2, 3, 'russet', 4);
      } });
      near(S, j, W.signpost);
      arm(S, j, true, { skin, cuff: 'leather', r: 0.4 });
    },
  },
  // Brawler: tiny legs, topknot, boulder fists in wraps.
  stonefist: {
    style: 'fist', build: { chest: 7.4, hip: 3.8, leg: 9, armR: 2.6, hand: 5, headX: 3.4, headY: -4.4, head: 0.92, upper: 7, fore: 7, stance: 5 }, wick: [-2, -13],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'bark', c = j.chest, h = j.hip;
      const wrap = (q) => { S.line(q[0] - 4, q[1] - 1, q[0] + 1, q[1] - 4, 'linen', 5, { over: true }).line(q[0] - 4, q[1], q[0] + 2, q[1] - 3.4, 'linen', 3, { over: true }).line(q[0] - 3, q[1] + 2, q[0] + 3.4, q[1] - 1.4, 'linen', 4, { over: true }); };
      arm(S, j, false, { skin, glove: o.bare ? 'linen' : 'stone' }); wrap(j.farH);
      legs(S, j, { skin, cloth: 'forest' });
      torso(S, j, skin, { w: 0.4 });
      seams(S, [[c[0] + 1, c[1] + 6, c[0] + 6, c[1] + 5.6], [c[0] + 3, c[1] + 1, c[0] + 3, c[1] + 5], [h[0] + 2, h[1] - 4, h[0] + 2, h[1] - 2]], skin, 1);
      belt(S, j, 'russet', { buckle: null });
      S.part('russet', (s) => s.chain([[h[0] + 3, h[1] - 1, 1.3], [h[0] + 4.5, h[1] + 3, 1.2], [h[0] + 3.5, h[1] + 6, 0.8]]));
      head(S, j, { skin, nose: [2.4, 3.4, 3], ear: [3.4, -2], jaw: 5.4, ...o.head, over: o.hat || ((s) => {
        s.part('russet', (q) => q.limb(-6, -3.6, 1.3, 6, -4.6, 1.2), { shade: false });
        s.part('russet', (q) => q.chain([[-6, -3.4, 1.1], [-10, -2 + j.p.sway, 1.1], [-13, -3.4 - j.p.sway, 0.7]]));
        hair(s, 'hair', [[-1.5, -8, 2, 1.8], [-2, -11, 2.8, 2.6]]); s.line(-3, -8.8, 0.4, -8.8, 'mustard', 4);
      }) });
      if (o.extra) o.extra(S, j, p);
      arm(S, j, true, { skin, glove: o.bare ? 'linen' : 'stone', r: 0.3 });
      if (o.bare) return wrap(j.nearH);
      S.at(j.nearH[0] - 1, j.nearH[1] + 1, 0, (s) => { // the good hand, which stopped growing last year
        s.part('stone', (q) => q.poly([[-8, -3], [-4.6, -8], [3, -8.4], [8, -4], [8.4, 3], [4, 7.6], [-4, 7.4], [-8.4, 3]], { bevel: 4.4 })); s.line(-3, -5, 0, -1, 'stone', 1).line(0, -1, -1, 3, 'stone', 1).dots([[-5, -5], [-3, -6]], 'mosstuft', 4);
        s.line(3, -7, 4.6, 5, 'linen', 4, { over: true }).line(5, -6, 6.4, 4, 'linen', 5, { over: true });
      }, 0.86);
    },
  },
  // Night knife: low, hooded, a scarf that streams behind and a hooked blade in each hand.
  duskblade: {
    style: 'swing', arc: 'shadow', magic: 'shadow', build: { leg: 8, chest: 5, hip: 3.6, torso: 9.5, headX: 4.6, headY: -3.4, stance: 6, legR: 2.3, armR: 1.9, hand: 2.6, head: 0.95 }, wick: [-5, -9],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'plum', c = j.chest;
      const knife = (s) => { s.part('steel', (q) => q.poly([[-0.8, -1], [1.2, -1], [3, -6], [2.4, -11], [0.4, -7]], { bevel: 1 }), { shade: false }); s.dots([[0, 0], [0, 1], [-1, -0.4], [2, -0.4]], 'brass', 3); };
      far(S, j, knife, 1.1 + j.lean); arm(S, j, false, { skin, sleeve: 'indigo', long: true }); if (o.back) o.back(S, j, p);
      legs(S, j, { skin, cloth: 'indigo', boot: 'dark' });
      robe(S, j, 'indigo', { flare: 1, lift: 5.5, folds: 2, ragged: 2 });
      S.line(c[0] - 5, c[1] + 2, c[0] + 5, c[1] + 8, 'leather', 4, { over: true }).dots([[c[0] - 2, c[1] + 3], [c[0], c[1] + 4.6], [c[0] + 2, c[1] + 6]], 'steel', 5);
      belt(S, j, 'dark', { buckle: null });
      head(S, j, { skin, nose: [4.4, 2.6, 2.1], ear: null, tusk: 0, ...o.head, over: o.hat || ((s) => {
        s.part('turnip', (q) => q.poly([[-3, 2.4], [5, 2], [7, 4], [4.6, 8], [-2, 8]], { bevel: 2 }), { shade: false });
        hood(s, 'indigo', { peak: 1 });
        // A scout's ears, bandaged down so that they make no noise.
        const w = p.sway * 1.4; for (const [a, b, r] of [[-9, 5, 'indigo'], [0, 0, 'indigo']]) s.part(r, (q) => q.poly([[-4, -5 + b * 0.4], [-13, -8 + a * 0.5 + w], [-24, -5 + a * 0.4 - w], [-14, -1 + a * 0.4 + w], [-4, 1 + b * 0.4]], { bevel: 1.8 }), { bias: a ? -0.18 : 0.04 });
        for (const x of [-8, -13, -18]) s.line(x, -8 + w, x - 1.4, 1 + w, 'linen', 5, { over: true }).line(x - 1, -8 + w, x - 2.4, 1 + w, 'linen', 4, { over: true });
      }) });
      scarf(S, j, 'turnip', { tail: 6, up: -2 });
      near(S, j, knife); arm(S, j, true, { skin, sleeve: 'indigo', long: true, cuff: 'dark' });
    },
  },
  // Sexton turned swordsman: stovepipe hat, long black coat, spade ground to an edge.
  gravedancer: {
    style: 'swing', arc: 'shadow', arcW: 8, reach: 29, magic: 'shadow', tall: 1.1, pale: { dark: 'shroud' }, wick: [-1, -16],
    build: { leg: 13, torso: 11, chest: 5.2, hip: 3.2, legR: 2, armR: 1.9, upper: 7.4, fore: 7.4, headX: 2.4, headY: -5.4, head: 0.88, stance: 3.6 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'ash', c = j.chest, h = j.hip;
      if (!o.hat) S.at(c[0] - 8, c[1] + 8, -0.14 + j.lean, (s) => { // their own headstone, with the date left off
        s.part('stone', (q) => q.poly([[-7.4, 13], [-7.4, -11], [-4, -15.4], [3, -15.4], [6.6, -11], [6.6, 13]], { bevel: 2.4 })); s.line(-5, -9, 1, -9, 'stone', 1).line(-5, -6, 0, -6, 'stone', 1).part('mosstuft', (q) => { q.ball(-5, 11, 3.4, 2); q.ball(-6, -11.6, 2, 1.4); }, { shade: false });
      });
      cloak(S, j, 'dark', { w: 1, len: 4, sweep: o.hat ? 9 : 3, ragged: 4 });
      arm(S, j, false, { skin, sleeve: 'dark', long: true, cuff: 'linen' });
      legs(S, j, { skin, cloth: 'ash', boot: 'dark' });
      robe(S, j, 'dark', { flare: 0.6, lift: 7, folds: 1, w: -0.2 });
      S.part('linen', (s) => s.poly([[c[0] + 0.6, c[1] + 0.6], [c[0] + 4.6, c[1] + 0.8], [c[0] + 3, c[1] + 6]], { bevel: 1 }), { shade: false });
      S.dots([[c[0] + 3, c[1] + 7.4], [h[0] + 3, h[1] - 1]], 'brass', 5).line(c[0] + 2.4, c[1] + 6, h[0] + 1.6, h[1] + 5, 'dark', 5, { over: true });
      head(S, j, { skin, nose: [4.6, 4, 2.1], ear: [7, -0.6], jaw: 4, ...o.head, over: o.hat || ((s) => {
        hair(s, 'shroud', [[-5, 1, 1.8, 3.4], [-4.4, 4.4, 1.4, 2]]);
        s.part('dark', (q) => q.poly([[-5.6, -4.6], [-4.8, -16], [4.4, -16.6], [4.2, -5]], { bevel: 2.4 }));
        s.part('dark', (q) => q.limb(-9, -4, 1.1, 8.4, -5, 1.1));
        s.line(-5, -8, 4, -8.4, 'linen', 5, { over: true }).line(-5, -7, 4, -7.4, 'linen', 4, { over: true }).line(-5, -6.2, 4, -6.6, 'linen', 3, { over: true }).line(-3, -15, -3.4, -8.6, 'dark', 5, { over: true });
      }) });
      near(S, j, (s) => {
        s.part('wood', (q) => { q.limb(0, 6, 0.8, 0, -6, 0.8); q.limb(-2.4, 6, 0.9, 2.4, 6, 0.9); }, { shade: false });
        s.part('steel', (q) => q.poly([[-2.6, -5], [2.6, -5], [3, -17], [0, -23], [-3, -17]], { bevel: 1.8 }), { shade: false });
        s.line(0, -6, 0, -13, 'iron', 2);
      });
      arm(S, j, true, { skin, sleeve: 'dark', long: true, cuff: 'linen' });
    },
  },
  // A slinger who got tired of wet ears, and now measures the river by standing in it. A heron took the hat for a post.
  stiltwader: {
    style: 'pole', tall: 1.4, token: 0.52, wick: [6, -6], build: { leg: 31, torso: 8, chest: 4.6, hip: 3.2, legR: 1.7, armR: 1.7, hand: 2.6, headX: 2.4, headY: -4.6, head: 0.9, stance: 7, upper: 6, fore: 6 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', c = j.chest, h = j.hip, held = p.charge > 0;
      const stilt = (near) => {
        const a = near ? j.nHip : j.fHip, f = near ? j.nf : j.ff, bias = near ? 0 : -0.18, m = [a[0] + (f[0] - a[0]) * 0.27, a[1] + (f[1] - a[1]) * 0.27], at = (t) => [m[0] + (f[0] - m[0]) * t, m[1] + (f[1] - m[1]) * t];
        S.part('linen', (s) => s.limb(m[0] - 1.6, m[1] - 3, 0.8, ...f, 0.8), { bias }); for (const t of [0.3, 0.7]) S.part('russet', (s) => s.limb(...at(t), 0.85, ...at(t + 0.16), 0.85), { bias, shade: false });
        S.part('indigo', (s) => s.limb(...a, 2.2, ...m, 2.5), { bias }); S.part(skin, (s) => s.limb(m[0] - 0.6, m[1] + 2.4, 1.5, m[0] + 3.4, m[1] + 2.6, 1.4), { bias });
        S.part('wood', (s) => s.limb(f[0] - 0.6, f[1] - 0.8, 1, f[0] + 0.8, f[1] - 0.8, 1), { bias });
      };
      arm(S, j, false, { skin, sleeve: 'mustard', long: true }); stilt(false); stilt(true);
      torso(S, j, 'mustard', { hem: 2 }); S.part('linen', (s) => s.limb(c[0] - 4, c[1] + 0.6, 1.4, c[0] + 4, c[1] + 1, 1.4), { shade: false }); belt(S, j, 'leather');
      S.line(h[0] - 3, h[1], h[0] - 5 - p.sway * 1.5, h[1] + 13, 'linen', 4); S.part('iron', (s) => s.ball(h[0] - 5 - p.sway * 1.5, h[1] + 14, 1.8, 2.4), { shade: false });
      head(S, j, { skin, nose: [4.8, 1, 1.9], ear: null, jaw: 3.6, ...o.head, under: (s) => longEar(s, skin, p.sway, true), over: o.hat || ((s) => {
        longEar(s, skin, p.sway);
        s.part('leather', (q) => q.limb(-7, -5, 1.1, 7, -5.6, 1.1)); s.part('wood', (q) => q.poly([[-6.6, -6], [-7.6, -9.4], [7, -10], [6, -6.2]], { bevel: 2 })); for (const [a, b, d, e] of [[-9, -8, -3, -7], [-4, -9, 4, -7.4], [3, -8.4, 9, -9.6]]) s.line(a, b, d, e, 'wood', 2, { over: true });
        // The heron: neck folded, unless something happens.
        const up = p.eyes ? 0 : 3; s.at(0, s.portrait ? -0.4 : 0, 0, () => { s.part('slate', (q) => { q.ball(-2, -11, 4.6, 2.8); q.poly([[-5, -12.6], [-11, -9.6], [-5, -9.4]], { bevel: 1 }); }); s.part('shroud', (q) => q.chain([[1.4, -12, 1.3], [3, -14 - up * 0.5, 1.1], [1.4, -16 - up, 1.5]]), { shade: false }); s.part('mustard', (q) => q.poly([[2.4, -17 - up], [7.6, -15.6 - up], [2.4, -15 - up]], { bevel: 0.6 }), { shade: false }); s.dot(1.6, -16.4 - up, 'dark', 0).line(-1, -17 - up, 1, -17 - up, 'dark', 1); }, s.portrait ? 0.6 : 1);
      }) });
      if (held) { // a tarpaulin for everybody underneath
        const w = [0, 12, 21, 27][p.charge], y = c[1] - 21; S.part('mustard', (s) => s.poly([[c[0] - w, y + 5 + p.sway], [c[0] - w * 0.5, y - 1], [c[0], y - 3], [c[0] + w * 0.5, y - 1], [c[0] + w, y + 5 - p.sway], [c[0] + w * 0.5, y + 3], [c[0], y + 1.6], [c[0] - w * 0.5, y + 3]], { bevel: 1.8 }));
        for (const k of [-0.5, 0, 0.5]) S.line(c[0] + w * k, y - 2, c[0] + w * k, y + 2, 'mustard', 1, { over: true });
      } else if (!S.portrait) near(S, j, (s) => { s.part('linen', (q) => q.limb(0, 14, 1.1, 0, -18, 1.1), { shade: false }); for (const y of [-14, -7, 7]) s.part('russet', (q) => q.limb(0, y, 1, 0, y + 3, 1), { shade: false }); s.part('wood', (q) => q.limb(-2, -18.6, 1.1, 2.4, -18.6, 1.1), { shade: false }); });
      arm(S, j, true, { skin, sleeve: 'mustard', long: true });
    },
  },
  // Scout: ears as long as an arm, for hearing who is on the other bank, and a net of river stones that outweighs the scout.
  slinger: {
    style: 'sling', build: { leg: 9.5, torso: 9, chest: 4.8, hip: 3.4, legR: 2.1, armR: 1.8, hand: 2.7, headX: 2.6, headY: -5.2, head: 0.95 }, wick: [0, -7],
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, cuff: 'linen' });
      S.at(c[0] - 6, c[1] + 11 + (p.sway || 0) * 0.3, 0.2, (s) => { // the stones
        s.part('stone', (q) => { q.ball(-3, -1, 3.6, 3.2); q.ball(1.6, -3.4, 3, 2.8); q.ball(0, 2.8, 4, 3.2); q.ball(-5, 3, 3, 2.6); });
        for (const [a, b, d, e] of [[-7, -2, -1, 6], [-5, -4, 3, 4], [-1, -6, 4, 0], [3, -5, -3, 5], [0, -6, -7, 2]]) s.line(a, b, d, e, 'linen', 4, { over: true });
        s.line(-1, -5, 6, -12, 'linen', 3);
      });
      legs(S, j, { skin, cloth: 'forest' });
      torso(S, j, 'mustard', { hem: 2 }); belt(S, j);
      S.line(c[0] - 5, c[1] + 1, h[0] + 5, h[1] - 3, 'leather', 4, { over: true }).line(c[0] - 5, c[1] + 2, h[0] + 5, h[1] - 2, 'leather', 1, { over: true });
      S.part('leather', (s) => s.poly([[h[0] + 1.5, h[1] - 3], [h[0] + 6.5, h[1] - 3], [h[0] + 6.8, h[1] + 2], [h[0] + 1.8, h[1] + 2]], { bevel: 1.6 })); S.dot(h[0] + 4, h[1] - 1, 'brass', 5);
      head(S, j, { skin, nose: [4.8, 1, 1.7], jaw: 3.6, ...o.head, ear: null, under: (s) => longEar(s, skin, p.sway, true), over: (s) => {
        if (!o.hat) tufts(s, 'hair', [[-3, -5, -0.9, 5], [-1, -6.4, -0.3, 6], [2, -6, 0.3, 5], [4, -5, 0.8, 3]]);
        s.part(o.band || 'russet', (q) => q.limb(-6, -3.4, 1.1, 6, -4.4, 1.1), { shade: false }); if (o.hat) o.hat(s, p);
        longEar(s, skin, p.sway, false, o.torn);
      } });
      near(S, j, (s) => W.sling(s, { stone: !p.loose && !p.spent }));
      if (p.loose) S.at(j.nearH[0] + 14, j.nearH[1] - 3, 0, (s) => { s.part('stone', (q) => q.ball(0, 0, 2.2), { shade: false }); s.line(-9, 0, -4, 0, 'steel', 4, { soft: 1 }).line(-7, 2, -4, 1, 'steel', 3, { soft: 1 }); });
      arm(S, j, true, { skin, cuff: 'linen' });
    },
  },
  // Hedge archer: leaf cloak, twig antlers, a bow of living thorn taller than they are.
  thornbow: {
    lower: true, style: 'bow', wick: [4.6, -10], pale: { mosstuft: 'bone', forest: 'shroud' },
    build: { reach: 1.3, leg: 11.5, torso: 10.5, chest: 5, hip: 3.4, legR: 2.1, armR: 1.9, headX: 2.4, head: 0.92 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'moss', c = j.chest;
      cloak(S, j, 'forest', { w: 2, len: 4, sweep: 5, ragged: 4 });
      S.at(c[0] - 4, c[1] + 2, -0.45, (s) => { s.part('leather', (q) => q.limb(0, 8, 2, 0, -3, 2.4)); s.dots([[-2, -6], [0, -7], [2, -6], [-1, -8], [1, -8]], 'mushroom', 4).dots([[-2, -5], [0, -6], [2, -5]], 'wood', 4); });
      legs(S, j, { skin, cloth: 'leather', boot: 'leather' });
      torso(S, j, 'forest', { hem: 3 }); belt(S, j);
      S.line(c[0] - 4, c[1] + 1, c[0] + 5, c[1] + 8, 'leather', 4, { over: true });
      arm(S, j, false, { skin, cuff: 'leather' });
      head(S, j, { skin, nose: [5, 1.4, 1.8], ear: null, jaw: 3.7, under: (s) => longEar(s, skin, p.sway * 0.5, true), over: (s) => {
        hood(s, 'forest', { peak: 1 });
        s.dots([[-6, -3], [-3, -7], [0, -7], [-5, 2], [-7, 0]], 'mosstuft', 4).dots([[-4, -4], [-1, -8], [-6, 4]], 'mosstuft', 5);
        longEar(s, skin, p.sway * 0.5); s.dots([[-12, -10], [-16, -12], [-9, -7]], 'mosstuft', 4);
        // Stands so still that somebody has moved in.
        s.part('leather', (q) => { q.ball(-0.6, -9, 6.6, 3); for (const [x, y] of [[-7, -11], [6, -11], [-6, -8]]) q.limb(x * 0.6, -9, 0.7, x, y, 0.4); }); s.line(-6, -9, 5, -10, 'wood', 4, { over: true }).line(-5, -8, 4, -7.4, 'wood', 1, { over: true });
        s.part('turnip', (q) => { q.ball(-1, -13, 3.4, 2.7); q.ball(2, -15.4, 2.1); q.poly([[-3.6, -13], [-8, -16], [-6.6, -12.4]], { bevel: 0.8 }); }); s.part('mustard', (q) => q.poly([[3.6, -16], [6.6, -15], [3.6, -14.4]], { bevel: 0.6 }), { shade: false }); s.dot(2.4, -16, 'dark', 0);
      } });
      far(S, j, (s) => W.bow(s, { size: 15, draw: p.draw || 0, fancy: true, nock: p.draw > 0 }));
      if (p.loose) S.at(j.farH[0] + 6, j.farH[1], 0, (s) => { s.line(0, 0, 13, 0, 'wood', 4).dots([[13, 0], [14, 0], [13, -1], [13, 1]], 'steel', 5).line(-4, 0, -1, 0, 'steel', 4, { soft: 1 }); });
      arm(S, j, true, { skin, sleeve: 'forest' });
    },
  },
  // Wears a hedge, clipped every Sunday into a hen, with the shears that do it. Whatever is in there has been in there for years.
  hedgewitch: {
    style: 'staff', magic: 'shadow', focus: 'near', top: 24, wick: [-2, -17], build: { reach: 1.7, leg: 9, torso: 10, chest: 4.8, hip: 3.4, armR: 1.8, hand: 2.6, headX: 3.6, headY: -4, head: 0.95 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', h = j.hip, c = j.chest, coat = o.coat || 'turnip';
      arm(S, j, false, { skin, sleeve: coat, long: 'bell' });
      legs(S, j, { skin, cloth: 'wool', boot: 'leather' });
      robe(S, j, coat, { flare: 3, lift: 3, folds: 3, ragged: 2 });
      S.part('mustard', (s) => s.poly([[h[0] - 5, h[1]], [h[0] - 1, h[1] - 0.6], [h[0] - 1, h[1] + 4], [h[0] - 5, h[1] + 4]], { bevel: 1 }), { shade: false }); S.dots([[h[0] - 5, h[1] + 1], [h[0] - 1, h[1] + 3]], 'linen', 5);
      belt(S, j, 'leather', { buckle: null }); S.dots([[h[0] + 1, h[1]], [h[0] + 1, h[1] + 1], [h[0] + 4, h[1]], [h[0] + 4, h[1] + 1], [h[0] + 4, h[1] + 2]], 'brass', 5).dots([[h[0] - 2, h[1]], [h[0] - 2, h[1] + 1]], 'steel', 5);
      if (!o.hat) S.part('forest', (s) => { for (const [x, y, r] of [[-6, 2, 5], [-1, 4, 5], [4, 3.4, 4.4], [-7, 7, 4]]) s.ball(c[0] + x, c[1] + y, r, r * 0.9); });
      head(S, j, { skin, nose: [5.4, 5, 2.3], ear: [7, -1], jaw: 3.8, wart: 1, ...o.head, over: o.hat ? (s) => o.hat(s, p) : (s) => {
        const w = p.sway * 0.5;
        s.part('forest', (q) => { for (const [x, y, r] of [[-7, 2, 3.8], [-7.4, -3, 4.2], [-3.6, -6.6, 5], [2, -7, 4.6], [5.4, -5, 2.6], [-5.6, 6, 3]]) q.ball(x, y, r); });
        s.part('forest', (q) => { q.ball(-2 + w, -14, 6.4, 4.8, -0.2); q.poly([[-6 + w, -13], [-13 + w, -22], [-7 + w, -21], [-3 + w, -16]], { bevel: 2.4 }); q.limb(2 + w, -15, 3, 4.6 + w, -20, 2.6); q.poly([[6 + w, -21.4], [10 + w, -19.6], [6 + w, -18.4]], { bevel: 1 }); });
        s.dots([[-9, -4], [-5, -8], [0, -9], [-3 + w, -17], [-10 + w, -20], [4 + w, -21], [-6, 0], [2, -7]], 'mosstuft', 5).dots([[-7, -1], [-3, -5], [1, -5], [0, -12], [-4, -12], [-8, 4], [-9, -17]], 'forest', 1);
        s.part('mushroom', (q) => q.ball(4.6 + w, -22.8, 1.6, 1.2), { shade: false }); s.dot(5 + w, -20.4, 'dark', 0).dots([[-6, -5], [-4, 1], [3, -8]], 'mushroom', 4);
      } });
      near(S, j, (s) => (o.staff ? o.staff(s) : W.shears(s, p.anim === 'cast' || p.anim === 'attack' ? [0.5, 0.9, 1, 0.1, 0.1, 0.3, 0.5, 0.5][p.key] : 0.5)));
      arm(S, j, true, { skin, sleeve: coat, long: 'bell' });
    },
  },
  // Bog mage: a walking mudbank, dripping, with reeds growing out of the top.
  mudcaller: {
    style: 'staff', magic: 'earth', wick: [1, -8], build: { reach: 1.7, leg: 7, torso: 10, chest: 7, hip: 6, headX: 2.6, headY: -3.4, armR: 2.6, hand: 3.6, stance: 5 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'slate', c = j.chest, h = j.hip;
      arm(S, j, false, { skin: 'earth', r: 0.6 });
      legs(S, j, { skin: 'earth', cloth: 'earth', wide: 0.6 });
      S.part('earth', (s) => { s.ball(c[0], c[1] + 4, 9, 6.4); s.ball(h[0], h[1] - 2, 9.6, 7.4); s.ball(h[0] - 5, h[1] + 3, 3.4, 4); s.ball(h[0] + 4, h[1] + 3.6, 3.4, 4); s.ball(h[0], h[1] + 4, 3, 5); });
      S.dots([[c[0] - 4, c[1] + 6], [c[0] + 2, c[1] + 9], [h[0] - 6, h[1] - 1], [h[0] + 5, h[1] - 3]], 'earth', 5).dots([[c[0] - 3, c[1] + 7], [c[0] + 3, c[1] + 10], [h[0] - 5, h[1]], [h[0] + 6, h[1] - 2]], 'earth', 1);
      S.part('mosstuft', (s) => { s.ball(c[0] - 5, c[1] + 1, 3.4, 1.8); s.ball(h[0] + 5, h[1] - 5, 2.4, 1.6); }, { shade: false });
      head(S, j, { skin, nose: [4.4, 3.4, 2.9], ear: [6, -2], jaw: 4.6, over: (s) => {
        s.part('earth', (q) => { q.ball(-1, -5, 7.4, 4.2); q.ball(-5.4, -1, 2.6, 4.6); q.limb(2.4, -5, 2, 2.6, -2.8, 1); });
        s.dots([[-3, -7], [1, -7]], 'earth', 5);
        s.part('sap', (q) => { q.ball(4.4, -9.6, 3.2, 2.2); q.ball(3.4, -11.6, 1.2); q.ball(6, -11.4, 1.2); }, { shade: false }); s.dots([[4, -12], [6.4, -12]], 'dark', 0).line(4, -9, 7, -9.4, 'sap', 1); // a frog, who was here first
        for (const [x, l, a] of [[-5, 9, -0.5], [-2.6, 13, -0.14], [0, 11, 0.12], [2.6, 8, 0.5]]) {
          const ex = x + Math.sin(a + p.sway * 0.03) * l, ey = -7 - Math.cos(a) * l;
          s.line(x, -7, ex, ey, 'mosstuft', 3).line(x + 1, -7, ex + 1, ey + 2, 'mosstuft', 2);
          if (l > 10) s.part('leather', (q) => q.limb(ex, ey, 1.3, x + (ex - x) * 0.7, -7 + (ey + 7) * 0.7, 1.3), { shade: false });
        }
      } });
      near(S, j, (s) => W.staff(s, { up: 13, down: 13, top: (q, y) => { q.part('mustard', (r) => { r.ball(0, y - 3, 4, 4.2); r.ball(0, y - 8, 2.4, 2.4); r.limb(0, y - 10, 0.8, 1.6, y - 12, 0.7); }, { shade: false }); q.line(-3, y - 2, 3, y - 2, 'russet', 3, { over: true }); q.dots([[-1, y - 4], [1, y - 4]], 'dark', 0); } }));
      arm(S, j, true, { skin: 'earth', r: 0.7 });
    },
  },
  // Weather mage: an umbrella blown inside out, held up to catch it, and hair and beard streaming in a wind of their own.
  stormcaller: {
    style: 'staff', magic: 'storm', focus: 'near', top: 27, wick: [0, -7], pale: { indigo: 'shroud', shroud: 'ash', mustard: 'gold' },
    build: { reach: 1.7, leg: 12, torso: 11, chest: 5, hip: 3.4, armR: 1.8, hand: 2.8, headX: 2.4, headY: -5.6, head: 0.9, upper: 7, fore: 7 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'slate', c = j.chest;
      cloak(S, j, 'teal', { w: 3, len: 5, sweep: 8, ragged: 3 });
      arm(S, j, false, { skin, sleeve: 'indigo', long: 'bell' });
      robe(S, j, 'indigo', { flare: 3.4, lift: 0.4, folds: 3, trim: 'mustard' });
      S.part('mustard', (s) => s.poly([[c[0] + 1, c[1] + 1], [c[0] + 4.4, c[1] + 1], [j.hip[0] + 5, -4], [j.hip[0] + 1.4, -3]], { bevel: 1.2 }), { shade: false });
      for (let i = 0; i < 4; i++) S.dots([[c[0] + 2.4 + (i & 1), c[1] + 4 + i * 4], [c[0] + 3 - (i & 1) * 0.4, c[1] + 6 + i * 4]], 'indigo', 2);
      head(S, j, { skin, nose: [4.8, 2.4, 2], ear: [6, 2], jaw: 3.8, over: (s) => {
        const w = p.charge ? 2 : 0;
        // Always walking into a wind nobody else can feel.
        tufts(s, 'shroud', [[-4, 2, -1.8, 9 + w, 2], [-5, -1, -1.6, 13 + w, 2.4], [-4, -4, -1.4, 15 + w, 2.6], [-1.4, -5.6, -1.25, 15 + w, 2.4], [2, -6, -1.15, 13 + w, 2]]);
        s.part('shroud', (q) => q.poly([[5.6, 5], [5, 8], [-2, 10], [-13 - w, 9 + p.sway], [-8, 6.6], [-2, 6], [0.6, 5.6]], { bevel: 2.2 })); s.dots([[1, -2], [2, -2], [3, -2]], 'shroud', 5);
      } });
      near(S, j, (s) => W.brolly(s, p.charge || 0), j.ang * 0.8);
      arm(S, j, true, { skin, sleeve: 'indigo', long: 'bell' });
    },
  },
  // Camp cook: soup on the back for forty, and a ladle as tall as the cook to get it out again.
  souptender: {
    style: 'swing', arc: 'light', reach: 33, magic: 'light', wick: [-1, -10], build: { leg: 7.6, torso: 9.4, chest: 5.8, hip: 5.2, headX: 4.4, headY: -4, stance: 4.6 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'moss', c = j.chest, h = j.hip;
      S.at(c[0] - 10, c[1] + 4, -0.18 + j.lean, (s) => {
        s.part('iron', (q) => q.ball(0, 1.4, 9.4, 8.6)); s.part('iron', (q) => q.limb(-8, -5.4, 1.5, 8, -5.4, 1.5));
        s.part('mustard', (q) => q.ball(0, -6.6, 6.6, 1.7), { line: false, shade: false }); s.dots([[-2, -7], [2, -7]], 'mushroom', 4).dot(0, -7.2, 'mosstuft', 4); s.part('iron', (q) => q.chain([[-8.6, -4, 0.8], [-12, -1, 0.8], [-9.4, 2, 0.8]]), { shade: false });
        if (!p.fall) for (const [x, y] of [[-2, -10], [-3, -11], [-2, -13], [1, -11], [2, -13], [1, -15], [-3, -16], [-2, -18]]) s.raw(...s.pt(x + (p.sway > 0 ? 1 : 0), y), s.id('shroud'), 4, 1);
      });
      arm(S, j, false, { skin, sleeve: 'russet' });
      legs(S, j, { skin, cloth: 'wool' });
      torso(S, j, 'russet', { belly: 2, hem: 4 });
      S.part('linen', (s) => s.poly([[c[0] - 0.4, c[1] + 2], [c[0] + 5.6, c[1] + 2], [h[0] + 7.4, h[1] - 1], [h[0] + 7.6, h[1] + 4.6], [h[0] - 1.6, h[1] + 4.8], [h[0] - 0.6, h[1] - 1]], { bevel: 2, tilt: [0.05, 0] }), { shade: false });
      S.dots([[h[0] + 2, h[1] + 1], [h[0] + 3, h[1] + 1], [h[0] + 5, h[1] - 3], [h[0] + 1, h[1] - 2]], 'leather', 3).line(h[0] - 5, h[1] - 2, h[0] + 7, h[1] - 2, 'linen', 2, { over: true });
      head(S, j, { skin, nose: [4, 3.8, 3.3], ear: [6, -1], cheek: 1, ...o.head, over: o.hat || ((s) => {
        s.part('mustard', (q) => q.ball(-1, -4.6, 7, 3.6, -0.08)); s.line(-7, -2.8, 5.6, -3.6, 'mustard', 1, { over: true }); s.dots([[-4, -6], [0, -7], [3, -5], [-2, -4.6]], 'russet', 4);
        s.part('mustard', (q) => { q.poly([[-6, -4], [-12, -7], [-9.6, -2]], { bevel: 1 }); q.poly([[-6, -3], [-12, 0], [-7, 0]], { bevel: 1 }); });
      }) });
      const slide = p.anim === 'attack' ? [4, 11, 13, 6, 5, 7, 5, 2][p.key] : p.anim === 'hurt' ? 8 : p.fall ? 10 : 0; // the grip slides up the handle for the swing
      near(S, j, (s) => W.ladle(s, { len: 30 - slide, down: 11 + slide * 0.6, size: 1.75 }));
      arm(S, j, true, { skin, sleeve: 'russet' });
    },
  },
  // Elder healer: carries the whole kitchen, stove and pipe, and serves the fire itself.
  hearthmother: {
    style: 'staff', magic: 'light', focus: 'near', top: 23, wick: 0, build: { reach: 1.9, leg: 9, torso: 11, chest: 7, hip: 7, headX: 2.4, headY: -5, stance: 5, hand: 3.2 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'plum', c = j.chest, h = j.hip;
      S.at(c[0] - 9, c[1] + 6, -0.1 + j.lean, (s) => { // the cook's pot has become a stove, with its pipe
        s.part('iron', (q) => q.poly([[-7, -7], [6, -7], [7, 12], [-8, 12]], { bevel: 2.4 })); s.part('iron', (q) => { q.limb(-3, -6, 2.5, -3, -27, 2.5); }); s.part('iron', (q) => q.poly([[-8, -27], [-3, -33], [2, -27]], { bevel: 1.6 })); s.line(-5, -14, -1, -14, 'iron', 1).line(-5, -21, -1, -21, 'iron', 1);
        if (!p.fall) for (const [x, y] of [[-6, -31], [-8, -33], [-7, -35], [-10, -36], [-9, -38]]) s.raw(...s.pt(x + (p.sway > 0 ? 1 : 0), y), s.id('shroud'), 4, 1);
      });
      arm(S, j, false, { skin, sleeve: 'russet', long: 'bell' });
      robe(S, j, 'russet', { flare: 5, lift: 0, folds: 4, trim: 'mustard', w: 1 });
      S.part('linen', (s) => s.poly([[c[0] + 0.5, c[1] + 5], [c[0] + 6, c[1] + 5], [h[0] + 9, -3.4], [h[0] - 1, -3]], { bevel: 2 }), { shade: false });
      S.dots([[h[0] + 2, -7], [h[0] + 5, -6], [h[0] + 3, -11]], 'russet', 4);
      S.part('mosstuft', (s) => s.poly([[c[0] - 9, c[1] + 1], [c[0], c[1] - 2], [c[0] + 7.6, c[1] + 1], [c[0] + 3, c[1] + 10], [c[0] - 2, c[1] + 5], [c[0] - 9.6, c[1] + 9]], { bevel: 3 }));
      for (let i = 0; i < 5; i++) S.dot(c[0] - 8 + i * 1.6, c[1] + 9 - i * 0.7, 'mosstuft', 5);
      S.dots([[c[0] + 2, c[1] + 3], [c[0] + 3, c[1] + 3], [c[0] + 2, c[1] + 4]], 'brass', 5);
      head(S, j, { skin, nose: [3.8, 4, 2.7], ear: [5, -3], jaw: 4.8, cheek: 1, over: (s) => {
        hair(s, 'wool', [[-3, -5.6, 5, 3.6], [-7, 1, 3, 4.4], [2, -5.6, 4, 2.6]]);
        s.part('linen', (q) => q.poly([[3.6, -10.6], [7, -5.5], [4, -4.6], [1, -5.4], [-2.4, -2], [-3.4, 4], [-8, 4.4], [-11, -1.6], [-9, -8], [-3, -11.6]], { bevel: 3 }));
        s.line(-4, 4, -5.4, -1, 'russet', 4, { over: true }).line(-5.4, -1, -2.4, -5.4, 'russet', 4, { over: true }).line(-2.4, -5.4, 4.4, -6.6, 'russet', 4, { over: true }).dots([[-7, -6], [-4, -8.4], [0, -8.6], [-8, 0]], 'linen', 2);
      } });
      near(S, j, (s) => { // the ladle, promoted: it carries the fire now
        W.ladle(s, { len: 21, down: 14, size: 1.7 }); s.part('fire', (r) => { r.ball(2, -24, 4, 3.4); r.poly([[-1.6, -25], [2.6, -32], [5.6, -25]], { bevel: 1.6 }); }, { flat: 3, shade: false }); s.part('fire', (r) => r.ball(2.2, -24.4, 2.6, 3), { flat: 4, shade: false, line: false }); s.dots([[2, -24], [2, -25], [3, -24]], 'fire', 5);
        const f = p.sway > 0 ? 1 : 0; for (const [a, b, l] of [[1 + f, -32, 4], [3 - f, -34, 3]]) s.raw(...s.pt(a, b), s.id('fire'), l, 1);
      });
      arm(S, j, true, { skin, sleeve: 'russet', long: 'bell' });
    },
  },
  // Drover: wide reed hat, fleece mantle, shepherd's crook and a signal horn.
  beastkeeper: {
    style: 'pole', wick: [-1, -9], build: { reach: 1.7, chest: 7, hip: 4.8, legR: 3, armR: 2.6, hand: 3.4, headX: 2.6, headY: -4.6, stance: 5 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', c = j.chest, h = j.hip;
      S.at(c[0] - 9, c[1] - 1, -0.3 + j.lean, (s) => { // this year's calf, which does not care to walk
        s.part('bark', (q) => { q.limb(-10, 4, 2, -13, 8 + p.sway, 1.4); q.limb(-5, 6, 2, -5, 11 + p.sway, 1.6); }); s.part('stone', (q) => q.ball(-3, 0, 11, 8.4)); s.line(-8, -5, -5, 1, 'stone', 1).line(0, -6, -1, 1, 'stone', 1).line(-12, 1, 6, 2, 'stone', 1);
        s.part('mosstuft', (q) => { q.ball(-5, -7, 5.4, 2.4); q.ball(1, -7, 3, 1.8); }, { shade: false }); shroom(s, -4, -11, 2);
        s.part('bark', (q) => { q.ball(-13, -1 + p.sway * 0.5, 4.4, 4); q.limb(-14, 0, 2.6, -18, 1 + p.sway * 0.5, 2); }); s.dots([[-14, -2], [-15, -2]], 'dark', 0).dots([[-17, -1], [-15, 3]], 'bone', 5);
      });
      arm(S, j, false, { skin, cuff: 'wool' });
      legs(S, j, { skin, cloth: 'forest', boot: 'leather' });
      torso(S, j, 'leather', { belly: 1, hem: 3 }); belt(S, j, 'wool', { buckle: null });
      S.line(c[0] - 5, c[1] + 3, h[0] + 5, h[1] - 3, 'linen', 4, { over: true });
      S.part('bone', (s) => s.chain([[h[0] + 2, h[1] - 4, 1.1], [h[0] + 5, h[1] - 1.4, 1.8], [h[0] + 8.4, h[1] - 3.6, 2.6]])); S.dot(h[0] + 9, h[1] - 4, 'dark', 1);
      mantle(S, j, 'wool', { r: 1.15 });
      head(S, j, { skin, nose: [4, 3, 2.8], ear: [5, -2], jaw: 5, tusk: 2, ...o.head, over: o.hat || ((s) => {
        s.part('mustard', (q) => q.poly([[-6, -5], [-3, -11], [2.6, -11.4], [5.6, -5.6]], { bevel: 2.6 }));
        s.part('mustard', (q) => q.ball(-0.4, -4.8, 12.4, 2.9, 0.04));
        for (let i = -11; i < 11; i += 3) s.line(i * 0.45, -6.4, i, -4, 'mustard', 2, { over: true });
        s.line(-5, -6.4, 4.8, -6.8, 'russet', 3, { over: true }).dots([[-13, -4], [12, -5], [-12, -3]], 'mustard', 4);
      }) });
      near(S, j, (s) => { s.part('wood', (q) => q.chain([[0, 14, 0.9], [0, -20, 1], [0.4, -25, 1.1], [3.4, -28, 1.2], [7, -26.6, 1.2], [8, -23, 1], [6, -21, 0.8]]), { shade: false }); s.dots([[0, -17], [0, -18], [1, -17]], 'russet', 4); });
      arm(S, j, true, { skin, cuff: 'wool' });
    },
  },
  // Captain: somebody's quilt for a banner, and the best saucepan for a helm.
  banneret: {
    style: 'swing', reach: 28, wick: [-1, -12], build: { leg: 11, chest: 6.4, hip: 4.4, legR: 2.8, headX: 2, headY: -5.6, head: 0.94 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'clay', c = j.chest, h = j.hip, w = p.sway;
      // The banner is strapped to the back so both hands stay free.
      if (!o.shawl) S.at(c[0] - 4, c[1] + 6, -0.16 + j.lean * 0.6, (s) => {
        s.part('wood', (q) => q.limb(0, 8, 0.9, 0, -30, 0.9));
        s.part('russet', (q) => q.poly([[-0.6, -29], [-9, -30 + w], [-19 + w, -28 - w], [-15 + w, -22], [-20 + w, -14 - w], [-10, -13 + w], [-0.6, -14]], { bevel: 2.5, tilt: [-0.1, 0] }));
        if (!o.hat) { // everybody at home gave a square of something
          s.part('mustard', (q) => q.poly([[-1.4, -28], [-7, -28.8 + w], [-7, -21.4 + w], [-1.4, -21]], { bevel: 1 }), { shade: false }).part('teal', (q) => q.poly([[-7, -21 + w], [-7, -13.8 + w], [-1.4, -14.6], [-1.4, -20.6]], { bevel: 1 }), { shade: false }).part('linen', (q) => q.poly([[-7.6, -21 + w], [-7.6, -13.8 + w], [-13, -14 + w * 0.5], [-13, -20 + w * 0.5]], { bevel: 1 }), { shade: false }).part('turnip', (q) => q.poly([[-13.4, -28 + w * 0.5], [-18 + w, -27.4 - w], [-15.4 + w, -22], [-13.4, -21.4]], { bevel: 1 }), { shade: false });
        }
        // Device: a bridge arch over water.
        s.grid(['.aaa.', 'a...a', 'a...a'], o.hat ? -12 : -12.6, -26, { a: ['mustard', 5] });
        s.part('brass', (q) => q.ball(0, -31.4, 1.7), { shade: false });
      });
      if (!o.onearm) arm(S, j, false, { skin, sleeve: 'steel', glove: 'leather' });
      legs(S, j, { skin, cloth: 'steel', boot: 'iron' });
      plate(S, j, 'steel'); S.part('russet', (s) => s.poly([[c[0] - 1, c[1] + 4], [c[0] + 4, c[1] + 4], [h[0] + 5, h[1] + 6], [h[0] - 1, h[1] + 6]], { bevel: 1.4 }), { shade: false });
      belt(S, j); pauldron(S, j, false, 'steel', { r: 3.6 });
      head(S, j, { skin, nose: [4, 2.8, 2.6], ear: null, jaw: 4.4, ...o.head, over: o.hat || ((s) => {
        // The best saucepan, worn with the handle behind.
        s.part('steel', (q) => q.poly([[-7.6, -12], [5.4, -12.6], [6.4, -3.6], [-7.4, -2.6]], { bevel: 2.2 })); s.part('steel', (q) => q.limb(-8, -2.6, 1.1, 7, -3.8, 1.1), { shade: false }); s.line(-5, -11, -5, -4, 'steel', 5, { over: true });
        s.part('wood', (q) => q.limb(-8, -9, 1.2, -17, -11 + w * 0.6, 1.5)); s.part('mushroom', (q) => q.chain([[-16, -10 + w * 0.6, 1.3], [-18, -6 + w, 1.6], [-17 - w * 0.5, -1 + w, 0.8]])); s.part('leather', (q) => q.limb(-4.6, -2.4, 0.8, -1, 6, 0.8), { shade: false });
      }) });
      if (o.extra) o.extra(S, j, p);
      near(S, j, (s) => W.sword(s, { len: 17, w: 1.9 }));
      arm(S, j, true, { skin, sleeve: 'steel', cuff: 'steel', glove: 'leather' }); pauldron(S, j, true, 'steel', { r: 4.4, trim: 'brass' });
    },
  },
  // Golem maker: round, goggled, a rack of clay limbs on the back and a flask of something green.
  dollwright: {
    style: 'sling', magic: 'sap', wick: [-1, -8], build: { leg: 7.4, torso: 10, chest: 6, hip: 6, headX: 3.4, headY: -4, hand: 3, stance: 4.6 },
    draw(S, j, p, o = {}) {
      const skin = o.skin || 'plum', c = j.chest, h = j.hip;
      S.at(c[0] - 8, c[1] + 3, -0.12 + j.lean, (s) => {
        s.part('wood', (q) => q.poly([[-5, -8], [4, -8], [5, 10], [-5, 10]], { bevel: 1.6 })); s.line(-4, -3, 4, -3, 'wood', 1).line(-4, 3, 4, 3, 'wood', 1);
        s.part('mushroom', (q) => q.chain([[-3, -8, 1.8], [-5, -14, 1.7], [-3, -18, 2.2]])); s.part('mushroom', (q) => q.chain([[1.6, -8, 1.8], [2.4, -13, 1.7], [0, -15.6, 1.9]])); s.dots([[-3, -19], [-2, -18], [0, -16]], 'mushroom', 5);
        s.part('mushroom', (q) => q.ball(-5.4, 0, 3, 3)); s.dots([[-7, 0], [-5, 0]], 'dark', 0).line(-7, 2, -5, 2, 'dark', 0);
      });
      arm(S, j, false, { skin, sleeve: 'linen', cuff: 'mushroom', glove: 'mushroom' });
      legs(S, j, { skin, cloth: 'teal', boot: 'leather' });
      torso(S, j, 'linen', { belly: 3 });
      S.part('leather', (s) => s.poly([[c[0] - 1, c[1] + 2], [c[0] + 5.4, c[1] + 2], [h[0] + 8.4, h[1] - 3], [h[0] + 7, h[1] + 4], [h[0] - 2.4, h[1] + 4], [h[0] - 1.4, h[1] - 3]], { bevel: 2.4 }), { shade: false });
      S.dots([[h[0] + 1, h[1] - 3], [h[0] + 4, h[1]], [h[0] + 5, h[1] - 4]], 'mushroom', 4).line(h[0], h[1] - 0.6, h[0] + 6, h[1] - 0.6, 'leather', 1, { over: true });
      head(S, j, { skin, nose: [3.6, 2.8, 2.9], ear: [6, 1], jaw: 4.8, cheek: 1, tusk: 0, eye: 'none', ...o.head, over: o.hat || ((s) => {
        s.part('hair', (q) => q.ball(-3, -5.4, 4.6, 2.6)); s.line(-6.4, -1.6, 0, -1.4, 'leather', 3, { over: true });
        s.part('brass', (q) => q.ball(2, -0.8, 3, 3), { shade: false }); s.part('sap', (q) => q.ball(2, -0.8, 1.9, 1.9), { shade: false, line: false }); s.dot(1.4, -1.8, 'sap', 5);
        s.part('hair', (q) => { q.chain([[5, 4.2, 1.5], [1, 5, 1.4], [-2, 3, 0.9], [-2.6, 1, 0.6]]); q.chain([[5, 4.2, 1.5], [9, 5, 1.2], [11, 3, 0.7]]); });
      }) });
      if (o.extra) o.extra(S, j, p);
      const flask = (s) => { s.part('sap', (q) => q.ball(0, -4, 3.2, 3), { shade: false }); s.part('linen', (q) => q.limb(0, -7, 1, 0, -9, 1), { shade: false }); s.dots([[-1, -5], [-1, -4]], 'sap', 5); };
      if (p.loose) S.at(j.nearH[0] + 13, j.nearH[1] - 3, 0.9, (s) => { flask(s); s.dots([[-5, -2], [-7, -4], [-4, 1]], 'sap', 4); });
      else if (!p.spent) near(S, j, flask, p.charge || j.ang > 2 ? -0.1 : j.ang * 0.5);
      arm(S, j, true, { skin, sleeve: 'linen', cuff: 'mushroom', glove: 'mushroom' });
    },
  },
  // The reeve: oilskin and sou'wester, Dunnock's pennies on a cord, and the lamp off the bridge.
  hearthlord: {
    style: 'two', reach: 31, arcW: 9, arc: 'light', magic: 'light', wick: 0,
    build: { leg: 11, torso: 11.5, chest: 7.4, hip: 5, legR: 3, armR: 2.7, hand: 3.6, headX: 3, headY: -5.4, head: 1.04, stance: 5.4, upper: 7, fore: 7 },
    draw(S, j, p) {
      const skin = 'moss', c = j.chest, h = j.hip;
      cloak(S, j, 'russet', { w: 3, len: 3, sweep: 8, ragged: 3, folds: 3 });
      S.at(c[0] - 5, c[1] + 6, -0.06 + j.lean * 0.6, (s) => { // the lamp from Mudwick Span, which goes where the reeve goes
        s.part('iron', (q) => q.chain([[0, 6, 1], [0, -27, 1], [-2.4, -31, 1], [-7, -31.4, 1], [-9.6, -28.6, 0.9]]), { shade: false });
        s.at(-9.6, -27, 0.06 - j.lean * 0.6 - p.sway * 0.08 - (p.fall || 0), (q) => { q.part('iron', (r) => r.poly([[-3.4, 2.4], [0, -1.4], [3.4, 2.4]], { bevel: 1 }), { shade: false }); q.part('fire', (r) => r.poly([[-2.8, 2.6], [2.8, 2.6], [3.4, 9], [-3.4, 9]], { bevel: 1 }), { flat: 4, shade: false }); q.dots([[-1, 5], [0, 5], [0, 6], [-1, 6], [0, 4]], 'fire', 5).line(-3, 3, -3.4, 9, 'iron', 2).line(2.4, 3, 3, 9, 'iron', 2); q.part('iron', (r) => r.limb(-3.4, 9.6, 0.9, 3.4, 9.6, 0.9), { shade: false }); });
      });
      arm(S, j, false, { skin, sleeve: 'mustard', cuff: 'leather' });
      legs(S, j, { skin, cloth: 'wool', boot: 'leather', wide: 0.2 });
      torso(S, j, 'mustard', { w: 0.4, hem: 6 });
      S.line(c[0] + 3, c[1] + 1, h[0] + 3, h[1] + 5, 'mustard', 1, { over: true }).line(h[0] - 3, h[1], h[0] - 5, h[1] + 5, 'mustard', 1, { over: true });
      S.part('teal', (s) => s.poly([[h[0] - 5, h[1] + 0.6], [h[0] - 1.4, h[1]], [h[0] - 1.4, h[1] + 4], [h[0] - 5.6, h[1] + 4.4]], { bevel: 1 }), { shade: false }); S.dots([[h[0] - 6, h[1] + 1], [h[0] - 1, h[1] + 3], [h[0] - 3, h[1] - 1], [h[0] - 3, h[1] + 5]], 'linen', 5);
      belt(S, j, 'leather', { w: 0.6 });
      S.line(h[0] + 5.6, h[1] - 2, h[0] + 7, h[1] + 5, 'wood', 4); S.part('iron', (s) => s.ball(h[0] + 7.6, h[1] + 6, 2.2, 1.8), { shade: false });
      mantle(S, j, 'mosstuft', { r: 0.95 });
      S.dots([[c[0] + 1.4, c[1] + 6], [c[0] + 1.4, c[1] + 7], [c[0] + 3.6, c[1] + 6], [c[0] + 3.6, c[1] + 7]], 'mushroom', 4).dots([[c[0] + 1.4, c[1] + 6], [c[0] + 3.6, c[1] + 6]], 'mushroom', 5);
      head(S, j, { skin, nose: [4.4, 3.4, 2.8], ear: [7, 2.4], jaw: 5, tusk: 2, over: (s) => {
        tufts(s, 'hair', [[-4.4, 4, -2.5, 7, 2.4], [-5.4, 2, -2.1, 8, 2.6], [-5.4, 0, -1.7, 8, 2.4]]); souwester(s);
      } });
      near(S, j, (s) => { // A bridge-pin the size of a door, forged into a blade.
        s.part('leather', (q) => q.limb(0, 6, 0.9, 0, -8, 0.9), { shade: false }); s.dots([[0, 7], [0, 6]], 'brass', 5);
        s.part('iron', (q) => q.limb(-4, -9, 1.2, 4, -9, 1.2), { shade: false });
        s.part('steel', (q) => q.poly([[-3, -10], [3, -10], [3.8, -24], [1.4, -29], [-3, -26]], { bevel: 2 }), { shade: false }); s.line(-1, -12, -1, -22, 'iron', 2).dots([[2, -15], [2, -20]], 'dark', 1);
      });
      arm(S, j, true, { skin, sleeve: 'mustard', cuff: 'leather', r: 0.3 });
    },
  },
};
