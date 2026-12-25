// The portrait head: the same anatomy and units as body.js `head`, with real eyes, lids, lips and wrinkles.
// Because it accepts the same options, any hat or hood made for a sprite also fits a portrait.

import { DETAIL } from '../core/draw.js';

const FLAT = { shade: false, line: false };
/** face: { mood, age 0-3, iris, lid 0-1, browRamp, browThick, smile -1..1, freckles, tooth, torn, thin } */
export function bigHead(S, j, o = {}) {
  const f = S.portrait, mood = f.mood, { skin = 'moss', scale = 1, nose = [4, 3, 2.4], ear = [6, 2], jaw = 4.4, wide = 0, tusk = 1, eye = 'normal', earRamp, over, under, wart, cheek } = o;
  const age = f.age ?? 1, alarm = mood === 'alarmed', grim = mood === 'grim', dead = mood === 'pale', thin = f.thin || 0, er = earRamp || skin, drop = alarm ? 0.9 : 0;
  S.at(j.head[0], j.head[1], (alarm ? -0.06 : grim ? 0.07 : 0) + (f.tilt || 0), (s) => {
    if (under) under(s);
    if (ear) s.part(er, (q) => q.poly([[5.6, -3.4], [8 + ear[0] * 0.4, -5 - ear[1]], [7.4, 0]], { bevel: 1.2 }), { bias: -0.22 });
    s.part(skin, (q) => {
      q.ball(-0.2, -1.6, 6.4 + wide, 6); q.ball(1.4, 1.6, 5.7 + wide - thin, 5); q.ball(1.9, 3.8 + drop, 4.4 + wide * 0.6 - thin * 0.7, jaw - 0.3, 0, 0.3);
      q.limb(-0.4, -2.1, 1.3, 6, -2.3, 1.4, 4.8); q.ball(-0.6, 2, 2.2 + (cheek ? 0.6 : 0), 1.7 + (cheek ? 0.4 : 0), 0.3, 4.4);
    }, { bias: 0.11 });
    if (f.freckles) for (const [x, y] of [[-1.6, 1.6], [-0.4, 2.4], [-2, 2.8], [0.4, 1.7], [-1, 3.3]]) dot1(s, x, y, skin, 1);
    if (ear) {
      const L = ear[0], U = ear[1], tip = f.torn ? [[-5 - L * 0.62, -3.6 - U], [-4.8 - L * 0.55, -2.4 - U * 0.7], [-5.2 - L * 0.8, -1.8 - U * 0.75]] : [[-5 - L, -2.5 - U]];
      s.part(er, (q) => q.poly([[-3.4, -3.2], [-5 - L * 0.4, -4 - U * 0.8], ...tip, [-5 - L * 0.55, 0.6], [-3.6, 2.4]], { bevel: 1.4, tilt: [0.05, 0.05] }));
      s.part(er, (q) => q.poly([[-4.6, -1.8], [-5.2 - L * 0.36, -2.7 - U * 0.7], [-5 - L * 0.62, -1.9 - U * 0.72], [-5 - L * 0.4, -0.5], [-4.4, 0.8]], { bevel: 0.8 }), { ...FLAT, bias: -0.32 });
      if (f.ring) s.part(f.ring, (q) => q.ball(-5 - L * 0.5, 0.9 - U * 0.1, 0.8), {});
    }
    eyeball(s, 6.6, -0.3, 1.05, 1.25, f, { eye, alarm, grim, dead, skin, far: true });
    eyeball(s, 1.7, 0.1, 1.9, 1.5, f, { eye, alarm, grim, dead, skin });
    // Mouth sits under the nose, so it goes down first.
    const my = 4.9, up = grim || dead ? -0.35 : f.smile ?? 0.15;
    if (alarm || f.shout) { s.part('blood', (q) => q.ball(3.4, my + 0.9, 2.4, 1.5), { flat: 1, shade: false }); s.part('blood', (q) => q.ball(3.2, my + 1.7, 1.4, 0.6), { ...FLAT, flat: 3 }); } else {
      s.line(0, my - up, 1.6, my + up * 0.4, skin, 0).line(1.6, my + up * 0.4, 5, my + up * 0.4, skin, 0).line(5, my + up * 0.4, 6.4, my - up * 0.8, skin, 0);
      s.line(1.4, my + 1.3, 4.6, my + 1.3, skin, 2).line(1.8, my + 0.75, 4.4, my + 0.75, skin, 5);
    }
    if (tusk) for (const [x, k] of [[1.2, 1], [5, 0.85]]) s.part('bone', (q) => q.poly([[x - 0.65, my + 0.8 + drop], [x - 0.15, my - 1.1 * k - tusk * 0.55 + drop * 0.4], [x + 0.35, my - 1.1 * k - tusk * 0.5 + drop * 0.4], [x + 0.75, my + 0.8 + drop]], { bevel: 0.5 }), { shade: false });
    if (f.tooth) s.part(f.tooth, (q) => q.poly([[2.6, my + 0.2], [3.6, my + 0.2], [3.5, my + 1.3], [2.7, my + 1.3]], { bevel: 0.3 }), FLAT);
    // Nose: bridge, wing, bulb.
    const nx = 4.6 + nose[0], ny = -1.2 + nose[1];
    s.part(skin, (q) => { q.limb(4.1, -1.8, 0.95, nx - 0.6, ny - 0.3, nose[2] * 0.82); q.ball(nx, ny, nose[2], nose[2] * 0.94); q.ball(nx - nose[2] * 0.95, ny + nose[2] * 0.3, nose[2] * 0.55, nose[2] * 0.5, 0, 0.5); }, { bias: 0.1 });
    s.part(skin, (q) => q.ball(nx - nose[2] * 0.35, ny + nose[2] * 0.72, nose[2] * 0.3, nose[2] * 0.17), { ...FLAT, flat: 1 });
    dot1(s, nx - nose[2] * 0.45, ny - nose[2] * 0.5, skin, 5); dot1(s, nx - nose[2] * 0.25, ny - nose[2] * 0.55, skin, 5);
    if (wart) s.part(skin, (q) => q.ball(nx + 0.4, ny - nose[2] * 0.62, 0.65), { bias: 0.1 });
    if (f.redNose) for (const [a, b] of [[0.3, 0], [-0.2, 0.2], [0.5, 0.4]]) dot1(s, nx + a * nose[2], ny + b * nose[2], 'mushroom', 4);
    s.line(nx - nose[2] * 1.5, ny + nose[2] * 0.4, 0.3, my - 0.9, skin, 1, { over: true });
    if (age > 0) s.line(-0.4, 1.9, 2.6, 2.1, skin, 1);
    if (age > 1) s.line(-1.2, -3.8, 3.4, -4.2, skin, 1).line(-2.4, 0, -1, 0.3, skin, 1).line(-2.3, 1, -1, 0.9, skin, 1).line(-1.4, 4.6, -0.5, 6, skin, 1);
    if (age > 2) s.line(-0.6, -5, 3, -5.3, skin, 1).line(-2.6, 2.4, -1.6, 4, skin, 1).line(0, 2.7, 2.2, 2.9, skin, 2);
    // Brows carry the mood.
    const b = f.browRamp || 'hair', t = f.browThick ?? 0.55, lift = alarm ? -1.1 : grim ? 0.55 : 0, sl = alarm ? -0.45 : grim ? 0.95 : f.browSlant ?? 0.15;
    if (t) { s.part(b, (q) => q.limb(-0.7, -1.9 + lift - sl * 0.6, t * 0.7, 3.5, -1.9 + lift + sl * 0.7, t), { shade: false }); s.part(b, (q) => q.limb(5.7, -2.1 + lift + sl * 0.5, t * 0.8, 7.5, -2.4 + lift - sl * 0.4, t * 0.6), { shade: false }); }
    if (over) over(s);
  }, scale * (j.b.head || 1));
}
const dot1 = (s, x, y, ramp, l) => s.block(...s.pt(x, y), DETAIL, s.id(ramp), l);
function eyeball(s, x, y, rx, ry, f, { eye, alarm, grim, dead, skin, far }) {
  if (eye === 'none') return;
  const open = alarm ? 1.2 : grim ? 0.75 : 1, lid = (f.lid ?? 0.35) * 0.7;
  s.part(skin, (q) => q.ball(x, y, rx + 0.55, ry + 0.6), { ...FLAT, bias: -0.3 });
  if (eye === 'hollow') { s.part('dark', (q) => q.ball(x, y, rx + 0.3, ry + 0.4), { flat: 1, shade: false }); s.part('frost', (q) => q.ball(x + 0.2, y, 0.55), { ...FLAT, flat: 5 }); return; }
  if (f.closed) { s.part(skin, (q) => q.ball(x, y - 0.1, rx + 0.1, ry), { shade: false, bias: 0.05 }); s.line(x - rx, y + 0.5, x, y + 1.1, skin, 0).line(x, y + 1.1, x + rx, y + 0.5, skin, 0); return; }
  const glow = eye === 'glow', white = glow ? 'frost' : dead ? 'pale' : eye === 'red' ? 'mustard' : 'linen';
  s.part(white, (q) => q.ball(x, y, rx, ry * open), { flat: glow ? 4 : 5, shade: false });
  s.line(x - rx, y - ry * 0.4, x + rx * 0.8, y - ry * 0.55, white, 3, { over: true });
  if (!glow) { const r = Math.min(rx, ry) * (alarm ? 0.55 : 0.72), ix = x + (far ? 0.1 : 0.45); s.part(dead ? 'frost' : f.iris || 'mustard', (q) => q.ball(ix, y + 0.05, r), { ...FLAT, flat: dead ? 4 : 3 }); s.part('dark', (q) => q.ball(ix + 0.05, y + 0.05, r * 0.5), { ...FLAT, flat: 1 }); dot1(s, ix - r * 0.5, y - r * 0.5, 'shroud', 5); } else s.part('shroud', (q) => q.ball(x + 0.3, y, 0.5), { ...FLAT, flat: 5 });
  const d = (1 - lid) * ry * open + (grim ? -0.35 : 0);
  s.part(skin, (q) => q.chain([[x - rx - 0.2, y - d * 0.45, 0.35], [x - rx * 0.2, y - d - 0.35, 0.55], [x + rx * 0.7, y - d * 0.75 - 0.2, 0.45], [x + rx + 0.15, y - d * 0.1, 0.25]]), { shade: false, bias: 0.05 });
  s.line(x - rx * 0.7, y + ry * open + 0.35, x + rx * 0.7, y + ry * open + 0.25, skin, 1);
}
