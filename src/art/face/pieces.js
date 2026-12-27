// Things that belong to one or two faces only, and what the two casts share.
import * as W from './wear.js';
import { hash2 } from '../raster.js';

export const range = (n) => Array.from({ length: n }, (_, i) => i);
const both = [-1, 1], { sin, cos } = Math;
/** What most young women's heads have in common; each entry then goes its own way. */
export const lady = { female: true, fresh: 1, eye: 1.5, lips: 1.45, mouth: 0.84, nose: 0.74, noseW: 0.72, noseLong: 0.94, hollow: 0.05, fat: 0.1, thick: 0.7, arch: 0.75, jaw: 0.95, brow: 0.6, lid: 0.3, long: 0.92 };
/** A cut healed badly: a light line with a dark edge. */
export const scar = (points, ramp = 'fair', width = 1.3) => (pen) => { pen.line(points.map(([x, y]) => [x + 0.018, y - 0.012]), width + 0.6, 1.8); pen.paintLine(points, width, ramp, 0.78, { taper: true }); };
/** A glass before one eye, with its ring and cord. */
export const eyeglass = (d) => (pen, { eyeX }) => {
  const ring = range(17).map((i) => { const a = (i / 16) * 6.283; return [d * eyeX + 0.17 * cos(a), -0.01 + 0.16 * sin(a), 0.05]; });
  pen.paintLine(ring, 1.7, 'gold', 0.66, { taper: false, deep: 0.5 }); pen.paintLine([[d * eyeX - 0.09, 0.05, 0.08], [d * eyeX - 0.03, 0.1, 0.08]], 1.5, 'steel', 0.93, { deep: 0.5 });
  pen.paintLine([[d * (eyeX + 0.13), -0.12, 0.04], [d * (eyeX + 0.2), -0.4, 0.04], [d * (eyeX + 0.16), -0.8, 0.04]], 1, 'gold', 0.5, { deep: 0.5 });
};
/** Horns swept back over the skull. */
export const sweep = (k, y) => (r) => { for (const d of both) r.of('horn', { kind: 'cloth', gloss: 0.45, mark: (u, v) => (sin(v * 50) > 0.5 && v < 0.8 ? { add: -0.1 } : null) }).lock([[d * 0.42, y, 0.5, 0.13 * k], [d * 0.62, y + 0.3 * k, 0.3, 0.14 * k], [d * 0.84, y + 0.52 * k, -0.15, 0.11 * k], [d * 1.08, y + 0.66 * k, -0.6, 0.07 * k], [d * 1.3, y + 0.98 * k, -0.8, 0.01]], { flat: 1 }); };
/** A ram's horns, round the ears. */
export const ram = (ramp) => (r) => { for (const d of both) r.of(ramp, { kind: 'cloth', gloss: 0.3, mark: (u, v) => (sin(v * 70) > 0.4 ? { add: -0.12 } : null) }).lock([[d * 0.42, 0.72, 0.2, 0.22], [d * 0.82, 0.88, -0.05, 0.24], [d * 1.14, 0.5, -0.1, 0.22], [d * 1.16, 0.0, 0.1, 0.18], [d * 0.92, -0.3, 0.32, 0.14], [d * 0.78, -0.08, 0.5, 0.08], [d * 0.88, 0.1, 0.52, 0.01]], { flat: 1 }); };
/** Broad fins on a helmet, ribbed like those of a fish, and a horn between them. */
export const fins = (ramp, horn) => (r) => {
  for (const d of both) r.of(ramp, { kind: 'cloth', gloss: 0.3, mark: (s, t) => ({ add: Math.abs(((s * 6) % 1) - 0.5) > 0.36 ? 0.14 : -0.06 - 0.08 * t }) }).sheet(30, 10, (s, t) => { const a = 0.2 + s * 1.75, R = 0.12 + t * (0.92 - 0.2 * s + 0.07 * sin(s * 6 * 6.283 - 1.6)); return [d * (0.78 + sin(a) * R * 0.8), 0.42 + cos(a) * R, -0.1 - t * 0.4]; });
  r.of(horn, { kind: 'cloth', gloss: 0.4 }).lock([[0, 0.72, 0.8, 0.1], [0, 1.1, 0.86, 0.07], [0, 1.6, 0.7, 0.01]], { flat: 1 });
};
/** The upper jaw and brow of a wyrm over the front of a helmet. */
export const wyrm = (ramp, teeth, eyes) => (r) => {
  r.of(ramp, { kind: 'metal' }).clay([[0, 0.78, 0.62, 0.42, 0.2, 0.5], [0, 0.72, 1.02, 0.28, 0.14, 0.24], [-0.26, 0.96, 0.5, 0.16, 0.1, 0.24, 0.3], [0.26, 0.96, 0.5, 0.16, 0.1, 0.24, -0.3]], { soft: 0.04 });
  for (const d of both) { r.of(eyes, { kind: 'glow' }).ball(d * 0.28, 0.88, 0.72, 0.06); for (const i of range(4)) r.of(teeth, { kind: 'cloth', bias: 0.1 }).lock([[d * (0.34 - i * 0.07), 0.64, 0.66 + i * 0.16, 0.045], [d * (0.33 - i * 0.07), 0.46, 0.7 + i * 0.16, 0.008]]); }
};
/** A nurse's cap: a frill and a soft crown. */
export const puff = (ramp) => (r) => {
  r.of(ramp, { kind: 'cloth' }).push().move(0, 0.62, -0.16).sheet(60, 22, (s, t) => { const a = s * 6.283, b = t * 1.7, k = 1 + 0.05 * sin(a * 11) * t; return [sin(a) * sin(b) * 0.96 * k, cos(b) * 0.72, cos(a) * sin(b) * 0.98 * k]; }, { round: true });
  r.sheet(80, 4, (s, t) => { const a = s * 6.283; return [sin(a) * (0.86 + t * 0.2), 0.02 - t * 0.12 + 0.06 * sin(a * 17) * t, cos(a) * (0.94 + t * 0.2)]; }, { round: true }).pop();
};
export const leaves = () => (r) => { for (const i of range(16)) { const a = -1.7 + (i / 15) * 3.4, up = (i % 3) * 0.1; r.of(i % 4 ? 'forest' : 'ochre', { kind: 'feather', bias: 0.1 }).lock([[sin(a) * 0.82, 0.62 + up, cos(a) * 0.86, 0.04], [sin(a) * 0.95, 0.74 + up, cos(a) * 0.98, 0.1], [sin(a + 0.1) * 1.08, 0.9 + up + 0.1 * hash2(i, 1, 4), cos(a) * 0.98, 0.01]], { flat: 0.4 }); } };
/** A cross-star on the breast. */
export const star = (ramp) => (r) => { r.of(ramp, { kind: 'cloth', bias: 0.05 }); for (const a of range(4)) r.lock([[0, -1.86, 0.7, 0.09], [sin(a * 1.571) * 0.26, -1.86 + cos(a * 1.571) * 0.3, 0.68, 0.015]], { flat: 0.3 }); };
/** Bram and Bors: one face, two beards. */
export const twin = ({ turn, beardRamp, cloth, pad, blind = 0 }) => ({
  room: 'cellar', skin: 'weather', iris: 'dusk', turn, nod: 0.08, size: 1.12, drop: 0.02, brows: beardRamp, face: { wide: 1.12, jaw: 1.4, chin: 1.2, brow: 2, noseW: 1.6, nose: 1, noseLong: 0.95, stern: 0.8, thick: 1.6, eye: 0.85, blind, age: 0.35, cheek: 1.3, ears: 1.2, long: 1.04 },
  lines: blind ? scar([[blind * 0.28, 0.4], [blind * 0.32, 0.1], [blind * 0.3, -0.3]], 'fair', 1.8) : (pen) => { for (const k of [-1, 0, 1]) pen.paintLine([[k * 0.2, 0.98], [k * 0.19, 0.76], [k * 0.17, 0.52]], 3.2, 'scarlet', 0.42); },
  beard: [beardRamp, { full: 0.9, long: 0.4, r: 0.1, n: 130, braid: both }], body: [W.neck('weather', 1.6), W.plate('steel', { pads: pad, gorget: false, over: cloth }), W.strap('leather', pad === 'left' ? -1 : 1, { wide: 0.18, stud: 'iron' })],
});
