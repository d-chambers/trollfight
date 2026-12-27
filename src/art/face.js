// The sculptor for portraits: a head as a smooth solid, measured by distance, lit by a warm key and a cool rim, and set down
// in ramp steps with a little dither. Units: the head is about 2 high; x to the viewer's right, y up, z to the viewer.
import { MAT } from './palette.js';

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const len = Math.hypot, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = len(a, b, c), m = len(a / rx, b / ry, c / rz); return k < 1e-4 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / m; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return len(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - (r0 + (r1 - r0) * t); };

/** Everything a face can vary in. Numbers are about 1 unless said otherwise. */
export const FACE = { jaw: 1, chin: 1, wide: 1, nose: 1, noseW: 1, hook: 0, brow: 1, cheek: 1, hollow: 0, lips: 1, eye: 1, age: 0, stern: 0, smile: 0, open: 1, gaze: 0, female: false, snout: 0, ears: 1, long: 1 };
/** Distance to the head at a point of its own space. Left and right are the same, so x is folded first. */
function head(f) {
  const { jaw, chin, wide, nose, noseW, brow, cheek, hollow, lips, eye, hook, stern, smile, open, female, long } = f, fem = female ? 1 : 0;
  return (X, y, z) => {
    const x = Math.abs(X); y = y < -0.1 ? -0.1 + (y + 0.1) / long : y;
    let d = ell(x, y, z, 0, 0.3, -0.14, 0.76 * wide, 0.82, 0.86);
    d = smin(d, ell(x, y, z, 0, -0.34, 0.16, (fem ? 0.47 : 0.56) * wide, fem ? 0.62 : 0.66, 0.56), fem ? 0.3 : 0.24); // the mask of the face
    d = smin(d, cap(x, y, z, 0.5 * jaw * wide, fem ? -0.36 : -0.44, 0.04, 0.14 * chin, fem ? -0.82 : -0.86, 0.42, fem ? 0.13 : 0.17, fem ? 0.12 : 0.15), fem ? 0.28 : 0.2); d = smin(d, ell(x, y, z, 0, -0.86, 0.47, 0.17 * chin, 0.13, 0.14), 0.12);
    d = smin(d, ell(x, y, z, 0.4 * wide, -0.12, 0.34, 0.2, 0.15, 0.19 * cheek), 0.26);
    d = smin(d, cap(x, y, z, 0.07, 0.24 + stern * -0.03, 0.66, 0.5 * wide, 0.3, 0.42, (fem ? 0.065 : 0.085) * brow, 0.06 * brow), 0.12);
    if (hollow) d = smax(d, -ell(x, y, z, 0.52, -0.42, 0.5, 0.15, 0.22, 0.16 * hollow), 0.2);
    d = smax(d, -ell(x, y, z, 0.29, 0.08, 0.76, 0.2, 0.13, 0.17), 0.13); // the socket
    const n = 0.17 * nose, ny = -0.22; d = smin(d, cap(x, y, z, 0, 0.2, 0.62, 0, ny + 0.03 - hook * 0.05, 0.72 + n, 0.052 * noseW, 0.082 * noseW), 0.07); if (hook) d = smin(d, ell(x, y, z, 0, 0.05, 0.74 + hook * 0.06, 0.06, 0.1, 0.07), 0.06); d = smin(d, ell(x, y, z, 0.085 * noseW, ny - 0.03, 0.72 + n * 0.25, 0.062 * noseW, 0.055, 0.08), 0.045);
    const my = -0.5 + smile * x * 0.24 - stern * x * 0.14; d = smin(d, ell(x, y, z, 0, my, 0.6, 0.22, 0.13, 0.1), 0.1);
    d = smin(d, ell(x, y, z, 0.05, my + 0.045, 0.7, 0.12 * lips, 0.032 * lips, 0.045), 0.03); d = smin(d, ell(x, y, z, 0, my - 0.055, 0.69, 0.13 * lips, 0.042 * lips, 0.055), 0.03); d = smax(d, -ell(x, y, z, 0, my - 0.003, 0.76, 0.19, 0.01, 0.1), 0.02);
    // The eyeball and its lids.
    const ball = ell(x, y, z, 0.29, 0.07, 0.53, 0.135 * eye, 0.13 * eye, 0.13); d = Math.min(d, ball); const lid = open < 0.2 ? 0.2 : 0.02 + 0.05 * open - stern * 0.02;
    if (y > 0.07 + lid - (x - 0.29) * 0.1 * (stern + 0.4) || open < 0.2) d = smin(d, ell(x, y, z, 0.29, 0.09, 0.53, 0.165 * eye, 0.145 * eye, 0.15), 0.02); else if (y < 0.07 - 0.075 * eye) d = smin(d, ell(x, y, z, 0.29, 0.055, 0.52, 0.16 * eye, 0.13 * eye, 0.145), 0.02);
    if (f.ears) d = smin(d, ell(x, y, z, 0.76 * wide, -0.04, -0.1, 0.07, 0.2 * f.ears, 0.13), 0.05); if (f.ears > 1.3) d = smin(d, cap(x, y, z, 0.76, 0.06, -0.12, 1.1, 0.42, -0.3, 0.08, 0.01), 0.06);
    return d;
  };
}
/** Beards, moustaches and brows: hair that sits on the face. Returns a distance and is drawn in the hair's ramp. */
function whiskers(f, beard) {
  const L = beard.long || 0; return (X, y, z) => {
    const x = Math.abs(X); let d = 9; const kind = beard.kind;
    if (kind === 'full' || kind === 'long') { d = cap(x, y, z, 0.6 * f.wide, -0.24, 0.14, 0.46, -0.74, 0.3, 0.1, 0.2); d = smin(d, ell(x, y, z, 0, -0.9, 0.42, 0.36, 0.24, 0.26), 0.2); if (L) d = smin(d, cap(X, y, z, 0, -1, 0.46, 0.04, -1 - L, 0.42, 0.3, 0.05), 0.2); d = smax(d, -ell(x, y, z, 0, -0.52, 0.72, 0.2, 0.09, 0.2), 0.05); }
    if (kind === 'goat') d = cap(x, y, z, 0, -0.78, 0.55, 0, -1.02 - L, 0.56, 0.13, 0.04);
    if (kind !== 'goat' || beard.tache) d = smin(d, cap(x, y, z, 0.03, -0.37, 0.72, 0.27, kind === 'tache' ? -0.5 : -0.46, 0.56, 0.06, 0.045), 0.04);
    return d;
  };
}
/**
 * Carves a face into `canvas`, a Solid at portrait size: it writes the same buffers, so helmets and hair drawn before or
 * after hide and are hidden as they should be. `turn` and `nod` are in radians, positive to the viewer's right and down.
 */
export function carve(s, face, { skin = 'fair', turn = 0.42, nod = 0.06, tilt = 0, iris = 'azure', brows = 'chestnut', beard = null, beardRamp = brows, lip = 'blood', cx, cy, size, key = [-0.52, 0.5, 0.68], rim = 'none', skull = false, glow = null, warm = 0, z = 0 } = {}) {
  const f = { ...FACE, ...face }, fem = f.female, { W, H } = s, D = head(f), wh = beard ? whiskers(f, beard) : null, ct = Math.cos(turn), st = Math.sin(turn), cn = Math.cos(nod), sn = Math.sin(nod), ci = Math.cos(tilt), si = Math.sin(tilt);
  const g = s.part(skin).cur, gh = s.part(beardRamp, { line: false }).cur, ge = s.part('white', { line: false }).cur; s.groups[g].min = 1;
  const K = 1 / len(...key), L = key.map((v) => v * K), unit = size, X0 = Math.max(0, Math.floor(cx - 1.25 * unit)), X1 = Math.min(W, Math.ceil(cx + 1.25 * unit)), Y0 = Math.max(0, Math.floor(cy - 1.25 * unit)), Y1 = Math.min(H, Math.ceil(cy + 1.95 * unit));
  // From the view to the head's own space.
  const own = (x, y, q) => { let a = x * ci - y * si, b = x * si + y * ci; const y2 = b * cn + q * sn, z2 = -b * sn + q * cn; return [a * ct - z2 * st, y2, a * st + z2 * ct]; };
  const P = [0, 0, 0], ramp = MAT[skin], hairM = MAT[beardRamp], browM = MAT[brows], white = MAT.white, irisM = MAT[iris], lipM = MAT[lip], ink = MAT.ink;
  const dist = (x, y, q) => { const a = x * ci - y * si, b = x * si + y * ci, y2 = b * cn + q * sn, z2 = -b * sn + q * cn; P[0] = a * ct - z2 * st; P[1] = y2; P[2] = a * st + z2 * ct; return D(P[0], P[1], P[2]); }, both = (x, y, q) => { const d = dist(x, y, q); return wh ? Math.min(d, wh(P[0], P[1], P[2])) : d; };
  // One measurement serves a whole image pixel, which is two samples each way.
  for (let py = Y0 & ~1; py < Y1; py += 2) for (let px = X0 & ~1; px < X1; px += 2) {
    const x = (px + 1 - cx) / unit, y = -(py + 1 - cy) / unit; let q = 1.25, d = 1, n = 0; if (x * x / 1.3 + (y > 0 ? y * y / 1.4 : y * y / 4) > 1) continue;
    while (n++ < 26 && q > -0.7) { d = both(x, y, q); if (d < 0.004) break; q -= d * 0.92; } if (d > 0.02) continue;
    const i = py * W + px, depth = z + (q * unit) / s.k; 
    const e = 0.012, dx = both(x + e, y, q) - both(x - e, y, q), dy = both(x, y + e, q) - both(x, y - e, q), dz = both(x, y, q + e) - both(x, y, q - e), m = len(dx, dy, dz) || 1, nx = dx / m, ny = dy / m, nz = dz / m;
    const skinD = dist(x, y, q), [hx, hy, hz] = own(x, y, q), ax = Math.abs(hx), hairy = wh && wh(hx, hy, hz) < skinD - 0.002;
    // Soft shadow toward the key light, and the darkness of hollows.
    let sh = 1, t = 0.06; for (let k = 0; k < 7; k++) { const v = both(x + L[0] * t, y + L[1] * t, q + L[2] * t); sh = Math.min(sh, 0.6 + 6 * v / (t + 0.2)); if (v < -0.01) { sh = Math.min(sh, 0.15); break; } t += Math.max(0.05, v); } sh = cl(sh, 0, 1);
    const ao = cl(both(x + nx * 0.1, y + ny * 0.1, q + nz * 0.1) / 0.1, 0, 1), dot = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
    let l = (fem ? 0.15 : 0.1) + 0.18 * ao + 0.66 * dot * (0.25 + 0.75 * sh) + 0.1 * Math.max(0, ny) * ao, mat = ramp, grp = g; const spec = Math.max(0, 2 * dot * nz - L[2]); l += spec ** 14 * 0.14 * sh;
    const edge = 1 - nz; if (rim !== 'none' && nx > 0.35 && edge > 0.45) l += 0.26 * (edge - 0.45) * 2;
    if (hairy) { mat = hairM; grp = gh; const st2 = Math.sin(hx * 34 + Math.sin(hy * 7) * 2.2 + hy * 5); l = l * 0.92 + 0.05 + st2 * 0.07; }
    else {
      const ex = ax - 0.29, ey = hy - 0.07, eye = len(ex / 0.135, ey / 0.1) < 1 && ell(ax, hy, hz, 0.29, 0.07, 0.53, 0.135 * f.eye, 0.13 * f.eye, 0.13) < 0.006 && f.open > 0.2;
      if (eye) { // The iris follows the gaze: it is not the same place in both eyes.
        const gx = hx - Math.sign(hx) * 0.29 - (f.gaze - 0.16 * Math.sign(turn)) * 0.2, r = len(gx, ey - 0.004); mat = white; grp = ge; l = 0.62 + dot * 0.24 - (ey > 0.035 ? 0.3 : 0);
        if (glow) { mat = MAT[glow]; l = r < 0.05 ? 0.99 : 0.75; } else if (r < 0.03) { mat = ink; l = 0.05; } else if (r < 0.066) { mat = irisM; l = ey > 0.02 ? 0.35 : 0.62; } if (!glow && len(gx + 0.026, ey - 0.03) < 0.017) { mat = white; l = 0.99; }
      } else {
        const lash = f.open > 0.2 && Math.abs(ey - (0.02 + 0.05 * f.open + 0.012 - ex * 0.1)) < 0.017 + (f.female ? 0.008 : 0) && Math.abs(ex) < 0.15 && hz > 0.3, shut = f.open <= 0.2 && Math.abs(ey + 0.03 + ex * ex * -2) < 0.016 && Math.abs(ex) < 0.13;
        const by = 0.235 + ex * (0.02 - f.stern * -0.2) - ex * ex * 1.4 - f.stern * 0.035, bw = (0.034 + 0.012 * f.brow) * (1 - Math.max(0, ex) * 2.6) * (f.female ? 0.72 : 1), my = -0.5 + f.smile * ax * 0.24 - f.stern * ax * 0.14;
        if (lash || shut) { mat = browM; l = 0.08; } else if (brows !== 'none' && Math.abs(hy - by) < bw && ex > -0.19 && ex < 0.24 && hz > 0.2) { mat = browM; l = l * 0.55 + 0.1 + (Math.sin(ex * 90 + hy * 60) > 0.2 ? 0.08 : 0); }
        else if (!skull && hz > 0.5 && ax < 0.185 * f.lips && Math.abs(hy - my) < (hy > my ? 0.075 : 0.105) * f.lips * Math.sqrt(1 - (ax / (0.19 * f.lips)) ** 2)) { if (Math.abs(hy - my) < 0.013) { l = 0.12; } else if (f.female) { mat = lipM; l = l * 0.9 + (hy < my ? 0.12 : -0.02); } else l -= 0.1; }
        if (f.age && hz > 0.1) { const fold = Math.abs(ax - 0.17 - (-0.2 - hy) * 0.42), wr = hy > 0.36 && Math.abs(((hy * 11 + Math.sin(hx * 5) * 0.4) % 1) - 0.5) < 0.09 && ax < 0.42, bag = Math.abs(ey + 0.12 - ex * ex * 2) < 0.014 && Math.abs(ex) < 0.12, crow = ex > 0.17 && ex < 0.27 && Math.abs(Math.abs(ey) - (ex - 0.14) * 0.6) < 0.012; if ((hy < -0.18 && hy > -0.56 && fold < 0.018) || wr || bag || crow) l -= 0.16 * f.age; }
        if (warm && hz > 0.3) l += warm * (1 - len(hx, hy + 0.2)) * 0.08;
      }
    }
    l += (B[(py >> 1 & 3) * 4 + (px >> 1 & 3)] / 15 - 0.5) * 0.075; for (const j of [i, i + 1, i + W, i + W + 1]) if (depth > s.z[j]) { s.z[j] = depth; s.g[j] = grp; s.m[j] = mat; s.l[j] = l; }
    const bb = s.bb; if (px < bb[0]) bb[0] = px; if (py < bb[1]) bb[1] = py; if (px > bb[2]) bb[2] = px; if (py > bb[3]) bb[3] = py;
  }
  return s;
}
