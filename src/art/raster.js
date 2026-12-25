// A tiny software sculptor. Parts are unions of balls, limbs and bevelled polygons, lit per pixel and snapped to a
// six-step ramp. Overlapping parts get a coloured line and a contact shadow; the finished sprite gets an ink outline.
import { MAT, PACKED, INK } from './palette.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** An RGBA image that needs no DOM. `px` is one packed little-endian RGBA value per pixel. */
export class Bitmap {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint32Array(w * h); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.px[y * this.w + x]; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; }
  /** Copies `src` over this one, skipping transparent pixels. */
  draw(src, dx = 0, dy = 0, sx = 0, sy = 0, w = src.w, h = src.h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = src.get(sx + x, sy + y);
      if (c >>> 24) this.set(dx + x, dy + y, c);
    }
    return this;
  }
  crop(x, y, w, h) { const b = new Bitmap(w, h); b.draw(this, 0, 0, x, y, w, h); return b; }
  flip() {
    const b = new Bitmap(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) b.px[y * this.w + x] = this.px[y * this.w + this.w - 1 - x];
    return b;
  }
  map(fn) {
    const b = new Bitmap(this.w, this.h);
    for (let i = 0; i < this.px.length; i++) if (this.px[i] >>> 24) b.px[i] = fn(this.px[i], i % this.w, (i / this.w) | 0);
    return b;
  }
  count() { let n = 0; for (const c of this.px) if (c >>> 24) n++; return n; }
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const hash2 = (x, y, s = 0) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export class Sculpt {
  /** `mirror` draws for a sprite that will be flipped, keeping the light on the viewer's left. */
  constructor(w, h, { mirror = false, swap = null, dither = 0 } = {}) {
    this.w = w; this.h = h; this.n = w * h;
    this.mat = new Uint8Array(this.n); this.lev = new Uint8Array(this.n);
    this.soft = new Uint8Array(this.n); // 1: glow pixel, never outlined
    this.mirror = mirror; this.dither = dither;
    this.swap = swap;
    const lx = mirror ? 0.42 : -0.42, ly = -0.72, lz = 0.55, m = Math.hypot(lx, ly, lz);
    this.L = [lx / m, ly / m, lz / m];
    this.m = [1, 0, 0, 1, 0, 0]; this.stack = [];
    this.tz = new Float32Array(this.n); this.tl = new Float32Array(this.n); this.tm = new Uint8Array(this.n);
    this.tz.fill(-1e9); this.bb = [w, h, 0, 0]; // area touched by the current part
  }
  id(name) { return MAT[(this.swap && this.swap[name]) || name] || MAT.ink; }

  // Transforms
  push(x = 0, y = 0, rot = 0, sx = 1, sy = sx) {
    this.stack.push(this.m);
    const [a, b, c, d, e, f] = this.m, C = Math.cos(rot), S = Math.sin(rot);
    const A = C * sx, B = S * sx, D = -S * sy, E = C * sy;
    this.m = [a * A + c * B, b * A + d * B, a * D + c * E, b * D + d * E, a * x + c * y + e, b * x + d * y + f];
    return this;
  }
  pop() { this.m = this.stack.pop(); return this; }
  at(x, y, rot, fn, s = 1) { this.push(x, y, rot, s); fn(this); this.pop(); return this; }
  pt(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  get scale() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); }

  // Parts
  /** Draws one part. opts: line (outline over what is behind), shade (contact shadow), bias, flat, behind, gloss. */
  part(ramp, fn, opts = {}) {
    this.bb = [this.w, this.h, 0, 0]; this.cur = this.id(ramp); this.bias = opts.bias || 0;
    fn(this);
    this.commit(opts);
    return this;
  }
  use(ramp, bias = 0) { this.cur = this.id(ramp); this.bias = bias; return this; }
  plot(i, z, nx, ny, nz) {
    if (z <= this.tz[i]) return;
    const L = this.L;
    this.tz[i] = z; this.tm[i] = this.cur;
    this.tl[i] = 0.24 + 0.82 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) + this.bias;
  }
  bounds(x0, y0, x1, y1) {
    const r = [clamp(Math.floor(x0), 0, this.w), clamp(Math.floor(y0), 0, this.h), clamp(Math.ceil(x1) + 1, 0, this.w), clamp(Math.ceil(y1) + 1, 0, this.h)], b = this.bb;
    b[0] = Math.min(b[0], r[0]); b[1] = Math.min(b[1], r[1]); b[2] = Math.max(b[2], r[2]); b[3] = Math.max(b[3], r[3]);
    return r;
  }
  ball(cx, cy, rx, ry = rx, rot = 0, z = 0) {
    this.push(cx, cy, rot);
    const [a, b, c, d, e, f] = this.m, det = a * d - b * c, R = Math.max(rx, ry) * this.scale + 1, s = this.scale;
    const [x0, y0, x1, y1] = this.bounds(e - R, f - R, e + R, f + R);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const px = x + 0.5 - e, py = y + 0.5 - f;
      const u = (d * px - c * py) / det / rx, v = (a * py - b * px) / det / ry, q = u * u + v * v;
      if (q >= 1) continue;
      const w = Math.sqrt(1 - q);
      let nx = u / rx, ny = v / ry; const nz = w / Math.min(rx, ry);
      const wx = (a * nx + c * ny) / s, wy = (b * nx + d * ny) / s, m = Math.hypot(wx, wy, nz) || 1;
      this.plot(y * this.w + x, z + w * Math.min(rx, ry) * s, wx / m, wy / m, nz / m);
    }
    this.pop(); return this;
  }
  limb(ax, ay, ar, bx, by, br = ar, z = 0) {
    const s = this.scale; [ax, ay] = this.pt(ax, ay); [bx, by] = this.pt(bx, by); ar *= s; br *= s;
    const R = Math.max(ar, br), dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-6;
    const [x0, y0, x1, y1] = this.bounds(Math.min(ax, bx) - R, Math.min(ay, by) - R, Math.max(ax, bx) + R, Math.max(ay, by) + R);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const px = x + 0.5, py = y + 0.5, t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
      const r = ar + (br - ar) * t, ux = px - ax - dx * t, uy = py - ay - dy * t, q = (ux * ux + uy * uy) / (r * r);
      if (q >= 1) continue;
      const w = Math.sqrt(1 - q);
      this.plot(y * this.w + x, z + w * r, ux / r, uy / r, w);
    }
    return this;
  }
  /** Smooth chain of limbs. pts: [x, y, r][] */
  chain(pts, z = 0) { for (let i = 1; i < pts.length; i++) this.limb(...pts[i - 1], ...pts[i], z); return this; }
  /** Bevelled polygon. bevel is how far the rounded edge reaches in; tilt [x, y] leans the flat face. */
  poly(pts, { bevel = 2.5, z = 0, tilt = [0, 0], puff = 0.85 } = {}) {
    const P = pts.map((q) => this.pt(q[0], q[1])), n = P.length; bevel *= this.scale;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const [x, y] of P) { ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
    const [x0, y0, x1, y1] = this.bounds(ax, ay, bx, by), cross = [], close = [];
    for (let y = y0; y < y1; y++) {
      // Once per row: where the outline crosses it, and which edges can reach it with their bevel.
      const py = y + 0.5; cross.length = close.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = P[i][1], yj = P[j][1];
        if (yi > py !== yj > py) cross.push(((P[j][0] - P[i][0]) * (py - yi)) / (yj - yi) + P[i][0]);
        if (Math.min(yi, yj) - bevel < py && Math.max(yi, yj) + bevel > py) close.push(i, j);
      }
      if (!cross.length) continue;
      for (let x = x0; x < x1; x++) {
        const px = x + 0.5; let inside = false, sx = 0, sy = 0, sw = 0, best = 1e9;
        for (const q of cross) if (px < q) inside = !inside;
        if (!inside) continue;
        for (let e = 0; e < close.length; e += 2) {
          const [xi, yi] = P[close[e]], [xj, yj] = P[close[e + 1]];
          if (Math.min(xi, xj) - bevel > px || Math.max(xi, xj) + bevel < px) continue;
          const dx = xj - xi, dy = yj - yi, t = clamp(((px - xi) * dx + (py - yi) * dy) / (dx * dx + dy * dy || 1e-6), 0, 1);
          const ex = xi + dx * t - px, ey = yi + dy * t - py, D = Math.hypot(ex, ey);
          best = Math.min(best, D);
          if (D < bevel) { const w = (1 - D / bevel) ** 2 / (D + 0.35); sx += ex * w; sy += ey * w; sw += w; }
        }
        let nx = tilt[0], ny = tilt[1], h = 1;
        if (sw) {
          const m = Math.hypot(sx, sy) || 1, k = (1 - best / bevel) * puff;
          nx += (sx / m) * k; ny += (sy / m) * k; h = best / bevel;
        }
        const q = nx * nx + ny * ny, nz = Math.sqrt(Math.max(0.05, 1 - q)), m = Math.hypot(nx, ny, nz);
        this.plot(y * this.w + x, z + h * bevel * 0.6, nx / m, ny / m, nz / m);
      }
    }
    return this;
  }
  level(l, x, y, dither) {
    if (dither) l += (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * dither;
    return l < 0.32 ? 1 : l < 0.53 ? 2 : l < 0.76 ? 3 : l < 0.965 ? 4 : 5;
  }
  commit({ line = true, shade = true, flat = 0, max = 5, min = 1, dither = this.dither, behind = false, soft = false } = {}) {
    const { w, h, tz, mat, lev } = this, x0 = Math.max(0, this.bb[0] - 2), y0 = Math.max(0, this.bb[1] - 2), x1 = Math.min(w, this.bb[2] + 2), y1 = Math.min(h, this.bb[3] + 3), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && tz[y * w + x] > -1e8;
    if (!behind) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * w + x;
      if (!mat[i] || on(x, y)) continue;
      const edge = on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1);
      if (line && edge) {
        const j = on(x, y - 1) ? i - w : on(x - 1, y) ? i - 1 : on(x + 1, y) ? i + 1 : i + w;
        mat[i] = this.tm[j]; lev[i] = 0; this.soft[i] = 0;
      } else if (shade && lev[i] > 1 && (on(x, y - 2) || on(x + (this.mirror ? 1 : -1), y - 1))) lev[i]--;
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * w + x;
      if (tz[i] < -1e8 || (behind && mat[i])) continue;
      mat[i] = this.tm[i]; this.soft[i] = soft ? 1 : 0;
      lev[i] = flat || clamp(this.level(this.tl[i], x, y, dither), min, max);
    }
    for (let y = y0; y < y1; y++) tz.fill(-1e9, y * w + x0, y * w + x1);
  }

  // Hand-placed detail
  raw(x, y, m, l, soft = 0) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (m) this.mat[i] = m; else if (!this.mat[i]) return;
    this.lev[i] = l; this.soft[i] = soft;
  }
  /** One pixel in ramp step `l`; with ramp null, only the level changes. */
  dot(x, y, ramp, l) {
    const k = this.scale, m = ramp && this.id(ramp), [a, b] = this.pt(x, y);
    if (k < 1.2) { this.raw(a, b, m, l); return this; }
    const [c, d] = this.pt(x + 1, y + 1); // enlarged parts need every covered pixel, or features break up
    for (let v = Math.round(Math.min(b, d)); v < Math.round(Math.max(b, d)); v++) for (let u = Math.round(Math.min(a, c)); u < Math.round(Math.max(a, c)); u++) this.raw(u, v, m, l);
    return this;
  }
  dots(list, ramp, l) { for (const [x, y] of list) this.dot(x, y, ramp, l); return this; }
  line(x0, y0, x1, y1, ramp, l, { over = false, soft = 0 } = {}) {
    [x0, y0] = this.pt(x0, y0); [x1, y1] = this.pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(x0 + ((x1 - x0) * i) / n), y = Math.floor(y0 + ((y1 - y0) * i) / n);
      if (over && !(x >= 0 && y >= 0 && x < this.w && y < this.h && this.mat[y * this.w + x])) continue;
      this.raw(x, y, ramp && this.id(ramp), l, soft);
    }
    return this;
  }
  /** Hand-drawn pixel grid. key maps a character to [ramp, step]; space and '.' are clear. */
  grid(rows, x, y, key) {
    const W = Math.max(...rows.map((r) => r.length)), H = rows.length, [a, b, c, d, e, f] = this.m, det = a * d - b * c;
    const cs = [[x, y], [x + W, y], [x, y + H], [x + W, y + H]].map((q) => this.pt(...q));
    const [x0, y0, x1, y1] = this.bounds(Math.min(...cs.map((q) => q[0])), Math.min(...cs.map((q) => q[1])), Math.max(...cs.map((q) => q[0])), Math.max(...cs.map((q) => q[1])));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
      const ox = px + 0.5 - e, oy = py + 0.5 - f, u = Math.floor((d * ox - c * oy) / det - x), v = Math.floor((a * oy - b * ox) / det - y);
      const ch = v >= 0 && v < H && u >= 0 ? rows[v][u] : null;
      if (ch && ch !== ' ' && ch !== '.' && key[ch]) this.raw(px, py, this.id(key[ch][0]), key[ch][1], key[ch][2] || 0);
    }
    return this;
  }
  /** Shifts the level of already drawn pixels in local shape space: fn(x, y, level, mat) returns a new level or undefined. */
  touch(fn) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x; if (!this.mat[i]) continue;
      const l = fn(x, y, this.lev[i], this.mat[i]); if (l !== undefined) this.lev[i] = l === null ? 0 : l;
      if (l === null) this.mat[i] = 0;
    }
    return this;
  }
  outline() {
    const { w, h, mat, lev, soft } = this, out = [];
    const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mat[y * w + x] && !soft[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (mat[y * w + x]) continue;
      if (solid(x, y + 1) && lev[(y + 1) * w + x] >= 3) out.push([y * w + x, mat[(y + 1) * w + x]]);
      else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) out.push([y * w + x, MAT.ink]);
    }
    for (const [i, m] of out) { mat[i] = m; lev[i] = 0; }
    return this;
  }
  bitmap() {
    const b = new Bitmap(this.w, this.h);
    for (let i = 0; i < this.n; i++) if (this.mat[i]) b.px[i] = this.mat[i] === MAT.ink && !this.lev[i] ? INK : PACKED[this.mat[i]][this.lev[i]];
    return this.mirror ? b.flip() : b;
  }
}
