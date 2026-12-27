// Hair and beards. Locks are rooted on the skull and find their own way: over the scalp in the direction they are combed, then
// down under their weight. Neighbours gather into clumps that are light or dark together, so that a head has a few big masses of
// shadow; in them the strands are thin and uneven, and some leave the outline.
import { hash2 } from '../raster.js';
import { clamp, mix, norm } from './relief.js';

const TAU = Math.PI * 2;
/** The scalp: middle and radii of an egg a little larger than the skull. */
const C = [0, 0.3, -0.1], R = [0.75, 0.87, 0.94];
const onScalp = (a, h, k = 1) => { const c = Math.sqrt(Math.max(0, 1 - h * h)); return [C[0] + Math.sin(a) * c * R[0] * k, C[1] + h * R[1] * k, C[2] + Math.cos(a) * c * R[2] * k]; };

/** A cut. `line`: how far the hairline has gone back (1 is bald on top); `part` [-1, 1] where it is parted; `back`, `out`, `down`, `fore`: which way it is combed;
 *  `long`: length; `low`: where long hair ends at the latest; `lift`: volume; `wave`, `curl`: bends; `r`: thickness of a lock; `rough`: disorder; `fine`: how many strands a lock is split into; `loose`: the share of them that leave it. */
export const CUT = { line: 0, part: 0.35, back: 0.4, out: 0.5, down: 0.5, fore: 0, long: 0.9, lift: 0.06, wave: 0.1, curl: 0, r: 0.12, rough: 0.2, n: 110, grown: 1, seed: 1, flat: 0.55, fine: 1.7, loose: 0.14, under: -0.05, low: -9, hat: 9 };

export function layHair(r, ramp, cut, more = {}) {
  const c = { ...CUT, ...cut }, rnd = (i, k) => hash2(i, k, c.seed);
  const mass = r.at([C[0], C[1] + 0.05, 0]);
  const cover = { kind: 'hair', mass, massy: c.massy ?? 0.84, ...more }, paints = [ramp, c.streak ?? ramp].map((name) => { r.of(name, cover); return r.now; }); r.now = paints[0];
  if (c.cap !== false && c.hat > 5) r.push().move(C[0], C[1] + 0.02, C[2] - 0.06 - 0.12 * c.line).ball(0, 0, 0, R[0] * 0.985, R[1] * 0.97, R[2] * 0.93).pop();
  const n = Math.round(c.n * c.fine);
  for (let i = 0; i < n; i++) {
    // Roots: even over the scalp by the golden angle, from the neck up
    const h0 = 1 - ((i + 0.5) / n) * 1.5, a0 = (i * 2.39996) % TAU, a = Math.atan2(Math.sin(a0), Math.cos(a0)), front = Math.cos(a), hairline = 0.42 + 0.12 * c.line + (Math.abs(a) > 0.5 && Math.abs(a) < 1.0 ? c.temples ?? 0.06 : 0);
    if (h0 > c.hat || (front > 0.35 && h0 < hairline)) continue; if (front > -0.1 && h0 < c.under) continue; if (c.line > 0.5 && h0 > 0.95 - c.line * 0.75) continue; if (c.shaved && h0 < c.shaved) continue;
    const root = onScalp(a, h0, 0.97), side = Math.sign(root[0] - c.part * 0.45 + (rnd(i, 9) - 0.5) * 0.1) || 1, clump = Math.round(a * 3.2) + 40 * Math.round(h0 * 3), stray = rnd(clump, 2) - 0.5, own = rnd(i, 3) - 0.5, marked = c.where && a > c.where[0] && a < c.where[1] && h0 > 0.1, grey = c.streak && !c.where && rnd(i, 8) < 0.2, loose = !marked && rnd(i, 11) < c.loose, thick = c.r * (marked ? 0.95 : grey ? 0.34 : loose ? 0.24 : 0.36 + 0.75 * rnd(i, 6) ** 1.6);
    let p = root, d = norm([side * c.out + stray * c.rough, -c.down + own * c.rough * 0.6, -c.back + (front > 0 ? c.fore : 0) * (h0 > 0.2 ? 1 : 0.2) + stray * c.rough]);
    const steps = 8, len = c.long * (1 + own * 0.3 + stray * 0.25 + (loose ? 0.22 : 0)) * (front > 0.45 ? c.fringe ?? 1 : 1), move = len / steps, points = [[...root, thick * 0.6]];
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, fall = c.grown * 0.34 * (0.4 + t), w = Math.sin(t * (4 + c.curl * 7) + clump) * (c.wave + c.curl * 0.5);
      d = norm([d[0] * 0.86 + w * 0.3, d[1] * 0.86 - fall, d[2] * 0.86 + Math.cos(t * (4 + c.curl * 7) + clump) * (c.wave + c.curl * 0.4) * 0.3]);
      p = [p[0] + d[0] * move, p[1] + d[1] * move, p[2] + d[2] * move];
      const e = [(p[0] - C[0]) / R[0], (p[1] - C[1]) / R[1], (p[2] - C[2]) / R[2]], away = Math.hypot(...e), lift = 1 + (c.lift + (loose ? 0.05 : 0)) * (0.4 + rnd(i, 5)) * Math.sin(Math.PI * clamp(0.25 + t * 0.6));
      if (away < lift) p = [C[0] + (e[0] / away) * lift * R[0], C[1] + (e[1] / away) * lift * R[1], C[2] + (e[2] / away) * lift * R[2]];
      else if (p[1] < 0) { const s = Math.abs(p[0]), wall = 0.62 + 0.1 * c.lift * 5; if (s < wall && p[2] > -0.5) p[0] = Math.sign(p[0] || side) * mix(s, wall, 0.8); }
      if (p[1] < c.low) break;
      points.push([...p, thick * (t < 0.3 ? mix(0.6, 1, t / 0.3) : mix(1, c.blunt ?? 0.12, ((t - 0.3) / 0.7) ** 1.5))]);
    }
    r.now = paints[marked || grey ? 1 : 0];
    r.lock(points, { flat: c.flat, tone: marked ? 0.06 : (hash2(clump, 7, c.seed) - 0.56) * 0.24 });
  }
}

/** A beard: `full`, 0 to 1, how high it climbs the cheeks; `long` below the chin; `lip` whether there is a moustache; `point`: drawn to the middle; `fork`. */
export function layBeard(r, head, ramp, { full = 1, long = 0.4, lip = true, chin = true, point = 0.4, fork = 0, wave = 0.12, r: thick = 0.085, n = 100, droop = 0, curl = 0, braid = false, streak = null, seed = 4 } = {}, more = {}) {
  const rnd = (i, k) => hash2(i, k, seed), { on } = head;
  const cover = { kind: 'hair', mass: r.at([0, -0.75, 0.2]), massy: 0.76, bias: -0.02, ...more }, paints = [ramp, streak ?? ramp].map((name) => { r.of(name, cover); return r.now; });
  if (chin) for (let i = 0; i < n * 1.6; i++) {
    const grey = streak && rnd(i, 8) < 0.26, w0 = thick * (grey ? 0.4 : 0.4 + 0.75 * rnd(i, 6) ** 1.6), s = (rnd(i, 1) - 0.5) * 2, turn = Math.abs(s) * mix(0.45, 1.5, full), top = turn > 0.6 ? mix(-0.68, 0, clamp((turn - 0.6) / 0.85) ** 1.5) : turn > 0.35 ? -0.72 : -0.8;
    const y = mix(top, -1.06, rnd(i, 2) ** 0.8), p0 = head.around(turn * Math.sign(s), y), dir = p0[0] < 0 ? -1 : 1, a = Math.abs(p0[0]);
    const low = clamp((-y - 0.3) / 0.7), len = (0.16 + long * (1 - (a / 0.72) ** 2 * 0.6) * low) * (0.8 + 0.4 * rnd(i, 3)), points = [[...p0, w0 * 0.6]];
    const to = [mix(p0[0] * (1.05 + 0.12 * (1 - point)), dir * fork * 0.2, point * low) + (fork ? dir * fork * 0.12 : 0), p0[1] - len, p0[2] + 0.1 * (1 - low) + 0.09 * low - 0.1 * long];
    for (let k = 1; k <= 6; k++) { const t = k / 6, w = Math.sin(t * (4 + curl * 8) + Math.round(s * 5) * 1.7) * (wave + curl * 0.2) * t * 0.5; points.push([mix(p0[0], to[0], t ** 1.3) + w, mix(p0[1], to[1], t), mix(p0[2], to[2], t) + 0.06 * Math.sin(Math.PI * t), w0 * (1 - t ** 2.2 * 0.85)]); }
    r.now = paints[grey ? 1 : 0]; r.lock(points, { flat: 0.6, tone: (hash2(Math.round(s * 4), 7, seed) - 0.6) * 0.2 });
  }
  r.now = paints[0];
  if (lip) for (const d of [-1, 1]) for (let i = 0; i < 9; i++) {
    const t0 = i / 8, x = 0.02 + t0 * 0.15, p = on(d * x, -0.505 - t0 * 0.02, 0.02), wide = 0.3 + 0.06 * rnd(i, 7), y = -0.63 - 0.1 * droop - (1 - t0) * 0.05 - droop * 0.3 * t0, q = on(d * Math.min(0.42, wide), Math.max(-1, y), 0.05), m = on(d * mix(x, wide, 0.5), -0.545 - (1 - t0) * 0.05, 0.075);
    const k = thick * 0.78, pts = [[...p, k * 0.6], [...m, k], [...q, k * 0.55]]; if (droop > 0.5) pts.push([q[0] + d * 0.02, q[1] - 0.3 * droop, q[2] + 0.02, k * 0.2]); r.lock(pts, { flat: 0.8 });
  }
  if (braid) for (const b of typeof braid === 'number' ? [0] : braid) plait(r, [b * 0.16, -1.1, 0.72], [b * 0.3, -2.3, 0.75], 0.13);
}
/** A plait between two points. */
export function plait(r, a, b, thick = 0.14, n = 8) {
  for (let i = 0; i < n; i++) for (const d of i & 1 ? [1, -1] : [-1, 1]) {
    const t = i / n, u = (i + 1.35) / n, at = (k, off) => [mix(a[0], b[0], k) + off, mix(a[1], b[1], k), mix(a[2], b[2], k)], w = thick * (1 - t * 0.35);
    r.lock([[...at(t, d * w * 0.95), w * 0.5], [...at((t + u) / 2, d * w * 0.5), w * 0.85], [...at(u, -d * w * 0.1), w * 0.4]], { flat: 0.9 });
  }
}
/** Hair gathered into one tail, from `a` by way of the `points` that follow. */
export function tail(r, points, { wide = 0.26, n = 14, seed = 3, tip = 0.03 } = {}) {
  for (let i = 0; i < n * 2; i++) {
    const ox = (hash2(i, 1, seed) - 0.5) * wide, oz = (hash2(i, 2, seed) - 0.5) * wide, cut = 0.8 + 0.3 * hash2(i, 3, seed);
    r.lock(points.map(([x, y, z], k) => { const t = k / (points.length - 1), s = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)); return [x + ox * s, y * (k ? mix(1, cut, t * 0.3) : 1), z + oz * s, mix(wide * (0.12 + 0.16 * hash2(i, 4, seed)), tip, t ** 1.6) * (0.6 + s * 0.5)]; }), { flat: 0.6, tone: (hash2(i, 5, seed) - 0.6) * 0.2 });
  }
}
export function bun(r, x, y, z, k = 0.34) { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; r.lock([[x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8, z, k * 0.2], [x + Math.cos(a + 0.9) * k * 0.7, y + Math.sin(a + 0.9) * k * 0.55, z + k * 0.6, k * 0.4], [x + Math.cos(a + 2) * k * 0.2, y + Math.sin(a + 2) * k * 0.2, z + k * 0.85, k * 0.2]]); } }
