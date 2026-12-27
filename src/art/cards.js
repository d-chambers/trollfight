// Tarot cards of our own design: 22 paintings of 48 x 80 logical pixels and a back. They are made like the portraits, from the same
// clay under the same lamp: half figures modelled on a relief (face/relief.js), lit from the upper left and brushed by face/paint.js,
// before a dark country. The frame here is a worn metal edge; name and rule text are set around it by the interface.
import { DETAIL as D } from '../core/draw.js';
import { skull, wolf, bat } from './face/beasts.js';
import { PAINTS } from './face/colours.js';
import { layBeard, layHair, plait } from './face/hair.js';
import { layHead, makeHead } from './face/head.js';
import { lady } from './face/pieces.js';
import { paint } from './face/paint.js';
import { Relief, clamp, mix, noise, smooth } from './face/relief.js';
import * as W from './face/wear.js';
import { Bitmap, hash2 } from './raster.js';

export const CARD = { w: 48, h: 80 };
const w = CARD.w * D, h = CARD.h * D, SIDE = (h - w) / 2, TAU = Math.PI * 2; // a relief is square: the card is its middle
const { sin, cos, abs, max, min, hypot } = Math, range = (n) => Array.from({ length: n }, (_, i) => i), both = [-1, 1];

// --- What lies behind. Each of these gives [ramp, step] for a pixel, or nothing where it is not --------------------------
/** A sky or a wall: brightest at `at`, dark at the edges. */
const air = (ramp, at = [60, 50], { low = 0.6, high = 4.2, reach = 74 } = {}) => (x, y) => [ramp, low + (high - low) * max(0, 1 - hypot(x - at[0], (y - at[1]) * 0.8) / reach)];
/** Sun or moon. `bite` [x, y] is the middle of the shadow over it. */
const disc = (cx, cy, r, ramp = 'bone', { step = 5.4, bite = null, spots = 2 } = {}) => (x, y) => {
  const d = hypot(x - cx, y - cy); if (d > r || (bite && hypot(x - bite[0], y - bite[1]) < r)) return null;
  return [ramp, step - 1.1 * (d / r) ** 3 - spots * smooth(0.5, 0.75, noise(x * 0.13, y * 0.13, 21)) - ((x - cx + y - cy) / r) * 0.5];
};
/** A ridge of land from height `y` on; `wild` is how much it goes up and down. */
const hills = (ramp, y0, wild = 8, seed = 1, step = 1.3) => (x, y) => { const top = y0 - wild * noise(x * 0.045, seed, seed) - wild * 0.3 * noise(x * 0.2, seed, 3); return y < top ? null : [ramp, step + (y < top + 1.6 ? 1.2 : 0) - (y - top) * 0.015]; };
const flock = (list) => (x, y) => { for (const [cx, cy, k] of list) { const a = abs(x - cx) / k, b = (y - cy) / k; if (a < 6 && abs(b + 1.6 * sin(min(a, 5.5) * 0.62) - 0.7) < 1.05 - a * 0.13) return ['night', 0.3]; if (a < 1 && abs(b) < 1.7) return ['night', 0.3]; } return null; };
const all = (...layers) => (x, y) => { for (const layer of layers) { const hit = layer(x, y); if (hit) return hit; } return ['night', 0]; };

function ground(behind, seed) {
  const b = new Bitmap(w, h, D);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [ramp, step] = behind(x, y), blot = noise(x * 0.06, y * 0.06, seed + 11) - 0.5, dab = noise((x + y) * 0.11, (x - y) * 0.27, seed + 12) - 0.5, edge = smooth(30, 62, abs(x - w / 2)) + smooth(52, 96, abs(y - h / 2));
    b.px[y * w + x] = PAINTS[ramp][clamp(Math.round(step + blot * 1.3 + dab * 1.5 - edge * 0.9), 0, 7)];
  }
  return b;
}
/** One piece of the picture on a relief of its own: `lay(relief)` returns strokes to paint over it. `x`, `y`: where its middle is. */
function layer(card, { x = w / 2, y = 54, scale = 22, seed = 3 }, lay) {
  const r = new Relief(h, { ox: SIDE + x, oy: y, scale }), strokes = lay(r) ?? [], done = paint(r, { strokes, seed });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * h + i + SIDE; if (r.part[k]) card.px[j * w + i] = done.px[k]; }
}
/** The lower edge sinks into the dark, and the rim of the card is a worn strip of metal. */
function finish(b, metal = 'bronze') {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, sink = smooth(0.74, 1.02, y / h) + 0.5 * smooth(36, 50, abs(x - w / 2)) + (noise((x + y) * 0.12, (x - y) * 0.3, 5) - 0.5) * 0.3, k = sink > 0.95 ? 0.42 : sink > 0.62 ? 0.62 : sink > 0.34 ? 0.82 : 1;
    if (k < 1) { const c = b.px[i]; b.px[i] = (0xff000000 | (((c >> 16) & 255) * k) << 16 | (((c >> 8) & 255) * k) << 8 | ((c & 255) * k)) >>> 0; }
    const e = min(x, y, w - 1 - x, h - 1 - y), corner = min(x, w - 1 - x) + min(y, h - 1 - y); if (corner < 3) { b.px[i] = 0; continue; }
    const cap = corner < 13, rim = e > 3 && !cap; if (e > 4 && corner > 13) continue; // a strip along the edges, and a plate over each corner
    if (e === 0 || corner === 3 || rim || corner === 13) { b.px[i] = PAINTS.night[e && corner > 3 ? 1 : 0]; continue; }
    const lit = (cap ? x + y < w : e === x || e === y) ? 0.7 : -0.7; b.px[i] = PAINTS[metal][clamp(Math.round((cap ? 2.6 : 1.9) + lit * 0.9 + (e === 2 ? 0.4 : 0) + (noise(x * 0.09, y * 0.09, 8) - 0.5) * 2 + (noise(x * 0.5, y * 0.5, 9) - 0.5) * 0.7), 1, 5)];
  }
  return b;
}

// --- People ------------------------------------------------------------------------------------------------------------
/** Head and what is on it, over the clothes in `body`. Heads look to the right of the picture for a `turn` above 0. */
function person(r, { turn = 0.4, nod = 0.05, tilt = 0, up = 0.12, skin = 'fair', face = {}, hair = null, beard = null, brows, iris = 'umber', lip, glow, body = [], top = [], head = null, seed = 5 }) {
  r.push().move(0, up, 0).rot('y', turn * 0.3); for (const lay of body) lay(r); r.pop();
  r.push().move(0, -0.5, 0).rot('z', tilt).rot('y', turn).rot('x', nod).move(0, 0.5, 0); let strokes = [];
  if (head) strokes = head(r, {}, seed) ?? [];
  else {
    const made = makeHead(face); strokes = layHead(r, made, { skin, brows: brows ?? hair?.[0] ?? beard?.[0] ?? 'chestnut', iris, lip, glow, beard: beard?.[0], seed }).strokes;
    if (hair) layHair(r, hair[0], { seed, ...hair[1] }); if (beard) layBeard(r, made, beard[0], { seed, ...beard[1] });
  }
  for (const lay of top) lay(r); r.pop(); return strokes;
}
/** A gown to the ground, with a belt; W.coat ends at the breast. */
const gown = (ramp, { edge = null, belt = null, wide = 0, front = null, kind = 'cloth', bias = 0 } = {}) => (r) => r.of(ramp, { kind, bias, mark: (a, t) => (belt && t > 0.37 && t < 0.42 ? { ramp: belt, add: 0.06 } : edge && ((!belt && abs(a) < 0.07) || t < 0.05) ? { ramp: edge, add: 0.05 } : front && abs(a) < 0.24 + t * 0.2 ? { ramp: front, add: 0 } : null) }).rings([[-1.28, 0.46, 0.26, -0.62], [-1.5, 0.84 + wide, 0.4, -0.8], [-1.8, 1.22 + wide, 0.56, -0.86], [-2.5, 1.18 + wide, 0.72, -0.8], [-3.4, 0.94 + wide, 0.66, -0.7], [-4.4, 1.3 + wide, 0.9, -0.9], [-7, 1.9 + wide, 1.3, -1.2]], { across: 72, down: 60, bump: (a, t) => 0.13 * smooth(0.1, 0.6, t) * (max(0, sin(a * 8 + noise(a * 2 + 9, t * 4, 2) * 4)) ** 2 - 0.4) });
/** A sleeve or bare arm through shoulder, elbow and wrist, and the hand at its end: `hold` is a fist, `open` shows the palm. */
function arm(r, ramp, [a, b, c], { k = 0.34, skin = 'fair', hand = 'hold', cuff = null, wide = 0, kind = 'cloth', lean = 0, size = 1 } = {}) {
  const dx = c[0] - b[0], dy = c[1] - b[1], dz = c[2] - b[2], l = hypot(dx, dy, dz), at = (q) => [c[0] + (dx / l) * q, c[1] + (dy / l) * q, c[2] + (dz / l) * q];
  if (hand) {
    const s = 0.24 * size, m = at(0.22 * size); r.of(skin, { kind: 'skin' }).lock([[...at(-0.2), s * 0.72], [...m, s * 0.8]], { flat: 1 }).ball(...m, s * 0.95, s, s * 0.8);
    const along = Math.atan2(dy, dx), X = cos(along), Y = sin(along);
    for (const i of range(4)) { // fingers: curled over what is held, or spread
      const q = (i - 1.5) * 0.52 * s, sx = -Y * q, sy = X * q, long = s * (i === 0 || i === 3 ? 1.9 : 2.3); r.of(skin, { kind: 'skin', bias: 0.03 - i * 0.015 });
      if (hand === 'hold') r.lock([[m[0] + sx * 1.7 + X * s * 0.5, m[1] + sy * 1.7 + Y * s * 0.5, m[2] + s * 0.5, s * 0.3], [m[0] + sx * 1.7 + X * s * 0.7, m[1] + sy * 1.7 + Y * s * 0.7, m[2] + s * 0.95, s * 0.3], [m[0] + sx * 1.7 - X * s * 0.3, m[1] + sy * 1.7 - Y * s * 0.3, m[2] + s * 1.05, s * 0.26]], { flat: 1 });
      else r.lock([[m[0] + sx * 1.4 + X * s * 0.6, m[1] + sy * 1.4 + Y * s * 0.6, m[2], s * 0.36], [m[0] + sx * 1.8 + X * long * 0.75, m[1] + sy * 1.8 + Y * long * 0.75, m[2] + 0.02, s * 0.33], [m[0] + sx * (2.1 + lean) + X * long * 1.1, m[1] + sy * (2.1 + lean) + Y * long * 1.1, m[2] + 0.08, s * 0.22]], { flat: 1 });
    }
    const t = hand === 'open' ? [1.6, 0.9] : [0.8, 1.1], d = X > 0 ? 1 : -1; r.of(skin, { kind: 'skin', bias: 0.04 }).lock([[m[0] + Y * s * 0.8 * d, m[1] - X * s * 0.8 * d, m[2] + s * 0.4, s * 0.34], [m[0] + Y * s * t[0] * d + X * s * t[1] * 0.6, m[1] - X * s * t[0] * d + Y * s * t[1] * 0.6, m[2] + s * 0.7, s * 0.26]], { flat: 1 });
  }
  r.of(ramp, { kind, mark: kind === 'cloth' ? (u, v) => ({ add: -0.16 * smooth(0.62, 0.8, noise(u * 1.4 + v * 7, v * 9, 4)) }) : null }).lock([[...a, k], [...b, k * 0.94], [...at(-0.1), k * (0.72 + wide)]], { flat: 0.9 });
  if (cuff) r.of(cuff, { kind: kind === 'metal' ? 'metal' : 'cloth', bias: 0.05 }).lock([[...at(-0.2), k * (0.74 + wide * 0.9)], [...at(-0.02), k * (0.76 + wide * 0.9)]], { flat: 0.7 });
}
const rod = (r, a, b, k = 0.07, ramp = 'leather', more = {}) => r.of(ramp, { kind: 'cloth', gloss: 0.2, mark: (u, v) => ({ add: 0.16 * (noise(v * 26, u, 7) - 0.5) }), ...more }).lock([[...a, k], [...b, k]], { flat: 1 });
/** A blade from hilt to point. */
const sword = (r, a, b, k = 0.12) => { const l = hypot(b[0] - a[0], b[1] - a[1]), X = (b[0] - a[0]) / l, Y = (b[1] - a[1]) / l; r.of('steel', { kind: 'metal', mark: (u) => (abs(u) < 0.22 ? { add: -0.24 } : { add: u < 0 ? 0.12 : -0.05 }) }).lock([[...a, k], [mix(a[0], b[0], 0.92), mix(a[1], b[1], 0.92), b[2], k * 0.8], [...b, 0.01]], { flat: 0.4 }); r.of('gold', { kind: 'metal' }).lock([[a[0] - Y * 0.5, a[1] + X * 0.5, a[2] + 0.05, 0.09], [a[0] + Y * 0.5, a[1] - X * 0.5, a[2] + 0.05, 0.09]], { flat: 1 }).ball(a[0] - X * 0.62, a[1] - Y * 0.62, a[2], 0.13); rod(r, [a[0] - X * 0.55, a[1] - Y * 0.55, a[2]], a, 0.075); };
const ring = (r, x, y, z, R, k, n = 40, squash = 1) => r.lock(range(n + 1).map((i) => { const a = (i / n) * TAU; return [x + sin(a) * R, y + cos(a) * R * squash, z, k]; }), { flat: 1 });
/** Fire: tongues around a bright heart. */
const flame = (r, x, y, z, k = 0.3, seed = 1) => { for (const [q, hue] of [[1, -0.3], [0.62, 0.12]]) { r.of('fire', { kind: 'glow', bias: hue, grain: 0 }); for (const i of range(3)) { const d = (i - 1) * 0.42 * k * q, tall = k * q * (i === 1 ? 2.3 : 1.4 + 0.5 * hash2(i, seed, 2)); r.lock([[x + d * 0.5, y - k * 0.2, z + 0.1 * (1 - q), k * 0.5 * q], [x + d, y + tall * 0.4, z + 0.1 * (1 - q), k * 0.42 * q], [x + d * 0.7 + 0.12 * k * (hash2(i, seed, 1) - 0.3), y + tall, z, 0.01]], { flat: 0.6, joined: true }); } } };
/** The raven of our house, sitting; `d` is where it looks. */
const raven = (r, x, y, z, k = 1, d = 1) => { r.push().move(x, y, z); const p = (a, b, c, q) => [a * k * d, b * k, c * k, q * k]; r.of('bone', { kind: 'cloth', bias: -0.25 }).lock([p(0.5, 0.46, 0.1, 0.1), p(0.72, 0.4, 0.1, 0.02)], { flat: 1 }); r.of('raven', { kind: 'feather', bias: 0.1 }); r.lock([p(-0.3, -0.15, -0.05, 0.16), p(-0.85, -0.5, -0.1, 0.12), p(-1.05, -0.62, -0.1, 0.03)], { flat: 0.4 }).lock([p(0.36, 0.5, 0, 0.19), p(0.1, 0.05, 0, 0.34), p(-0.35, -0.2, 0, 0.18)], { flat: 1 }).lock([p(0.1, 0.16, 0.24, 0.2), p(-0.25, -0.12, 0.26, 0.22), p(-0.75, -0.42, 0.1, 0.03)], { flat: 0.5 }); r.of('glow', { kind: 'glow' }).ball(0.42 * k * d, 0.54 * k, 0.18 * k, 0.045 * k); r.pop(); };

const OLD = { age: 1, hollow: 1, brow: 1.3, nose: 1.15, hook: 0.5, lid: 0.7, bag: 0.8, cheek: 1.25, thick: 1.4, stern: 0.5, smile: -0.5 };
const MAID = { ...lady, eye: 1.25, smile: -0.5, stern: 0.2, lid: 0.7 };
const FALL = { back: 0.8, out: 0.7, down: 0.3, long: 2.4, part: 0, r: 0.1, wave: 0.12, n: 140 };

// --- The cards: [what lies behind, one or more layers [place, lay]] ------------------------------------------------------
const CARDS = {
  fool: [all(disc(26, 28, 9, 'linen'), hills('dusk', 122, 26, 3, 1.6), air('sky', [70, 40])), [{ x: 56, y: 66, scale: 20 }, (r) => {
    rod(r, [1.3, -3.5, 1.1], [-2.2, -0.1, -0.9], 0.07); r.of('wine', { kind: 'cloth' }).ball(-1.75, -1.05, -0.8, 0.5, 0.56, 0.4).lock([[-1.75, -0.6, -0.6, 0.12], [-1.86, -0.3, -0.6, 0.16], [-2.05, -0.2, -0.6, 0.04]]); raven(r, -2.0, 0.42, -0.9, 0.85, 1);
    const s = person(r, { turn: 0.62, nod: -0.16, skin: 'fair', iris: 'azure', face: { snub: 0.5, nose: 1.15, stubble: 0.8, smile: 0.7, stern: -0.7, age: 0.4, hollow: 0.8 }, hair: ['dirty', { hat: 0.4, long: 0.9, out: 0.8, rough: 0.5, r: 0.09 }], body: [W.neck('weather'), gown('ochre', { edge: 'wine', belt: 'leather' }), W.scarf('wine')], top: [W.hat('umber', { high: 0.62, top: 0.5, brim: 1.35, bend: 0.1, ribbon: 'wine', wave: 0.12 }), W.feather('linen', { x: -0.66, d: -1, long: 1.1 })] });
    arm(r, 'ochre', [[-0.95, -1.8, 0.1], [-1.4, -3.1, 0.3], [-1.0, -4.3, 0.9]], { skin: 'fair', cuff: 'wine' }); arm(r, 'ochre', [[1.05, -1.75, 0.1], [1.5, -2.9, 0.4], [0.75, -2.72, 1.05]], { skin: 'fair', cuff: 'wine' }); return s;
  }]],
  magician: [all(air('chapel', [48, 40], { high: 3.6 })), [{ y: 66, scale: 21 }, (r) => {
    for (const i of range(7)) { const a = -1.25 + (i / 6) * 2.5; flame(r, sin(a) * 1.85, 0.1 + cos(a) * 1.95, -0.6, 0.17, i); }
    const s = person(r, { turn: 0.22, nod: 0.1, skin: 'tan', iris: 'ochre', face: { stern: 1, nose: 1.15, hook: 0.6, hollow: 1, brow: 1.3, thick: 1.2, long: 1.05 }, hair: ['raven', { back: 1.1, out: 0.4, long: 1.5, down: 0.1, line: 0.5 }], beard: ['raven', { full: 0.45, long: 0.6, point: 0.8, r: 0.07 }], body: [W.neck('tan'), gown('plum', { edge: 'gold', belt: 'gold' }), W.collar('crimson', { edge: 'gold', high: 0.5 })], top: [W.band('gold', { gem: 'crimson' })] });
    for (const d of both) { arm(r, 'plum', [[d * 1.05, -1.8, 0], [d * 1.45, -3.1, 0.5], [d * 1.18, -2.1, 1.15]], { skin: 'tan', hand: 'open', cuff: 'gold', wide: 0.3 }); } return s;
  }]],
  priestess: [all(disc(48, 44, 33, 'bone', { step: 4.6 }), air('sky', [48, 44], { high: 3.4 })), [{ y: 54, scale: 21 }, (r) => {
    const s = person(r, { turn: 0.12, nod: 0.24, skin: 'pale', iris: 'dusk', face: { ...MAID, open: 0.1, long: 1 }, hair: ['raven', { ...FALL, hat: 0.4 }], body: [W.neck('pale', 0.85), gown('dusk', { edge: 'linen', belt: 'steel' })], top: [W.hood('linen', { long: -2.2, edge: 'azure', face: 0.72 }), W.band('steel', { gem: 'azure', hi: 0.62, lo: 0.52, off: 0.16 })] });
    r.of('steel', { kind: 'metal' }).rings([[-2.62, 0.82, 1.55, 0.1], [-2.85, 0.76, 1.5, 0.15], [-3.12, 0.45, 1.25, 0.4], [-3.2, 0.1, 0.9, 0.7]], { across: 40, down: 14 }); r.of('bone', { kind: 'glow' }).ball(0, -2.62, 0.86, 0.74, 0.13, 0.6);
    for (const d of both) arm(r, 'dusk', [[d * 1.05, -1.8, 0], [d * 1.35, -3.3, 0.5], [d * 0.72, -3.05, 1.15]], { skin: 'pale', wide: 0.4, cuff: 'linen' }); return s;
  }]],
  empress: [all(disc(22, 46, 15, 'ochre', { step: 5.6, spots: 1 }), flock([[76, 26, 1.7], [62, 16, 1.2]]), hills('umber', 112, 12, 5, 1.8), air('dawn', [24, 48], { high: 4.6 })), [{ x: 50, y: 52, scale: 21 }, (r) => {
    const s = person(r, { turn: -0.4, nod: 0.05, skin: 'fair', iris: 'forest', face: { ...MAID, jaw: 1.02, stern: 0.45 }, hair: ['blond', { ...FALL, long: 1.1, hat: 0.66 }], body: [W.neck('fair', 0.9), gown('forest', { edge: 'gold', belt: 'gold' }), W.cloak('crimson', { from: 0.95, edge: 'gold', clasp: 'gold' })], top: [W.crown('gold', { n: 9, high: 0.42, hi: 0.86, lo: 0.6 })] });
    for (const d of both) { r.of('blond', { kind: 'hair', massy: 0.2 }); plait(r, [d * 0.72, -0.6, 0.1], [d * 0.8, -2.7, 0.75], 0.17, 9); }
    for (const i of range(34)) { const t = hash2(i, 1, 3), x = -0.95 + (t - 0.5) * 0.4, q = (hash2(i, 2, 3) - 0.5) * 2.1, H = -1.75 + hash2(i, 3, 3) * 0.8 - abs(q) * 0.24; r.of(i % 3 ? 'ochre' : 'sand', { kind: 'cloth', bias: 0.05 }).lock([[x - q * 0.2, -4.6, 1.2 + t * 0.2, 0.035], [x, -3.3, 1.3 + t * 0.2, 0.035], [x + q * 0.42, H - 0.45, 1.2 + t * 0.2, 0.04]]).lock([[x + q * 0.42, H - 0.5, 1.22 + t * 0.2, 0.06], [x + q * 0.5, H - 0.2, 1.22 + t * 0.2, 0.09], [x + q * 0.6, H + 0.16, 1.2 + t * 0.2, 0.01]]); }
    arm(r, 'forest', [[1.05, -1.85, 0], [1.3, -3.4, 0.6], [-0.35, -3.3, 1.6]], { cuff: 'gold', wide: 0.1 }); return s;
  }]],
  emperor: [(x, y) => { const a = min(abs(x - 14), abs(x - 82)); return a < 12 ? ['stone', 2.7 - (x % 82 > 14 ? 1 : 0) * 0.8 - a * 0.07 - ((a + 1) % 5 < 1.4 ? 1 : 0) + (y < 16 ? 0.6 : 0)] : ['blood', 0.8 + max(0, 1 - hypot(x - 48, y - 40) / 60) * 3]; }, [{ y: 52, scale: 22 }, (r) => {
    const s = person(r, { turn: 0.1, nod: 0.08, skin: 'weather', iris: 'steel', face: { ...OLD, wide: 1.08, jaw: 1.25, stern: 1.1 }, hair: ['silver', { back: 0.9, out: 0.6, long: 1.2, hat: 0.5 }], beard: ['silver', { full: 1, long: 0.95, r: 0.1, n: 130 }], body: [W.neck('weather', 1.3), gown('crimson', { belt: 'gold' }), W.plate('iron', { trim: 'gold' }), W.ruffOf('moor', { y: -1.35, gap: 0.5, long: 0.6 })], top: [W.kerchief('wine', { full: true, knot: 0, lo: 0.5 }), W.crown('gold', { n: 7, high: 0.5, gem: 'scarlet', hi: 0.86, lo: 0.52 })] });
    sword(r, [0, -3.25, 1.35], [0, -7, 1.4], 0.2); arm(r, 'iron', [[-1.35, -2.1, 0.1], [-1.5, -3.4, 0.5], [-0.35, -3.0, 1.45]], { kind: 'metal', skin: 'leather', cuff: 'gold' }); arm(r, 'iron', [[1.35, -2.1, 0.1], [1.5, -3.5, 0.5], [0.32, -2.8, 1.55]], { kind: 'metal', skin: 'leather', cuff: 'gold' }); return s;
  }]],
  hierophant: [(x, y) => { for (const cx of [17, 79]) { const a = abs(x - cx), top = 22; if (a < 10 && y > top + a * a * 0.17 && y < 116) return a < 8 && y > top + 3 + a * a * 0.2 ? (abs(x - cx) < 0.9 || (y - top) % 17 < 1.4 ? ['night', 0.6] : ['spirit', 3.6 - (y - top) * 0.018]) : ['stone', 1.2]; } return ['chapel', 1.2 + (y % 14 < 1 ? -0.6 : 0)]; }, [{ y: 60, scale: 21 }, (r) => {
    const s = person(r, { turn: 0.3, nod: 0.1, skin: 'sallow', iris: 'dusk', face: { ...OLD, long: 1.06, lid: 1 }, hair: ['white', { long: 1.1, hat: 0.4, out: 0.7 }], beard: ['white', { full: 0.85, long: 1.9, n: 140, wave: 0.2 }], body: [W.neck('sallow', 0.9), gown('linen', { belt: 'umber' }), W.cloak('forest', { from: 0.7, edge: 'gold' })], top: [W.mitre('linen', { high: 1.4 })] });
    rod(r, [-1.3, -5, 1.3], [-1.55, 1.4, -0.7], 0.07); r.of('gold', { kind: 'metal' }); r.lock([[-1.55, 1.35, -0.7, 0.09], [-1.68, 1.8, -0.7, 0.1], [-1.32, 2.12, -0.7, 0.1], [-1.02, 1.78, -0.7, 0.09], [-1.25, 1.55, -0.7, 0.05]], { flat: 1 });
    arm(r, 'forest', [[-1.05, -1.9, 0.1], [-1.5, -3.2, 0.5], [-1.38, -2.35, 1.05]], { skin: 'sallow', wide: 0.25, cuff: 'gold' }); arm(r, 'forest', [[1.05, -1.9, 0.1], [1.45, -3.3, 0.5], [1.22, -2.25, 1.1]], { skin: 'sallow', hand: 'open', wide: 0.3, cuff: 'gold' }); return s;
  }]],
  lovers: [all(disc(48, 40, 17, 'rose', { step: 5.2, spots: 1 }), hills('wine', 118, 14, 8, 1.4), air('blood', [48, 44], { high: 4.6 })), [{ x: 71, y: 60, scale: 20, seed: 4 }, (r) => person(r, { turn: -1.0, nod: 0.12, tilt: 0.06, iris: 'azure', face: { ...MAID, open: 0.6 }, hair: ['blond', FALL], body: [W.neck('fair', 0.85), gown('azure', { edge: 'linen' })] })], [{ x: 25, y: 52, scale: 21, seed: 6 }, (r) => {
    const s = person(r, { turn: 1.0, nod: 0.16, tilt: -0.05, skin: 'tan', iris: 'umber', face: { jaw: 1.1, nose: 1.1, stern: 0.1, open: 0.7, stubble: 0.5 }, hair: ['raven', { long: 0.8, back: 0.9, out: 0.4 }], body: [W.neck('tan', 1.1), gown('crimson', { belt: 'leather' })] });
    arm(r, 'crimson', [[0.7, -1.9, 0.5], [0.6, -3.6, 1.1], [1.25, -3.1, 1.5]], { skin: 'tan', cuff: 'gold' }); arm(r, 'azure', [[2.8, -2.6, 0.9], [2.4, -3.9, 1.3], [1.6, -3.3, 1.6]], { cuff: 'linen', k: 0.28 }); return s;
  }]],
  chariot: [all(disc(24, 26, 11, 'bone', { step: 4.6 }), hills('night', 104, 12, 4, 1.8), air('blood', [26, 34], { high: 4 })), [{ x: 47, y: 48, scale: 19 }, (r) => {
    rod(r, [-1.75, -4.4, 1.1], [-1.55, 1.9, 0.6], 0.07); r.of('steel', { kind: 'metal' }).lock([[-1.55, 1.8, 0.6, 0.16], [-1.54, 2.05, 0.6, 0.17], [-1.52, 2.6, 0.6, 0.01]], { flat: 0.6 });
    person(r, { turn: 0.35, nod: 0.05, body: [gown('night', { bias: 0.05 }), W.cloak('wine', { from: 0.9 }), W.plate('iron', { trim: 'bronze', spikes: 1 })], head: (q) => { W.greatHelm('iron', { trim: 'bronze', eyes: 'fire' })(q); W.horns('horn', { long: 1.25, thick: 0.19 })(q); } });
    arm(r, 'iron', [[-1.3, -2.0, 0.1], [-1.75, -3.0, 0.5], [-1.68, -2.3, 1.05]], { kind: 'metal', skin: 'leather', cuff: 'bronze' }); arm(r, 'iron', [[1.3, -2.1, 0.1], [1.5, -3.2, 0.5], [0.8, -3.1, 1.3]], { kind: 'metal', skin: 'leather', cuff: 'bronze' });
    r.of('crimson', { kind: 'cloth', gloss: 0.25, mark: (a, t) => (t < 0.09 || abs(abs(a) - 0.62) < 0.05 ? { ramp: 'bronze', add: 0.1 } : null) }).rings([[-3.3, 1.75, 1.35, -0.6], [-4.2, 1.7, 1.5, -0.6], [-5.4, 1.2, 1.3, -0.6]], { across: 60, down: 24, square: 2.6 });
    const X = 1.35, Y = -4.5, Z = 1.9; for (const i of range(8)) { const a = (i / 8) * TAU + 0.2; rod(r, [X, Y, Z], [X + sin(a) * 1.15, Y + cos(a) * 1.15, Z], 0.085); } r.of('iron', { kind: 'metal' }); ring(r, X, Y, Z, 1.32, 0.13); r.of('leather', { kind: 'cloth' }); ring(r, X, Y, Z + 0.02, 1.14, 0.11); r.of('bronze', { kind: 'metal' }).ball(X, Y, Z + 0.1, 0.27);
  }]],
  strength: [all(hills('umber', 128, 12, 9, 1.4), air('hearth', [30, 60], { high: 4.8 })), [{ y: 86, scale: 19 }, (r) => {
    r.of('stone', { kind: 'cloth', mark: (x, y) => ({ add: (noise(x * 5, y * 5, 6) - 0.5) * 0.3 - (abs(noise(x * 1.6, y * 1.6, 9) - 0.5) < 0.02 ? 0.25 : 0) }) }).clay([[0, 2.6, -0.1, 1.95, 0.9, 1.1], [0.35, 3.05, 0, 1.45, 0.75, 1], [-0.8, 2.35, 0.1, 1.05, 0.62, 0.9, 0.2]], { soft: 0.16, dent: (x, y) => 0.7 * noise(x * 1.1 + 3, y * 1.4, 5) + (abs(noise(x * 1.3, y * 1.3, 9) - 0.5) < 0.035 ? -0.12 : 0) });
    const s = person(r, { turn: 0.2, nod: 0.2, skin: 'weather', brows: 'auburn', face: { ...OLD, age: 0.5, wide: 1.1, jaw: 1.4, stern: 1.3, smile: -1.2, noseW: 1.3, hook: 0 }, beard: ['auburn', { full: 1, long: 0.45, r: 0.095, n: 130 }], body: [W.neck('weather', 1.5), (q) => q.of('weather', { kind: 'skin' }).rings([[-1.4, 0.7, 0.4, -0.7], [-1.75, 1.5, 0.65, -0.8], [-2.3, 1.55, 0.9, -0.8], [-3.2, 1.2, 0.75, -0.7], [-3.9, 1.1, 0.7, -0.7], [-6, 1.3, 0.8, -0.8]], { across: 60, down: 50, bump: (a, t) => { const x = abs(a); return 0.1 * Math.exp(-(((x - 0.45) / 0.36) ** 2) - ((t - 0.2) / 0.09) ** 2) - 0.07 * Math.exp(-((x / 0.09) ** 2)) + 0.05 * sin(t * 44) * smooth(0.32, 0.4, t) * smooth(0.7, 0.4, x); } }), (q) => q.of('leather', { kind: 'cloth' }).rings([[-3.3, 1.28, 0.86, -0.8], [-3.75, 1.26, 0.86, -0.8]], { across: 50, down: 6 })] });
    for (const d of both) arm(r, 'weather', [[d * 1.35, -1.75, 0], [d * 2.0, -0.2, 0.35], [d * 1.45, 1.4, 0.95]], { k: 0.44, kind: 'skin', skin: 'weather', cuff: 'leather', hand: 'open', size: 1.3 }); return s;
  }]],
  hermit: [all((x, y) => { const d = hypot(x - 22, y - 103); return d < 34 + 6 * noise(x * 0.2, y * 0.2, 2) ? ['hearth', 5.6 - d * 0.12] : null; }, hills('dusk', 126, 18, 12, 1.2), air('cellar', [22, 80], { high: 3.4, reach: 80 })), [{ x: 52, y: 52, scale: 21 }, (r) => {
    const s = person(r, { turn: -0.45, nod: 0.2, skin: 'sallow', iris: 'steel', face: OLD, beard: ['silver', { full: 1, long: 1.7, n: 140, wave: 0.2 }], brows: 'silver', body: [W.neck('sallow', 0.9), gown('night', { bias: 0.06, belt: 'leather' }), W.cloak('dusk', { from: 0.6 })], top: [W.hood('dusk', { face: 0.86, point: 1, long: -1.6, bias: 0 })] });
    rod(r, [1.45, -5, 1.3], [1.35, 1.2, 0.8], 0.08); arm(r, 'dusk', [[1.05, -1.9, 0], [1.55, -3.1, 0.6], [1.42, -2.3, 1.1]], { skin: 'sallow', wide: 0.3 }); arm(r, 'dusk', [[-1.05, -1.9, 0], [-1.35, -2.7, 0.9], [-1.4, -1.7, 1.35]], { skin: 'sallow', wide: 0.3 });
    r.of('iron', { kind: 'metal' }); ring(r, -1.42, -1.72, 1.6, 0.2, 0.05, 16); r.lock([[-1.75, -2.1, 1.6, 0.06], [-1.42, -1.88, 1.6, 0.16], [-1.09, -2.1, 1.6, 0.06]], { flat: 1 }); r.of('glow', { kind: 'glow', bias: 0.1 }).ball(-1.42, -2.45, 1.45, 0.3, 0.36, 0.2); r.of('iron', { kind: 'metal' }); for (const x of [-1.76, -1.42, -1.08]) r.lock([[x, -2.08, 1.72, 0.045], [x, -2.85, 1.72, 0.045]], { flat: 1 }); r.lock([[-1.8, -2.88, 1.7, 0.09], [-1.04, -2.88, 1.7, 0.09]], { flat: 1 }); return s;
  }]],
  fortune: [all(air('wood', [48, 70], { high: 3.8 })), [{ y: 80, scale: 21 }, (r) => {
    rod(r, [0, 0, -0.6], [-1.5, -5, -0.4], 0.2); rod(r, [0, 0, -0.6], [1.5, -5, -0.4], 0.2);
    for (const i of range(8)) { const a = (i / 8) * TAU + 0.12; rod(r, [0, 0, 0.1], [sin(a) * 1.6, cos(a) * 1.6, 0.1], 0.1, 'umber'); }
    r.of('wine', { kind: 'cloth', mark: (u, v) => { const X = sin(u * TAU) * sin(v * Math.PI), Y = cos(v * Math.PI), n = Math.floor((Math.atan2(X, Y) - 0.12 + TAU) / TAU * 8) % 4; return { ramp: ['wine', 'sand', 'dusk', 'olive'][n], add: 0.12 + (noise(X * 5, Y * 5, 4) - 0.5) * 0.3 }; } }).ball(0, 0, -0.1, 1.62, 1.62, 0.12);
    r.of('leather', { kind: 'cloth', gloss: 0.2, mark: (u, v) => ({ add: 0.18 * (noise(v * 60, u * 2, 7) - 0.5) - ((v * 40) % 5 < 0.12 ? 0.3 : 0) }) }); ring(r, 0, 0, 0.1, 1.72, 0.2); r.of('bronze', { kind: 'metal' }); ring(r, 0, 0, 0.16, 1.46, 0.07); r.ball(0, 0, 0.2, 0.42, 0.42, 0.3); r.of('gold', { kind: 'metal' }).ball(0, 0, 0.42, 0.18);
    raven(r, 0, 2.5, 0.2, 1, -1); arm(r, 'night', [[3, -4.4, 0.4], [2.5, -3.1, 0.9], [1.6, -1.85, 1.1]], { skin: 'bone', wide: 0.25, k: 0.45, size: 1.4 });
  }]],
  justice: [all(hills('sky', 116, 20, 14, 2.4), air('sky', [60, 40], { high: 4.6 })), [{ y: 60, scale: 20 }, (r) => {
    sword(r, [1.45, -1.9, 1.2], [1.6, 2.4, 0.9], 0.15);
    const s = person(r, { turn: 0.06, nod: 0.04, skin: 'pale', iris: 'azure', face: { ...MAID, stern: 0.7, jaw: 1.05 }, hair: ['silver', { ...FALL, hat: 0.4 }], body: [W.neck('pale', 0.9), gown('dusk', { edge: 'steel', belt: 'steel' }), W.plate('frostplate', { trim: 'steel', lames: 2 })], top: [W.helm('frostplate', { rim: 'steel', cheeks: false, ridge: true }), W.band('linen', { hi: 0.24, lo: -0.16, off: 0.14, kind: 'cloth' })] });
    arm(r, 'frostplate', [[1.25, -2, 0.1], [1.7, -3.2, 0.5], [1.46, -2.5, 1.1]], { kind: 'metal', skin: 'leather' }); arm(r, 'frostplate', [[-1.25, -2, 0.1], [-1.5, -3, 0.7], [-0.75, -2.05, 1.4]], { kind: 'metal', skin: 'leather' });
    r.of('gold', { kind: 'metal', bias: 0.04 }).lock([[-0.75, -1.65, 1.6, 0.05], [-0.75, -2.5, 1.7, 0.06]], { flat: 1 }).lock([[-1.62, -2.62, 1.7, 0.06], [-0.75, -2.42, 1.75, 0.09], [0.35, -2.8, 1.7, 0.06]], { flat: 1 });
    for (const [x, y] of [[-1.62, -2.62], [0.35, -2.8]]) { r.of('gold', { kind: 'metal' }); for (const d of both) r.lock([[x, y, 1.7, 0.025], [x + d * 0.42, y - 1.1, 1.7, 0.025]], { flat: 1 }); r.push().move(x, 0, 0).rings([[y - 1.08, 0.5, 2.1, 1.4], [y - 1.24, 0.42, 2.05, 1.45], [y - 1.42, 0.08, 1.8, 1.6]], { across: 24, down: 8 }).pop(); } return s;
  }]],
  hanged_man: [(x, y) => ['cellar', 1 + max(0, 1 - hypot(x - 40, y - 100) / 80) * 2.6 - (y % 18 < 1.2 || (x + (Math.floor(y / 18) % 2) * 14) % 28 < 1.2 ? 1.1 : 0)], [{ y: 112, scale: 19 }, (r) => {
    rod(r, [-3, 5.55, -0.3], [3, 5.6, -0.3], 0.22, 'umber'); r.of('sand', { kind: 'cloth', mark: (u, v) => ({ add: sin(v * 60 + u * 3) > 0.2 ? 0.05 : -0.16 }) }).lock([[0, 5.7, 0.1, 0.1], [0, 4.6, 0.2, 0.1]], { flat: 1 }); for (const k of [0, 1, 2]) r.lock([[-0.3, 4.5 - k * 0.14, 0.45, 0.09], [0, 4.44 - k * 0.14, 0.6, 0.09], [0.3, 4.5 - k * 0.14, 0.45, 0.09]], { flat: 1 });
    r.push().rot('z', Math.PI);
    const s = person(r, { turn: 0.25, nod: -0.05, skin: 'fair', iris: 'steel', face: { open: 0.1, hollow: 1, stubble: 1, stern: 0.3, smile: -0.8, age: 0.5, cheek: 1.2 }, hair: ['chestnut', { long: 0.5, down: -0.4, back: 0.2, out: 0.3, lift: 0.4, rough: 0.6, r: 0.08, under: 0.3 }], body: [W.neck('weather'), (q) => q.of('olive', { kind: 'cloth', mark: (a, t) => (t > 0.72 && t < 0.82 ? { ramp: 'leather', add: 0.05 } : null) }).rings([[-1.28, 0.46, 0.26, -0.62], [-1.5, 0.84, 0.4, -0.8], [-1.8, 1.12, 0.56, -0.86], [-2.6, 1.0, 0.68, -0.8], [-3.2, 0.82, 0.62, -0.7], [-3.75, 0.95, 0.7, -0.75]], { across: 60, down: 40, bump: (a, t) => 0.08 * sin(a * 9 + t * 3) * t })] });
    r.pop(); return s;
  }], [{ y: 112, scale: 19 }, (r) => { // the legs lie before the gown, bound at the ankles; the arms hang
    for (const d of both) { r.of('umber', { kind: 'cloth', bias: -0.02 }).lock([[d * 0.42, 3.1, 0.1, 0.42], [d * 0.34, 3.7, 0.35, 0.36], [d * 0.18, 4.35, 0.5, 0.25]], { flat: 0.9 }); r.of('leather', { kind: 'cloth' }).lock([[d * 0.17, 4.1, 0.75, 0.27], [d * 0.17, 4.75, 0.7, 0.24], [d * 0.24, 4.95, 0.95, 0.16]], { flat: 0.95 }); arm(r, 'olive', [[d * 1.05, 1.75, 0.2], [d * 1.5, 0.3, 0.5], [d * 1.25, -1.0, 0.6]], { skin: 'weather', hand: 'open', cuff: 'leather' }); }
    r.of('sand', { kind: 'cloth', bias: 0.05 }); for (const k of [0, 1, 2]) r.lock([[-0.42, 4.3 + k * 0.15, 0.95, 0.08], [0, 4.24 + k * 0.15, 1.05, 0.08], [0.42, 4.3 + k * 0.15, 0.95, 0.08]], { flat: 1 }); r.lock([[0, 4.5, 1, 0.09], [0, 5.8, 0.3, 0.09]], { flat: 1 });
  }]],
  death: [all(disc(28, 44, 22, 'blood', { step: 5.4, spots: 1 }), flock([[78, 34, 1.4]]), hills('night', 116, 10, 7, 1.6), air('blood', [30, 44], { high: 3.6 })), [{ x: 50, y: 62, scale: 22 }, (r) => {
    rod(r, [-1.15, -5, 1.4], [-1.5, 2.0, 0.7], 0.08); r.of('steel', { kind: 'metal', mark: (u) => (u > 0.1 ? { add: 0.12 } : { add: -0.12 }) }).lock([[-1.62, 1.95, 0.75, 0.1], [-1.1, 2.3, 0.8, 0.22], [-0.1, 2.4, 0.8, 0.24], [0.9, 2.05, 0.75, 0.18], [1.65, 1.3, 0.7, 0.01]], { flat: 0.35 });
    const s = person(r, { turn: 0.3, nod: 0.14, head: skull({ jaw: 0.04 }), body: [gown('night', { bias: 0.05, belt: 'iron' }), W.cloak('night', { from: 0.5, bias: 0.05 })], top: [W.hood('night', { face: 0.95, point: 1, long: -1.7, bias: 0.07 })] });
    arm(r, 'night', [[-1.05, -1.9, 0.1], [-1.55, -3.2, 0.6], [-1.26, -2.4, 1.25]], { skin: 'bone', wide: 0.45, k: 0.38 }); arm(r, 'night', [[1.05, -1.9, 0.1], [1.4, -3.5, 0.6], [-0.95, -3.6, 1.5]], { skin: 'bone', wide: 0.45, k: 0.38 }); return s;
  }]],
  temperance: [all(hills('dusk', 134, 4, 6, 1.8), air('dawn', [48, 42], { high: 4.8 })), [{ y: 56, scale: 20 }, (r) => {
    const s = person(r, { turn: -0.25, nod: 0.24, tilt: 0.08, skin: 'fair', iris: 'azure', face: { ...MAID, open: 0.45, stern: -0.2 }, hair: ['auburn', { ...FALL, long: 1.6, rough: 0.1 }], body: [W.wingsBack('white', { dark: 'silver', high: 1.0, long: 2.4, y: -1.1 }), W.neck('fair', 0.85), gown('linen', { edge: 'azure', belt: 'gold' })], top: [W.halo('glow', { y: 1.5 })] });
    for (const i of range(2)) { const q = (i - 0.5) * 0.1; r.of('spirit', { kind: 'cloth', bias: -0.04 - i * 0.1 }).lock([[0.95, -2.02 + q * 0.4, 1.6, 0.07], [0.42, -2.12 + q, 1.65, 0.08], [0.02 + q, -2.75, 1.65, 0.075], [-0.12 + q * 1.4, -3.9, 1.6, 0.06]], { flat: 0.9 }); }
    for (const [x, y, t] of [[1.2, -1.95, 1.15], [-0.14, -3.72, -0.05]]) { r.push().move(x, y, 1.6).rot('z', t).grow(1.35); r.of('gold', { kind: 'metal' }).rings([[0.2, 0.36, 0.3, -0.3], [0, 0.34, 0.3, -0.3], [-0.3, 0.12, 0.12, -0.12], [-0.5, 0.08, 0.08, -0.08], [-0.6, 0.28, 0.2, -0.2]], { across: 24, down: 20 }); r.pop(); }
    arm(r, 'linen', [[1.0, -1.85, 0.1], [1.85, -3.1, 0.6], [1.62, -2.5, 1.45]], { wide: 0.2 }); arm(r, 'linen', [[-1.0, -1.85, 0.1], [-1.5, -3.2, 0.6], [-0.6, -4.0, 1.5]], { wide: 0.2 }); return s;
  }]],
  devil: [all(air('blood', [48, 60], { high: 4.2 })), [{ y: 56, scale: 21 }, (r) => {
    bat('crimson', { bone: 'demon', high: 1.7, far: 2.1, y: -1.3 })(r);
    const s = person(r, { turn: 0.14, nod: 0.16, skin: 'demon', glow: 'glow', brows: 'night', face: { ...OLD, age: 0.6, stern: 1.6, smile: 0.9, wide: 1.05, jaw: 1.2, pointed: 1, ears: 1.3, nose: 1.2, hook: 1, arch: 1 }, hair: ['raven', { back: 1.2, long: 1.1, line: 0.4, out: 0.3 }], beard: ['raven', { full: 0.25, long: 0.75, point: 0.9 }], body: [W.neck('demon', 1.4), gown('night', { bias: 0.05, edge: 'bronze', belt: 'bronze' })], top: [W.horns('horn', { long: 1.35, thick: 0.22, y: 0.66, curl: 0.5 })] });
    for (const d of both) arm(r, 'night', [[d * 1.05, -1.9, 0.1], [d * 1.75, -2.7, 0.6], [d * 1.05, -2.75, 1.4]], { skin: 'demon', hand: 'open', wide: 0.3, cuff: 'bronze', lean: 0.4, size: 1.2 }); return s;
  }], [{ y: 133, scale: 21 }, (r) => { // whom he leads: little people on strings
    for (const [x, ramp, d] of [[-1.35, 'steel', 1], [0, 'linen', 1], [1.35, 'umber', -1]]) { r.of(ramp, { kind: ramp === 'steel' ? 'metal' : 'cloth' }).lock([[x, 0, 0, 0.17], [x, -0.45, 0, 0.27], [x, -1.2, 0, 0.36]], { flat: 0.9 }).ball(x, 0.3, 0.05, 0.19, 0.22, 0.19); if (ramp !== 'steel') r.of('fair', { kind: 'skin' }).ball(x + d * 0.04, 0.26, 0.12, 0.14, 0.17, 0.14); r.of(ramp, { kind: 'cloth' }).lock([[x - 0.2, -0.1, 0.1, 0.09], [x - 0.42, 0.16, 0.12, 0.07], [x - 0.36, 0.42, 0.12, 0.06]]).lock([[x + 0.2, -0.1, 0.1, 0.09], [x + 0.44, 0.1, 0.12, 0.07], [x + 0.4, 0.38, 0.12, 0.06]]); }
    r.of('linen', { kind: 'cloth', bias: 0.1 }); for (const [x, X] of [[-1.71, -1.1], [-0.95, -0.98], [-0.36, -0.86], [0.4, 0.86], [0.99, 0.98], [1.75, 1.1]]) r.lock([[x, 0.4, 0.1, 0.02], [X, 1.0, 0.1, 0.02]], { flat: 1 });
  }]],
  tower: [all(hills('night', 138, 14, 10, 1.4), air('chapel', [66, 34], { high: 4.6 })), [{ x: 44, y: 80, scale: 20 }, (r) => {
    const brick = (a, t) => { const row = Math.floor(t * 17), u = (((a * 3.1 + (row & 1) * 0.5) % 1) + 1) % 1; return (t * 17) % 1 < 0.14 || u < 0.09 ? { add: -0.2 } : { add: (hash2(row, Math.floor(a * 3.1 + (row & 1) * 0.5), 3) - 0.5) * 0.2 }; };
    const jag = (a) => 0.35 * sin(a * 3 + 1) + 0.25 * sin(a * 7), stone = (rows, top) => r.of('stone', { kind: 'cloth', mark: (a, t) => (abs(a + 0.35) < 0.13 && t > 0.3 && t < 0.42 ? { ramp: 'fire', set: 0.42 } : abs(a + 0.35) < 0.2 && t > 0.27 && t < 0.44 ? { add: -0.3 } : brick(a, t)) }).sheet(70, 50, (s, t) => { const a = s * TAU, R = mix(rows[0][1], rows[1][1], t); return [sin(a) * R, mix(rows[0][0] + (top ? jag(a) : 0), rows[1][0], t), cos(a) * R]; }, { round: true, uv: (s, t) => [s > 0.5 ? (s - 1) * TAU : s * TAU, t] });
    stone([[0.4, 1.15], [-4.4, 1.55]], true);
    for (const i of range(9)) flame(r, -0.9 + (i % 5) * 0.45, 0.35 + 0.2 * (i % 2), 0.3 + (i % 3) * 0.2, 0.5, i);
    r.push().move(0.75, 1.55, 0.2).rot('z', -0.5); r.of('stone', { kind: 'cloth', mark: brick }).sheet(60, 24, (s, t) => { const a = s * TAU, R = t < 0.3 ? 1.35 : 1.1; return [sin(a) * R, mix(1.05, -0.45 + 0.3 * sin(a * 4), t), cos(a) * R]; }, { round: true, uv: (s, t) => [s * TAU, t * 0.4] }); for (const i of range(9)) { const a = (i / 9) * TAU; r.of('stone', { kind: 'cloth' }).lock([[sin(a) * 1.2, 1.0, cos(a) * 1.2, 0.2], [sin(a) * 1.2, 1.35, cos(a) * 1.2, 0.2]], { flat: 0.8 }); } r.pop();
    for (const [x, y, k] of [[-1.5, 0.2, 0.22], [-1.75, -1.1, 0.16], [1.7, -0.6, 0.26], [2.0, -1.7, 0.17], [1.75, -2.6, 0.13], [-1.8, -2.2, 0.12]]) r.of('stone', { kind: 'cloth' }).clay([[x, y, 0.9, k, k * 0.8, k, x], [x + k * 0.5, y + k * 0.4, 0.9, k * 0.7, k * 0.7, k]], { soft: 0.02 });
    r.of('wine', { kind: 'cloth' }).lock([[-1.35, -1.55, 1.2, 0.14], [-1.3, -1.95, 1.2, 0.18]], { flat: 1 }); r.of('fair', { kind: 'skin' }).ball(-1.27, -2.22, 1.2, 0.12, 0.14); r.lock([[-1.42, -1.95, 1.2, 0.07], [-1.75, -2.35, 1.2, 0.05]]).lock([[-1.15, -1.95, 1.2, 0.07], [-0.9, -2.4, 1.2, 0.05]]); r.of('umber', { kind: 'cloth' }).lock([[-1.4, -1.5, 1.2, 0.09], [-1.65, -1.0, 1.2, 0.07]]).lock([[-1.3, -1.5, 1.2, 0.09], [-1.1, -1.05, 1.2, 0.07]]);
    r.of('glow', { kind: 'glow', bias: 0.3, grain: 0 }).lock([[1.9, 4.1, 1.5, 0.1], [1.35, 3.25, 1.5, 0.09], [1.75, 3.1, 1.5, 0.09], [1.05, 2.3, 1.5, 0.08], [1.4, 2.2, 1.5, 0.08], [0.55, 1.1, 1.5, 0.06], [0.75, 1.0, 1.5, 0.05], [0.2, 0.3, 1.5, 0.02]], { flat: 0.3 });
  }]],
  star: [all(hills('dusk', 124, 12, 15, 1.4), (x, y) => (hash2(x, y, 31) > 0.9965 ? ['bone', 5] : null), air('sky', [28, 34], { high: 4.6, reach: 66 })), [{ x: 54, y: 72, scale: 21 }, (r) => {
    const s = person(r, { turn: -0.5, nod: -0.22, skin: 'pale', iris: 'azure', face: { ...MAID, eye: 1.4, stern: -0.6, smile: -0.2 }, hair: ['blond', { ...FALL, long: 3, wave: 0.25 }], body: [W.neck('pale', 0.85), gown('azure', { edge: 'linen', belt: 'steel' })] });
    const X = -1.2, Y = 1.75, Z = 0.9; for (const i of range(16)) { const a = (i / 16) * TAU, long = i % 4 === 0 ? 1.35 : i % 2 === 0 ? 0.75 : 0.42; r.of('bone', { kind: 'glow', bias: i % 4 ? 0 : 0.15, grain: 0 }).lock([[X, Y, Z, 0.17], [X + sin(a) * long, Y + cos(a) * long, Z, 0.01]], { flat: 0.4, joined: true }); } r.of('white', { kind: 'glow', bias: 0.3, grain: 0 }).ball(X, Y, Z + 0.1, 0.24);
    arm(r, 'azure', [[-1.0, -1.85, 0.1], [-1.75, -2.6, 0.8], [-1.5, -1.0, 1.3]], { skin: 'pale', hand: 'open', wide: 0.3, cuff: 'linen' }); arm(r, 'azure', [[1.0, -1.85, 0.1], [1.2, -3.3, 0.7], [0.1, -2.6, 1.3]], { skin: 'pale', hand: 'open', wide: 0.3, cuff: 'linen' }); return s;
  }]],
  moon: [all(disc(38, 46, 32, 'bone', { step: 5, bite: [56, 40], spots: 1.6 }), flock([[74, 100, 1.5], [82, 88, 1.1]]), hills('night', 134, 16, 11, 1.7), air('sky', [36, 48], { high: 3.8 })), [{ x: 58, y: 92, scale: 24 }, (r) => {
    r.push().rot('y', 0); const s = person(r, { turn: -1.05, nod: -0.62, head: wolf({ ramp: 'ashen', belly: 'silver', open: 0.75, mane: 'dusk' }) }); r.pop(); return s;
  }]],
  sun: [(x, y) => { const a = Math.atan2(y - 66, x - 48), d = hypot(x - 48, y - 66); return y > 134 - 5 * noise(x * 0.08, 1, 4) ? ['umber', 1.3] : ['ochre', 1.3 + (sin(a * 16) > 0.1 ? 1.1 : 0) + max(0, 1 - d / 70) * 1.8]; }, [{ y: 66, scale: 21 }, (r) => {
    for (const i of range(20)) { const a = (i / 20) * TAU, long = i % 2 ? 1.75 : 2.15, bend = i % 2 ? 0.16 : 0; r.of('gold', { kind: 'metal', bias: i % 2 ? -0.05 : 0.03 }).lock([[sin(a) * 0.9, 0.02 + cos(a) * 0.98, -0.5, 0.22], [sin(a + bend) * 1.4, 0.02 + cos(a + bend) * 1.45, -0.5, 0.17], [sin(a - bend * 0.5) * long, 0.02 + cos(a - bend * 0.5) * long, -0.5, 0.01]], { flat: 0.7 }); }
    r.of('gold', { kind: 'metal' }).ball(0, 0.02, -0.62, 1.12, 1.16, 0.5); r.of('gold', { kind: 'metal', bias: 0.04 }); ring(r, 0, 0.02, -0.12, 0.98, 0.09);
    return person(r, { turn: 0.04, nod: 0.02, skin: 'gold', brows: 'bronze', lip: 'bronze', face: { open: 0.1, ears: 0, wide: 1.14, long: 0.88, stern: 0.6, smile: -0.4, fat: 0.4, nose: 1.1, noseW: 1.1, age: 0.4, eye: 1.2, lips: 1.3 } });
  }], [{ y: 142, scale: 21, seed: 9 }, (r) => { for (const [x, y, k] of [[-1.5, 0.1, 0.5], [0.05, -0.15, 0.58], [1.55, 0.12, 0.48]]) { rod(r, [x, y, 0], [x * 1.05, -2, 0], 0.07, 'forest'); for (const i of range(15)) { const a = (i / 15) * TAU; r.of('ochre', { kind: 'feather', bias: 0.05 }).lock([[x + sin(a) * k * 0.5, y + cos(a) * k * 0.5, 0.1, 0.07], [x + sin(a) * k * 0.8, y + cos(a) * k * 0.8, 0.12, 0.1], [x + sin(a) * k * 1.15, y + cos(a) * k * 1.15, 0.05, 0.01]], { flat: 0.4 }); } r.of('umber', { kind: 'cloth', mark: (u, v) => ({ add: (noise(u * 30, v * 30, 2) - 0.5) * 0.4 }) }).ball(x, y, 0.1, k * 0.55, k * 0.55, 0.2); } }]],
  judgement: [all(hills('night', 128, 8, 13, 1.7), air('dusk', [52, 34], { high: 5 })), [{ x: 54, y: 46, scale: 17 }, (r) => {
    const s = person(r, { turn: -0.6, nod: 0.1, skin: 'fair', iris: 'azure', face: { stern: 0.5, open: 0.7, nose: 1.05, jaw: 1.02 }, hair: ['blond', { long: 1.1, out: 0.6, back: 0.6, wave: 0.2 }], body: [W.wingsBack('white', { dark: 'silver', high: 1.5, long: 2.6, y: -1.0, far: 2.4 }), W.neck('fair', 0.95), gown('linen', { edge: 'gold', belt: 'gold' }), W.plate('gold', { pads: 1, lames: 1, gorget: false })], top: [W.halo('glow', { y: 1.45 })] });
    r.of('gold', { kind: 'metal' }).lock([[-0.55, -0.62, 0.95, 0.07], [-1.3, -1.0, 1.4, 0.1], [-1.9, -1.35, 1.5, 0.17], [-2.3, -1.6, 1.5, 0.34], [-2.5, -1.75, 1.5, 0.52]], { flat: 0.9 }); r.of('night', { kind: 'cloth' }).ball(-2.56, -1.78, 1.85, 0.26, 0.42, 0.2, -0.5);
    arm(r, 'linen', [[-1.1, -1.95, 0.2], [-1.5, -2.6, 0.9], [-1.25, -1.45, 1.6]], { cuff: 'gold' }); arm(r, 'linen', [[1.1, -1.95, 0.2], [1.3, -3.1, 0.7], [-0.4, -2.1, 1.4]], { cuff: 'gold' }); return s;
  }], [{ y: 142, scale: 21, seed: 8 }, (r) => { for (const [x, y, d, ramp] of [[-1.7, 0.7, 0.1, 'spirit'], [-0.75, 1.15, -0.15, 'bone'], [0.2, 0.55, 0.2, 'spirit'], [1.0, 1.25, -0.1, 'ashen'], [1.8, 0.6, 0.12, 'bone']]) arm(r, ramp, [[x - d, -2, 0], [x + d, -0.7, 0.1], [x, y, 0.2]], { k: 0.17, kind: 'skin', skin: ramp, hand: 'open', size: 1.2 }); }]],
  world: [all((x, y) => (hash2(x, y, 33) > 0.996 ? ['bone', 4.6] : null), air('cellar', [40, 60], { high: 3.8 })), [{ y: 70, scale: 21 }, (r) => {
    for (const i of range(30)) { const a = (i / 30) * TAU, A = a + 0.34, B = a + 0.62, k = i % 2; r.of('raven', { kind: 'feather', bias: 0.2 }).lock([[sin(a) * 1.55, cos(a) * 1.55, -0.3 + k * 0.1, 0.12], [sin(A) * (1.72 + k * 0.1), cos(A) * (1.72 + k * 0.1), -0.25 + k * 0.1, 0.21], [sin(B) * (1.94 + k * 0.2), cos(B) * (1.94 + k * 0.2), -0.3 + k * 0.1, 0.03]], { flat: 0.4 }); }
    r.push().rot('z', -0.35).rot('x', 0.25); r.of('blueScale', { kind: 'cloth', gloss: 0.35, mark: (u, v) => { const a = u * TAU, land = noise(cos(a) * 1.6 + 5, sin(a) * 1.6 + v * 4.2, 23) + 0.35 * noise(a * 3, v * 14, 4); return land > 0.6 ? { ramp: land > 0.82 ? 'umber' : 'olive', add: 0.06 } : land > 0.56 ? { add: -0.14 } : v < 0.1 || v > 0.92 ? { ramp: 'white', add: 0 } : null; } }).ball(0, 0, 0, 1.36); r.pop();
    for (const d of both) arm(r, 'night', [[d * 0.9, -5, 0.2], [d * 1.05, -3.3, 0.5], [d * 0.92, -1.65, 1.0]], { skin: 'pale', hand: 'open', wide: 0.3, k: 0.4, cuff: 'gold', lean: 0.3, size: 1.4 });
  }]],
};
export const CARD_IDS = Object.keys(CARDS);

/** The back: the raven on a tarnished moon, over dark cloth with a worn lattice. */
const BACK = [(x, y) => { const a = (x + y) % 16, b = (x - y + 160) % 16, line = a < 1.6 || b < 1.6, knot = (a < 3 || a > 14.6) && (b < 3 || b > 14.6); return knot ? ['bronze', 2.6] : ['plum', line ? 2.6 : 1.1]; }, [{ y: 80, scale: 21 }, (r) => {
  r.of('bronze', { kind: 'metal' }); ring(r, 0, 0, 0, 1.75, 0.16); r.of('linen', { kind: 'cloth', bias: -0.1, mark: (u, v) => ({ add: -0.22 * smooth(0.45, 0.7, noise(sin(u * TAU) * v * 5 + 9, cos(u * TAU) * v * 5 + 9, 3)) }) }).ball(0, 0, -0.1, 1.66, 1.66, 0.2);
  for (const d of both) for (const i of range(7)) { const t = i / 6; r.of('raven', { kind: 'feather', bias: 0.12 }).lock([[d * 0.18, 0.2 - t * 0.1, 0.3, 0.13], [d * (0.75 + 0.1 * sin(t * 3)), 0.62 - t * 0.75, 0.3 + t * 0.02, 0.16], [d * (1.5 - t * 0.85), 0.75 - t * 1.65, 0.3, 0.03]], { flat: 0.3 }); }
  for (const i of range(5)) r.of('raven', { kind: 'feather', bias: 0.08 }).lock([[(i - 2) * 0.06, -0.3, 0.32, 0.1], [(i - 2) * 0.15, -0.9, 0.32, 0.12], [(i - 2) * 0.22, -1.25, 0.3, 0.04]], { flat: 0.3 });
  r.of('raven', { kind: 'feather', bias: 0.14 }).lock([[0.02, 0.72, 0.5, 0.2], [0, 0.3, 0.42, 0.28], [0, -0.45, 0.4, 0.15]], { flat: 0.9 }); r.of('bone', { kind: 'cloth' }).lock([[0.16, 0.78, 0.55, 0.1], [0.46, 0.68, 0.55, 0.01]], { flat: 1 }); r.of('glow', { kind: 'glow' }).ball(0.1, 0.8, 0.72, 0.045);
  r.of('gold', { kind: 'metal' }); for (const i of range(3)) r.lock([[(i - 1) * 0.12, 0.94, 0.55, 0.06], [(i - 1) * 0.2, 1.24, 0.55, 0.01]], { flat: 1 });
}]];

/** @param {string} id a card id, or `card_back` */
export function renderCard(id) {
  const card = id === 'card_back' ? BACK : CARDS[id]; if (!card) return null;
  const [behind, ...layers] = card, seed = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 97, 7), bmp = ground(behind, seed);
  for (const [place, lay] of layers) layer(bmp, { seed, ...place }, lay);
  return { bmp: finish(bmp), ax: 0, ay: 0 };
}
