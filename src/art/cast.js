// The named cast at full length, for story pictures: the portrait's head and shoulders on a body, in poses the battle sprites never take.
// x, y is the ground under the figure; k is pixels per unit; everyone faces right unless `face` is -1.
import { crown as crownOf, drawCast } from './portraits.js';

const no = { shade: false }, flat = (l) => ({ flat: l, shade: false, line: false });
const boots = (S, y, ramp = 'dark', dx = 0) => { for (const x of [-4, 4]) S.part(ramp, (s) => s.ball(x + 1.4 + dx, y - 1.6, 3.8, 2.2)); };
const skirt = (S, ramp, top, w, y = 0) => { S.part(ramp, (s) => s.poly([[-7, top], [6.4, top], [w, y - 2], [-w - 1, y - 2]], { bevel: 3 }), { bias: -0.08 }); for (const t of [-0.5, 0, 0.55]) S.line(t * 8, top + 3, t * w * 1.3, y - 3, ramp, 1, { over: true }); };
const sleeve = (S, ramp, pts, skin, r = 2.6) => { S.part(ramp, (s) => s.chain(pts.map(([x, y], i) => [x, y, r + i * 0.35]))); const [x, y] = pts.at(-1); S.part(skin, (s) => s.ball(x + 0.8, y + 0.8, 2.2, 2), no); };

const LOOK = { harrow: ['shroud', 'dark'], marrable: ['ash', 'dark'], ottoline: ['ash', 'leather'], prim: ['shroud', 'ash'], grumma: ['russet', 'leather'], pell: ['turnip', 'leather'], hodd: ['iron', 'dark'], leader: ['mustard', 'leather'], nettle: ['leather', 'dark'], rush: ['ash', 'dark'], linnet: ['turnip', 'dark'] };
/** Someone standing (or kneeling, `kneel`), with the shoulders and head of their portrait. `reach` is where a hand goes. */
export function stand(S, id, x, y, k, { face = 1, lean = 0, kneel = false, reach = null, skin = 'moss', look = {}, w = 9 } = {}) {
  const [cloth, boot] = LOOK[id], h = kneel ? -25 : -34;
  S.push(x, y, lean * face, k * face, k);
  if (kneel) S.part(cloth, (s) => { s.poly([[-7, h + 15], [6, h + 15], [12, -1], [-15, -1]], { bevel: 3 }); s.limb(4, -5, 4.4, 9, -4, 4); }, { bias: -0.08 }); else { boots(S, 0, boot); skirt(S, cloth, h + 15, w, -1); }
  drawCast(S, id, 0, h, 1, { face: look });
  if (reach) sleeve(S, cloth, [[4, h + 13], [(4 + reach[0]) / 2 + 1, (h + 13 + reach[1]) / 2 + 2], reach], skin);
  S.pop();
}
/** Somebody in a shawl, sitting with their back to us. No face, so it can be whoever stayed. */
export function sitter(S, x, y, k, { ramp = 'russet', hair = 'wool' } = {}) {
  S.push(x, y, 0, k);
  S.part(ramp, (s) => { s.poly([[-9, -17], [9, -17], [15, -1], [-15, -1]], { bevel: 5 }); s.ball(0, -14, 10.4, 7); }, { bias: -0.12 }); S.part('mustard', (s) => s.poly([[-9.4, -18], [9.4, -18], [5, -10], [0, -5], [-5, -10]], { bevel: 2.4 }), { bias: -0.14 });
  for (const d of [-1, 1]) S.part('moss', (s) => s.poly([[d * 5, -26], [d * 12, -28.6], [d * 5.6, -22]], { bevel: 1.2 }), { bias: -0.14 });
  S.part(hair, (s) => { s.ball(0, -24.6, 6.8, 6.6); s.ball(0, -31.6, 3, 2.6); }, { bias: -0.12 }); for (const q of [-3, 0, 3]) S.line(q, -29.6, q * 1.4, -20.6, hair, 1, { over: true });
  S.pop();
}

/** The strip of names. pts: [x, y, half width]. */
export function paper(S, pts, { lines = true } = {}) {
  S.part('linen', (s) => s.chain(pts), { flat: 5 }); if (!lines) return;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [x, y, r] = pts[i], n = Math.max(1, Math.round(Math.hypot(x - ax, y - ay) / 5));
    for (let q = 0; q < n; q++) {
      const t = q / n, X = ax + (x - ax) * t, Y = ay + (y - ay) * t, end = r * (0.1 + ((q * 7 + i * 3) % 5) * 0.1); // a name to a line, some longer than others
      if (Math.abs(y - ay) > Math.abs(x - ax)) S.line(X - r * 0.55, Y, X + end, Y, 'ash', 3, { over: true }); else S.line(X, Y - r * 0.5, X, Y + end, 'ash', 3, { over: true });
    }
  }
}
const roll = (S, a, b) => { S.part('linen', (s) => s.limb(...a, 4, ...b, 4.4), { max: 5 }); for (let i = 1; i < 6; i++) { const t = i / 6, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; S.line(x - 1.6, y - 4, x + 1.6, y + 4, 'ash', 3, { over: true }); } };

/** Osk Underspan. pose: read, lean, knee, sit, asleep, rest (lying on his back). Twice the height of anyone, and never comfortable. */
export function osk(S, x, y, k, { face = 1, pose = 'read', closed = false, crown = true } = {}) {
  const up = pose === 'read' || pose === 'lean' || pose === 'rest', low = pose === 'asleep', look = { closed: closed || low || pose === 'rest', lid: 0.75, tilt: low ? 0.55 : pose === 'knee' ? 0.3 : pose === 'read' ? 0.16 : 0.1 };
  const [hx, hy] = up ? [4, -61] : low ? [13, -31] : pose === 'knee' ? [11, -40] : [6, -40];
  S.push(x, y, pose === 'lean' ? -0.13 * face : 0, k * face, k); if (pose === 'rest') S.push(30, -6, -1.52);
  if (up) {
    if (pose !== 'rest') S.part('shroud', (s) => s.poly([[-8, -46], [4, -46], [2, -2], [-34, 0], [-41, -3], [-24, -12]], { bevel: 5 }), { bias: -0.16 }); // the train
    boots(S, 0, 'ash', 2);
    S.part('shroud', (s) => s.poly([[-8, -48], [9, -48], [14, -2], [-14, -1]], { bevel: 5 })); for (const [a, b] of [[-5, -10], [-1, -4], [4, 3], [7, 10]]) S.line(a, -34, b, -3, 'shroud', 2, { over: true });
    S.part('ash', (s) => s.poly([[0, -44], [6, -44], [9, -3], [1, -3]], { bevel: 1.6 }), no);
    for (let v = -38; v < -5; v += 7) { for (let i = 0; i < 4; i++) S.line(2 + i * 1.3 - v * 0.02, v, 2 + i * 1.3 - v * 0.02, v + 3.6, 'gold', 4, { over: true }); S.line(1.6, v + 3, 7.6, v + 0.6, 'gold', 5, { over: true }); } // his tally, all the way down
  } else {
    S.part('shroud', (s) => s.poly([[-10, -18], [-22, -3], [-40, 0], [-20, 1], [-2, 0]], { bevel: 4 }), { bias: -0.18 });
    S.part('shroud', (s) => s.poly([[hx - 15, hy + 14], [hx + 3, hy + 14], [15, -12], [pose === 'knee' ? 19 : 29, -1], [-22, 0], [-15, -14]], { bevel: 5 })); for (const [a, b] of [[-8, -15], [-3, -5], [2, 7]]) S.line(a, -18, b, -2, 'shroud', 2, { over: true });
    S.part('shroud', (s) => s.chain(pose === 'knee' ? [[-2, -13, 6], [13, -15, 5.4], [15, -4, 4.6]] : [[-2, -10, 6.4], [15, -15, 5.6], [24, -4, 4.6]]), { bias: 0.05 }); S.part('ash', (s) => s.ball(pose === 'knee' ? 17 : 27, -1.8, 4.4, 2.2)); // one knee up under the robe
  }
  const c = [hx - 1, hy + 14], arm = (pts, hand) => S.part('shroud', (s) => s.chain(pts)).part('pale', hand);
  if (pose === 'read' || pose === 'lean') { roll(S, [c[0] + 9, c[1] + 11], [c[0] + 21, c[1] + 7]); arm([[c[0] + 4, c[1] + 2, 3.6], [c[0] + 9, c[1] + 11, 4.4]], (s) => { s.ball(c[0] + 25, c[1] + 6, 2.8, 2.4); for (const d of [-1.6, 0, 1.6]) s.limb(c[0] + 25, c[1] + 6 + d, 0.9, c[0] + 29, c[1] + 4.6 + d, 0.8); }); }
  S.uncrowned = !crown; drawCast(S, 'white_king', hx, hy, 1, { face: look }); S.uncrowned = false;
  if (pose === 'read') arm([[c[0] - 8, c[1] + 2, 3.4], [c[0] - 3, c[1] + 15, 4], [c[0] + 9, c[1] + 15, 4.6]], (s) => { s.ball(c[0] + 14, c[1] + 13, 2.6, 2.4); s.limb(c[0] + 14, c[1] + 12, 1, c[0] + 19, c[1] + 9, 0.8); }); // marking his place
  if (pose === 'lean') arm([[c[0] - 8, c[1] + 2, 3.4], [c[0] - 12, c[1] + 14, 4], [c[0] - 6, c[1] + 25, 4.8]], (s) => s.ball(c[0] - 5, c[1] + 30, 2.6, 3));
  if (pose === 'knee') arm([[c[0] + 2, c[1] + 4, 3.6], [c[0] + 12, c[1] + 12, 4], [c[0] + 19, -7, 4.8]], (s) => { s.ball(c[0] + 21, -4, 2.8, 2.2); s.limb(c[0] + 22, -4, 1.1, c[0] + 27, -0.6, 0.8); }); // following it with a finger
  if (pose === 'sit' || low) arm([[c[0] - 5, c[1] + 4, 3.6], [c[0] - 4, c[1] + 13, 4.2], [c[0] + 6, low ? -17 : -14, 4.8]], (s) => s.ball(c[0] + 11, low ? -17 : -13.4, 2.8, 2.2));
  if (pose === 'rest') { arm([[c[0] - 6, c[1] + 4, 3.4], [c[0] + 2, c[1] + 15, 3.8], [c[0] + 8, c[1] + 14, 4]], (s) => s.ball(c[0] + 11, c[1] + 13, 2.8, 2.2)); S.pop(); }
  S.pop();
}

/** His crown, set down. */
export const crownDown = (S, x, y, k) => S.at(x, y, 0.08, (s) => s.at(0, 5, 0, crownOf), k);

/** Linnet Rook in the coat that used to be red. pose: kneel, lie, up, or salute (half a beat late). */
export function rook(S, x, y, k, { pose = 'up', face = 1 } = {}) {
  const lie = pose === 'lie', kneel = pose === 'kneel', salute = pose === 'salute', up = pose === 'up' || salute, h = kneel ? -26 : -35, kick = lie ? 3 : 0;
  S.push(x, y, 0, k * face, k); if (lie) S.push(17, -6, -1.54);
  if (lie) S.part('turnip', (s) => s.chain([[-4, h + 14, 2.8], [-10, h + 17, 2.8], [-14, h + 11, 2.8]])).part('gold', (s) => s.ball(-14.4, h + 10, 2.8), { flat: 3, shade: false }).part('pale', (s) => { s.ball(-15, h + 7, 2.4); for (const d of [-1.6, 0, 1.6]) s.limb(-15 + d, h + 6, 0.8, -15.4 + d * 1.4, h + 3, 0.7); }); // one arm out in the snow
  S.part('dark', (s) => { if (kneel) { s.limb(0, -7, 4, 9, -3.4, 3.6); s.limb(4, -3, 3.4, -10, -2, 2.8); } else for (const d of [-3.6, 3.4]) { const t = d > 0 ? kick : 0; s.limb(d, -14, 3, d + t, -3, 2.6); s.ball(d + 2 + t, -1.8, 3.8, 2.2); } });
  S.part('turnip', (s) => s.poly([[-7, h + 14], [6, h + 14], [9, h + 27], [2, h + 26], [0, h + 28], [-9, h + 28]], { bevel: 2.4 })); S.line(0, h + 15, 0, h + 27, 'turnip', 1, { over: true }); S.part('leather', (s) => s.limb(-7, h + 20, 1.1, 6.6, h + 20, 1.1), no); S.part('gold', (s) => s.ball(0.6, h + 20, 1.3), no);
  S.nowick = lie; drawCast(S, 'linnet', 0, h, 1, { face: { lid: lie ? 0.25 : 0.5, smile: lie ? 0.35 : 0, browSlant: lie ? -0.6 : 0, tilt: kneel ? 0.32 : 0 } }); S.nowick = false;
  const arm = salute ? [[4, h + 13], [13, h + 11], [9, h + 1]] : up ? [[4, h + 13], [11, h + 17], [18, h + 14]] : kneel ? [[4, h + 13], [9, h + 19], [8, h + 24]] : [[4, h + 14], [7, h + 20], [3, h + 23]], [a, b] = arm[2]; // up: a hand held out to say not to help
  S.part('turnip', (s) => s.chain(arm.map(([p, q]) => [p, q, 2.7]))); S.part('gold', (s) => s.ball(a, b, 2.9), { flat: 3, shade: false }); S.part('pale', (s) => { s.ball(a + (salute ? -1.4 : up ? 3 : 0.6), b + (salute ? -3 : up ? -0.6 : 3), 2.4); if (up && !salute) for (const d of [-1.4, 0, 1.4]) s.limb(a + 3, b, 0.8, a + 5 + d * 0.3, b - 4, 0.7, 2); });
  if (lie) S.pop(); S.pop();
}
/** Her coat on the ground with nobody in it, laid as she lay. */
export function emptyCoat(S, x, y, k) {
  S.push(x, y, 0, k);
  S.part('turnip', (s) => s.poly([[-15, -2], [-13, -8], [-5, -10], [12, -9], [20, -5], [19, 1], [2, 2], [-12, 2]], { bevel: 3 }), { bias: -0.04 }); S.part('turnip', (s) => s.chain([[-9, -5, 3], [-5, 1, 2.8], [3, 4, 2.6]]));
  for (const pts of [[[-19, -7], [-13, -9], [-12, -3], [-17, -2]], [[-17, -1], [-11, -3], [-10, 2], [-15, 3]]]) S.part('turnip', (s) => s.poly(pts, { bevel: 1.4 }));
  S.line(-11, -3.6, 18, -2.6, 'turnip', 1, { over: true }).line(-2, -8, 0, -5, 'turnip', 1, { over: true }); S.part('gold', (s) => s.ball(3.6, 4.2, 2.6), { flat: 3, shade: false }); for (const q of [-7, -2, 3]) S.part('gold', (s) => s.ball(q, -5, 0.8), no);
  S.pop();
}
/** Snow lying along the top of something. */
export const settle = (S, spots) => S.part('shroud', (s) => { for (const [x, y, rx, ry = 2] of spots) s.ball(x, y, rx, ry); }, flat(5));
