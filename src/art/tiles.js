// 16x16 map tiles. Every terrain is painted over the theme's ground, so its edge can meet any neighbour: `mask` says
// which sides continue (1 north, 2 east, 4 south, 8 west; 16, 32, 64, 128 an open corner, clockwise from north-east) and the
// open sides get a shore, a hedge or a tree line. Water, shallows, marsh and ice are one body: `mask` joins them, `same` holds
// the sides with the very same terrain, and both sides of a change fade to the same plain water. `tileEdges` works both out.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, Sculpt, hash2 } from './raster.js';
import { pack } from './palette.js';

/** A tile's edge in logical pixels, and the step from one image pixel to the next. */
const T = 16, P = 1 / D;
class Tile extends Bitmap {
  constructor() { super(T * D, T * D, D); }
  /** One image pixel, at a place in logical pixels. */
  dab(x, y, c) { this.set(Math.floor(x * D), Math.floor(y * D), c); }
  /** One whole logical pixel. */
  spot(x, y, c) { for (let v = 0; v < D; v++) for (let u = 0; u < D; u++) this.set(Math.floor(x * D) + u, Math.floor(y * D) + v, c); }
}
const cols = (s) => s.split(' ').map((c) => pack(c));
const GROUND = {
  marsh: cols('3c4a35 4a5a3c 586a44 66794c 7a8c59'),
  hills: cols('4d5430 606a39 748042 88944e a0a860'),
  snow: cols('93a0b4 aebaca c5cfd8 d9e0e2 edf1ec'),
  court: cols('2b2a36 3a3946 4a4956 5a5964 6f6d76'),
};
const WATER = { marsh: cols('1d3a48 27505a 336a6e 4c8783 86b5a2'), hills: cols('1f3f5c 2a5674 386f8a 54909f 93c2bd'), snow: cols('35536f 4b7089 6b93a6 9dbfca d8ecec'), court: cols('14182a 1e2540 2c3656 44507a 7a88ac') };
const MUD = cols('2b2a20 3d3a28 514b30 675f3b 857b4c'), SAND = cols('5a4830 7a6340 977d52 b0966a c9b487');
const ROAD = { marsh: cols('453622 5f4b2f 7a613c 93784a ad925e'), hills: cols('5c3a24 7c5030 996840 b38152 cb9d6a'), snow: cols('77809a 99a2b6 b5bcc8 ced2d6 e2e4e0'), court: cols('6b6872 85828a a19ea2 bab6b4 d3cfc6') };
const PLANK = cols('2c1c12 4a3020 6d4a2e 8f6640 b38a58');
const ground = (t) => GROUND[t] || GROUND.marsh, near = (table, t) => table[t] || table.marsh;
/** Shoreline wobble: periodic over a tile, so edges join up. */
const wob = (t, k) => 1.6 + Math.sin((t / T) * Math.PI * 2 + k) * 0.7 + Math.sin((t / T) * Math.PI * 4 + k * 2) * 0.5;

/** The wobble at the middle of each image pixel, for the four sides: north, east, south, west. */
const SHORE = [0, 1.3, 2.6, 3.9].map((k) => Float64Array.from({ length: T * D }, (_, i) => wob((i + 0.5) / D, k)));
/** Depth of a pixel inside the terrain, in pixels from the nearest open side. Outer corners are rounded. */
function depth(x, y, m, R = 5) {
  if (m === 15) return 99;
  const X = x + P / 2, Y = y + P / 2, at = (side, t) => SHORE[side][Math.floor(t * D) & (T * D - 1)], n = m & 1 ? 99 : Y - at(0, x), e = m & 2 ? 99 : T - X - at(1, y), s = m & 4 ? 99 : T - Y - at(2, x), w = m & 8 ? 99 : X - at(3, y);
  let d = Math.min(n, e, s, w);
  for (const [a, b] of [[n, e], [e, s], [s, w], [w, n]]) if (a < R && b < R) d = Math.min(d, R - Math.hypot(R - a, R - b));
  const c = (bit, a, b, dx, dy) => { if (m & bit) d = Math.min(d, (Math.hypot(dx / a, dy / b) - 1) * 2); };
  c(16, 2.5, 1.6, T - X, Y); c(32, 2.5, 1.5, T - X, T - Y); c(64, 1.6, 1.5, X, T - Y); c(128, 1.6, 1.6, X, Y);
  return d;
}
const WET = new Set(['water', 'shallows', 'marsh', 'ice']);
/** Edge options for getTile. `near(dx, dy)` gives a neighbour's terrain id, or undefined off the map. */
export function tileEdges(id, near) {
  const wet = WET.has(id), kin = (n) => n === undefined || n === id || (wet && WET.has(n)), bits = (f) => {
    const side = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => f(near(x, y))), corner = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, y]) => f(near(x, y)));
    return side.reduce((m, on, i) => m | (on ? 1 << i : 0), 0) | corner.reduce((m, on, i) => m | (!on && side[i] && side[(i + 1) % 4] ? 16 << i : 0), 0);
  };
  return { mask: bits(kin), same: bits((n) => n === undefined || n === id) };
}
/** Two-pixel clumps that roughen an edge. */
const rough = (x, y, v) => (hash2(x >> 1, y >> 1, v + 90) - 0.5) * 2.4;
/** Plain water with its bank: a mud face under the north shore, a pale lip elsewhere, a broken glint along the edge. */
function flood(b, x, y, d, { theme, mask, frame }) {
  const w = near(WATER, theme), snow = theme === 'snow', lip = snow ? pack('aebaca') : theme === 'court' ? pack('4a4956') : MUD[3], face = snow ? pack('77859a') : theme === 'court' ? pack('2b2a36') : MUD[2];
  if (d < 0) { if (d > -1.1) b.dab(x, y, lip); return false; }
  const north = !(mask & 1) && y + 0.5 - wob(x + 0.5, 0) < d + 0.6;
  if (d < (north ? 1.6 : 0.6)) { b.dab(x, y, face); return false; }
  b.dab(x, y, d < 2.6 && (x * 2 + y + frame * 3) % 12 < 4 ? w[3] : w[2]); return true;
}
/** Short drifting glints, the same on every wet tile so they cross the joins. */
const glint = (x, y, frame) => Math.abs((y + (x >> 3) * 3) % 5 - 1.2) < P && (x + frame * 2 + y * 3) % 16 < 4;
function base(theme, v) {
  const b = new Tile(), g = ground(theme);
  if (theme === 'snow') { for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) b.dab(x, y, hash2((x + hash2(y * D >> 1, v, 61) * 8) >> 2, y * D >> 1, v + 60) + (hash2(x * D, y * D, v) - 0.5) * 0.12 > 0.62 ? g[4] : g[3]); return b; }
  for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
    const h = hash2(x * D >> 1, y * D >> 1, v * 7 + 3), f = hash2(x * D, y * D, v * 13 + 1), wide = hash2(x >> 2, y >> 1, v * 5 + 2);
    b.dab(x, y, h > 0.9 + (wide < 0.5 ? 0.05 : -0.05) ? g[3] : h < (wide < 0.4 ? 0.16 : 0.06) ? g[1] : f > 0.985 ? g[3] : g[2]);
  }
  return b;
}
const put = (b, list, c) => { for (const [x, y] of list) b.spot(x, y, c); };
/** Small grass marks, flowers and stones that keep open ground from looking printed. */
function litter(b, theme, v) {
  const g = ground(theme), spot = (i) => [2 + Math.floor(hash2(i, v, 5) * 11), 3 + Math.floor(hash2(i, v, 9) * 10)];
  const tuft = (x, y) => { for (const [lean, h] of [[-0.9, 2.6], [-0.35, 3.4], [0.2, 2.8], [0.85, 3]]) for (let q = 0; q < h; q += P) b.dab(x + 0.5 + lean * (0.5 + q * 0.6), y + 0.5 - q, q < 1 ? g[0] : q < h * 0.6 ? g[3] : g[4]); };
  for (let i = 0; i < 2 + (v % 2); i++) tuft(...spot(i));
  const [x, y] = spot(8), k = v % 8;
  if (theme === 'marsh' || theme === 'hills') {
    if (k === 3) { put(b, [[x, y], [x + 3, y + 1], [x + 1, y + 3]], pack('f0cf6c')); put(b, [[x, y + 1], [x + 3, y + 2]], g[0]); }
    if (k === 5) { put(b, [[x, y], [x + 1, y]], pack('a39d8c')); put(b, [[x, y + 1], [x + 1, y + 1]], pack('54525b')); }
    if (k === 6) { put(b, [[x, y], [x + 1, y]], pack('cc5236')); put(b, [[x, y + 1]], pack('dccfa8')); }
  } else if (k === 5) { put(b, [[x, y], [x + 1, y]], pack('7a7672')); put(b, [[x, y + 1], [x + 1, y + 1]], pack('54525b')); }
}
/** Shared scatter: objects at tile-periodic spots, kept only where they fit inside the terrain, so canopies join. */
function scatter(b, mask, spots, r, draw) {
  const S = new Sculpt(T * 3, T * 3), on = (x, y) => { const i = Math.floor(x / T), j = Math.floor(y / T); return (!j || mask & (j < 0 ? 1 : 4)) && (!i || mask & (i < 0 ? 8 : 2)); }, list = [];
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const [x, y, k] of spots) { const X = x + i * T, Y = y + j * T; if (on(X - r, Y) && on(X + r, Y) && on(X, Y - r) && on(X, Y + r)) list.push([X, Y, k]); }
  S.push(T, T); for (const q of list.sort((p, o) => p[1] - o[1])) draw(S, ...q); S.pop();
  S.outline(); b.draw(S.bitmap(), 0, 0, T * D, T * D, T * D, T * D);
}
/** One lit rise: `side(u, t)` picks a step in `c` from the position across (-1..1) and down (0..1). */
function rise(b, cx, base, w, h, profile, c, side) {
  for (let x = Math.floor(cx - w); x <= cx + w; x += P) {
    const u = (x + P / 2 - cx) / w; if (Math.abs(u) >= 1) continue;
    const top = Math.round((base - h * profile(u)) * D) / D;
    for (let y = top; y < base; y += P) b.dab(x, y, y === top ? c[0] : c[side(u, (y - base + h) / h, x, y, y - top)]);
  }
}
const PEAK = (k) => (u) => Math.max(0, 1 - Math.abs(u) ** 0.92 + (Math.sin(u * 8 + k) * 0.08) * (1 - Math.abs(u)));

const PAINT = {
  plain(b, { theme, v }) { litter(b, theme, v); },
  farm(b, { theme, v, mask }) {
    const soil = theme === 'snow' ? cols('5a5560 77727c 938d92 c5cfd8 edf1ec') : cols('4a3020 6b4628 875c36 a3764a bd9160');
    // Two broad ridges a tile, frayed where they meet the grass, with a turnip every few steps.
    const inside = (x, y) => depth(x, y, mask, 8) - 0.8 + rough(x, y, v);
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
      const d = inside(x, y); if (d < 0) continue;
      const r = y & 7, h = hash2(x * D, y * D, v + 5); b.dab(x, y, h > 0.95 ? soil[4] : d < 0.9 ? soil[2] : r === 0 ? soil[0] : r === 1 || r === 7 ? soil[1] : r === 3 && h > 0.3 ? soil[3] : soil[2]);
    }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
      const x = 2 + i * 5 + j * 2, y = j * 8 + 5; if (x > 14 || inside(x - 1, y) < 1 || inside(x + 1, y - 3) < 0.6 || hash2(i, j, v + 2) < 0.14) continue;
      put(b, [[x - 2, y - 3], [x - 1, y - 2], [x + 1, y - 2], [x + 2, y - 3]].filter(([X]) => X < T), pack('5f8a3a')); put(b, [[x, y - 3], [x, y - 2], [x - 1, y - 4], [x + 1, y - 4]].filter(([, Y]) => Y >= 0), pack('a9c062'));
      put(b, [[x - 1, y - 1], [x, y - 1]], pack('f0b4c8')); put(b, [[x + 1, y - 1], [x - 1, y], [x, y]], pack('b8628c')); put(b, [[x + 1, y], [x, y + 1]], pack('6e3560'));
    }
  },
  forest(b, { theme, mask, v }) {
    const snow = theme === 'snow', ramp = theme === 'marsh' ? 'forest' : theme === 'hills' ? 'mosstuft' : 'forest', g = ground(theme);
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) if (depth(x, y, mask) > 1.5) b.dab(x, y, hash2(x * D, y * D, 9) > 0.5 ? g[0] : g[1]);
    if (snow) {
      const pine = (S, x, y, k) => {
        if (k === 2) { S.part('bark', (s) => { s.limb(x, y + 5, 1, x, y - 5, 0.6); s.limb(x, y, 0.6, x - 3, y - 4, 0.4); s.limb(x, y - 1, 0.6, x + 3, y - 4, 0.4); }, { shade: false, bias: -0.15 }); return; } // dead standing
        for (const [dy, w] of [[4, 4.4], [1, 3.6], [-2, 2.6]]) S.part('teal', (s) => s.poly([[x - w, y + dy], [x, y + dy - 5], [x + w, y + dy]], { bevel: 1.6 }), { bias: -0.12 });
        S.dots([[x, y - 7], [x - 1, y - 4], [x, y - 5], [x - 2, y - 2], [x - 1, y - 2], [x - 3, y + 1], [x - 2, y + 1], [x + 1, y - 1], [x + 2, y + 2]], 'shroud', 5);
      };
      const n = v % 8, inner = [[[4.6, 7], [10.6, 9]], [[7.6, 8, 2]], [], [[5, 9], [10.4, 7.4, 2]], [[7.4, 9]], [[4.6, 8, 2], [10.8, 9.4, 2]], [], [[5, 7.6], [8, 10], [11, 7.6]]][n], solid = mask === 15;
      if (!inner.length && solid) for (let y = 3; y < 13; y += P) for (let x = 2; x < 14; x += P) if (Math.hypot((x - 7.5) / 6, (y - 8) / 5) + (hash2(x >> 1, y >> 1, v) - 0.5) * 0.3 < 0.95) b.dab(x, y, g[3 + (hash2(x, y >> 1, v) > 0.5)]);
      scatter(b, mask, [[15.6, 5, 0], [7.8, 15.4, 0]], 3, pine);
      const S = new Sculpt(T, T); const fit = inner.filter((q) => solid || depth(q[0], q[1], mask) > 3.4); if (!fit.length && !solid) fit.push([7.6, 8, 0]); for (const q of fit) pine(S, ...q); S.outline(); b.draw(S.bitmap(), 0, 0);
      return;
    }
    // Two trees sit on the seams of every tile; what stands between them is up to the variant.
    const COPSE = [[[4.6, 6, 0], [10.4, 8.6, 1]], [[7.4, 7.6, 4]], [], [[4.6, 5, 2], [10.6, 5.4, 0], [6.6, 10, 1]], [[7, 6, 5], [11, 10, 2]], [[5, 9.4, 0], [10, 6, 3]], [], [[8.2, 8.4, 4]], [[4.8, 8, 3], [10.8, 9, 5]], [], [[6, 6, 1], [10.8, 10.4, 0]], [[7.6, 7, 5]]], n = v % COPSE.length, solid = mask === 15;
    const turn = theme === 'hills' ? 'mustard' : theme === 'marsh' ? 'mosstuft' : 'ash';
    if (!COPSE[n].length && solid) { // a clearing
      for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) { const d = Math.hypot((x - 7.5) / 6.4, (y - 8) / 5.4) + (hash2(x >> 1, y >> 1, v) - 0.5) * 0.3; if (d < 1) b.dab(x, y, d > 0.85 ? g[1] : hash2(x * D, y * D, v) > 0.85 ? g[3] : g[2]); }
      if (n === 2) { put(b, [[6, 8], [7, 8], [8, 8], [6, 9], [7, 9], [8, 9]], pack('6d4a2e')); put(b, [[6, 7], [7, 7], [8, 7]], pack('c9a06a')); } else if (n === 6) for (const [x, y] of [[5, 7], [9, 6], [11, 9], [7, 11], [4, 10]]) { put(b, [[x, y], [x + 1, y]], pack('cc5236')); put(b, [[x, y + 1]], pack('dccfa8')); } else { for (let i = 0; i < 7; i++) put(b, [[4 + i, 9 - (i >> 2)]], pack('8f6640')), put(b, [[4 + i, 10 - (i >> 2)]], pack('4a3020')); }
    }
    scatter(b, mask, [[15.6, 3.4, 0, 1], [7.6, 15, 1, 1]], 3, tree);
    const S = new Sculpt(T, T); const fit = COPSE[n].sort((p, o) => p[1] - o[1]).filter((q) => solid || depth(q[0], q[1], mask) > 3.4); if (!fit.length && !solid) fit.push([7.6, 8, 0]); for (const q of fit) tree(S, ...q); S.outline(); b.draw(S.bitmap(), 0, 0);
    function tree(S, x, y, k) {
      const q = [0.2, 0.6, 0.8, -0.3, 2, 0.5][k], hue = k === 5 ? turn : ramp;
      S.part('wood', (s) => s.limb(x, y + 3 + q * 0.4, 1.1, x, y + 5 + q * 0.6, 1.1), { shade: false });
      S.part(hue, (s) => { s.ball(x, y, 4.2 + q, 3.8 + q * 0.6); s.ball(x - 1.8 - q * 0.4, y - 2.2 - q * 0.3, 3 + q * 0.3); s.ball(x + 1.8 + q * 0.4, y - 1.6, 2.8 + q * 0.3); }, { bias: -0.1 + q * 0.04 });
      S.dots([[x - 2, y + 2], [x + 1, y + 1], [x + 3, y - 1], [x, y - 1]], hue, 1).dots([[x - 2, y - 4], [x - 3, y - 2], [x + 1, y - 3]], hue, 4);
    }
  },
  hill(b, { theme, mask, v }) {
    const g = ground(theme), c = theme === 'snow' ? cols('8390a6 aebaca d9e0e2 ffffff') : theme === 'hills' ? cols('4a3a22 7a7038 98984e bdb868') : theme === 'marsh' ? cols('2f3c2b 53663a 7a8c4e a3ad66') : cols('201f2a 3a3946 5a5964 85828a');
    const dome = (u) => Math.sqrt(1 - u * u), shade = (u, t, x, y, d) => (d <= 1 && u < 0.4 ? 3 : u * 0.9 + t * 0.55 < 0.1 ? 3 : u + t * 0.7 < 0.62 + (((x + y) * D) & 1) * 0.12 ? 2 : u + t * 0.4 < 1 || ((x + y) * D) & 1 ? 1 : 0);
    const form = v % 8, stone = pack('8a8678'), dark = pack('54525b'), k = v % 3;
    if (mask & 8) rise(b, 0, 9, 5, 4.5, dome, c, shade); if (mask & 2) rise(b, 16, 9, 5, 4.5, dome, c, shade);
    if (form < 3) { rise(b, 7 + k, 9, 5.6, 6.4, dome, c, shade); rise(b, 5 + k, 15.6, 6.4, 6.6, dome, c, shade); if (k !== 1) rise(b, 12.4, 14, 3.4, 3.8, dome, c, shade); }
    else if (form === 3) rise(b, 8, 15.4, 7.8, 11.4, dome, c, shade); // one broad back
    else if (form === 4) { rise(b, 6, 11, 5.8, 8, dome, c, shade); rise(b, 11, 15.4, 4.8, 5.4, dome, c, shade); }
    else if (form === 5) { rise(b, 8, 14.6, 7, 6, dome, c, shade); for (const [x, y] of [[4, 9], [8, 7], [11, 10]]) { put(b, [[x, y], [x + 1, y], [x, y - 1]], stone); put(b, [[x, y + 1], [x + 1, y + 1], [x + 2, y + 1]], dark); } }
    else if (form === 6) { litter(b, theme, v); rise(b, 10.6, 13.4, 5, 5, dome, c, shade); }
    else { rise(b, 9, 8.4, 6.4, 7, dome, c, shade); rise(b, 7, 12.4, 6.6, 6, dome, c, shade); rise(b, 9, 16, 6, 4.6, dome, c, shade); }
    if (theme !== 'snow') put(b, [[3, 13], [12, 12]], g[0]);
  },
  mountain(b, { theme, mask, v }) {
    const c = theme === 'snow' ? cols('2a2f42 4c566e 6f7b92 97a2b4 bcc4ce f6f8f4') : theme === 'hills' ? cols('2a1c1a 4e3a34 73594c 977a64 b89c7e efe6cf') : cols('1f1e29 3e3e49 5e5d63 84807a aba493 e9e2cf'), cap = theme === 'snow' ? 0.5 : 0.24, k = v % 4;
    const face = (f) => (u, t, x, y) => {
      const ridge = Math.sin(t * 6 + f) * 0.14 + 0.04, side = u < ridge;
      if (t < cap + ((x + f) % 3) * 0.05) return side ? 5 : 4;
      return side ? (u < ridge - 0.5 && (x + y) % 5 < 1 ? 2 : (x * 2 + y + f) % 9 < 2 ? 3 : 4) : (x - y + 64) % 6 < 1 ? 2 : u > 0.55 && t > 0.5 ? 0 : 1;
    };
    // Rows overlap: each summit's foot runs five pixels into the tile below, and half-summits fill the saddles.
    const foot = mask & 4 ? 21 : 16, back = mask & 5 ? 14 : 13;
    if (mask & 1) rise(b, 8, 5, 9.4, 18, PEAK(2), c, face(2));
    if (mask & 8) rise(b, 0, back, 6.5, 11, PEAK(5), c, face(5)); if (mask & 2) rise(b, 16, back, 6.5, 11, PEAK(5), c, face(5));
    rise(b, 8, foot, foot > 16 ? 9.4 : 7.8, foot - 3, PEAK(2), c, face(2));
    if (k > 1) rise(b, k === 2 ? 3.4 : 12.6, 16, 3.4, 5, PEAK(1), c, face(1));
  },
  marsh(b, o) {
    const { theme, v, same, frame } = o, w = near(WATER, theme), snow = theme === 'snow', m = snow ? cols('5f6b7c 77859a 93a0b4 aebaca d9e0e2') : theme === 'court' ? cols('201f2a 2b2a36 3a3946 4a4956 5a5964') : [MUD[0], MUD[1], MUD[2], ...cols('4f5f34 6f8042')];
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
      const d = depth(x, y, o.mask); if (!flood(b, x, y, d, o)) continue;
      // Low islands of moss and mud. They are periodic, so neighbouring marsh joins, and they thin out toward open water.
      const u = x / T * 2 * Math.PI, q = y / T * 2 * Math.PI, isle = Math.sin(u + 0.8) * Math.cos(q - 0.4) + 0.55 * Math.sin(2 * u + q) + rough(x, y, v) * 0.16 + (hash2(v, 1, 43) * 2.6 - 1.5) * Math.sin(u / 2) * Math.sin(q / 2) - Math.max(0, 5 - depth(x, y, same)) * 0.4;
      if (isle > 0.05) b.dab(x, y, isle < 0.22 ? m[2] : hash2(x, y * D, v + 40) > 0.72 ? m[4] : m[3]); else if (isle > -0.12) b.dab(x, y, w[1]); else if (glint(x, y, frame)) b.dab(x, y, w[3]);
    }
    const g = snow ? cols('5c503a 8f7c58') : cols('3f5a2a 8ea04a');
    for (let i = 0; i < 2 + (v % 3); i++) { const x = 2 + Math.floor(hash2(i, v, 41) * 12), y = 7 + Math.floor(hash2(i, v, 42) * 8); if (depth(x, y, o.mask) < 1.5) continue; for (const [dx, h] of [[-1, 3], [0, 5], [2, 4]].slice(0, 2 + (i & 1))) { if (x + dx < 0 || x + dx > 15) continue; for (let k = 0; k < h; k += P) { b.dab(x + dx, y - k, g[k > 1 ? 1 : 0]); b.dab(x + dx + P, y - k, g[0]); } if (h > 3) put(b, [[x + dx, y - h], [x + dx, y - h - 1]], pack('6b3f26')); } }
  },
  water(b, o) {
    const { theme, frame, same, v } = o, w = near(WATER, theme);
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
      const d = depth(x, y, o.mask); if (!flood(b, x, y, d, o)) continue;
      const deep = Math.min(d - 1, depth(x, y, same)) + rough(x, y, 0) * 0.5 > 4; if (deep) b.dab(x, y, w[1]); if (d > 2.6 && glint(x, y, frame)) b.dab(x, y, deep ? w[2] : w[3]);
    }
    if (theme === 'snow') for (const [x, y, l] of [0, 1, 2].map((i) => [2 + Math.floor(hash2(i, v, 81) * 8), 3 + Math.floor(hash2(i, v, 82) * 10), 2 + Math.floor(hash2(i, v, 83) * 5)])) if (hash2(x, v + y, 3) > 0.55 && depth(x, y, o.mask) > 2 && depth(x + l, y, o.mask) > 2) for (let i = 0; i < l; i++) { b.spot(x + i, y, pack('edf1ec')); if (i && i < l - 1) b.spot(x + i, y - 1, pack('d9e0e2')); b.spot(x + i, y + 1, w[1]); }
  },
  shallows(b, o) {
    const { theme, frame, same, v } = o, w = near(WATER, theme);
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
      const d = depth(x, y, o.mask); if (!flood(b, x, y, d, o)) continue;
      if (depth(x, y, same) + rough(x, y, 1) > 2) { const h = hash2(x, y * D, v + 33); b.dab(x, y, glint(x, y, frame) ? w[4] : h > 0.86 && theme !== 'court' && theme !== 'snow' ? pack('6f8f7a') : w[3]); }
    }
    for (let i = 0; i < 3; i++) { const x = 2 + Math.floor(hash2(i, v, 51) * 11), y = 2 + Math.floor(hash2(i, v, 52) * 11); if (depth(x, y, o.mask) > 2) { put(b, [[x, y], [x + 1, y]], pack('a39d8c')); put(b, [[x, y + 1], [x + 1, y + 1]], pack('54525b')); } }
  },
  ice(b, { mask, v }) {
    const w = WATER.snow; for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) { const d = depth(x, y, mask); if (d < 0) continue; b.dab(x, y, d < 1 ? w[2] : (x - y + 32) % 11 < 2 ? w[4] : w[3]); }
    for (let i = 0; i < 7; i++) put(b, [[3 + i, 5 + ((i * (v + 2)) % 3)]], w[2]);
  },
  snow(b, { theme, v, mask }) {
    const g = GROUND.snow; for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) { const d = theme === 'snow' || theme === 'court' ? 9 : depth(x, y, mask); if (d < 0) continue; const h = hash2((x + hash2(y * D >> 1, v, 61) * 8) >> 2, y * D >> 1, v + 60) + (hash2(x * D, y * D, v) - 0.5) * 0.12; b.dab(x, y, d < 1 ? g[1] : h > 0.62 ? g[4] : g[3]); }
    for (const [x, y] of v % 2 ? [[3, 5], [9, 11]] : [[8, 4], [2, 12]]) { for (let i = 0; i < 6; i += P) { const rise = Math.round(Math.sin((i / 6) * Math.PI) * 1.5 * D) / D; b.dab(x + i, y - rise, pack('ffffff')); b.dab(x + i, y - rise + P, pack('ffffff')); b.dab(x + i, y - rise + 1, g[2]); } }
  },
  stone(b, { theme, v, mask }) {
    const g = theme === 'court' || theme === 'snow' ? cols('45434f 6a6772 8b8891 a5a2a6 c2beb9') : cols('3d3b3c 5a5650 77725f 918a70 aea586');
    for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
      if (theme !== 'court' && depth(x, y, mask) < 0) continue;
      const row = y >> 3, X = x + (row ? 4 : 0), cx = X >> 3, px = X & 7, py = y & 7, k = hash2((cx % 2) + (v % 4) * 2, row, v), grit = hash2(x * D, y * D, v + 8);
      b.dab(x, y, px === 7 || py === 7 ? g[0] : px === 0 || py === 0 ? g[4] : px === 6 || py === 6 ? g[1] : grit > 0.94 ? g[1] : k > 0.7 ? g[3] : g[2]);
    }
    if (v % 5 === 2) put(b, [[3, 3], [4, 4], [4, 5], [5, 6]], g[0]); if (v % 7 === 3) { put(b, [[11, 3], [11, 4]], pack('f3e8c2')); put(b, [[11, 2]], pack('fdc850')); put(b, [[10, 5], [11, 5], [12, 5]], pack('d8c79a')); }
  },
};
/** Side maps dress an older theme in their own colours: [its theme, the colours that change]. */
const swap = (from, to) => from.map((c, i) => [c >>> 0, to[i]]);
const LOOKS = {
  drowned: ['marsh', [...swap(GROUND.marsh, cols('34403c 42504a 54645a 64756a 7f8f80')), ...swap(WATER.marsh, cols('16293a 1d3b4a 2a5560 47787c 8ab0a6')), ...swap(ROAD.marsh, cols('3a3940 55545c 73727a 8f8d90 aeaaa6'))]],
  fair: ['hills', [...swap(GROUND.hills, cols('4a4a34 5c5a3a 716c44 847c50 9c9262')), ...swap(ROAD.hills, cols('5a3a2c 7e5434 a5743f c49350 dcb26c'))]],
  quarry: ['snow', swap(ROAD.snow, cols('4e5262 666a7a 7f8392 93969f a8aab0'))], // a cart road, dark enough to follow at night
};
/** Rock that has been sawn: tall faces with their joints and saw lines, snow on the ledges, and here and there a name. */
function sawn(b, { mask, v }) {
  const c = cols('33353f 565865 777883 91919a acabae cfccc6'), top = mask & 1 ? 0 : 5, foot = mask & 4 ? T : T - 1, joint = 4 + (v % 3) * 4, tone = 2 + (v % 5 > 2 ? 1 : 0);
  for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
    const left = !(mask & 8) && x < 2, right = !(mask & 2) && x > T - 3;
    let k = x < joint ? tone : 5 - tone; if ((y + v) % 5 < 1 && hash2(x, y, v) > 0.35) k--; if (y >= 8 && y < 9 && v % 2) k = 1; if (x >= joint && x < joint + P) k = 0; else if (x >= joint + P && x < joint + 1) k = 4; if (left) k = 4; if (right) k = 1;
    b.dab(x, y, y >= foot ? c[0] : y < top ? (y >= top - 1 ? pack('aebaca') : pack(hash2(x >> 2, y, v) > 0.5 ? 'ffffff' : 'edf1ec')) : y < top + 1 ? c[1] : c[k]);
  }
  if (v % 4 === 1) for (const y of [top + 3, top + 6]) for (let x = 3; x < 13; x += P) if (hash2(x * D, y, v) > 0.35 && Math.floor(x) !== joint) b.dab(x, y + (hash2(x * D, v, 6) > 0.5 ? P : 0), c[0]);
}
/** Roads and bridges are clear overlays; their mask counts neighbouring road or bridge tiles. */
function road(b, { theme, mask, v }) {
  const c = near(ROAD, theme), m = mask;
  for (let y = 0; y < T; y += P) for (let x = 0; x < T; x += P) {
    const X = x + P / 2 - 8, Y = y + P / 2 - 8, half = 3.6 + Math.sin(((m & 5 && !(m & 10) ? y : x) / T) * Math.PI * 2) * 0.4;
    let d = half - Math.hypot(X, Y);
    if (m & 1 && Y < 0) d = Math.max(d, half - Math.abs(X)); if (m & 4 && Y > 0) d = Math.max(d, half - Math.abs(X));
    if (m & 8 && X < 0) d = Math.max(d, half - Math.abs(Y)); if (m & 2 && X > 0) d = Math.max(d, half - Math.abs(Y));
    if (d < 0) continue;
    const h = hash2(x * D >> 1, y * D, v + 80); b.dab(x, y, d < 1 ? (Y < 0 && !(m & 1) ? c[0] : c[1]) : h > 0.9 ? c[1] : h > 0.72 ? c[4] : c[3]);
  }
}
function bridge(b, { mask }) {
  const across = mask & 10 || !(mask & 5), p = PLANK, set = (a, o, c) => (across ? b.spot(a, o, c) : b.spot(o, a, c));
  for (let a = 0; a < T; a++) for (let o = 3; o < 13; o++) set(a, o, a % 4 === 3 ? p[1] : o === 3 || o === 12 ? p[2] : (a >> 2) & 1 ? p[3] : hash2(a >> 2, o, 3) > 0.8 ? p[3] : p[4]);
  for (let a = 0; a < T; a++) { set(a, 2, p[4]); set(a, 3, p[1]); set(a, 13, p[3]); set(a, 14, p[0]); if (across) b.dab(a, 15, pack('14202a')); }
  // Grain and nail heads.
  for (let a = 0; a < T; a += P) for (let o = 4; o < 12; o += P) if (a % 4 < 3 && hash2(a * D, o >> 1, 21) > 0.86) (across ? b.dab(a, o, p[2]) : b.dab(o, a, p[2]));
  for (let a = 1; a < T; a += 4) for (const o of [4, 11.5]) (across ? b.dab(a, o, p[0]) : b.dab(o, a, p[0]));
  for (const a of [1, 9]) for (const o of [0, 1, 2]) { set(a, o, p[3]); set(a + 1, o, p[1]); set(a, o + 12, p[3]); set(a + 1, o + 12, p[0]); }
}
export const TILE_IDS = [...Object.keys(PAINT), 'road', 'bridge'];
export const THEMES = [...Object.keys(GROUND), ...Object.keys(LOOKS)];
export function renderTile(id, o = {}) {
  if (!Object.hasOwn(LOOKS, o.theme)) return plainTile(id, o);
  const [theme, list] = LOOKS[o.theme];
  if (o.theme === 'quarry' && id === 'mountain') { const b = new Tile(); sawn(b, { mask: (o.mask ?? 15) & 255, v: Math.abs(o.variant | 0) % 64 }); return { bmp: b, ax: 0, ay: 0 }; }
  const tile = plainTile(id, { ...o, theme }), to = new Map(list); if (tile && list.length) tile.bmp.px.forEach((c, i) => { if (to.has(c >>> 0)) tile.bmp.px[i] = to.get(c >>> 0); });
  return tile;
}
function plainTile(id, { theme = 'marsh', variant = 0, mask = 15, same = mask, frame = 0 } = {}) {
  if (theme === 'court' && id === 'mountain') id = 'stone'; // walls and columns are scenery, on paving
  if (theme === 'court' && (id === 'forest' || id === 'hill')) theme = 'snow'; // outside the Court it is still winter
  const o = { theme: GROUND[theme] ? theme : 'marsh', v: Math.abs(variant | 0) % 64, mask: mask & 255, same: same & 255, frame: ((frame % 4) + 4) % 4 };
  if (id === 'road' || id === 'bridge') { const b = new Tile(); (id === 'road' ? road : bridge)(b, o); return { bmp: b, ax: 0, ay: 0 }; }
  if (!PAINT[id]) return null;
  const b = base(o.theme, o.v); PAINT[id](b, o);
  return { bmp: b, ax: 0, ay: 0 };
}
