// Clothing and armour shared between classes.

/** Long skirted garment from chest to `lift` above the ground. */
export function robe(S, j, ramp, { flare = 3, lift = 1, folds = 3, trim = null, w = 0, ragged = 0 } = {}) {
  const { chest: c, hip: h, b, p } = j, y1 = -lift, sw = -(p.sway || 0) * 0.8, x = h[0];
  const L = x - b.hip - 1.5 - flare - w + sw, R = x + b.hip + 2 + flare + w + sw * 0.6 + (p.step || 0) * 3;
  const hem = [], limp = p.limp > 0, n = ragged ? 7 : limp ? 6 : 1;
  // On a fallen body the cloth sinks toward the ground and its edge goes crooked.
  for (let i = 0; i <= n; i++) { const t = i / n; hem.push([R + (L - R) * t - (limp ? (1 - t) * (flare + 1.5) : 0), y1 - (ragged && i % 2 ? ragged : 0) - (limp ? (1 - t) * 5 + (i % 2) * 1.6 : 0)]); }
  S.part(ramp, (s) => {
    s.ball(c[0], c[1] + 3.2, b.chest + 1 + w, 4.6, j.lean);
    s.poly([[c[0] - b.chest * 0.9 - w, c[1] + 2], [c[0] + b.chest * 0.9 + w, c[1] + 2], [h[0] + b.hip + 1.5 + w, h[1] - 1], ...hem, [h[0] - b.hip - 1.5 - w, h[1] - 1]], { bevel: 5, puff: 0.95 });
  });
  for (let i = 1; i <= folds; i++) {
    const bx = L + (R - L) * (i / (folds + 1));
    S.line(x + (bx - x) * 0.55, h[1] + 1, bx, y1 - 1.5, ramp, i % 2 ? 1 : 2, { over: true });
  }
  if (trim) S.line(L + 1, y1 - 1, R - 1, y1 - 1, trim, 3, { over: true }).line(L + 1, y1 - 2, R - 1, y1 - 2, trim, 4, { over: true });
}
/** Cape behind the body. Draw first. */
export function cloak(S, j, ramp, { w = 3, len = 1, sweep = 5, ragged = 2, folds = 2 } = {}) {
  const { chest: c, b, p } = j, s0 = (p.sway || 0) * 1.6 - (p.x || 0) * 0.35, y1 = -len;
  const l = c[0] - b.chest - w - sweep + s0, r = c[0] + b.chest * 0.6 + s0 * 0.4;
  const hem = [], n = 6;
  for (let i = 0; i <= n; i++) hem.push([r + ((l - r) * i) / n, y1 - (i % 2 ? ragged : 0) - (i / n) * 1.5]);
  S.part(ramp, (s) => s.poly([[c[0] - b.chest * 0.9, c[1] - 1.5], [c[0] + b.chest * 0.6, c[1] - 1.5], ...hem, [c[0] - b.chest - w * 0.7, c[1] + 6]], { bevel: 4, tilt: [-0.1, 0.1] }), { bias: -0.08 });
  for (let i = 1; i <= folds; i++) S.line(c[0] - b.chest * 0.6 - i, c[1] + 5, l + (r - l) * (i / (folds + 1.4)), y1 - 3, ramp, 1, { over: true });
}
export function vest(S, j, ramp, { patch = 'mustard', open = 3.5 } = {}) {
  const { chest: c, hip: h, b } = j;
  S.part(ramp, (s) => s.poly([[c[0] - b.chest - 0.8, c[1] + 0.6], [c[0] - 0.2, c[1]], [h[0] + 0.8, h[1] - 0.5], [h[0] - b.hip - 2, h[1] - 0.5]], { bevel: 2.6, tilt: [-0.15, 0] }), { shade: false });
  S.part(ramp, (s) => s.poly([[c[0] + open, c[1] + 0.4], [c[0] + b.chest + 0.8, c[1] + 1.5], [h[0] + b.hip + 2.8, h[1] - 0.5], [h[0] + open, h[1] - 0.5]], { bevel: 1.8, tilt: [0.15, 0] }), { shade: false });
  if (patch) S.dots([[h[0] - 4, h[1] - 6], [h[0] - 3, h[1] - 6], [h[0] - 4, h[1] - 5], [h[0] - 3, h[1] - 5]], patch, 3).dots([[h[0] - 5, h[1] - 6], [h[0] - 2, h[1] - 5]], 'linen', 5);
}
/** Breastplate with a centre ridge and a skirt of plates. */
export function plate(S, j, ramp, { skirt = true, trim = 'brass', w = 0 } = {}) {
  const { chest: c, hip: h, b } = j;
  if (skirt) for (const [a, d] of [[-1, 0], [1, 0], [0, 1.2]]) S.part(ramp, (s) => s.poly([[h[0] + a * 4 - 2.6, h[1] - 2], [h[0] + a * 4 + 2.8, h[1] - 2], [h[0] + a * 5 + 2.4, h[1] + 3 + d], [h[0] + a * 5 - 2.4, h[1] + 3 + d]], { bevel: 1.5 }), { bias: -0.05 });
  S.part(ramp, (s) => { s.ball(c[0] + 0.4, c[1] + 3.6, b.chest + 1.4 + w, 5.4, j.lean); s.limb(c[0], c[1] + 4, b.chest + w, h[0], h[1] - 1.5, b.hip + 1.2 + w); });
  S.line(c[0] + 2.5, c[1] + 1, h[0] + 2.5, h[1] - 3, ramp, 5, { over: true });
  if (trim) S.line(c[0] - 2, c[1] - 0.5, c[0] + 5, c[1] - 0.2, trim, 4, { over: true });
}
export function pauldron(S, j, near, ramp, { r = 4, spike = false, trim = null } = {}) {
  const a = near ? j.nearS : j.farS;
  S.part(ramp, (s) => { s.ball(a[0] - (near ? 0.8 : -0.8), a[1] - 0.2, r, r * 0.85); if (spike) s.poly([[a[0] - r, a[1] - 1], [a[0] - r - 2.5, a[1] - r - 3], [a[0], a[1] - r * 0.7]], { bevel: 1.2 }); }, { bias: near ? 0 : -0.15 });
  if (trim) S.line(a[0] - r + 0.5, a[1] + r * 0.45, a[0] + r - 1.5, a[1] + r * 0.45, trim, 4, { over: true });
}
export function scarf(S, j, ramp, { tail = 9, up = 0 } = {}) {
  const c = j.chest, sw = (j.p.sway || 0) * 1.5, x = c[0] - 2;
  S.part(ramp, (s) => s.chain([[x, c[1] - 0.5, 1.8], [x - tail * 0.5, c[1] - up * 0.5 + sw, 1.9], [x - tail, c[1] - up + 2 - sw, 1.3]]));
  S.part(ramp, (s) => s.limb(c[0] - 3.5, c[1], 2, c[0] + 4.5, c[1] + 0.6, 2));
}
/** Shaggy mantle over both shoulders. */
export function mantle(S, j, ramp, { r = 1 } = {}) {
  const c = j.chest, w = j.b.chest;
  S.part(ramp, (s) => { for (let i = -3; i <= 3; i++) s.ball(c[0] + i * (w / 2.6), c[1] + 1.5 + Math.abs(i) * 0.5, 2.8 * r, 3.2 * r); });
  for (let i = -3; i <= 3; i++) S.dot(c[0] + i * (w / 2.6) - 1, c[1] + 4.4, ramp, 1).dot(c[0] + i * (w / 2.6), c[1] - 0.5, ramp, 5);
}
/** Hood; call from head's `over`. */
export function hood(s, ramp, { peak = 0, back = 0 } = {}) {
  s.part(ramp, (q) => q.poly([[4.5, -5.5], [2 - peak * 0.2, -8.4 - peak * 0.5], [-3 - peak, -9 - peak * 0.4], [-8 - back, -5], [-8.4 - back, 1], [-6, 6.5], [-2, 8], [-0.4, 5.5], [-2.4, 2], [-1.8, -2.4], [1.5, -4.2]], { bevel: 4, puff: 0.95 }));
  s.line(-1.2, -3.6, 3.8, -5, ramp, 5, { over: true }).line(-2, -1, -1.6, 4.5, ramp, 1, { over: true });
}
export const hair = (s, ramp, balls, o = {}) => s.part(ramp, (q) => { for (const [x, y, r, r2] of balls) q.ball(x, y, r, r2 || r); }, o);
/** Spiky or ragged tufts: each [x, y, angle, length, width] grows from its root. */
export function tufts(s, ramp, list, o = {}) {
  s.part(ramp, (q) => { for (const [x, y, a, l, w = 1.8] of list) { const dx = Math.sin(a), dy = -Math.cos(a); q.poly([[x - dy * w, y + dx * w], [x + dx * l, y + dy * l], [x + dy * w, y - dx * w]], { bevel: 1.2 }); } }, o);
}
export function shroom(s, x, y, r, ramp = 'mushroom') {
  s.part('linen', (q) => q.limb(x, y + r * 0.8, r * 0.35 + 0.3, x, y, r * 0.3 + 0.3), { shade: false });
  s.part(ramp, (q) => q.ball(x, y, r, r * 0.75), { shade: false });
  s.dot(x - r * 0.3, y - r * 0.3, 'linen', 5); if (r > 2) s.dot(x + r * 0.5, y, 'linen', 5);
}
/** A lit candle: every Parade figure carries at least one. */
export function candle(s, x, y, h = 4, r = 1, flame = true) {
  if (s.nowick) return; // somebody whose candle has been set down, or is out
  s.part('wax', (q) => q.limb(x, y, r, x, y - h, r), { shade: false });
  if (s.scale <= 1.2) s.dot(x, y - h, 'wax', 5).dot(x + r * 0.6, y - h + 2, 'wax', 2);
  if (flame && s.scale > 1.2) { // big enough to have a shape
    s.part('fire', (q) => { q.ball(x, y - h - 1.4, 0.9, 1); q.poly([[x - 0.8, y - h - 1.6], [x + 0.2, y - h - 4], [x + 0.8, y - h - 1.6]], { bevel: 0.6 }); }, { shade: false, line: false, flat: 4 });
    s.part('fire', (q) => q.ball(x, y - h - 1.2, 0.5, 0.8), { shade: false, line: false, flat: 5 });
  } else if (flame) s.dots([[x, y - h - 1], [x, y - h - 4]], 'fire', 3).dots([[x, y - h - 2], [x, y - h - 3]], 'fire', 5).dots([[x + 1, y - h - 2]], 'fire', 4);
}
export function beard(s, ramp, { len = 6, fork = 0 } = {}) {
  s.part(ramp, (q) => q.poly([[-1.5, 3], [0, 6], [6.6, 5.5], [6, 8], [3 + fork, 7 + len], [2.2, 6.5 + len * (fork ? 0.5 : 1)], [1 - fork, 6 + len], [-1.8, 7]], { bevel: 2.4 }));
  s.line(2, 8, 2.4, 5 + len, ramp, 1, { over: true }).line(4, 7, 4, 4 + len * 0.8, ramp, 2, { over: true });
}
/** Fold lines, muscle and seams, clipped to what is drawn. */
export const seams = (S, list, ramp, l) => { for (const q of list) S.line(...q, ramp, l, { over: true }); };
/** The reeve's oilskin hat, short in front and long down the neck. */
export function souwester(s) {
  s.part('mustard', (q) => q.poly([[-6.6, -3.4], [-6, -9], [-2, -12.4], [3, -11.8], [6, -5]], { bevel: 3 }));
  s.part('mustard', (q) => q.chain([[9.4, -6.4, 1.1], [3, -4.6, 1.5], [-5, -3.6, 1.8], [-10, 0, 2], [-13, 4.4, 1.3]]));
  s.line(-2, -11, -2.6, -5, 'mustard', 2, { over: true }).part('teal', (q) => q.poly([[0.6, -10], [3.6, -9.6], [4, -7], [1, -7]], { bevel: 0.6 }), { shade: false }); s.dots([[0, -10], [4, -7]], 'linen', 5);
}
/** An ear as long as an arm, hanging back and swinging a beat late. */
export function longEar(s, skin, sway = 0, behind, torn) {
  if (s.portrait && s.scale > 2 && !s.squeezed) { s.squeezed = true; s.at(behind ? 1.6 : -1.4, -1, 0, () => longEar(s, skin, sway, behind, torn), 0.66); s.squeezed = false; return; }
  const w = sway * 1.4, pts = behind ? [[4, -4], [8, -13 + w], [13, -18 + w], [12, -11 + w], [7, -1]] : torn ? [[-3, -3.4], [-9, -11 + w], [-15, -13 + w], [-15, -9.6 + w], [-18, -9 + w], [-15, -4 + w], [-9, -0.6], [-3.6, 2]] : [[-3, -3.4], [-9, -11 + w], [-18, -15 + w], [-21, -13 + w], [-16, -5 + w], [-9, -0.6], [-3.6, 2]];
  s.part(skin, (q) => q.poly(pts, { bevel: 2 }), { bias: behind ? -0.2 : 0 });
  if (!behind && !torn) s.part(skin, (q) => q.poly([[-5.6, -2.6], [-10, -8 + w], [-15, -10 + w], [-13.6, -5.6 + w], [-9, -2.4]], { bevel: 1 }), { bias: -0.32, line: false, shade: false });
}
/** The shingled roof of a toll booth, as worn. */
export function tollRoof(s, ramp = 'russet') {
  s.part(ramp, (q) => q.poly([[-11.4, -3.8], [-1.4, -14.4], [0.6, -14.4], [9.6, -5.4], [9, -3.6], [-10.6, -2.4]], { bevel: 2.4 }));
  for (const [x, y] of [[-7, -5], [-3.6, -5.4], [0, -5.6], [3.6, -5.8], [-4.6, -8.4], [-1, -8.8], [2.6, -8.8], [-1.6, -11.6]]) s.line(x, y, x, y + 1.6, ramp, 1, { over: true });
  s.line(-8, -6, 7, -7, ramp, 2, { over: true }).line(-4.8, -9.8, 3.8, -10, ramp, 2, { over: true }); s.part('brass', (q) => q.ball(-0.4, -15.4, 1.5), { shade: false });
}
