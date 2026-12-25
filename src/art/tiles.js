// 16x16 map tiles. Every terrain is painted over the theme's ground, so its edge can meet any neighbour: `mask` says
// which sides continue (1 north, 2 east, 4 south, 8 west) and the open sides get a shore, a hedge or a tree line.
import { Bitmap, Sculpt, hash2 } from './raster.js';
import { pack } from './palette.js';

const T = 16, cols = (s) => s.split(' ').map((c) => pack(c));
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

/** Depth of a pixel inside the terrain, in pixels from the nearest open side. Outer corners are rounded. */
function depth(x, y, m) {
  const X = x + 0.5, Y = y + 0.5, n = m & 1 ? 99 : Y - wob(X, 0), e = m & 2 ? 99 : T - X - wob(Y, 1.3), s = m & 4 ? 99 : T - Y - wob(X, 2.6), w = m & 8 ? 99 : X - wob(Y, 3.9);
  let d = Math.min(n, e, s, w);
  const R = 5;
  for (const [a, b] of [[n, e], [e, s], [s, w], [w, n]]) if (a < R && b < R) d = Math.min(d, R - Math.hypot(R - a, R - b));
  return d;
}
function base(theme, v) {
  const b = new Bitmap(T, T), g = ground(theme);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const h = hash2(x >> 1, y >> 1, v * 7 + 3), f = hash2(x, y, v * 13 + 1);
    b.set(x, y, h > 0.86 ? g[3] : h < 0.13 ? g[1] : f > 0.97 ? g[3] : g[2]);
  }
  return b;
}
const put = (b, list, c) => { for (const [x, y] of list) b.set(x, y, c); };
/** Small grass marks, flowers and stones that keep open ground from looking printed. */
function litter(b, theme, v) {
  const g = ground(theme), spot = (i) => [2 + Math.floor(hash2(i, v, 5) * 11), 3 + Math.floor(hash2(i, v, 9) * 10)];
  const tuft = (x, y) => { put(b, [[x, y], [x - 1, y - 1], [x + 1, y - 1]], g[0]); put(b, [[x, y - 1], [x + 1, y - 2], [x - 1, y - 2]], g[4]); };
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
  S.outline(); b.draw(S.bitmap(), 0, 0, T, T, T, T);
}
/** One lit rise: `side(u, t)` picks a step in `c` from the position across (-1..1) and down (0..1). */
function rise(b, cx, base, w, h, profile, c, side) {
  for (let x = Math.floor(cx - w); x <= cx + w; x++) {
    const u = (x + 0.5 - cx) / w; if (Math.abs(u) >= 1) continue;
    const top = Math.round(base - h * profile(u));
    for (let y = top; y < base; y++) b.set(x, y, y === top ? c[0] : c[side(u, (y - base + h) / h, x, y, y - top)]);
  }
}
const PEAK = (k) => (u) => Math.max(0, 1 - Math.abs(u) ** 0.92 + (Math.sin(u * 8 + k) * 0.08) * (1 - Math.abs(u)));

const PAINT = {
  plain(b, { theme, v }) { litter(b, theme, v); },
  farm(b, { theme, v, mask }) {
    const soil = theme === 'snow' ? cols('5a5560 77727c 938d92 c5cfd8 edf1ec') : cols('4a3020 6b4628 875c36 a3764a bd9160');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const d = depth(x, y, mask); if (d < 0) continue;
      const r = y & 3; b.set(x, y, d < 1 ? soil[0] : r === 0 ? soil[3] : r === 1 ? soil[2] : r === 2 ? soil[1] : soil[0]);
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = 2 + i * 4 + (j & 1 ? 1 : 0), y = j * 4 + 1; if (depth(x, y, mask) < 2 || depth(x + 1, y, mask) < 2 || hash2(i, j, v) < 0.12) continue;
      put(b, [[x - 1, y - 1], [x + 1, y - 1]], pack('7d9c55')); put(b, [[x, y - 1]], pack('b7c47d')); put(b, [[x, y]], pack('e8a0b8')); put(b, [[x + 1, y]], pack('a75380'));
    }
  },
  forest(b, { theme, mask }) {
    const snow = theme === 'snow', ramp = theme === 'marsh' ? 'forest' : theme === 'hills' ? 'mosstuft' : 'forest', g = ground(theme);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (depth(x, y, mask) > 1.5) b.set(x, y, hash2(x, y, 9) > 0.5 ? g[0] : g[1]);
    if (snow) {
      scatter(b, mask, [[4, 6], [12, 4], [8, 12], [15.5, 13]], 3, (S, x, y) => {
        for (const [dy, w] of [[4, 4.4], [1, 3.6], [-2, 2.6]]) S.part('teal', (s) => s.poly([[x - w, y + dy], [x, y + dy - 5], [x + w, y + dy]], { bevel: 1.6 }), { bias: -0.05 });
        S.dots([[x, y - 7], [x - 1, y - 4], [x, y - 5], [x - 2, y - 2], [x - 1, y - 2], [x - 3, y + 1], [x - 2, y + 1], [x + 1, y - 1], [x + 2, y + 2]], 'shroud', 5);
      });
      return;
    }
    scatter(b, mask, [[3.5, 5, 0], [11.5, 3.6, 1], [7.4, 11.4, 2], [15.4, 11, 3]], 3, (S, x, y, k) => {
      const q = [0.2, 0.6, 0.8, 0][k];
      S.part('wood', (s) => s.limb(x, y + 3, 1.1, x, y + 5, 1.1), { shade: false });
      S.part(ramp, (s) => { s.ball(x, y, 4.4 + q, 4 + q * 0.5); s.ball(x - 1.8, y - 2.2, 3); s.ball(x + 1.8, y - 1.6, 2.8); }, { bias: -0.1 + q * 0.08 });
      S.dots([[x - 2, y + 2], [x + 1, y + 1], [x + 3, y - 1], [x, y - 1]], ramp, 1).dots([[x - 2, y - 4], [x - 3, y - 2], [x + 1, y - 3]], ramp, 4);
    });
  },
  hill(b, { theme, mask, v }) {
    const g = ground(theme), c = theme === 'snow' ? cols('8390a6 aebaca d9e0e2 ffffff') : theme === 'hills' ? cols('4a3a22 7a7038 98984e bdb868') : theme === 'marsh' ? cols('2f3c2b 53663a 7a8c4e a3ad66') : cols('201f2a 3a3946 5a5964 85828a');
    const dome = (u) => Math.sqrt(1 - u * u), shade = (u, t, x, y, d) => (d === 1 && u < 0.4 ? 3 : u * 0.9 + t * 0.55 < 0.1 ? 3 : u + t * 0.7 < 0.62 + ((x + y) & 1) * 0.12 ? 2 : u + t * 0.4 < 1 || (x + y) & 1 ? 1 : 0);
    const k = v % 3;
    if (mask & 8) rise(b, 0, 8, 5, 4.5, dome, c, shade); if (mask & 2) rise(b, 16, 8, 5, 4.5, dome, c, shade);
    rise(b, 7 + k, 9, 5.6, 6.4, dome, c, shade); rise(b, 5 + k, 15.6, 6.4, 6.6, dome, c, shade); if (k !== 1) rise(b, 12.4, 14, 3.4, 3.8, dome, c, shade);
    if (theme !== 'snow') put(b, [[3, 13], [12, 12], [8, 6]], g[0]);
  },
  mountain(b, { theme, mask, v }) {
    const c = theme === 'snow' ? cols('2a2f42 4c566e 6f7b92 97a2b4 bcc4ce f6f8f4') : theme === 'hills' ? cols('2a1c1a 4e3a34 73594c 977a64 b89c7e efe6cf') : cols('1f1e29 3e3e49 5e5d63 84807a aba493 e9e2cf'), cap = theme === 'snow' ? 0.5 : 0.24, k = v % 4;
    const face = (f) => (u, t, x, y) => {
      const ridge = Math.sin(t * 6 + f) * 0.14 + 0.04, side = u < ridge;
      if (t < cap + ((x + f) % 3) * 0.05) return side ? 5 : 4;
      return side ? (u < ridge - 0.5 && (x + y) % 5 === 0 ? 2 : (x * 2 + y + f) % 9 < 2 ? 3 : 4) : (x - y + 64) % 6 === 0 ? 2 : u > 0.55 && t > 0.5 ? 0 : 1;
    };
    // Rows overlap: each summit's foot runs five pixels into the tile below, and half-summits fill the saddles.
    const foot = mask & 4 ? 21 : 16, back = mask & 5 ? 14 : 13;
    if (mask & 1) rise(b, 8, 5, 9.4, 18, PEAK(2), c, face(2));
    if (mask & 8) rise(b, 0, back, 6.5, 11, PEAK(5), c, face(5)); if (mask & 2) rise(b, 16, back, 6.5, 11, PEAK(5), c, face(5));
    rise(b, 8, foot, foot > 16 ? 9.4 : 7.8, foot - 3, PEAK(2), c, face(2));
    if (k > 1) rise(b, k === 2 ? 3.4 : 12.6, 16, 3.4, 5, PEAK(1), c, face(1));
  },
  marsh(b, { theme, v, mask, frame }) {
    const w = near(WATER, theme), snow = theme === 'snow', m = snow ? cols('5f6b7c 77859a 93a0b4 aebaca d9e0e2') : MUD;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const d = depth(x, y, mask); if (d < 0) continue; const h = hash2(x >> 1, y >> 1, v + 40); b.set(x, y, d < 1 ? m[1] : h > 0.7 ? m[3] : m[2]); }
    for (const [cx, cy, rx, ry] of v % 2 ? [[5, 5, 4, 2], [11, 11, 4.4, 2.4]] : [[10, 4, 4.4, 2], [4.5, 11, 3.6, 2.4]]) for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (q > 1 || depth(x, y, mask) < 2) continue; b.set(x, y, q > 0.6 && y < cy ? m[0] : w[2]);
      if (y === Math.round(cy) && (x + frame * 2) % 7 < 2) b.set(x, y, w[4]);
    }
    for (const [x, y] of v % 2 ? [[11, 6], [3, 12]] : [[4, 6], [12, 13]]) { const g = snow ? cols('5c503a 8f7c58') : cols('3f5a2a 8ea04a'); for (const [dx, h] of [[-1, 3], [0, 5], [2, 4]]) { for (let k = 0; k < h; k++) b.set(x + dx, y - k, g[k > 1 ? 1 : 0]); if (h > 3) put(b, [[x + dx, y - h], [x + dx, y - h - 1]], pack('6b3f26')); } }
  },
  water(b, { theme, mask, frame, v }, shallow = false) {
    const w = near(WATER, theme), bank = theme === 'snow' ? cols('5f6b7c 93a0b4') : shallow ? [SAND[1], SAND[3]] : [MUD[0], MUD[3]];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const d = depth(x, y, mask); if (d < 0) { if (d > -1) b.set(x, y, bank[1]); continue; }
      const deep = shallow ? 0 : d > 5 ? 1 : 0;
      let c = d < 1 ? bank[0] : d < 2.2 ? (((x + y + frame * 3) % 8) < 5 ? w[4] : w[3]) : deep ? w[1] : shallow ? w[3] : w[2];
      if (d >= 2.2 && ((y + (x >> 3) * 3) % 5 === 1) && (x + frame * 2 + y * 3 + (v % 3) * 0) % 16 < 4) c = deep ? w[3] : w[4];
      b.set(x, y, c);
    }
    if (shallow) for (const [x, y] of [[4, 5], [10, 9], [6, 12]]) if (depth(x, y, mask) > 2) { put(b, [[x, y], [x + 1, y]], pack('a39d8c')); put(b, [[x, y + 1], [x + 1, y + 1]], pack('54525b')); }
    if (theme === 'snow' && !shallow) for (const [x, y, l] of [[3, 4, 5], [9, 10, 5], [5, 12, 3]]) if (depth(x, y, mask) > 2 && depth(x + l, y, mask) > 2) for (let i = 0; i < l; i++) { b.set(x + i, y, pack('edf1ec')); if (i && i < l - 1) b.set(x + i, y - 1, pack('d9e0e2')); b.set(x + i, y + 1, w[1]); }
  },
  shallows(b, o) { PAINT.water(b, o, true); },
  ice(b, { mask, v }) {
    const w = WATER.snow; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const d = depth(x, y, mask); if (d < 0) continue; b.set(x, y, d < 1 ? w[2] : (x - y + 32) % 11 < 2 ? w[4] : w[3]); }
    for (let i = 0; i < 7; i++) put(b, [[3 + i, 5 + ((i * (v + 2)) % 3)]], w[2]);
  },
  snow(b, { theme, v, mask }) {
    const g = GROUND.snow; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const d = theme === 'snow' ? 9 : depth(x, y, mask); if (d < 0) continue; const h = hash2(x >> 2, y >> 1, v + 60); b.set(x, y, d < 1 ? g[1] : h > 0.62 ? g[4] : g[3]); }
    for (const [x, y] of v % 2 ? [[3, 5], [9, 11]] : [[8, 4], [2, 12]]) { for (let i = 0; i < 5; i++) { b.set(x + i, y, g[2]); if (i > 0 && i < 4) b.set(x + i, y - 1, pack('ffffff')); } b.set(x + 5, y - 1, g[2]); }
  },
  stone(b, { theme, v, mask }) {
    const g = theme === 'court' || theme === 'snow' ? cols('45434f 6a6772 8b8891 a5a2a6 c2beb9') : cols('3d3b3c 5a5650 77725f 918a70 aea586');
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      if (theme !== 'court' && depth(x, y, mask) < 0) continue;
      const row = y >> 3, X = x + (row ? 4 : 0), cx = X >> 3, px = X & 7, py = y & 7, k = hash2((cx % 2) + (v % 4) * 2, row, v);
      b.set(x, y, px === 7 || py === 7 ? g[0] : px === 0 || py === 0 ? g[4] : px === 6 || py === 6 ? g[1] : k > 0.7 ? g[3] : g[2]);
    }
    if (v % 5 === 2) put(b, [[3, 3], [4, 4], [4, 5], [5, 6]], g[0]); if (v % 7 === 3) { put(b, [[11, 3], [11, 4]], pack('f3e8c2')); put(b, [[11, 2]], pack('fdc850')); put(b, [[10, 5], [11, 5], [12, 5]], pack('d8c79a')); }
  },
};
/** Roads and bridges are clear overlays; their mask counts neighbouring road or bridge tiles. */
function road(b, { theme, mask, v }) {
  const c = near(ROAD, theme), m = mask;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const X = x + 0.5 - 8, Y = y + 0.5 - 8, half = 3.6 + Math.sin(((m & 5 && !(m & 10) ? y : x) / T) * Math.PI * 2) * 0.4;
    let d = half - Math.hypot(X, Y);
    if (m & 1 && Y < 0) d = Math.max(d, half - Math.abs(X)); if (m & 4 && Y > 0) d = Math.max(d, half - Math.abs(X));
    if (m & 8 && X < 0) d = Math.max(d, half - Math.abs(Y)); if (m & 2 && X > 0) d = Math.max(d, half - Math.abs(Y));
    if (d < 0) continue;
    const h = hash2(x, y, v + 80); b.set(x, y, d < 1 ? (Y < 0 && !(m & 1) ? c[0] : c[1]) : h > 0.9 ? c[1] : h > 0.72 ? c[4] : c[3]);
  }
}
function bridge(b, { mask }) {
  const across = mask & 10 || !(mask & 5), p = PLANK, set = (a, o, c) => (across ? b.set(a, o, c) : b.set(o, a, c));
  for (let a = 0; a < T; a++) for (let o = 3; o < 13; o++) set(a, o, a % 4 === 3 ? p[1] : o === 3 || o === 12 ? p[2] : (a >> 2) & 1 ? p[3] : hash2(a >> 2, o, 3) > 0.8 ? p[3] : p[4]);
  for (let a = 0; a < T; a++) { set(a, 2, p[4]); set(a, 3, p[1]); set(a, 13, p[3]); set(a, 14, p[0]); if (across) b.set(a, 15, pack('14202a')); }
  for (const a of [1, 9]) for (const o of [0, 1, 2]) { set(a, o, p[3]); set(a + 1, o, p[1]); set(a, o + 12, p[3]); set(a + 1, o + 12, p[0]); }
}
export const TILE_IDS = [...Object.keys(PAINT), 'road', 'bridge'];
export const THEMES = Object.keys(GROUND);
export function renderTile(id, { theme = 'marsh', variant = 0, mask = 15, frame = 0 } = {}) {
  const o = { theme: GROUND[theme] ? theme : 'marsh', v: Math.abs(variant | 0) % 64, mask: mask & 15, frame: ((frame % 4) + 4) % 4 };
  if (id === 'road' || id === 'bridge') { const b = new Bitmap(T, T); (id === 'road' ? road : bridge)(b, o); return { bmp: b, ax: 0, ay: 0 }; }
  if (!PAINT[id]) return null;
  const b = base(o.theme, o.v); PAINT[id](b, o);
  return { bmp: b, ax: 0, ay: 0 };
}
