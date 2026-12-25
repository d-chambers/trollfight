// A tiny software sculptor. Parts are unions of balls, limbs and bevelled polygons, lit per pixel and snapped to a
// six-step ramp. Overlapping parts get a coloured line and a contact shadow; the finished sprite gets an ink outline.
import { DETAIL } from '../core/draw.js';
import { MAT, PACKED, INK } from './palette.js';

/** Shapes and anchors are in logical pixels; pictures have `D` image pixels to each, every way. */
const D = DETAIL;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** An RGBA image that needs no DOM. `px` is one packed little-endian RGBA value per pixel; `density` of them make a logical pixel. */
export class Bitmap {
  constructor(w, h, density = 1) { this.w = w; this.h = h; this.density = density; this.px = new Uint32Array(w * h); }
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
  crop(x, y, w, h) { const b = new Bitmap(w, h, this.density); b.draw(this, 0, 0, x, y, w, h); return b; }
  flip() {
    const b = new Bitmap(this.w, this.h, this.density);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) b.px[y * this.w + x] = this.px[y * this.w + this.w - 1 - x];
    return b;
  }
  map(fn) {
    const b = new Bitmap(this.w, this.h, this.density);
    for (let i = 0; i < this.px.length; i++) if (this.px[i] >>> 24) b.px[i] = fn(this.px[i], i % this.w, (i / this.w) | 0);
    return b;
  }
  count() { let n = 0; for (const c of this.px) if (c >>> 24) n++; return n; }
  /** Twice the pixels each way, with stair steps cut into slopes. For pictures set by hand, pixel by pixel. */
  doubled() {
    const b = new Bitmap(this.w * 2, this.h * 2, this.density * 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) quarters((i, j) => this.get(x + i, y + j)).forEach((c, k) => { b.px[(y * 2 + (k >> 1)) * b.w + x * 2 + (k & 1)] = c; });
    return b;
  }
}
/**
 * The four quarters of a pixel, given its neighbours. Where an edge runs aslant past a corner, the corner takes the colour
 * from across it; a square corner stays square, or a D would turn into an O.
 */
export function quarters(at) {
  const c = at(0, 0), n = at(0, -1), w = at(-1, 0), e = at(1, 0), s = at(0, 1);
  const pick = (a, b, p, q, i, j) => (a === b && a !== p && b !== q && (at(-i, j) === c || at(i, -j) === c || at(i, j) !== a) ? a : c);
  return [pick(w, n, e, s, -1, -1), pick(n, e, w, s, 1, -1), pick(w, s, n, e, -1, 1), pick(s, e, n, w, 1, 1)];
}

/** Width of a drawn line, in logical pixels. */
const LINE = 0.75;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const hash2 = (x, y, s = 0) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export class Sculpt {
  /** `mirror` draws for a sprite that will be flipped, keeping the light on the viewer's left. */
  constructor(w, h, { mirror = false, swap = null, dither = 0 } = {}) {
    w = Math.round(w * D); h = Math.round(h * D);
    this.w = w; this.h = h; this.n = w * h; // in image pixels
    this.mat = new Uint8Array(this.n); this.lev = new Uint8Array(this.n);
    this.soft = new Uint8Array(this.n); // 1: glow pixel, never outlined
    this.mirror = mirror; this.dither = dither;
    this.swap = swap;
    const lx = mirror ? 0.42 : -0.42, ly = -0.72, lz = 0.55, m = Math.hypot(lx, ly, lz);
    this.L = [lx / m, ly / m, lz / m];
    this.m = [D, 0, 0, D, 0, 0]; this.stack = [];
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
    const [x0, y0, x1, y1] = this.bounds(ax, ay, bx, by), cross = [], near = new Float64Array(n * 7);
    const flat = Math.hypot(tilt[0], tilt[1], Math.sqrt(Math.max(0.05, 1 - tilt[0] ** 2 - tilt[1] ** 2))), fz = Math.sqrt(Math.max(0.05, 1 - tilt[0] ** 2 - tilt[1] ** 2)) / flat;
    for (let y = y0; y < y1; y++) {
      // Once per row: where the outline crosses it, and which edges can reach it with their bevel.
      const py = y + 0.5; let edges = 0; cross.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1];
        if (yi > py !== yj > py) cross.push(((xj - xi) * (py - yi)) / (yj - yi) + xi);
        if (Math.min(yi, yj) - bevel < py && Math.max(yi, yj) + bevel > py) {
          const dx = xj - xi, dy = yj - yi;
          near[edges] = xi; near[edges + 1] = yi; near[edges + 2] = dx; near[edges + 3] = dy; near[edges + 4] = dx * dx + dy * dy || 1e-6;
          near[edges + 5] = Math.min(xi, xj) - bevel; near[edges + 6] = Math.max(xi, xj) + bevel; edges += 7;
        }
      }
      cross.sort((p, q) => p - q);
      for (let c = 0; c + 1 < cross.length; c += 2) for (let x = Math.max(x0, Math.ceil(cross[c] - 0.5)); x < x1 && x + 0.5 < cross[c + 1]; x++) {
        const px = x + 0.5; let sx = 0, sy = 0, sw = 0, best = 1e9;
        for (let e = 0; e < edges; e += 7) {
          if (near[e + 5] > px || near[e + 6] < px) continue;
          const xi = near[e], yi = near[e + 1], dx = near[e + 2], dy = near[e + 3], t = clamp(((px - xi) * dx + (py - yi) * dy) / near[e + 4], 0, 1);
          const ex = xi + dx * t - px, ey = yi + dy * t - py, far = Math.sqrt(ex * ex + ey * ey);
          if (far < best) best = far;
          if (far < bevel) { const w = (1 - far / bevel) ** 2 / (far + 0.35); sx += ex * w; sy += ey * w; sw += w; }
        }
        if (!sw) { this.plot(y * this.w + x, z + bevel * 0.6, tilt[0] / flat, tilt[1] / flat, fz); continue; }
        const l = Math.sqrt(sx * sx + sy * sy) || 1, k = (1 - best / bevel) * puff, nx = tilt[0] + (sx / l) * k, ny = tilt[1] + (sy / l) * k;
        const q = nx * nx + ny * ny, nz = Math.sqrt(Math.max(0.05, 1 - q)), m = Math.sqrt(q + nz * nz);
        this.plot(y * this.w + x, z + best * 0.6, nx / m, ny / m, nz / m);
      }
    }
    return this;
  }
  level(l, x, y, dither) {
    if (dither) l += (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * dither;
    return l < 0.32 ? 1 : l < 0.53 ? 2 : l < 0.76 ? 3 : l < 0.965 ? 4 : 5;
  }
  commit({ line = true, shade = true, flat = 0, max = 5, min = 1, dither = this.dither, behind = false, soft = false } = {}) {
    const { w, h, tz, mat, lev } = this, x0 = Math.max(0, this.bb[0] - 2 * D), y0 = Math.max(0, this.bb[1] - 2), x1 = Math.min(w, this.bb[2] + 2 * D), y1 = Math.min(h, this.bb[3] + 2 * D + 1), side = this.mirror ? 1 : -1, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && tz[y * w + x] > -1e8;
    if (!behind) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * w + x;
      if (!mat[i] || on(x, y)) continue;
      const edge = on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1);
      if (line && edge) {
        const j = on(x, y - 1) ? i - w : on(x - 1, y) ? i - 1 : on(x + 1, y) ? i + 1 : i + w;
        mat[i] = this.tm[j]; lev[i] = 0; this.soft[i] = 0;
      } else if (shade && lev[i] > 1 && (on(x, y - 2) || on(x, y - 2 * D) || on(x + side * D, y - D))) lev[i]--;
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
  /** One image pixel, at a point already transformed by `pt`. */
  raw(x, y, m, l, soft = 0) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (m) this.mat[i] = m; else if (!this.mat[i]) return;
    this.lev[i] = l; this.soft[i] = soft;
  }
  /** One logical pixel in ramp step `l`; with ramp null, only the level changes. */
  dot(x, y, ramp, l, soft = 0) {
    const k = this.scale, [a, b] = this.pt(x + 0.5, y + 0.5);
    this.block(a - k / 2, b - k / 2, k, ramp && this.id(ramp), l, soft);
    return this;
  }
  block(x, y, k, m, l, soft = 0) {
    x = Math.floor(x + 0.01); y = Math.floor(y + 0.01); k = Math.max(1, Math.round(k));
    for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) this.raw(x + u, y + v, m, l, soft);
  }
  /** Pixels that belong together. Slanting edges between them are smoothed. */
  dots(list, ramp, l) {
    const [ox, oy] = list[0] || [0, 0], whole = list.every(([x, y]) => Math.abs(x - ox - Math.round(x - ox)) + Math.abs(y - oy - Math.round(y - oy)) < 0.05);
    if (list.length < 3 || !whole || this.scale < 1.5) { for (const [x, y] of list) this.dot(x, y, ramp, l); return this; }
    const key = (x, y) => (y + 512) * 1024 + x + 512, cells = new Set(), near = new Set();
    for (const [x, y] of list) {
      const c = key(Math.round(x - ox), Math.round(y - oy)); cells.add(c);
      near.add(c).add(c - 1).add(c + 1).add(c - 1024).add(c + 1024);
    }
    const m = ramp && this.id(ramp), k = this.scale / 2;
    for (const cell of near) {
      const cx = (cell % 1024) - 512, cy = Math.floor(cell / 1024) - 512;
      quarters((i, j) => cells.has(cell + j * 1024 + i)).forEach((on, q) => {
        if (!on) return;
        const [a, b] = this.pt(ox + cx + (q & 1) / 2 + 0.25, oy + cy + (q >> 1) / 2 + 0.25);
        this.block(a - k / 2, b - k / 2, k, m, l);
      });
    }
    return this;
  }
  /** A drawn line, as fine as the picture allows without fading at small sizes. */
  line(x0, y0, x1, y1, ramp, l, { over = false, soft = 0 } = {}) {
    const k = Math.max(1, Math.round(this.scale * LINE)), id = ramp && this.id(ramp);
    [x0, y0] = this.pt(x0, y0); [x1, y1] = this.pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(x0 + ((x1 - x0) * i) / n), y = Math.floor(y0 + ((y1 - y0) * i) / n);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (over && !(X >= 0 && Y >= 0 && X < this.w && Y < this.h && this.mat[Y * this.w + X])) continue;
        this.raw(X, Y, id, l, soft);
      }
    }
    return this;
  }
  /** Hand-drawn pixel grid. key maps a character to [ramp, step]; space and '.' are clear. */
  grid(rows, x, y, key) {
    const W = Math.max(...rows.map((r) => r.length)), H = rows.length, [a, b, c, d, e, f] = this.m, det = a * d - b * c;
    const cs = [[x, y], [x + W, y], [x, y + H], [x + W, y + H]].map((q) => this.pt(...q));
    const [x0, y0, x1, y1] = this.bounds(Math.min(...cs.map((q) => q[0])), Math.min(...cs.map((q) => q[1])), Math.max(...cs.map((q) => q[0])), Math.max(...cs.map((q) => q[1])));
    const at = (u, v) => { const ch = rows[v]?.[u]; return ch && ch !== ' ' && key[ch] ? ch : '.'; }, fine = this.scale >= 1.5;
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
      const ox = px + 0.5 - e, oy = py + 0.5 - f, U = (d * ox - c * oy) / det - x, V = (a * oy - b * ox) / det - y, u = Math.floor(U), v = Math.floor(V);
      const ch = fine ? quarters((i, j) => at(u + i, v + j))[(V - v >= 0.5 ? 2 : 0) + (U - u >= 0.5 ? 1 : 0)] : at(u, v);
      if (ch !== '.') this.raw(px, py, this.id(key[ch][0]), key[ch][1], key[ch][2] || 0);
    }
    return this;
  }
  /** Shifts the level of already drawn image pixels: fn(x, y, level, mat) returns a new level or undefined. */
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
    const b = new Bitmap(this.w, this.h, D);
    for (let i = 0; i < this.n; i++) if (this.mat[i]) b.px[i] = this.mat[i] === MAT.ink && !this.lev[i] ? INK : PACKED[this.mat[i]][this.lev[i]];
    return this.mirror ? b.flip() : b;
  }
}
