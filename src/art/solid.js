// A small software renderer for figures. Shapes are placed in space, seen from a raised three-quarter angle, lit from the
// upper left and snapped to six-step ramps; then edges are drawn as a pixel artist would. One figure gives every view.
//
// Model space: x to the figure's left, y up, z the way it faces. Units are logical pixels.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { MAT, PACKED, INK } from './palette.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SS = 2; // samples per image pixel, each way
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
/**
 * Wear: soft blotches a few pixels wide, tiled. Looked up by the place on the surface, not on the screen, so that a stain stays
 * where it is when the figure moves.
 */
const WEAR = 128,
  PER_UNIT = 3;
const wear = (() => {
  const t = new Float32Array(WEAR * WEAR),
    at = (x, y, cell, k) => {
      const n = WEAR / cell,
        X = x / cell,
        Y = y / cell,
        i = Math.floor(X),
        j = Math.floor(Y),
        u = X - i,
        v = Y - j,
        h = (a, b) => hash2(a % n, b % n, k),
        a = h(i, j) + (h(i + 1, j) - h(i, j)) * u,
        b = h(i, j + 1) + (h(i + 1, j + 1) - h(i, j + 1)) * u;
      return a + (b - a) * v - 0.5;
    };
  for (let y = 0; y < WEAR; y++) for (let x = 0; x < WEAR; x++) t[y * WEAR + x] = at(x, y, 8, 5) * 0.8 + at(x, y, 4, 9) * 1.1;
  return t;
})();
/** Sample buffers wait here, clean, for the next picture of the same size: getting them anew costs more than a small figure. */
const spare = new Map();
const MODEL = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const times = (m, n) => {
  const o = new Array(12);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) o[r * 4 + c] = m[r * 4] * n[c] + m[r * 4 + 1] * n[4 + c] + m[r * 4 + 2] * n[8 + c] + (c === 3 ? m[r * 4 + 3] : 0);
  return o;
};
const turn = (axis, a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return axis === 'x'
    ? [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]
    : axis === 'y'
      ? [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]
      : [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
};
/** Light, in view space: x right, y up, z to the viewer. */
export const LIGHT = V.norm([-0.46, 0.62, 0.64]);

export const FRONT = 0.66,
  BACK = Math.PI + 0.66,
  PITCH = 0.42;

/**
 * A `paint` for `mesh` and `tube` that colours the underside of a level tube, or the throat of an upright one: a tube starts at
 * its top, so below is half way round. `wide` cells to each side, from row `from` on.
 */
export const under = (ramp, seg, wide, from = 0) => (i, j) => (i >= from && Math.abs(j + 0.5 - seg / 2) < wide ? ramp : null);

export class Solid {
  /**
   * `ox`, `oy` is where the ground point under the figure falls, in logical pixels. `finish` gives the picture a manner of its
   * own: { colors: packed ramps, wear: how strongly surfaces are blotched, low: how much darker the feet are than the head, steps,
   * flicker: how strongly light itself is mottled }.
   */
  constructor(w, h, { ox = w / 2, oy = h - 4, yaw = FRONT, pitch = PITCH, scale = 1, swap = null, light = LIGHT, ambient = 0.2, finish = null } = {}) {
    this.finish = finish;
    this.lw = w;
    this.lh = h;
    this.W = Math.round(w * D) * SS;
    this.H = Math.round(h * D) * SS;
    this.k = D * SS;
    this.ox = ox * this.k;
    this.oy = oy * this.k;
    this.zoom = scale;
    this.swap = swap;
    this.light = light;
    this.ambient = ambient;
    const n = this.W * this.H,
      free = spare.get(n)?.pop() ?? { z: new Float32Array(n).fill(-1e9), g: new Uint16Array(n), m: new Uint8Array(n), l: new Float32Array(n) };
    this.z = free.z;
    this.g = free.g;
    this.m = free.m;
    this.l = free.l;
    this.groups = [{}];
    this.cur = 0;
    this.marks = [];
    this.view = times(turn('x', pitch), turn('y', yaw));
    this.M = MODEL;
    this.stack = [];
    this.yaw = yaw;
    this.bb = [this.W, this.H, 0, 0];
  }
  // Placing
  push() {
    this.stack.push(this.M);
    return this;
  }
  pop() {
    this.M = this.stack.pop();
    return this;
  }
  move(x, y, z) {
    this.M = times(this.M, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]);
    return this;
  }
  rot(axis, a) {
    this.M = times(this.M, turn(axis, a));
    return this;
  }
  size(x, y = x, z = x) {
    this.M = times(this.M, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]);
    return this;
  }
  /** Axes given directly: columns are where x, y and z go, then the origin. */
  frame(X, Y, Z, O) {
    this.M = times(this.M, [X[0], Y[0], Z[0], O[0], X[1], Y[1], Z[1], O[1], X[2], Y[2], Z[2], O[2]]);
    return this;
  }
  /** Puts y along the line from a to b, with z as near to `face` as it can be. */
  along(a, b, face = [0, 0, 1]) {
    const Y = V.norm(V.sub(b, a));
    let X = V.cross(Y, face);
    if (V.len(X) < 0.05) X = V.cross(Y, [1, 0, 0.01]);
    X = V.norm(X);
    return this.frame(X, Y, V.cross(X, Y), a);
  }
  at(fn) {
    this.push();
    fn(this);
    return this.pop();
  }
  /** A model point in samples and depth, both in screen space. */
  pt(p) {
    const m = this.M,
      x = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
      y = m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
      z = m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11];
    const v = this.view,
      s = this.k * this.zoom;
    return [
      this.ox + (v[0] * x + v[1] * y + v[2] * z) * s,
      this.oy - (v[4] * x + v[5] * y + v[6] * z) * s,
      (v[8] * x + v[9] * y + v[10] * z) * this.zoom,
    ];
  }
  // Materials
  id(name) {
    return MAT[this.swap?.[name] || name] || MAT.ink;
  }
  /**
   * Starts a part. Parts are outlined against each other. Options: `line` false for none, `metal` for hard reflections,
   * `bias` lighter or darker, `glow` for light that is never shaded, `soft` for no ink outline,
   * `fade: [from, to]` for a part that thins out between two heights of the model.
   */
  part(ramp, opts = {}) {
    if (opts.fade) opts = { ...opts, fade: opts.fade.map((y) => this.pt([0, y, 0])[1] / SS) };
    this.groups.push({ line: true, bias: 0, ...opts });
    this.cur = this.groups.length - 1;
    this.mat = this.id(ramp);
    return this;
  }
  use(ramp) {
    this.mat = this.id(ramp);
    return this;
  }

  // Shapes
  tri(a, b, c, na, nb, nc, mat = this.mat, ua = null, ub = null, uc = null) {
    const { W, H, z: Z } = this,
      area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-4) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
      x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
      y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
      y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    if (x0 > x1 || y0 > y1) return;
    const bb = this.bb;
    if (x0 < bb[0]) bb[0] = x0;
    if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1;
    if (y1 > bb[3]) bb[3] = y1;
    const inv = 1 / area,
      g = this.groups[this.cur],
      L = this.light,
      rub = ua && this.finish && !g.glow && !g.soft ? this.finish.wear * (g.wear ?? 1) : 0,
      flicker = g.glow ? this.finish?.flicker ?? 0 : 0,
      turnU = this.cur * 37,
      turnV = this.cur * 53,
      // Cloth is stained in long streaks, metal in short ones.
      kv = g.metal ? PER_UNIT : PER_UNIT * 0.26;
    const ax = (b[1] - c[1]) * inv,
      ay = (c[0] - b[0]) * inv,
      bx = (c[1] - a[1]) * inv,
      by = (a[0] - c[0]) * inv;
    // Along a row each corner's share is a straight line, which tells where the triangle begins and ends.
    const slopes = [ax, bx, -ax - bx],
      rows = [ay, by, -ay - by];
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - c[1];
      let from = x0,
        to = x1;
      for (let i = 0; i < 3; i++) {
        const k = slopes[i],
          rest = rows[i] * py + (i === 2 ? 1 : 0) + 1e-3;
        if (k > 1e-9) from = Math.max(from, Math.floor(c[0] - rest / k - 1.5));
        else if (k < -1e-9) to = Math.min(to, Math.ceil(c[0] - rest / k + 0.5));
        else if (rest < -1e-6) to = -1;
      }
      for (let x = from; x <= to; x++) {
        const px = x + 0.5 - c[0],
          u = ax * px + ay * py,
          v = bx * px + by * py,
          w = 1 - u - v;
        if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue;
        const d = u * a[2] + v * b[2] + w * c[2],
          i = y * W + x;
        if (d <= Z[i]) continue;
        let nx = u * na[0] + v * nb[0] + w * nc[0],
          ny = u * na[1] + v * nb[1] + w * nc[1],
          nz = u * na[2] + v * nb[2] + w * nc[2];
        const q = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        if (nz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        nx /= q;
        ny /= q;
        nz /= q;
        const dot = nx * L[0] + ny * L[1] + nz * L[2];
        let l;
        if (g.glow) l = g.glow;
        else if (g.metal) {
          // A bright band where the sky is mirrored, dark ground below it, a thin light at the rim.
          const r = 2 * nz * ny; // how far up the mirrored view looks
          l = 0.2 + 0.5 * Math.max(0, dot) + (r > 0.35 ? 0.24 : r < -0.3 ? -0.1 : 0) + (dot > 0.93 ? 0.35 : 0) + (r < -0.75 ? 0.16 : 0);
        } else l = this.ambient + 0.8 * Math.max(0, dot) + 0.1 * Math.max(0, ny);
        Z[i] = d;
        this.g[i] = this.cur;
        this.m[i] = mat;
        if (rub) {
          const U = Math.floor((u * ua[0] + v * ub[0] + w * uc[0]) * PER_UNIT + turnU) & (WEAR - 1),
            Q = Math.floor((u * ua[1] + v * ub[1] + w * uc[1]) * kv + turnV) & (WEAR - 1);
          l += wear[Q * WEAR + U] * rub;
        }
        if (flicker) l += wear[(((y >> 1) + turnV) & (WEAR - 1)) * WEAR + (((x >> 1) + turnU) & (WEAR - 1))] * flicker;
        this.l[i] = l + g.bias;
      }
    }
  }
  /** A grid of model points, smoothly shaded. `paint(row, col)` may name another ramp for a cell; `open` leaves the last column loose. */
  mesh(rows, { open = false, paint = null, flat = false } = {}) {
    const R = rows.length,
      C = rows[0].length,
      P = rows.map((r) => r.map((p) => this.pt(p))),
      N = rows.map((r) => r.map(() => [0, 0, 0])),
      k = this.k,
      face = [];
    const wrap = open ? C - 1 : C;
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < wrap; j++) {
        const j2 = (j + 1) % C,
          a = P[i][j],
          b = P[i][j2],
          c = P[i + 1][j2],
          d = P[i + 1][j];
        // Screen y runs down and depth is in logical pixels: put both right before taking the normal.
        const ex = (c[0] - a[0]) / k,
          ey = -(c[1] - a[1]) / k,
          ez = c[2] - a[2],
          fx = (d[0] - b[0]) / k,
          fy = -(d[1] - b[1]) / k,
          fz = d[2] - b[2],
          n = [ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx];
        face.push(n);
        if (!flat)
          for (const q of [N[i][j], N[i][j2], N[i + 1][j2], N[i + 1][j]]) {
            q[0] += n[0];
            q[1] += n[1];
            q[2] += n[2];
          }
      }
    const at = this.finish && this.surface(rows);
    let f = 0;
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < wrap; j++, f++) {
        const j2 = (j + 1) % C,
          m = paint?.(i, j),
          mat = m ? this.id(m) : this.mat,
          n = face[f],
          q = flat ? [n, n, n, n] : [N[i][j], N[i][j2], N[i + 1][j2], N[i + 1][j]];
        const u = at ? [at[i][j], at[i][j + 1], at[i + 1][j + 1], at[i + 1][j]] : [];
        this.tri(P[i][j], P[i][j2], P[i + 1][j2], q[0], q[1], q[2], mat, u[0], u[1], u[2]);
        this.tri(P[i][j], P[i + 1][j2], P[i + 1][j], q[0], q[2], q[3], mat, u[0], u[2], u[3]);
      }
    return this;
  }
  /** Where each point of a grid lies on its surface, in units along the row and down the column; one more column closes the ring. */
  surface(rows) {
    const C = rows[0].length,
      wide = rows.map((r) => r.reduce((s, p, j) => s + (j ? V.len(V.sub(p, r[j - 1])) : 0), 0) / Math.max(1, C - 1)),
      step = Math.max(...wide);
    let down = 0;
    return rows.map((r, i) => {
      if (i) down += V.len(V.sub(r[0], rows[i - 1][0]));
      return Array.from({ length: C + 1 }, (_, j) => [j * step, down]);
    });
  }
  ball(x, y, z, rx, ry = rx, rz = rx, seg = 12) {
    const rows = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI,
        s = Math.max(0.001, Math.sin(a)),
        c = Math.cos(a),
        r = [];
      for (let j = 0; j < seg; j++) {
        const b = (j / seg) * Math.PI * 2;
        r.push([x + rx * s * Math.cos(b), y + ry * c, z + rz * s * Math.sin(b)]);
      }
      rows.push(r);
    }
    return this.mesh(rows);
  }
  /** A tapering round limb with round ends. `flat` squashes it along z. */
  limb(a, ra, b, rb = ra, { flat = 1, seg = 10, face } = {}) {
    const len = V.len(V.sub(b, a));
    if (len < 0.01) return this.ball(...a, ra);
    this.push().along(a, b, face);
    const ring = (y, r) => {
      const o = [];
      for (let j = 0; j < seg; j++) {
        const t = (j / seg) * Math.PI * 2;
        o.push([Math.cos(t) * r, y, Math.sin(t) * r * flat]);
      }
      return o;
    };
    this.mesh([
      ring(-ra, 0.01),
      ring(-ra * 0.7, ra * 0.71),
      ring(0, ra),
      ring(len * 0.5, (ra + rb) / 2),
      ring(len, rb),
      ring(len + rb * 0.7, rb * 0.71),
      ring(len + rb, 0.01),
    ]);
    return this.pop();
  }
  /**
   * Upright rings joined into a skin: [{ y, x, z, rx, rz, m }]. `m` colours the band down to the next ring. `from`..`to` leaves a
   * gap (0 is the front, positive to the figure's left), `folds` waves the lower edge, `sq` above 2 squares the outline.
   */
  loft(rings, { seg = 20, from = 0, to = Math.PI * 2, folds = 0, deep = 0, sq = 2, paint = null, flat = false, turn: tw = 0 } = {}) {
    const open = to - from < Math.PI * 2 - 0.01,
      n = rings.length,
      rows = rings.map((r, i) => {
        const o = [],
          amp = deep * (r.fold ?? i / Math.max(1, n - 1));
        for (let j = 0; j < (open ? seg + 1 : seg); j++) {
          const a = from + ((to - from) * j) / seg,
            s = Math.sin(a),
            c = Math.cos(a),
            e = 1 / (Math.abs(s) ** sq + Math.abs(c) ** sq) ** (1 / sq),
            w = 1 + amp * Math.cos(folds * a + tw + i * 0.35);
          o.push([(r.x || 0) + s * e * r.rx * w, r.y, (r.z || 0) + c * e * (r.rz ?? r.rx) * w]);
        }
        return o;
      });
    return this.mesh(rows, { open, flat, paint: (i, j) => paint?.(i, j) || rings[i].m });
  }
  /** Rings along a curve, for necks, tails and tentacles: [[x, y, z, r, r2?], ...]. */
  tube(pts, { seg = 12, face = [0, 0, 1], paint = null } = {}) {
    const rows = pts.map((p, i) => {
      const q = pts[Math.max(0, i - 1)],
        r = pts[Math.min(pts.length - 1, i + 1)],
        T = V.norm(V.sub(r, q));
      let X = V.cross(T, face);
      if (V.len(X) < 0.05) X = [1, 0, 0];
      X = V.norm(X);
      const Y = V.cross(X, T),
        o = [];
      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI * 2,
          u = Math.cos(a) * p[3],
          v = Math.sin(a) * (p[4] ?? p[3]);
        o.push([p[0] + X[0] * u + Y[0] * v, p[1] + X[1] * u + Y[1] * v, p[2] + X[2] * u + Y[2] * v]);
      }
      return o;
    });
    return this.mesh(rows, { paint });
  }
  /** A flat outline in the x-y plane with some thickness along z; `ridge` lifts its middle, as on a blade or a shield. */
  plate(pts, { thick = 0.6, ridge = 0, z = 0, paint = null } = {}) {
    const n = pts.length,
      cx = pts.reduce((s, p) => s + p[0], 0) / n,
      cy = pts.reduce((s, p) => s + p[1], 0) / n;
    const P = [1, -1].map((s) => pts.map((p) => this.pt([p[0], p[1], z + (s * thick) / 2]))),
      mid = [1, -1].map((s) => this.pt([cx, cy, z + s * (thick / 2 + ridge)])),
      k = this.k;
    const nrm = (a, b, c) => V.cross([(b[0] - a[0]) / k, -(b[1] - a[1]) / k, b[2] - a[2]], [(c[0] - a[0]) / k, -(c[1] - a[1]) / k, c[2] - a[2]]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        m = paint?.(i),
        mat = m ? this.id(m) : this.mat;
      for (const s of [0, 1]) {
        const q = nrm(mid[s], P[s][i], P[s][j]);
        this.tri(mid[s], P[s][i], P[s][j], q, q, q, mat, [cx, cy], pts[i], pts[j]);
      }
      const q = nrm(P[0][i], P[0][j], P[1][j]);
      this.tri(P[0][i], P[0][j], P[1][j], q, q, q);
      this.tri(P[0][i], P[1][j], P[1][i], q, q, q);
    }
    return this;
  }
  /** A quad or fan of model points, flat. */
  fan(pts, mat) {
    const P = pts.map((p) => this.pt(p)),
      flat = pts.map((p) => [p[0] + p[2] * 0.7, p[1]]),
      k = this.k;
    if (mat) mat = this.id(mat);
    for (let i = 1; i + 1 < P.length; i++) {
      const [a, b, c] = [P[0], P[i], P[i + 1]],
        n = V.cross([(b[0] - a[0]) / k, -(b[1] - a[1]) / k, b[2] - a[2]], [(c[0] - a[0]) / k, -(c[1] - a[1]) / k, c[2] - a[2]]);
      this.tri(a, b, c, n, n, n, mat || this.mat, flat[0], flat[i], flat[i + 1]);
    }
    return this;
  }

  // Drawn by hand, after the shapes: only where the point can be seen.
  /** Image pixels around a model point: rows of characters, `key` maps each to [ramp, step] or a step. '.' is clear. */
  stamp(p, rows, key, { dx = 0, dy = 0, over = 1.2, normal = null } = {}) {
    if (normal && !this.faces(normal)) return this;
    const q = this.pt(p);
    this.marks.push({ x: Math.floor(q[0] / SS + dx), y: Math.floor(q[1] / SS + dy), z: q[2] + over, rows, key });
    return this;
  }
  /** Does this model direction point to the viewer? */
  faces(n, least = 0.15) {
    const o = this.pt([0, 0, 0]),
      q = this.pt(n);
    return (q[2] - o[2]) / (V.len(n) * this.zoom) > least;
  }
  /** A drawn line through model points, one image pixel wide. */
  stroke(pts, ramp, l, { over = 0.6, wide = 1, soft = false } = {}) {
    this.marks.push({ line: pts.map((p) => this.pt(p)), mat: this.id(ramp), l, over, wide, soft });
    return this;
  }
  dot(p, ramp, l, { over = 0.8, wide = 1 } = {}) {
    return this.stroke([p, p], ramp, l, { over, wide });
  }

  /** Turns samples into pixels: colour steps, clean clusters, contact shadows, lines and outline. The samples are then given back. */
  resolve({ outline = true, steps = this.finish?.steps ?? [0.3, 0.47, 0.67, 0.88], dither = 0 } = {}) {
    const w = this.W / SS,
      h = this.H / SS,
      { W, g, z, l, m } = this,
      G = new Uint16Array(w * h),
      A = new Uint8Array(w * h),
      B = new Float32Array(w * h),
      T = new Float32Array(w * h),
      S = new Uint8Array(w * h),
      low = this.finish?.low ?? 0,
      colors = this.finish?.colors ?? PACKED;
    const x0 = Math.max(0, (this.bb[0] >> 1) - 2),
      y0 = Math.max(0, (this.bb[1] >> 1) - 2),
      x1 = Math.min(w, (this.bb[2] >> 1) + 3),
      y1 = Math.min(h, (this.bb[3] >> 1) + 3),
      each = (fn) => {
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) fn(y * w + x, x, y);
      };
    // Shadows fall away from the light: look a little toward it for something nearer.
    const reach = [
      [-2, -3],
      [-4, -6],
      [-5, -9],
    ];
    const s = [0, 0, 0, 0];
    each((i, x, y) => {
      const first = (y * W + x) * SS;
      s[0] = first;
      s[1] = first + 1;
      s[2] = first + W;
      s[3] = first + W + 1;
      const part = g[first],
        mat = m[first];
      let best = -1,
        votes = 0,
        on = 0,
        sum = 0;
      if (part === g[first + 1] && part === g[s[2]] && part === g[s[3]] && mat === m[first + 1] && mat === m[s[2]] && mat === m[s[3]]) {
        // All four of one kind, as nearly everywhere.
        if (!part) return;
        votes = 4;
        for (const a of s) {
          if (best < 0 || z[a] > z[best]) best = a;
          sum += l[a];
        }
      } else {
        for (const a of s) {
          if (!g[a]) continue;
          on++;
          let v = 0;
          for (const b of s) if (g[b] === g[a] && m[b] === m[a]) v++;
          if (v > votes || (v === votes && z[a] > z[best])) {
            votes = v;
            best = a;
          }
        }
        if (on < 2) return;
        for (const b of s) if (g[b] === g[best] && m[b] === m[best]) sum += l[b];
      }
      G[i] = g[best];
      A[i] = m[best];
      B[i] = z[best];
      T[i] = sum / votes;
    });
    each((i, x, y) => {
      if (!G[i]) return;
      const o = this.groups[G[i]];
      let v = T[i];
      if (!o.glow) {
        for (const [dx, dy] of reach) {
          const X = x + dx,
            Y = y + dy;
          if (X < 0 || Y < 0) continue;
          const j = Y * w + X,
            up = B[j] - B[i];
          if (G[j] && G[j] !== G[i] && !this.groups[G[j]].glow && up > 0.9 && up < 9) {
            v -= 0.17;
            break;
          }
        }
      }
      if (low && !o.glow) v -= low * clamp((y - this.oy / SS) / (34 * D) + 1, 0, 1.1);
      if (dither && !o.glow) v += (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * dither;
      const at = steps;
      S[i] = v < at[0] ? 1 : v < at[1] ? 2 : v < at[2] ? 3 : v < at[3] ? 4 : 5;
      if (o.max && S[i] > o.max) S[i] = o.max;
      if (o.min && S[i] < o.min) S[i] = o.min;
    });
    // Single pixels of another step are noise: they join their neighbours.
    for (let pass = 0; pass < (dither ? 0 : 2); pass++) {
      const C = S.slice();
      each((i) => {
        if (!G[i]) return;
        let same = 0,
          other = 0,
          n = 0;
        for (const j of [i - 1, i + 1, i - w, i + w])
          if (G[j] === G[i] && A[j] === A[i]) {
            n++;
            if (C[j] === C[i]) same++;
            else other = C[j];
          }
        if (n >= 3 && !same) S[i] = other;
      });
    }
    // Lines where one part passes in front of another.
    const edge = new Int8Array(w * h).fill(-1);
    each((i) => {
      if (!G[i]) return;
      const o = this.groups[G[i]];
      let near = 0,
        lit = true;
      for (const [j, side] of [
        [i - 1, 0],
        [i - w, 0],
        [i + 1, 1],
        [i + w, 1],
      ])
        if (G[j] && G[j] !== G[i] && this.groups[G[j]].line && !this.groups[G[j]].glow) {
          const d = B[j] - B[i];
          if (d > near) {
            near = d;
            lit = side === 1;
          }
        }
      if (near > 0.25 && !o.glow) edge[i] = near > 1.6 ? 0 : near > 0.7 ? Math.min(1, S[i] - 1) : lit ? Math.max(1, S[i] - 1) : Math.max(0, S[i] - 2);
    });
    each((i) => {
      if (edge[i] >= 0) S[i] = edge[i];
    });
    // Marks
    let [X0, Y0, X1, Y1] = [x0, y0, x1, y1]; // marks may lie outside the shapes
    const put = (X, Y, zed, mat, step, soft) => {
      if (X < 0 || Y < 0 || X >= w || Y >= h) return;
      if (X < X0) X0 = X;
      if (Y < Y0) Y0 = Y;
      if (X >= X1) X1 = X + 1;
      if (Y >= Y1) Y1 = Y + 1;
      const i = Y * w + X;
      if (G[i] && B[i] > zed) return;
      if (!G[i] && !mat) return;
      if (!G[i]) {
        G[i] = soft ? 65535 : 65534;
        B[i] = zed;
      }
      if (mat) A[i] = mat;
      S[i] = step;
    };
    for (const q of this.marks) {
      if (q.line) {
        for (let s = 1; s < q.line.length; s++) {
          const [a, b] = [q.line[s - 1], q.line[s]],
            n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / SS));
          for (let t = 0; t <= n; t++) {
            const f = t / n,
              X = Math.floor((a[0] + (b[0] - a[0]) * f) / SS),
              Y = Math.floor((a[1] + (b[1] - a[1]) * f) / SS),
              zed = a[2] + (b[2] - a[2]) * f + q.over;
            for (let u = 0; u < q.wide; u++) for (let v = 0; v < q.wide; v++) put(X + u, Y + v, zed, q.mat, q.l, q.soft);
          }
        }
        continue;
      }
      q.rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const c = q.key[row[x]];
          if (c === undefined) continue;
          const [ramp, step] = Array.isArray(c) ? c : [null, c];
          put(q.x + x, q.y + y, q.z, ramp && this.id(ramp), step);
        }
      });
    }
    const bmp = new Bitmap(w, h, D),
      loose = (i) => G[i] === 65535 || (G[i] < 65000 && (this.groups[G[i]].soft || this.groups[G[i]].glow));
    for (let y = Y0; y < Y1; y++) for (let x = X0, i = y * w + x; x < X1; x++, i++) if (G[i]) bmp.px[i] = colors[A[i]][S[i]];
    if (this.groups.some((o) => o.fade))
      each((i, x, y) => {
        const o = G[i] && this.groups[G[i]]?.fade;
        if (o && (y - o[0]) / (o[1] - o[0]) > (BAYER[(y & 3) * 4 + (x & 3)] + 1) / 16) bmp.px[i] = 0;
      });
    if (outline)
      for (let y = Math.max(0, Y0 - 1); y < Math.min(h, Y1 + 1); y++)
        for (let x = Math.max(0, X0 - 1); x < Math.min(w, X1 + 1); x++) {
          const i = y * w + x;
          if (G[i]) continue;
          if (
            (x > 0 && G[i - 1] && !loose(i - 1)) ||
            (x < w - 1 && G[i + 1] && !loose(i + 1)) ||
            (y > 0 && G[i - w] && !loose(i - w)) ||
            (y < h - 1 && G[i + w] && !loose(i + w))
          )
            bmp.px[i] = INK;
        }
    this.depth = B;
    this.group = G;
    this.step = S;
    this.giveBack();
    return bmp;
  }
  /** Wipes the samples that were drawn on and leaves the buffers for the next picture. */
  giveBack() {
    const { W, H, z, g, m, l } = this,
      [x0, y0, x1, y1] = this.bb;
    for (let y = y0; y <= y1; y++) {
      const a = y * W + x0,
        b = y * W + x1 + 1;
      z.fill(-1e9, a, b);
      g.fill(0, a, b);
      m.fill(0, a, b);
      l.fill(0, a, b);
    }
    const n = W * H;
    if (!spare.has(n)) spare.set(n, []);
    if (spare.get(n).length < 2) spare.get(n).push({ z, g, m, l });
    this.z = this.g = this.m = this.l = null;
  }
}
