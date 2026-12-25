// Brushes for full-screen pictures: dithered skies and floors, ridges, trees, masonry, water, light.
import { Sculpt, hash2 } from './raster.js';
import { MAT } from './palette.js';

export const W = 640, H = 360;
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const bayer = (x, y) => (B[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
/** Smooth value noise, 0 to 1. */
export function noise(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash2(i, j, s) * (1 - a) + hash2(i + 1, j, s) * a) * (1 - b) + (hash2(i, j + 1, s) * (1 - a) + hash2(i + 1, j + 1, s) * a) * b;
}
const fbm = (x, y, s) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

export class Picture extends Sculpt {
  constructor(o = {}) { super(W, H, o); }
  put(x, y, ramp, l) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (ramp) this.mat[i] = this.id(ramp); this.lev[i] = l < 0 ? 0 : l > 5 ? 5 : l; }
  /** Vertical gradient through [ramp, step] stops, dithered. `tex` adds banks of cloud or grass; `stretch` flattens them. */
  gradient(y0, y1, stops, { tex = 0, sx = 0.02, sy = 0.06, seed = 1, x0 = 0, x1 = W, persp = false, spread = 0.7 } = {}) {
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
      const t = (y - y0) / (y1 - y0), k = persp ? 0.35 + t * 1.4 : 1;
      for (let x = x0; x < x1; x++) {
        let v = t * (stops.length - 1); if (tex) v += (fbm(((x - 320) * sx) / k, persp ? Math.log(0.12 + t) * 9 : y * sy, seed) - 0.5) * tex;
        v += (bayer(x, y) - 0.5) * spread; const s = stops[v < 0 ? 0 : v > stops.length - 1 ? stops.length - 1 : Math.round(v)]; this.put(x, y, s[0], s[1]);
      }
    }
    return this;
  }
  /** A hill line filled downward: lit crest, dithered body. */
  ridge(base, amp, freq, seed, ramp, [crest, body, foot], { jag = 0, to = H, depth = 50 } = {}) {
    const top = [];
    for (let x = 0; x < W; x++) {
      const h = base - amp * (fbm(x * freq, seed * 7.3, seed) * 2 - 0.7) - (jag ? Math.abs(((x * freq * 3 + noise(x * 0.03, seed) * 2) % 2) - 1) * jag : 0), y0 = Math.round(h); top.push(y0);
      for (let y = Math.max(0, y0); y < to; y++) { const d = (y - y0) / depth, up = x && top[x - 1] > y0; this.put(x, y, ramp, y - y0 < (up ? 3 : 1) ? crest : d + (bayer(x, y) - 0.5) * 0.6 + (fbm(x * 0.05, y * 0.08, seed + 9) - 0.5) * 0.5 > 0.6 ? foot : body); }
    }
    return top;
  }
  /** Jagged peaks with a lit and a shaded face. */
  peaks(base, list, ramp, cap = 'shroud', lev = [4, 3, 2, 1]) {
    for (const [cx, w, h, s = 1] of list) for (let x = Math.floor(cx - w); x < cx + w; x++) {
      const u = (x - cx) / w, top = base - h * Math.max(0, 1 - Math.abs(u) + (noise(x * 0.12, s, s) - 0.5) * 0.16 * (1 - Math.abs(u)) * 2);
      for (let y = Math.floor(top); y < base; y++) {
        const t = (y - base + h) / h, ridge = (noise(y * 0.07, s + 4, 3) - 0.5) * 0.32, lit = u < ridge, snow = cap && t < 0.36 + (noise(x * 0.15, s, 8) - 0.5) * 0.24, v = bayer(x, y) * 0.5 + noise(x * 0.09 + y * 0.05, y * 0.04, s) * 0.7;
        this.put(x, y, snow ? cap : ramp, snow ? (lit ? 5 : 3) - (v > 0.8 ? 1 : 0) : lit ? (v > 0.62 ? lev[1] : lev[0]) : v > 0.6 ? lev[3] : lev[2]);
      }
    }
    return this;
  }
  water(y0, y1, ramp, [far, mid, near], { seed = 3, glint = 4, light = null } = {}) {
    this.gradient(y0, y1, [[ramp, far], [ramp, mid], [ramp, near]], { tex: 1.1, sx: 0.012, seed, persp: true });
    for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), n = 5 + t * 6; for (let i = 0; i < n; i++) if (hash2(i, y, seed) > 0.62) { const x = hash2(i, y, seed + 1) * W, L = 4 + t * 26 * hash2(i, y, seed + 2); for (let q = 0; q < L; q++) this.put(x + q, y, ramp, glint - (q < 2 || q > L - 3 ? 1 : 0)); } }
    if (light) for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), w = light.w * (0.5 + t * 1.6); for (let k = 0; k < 3; k++) { const x = light.x + (hash2(y, k, 7) - 0.5) * w, L = 2 + hash2(y, k, 8) * w * 0.55; if (hash2(y, k, 9) > 0.35) for (let q = 0; q < L; q++) this.put(x + q - L / 2, y, light.ramp, light.l ?? 4); } }
    return this;
  }
  /** Lifts brightness in a dithered pool and warms it toward `ramp` near the middle. */
  glow(cx, cy, rx, ry, { ramp = null, lift = 2, core = 0.35 } = {}) {
    for (let y = Math.max(0, cy - ry) | 0; y < Math.min(H, cy + ry); y++) for (let x = Math.max(0, cx - rx) | 0; x < Math.min(W, cx + rx); x++) {
      const q = Math.hypot((x - cx) / rx, (y - cy) / ry); if (q >= 1) continue; const i = y * W + x, v = (1 - q) * lift, up = Math.floor(v + bayer(x, y));
      this.lev[i] = Math.min(5, this.lev[i] + up); if (ramp && 1 - q + (bayer(x, y) - 0.5) * 0.35 > 1 - core) this.mat[i] = this.id(ramp);
    }
    return this;
  }
  /** Darkens toward the frame edges, or below a line, in dithered steps. */
  shade(fn) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.floor(fn(x, y) + bayer(x, y)); if (n > 0) this.lev[i] = Math.max(0, this.lev[i] - n); } return this; }
  vignette(k = 1.5, r = 0.72) { return this.shade((x, y) => Math.max(0, Math.hypot((x - 320) / 460, (y - 170) / 300) - r) * k * 4); }
  stars(n, y1, seed = 5, ramp = 'frost') { for (let i = 0; i < n; i++) { const x = hash2(i, 1, seed) * W, y = hash2(i, 2, seed) ** 1.4 * y1; this.put(x, y, ramp, hash2(i, 3, seed) > 0.8 ? 5 : 3); } return this; }
  snowfall(n, seed = 6, slant = 0) { for (let i = 0; i < n; i++) { const x = hash2(i, 1, seed) * W, y = hash2(i, 2, seed) * H, big = hash2(i, 3, seed) > 0.8; this.put(x + slant, y, 'shroud', 5); if (big) { this.put(x + 1, y, 'shroud', 5); this.put(x, y + 1, 'shroud', 4); this.put(x + 1, y + 1, 'shroud', 4); } } return this; }
  rain(n, seed = 7) { for (let i = 0; i < n; i++) { const x = hash2(i, 1, seed) * W, y = hash2(i, 2, seed) * H, L = 6 + hash2(i, 3, seed) * 8; for (let q = 0; q < L; q++) this.put(x - q * 0.35, y + q, 'frost', q > L - 3 ? 3 : 2); } return this; }
  /** Blades of grass or reeds, larger toward the viewer. */
  tufts(n, y0, y1, ramp, { seed = 11, h = 7, levels = [1, 3, 4], x0 = 0, x1 = W, tip = null, avoid = null } = {}) {
    const spots = Array.from({ length: n }, (_, i) => [x0 + hash2(i, 1, seed) * (x1 - x0), y0 + hash2(i, 2, seed) ** 0.8 * (y1 - y0), i]).sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of spots) { if (avoid?.(x, y)) continue; const k = 0.35 + ((y - y0) / (y1 - y0 || 1)) * 0.9, m = 3 + ((i * 7) % 4); for (let b = 0; b < m; b++) { const L = h * k * (0.6 + hash2(i, b, seed + 3) * 0.8), dx = (b - (m - 1) / 2) * 0.9 * k, lean = (hash2(i, b, seed + 4) - 0.5) * L * 0.6 + dx; for (let q = 0; q < L; q++) this.put(x + dx + (lean * q) / L, y - q, ramp, levels[Math.min(2, Math.floor((q / L) * 3))]); if (tip && b % 2) { this.put(x + dx + lean, y - L, tip, 3); this.put(x + dx + lean, y - L - 1, tip, 4); this.put(x + dx + lean, y - L - 2, tip, 3); } } }
    return this;
  }
  stones(n, y0, y1, ramp = 'stone', { seed = 13, r = 5, moss = true, avoid = null } = {}) {
    for (let i = 0; i < n; i++) { const x = hash2(i, 1, seed) * W, t = hash2(i, 2, seed), y = y0 + t * (y1 - y0), k = r * (0.3 + t * 0.8) * (0.6 + hash2(i, 3, seed) * 0.7); if (avoid?.(x, y)) continue; this.part(ramp, (s) => { s.ball(x, y, k * 1.4, k); s.ball(x + k * 0.9, y + k * 0.25, k * 0.8, k * 0.6); }); if (moss && i % 2) this.part('mosstuft', (s) => s.ball(x - k * 0.2, y - k * 0.6, k * 0.9, k * 0.35), { line: false, shade: false }); }
    return this;
  }
  /** Leafy tree: gnarled trunk, clumps of canopy lit from the left. */
  tree(x, y, k, ramp = 'forest', { bare = false, seed = 1, trunk = 'wood', bias = 0 } = {}) {
    const r = (i) => hash2(i, seed, 77) - 0.5;
    this.part(trunk, (s) => { s.chain([[x, y, 5 * k], [x + r(1) * 8 * k, y - 18 * k, 3.6 * k], [x + r(2) * 14 * k, y - 38 * k, 2.8 * k]]); s.limb(x - 7 * k, y + 1 * k, 1.6 * k, x, y - 6 * k, 3 * k); s.limb(x + 8 * k, y + 1 * k, 1.6 * k, x, y - 6 * k, 3 * k); const n = bare ? 7 : 3; for (let i = 0; i < n; i++) { const a = -1.3 + (2.6 * i) / (n - 1), y0 = y - (20 + i * 2.4) * k, L = (18 + r(i + 5) * 10) * k; s.chain([[x + r(1) * 6 * k, y0, 2.2 * k], [x + Math.sin(a) * L * 0.6, y0 - Math.cos(a) * L * 0.7, 1.4 * k], [x + Math.sin(a) * L * 1.15 + r(i) * 6 * k, y0 - Math.cos(a) * L * 1.2, 0.5 * k]]); } }, { bias });
    if (!bare) { const blobs = [[0, -56, 17], [-15, -46, 13], [15, -45, 13], [-7, -64, 11], [9, -62, 11], [0, -42, 13]]; blobs.forEach(([bx, by, br], i) => this.part(ramp, (s) => { const X = x + (bx + r(i) * 6) * k, Y = y + (by + r(i + 3) * 5) * k; s.ball(X, Y, br * k, br * 0.82 * k); for (let q = 0; q < 6; q++) { const a = q * 1.05; s.ball(X + Math.cos(a) * br * 0.72 * k, Y + Math.sin(a) * br * 0.55 * k, br * 0.42 * k); } }, { dither: 0.16, bias: bias - 0.04 })); }
    return this;
  }
  pine(x, y, k, ramp = 'teal', { snow = true, bias = 0 } = {}) {
    this.part('wood', (s) => s.limb(x, y, 2 * k, x, y - 8 * k, 2 * k), { bias });
    for (let i = 0; i < 5; i++) { const w = (16 - i * 2.9) * k, yy = y - (6 + i * 9) * k, pts = [[x, yy - 15 * k]]; for (let q = 0; q <= 6; q++) pts.push([x + w - (q * w) / 3, yy + (q % 2 ? -2.5 : 1) * k]); this.part(ramp, (s) => s.poly(pts, { bevel: 3 * k }), { bias: bias - 0.05 }); if (snow) this.part('shroud', (s) => s.poly([[x, yy - 15 * k], [x - w * 0.85, yy - 1 * k], [x - w * 0.4, yy - 4 * k], [x - w * 0.1, yy - 6 * k], [x + w * 0.35, yy - 5 * k]], { bevel: 1.5 * k }), { line: false, shade: false, min: 3 }); }
    return this;
  }
  /** Coursed stone inside a polygon. */
  masonry(pts, { ramp = 'stone', bh = 8, bw = 16, bias = 0, seed = 2, bevel = 3, moss = 0 } = {}) {
    this.part(ramp, (s) => s.poly(pts, { bevel }), { bias }); const box = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))], id = this.id(ramp);
    const rows = []; // where the outline crosses each row
    const inside = (x, y) => { let r = rows[y | 0]; if (!r) { r = rows[y | 0] = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y) r.push(((xj - xi) * (y - yi)) / (yj - yi) + xi); } } let c = false; for (const q of r) if (x < q) c = !c; return c; };
    for (let y = Math.max(0, Math.floor(box[1])); y < Math.min(H, box[3]); y++) for (let x = Math.max(0, Math.floor(box[0])); x < Math.min(W, box[2]); x++) {
      const i = y * W + x; if (this.mat[i] !== id || !inside(x + 0.5, y + 0.5)) continue; const row = Math.floor((y - box[1]) / bh), X = x + (row & 1 ? bw / 2 : 0) + Math.floor(hash2(row, 1, seed) * 5), col = Math.floor(X / bw), py = Math.floor(y - box[1]) % bh, px = X % bw | 0, h = hash2(col, row, seed);
      if (py === bh - 1 || px === bw - 1) this.lev[i] = Math.max(1, this.lev[i] - 2); else if (py === 0 || px === 0) this.lev[i] = Math.min(5, this.lev[i] + 1); else if (h > 0.78) this.lev[i] = Math.max(1, this.lev[i] - 1); else if (h < 0.1) this.lev[i] = Math.min(5, this.lev[i] + 1);
      if (moss && py < 3 && hash2(x >> 1, row, seed + 5) < moss) { this.mat[i] = MAT.mosstuft; this.lev[i] = 2 + (py === 0); }
    }
    return this;
  }
  /** Boards running along x or y. */
  planks(pts, { ramp = 'wood', size = 10, vertical = false, bias = 0, seed = 3 } = {}) {
    this.part(ramp, (s) => s.poly(pts, { bevel: 2 }), { bias }); const id = this.id(ramp), x0 = Math.min(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), x1 = Math.max(...pts.map((p) => p[0])), y1 = Math.max(...pts.map((p) => p[1]));
    for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) { const i = y * W + x; if (this.mat[i] !== id) continue; const a = vertical ? x - x0 : y - y0, b = vertical ? y : x, k = Math.floor(a / size), p = Math.floor(a) % size; if (p === size - 1) this.lev[i] = 1; else if (p === 0) this.lev[i] = Math.min(5, this.lev[i] + 1); else if (noise(b * 0.06, a * 0.9, seed + k) > 0.68) this.lev[i] = Math.max(1, this.lev[i] - 1); }
    return this;
  }
  flame(x, y, k = 1, seed = 0) {
    this.part('fire', (s) => { s.ball(x, y - 3 * k, 4.6 * k, 4 * k); for (const [dx, h, w] of [[-3, 10, 2.4], [0, 16, 3], [3, 11, 2.4]]) s.poly([[x + (dx - w) * k, y - 3 * k], [x + (dx + ((seed + dx) % 3) * 0.8) * k, y - h * k], [x + (dx + w) * k, y - 3 * k]], { bevel: 1.5 }); }, { flat: 3, line: false, shade: false });
    this.part('fire', (s) => { s.ball(x, y - 2.6 * k, 3 * k, 2.8 * k); s.poly([[x - 2.4 * k, y - 3 * k], [x + 0.6 * k, y - 11 * k], [x + 2.4 * k, y - 3 * k]], { bevel: 1 }); }, { flat: 4, line: false, shade: false }); this.part('fire', (s) => s.ball(x, y - 2 * k, 1.7 * k, 2.2 * k), { flat: 5, line: false, shade: false }); return this;
  }
  candle(x, y, h, r = 2) { this.part('wax', (s) => { s.limb(x, y, r, x, y - h, r); s.ball(x, y, r * 1.8, r * 0.7); }, { shade: false }); this.put(x, y - h - r, 'ink', 0); return this.flame(x, y - h - r + 1, r * 0.34); }
}
