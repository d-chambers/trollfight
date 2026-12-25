// The Parade: straight backs, vertical lines, matching cloth, and a lit candle on every figure.
import { leg, arm, torso, belt, head } from './body.js';
import { weapons as W } from './gear.js';
import { robe, cloak, plate, pauldron, hood, candle, seams } from './dress.js';

const near = (S, j, fn, ang = j.ang) => S.at(j.nearH[0], j.nearH[1], ang, fn);
const far = (S, j, fn, ang = j.ang) => S.at(j.farH[0], j.farH[1], ang, fn);
const legs = (S, j, o) => { leg(S, j, false, o); leg(S, j, true, o); };
const lit = (j) => !j.p.fall;

/** Broken pier chain: alternating open and edge-on links. */
export function chain(s, pts, ramp = 'steel') {
  let k = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2.4));
    for (let q = 0; q < n; q++, k++) { const x = ax + ((bx - ax) * q) / n, y = ay + ((by - ay) * q) / n; s.part(ramp, (r) => r.ball(x, y, k % 2 ? 0.9 : 1.5, 1.5), { shade: false }); if (!(k % 2)) s.dot(x - 0.3, y - 0.3, 'dark', 1); }
  }
}

export const PARADE = {
  // Risen commoner, laid out with great care: sheet ironed in squares, tied with a bow, a label on the wrist, gathered over the head like a present.
  paleling: {
    parade: true, style: 'grasp', build: { leg: 11, torso: 10, chest: 4.8, hip: 3.2, legR: 1.8, armR: 1.6, hand: 2.6, headX: 1.6, headY: -5.8, head: 0.92, stance: 3, upper: 7, fore: 7 },
    draw(S, j) {
      const skin = 'pale', w = j.p.sway || 0;
      arm(S, j, false, { skin });
      S.at(j.farH[0] - 1, j.farH[1] + 1, 0.1 * w - (j.p.fall || 0), (s) => { s.line(0, 0, 0, 4, 'ash', 2); s.part('linen', (q) => q.poly([[-2.6, 5], [0, 3], [2.6, 5], [2.6, 12], [-2.6, 12]], { bevel: 0.8 }), { flat: 5, shade: false }); s.line(-1.4, 7, 1, 7, 'ash', 2).line(-1.4, 9, 0.4, 9, 'ash', 2); });
      legs(S, j, { skin, cloth: 'pale' });
      const c = j.chest, h = j.hip;
      S.part('linen', (s) => { s.poly([[h[0] - 4, h[1] - 2], [h[0] - 13, h[1] - 7 + w], [h[0] - 12, h[1] + 1 + w]], { bevel: 1.4 }); s.limb(h[0] - 5, h[1] - 1, 1.2, h[0] - 9, h[1] + 7 + w, 1); });
      robe(S, j, 'shroud', { flare: 1.4, lift: 4, folds: 0 });
      for (const y of [4, 8.6]) S.line(c[0] - 6, c[1] + y, c[0] + 6, c[1] + y, 'shroud', 2, { over: true }); S.line(c[0] + 1, c[1] + 1, h[0] + 1, -5, 'shroud', 2, { over: true }).line(h[0] - 6, h[1] + 4, h[0] + 6, h[1] + 4, 'shroud', 2, { over: true });
      S.part('linen', (s) => s.limb(h[0] - 4.4, h[1] - 1.4, 1, h[0] + 5, h[1] - 1.4, 1), { shade: false });
      head(S, j, { skin, nose: [3.8, 3.6, 2.1], ear: null, jaw: 3.8, tusk: 1, eye: 'hollow', over: (s) => {
                s.part('shroud', (q) => q.poly([[4.6, -6], [0, -9], [-5.6, -7.4], [-7.6, -2], [-7, 5], [-4, 7], [-3.4, 1], [-1.4, -3.4]], { bevel: 3 })); s.line(-5, -4, -5.4, 5, 'shroud', 2, { over: true });
        s.part('shroud', (q) => q.poly([[-2.4, -8], [-7, -14 + w * 0.3], [-4.4, -13], [-3.4, -16], [-0.6, -14], [2, -16.4], [3, -13.4], [6.4, -14.4 - w * 0.3], [1.8, -8]], { bevel: 1.8 })); s.line(-1.4, -9, -3.4, -13, 'shroud', 2, { over: true }).line(0.6, -9, 1.6, -13, 'shroud', 2, { over: true });
        s.part('linen', (q) => q.limb(-2.6, -8.6, 1.1, 2, -9, 1.1), { shade: false }); candle(s, 0, -13, 5, 1.2, lit(j));
      } });
      arm(S, j, true, { skin, sleeve: 'shroud' });
    },
  },
  // Risen householder, standing guard behind the front door they were carried out of. The helm is a candle snuffer.
  pale_guard: {
    parade: true, style: 'pole', build: { reach: 1.5, leg: 13, torso: 11, chest: 6.2, hip: 4, legR: 2.5, headX: 1, headY: -6.2, head: 0.95, stance: 3.4 },
    draw(S, j) {
      legs(S, j, { cloth: 'steel', boot: 'steel' });
      arm(S, j, false, { skin: 'steel', glove: 'steel' });
      plate(S, j, 'steel', { trim: 'gold' }); pauldron(S, j, false, 'steel', { r: 3.6 });
      head(S, j, { skin: 'steel', nose: [1, 1, 1], ear: null, tusk: 0, eye: 'none', brow: 0, over: (s) => {
        s.part('steel', (q) => q.poly([[-9, 7], [-7.6, 3], [-5.6, -4], [-2, -13], [1.4, -13], [5, -4], [7, 3], [8.6, 7]], { bevel: 3.6, puff: 0.95 })); s.part('gold', (q) => q.limb(-8.6, 6.8, 1.1, 8.2, 6.8, 1.1), { shade: false });
        s.line(-1, -0.6, 6, -0.6, 'dark', 0).line(-1, 0.4, 6, 0.4, 'dark', 0).dots([[0, 0], [4, 0]], 'frost', 5).line(-4.4, -4, -5.4, 4, 'steel', 5, { over: true });
        candle(s, -0.4, -13, 4, 1.4, lit(j)); s.part('steel', (q) => q.chain([[-3, -10, 0.7], [-7, -11, 0.8], [-7.4, -7, 0.7], [-4.6, -6, 0.6]]), { shade: false });
      } });
      if (!j.p.fall) S.at(j.chest[0] + 8 - (j.p.thrust ? 7 : 0), j.chest[1] + 7, j.p.thrust ? 0.1 : 0, (s) => {
        s.part('shroud', (q) => q.poly([[-7, -13], [7, -13], [7, 16], [-7, 16]], { bevel: 1.6 })); s.part('ash', (q) => q.limb(-7.4, -13.4, 1.2, 7.4, -13.4, 1.2));
        for (const [a, b, d, e] of [[-4.6, -9.4, -1, 0], [1, -9.4, 4.6, 0], [-4.6, 4, -1, 13], [1, 4, 4.6, 13]]) s.part('teal', (q) => q.poly([[a, b], [d, b], [d, e], [a, e]], { bevel: 0.9 }), { shade: false }); // the old paint
        s.part('gold', (q) => q.ball(0, -4.4, 1.6), { shade: false }).part('gold', (q) => q.ball(5, 2, 1.2), { shade: false }); s.dots([[0, -4]], 'dark', 1).dots([[-7, -8], [-7, -7], [-7, 9], [-7, 10]], 'iron', 1);
      });
      near(S, j, (s) => {
        s.part('bone', (q) => q.limb(0, 14, 0.8, 0, -24, 0.8), { shade: false });
        s.part('steel', (q) => { q.poly([[0, -23], [5, -26], [7, -21], [5.4, -16], [0, -18]], { bevel: 1.4 }); q.poly([[-1.4, -24], [0, -32], [1.4, -24]], { bevel: 1 }); q.poly([[0, -22], [-4, -21], [0, -19]], { bevel: 1 }); }, { shade: false });
      });
      arm(S, j, true, { skin: 'steel', glove: 'steel' }); pauldron(S, j, true, 'steel', { r: 4, trim: 'gold' });
    },
  },
  // Priest: wears the chandelier out of somebody's hall, and has been standing under it long enough for the wax to make a cape.
  candlebearer: {
    parade: true, style: 'staff', magic: 'light', focus: 'near', top: 26, build: { reach: 1.6, leg: 13, torso: 11, chest: 5.4, hip: 3.6, headX: 0.8, headY: -6, head: 0.88, armR: 1.8, hand: 2.6, stance: 3 },
    draw(S, j) {
      const skin = 'corpse', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, sleeve: 'shroud', long: 'bell' });
      robe(S, j, 'shroud', { flare: 5, lift: 0, folds: 5, trim: 'gold' });
      S.part('gold', (s) => s.poly([[c[0] - 0.8, c[1] + 1], [c[0] + 2.4, c[1] + 1], [h[0] + 3.6, -3], [h[0] - 0.6, -3]], { bevel: 1.2 }), { shade: false });
      for (let y = c[1] + 5; y < -5; y += 4) S.dots([[c[0] + 0.6, y], [c[0] + 1.6, y + 1]], 'shroud', 5);
      S.part('wax', (s) => { s.ball(c[0], c[1] + 1.6, 8.4, 3.6); for (const [x, l] of [[-8, 9], [-5, 13], [-2, 7], [5, 9], [7.4, 6]]) { s.limb(c[0] + x, c[1] + 2, 1.7, c[0] + x, c[1] + l, 1.4); s.ball(c[0] + x, c[1] + l, 1.7); } });
      head(S, j, { skin, nose: [5, 4.4, 1.9], ear: null, jaw: 3.8, tusk: 0, eye: 'normal', over: (s) => {
        s.part('shroud', (q) => q.poly([[-6, -4], [-6.6, 7], [-3, 8], [-1.8, 1], [-1, -4]], { bevel: 2 })); s.part('shroud', (q) => q.ball(-0.6, -4.4, 6.6, 3.4));
        s.part('gold', (q) => { q.limb(-12, -9, 0.6, 0, -19, 0.6); q.limb(12, -9, 0.6, 0, -19, 0.6); q.limb(0, -8, 0.8, 0, -20, 0.8); q.ball(0, -21, 1.8); }, { shade: false });
        for (const x of [-6.4, 6.4]) candle(s, x, -11, 3, 0.9, lit(j));
        s.part('gold', (q) => q.chain([[-13, -9.4, 1], [-7, -7.4, 1.2], [0, -6.8, 1.3], [7, -7.4, 1.2], [13, -9.4, 1]]), { shade: false });
        for (const [x, y] of [[-13, -10], [0, -8], [13, -10]]) candle(s, x, y, 4, 1, lit(j)); s.dots([[-10, -6], [-10, -5], [-4, -4], [10, -6], [10, -5], [10, -4]], 'wax', 5);
      } });
      near(S, j, (s) => W.staff(s, { up: 17, down: 16, top: (q, y) => { // taper and snuffer on one pole, for the ones who wake and the ones who stop
        q.part('gold', (r) => { r.limb(0, y + 2, 1, 0, y - 4, 0.8); r.chain([[0, y + 1, 0.8], [-5, y - 1, 0.8], [-6, y + 2, 0.7]]); r.poly([[-6.6, y + 2], [-5.4, y + 2], [-3, y + 7], [-9, y + 7]], { bevel: 1 }); }, { shade: false }); candle(q, 0, y - 4, 4, 0.9, lit(j));
      } }));
      arm(S, j, true, { skin, sleeve: 'shroud', long: 'bell' });
    },
  },
  // Keeps the step: a drum as wide as he is, two bone beaters, and a metronome for a hat.
  drummer: {
    parade: true, style: 'drum', build: { leg: 11, torso: 11, chest: 5.8, hip: 4, headX: 0.8, headY: -6, head: 0.9, armR: 1.9, hand: 2.6, stance: 3.4, upper: 7, fore: 7 },
    draw(S, j, p) {
      const skin = 'corpse', c = j.chest, h = j.hip;
      const stick = (s) => { s.part('bone', (q) => q.limb(0, 1, 0.8, 0, -8, 0.8), { shade: false }); s.part('bone', (q) => q.ball(0, -9, 1.9), { shade: false }); };
      legs(S, j, { skin, cloth: 'shroud', boot: 'ash' });
      torso(S, j, 'shroud', { hem: 2 }); belt(S, j, 'ash', { buckle: 'gold' });
      for (const y of [2, 4.4, 6.8]) S.line(c[0] - 3, c[1] + y, c[0] + 4, c[1] + y, 'gold', 4, { over: true });
      head(S, j, { skin, nose: [4, 3.4, 2.3], ear: [5, -2], jaw: 4, over: (s) => {
        // A metronome. Somebody has to keep the drummer in time.
        s.part('bone', (q) => q.poly([[-7, -4], [-3.4, -19], [3, -19.4], [6.6, -5]], { bevel: 2 })); s.part('dark', (q) => q.poly([[-3.4, -6], [-1.6, -16.6], [1.6, -16.8], [3.4, -6.4]], { bevel: 1 }), { flat: 1, shade: false });
        s.part('ash', (q) => q.limb(-7.4, -3.8, 1.2, 8, -4.8, 1.2)); candle(s, 0, -19, 3, 1.2, lit(j));
        s.at(0, -5.4, p.beat ? (p.beat === 1 ? 0.6 : -0.6) : j.p.sway * 0.55, (q) => { q.part('gold', (r) => r.limb(0, 0, 0.6, 0, -12, 0.6), { shade: false }); q.part('gold', (r) => r.poly([[-2.2, -7], [2.2, -7], [1.6, -10], [-1.6, -10]], { bevel: 0.8 }), { shade: false }); });
      } });
      S.line(c[0] - 5, c[1] + 1, h[0] + 9, h[1] - 5, 'ash', 1, { over: true }).line(c[0] - 5, c[1] + 2, h[0] + 9, h[1] - 4, 'ash', 4, { over: true });
      far(S, j, stick, p.beat ? j.ang : j.ang + 0.2); arm(S, j, false, { skin, sleeve: 'shroud', cuff: 'ash' });
      S.at(h[0] + 9, h[1] - 2.4 + (p.beat ? 1 : 0), 0.1, (s) => {
        s.part('bone', (q) => q.poly([[-8.6, -4], [8.6, -4], [7.4, 7], [-7.4, 7]], { bevel: 4, puff: 0.95 }));
        for (let i = -8; i < 8; i += 4) s.line(i, -3, i + 2, 6, 'ash', 2, { over: true }).line(i + 4, -3, i + 2, 6, 'ash', 2, { over: true });
        s.part('gold', (q) => q.limb(-7.6, 6.6, 1, 7.6, 6.6, 1), { shade: false });
        s.part('shroud', (q) => q.ball(0, -4.6, 9, 2.8)); s.part('gold', (q) => { q.limb(-8.6, -3.8, 0.9, 8.6, -3.8, 0.9); }, { shade: false }); s.part('shroud', (q) => q.ball(0, -5, 7.6, 1.9), { line: false, flat: 4, shade: false });
        if (p.beat === 2) for (const x of [-7, -3, 3, 7]) s.line(x, -9, x * 1.4, -13, 'wax', 5, { soft: 1 });
      });
      near(S, j, stick, j.ang); arm(S, j, true, { skin, sleeve: 'shroud', cuff: 'ash' });
    },
  },
  // Keening ghost: a veil with nobody's feet beneath it, and everybody's handkerchiefs.
  // A church bell, whitewashed, with feet. It rings itself. Nobody has asked who is in there.
  pale_bell: {
    parade: true, style: 'fist', magic: 'light', tall: 0.7, build: { leg: 9, torso: 17, chest: 9, hip: 5, legR: 2.4, foot: 4, headX: 1, headY: 3, stance: 5 },
    draw(S, j, p) {
      const h = j.hip, swing = p.fall ? 0 : j.lean * 1.7 + p.sway * 0.05, ring = p.thrust || p.charge > 1;
      legs(S, j, { skin: 'corpse', cloth: 'dark' });
      S.at(h[0], h[1] + 2.4 - (p.thrust ? 2 : 0), swing, (s) => {
        s.part('dark', (q) => q.ball(0, 0, 14, 2.6), { flat: 1 }); s.part('iron', (q) => q.ball(-swing * 13, 2.4, 2.4), { shade: false });
        s.part('shroud', (q) => q.poly([[-15, -1], [-12, -5], [-10, -13], [-9.4, -22], [-6, -28], [0, -30], [6, -28], [9.4, -22], [10, -13], [12, -5], [15, -1], [8, 1], [-8, 1]], { bevel: 7, puff: 0.95 }));
        s.part('brass', (q) => q.chain([[-14, -1.4, 1.7], [-7, 0.4, 1.7], [0, 0.9, 1.7], [7, 0.4, 1.7], [14, -1.4, 1.7]]), { shade: false }); s.line(-9, -23, 9, -23, 'brass', 4, { over: true }).line(-11, -7, 11, -7, 'brass', 3, { over: true }).line(-11, -8, 11, -8, 'brass', 5, { over: true });
        s.line(-7, -22, -7.6, -11, 'shroud', 5, { over: true }).dots([[7, -5], [8, -4], [8, -3], [-9, -4]], 'teal', 4); // verdigris where the whitewash went
        s.part('brass', (q) => q.chain([[-3.4, -29, 1.2], [-3, -34, 1.2], [3, -34, 1.2], [3.4, -29, 1.2]]), { shade: false });
        // A crack at eye height, and somebody looking out.
        s.part('dark', (q) => q.poly([[-3, -19], [7.6, -20], [8.4, -15.6], [-2, -14.4]], { bevel: 1 }), { flat: 1, shade: false }); s.line(-3, -15, -5, -11, 'dark', 1).line(-5, -11, -3.6, -9, 'dark', 1);
        if (p.eyes) { s.part('wax', (q) => { q.ball(1, -17.2, 1.5, 1.3); q.ball(5.6, -17.6, 1.2, 1.2); }, { flat: 5, line: false, shade: false }); s.dots([[1.6, -17], [6, -17.4]], 'dark', 0); } else s.line(-0.4, -17, 2, -17, 'corpse', 3).line(5, -17.4, 6.4, -17.4, 'corpse', 3);
        candle(s, -3, -34, 3, 1, lit(j)); candle(s, 3, -34, 2, 1, lit(j)); candle(s, 0, -35, 4, 1.2, lit(j));
        if (ring) for (const k of [-1, 1]) for (const d of [0, 3]) s.line(k * (17 + d), -9 - d, k * (18.4 + d), -4, 'gold', 5, { soft: 1 });
      });
    },
  },
  mourner: {
    parade: true, style: 'grasp', magic: 'frost', build: { leg: 16, torso: 10, chest: 4.6, hip: 3, headX: 1.6, headY: -5.4, head: 0.9, armR: 1.4, hand: 2.4, stance: 2, upper: 7, fore: 7 },
    draw(S, j, p) {
      const c = j.chest, h = j.hip, w = p.sway * 1.6 - p.x * 0.4;
      if (!p.fall) { // every handkerchief she was lent, knotted corner to corner
        const f = j.farH, at = [[f[0], f[1]], [f[0] + 4, f[1] + 8], [f[0] + 1 + w * 0.4, f[1] + 16], [f[0] + 6 + w * 0.6, -4], [f[0] + 14 + w * 0.8, -3]];
        at.slice(1).forEach(([x, y], i) => { const [a, b] = at[i]; S.part(['linen', 'shroud', 'turnip', 'linen'][i], (s) => s.poly([[a, b], [(a + x) / 2 + 3.4, (b + y) / 2 - 1], [x, y], [(a + x) / 2 - 3.4, (b + y) / 2 + 1]], { bevel: 1 })); S.dot(x, y, 'linen', 2); });
      }
      arm(S, j, false, { skin: 'pale' });
      S.part('shroud', (s) => s.poly([[c[0] - 5, c[1]], [c[0] + 5, c[1]], [h[0] + 5, h[1]], [h[0] + 6 + w, -9], [h[0] + 2 + w, -5], [h[0] + 1 + w * 1.4, -1], [h[0] - 3 + w, -6], [h[0] - 6 + w * 1.6, 0], [h[0] - 9 + w * 1.3, -7], [h[0] - 14 + w * 2, -4], [h[0] - 9 + w, -12], [h[0] - 5, h[1]]], { bevel: 4 }));
      for (const [a, b] of [[-3, -8], [0, -3], [3, 2]]) S.line(c[0] + a, c[1] + 6, h[0] + b + w, -7, 'shroud', 2, { over: true });
      head(S, j, { skin: 'pale', nose: [3.4, 3.6, 1.8], ear: null, jaw: 4.4, tusk: 0, eye: 'hollow', brow: 0, over: (s) => {
        if (p.mouth) s.part('dark', (q) => q.ball(3.4, 5, 2.4, 3.4), { flat: 1, shade: false });
        s.dots([[0, 2], [0, 3], [0, 4], [1, 5]], 'frost', 4);
        s.part('shroud', (q) => q.poly([[5, -6], [1, -9.4], [-5, -8.6], [-9, -2], [-10 + w * 0.3, 8], [-13 + w, 17], [-6 + w * 0.5, 14], [-3.6, 7], [-3, 0], [-0.4, -4]], { bevel: 3.6 }));
        s.line(-4, -6, -7, 8, 'shroud', 5, { over: true }).line(-3, 0, -5, 10, 'shroud', 1, { over: true });
        candle(s, -0.4, -8.4, 3, 1, lit(j));
      } });
      arm(S, j, true, { skin: 'pale', sleeve: 'shroud', long: 'bell' });
      // The hem frays into nothing: a dither, as the hardware would have done it.
      const y1 = S.pt(0, -9)[1], y2 = S.pt(0, -4)[1];
      S.touch((x, y) => ((y > y1 && (x + y) & 1) || (y > y2 && x & 1) ? null : undefined));
    },
  },
  // Living zealot in undyed cloth, white strip at the wrist, with a good coat on a pole for whoever comes along next.
  paradesman: {
    parade: true, style: 'swing', arc: 'wax', build: { leg: 11, torso: 10.6, chest: 6, hip: 4.2, headX: 1.8, headY: -5.8, stance: 3.6, head: 0.96 },
    draw(S, j, p) {
      const skin = 'corpse', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, sleeve: 'linen', long: true });
      legs(S, j, { skin, cloth: 'linen', boot: 'ash' });
      torso(S, j, 'linen', { hem: 3 });
      S.part('shroud', (s) => s.poly([[c[0] - 2, c[1] + 1], [c[0] + 5, c[1] + 1], [h[0] + 5.4, h[1] + 7], [h[0] - 2.4, h[1] + 7]], { bevel: 1.6 }), { shade: false });
      S.line(c[0] + 1.6, c[1] + 4, c[0] + 1.6, h[1] + 1, 'ash', 2, { over: true }).line(c[0] - 0.4, c[1] + 6, c[0] + 3.6, c[1] + 6, 'ash', 2, { over: true });
      belt(S, j, 'leather', { buckle: null }); candle(S, h[0] - 4, h[1] + 3, 4, 1, false);
      head(S, j, { skin, nose: [4.2, 3, 2.6], ear: [6.4, 0.6], jaw: 4.6, over: (s) => {
        s.part('linen', (q) => q.poly([[-6.6, -1], [-6.8, -5], [-3.6, -8.6], [2, -8.8], [5.6, -5], [5.6, -3.4], [-2, -3]], { bevel: 2.6 }));
        s.line(-6.4, -2.4, 5.4, -4, 'shroud', 5, { over: true }); candle(s, -0.4, -8, 3, 1, lit(j));
      } });
      near(S, j, (s) => {
        s.part('wood', (q) => q.limb(0, 9, 0.9, 0, -19, 0.9), { shade: false });
s.at(0, -19, p.smear ? 0 : -j.ang - (p.fall || 0), (q) => { // a spare coat, in case it is wanted
          const f = p.sway; q.part('gold', (r) => r.chain([[0, 0, 0.7], [0, 2, 0.7], [-5, 4.6, 0.7], [5, 4.6, 0.7], [0, 2, 0.7]]), { shade: false });
          q.part('shroud', (r) => { r.poly([[-5.6, 4.4], [-10.6, 14 + f], [-7.4, 15 + f], [-4, 9]], { bevel: 1.2 }); r.poly([[5.6, 4.4], [10, 14 + f], [7, 15 + f], [4, 9]], { bevel: 1.2 }); }); q.part('shroud', (r) => r.poly([[-5.6, 4], [5.6, 4], [6.6 + f, 19], [-6.6 + f, 19]], { bevel: 2 })); q.line(0, 6, f * 0.6, 18, 'shroud', 1, { over: true }).dots([[1, 8], [1, 11], [1, 14]], 'gold', 4);
        });
      });
      arm(S, j, true, { skin, sleeve: 'linen', long: true }); // the strip where a pier chain used to go
      seams(S, [[j.nearH[0] - 2, j.nearH[1] - 2.6, j.nearH[0] + 2, j.nearH[1] - 2.6]], 'shroud', 5);
    },
  },
  // Commander: a collar starched into a fan, a cloak that never creases, sabre and medals.
  parade_marshal: {
    parade: true, style: 'swing', reach: 29, arcW: 8, magic: 'frost', build: { leg: 14, torso: 12, chest: 6.4, hip: 4, legR: 2.4, headX: 1, headY: -6.6, stance: 3.6, upper: 7.2, fore: 7.2 },
    draw(S, j) {
      const skin = 'corpse', c = j.chest, h = j.hip;
      cloak(S, j, 'shroud', { w: 5, len: 0, sweep: 8, ragged: 0, folds: 4 });
      S.at(j.head[0] - 2, j.head[1] + 5, j.lean * 0.5 - 0.12, (s) => { // a collar starched until it stands up without them
        const fan = [[-3, 4]]; for (let i = 0; i <= 8; i++) { const a = -1.9 + i * 0.4; fan.push([Math.sin(a) * 18.4, -Math.cos(a) * 18.4]); if (i < 8) fan.push([Math.sin(a + 0.2) * 15.6, -Math.cos(a + 0.2) * 15.6]); } fan.push([4, 4]);
        s.part('shroud', (q) => q.poly(fan, { bevel: 2.4 }), { bias: -0.06 }); for (let i = 0; i <= 8; i++) { const a = -1.9 + i * 0.4; s.line(0, 0, Math.sin(a + 0.2) * 13, -Math.cos(a + 0.2) * 14, 'shroud', 2, { over: true }); s.dot(Math.sin(a) * 17.6, -Math.cos(a) * 17.6, 'gold', 4); }
      });
      arm(S, j, false, { skin, sleeve: 'ash', long: true, glove: 'shroud' });
      legs(S, j, { skin, cloth: 'shroud', boot: 'dark' });
      torso(S, j, 'ash', { hem: 4 });
      for (const y of [2.4, 5, 7.6]) S.line(c[0] - 1, c[1] + y, c[0] + 5, c[1] + y, 'gold', 4, { over: true });
      S.dots([[c[0] - 3, c[1] + 3], [c[0] - 3, c[1] + 4], [c[0] - 5, c[1] + 4]], 'gold', 5).dots([[c[0] - 3, c[1] + 5]], 'shroud', 5);
      belt(S, j, 'shroud', { buckle: 'gold' });
      S.part('shroud', (s) => { s.poly([[c[0] - 7, c[1] + 2], [c[0] - 8.4, c[1] - 6], [c[0] - 3, c[1] - 2], [c[0] + 1, c[1] + 2]], { bevel: 2 }); });
      pauldron(S, j, false, 'gold', { r: 3.4 });
      head(S, j, { skin, nose: [4.4, 3, 2.3], ear: null, jaw: 4.2, over: (s) => {
        s.part('steel', (q) => { q.ball(-0.8, -4, 6.8, 5); q.poly([[-7.4, -4], [-2, -2.4], [-2.6, 5], [-6.4, 6]], { bevel: 2 }); });
        s.line(-6.6, -2.4, 5.6, -3.6, 'gold', 4, { over: true });
        s.part('gold', (q) => q.poly([[-1.8, -8], [0, -10.6], [1.8, -8]], { bevel: 0.8 }), { shade: false }); candle(s, 0, -9, 3, 1.1, lit(j));
      } });
      near(S, j, (s) => { s.part('steel', (q) => q.chain([[0, -2, 1.3], [0.8, -10, 1.4], [3.4, -20, 0.8]]), { shade: false }); s.part('gold', (q) => { q.limb(-2, -1.6, 0.8, 2.4, -1.6, 0.8); q.chain([[2.4, -1.6, 0.8], [3, 1, 0.8], [0, 3, 0.8]]); }, { shade: false }); });
      arm(S, j, true, { skin, sleeve: 'ash', long: true, glove: 'shroud' }); pauldron(S, j, true, 'gold', { r: 4 });
    },
  },
  // Osk Underspan. Half again as tall as anyone, stooped only at the neck, crowned with broken pier chain,
  // the roll of names wound round one arm like a bandage.
  white_king: {
    parade: true, large: true, style: 'lash', magic: 'frost', reach: 46, arcW: 9, arc: 'frost', tall: 1.9,
    build: { leg: 24, torso: 21, chest: 9.4, hip: 6, legR: 3, armR: 2.7, hand: 4.2, headX: 4, headY: -8.4, head: 1.4, stance: 5, upper: 12, fore: 12, reach: 1.9, reachY: 2.6 },
    draw(S, j, p) {
      const skin = 'pale', c = j.chest, h = j.hip, w = p.sway;
      S.part('shroud', (s) => s.poly([[c[0] - 9, c[1] - 3], [c[0] + 6, c[1] - 3], [c[0] + 8, c[1] + 18], [h[0] + 12, 0], [h[0] - 16 + w, 0], [h[0] - 33 + w * 2 - p.x, 0], [h[0] - 25 + w * 2 - p.x, -5], [c[0] - 15 + w, c[1] + 18]], { bevel: 6 }), { bias: -0.1 });
      for (let i = 0; i < 5; i++) S.line(c[0] - 8 + i, c[1] + 10, h[0] - 27 + i * 7 + w, -2, 'shroud', i % 2 ? 1 : 2, { over: true });
      arm(S, j, false, { skin, sleeve: 'shroud', long: true });
      const e = j.farE, f = j.farH; // the roll
      S.part('wax', (s) => s.limb(e[0] * 0.8 + f[0] * 0.2, e[1] * 0.8 + f[1] * 0.2, 3.7, f[0] * 0.85 + e[0] * 0.15, f[1] * 0.85 + e[1] * 0.15, 3.7));
      for (let i = 1; i < 5; i++) { const t = i / 5, x = e[0] + (f[0] - e[0]) * t, y = e[1] + (f[1] - e[1]) * t; S.line(x - 3, y - 2, x + 3, y + 2, 'linen', 1, { over: true }); }
      S.part('wax', (s) => s.poly([[f[0] - 3, f[1] + 2], [f[0] + 3, f[1] + 2], [f[0] + 4 + w, f[1] + 12], [f[0] + 2 + w * 2, Math.min(-1, f[1] + 24)], [f[0] - 4 + w * 2, Math.min(-1, f[1] + 22)], [f[0] - 2 + w, f[1] + 12]], { bevel: 2 }));
      for (let y = f[1] + 5; y < Math.min(-4, f[1] + 20); y += 2) S.line(f[0] - 1.4 + w, y, f[0] + 1.8 + w, y, 'linen', 1, { over: true });
      robe(S, j, 'shroud', { flare: 5, lift: 0, folds: 5, trim: 'gold' });
      S.part('ash', (s) => s.poly([[c[0] - 1, c[1] + 5], [c[0] + 6, c[1] + 5], [h[0] + 8, -5], [h[0] - 1, -5]], { bevel: 2 }), { shade: false });
      for (let y = c[1] + 9; y < -8; y += 6) S.dots([[c[0] + 2, y], [c[0] + 3, y + 1], [c[0] + 4, y]], 'gold', 4);
      S.part('wax', (s) => { for (let i = -3; i <= 3; i++) s.ball(c[0] + i * 3.2, c[1] + 2 + Math.abs(i) * 0.6, 4, 4.4); });
      for (let i = -3; i <= 3; i++) S.dots([[c[0] + i * 3.2, c[1] + 5], [c[0] + i * 3.2 + 1, c[1] + 2]], 'dark', 2); // ermine tails
      chain(S, [[c[0] - 7, c[1] + 5], [c[0], c[1] + 11], [c[0] + 9, c[1] + 6]], 'steel');
      head(S, j, { skin, nose: [4.4, 4.6, 2.3], ear: [6, -2], jaw: 4.2, tusk: 1, eye: 'glow', over: (s) => {
        s.part('shroud', (q) => { q.poly([[-3, -5], [-6.6, -4], [-8.6, 4], [-8 + w * 0.3, 13], [-4.6, 9], [-3, 2]], { bevel: 2 }); });
        s.part('shroud', (q) => q.poly([[0, 6], [6, 6], [5, 11], [3, 17 + w * 0.4], [1, 11]], { bevel: 2 }), {}); s.line(3, 8, 3, 14, 'shroud', 2, { over: true });
        s.part('steel', (q) => q.limb(-6.6, -5, 1.2, 6, -6, 1.2), { shade: false });
        for (const [x, hh, t] of [[-6, 4, -0.3], [-3, 7, -0.12], [0.4, 9, 0.04], [3.6, 6.4, 0.18], [6, 3.6, 0.36]]) s.at(x, -5.4 - x * 0.06, t, (q) => { q.part('steel', (r) => r.ball(0, -hh * 0.4, 1.7, hh * 0.45), { shade: false }); q.line(0, -hh * 0.6, 0, -hh * 0.25, 'dark', 1); q.part('steel', (r) => r.limb(-0.4, -hh * 0.8, 0.9, 0.9, -hh - 1.6, 0.7), { shade: false }); });
      } });
      near(S, j, (s) => W.staff(s, { up: 22, down: 30, top: (q, y) => {
        q.part('gold', (r) => { r.limb(0, y + 2, 1.4, 0, y - 3, 1.2); r.chain([[-6, y - 7, 1], [-4.4, y - 2, 1.1], [0, y, 1.2], [4.4, y - 2, 1.1], [6, y - 7, 1]]); }, { shade: false });
        candle(q, 0, y - 3, 7, 1.6, lit(j)); candle(q, -6, y - 7, 4, 1.1, lit(j)); candle(q, 6, y - 7, 4, 1.1, lit(j));
        chain(q, [[6, y - 4], [8, y + 3], [7, y + 10]]);
      } }), j.ang * 0.7);
      arm(S, j, true, { skin, sleeve: 'shroud', long: 'bell' });
      if (p.anim === 'attack' && p.key > 0 && p.key < 7) { // the chain of candles, a beat behind the staff
        const a = j.ang * 0.7, x = j.nearH[0] + Math.sin(a) * 24, y = j.nearH[1] - Math.cos(a) * 24, at = [[[-8, 6], [-18, 4], [-26, 12]], [[-10, -4], [-22, -4], [-32, 6]], [[-2, -16], [8, -26], [22, -24]], [[14, -6], [26, 2], [38, 14]], [[10, 8], [20, 20], [32, 26]], [[4, 12], [6, 22], [4, 32]]][p.key - 1].map(([u, v]) => [Math.min(76, x + u), Math.min(-3, y + v)]);
        chain(S, [[x, y], ...at], 'steel'); for (const [u, v] of at) candle(S, u, v, 4, 1.3);
      }
    },
  },
};
PARADE.white_king.focus = 'near'; PARADE.white_king.top = 32;
