// Paints a relief the way a gouache study is done: one hard light from the upper left, deep warm shadows, a little cold light
// back from the room, few colours in clear patches, and ink only where a form turns away.
import { Bitmap, hash2 } from '../raster.js';
import { clamp, mix, noise, norm, smooth } from './relief.js';
import { COLD, PAINTS } from './colours.js';

export const LIGHT = norm([-0.62, 0.62, 0.56]);
const BACK = norm([0.86, -0.12, 0.2]);
const STEPS = 8;

/** Depth shadows: whether something stands between a point and the light. */
function shadows(r, reach = 30) {
  const { size, z, scale } = r, out = new Float32Array(size * size).fill(1), flat = Math.hypot(LIGHT[0], LIGHT[1]), dx = LIGHT[0] / flat, dy = -LIGHT[1] / flat, rise = LIGHT[2] / flat / scale;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x; if (!r.part[i]) continue; let light = 1;
    for (let k = 2; k < reach && light > 0; k += k < 8 ? 1 : 2) {
      const X = Math.round(x + dx * k), Y = Math.round(y + dy * k); if (X < 0 || Y < 0 || X >= size || Y >= size) break;
      const over = z[Y * size + X] - z[i] - rise * k; if (over > 0.035 && over < 1.1) light = Math.min(light, 1 - smooth(0.035, 0.09, over));
    }
    out[i] = light;
  }
  return out;
}
/** How much of the room a point sees: low in creases and under edges. Two by two pixels share one answer. */
function openness(r) {
  const { size, z, scale, part } = r, out = new Float32Array(size * size), hop = [], far = [];
  for (const [d, n] of [[3, 5], [7, 6]]) for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + d; hop.push(Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d)); far.push(scale / d); }
  for (let y = 0; y < size; y += 2) for (let x = 0; x < size; x += 2) {
    let i = y * size + x; if (!part[i]) i = part[i + 1] ? i + 1 : part[i + size] ? i + size : part[i + size + 1] ? i + size + 1 : -1; if (i < 0) continue; let shut = 0; const here = z[i];
    for (let k = 0; k < far.length; k++) { const X = x + hop[k * 2], Y = y + hop[k * 2 + 1]; if (X < 0 || Y < 0 || X >= size || Y >= size) continue; const s = (z[Y * size + X] - here) * far[k]; if (s > 0.15 && s < 9) shut += Math.min(1, (s - 0.15) * 0.8); }
    const j = y * size + x; out[j] = out[j + 1] = out[j + size] = out[j + size + 1] = 1 - shut / far.length;
  }
  return out;
}

/**
 * The finished picture. `strokes` are drawn over it: { points [[x, y, z]], width, dark } to darken what is there by some steps,
 * or { ramp, step } for a colour of its own. `room` is the ramp of the wall behind.
 */
export function paint(r, { strokes = [], room = 'cellar', seed = 1, swap = {}, side = 1 } = {}) {
  const { size, part, mat, mats } = r, n = size * size, value = new Float32Array(n), colour = new Array(n).fill(null), cold = new Uint8Array(n), lit = shadows(r), open = openness(r);
  const paintOf = (name) => PAINTS[swap[name] ?? name] ?? PAINTS.stone;
  for (let i = 0; i < n; i++) {
    if (!part[i]) continue; const x = i % size, y = (i / size) | 0, m = mats[mat[i]]; let a = r.nx[i], b = r.ny[i], c = r.nz[i];
    const u = r.u[i], v = r.v[i], id = part[i]; let more = m.bias ?? 0, ramp = m.ramp;
    let strand = 0;
    if (m.mass) { // a head of hair is lit as one mass first, and as locks second
      const k = m.massy ?? 0.6, X = ((x + 0.5 - r.ox) / r.scale - m.mass[0]) * 0.9, Y = ((r.oy - y - 0.5) / r.scale - m.mass[1]) * 0.8, len = Math.hypot(X, Y, 0.62);
      a = a * (1 - k) + (X / len) * k; b = b * (1 - k) + (Y / len) * k; c = c * (1 - k) + (0.62 / len) * k; const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      strand = noise(u * 3.4 + id * 7.3, v * 1.3 + id, 5) - 0.5; more += strand * 0.26 - 0.12 * smooth(0.45, 1, u) - 0.05 * smooth(0.7, 1, -u) - 0.08 * smooth(0.7, 1, v) + (hash2(id, 1, 9) - 0.5) * 0.09 + (r.tones[id] ?? 0);
    }
    let d = a * LIGHT[0] + b * LIGHT[1] + c * LIGHT[2]; if (m.soft) d += m.soft * 0.13; const sun = Math.max(0, d) * (m.soft ? mix(lit[i], 1, m.soft * 0.3) : lit[i]), shut = open[i]; let l;
    if (m.kind === 'metal') { // steel shows the room: a bright band where it faces the light, a dark one beside it
      const hot = Math.max(0, 2 * d * c - LIGHT[2]) * lit[i], band = Math.sin((b * 1.7 + a * 0.9) * 3.1); l = 0.1 * shut + 0.5 * sun * shut + 0.42 * hot ** 5 + 0.1 * band * (0.3 + sun);
    } else if (m.kind === 'glow') l = 0.55 + 0.4 * c;
    else if (m.kind === 'hair') { const h = Math.max(0, 1 - Math.abs(d - 0.8 - strand * 0.25) * 5) * lit[i]; l = 0.07 + 0.46 * sun * mix(0.35, 1, shut) + 0.13 * h * smooth(-0.1, 0.2, strand); }
    else if (m.kind === 'feather') { const w = Math.abs(u); l = 0.1 + 0.55 * sun * shut + (u < 0 ? 0.06 : -0.04) + (w < 0.13 ? -0.14 : 0) - 0.12 * smooth(0.75, 1, w) + (noise(v * 9 - w * 3, id, 6) > 0.72 ? -0.09 : 0) + 0.12 * (v - 0.6); }
    else { const fill = m.fill ?? 0.1; l = (fill + 0.05 * b) * shut + (0.86 - fill) * sun * mix(0.35, 1, shut); if (m.gloss) l += m.gloss * Math.max(0, 2 * d * c - LIGHT[2]) ** 6 * lit[i]; }
    l += more; const own = m.mark?.(u, v, l, x, y); if (own) { if (own.ramp) ramp = own.ramp; if (own.set !== undefined) l = own.set; else l += own.add ?? 0; }
    const back = Math.max(0, a * BACK[0] + b * BACK[1] + c * BACK[2]) * (1 - sun) * shut; if (back > 0.66 && l < 0.27 && m.kind !== 'glow' && own?.set === undefined && back > 0.8) cold[i] = back > 0.94 ? 2 : 1;
    // Brush marks: short strokes along the light, broken a little
    const grain = noise((x + y) * 0.16, (x - y) * 0.42, seed) - 0.5, fine = noise(x * 0.5, y * 0.5, seed + 3) - 0.5;
    value[i] = l + (own?.set !== undefined ? 0 : (grain * 0.07 + fine * 0.045) * (m.grain ?? 1)); colour[i] = ramp;
  }
  for (const s of strokes) draw(r, s, (i, k) => { if (s.ramp) { if (k > 0.45) { colour[i] = s.ramp; value[i] = s.step; cold[i] = 0; } } else if (part[i]) value[i] = Math.max(0.02, value[i] - (s.dark / STEPS) * k); });
  // Steps, then stray pixels join their neighbours
  const step = new Int8Array(n); for (let i = 0; i < n; i++) step[i] = part[i] ? clamp(Math.floor(value[i] * STEPS), 0, STEPS - 1) : -1;
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
    const i = y * size + x, s = step[i]; if (s < 0) continue; let like = 0; const seen = [0, 0, 0, 0, 0, 0, 0, 0];
    for (const j of [i - 1, i + 1, i - size, i + size]) if (step[j] >= 0 && colour[j] === colour[i]) { if (step[j] === s) like++; seen[step[j]]++; }
    if (!like) { let best = -1; for (let k = 0; k < STEPS; k++) if (seen[k] >= 2 && Math.abs(k - s) === 1) best = k; if (best >= 0) step[i] = best; }
  }
  ink(r, step, colour);
  const bmp = new Bitmap(size, size, 2), wall = PAINTS[room] ?? PAINTS.cellar;
  for (let i = 0; i < n; i++) {
    const x = i % size, y = (i / size) | 0;
    if (!part[i]) { bmp.px[i] = wall[wallStep(x / size, y / size, seed, side)]; continue; }
    const m = mats[mat[i]], c = cold[i] && step[i] < 3 ? COLD[m.kind] ?? COLD.cloth : null;
    bmp.px[i] = c ? c[Math.min(2, step[i] + cold[i] - 1)] : paintOf(colour[i])[step[i]];
  }
  return fewer(bmp);
}
/** A small box of paints: again and again the colour that would be missed least gives way to its nearest neighbour. */
function fewer(bmp, most = 32) {
  const count = new Map(); for (const c of bmp.px) count.set(c, (count.get(c) ?? 0) + 1); if (count.size <= most) return bmp;
  const box = [...count].map(([c, n]) => ({ c, n, r: c & 255, g: (c >>> 8) & 255, b: (c >>> 16) & 255 })), to = new Map();
  while (box.length > most) {
    let least = Infinity, gone = 0, into = 0;
    for (let i = 0; i < box.length; i++) for (let j = 0; j < box.length; j++) { const a = box[i], b = box[j]; if (i === j || a.n > b.n) continue; const loss = (a.n + 16) * (2 * (a.r - b.r) ** 2 + 4 * (a.g - b.g) ** 2 + 3 * (a.b - b.b) ** 2); if (loss < least) { least = loss; gone = i; into = j; } }
    to.set(box[gone].c, box[into].c); box[into].n += box[gone].n; box.splice(gone, 1);
  }
  const last = (c) => { while (to.has(c)) c = to.get(c); return c; }, final = new Map([...count.keys()].map((c) => [c, last(c)]));
  for (let i = 0; i < bmp.px.length; i++) bmp.px[i] = final.get(bmp.px[i]); return bmp;
}
/** Old plaster in poor light: brighter behind the dark side of the head. */
function wallStep(x, y, seed, side) {
  const u = side > 0 ? x : 1 - x, glow = 1 - Math.hypot((u - 0.86) * 1.1, (y - 0.4) * 0.8) * 1.5, blot = noise(x * 7, y * 7, seed + 11) - 0.5, dab = noise((x + y) * 13, (x - y) * 30, seed + 12) - 0.5;
  return clamp(Math.round(1.1 + glow * 3.4 + blot * 2 + dab * 1.6), 0, 5);
}
/** Dark lines where one form stands before another, heavier away from the light; the lit side keeps none. */
function ink(r, step, colour) {
  const { size, z, part, mat } = r, was = step.slice(), kinds = r.mats.map((m) => m?.kind);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x; if (!part[i]) continue; const at = (a, b) => { const X = x + a, Y = y + b; return X < 0 || Y < 0 || X >= size || Y >= size ? i : Y * size + X; };
    const right = at(1, 0), left = at(-1, 0), up = at(0, -1), down = at(0, 1);
    if (!part[right] || !part[down]) { step[i] = Math.max(0, was[i] - 3); continue; }
    if (!part[left] || !part[up]) { step[i] = Math.max(0, was[i] - 1); continue; }
    let over = 0; for (const j of [left, up]) if (part[j] !== part[i]) over = Math.max(over, (z[j] - z[i]) * 2); for (const j of [right, down]) if (part[j] !== part[i]) over = Math.max(over, z[j] - z[i]);
    if (mat[i] && kinds[mat[i]] === 'hair' && r.mat[left] === mat[i] && r.mat[up] === mat[i] && r.mat[right] === mat[i] && r.mat[down] === mat[i]) { if (over > 0.16) step[i] = Math.max(0, was[i] - 1); continue; }
    if (over > 0.05) step[i] = Math.max(0, was[i] - (over > 0.24 ? 3 : over > 0.12 ? 2 : 1));
  }
}
/** Runs a brush along points given in heads; `hit(pixel, strength)` for what is not hidden. */
function draw(r, { points, width = 1, taper = true, deep = 0.12 }, hit) {
  const { size, z } = r, S = points, L = S.length - 1, best = new Map();
  for (let k = 0; k < L; k++) {
    const [ax, ay, az] = S[k], [bx, by, bz] = S[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    for (let q = 0; q <= n; q++) {
      const t = q / n, x = mix(ax, bx, t), y = mix(ay, by, t), d = mix(az, bz, t), along = (k + t) / L, w = (typeof width === 'number' ? width : mix(width[0], width[1], along)) * (taper ? 0.55 + 0.45 * Math.sin(Math.PI * clamp(along * 0.9 + 0.05)) : 1), R = Math.max(0.5, w / 2);
      for (let Y = Math.floor(y - R); Y <= y + R; Y++) for (let X = Math.floor(x - R); X <= x + R; X++) {
        if (X < 0 || Y < 0 || X >= size || Y >= size) continue; const e = Math.hypot(X + 0.5 - x, Y + 0.5 - y) - R, k2 = clamp(0.8 - e); if (k2 <= 0) continue;
        const i = Y * size + X; if (z[i] > d + deep) continue; if ((best.get(i) ?? 0) < k2) best.set(i, k2);
      }
    }
  }
  for (const [i, k] of best) hit(i, k);
}
