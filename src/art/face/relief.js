// The canvas a portrait is modelled on. Surfaces, balls, clay and locks of hair are laid into a depth picture that keeps, for
// every pixel, how the surface lies, what it is made of and where on it the pixel is. paint.js then paints that picture.
// Units are heads: the eyes are at 0, the chin at about -1.1 and the crown at 1.1; x to the right, y up, z to the viewer.
import { hash2 } from '../raster.js';

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** A bell of height 1 at 0. */
export const bell = (v) => Math.exp(-v * v);
/** Smooth noise from 0 to 1. */
export function noise(x, y, seed = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mix(mix(hash2(i, j, seed), hash2(i + 1, j, seed), a), mix(hash2(i, j + 1, seed), hash2(i + 1, j + 1, seed), a), b);
}
/** A table of [key, ...values] read at any key, with smooth joints. Keys rise. */
export function curve(table) {
  const m = table.length - 1, width = table[0].length - 1;
  const slope = (i, k) => (i <= 0 || i >= m ? 0 : (table[i + 1][k] - table[i - 1][k]) / (table[i + 1][0] - table[i - 1][0]));
  return (at, out = []) => {
    let i = 0; while (i < m - 1 && at > table[i + 1][0]) i++;
    const a = table[i], b = table[i + 1], h = b[0] - a[0], t = clamp((at - a[0]) / h), t2 = t * t, t3 = t2 * t;
    for (let k = 1; k <= width; k++) out[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * slope(i, k) + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * slope(i + 1, k);
    return out;
  };
}

/** Twice as many points along the same path, without corners. */
function bend(points) {
  const out = [], at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (const t of [0, 0.34, 0.67]) out.push(b.map((v, k) => (k === 3 ? mix(v, c[3], t) : v + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (3 * (v - c[k]) + d[k] - a[k])))))); }
  out.push(points.at(-1)); return out;
}

export class Relief {
  constructor(size, { ox, oy, scale }) {
    Object.assign(this, { size, ox, oy, scale }); const n = size * size;
    this.z = new Float32Array(n).fill(-99); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.nz = new Float32Array(n);
    this.u = new Float32Array(n); this.v = new Float32Array(n);
    this.mat = new Uint8Array(n); this.part = new Uint16Array(n); // 0: nothing there
    this.mats = [null]; this.parts = 0; this.tones = []; this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.kept = [];
  }

  // Where things are put
  push() { this.kept.push(this.m); return this; }
  pop() { this.m = this.kept.pop(); return this; }
  apply(b) {
    const a = this.m, o = [];
    for (let i = 0; i < 12; i += 4) for (let j = 0; j < 4; j++) o[i + j] = a[i] * b[j] + a[i + 1] * b[4 + j] + a[i + 2] * b[8 + j] + (j === 3 ? a[i + 3] : 0);
    this.m = o; return this;
  }
  move(x, y, z) { return this.apply([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  grow(x, y = x, z = x) { return this.apply([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  rot(axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return this.apply(axis === 'x' ? [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0] : axis === 'y' ? [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0] : [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]);
  }
  at(p) { const m = this.m, [x, y, z] = p; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
  /** A point as [x, y] in pixels and its depth. */
  spot(p) { const q = this.at(p); return [this.ox + q[0] * this.scale, this.oy - q[1] * this.scale, q[2]]; }

  /** What the next surfaces are made of; see paint.js for the fields. */
  of(ramp, options = {}) { this.mats.push({ ramp, ...options }); this.now = this.mats.length - 1; this.parts++; return this; }
  put(i, z, nx, ny, nz, u, v) {
    if (z <= this.z[i]) return;
    this.z[i] = z; this.nx[i] = nx; this.ny[i] = ny; this.nz[i] = nz; this.u[i] = u; this.v[i] = v; this.mat[i] = this.now; this.part[i] = this.parts;
  }

  /** A bent sheet: `shape(s, t)` gives the point for s and t from 0 to 1. `round`: its sides meet. `uv(s, t, point)` marks places on it. */
  sheet(across, down, shape, { uv = null, round = false } = {}) {
    const W = across + 1, n = W * (down + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), m = this.m;
    for (let j = 0, k = 0; j <= down; j++) for (let i = 0; i <= across; i++, k++) {
      const s = i / across, t = j / down, p = shape(s, t), q = uv ? uv(s, t, p) : [s, t];
      P[k * 3] = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3]; P[k * 3 + 1] = m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7]; P[k * 3 + 2] = m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11];
      U[k * 2] = q[0]; U[k * 2 + 1] = q[1];
    }
    for (let j = 0, k = 0; j <= down; j++) for (let i = 0; i <= across; i++, k++) {
      const l = 3 * (i ? k - 1 : round ? k + across - 1 : k), r = 3 * (i < across ? k + 1 : round ? k - across + 1 : k), a = 3 * (j ? k - W : k), b = 3 * (j < down ? k + W : k);
      const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[b] - P[a], by = P[b + 1] - P[a + 1], bz = P[b + 2] - P[a + 2];
      let x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax; const len = Math.hypot(x, y, z) || 1;
      N[k * 3] = x / len; N[k * 3 + 1] = y / len; N[k * 3 + 2] = z / len;
    }
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const k = j * W + i; this.triangle(P, N, U, k, k + 1, k + W); this.triangle(P, N, U, k + 1, k + W + 1, k + W); }
    return this;
  }
  triangle(P, N, U, a, b, c) {
    const { size, ox, oy, scale } = this;
    const ax = ox + P[a * 3] * scale, ay = oy - P[a * 3 + 1] * scale, bx = ox + P[b * 3] * scale, by = oy - P[b * 3 + 1] * scale, cx = ox + P[c * 3] * scale, cy = oy - P[c * 3 + 1] * scale;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)); if (x0 > x1) return;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(size - 1, Math.floor(Math.max(ay, by, cy) - 0.5)); if (y0 > y1) return;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-6) return;
    const a3 = a * 3, b3 = b * 3, c3 = c * 3;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w = 1 - p - q;
      if (p < -1e-4 || q < -1e-4 || w < -1e-4) continue;
      const z = P[a3 + 2] * p + P[b3 + 2] * q + P[c3 + 2] * w, i = y * size + x; if (z <= this.z[i]) continue;
      const nx = N[a3] * p + N[b3] * q + N[c3] * w, ny = N[a3 + 1] * p + N[b3 + 1] * q + N[c3 + 1] * w, nz = N[a3 + 2] * p + N[b3 + 2] * q + N[c3 + 2] * w, f = (nz < 0 ? -1 : 1) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      this.put(i, z, nx * f, ny * f, nz * f, U[a * 2] * p + U[b * 2] * q + U[c * 2] * w, U[a * 2 + 1] * p + U[b * 2 + 1] * q + U[c * 2 + 1] * w);
    }
  }
  /** A round body of rings: rows of [y, half width, front, back] from top to bottom; `bump(angle, t, y)` pushes it out. */
  rings(rows, { across = 48, down = 36, from = -Math.PI, to = Math.PI, square = 2, bump = null, lean = 0, uv = null } = {}) {
    const top = rows[0][0], low = rows.at(-1)[0], at = curve(rows.map(([y, ...rest]) => [top - y, ...rest])), row = [], pow = 2 / square;
    return this.sheet(across, down, (s, t) => {
      const a = from + (to - from) * s, y = top + (low - top) * t, k = 1 + (bump ? bump(a, t, y) : 0), S = Math.sin(a), C = Math.cos(a); at(top - y, row);
      const mid = (row[1] + row[2]) / 2, deep = (row[1] - row[2]) / 2;
      return [Math.sign(S) * Math.abs(S) ** pow * row[0] * k + lean * t, y, mid + Math.sign(C) * Math.abs(C) ** pow * deep * k];
    }, { round: to - from > 6.2, uv: uv ?? ((s, t) => [from + (to - from) * s, t]) });
  }
  /** An egg. `turn` rolls it in the picture. */
  ball(x, y, z, rx, ry = rx, rz = rx, turn = 0) {
    this.push().move(x, y, z); if (turn) this.rot('z', turn);
    const fine = Math.max(rx, ry) * this.scale; this.grow(rx, ry, rz).sheet(fine < 5 ? 10 : 28, fine < 5 ? 7 : 20, (s, t) => { const a = s * 2 * Math.PI, b = t * Math.PI, k = Math.sin(b); return [Math.sin(a) * k, Math.cos(b), Math.cos(a) * k]; }, { round: true });
    return this.pop();
  }
  /** Eggs [x, y, z, rx, ry, rz, turn, sink] pressed into one lump, `soft` at the joints; `dent(x, y, z)` changes its depth. u and v are x and y. */
  clay(eggs, { soft = 0.06, dent = null } = {}) {
    const { size, ox, oy, scale } = this, E = eggs.map(([x, y, z, rx, ry = rx, rz = rx, turn = 0]) => this.egg(x, y, z, rx, ry, rz, turn));
    const Z = new Float32Array(size * size).fill(-99);
    for (const e of E) for (let y = Math.max(0, e.y0); y <= Math.min(size - 1, e.y1); y++) for (let x = Math.max(0, e.x0); x <= Math.min(size - 1, e.x1); x++) {
      const X = (x + 0.5 - ox) / scale - e.c[0], Y = (oy - y - 0.5) / scale - e.c[1], b = e.xz * X + e.yz * Y, q = b * b - e.zz * (e.xx * X * X + 2 * e.xy * X * Y + e.yy * Y * Y - 1); if (q < 0) continue;
      const i = y * size + x, z = e.c[2] + (Math.sqrt(q) - b) / e.zz, old = Z[i];
      Z[i] = old < -90 ? z : soft * Math.log(Math.exp(clamp((z - old) / soft, -30, 30)) + 1) + old;
    }
    // Back from the picture to the frame the eggs were placed in, so that `dent` and marks speak of places on the thing itself
    const m = this.m, one = m[0] ** 2 + m[4] ** 2 + m[8] ** 2, home = (i, z, out) => { const X = ((i % size) + 0.5 - ox) / scale - m[3], Y = (oy - Math.floor(i / size) - 0.5) / scale - m[7], W = z - m[11]; for (let k = 0; k < 3; k++) out[k] = (m[k] * X + m[4 + k] * Y + m[8 + k] * W) / one; return out; }, at = [0, 0, 0];
    if (dent) for (let i = 0; i < Z.length; i++) if (Z[i] > -90) { home(i, Z[i], at); Z[i] += dent(at[0], at[1], at[2]); }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, z = Z[i]; if (z <= this.z[i]) continue;
      const near = (j) => (Z[j] > -90 ? Z[j] : z - 0.06), l = x ? near(i - 1) : z, r = x < size - 1 ? near(i + 1) : z, a = y ? near(i - size) : z, b = y < size - 1 ? near(i + size) : z;
      const p = ((l - r) * scale) / 2, q = ((b - a) * scale) / 2, len = Math.hypot(p, q, 1); home(i, z, at); this.put(i, z, p / len, q / len, 1 / len, at[0], at[1]);
    }
    return this;
  }
  /** An egg turned with everything around it, as the equation of its surface. */
  egg(x, y, z, rx, ry, rz, turn) {
    this.push().move(x, y, z); if (turn) this.rot('z', turn); const m = this.m, c = [m[3], m[7], m[11]]; this.pop();
    const row = (k) => { const l = m[k] ** 2 + m[4 + k] ** 2 + m[8 + k] ** 2, r = [rx, ry, rz][k] * l; return [m[k] / r, m[4 + k] / r, m[8 + k] / r]; }, R = [0, 1, 2].map(row), q = (a, b) => R.reduce((n, v) => n + v[a] * v[b], 0);
    const reach = (k) => Math.hypot(m[k * 4] * rx, m[k * 4 + 1] * ry, m[k * 4 + 2] * rz) * this.scale, X = this.ox + c[0] * this.scale, Y = this.oy - c[1] * this.scale;
    return { c, xx: q(0, 0), xy: q(0, 1), yy: q(1, 1), xz: q(0, 2), yz: q(1, 2), zz: q(2, 2), x0: Math.floor(X - reach(0)), x1: Math.ceil(X + reach(0)), y0: Math.floor(Y - reach(1)), y1: Math.ceil(Y + reach(1)) };
  }
  /** A lock, horn or cord through `points` [x, y, z, radius]. `flat` presses it. Each is a part of its own unless `joined`; `tone` makes it darker or lighter. */
  lock(points, { flat = 0.7, joined = false, tone = 0 } = {}) {
    if (!joined) this.parts++; if (tone) this.tones[this.parts] = tone;
    if (points.length > 2 && points.length < 7) points = bend(points);
    const { size, ox, oy, scale } = this, S = points.map((p) => [...this.spot(p), p[3] * scale]), n = S.length - 1, tip = Math.min(1, 0.3 + flat); // a flat lock hardly turns its sides to the light
    for (let k = 0; k < n; k++) {
      const [ax, ay, az, ar] = S[k], [bx, by, bz, br] = S[k + 1], R = Math.max(ar, br, 0.6), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6, len = Math.sqrt(L);
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + R)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + R));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + 0.5 - ax, Y = y + 0.5 - ay, on = (X * dx + Y * dy) / L, t = clamp(on), r = Math.max(0.55, mix(ar, br, t)), ex = X - dx * t, ey = Y - dy * t, dd = (ex * ex + ey * ey) / (r * r); if (dd >= 1) continue;
        const cap = (on < 0 && k) || (on > 1 && k < n - 1) ? 0.4 * r : 0; // a joint only fills the gap, or the lock would look like beads
        const up = Math.sqrt(1 - dd), side = (dx * ey - dy * ex) / len / r;
        this.put(y * size + x, mix(az, bz, t) + (up * r * flat - cap) / scale, (ex / r) * tip, (-ey / r) * tip, Math.sqrt(1 - dd * tip * tip), side, (k + t) / n);
      }
    }
    return this;
  }
}
