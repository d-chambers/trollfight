// Shared troll anatomy: legs, arms, hands, torso and head. Classes dress these.
import { bigHead } from './faces.js';

/** Bare or trousered leg with a broad troll foot. */
export function leg(S, j, near, { skin = 'moss', cloth = 'leather', boot = null, wide = 0, back = 0 } = {}) {
  const h = near ? j.nHip : j.fHip, k = near ? j.nK : j.fK, f = near ? j.nf : j.ff, r = j.b.legR + wide, bias = near ? 0 : -0.16;
  S.part(cloth, (s) => s.chain([[h[0], h[1], r + 0.5], [k[0], k[1], r], [f[0], f[1] - 2.5, r - 0.5]]), { bias });
  const w = j.b.foot;
  S.part(boot || skin, (s) => { s.limb(f[0] - 0.8, f[1] - 1.6, 1.7, f[0] + w, f[1] - 1.3, 1.6); if (boot) s.limb(f[0], f[1] - 4, r - 0.2, f[0], f[1] - 2, r - 0.3); }, { bias });
  if (!boot) S.dots([[f[0] + w + 0.3, f[1] - 1]], skin, 4).dots([[f[0] + w - 1.2, f[1] - 0.6], [f[0] + w - 3, f[1] - 0.6]], skin, 1);
}

/** One arm. `sleeve` covers the upper arm, `cuff` the forearm. */
export function arm(S, j, near, { skin = 'moss', sleeve = null, cuff = null, glove = null, long = false, r = 0 } = {}) {
  const a = near ? j.nearS : j.farS, e = near ? j.nearE : j.farE, h = near ? j.nearH : j.farH, R = j.b.armR + r, bias = near ? 0 : -0.14;
  S.part(skin, (s) => { s.chain([[...a, R + 0.4], [...e, R - 0.1], [...h, R + 0.1]]); }, { bias });
  if (sleeve) S.part(sleeve, (s) => { const t = long ? 1 : 0.75; s.limb(a[0], a[1], R + 0.9, a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, R + 0.6); if (long) s.limb(...e, R + 0.6, e[0] + (h[0] - e[0]) * 0.65, e[1] + (h[1] - e[1]) * 0.65, R + (long === 'bell' ? 1.8 : 0.7)); }, { bias });
  if (cuff) S.part(cuff, (s) => s.limb(e[0] + (h[0] - e[0]) * 0.3, e[1] + (h[1] - e[1]) * 0.3, R + 0.6, e[0] + (h[0] - e[0]) * 0.75, e[1] + (h[1] - e[1]) * 0.75, R + 0.8), { bias });
  hand(S, h, j.b.hand, glove || skin, bias);
}
export function hand(S, h, r, ramp, bias = 0) {
  S.part(ramp, (s) => s.ball(h[0], h[1], r, r * 0.95), { bias, shade: false });
  // Knuckle breaks, so big hands read as fingers and not mittens.
  S.dots([[h[0] + r * 0.2, h[1] + r * 0.3], [h[0] + r * 0.2, h[1] - r * 0.45]], ramp, 1).dots([[h[0] - r * 0.4, h[1] - r * 0.5]], ramp, 4);
}

/** Torso silhouette from hip to shoulder; belly pushes the front out. */
export function torso(S, j, ramp, { belly = 0, w = 0, bias = 0, hem = 0 } = {}) {
  const { hip: h, chest: c, b } = j;
  S.part(ramp, (s) => {
    s.ball(c[0], c[1] + 3.2, b.chest + 1 + w, 4.6, j.lean);
    s.limb(c[0], c[1] + 4, b.chest * 0.86 + w, h[0], h[1] - 0.5, b.hip + 1 + w);
    if (belly) s.ball(h[0] + 1 + belly * 0.3, h[1] - 3.5, b.hip + belly, b.hip + belly * 0.7);
    if (hem) s.poly([[h[0] - b.hip - 1 - w, h[1] - 2], [h[0] + b.hip + 1.5 + w, h[1] - 2], [h[0] + b.hip + 2.5 + w, h[1] + hem], [h[0] - b.hip - 2.5 - w, h[1] + hem]], { bevel: 3 });
  }, { bias });
}
export function belt(S, j, ramp = 'leather', { buckle = 'brass', y = -2, w = 0 } = {}) {
  const h = j.hip, r = j.b.hip + 1.6 + w;
  S.part(ramp, (s) => s.limb(h[0] - r, h[1] + y, 1.1, h[0] + r, h[1] + y + 0.4, 1.1), { shade: false });
  if (buckle) S.dots([[h[0] + 2, h[1] + y - 0.6], [h[0] + 3, h[1] + y - 0.6], [h[0] + 2, h[1] + y + 0.4]], buckle, 4).dot(h[0] + 3, h[1] + y + 0.4, buckle, 3);
}

/**
 * Three-quarter troll head, about 15 px wide before the nose. Local origin is the skull centre.
 * nose: [length, droop, size]; ear: [length, lift]; jaw: size; brow, tusk, eye options.
 */
export function head(S, j, o = {}) {
  if (S.vary) o = vary(o, S.vary);
  if (S.portrait) return bigHead(S, j, o);
  const { skin = 'moss', scale = 1, nose = [4, 3, 2.4], ear = [6, 2], jaw = 4.4, wide = 0, tusk = 1, eye = 'normal', brow = 1, rot = 0, earRamp, dead = !j.p.eyes, mouth = j.p.mouth, over, under, wart, cheek } = o;
  S.at(j.head[0], j.head[1], rot + j.lean * 0.5, (s) => {
    if (under) under(s);
    if (ear) s.part(earRamp || skin, (q) => q.poly([[6, -3], [8 + ear[0] * 0.35, -5 - ear[1]], [7.5, 0]], { bevel: 1.5 }), { bias: -0.2 });
    s.part(skin, (q) => {
      q.ball(0, -1, 6.4 + wide, 6.2, 0, 0);
      q.ball(1.6, 3.2, 5 + wide * 0.6, jaw, 0, 0.6);
      if (brow) q.limb(-0.5, -2.2, 1.6, 6, -2.4, 1.7, 5);
      if (cheek) q.ball(-0.4, 2.6, 2.4, 2.2, 0, 4.4);
    }, { bias: 0.07 });
    if (ear) {
      s.part(earRamp || skin, (q) => q.poly([[-3.2, -3], [-5 - ear[0] * 0.4, -4 - ear[1] * 0.8], [-5 - ear[0], -2.5 - ear[1]], [-5 - ear[0] * 0.55, 0.6], [-3.4, 2.4]], { bevel: 1.8, tilt: [0.1, 0.1] }));
      s.line(-4, -0.8, -5 - ear[0] * 0.6, -1.6 - ear[1] * 0.7, earRamp || skin, 1);
    }
    face(s, { skin, tusk, eye, dead, mouth });
    s.part(skin, (q) => { q.limb(4.6, -1.4, nose[2] * 0.62, 4.6 + nose[0], -1.4 + nose[1], nose[2]); }, { bias: 0.1 });
    const nx = 4.6 + nose[0], ny = -1.4 + nose[1];
    s.dot(nx - nose[2] * 0.3, ny + nose[2] * 0.55, skin, 1);
    s.dot(nx - nose[2] * 0.4, ny - nose[2] * 0.6, skin, 5);
    if (wart) s.dot(nx + 0.6, ny - nose[2] * 0.2, skin, 4).dot(nx + 0.6, ny + 0.6, skin, 1);
    if (over) over(s);
  }, scale * j.b.head);
}
/** The same trade, another troll: nose, ears and jaw for each of the numbered looks of a class. */
const FACES = [null, [1.6, -1.2, 0.8, 1.2, 3], [0.8, 1.7, 1.3, 1.25, -3], [1.35, 0.4, 0.75, 0.8, 1]];
function vary(o, v) {
  const [len, droop, size, ear, lift] = FACES[v], [a, b, c] = o.nose || [4, 3, 2.4], e = o.ear === undefined ? [6, 2] : o.ear;
  return { ...o, nose: [a * len, b + droop, c * size], ear: e && [e[0] * ear, e[1] + lift], jaw: (o.jaw ?? 4.4) + (v === 2 ? 0.7 : v === 3 ? -0.5 : 0) };
}
function face(s, { skin, tusk, eye, dead, mouth }) {
  // Socket, heavy lid, then a two-pixel eye; the far eye peeks past the nose bridge.
  if (eye !== 'none') {
    s.dots([[-1, -1], [0, -1], [1, -1], [2, -1]], skin, 0).dots([[-1, 0], [-1, 1], [0, 2], [1, 2]], skin, 2);
    if (dead) s.dots([[0, 0], [1, 1], [2, 0]], skin, 0);
    else if (eye === 'glow') s.dots([[0, 0], [1, 0], [2, 0], [1, 1]], 'frost', 5).dots([[0, 1], [2, 1]], 'frost', 3);
    else if (eye === 'hollow') s.dots([[-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 'dark', 0).dot(1, 0, 'frost', 5);
    else if (eye === 'red') s.dots([[0, 0], [1, 0], [1, 1]], 'fire', 4).dots([[2, 0], [2, 1]], 'blood', 0);
    else s.dots([[0, 0], [1, 0], [0, 1], [1, 1]], 'shroud', 5).dots([[2, 0], [2, 1]], 'dark', 0);
  }
  if (mouth) s.dots([[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [2, 6], [3, 6], [4, 6]], 'blood', 1).dots([[3, 6]], 'blood', 3).dots([[0, 4], [6, 4]], skin, 0);
  else s.dots([[0, 4], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 4]], skin, 0);
  if (tusk) { s.dots([[2, 5], [2, 4]], 'bone', 5).dot(5, 5, 'bone', 5).dot(5, 4, 'bone', 4); if (tusk > 1) s.dots([[2, 3], [5, 3]], 'bone', 5).dots([[1, 5]], 'bone', 3); }
}
