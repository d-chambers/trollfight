// The sculptor for portraits: a head as a smooth solid, measured by distance, lit by a warm key and a cool rim, and set down
// in ramp steps with a little dither. Units: the head is about 2 high; x to the viewer's right, y up, z to the viewer.
import { MAT } from './palette.js';

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a, b, k) => -smin(-a, -b, k);
const len = Math.hypot,
  cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  const a = (x - cx) / rx,
    b = (y - cy) / ry,
    c = (z - cz) / rz,
    k = len(a, b, c),
    m = len(a / rx, b / ry, c / rz);
  return k < 1e-4 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / m;
};
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => {
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az,
    t = cl(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
  return len(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - (r0 + (r1 - r0) * t);
};

/** Everything a face can vary in. Numbers are about 1 unless said otherwise. */
export const FACE = {
  jaw: 1,
  chin: 1,
  wide: 1,
  nose: 1,
  noseW: 1,
  hook: 0,
  brow: 1,
  cheek: 1,
  hollow: 0,
  lips: 1,
  eye: 1,
  age: 0,
  stern: 0,
  smile: 0,
  open: 1,
  gape: 0,
  gaze: 0,
  female: false,
  snout: 0,
  ears: 1,
  long: 1,
};
/** The height of the line between the lips, `x` out from the middle. */
const mouth = (f, x) => -0.5 + f.smile * x * 0.24 - f.stern * x * 0.14;
/** Distance to the head at a point of its own space. Left and right are the same, so x is folded first. */
function head(f) {
  const { jaw, chin, wide, nose, noseW, brow, cheek, hollow, lips, eye, hook, stern, smile, open, female, long } = f,
    fem = female ? 1 : 0;
  return (X, y, z) => {
    const x = Math.abs(X);
    y = y < -0.1 ? -0.1 + (y + 0.1) / long : y;
    let d = ell(x, y, z, 0, 0.3, -0.14, 0.76 * wide, 0.82, 0.86);
    d = smin(d, ell(x, y, z, 0, -0.34, 0.16, (fem ? 0.47 : 0.56) * wide, fem ? 0.62 : 0.66, 0.56), fem ? 0.3 : 0.24); // the mask of the face
    d = smin(
      d,
      cap(x, y, z, 0.5 * jaw * wide, fem ? -0.36 : -0.44, 0.04, 0.14 * chin, fem ? -0.82 : -0.86, 0.42, fem ? 0.13 : 0.17, fem ? 0.12 : 0.15),
      fem ? 0.28 : 0.2,
    );
    d = smin(d, ell(x, y, z, 0, -0.86, 0.47, 0.17 * chin, 0.13, 0.14), 0.12);
    d = smin(d, ell(x, y, z, 0.4 * wide, -0.12, 0.34, 0.2, 0.15, 0.19 * cheek), 0.26);
    d = smin(d, cap(x, y, z, 0.07, 0.24 + stern * -0.03, 0.66, 0.5 * wide, 0.3, 0.42, (fem ? 0.065 : 0.085) * brow, 0.06 * brow), 0.12);
    if (hollow) d = smax(d, -ell(x, y, z, 0.52, -0.42, 0.5, 0.15, 0.22, 0.16 * hollow), 0.2);
    d = smax(d, -ell(x, y, z, 0.29, 0.08, 0.76, 0.2, 0.13, 0.17), 0.13); // the socket
    const n = 0.17 * nose,
      ny = -0.22;
    d = smin(d, cap(x, y, z, 0, 0.2, 0.62, 0, ny + 0.03 - hook * 0.05, 0.72 + n, 0.052 * noseW, 0.082 * noseW), 0.07);
    if (hook) d = smin(d, ell(x, y, z, 0, 0.05, 0.74 + hook * 0.06, 0.06, 0.1, 0.07), 0.06);
    d = smin(d, ell(x, y, z, 0.085 * noseW, ny - 0.03, 0.72 + n * 0.25, 0.062 * noseW, 0.055, 0.08), 0.045);
    const my = mouth(f, x);
    d = smin(d, ell(x, y, z, 0, my, 0.6, 0.22, 0.13, 0.1), 0.1);
    d = smin(d, ell(x, y, z, 0.05, my + 0.045, 0.7, 0.12 * lips, 0.032 * lips, 0.045), 0.03);
    d = smin(d, ell(x, y, z, 0, my - 0.055, 0.69, 0.13 * lips, 0.042 * lips, 0.055), 0.03);
    d = smax(d, -ell(x, y, z, 0, my - 0.003, 0.76, 0.19, 0.01, 0.1), 0.02);
    if (f.gape) d = smax(d, -ell(x, y, z, 0, my - 0.02, 0.8, 0.12, 0.07 * f.gape, 0.16), 0.03);
    // The eyeball and its lids.
    const ball = ell(x, y, z, 0.29, 0.07, 0.53, 0.135 * eye, 0.13 * eye, 0.13);
    d = Math.min(d, ball);
    const lid = open < 0.2 ? 0.2 : 0.02 + 0.05 * open - stern * 0.02;
    if (y > 0.07 + lid - (x - 0.29) * 0.1 * (stern + 0.4) || open < 0.2)
      d = smin(d, ell(x, y, z, 0.29, 0.09, 0.53, 0.165 * eye, 0.145 * eye, 0.15), 0.02);
    else if (y < 0.07 - 0.075 * eye) d = smin(d, ell(x, y, z, 0.29, 0.055, 0.52, 0.16 * eye, 0.13 * eye, 0.145), 0.02);
    if (f.ears) d = smin(d, ell(x, y, z, 0.76 * wide, -0.04, -0.1, 0.07, 0.2 * f.ears, 0.13), 0.05);
    if (f.ears > 1.3) d = smin(d, cap(x, y, z, 0.76, 0.06, -0.12, 1.1, 0.42, -0.3, 0.08, 0.01), 0.06);
    return d;
  };
}
/** Beards, moustaches and brows: hair that sits on the face. Returns a distance and is drawn in the hair's ramp. */
function whiskers(f, beard) {
  const L = beard.long || 0;
  return (X, y, z) => {
    const x = Math.abs(X);
    let d = 9;
    const kind = beard.kind;
    if (kind === 'full' || kind === 'long') {
      d = cap(x, y, z, 0.6 * f.wide, -0.24, 0.14, 0.46, -0.74, 0.3, 0.1, 0.2);
      d = smin(d, ell(x, y, z, 0, -0.9, 0.42, 0.36, 0.24, 0.26), 0.2);
      if (L) d = smin(d, cap(X, y, z, 0, -1, 0.46, 0.04, -1 - L, 0.42, 0.3, 0.05), 0.2);
      d = smax(d, -ell(x, y, z, 0, -0.52, 0.72, 0.2, 0.09, 0.2), 0.05);
    }
    if (kind === 'goat') d = cap(x, y, z, 0, -0.78, 0.55, 0, -1.02 - L, 0.56, 0.13, 0.04);
    if (kind !== 'goat' || beard.tache) d = smin(d, cap(x, y, z, 0.03, -0.37, 0.72, 0.27, kind === 'tache' ? -0.5 : -0.46, 0.56, 0.06, 0.045), 0.04);
    return d;
  };
}
/**
 * Sets a shape down in `s`, a Solid at portrait size: it writes the same buffers, so helmets and hair drawn before or after
 * hide and are hidden as they should be. `D(x, y, z)` is the distance to the shape in its own space, `colour(h, l, c)` turns a
 * point of it and its light into [ramp number, light, group]; `c` has the view normal, `dot`, `sh` shadow and `ao` hollow.
 * `turn` and `nod` are in radians, positive to the viewer's right and down; `far` is how far the shape comes forward.
 */
function sculpt(
  s,
  D,
  colour,
  { turn = 0.42, nod = 0.06, tilt = 0, cx, cy, size, key = [-0.52, 0.5, 0.68], base = 0.1, z = 0, far = 1.25, steps = 26 } = {},
) {
  const { W, H } = s,
    ct = Math.cos(turn),
    st = Math.sin(turn),
    cn = Math.cos(nod),
    sn = Math.sin(nod),
    ci = Math.cos(tilt),
    si = Math.sin(tilt);
  const K = 1 / len(...key),
    L = key.map((v) => v * K),
    unit = size,
    X0 = Math.max(0, Math.floor(cx - 1.25 * unit)),
    X1 = Math.min(W, Math.ceil(cx + 1.25 * unit)),
    Y0 = Math.max(0, Math.floor(cy - 1.75 * unit)),
    Y1 = Math.min(H, Math.ceil(cy + 1.95 * unit));
  const P = [0, 0, 0],
    c = {},
    tall = far > 1.3 ? 3 : 1.4;
  // From the view to the head's own space.
  const own = (x, y, q) => {
    const a = x * ci - y * si,
      b = x * si + y * ci,
      y2 = b * cn + q * sn,
      z2 = -b * sn + q * cn;
    P[0] = a * ct - z2 * st;
    P[1] = y2;
    P[2] = a * st + z2 * ct;
    return P;
  };
  const dist = (x, y, q) => {
    own(x, y, q);
    return D(P[0], P[1], P[2]);
  };
  // One measurement serves a whole image pixel, which is two samples each way.
  for (let py = Y0 & ~1; py < Y1; py += 2)
    for (let px = X0 & ~1; px < X1; px += 2) {
      const x = (px + 1 - cx) / unit,
        y = -(py + 1 - cy) / unit;
      let q = far,
        d = 1,
        n = 0;
      if ((x * x) / 1.3 + (y > 0 ? (y * y) / tall : (y * y) / 4) > 1) continue;
      while (n++ < steps && q > -0.7) {
        d = dist(x, y, q);
        if (d < 0.004) break;
        q -= d * 0.92;
      }
      if (d > 0.02) continue;
      const i = py * W + px,
        depth = z + (q * unit) / s.k,
        e = 0.012;
      const dx = dist(x + e, y, q) - dist(x - e, y, q),
        dy = dist(x, y + e, q) - dist(x, y - e, q),
        dz = dist(x, y, q + e) - dist(x, y, q - e),
        m = len(dx, dy, dz) || 1,
        nx = dx / m,
        ny = dy / m,
        nz = dz / m;
      // Soft shadow toward the key light, and the darkness of hollows.
      let sh = 1,
        t = 0.06;
      for (let k = 0; k < 7; k++) {
        const v = dist(x + L[0] * t, y + L[1] * t, q + L[2] * t);
        sh = Math.min(sh, 0.6 + (6 * v) / (t + 0.2));
        if (v < -0.01) {
          sh = Math.min(sh, 0.15);
          break;
        }
        t += Math.max(0.05, v);
      }
      c.nx = nx;
      c.ny = ny;
      c.nz = nz;
      c.sh = cl(sh, 0, 1);
      c.ao = cl(dist(x + nx * 0.1, y + ny * 0.1, q + nz * 0.1) / 0.1, 0, 1);
      c.dot = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      let l = base + 0.18 * c.ao + 0.66 * c.dot * (0.25 + 0.75 * c.sh) + 0.1 * Math.max(0, ny) * c.ao;
      l += Math.max(0, 2 * c.dot * nz - L[2]) ** 14 * 0.14 * c.sh;
      const edge = 1 - nz;
      if (nx > 0.35 && edge > 0.45) l += 0.26 * (edge - 0.45) * 2;
      const [mat, lit, grp] = colour(own(x, y, q), l, c),
        v = lit + (B[((py >> 1) & 3) * 4 + ((px >> 1) & 3)] / 15 - 0.5) * 0.075;
      for (const j of [i, i + 1, i + W, i + W + 1])
        if (depth > s.z[j]) {
          s.z[j] = depth;
          s.g[j] = grp;
          s.m[j] = mat;
          s.l[j] = v;
        }
      const bb = s.bb;
      if (px < bb[0]) bb[0] = px;
      if (py < bb[1]) bb[1] = py;
      if (px > bb[2]) bb[2] = px;
      if (py > bb[3]) bb[3] = py;
    }
  return s;
}
/** Carves a human face: see FACE for its shape, `sculpt` for how it is placed. */
export function carve(
  s,
  face,
  {
    skin = 'fair',
    iris = 'azure',
    brows = 'chestnut',
    beard = null,
    beardRamp = brows,
    lip = 'blood',
    skull = false,
    glow = null,
    warm = 0,
    turn = 0.42,
    ...place
  } = {},
) {
  const f = { ...FACE, ...face },
    fem = f.female,
    D = head(f),
    wh = beard ? whiskers(f, beard) : null;
  const g = s.part(skin).cur,
    gh = s.part(beardRamp, { line: false }).cur,
    ge = s.part('white', { line: false }).cur;
  s.groups[g].min = 1;
  const ramp = MAT[skin],
    hairM = MAT[beardRamp],
    browM = MAT[brows],
    white = MAT.white,
    irisM = MAT[iris],
    lipM = MAT[lip],
    ink = MAT.ink;
  const both = wh ? (x, y, z) => Math.min(D(x, y, z), wh(x, y, z)) : D;
  const colour = ([hx, hy, hz], l, { dot }) => {
    const ax = Math.abs(hx);
    if (wh && wh(hx, hy, hz) < D(hx, hy, hz) - 0.002) {
      const st2 = Math.sin(hx * 34 + Math.sin(hy * 7) * 2.2 + hy * 5);
      return [hairM, l * 0.92 + 0.05 + st2 * 0.07, gh];
    }
    const ex = ax - 0.29,
      ey = hy - 0.07,
      eye = len(ex / 0.135, ey / 0.1) < 1 && ell(ax, hy, hz, 0.29, 0.07, 0.53, 0.135 * f.eye, 0.13 * f.eye, 0.13) < 0.006 && f.open > 0.2;
    let mat = ramp;
    if (eye) {
      // The iris follows the gaze: it is not the same place in both eyes.
      const gx = hx - Math.sign(hx) * 0.29 - (f.gaze - 0.16 * Math.sign(turn)) * 0.2,
        r = len(gx, ey - 0.004);
      mat = white;
      l = 0.62 + dot * 0.24 - (ey > 0.035 ? 0.3 : 0);
      if (glow) {
        mat = MAT[glow];
        l = r < 0.05 ? 0.99 : 0.75;
      } else if (r < 0.03) {
        mat = ink;
        l = 0.05;
      } else if (r < 0.066) {
        mat = irisM;
        l = ey > 0.02 ? 0.35 : 0.62;
      }
      if (!glow && len(gx + 0.026, ey - 0.03) < 0.017) {
        mat = white;
        l = 0.99;
      }
      return [mat, l, ge];
    }
    const lash =
        f.open > 0.2 && Math.abs(ey - (0.02 + 0.05 * f.open + 0.012 - ex * 0.1)) < 0.017 + (fem ? 0.008 : 0) && Math.abs(ex) < 0.15 && hz > 0.3,
      shut = f.open <= 0.2 && Math.abs(ey + 0.03 + ex * ex * -2) < 0.016 && Math.abs(ex) < 0.13;
    const by = 0.235 + ex * (0.02 - f.stern * -0.2) - ex * ex * 1.4 - f.stern * 0.035,
      bw = (0.034 + 0.012 * f.brow) * (1 - Math.max(0, ex) * 2.6) * (fem ? 0.72 : 1),
      my = mouth(f, ax);
    if (lash || shut) {
      mat = browM;
      l = 0.08;
    } else if (brows !== 'none' && Math.abs(hy - by) < bw && ex > -0.19 && ex < 0.24 && hz > 0.2) {
      mat = browM;
      l = l * 0.55 + 0.1 + (Math.sin(ex * 90 + hy * 60) > 0.2 ? 0.08 : 0);
    } else if (f.gape && hz > 0.3 && len(ax / 0.125, (hy - my + 0.02) / (0.075 * f.gape)) < 1) {
      if (hy > my + 0.045 * f.gape) {
        mat = white;
        l = 0.7;
      } else {
        mat = lipM;
        l = 0.05;
      }
    } else if (
      !skull &&
      hz > 0.5 &&
      ax < 0.185 * f.lips &&
      Math.abs(hy - my) < (hy > my ? 0.075 : 0.105) * f.lips * Math.sqrt(1 - (ax / (0.19 * f.lips)) ** 2)
    ) {
      if (Math.abs(hy - my) < 0.013) {
        l = 0.12;
      } else if (fem) {
        mat = lipM;
        l = l * 0.9 + (hy < my ? 0.12 : -0.02);
      } else l -= 0.1;
    }
    if (f.age && hz > 0.1) {
      const fold = Math.abs(ax - 0.17 - (-0.2 - hy) * 0.42),
        wr = hy > 0.36 && Math.abs(((hy * 11 + Math.sin(hx * 5) * 0.4) % 1) - 0.5) < 0.09 && ax < 0.42,
        bag = Math.abs(ey + 0.12 - ex * ex * 2) < 0.014 && Math.abs(ex) < 0.12,
        crow = ex > 0.17 && ex < 0.27 && Math.abs(Math.abs(ey) - (ex - 0.14) * 0.6) < 0.012;
      if ((hy < -0.18 && hy > -0.56 && fold < 0.018) || wr || bag || crow) l -= 0.16 * f.age;
    }
    if (warm && hz > 0.3) l += warm * (1 - len(hx, hy + 0.2)) * 0.08;
    return [mat, l, g];
  };
  return sculpt(s, both, colour, { turn, base: fem ? 0.15 : 0.1, ...place });
}

// Heads that are not human. Each kind gives its parts as distances, so that the colour of a point is that of the nearest.

const EYE = { hawk: [0.4, 0.14, 0.5, 0.15], wolf: [0.31, 0.2, 0.52, 0.12], tiger: [0.34, 0.16, 0.5, 0.145] };
const KINDS = {
  /** `beak` 0 is hooked, 1 the long straight bill of a crow. */
  hawk:
    ({ beak = 0 }) =>
    (X, y, z) => {
      const x = Math.abs(X),
        E = EYE.hawk;
      let hide = smin(ell(x, y, z, 0, 0.36, -0.1, 0.7, 0.7, 0.8), cap(x, y, z, 0, -0.2, -0.12, 0, -1.7, -0.3, 0.52, 0.8), 0.3);
      hide = smin(hide, ell(x, y, z, 0.3, -0.06, 0.3, 0.32, 0.3, 0.32), 0.14);
      hide = smax(hide, -ell(x, y, z, 0.46, 0.14, 0.66, 0.2, 0.15, 0.2), 0.08);
      hide = smin(hide, cap(x, y, z, 0.18, 0.36, 0.6, 0.62, 0.36, 0.3, 0.09, 0.05), 0.06);
      const upper = beak
        ? smin(cap(x, y, z, 0, 0.1, 0.5, 0, 0.08, 1.05, 0.29, 0.21), cap(x, y, z, 0, 0.08, 1.05, 0, -0.14, 1.62, 0.21, 0.03), 0.05)
        : smin(
            smin(cap(x, y, z, 0, 0.1, 0.5, 0, 0.06, 0.94, 0.3, 0.22), cap(x, y, z, 0, 0.06, 0.94, 0, -0.18, 1.22, 0.22, 0.1), 0.05),
            cap(x, y, z, 0, -0.18, 1.22, 0, -0.48, 1.22, 0.1, 0.015),
            0.04,
          );
      const lower = cap(x, y, z, 0, -0.18, 0.45, 0, beak ? -0.2 : -0.24, beak ? 1.35 : 0.98, 0.2, 0.05);
      return { hide, horn: Math.min(upper, lower), lower, ball: ell(x, y, z, E[0], E[1], E[2], E[3], E[3], E[3]) };
    },
  wolf: () => (X, y, z) => {
    const x = Math.abs(X),
      E = EYE.wolf;
    let hide = smin(ell(x, y, z, 0, 0.42, -0.2, 0.68, 0.6, 0.72), ell(x, y, z, 0.42, 0, 0.02, 0.36, 0.44, 0.44), 0.16);
    hide = smin(hide, cap(x, y, z, 0, 0.02, 0.4, 0, -0.14, 1.12, 0.36, 0.2), 0.2);
    hide = smin(hide, cap(x, y, z, 0.14, 0.42, 0.52, 0.42, 0.42, 0.34, 0.1, 0.08), 0.1);
    const jaw = cap(x, y, z, 0, -0.42, 0.24, 0, -0.44, 0.94, 0.27, 0.12);
    hide = Math.min(hide, jaw);
    hide = smax(hide, -ell(x, y, z, 0.33, 0.2, 0.7, 0.14, 0.09, 0.14), 0.06);
    hide = smin(hide, cap(x, y, z, 0, -0.4, -0.16, 0, -1.8, -0.3, 0.56, 0.84), 0.2);
    const ear = cap(x, y, (z + 0.2) * 1.8, 0.42, 0.78, 0, 0.6, 1.42, 0, 0.23, 0.02) * 0.6,
      inner = cap(x, y, (z + 0.06) * 1.8, 0.44, 0.84, 0, 0.58, 1.28, 0, 0.12, 0.01) * 0.6;
    return {
      hide: smin(hide, ear, 0.06),
      inner,
      nose: ell(x, y, z, 0, 0.02, 1.27, 0.13, 0.1, 0.1),
      horn: Math.min(cap(x, y, z, 0.13, -0.26, 1.04, 0.14, -0.48, 1.06, 0.045, 0.01), cap(x, y, z, 0.1, -0.4, 0.98, 0.1, -0.24, 1, 0.035, 0.008)),
      ball: ell(x, y, z, E[0], E[1], E[2], E[3], E[3], E[3]),
    };
  },
  tiger: () => (X, y, z) => {
    const x = Math.abs(X),
      E = EYE.tiger;
    let hide = smin(ell(x, y, z, 0, 0.34, -0.14, 0.78, 0.68, 0.76), ell(x, y, z, 0.52, -0.22, -0.02, 0.36, 0.5, 0.36), 0.16);
    hide = smin(hide, cap(x, y, z, 0, 0.34, 0.5, 0, -0.02, 0.78, 0.19, 0.16), 0.16);
    hide = smin(hide, ell(x, y, z, 0.16, -0.24, 0.7, 0.23, 0.18, 0.24), 0.07);
    hide = smin(hide, ell(x, y, z, 0, -0.52, 0.56, 0.24, 0.17, 0.24), 0.08);
    hide = smin(hide, cap(x, y, z, 0.16, 0.42, 0.56, 0.5, 0.4, 0.36, 0.09, 0.07), 0.1);
    hide = smax(hide, -ell(x, y, z, 0.36, 0.16, 0.7, 0.16, 0.1, 0.16), 0.06);
    hide = smin(hide, cap(x, y, z, 0, -0.4, -0.2, 0, -1.8, -0.3, 0.58, 0.86), 0.2);
    const ear = ell(x, y, z, 0.56, 0.98, -0.26, 0.25, 0.26, 0.12),
      inner = ell(x, y, z, 0.56, 0.98, -0.16, 0.16, 0.17, 0.07);
    return {
      hide: smin(hide, ear, 0.05),
      inner,
      nose: ell(x, y, z, 0, -0.06, 0.9, 0.13, 0.08, 0.09),
      horn: cap(x, y, z, 0.15, -0.38, 0.82, 0.15, -0.6, 0.86, 0.045, 0.01),
      ball: ell(x, y, z, E[0], E[1], E[2], E[3], E[3], E[3]),
    };
  },
};
const band = (v, w) => Math.abs(v - Math.floor(v) - 0.5) < w;
/** Markings: given a point of the hide, the ramp it has there, or null for the main one. */
const COATS = {
  plain: () => null,
  /** The dark bar of a falcon, below the eye and through the crown. */
  falcon: (ax, y, z, o) => (z > 0 && ax > 0.3 && ax < 0.52 - (0.1 - y) * 0.1 && y < 0.02 && y > -0.62 ? o.mark : y < -0.72 ? o.back : null),
  pale: (ax, y, z, o) =>
    (z > 0.3 && y < -0.08) || (y < -0.36 && ax < 0.5 && z > 0) || (z > 0.3 && Math.hypot(ax - 0.3, y - 0.46) < 0.1) ? o.belly : null,
  tiger: (ax, y, z, o) => {
    const up = y > 0.44,
      side = ax > 0.46 && y < 0.5,
      w = up ? 0.17 : 0.2;
    if (up && band(ax * 2.6 + (y - 0.4) * 0.5 + 0.5, w * (0.6 + (y - 0.44)))) return 'ink';
    if (up && y < 0.62 && z > 0.3 && band(y * 9 + ax * 4, 0.16) && ax < 0.24) return 'ink';
    if (side && band(y * 4.4 - ax * 2.2, w * Math.min(1, (ax - 0.4) * 5))) return 'ink';
    if (y < -0.75 && band(y * 3 + Math.sin(ax * 5) * 0.4, 0.2) && ax > 0.2) return 'ink';
    return (z > 0.4 && y < -0.1 && ax < 0.42) || (y < -0.2 && ax < 0.78) || (z > 0.2 && Math.hypot(ax - 0.34, (y - 0.36) * 1.4) < 0.15)
      ? o.belly
      : null;
  },
};
/**
 * Carves the head and neck of a beast: `kind` hawk, wolf or tiger. `ramp` its hide, `coat` its markings (COATS) in the ramps
 * `belly`, `mark` and `back`; `horn` for beak or teeth. `open` 0 shuts the eyes, `stern` lowers the lids.
 */
export function carveBeast(
  s,
  {
    kind,
    ramp,
    coat = 'plain',
    belly = 'white',
    mark = 'umber',
    back = ramp,
    horn = 'bone',
    nose = 'ink',
    iris = 'gold',
    slit = false,
    open = 1,
    stern = 0.5,
    ...shape
  },
  place,
) {
  const parts = KINDS[kind](shape),
    E = EYE[kind],
    id = (r) => MAT[r],
    feathered = kind === 'hawk';
  const g = s.part(ramp).cur,
    gb = s.part(horn, { line: feathered }).cur,
    ge = s.part('white', { line: false }).cur,
    look = COATS[coat],
    o = { belly, mark, back };
  const D = (x, y, z) => {
    const p = parts(x, y, z);
    let d = Math.min(p.hide, p.horn, p.ball);
    if (p.nose !== undefined) d = Math.min(d, p.nose);
    return d;
  };
  const colour = ([x, y, z], l, { dot }) => {
    const p = parts(x, y, z),
      ax = Math.abs(x),
      near = Math.min(p.hide, p.horn, p.nose ?? 9);
    const ex = ax - E[0],
      ey = y - E[1],
      r = Math.hypot(ex, ey),
      lid = E[3] * (0.62 * open - 0.25 * stern) - ex * -0.3 * stern;
    if (p.ball < near + 0.004 && open > 0.2) {
      if (ey > lid || ey < -E[3] * 0.62) return [id('ink'), 0.1, ge];
      const gx = ex - 0.012,
        hole = slit ? Math.abs(gx) < 0.02 && Math.abs(ey) < 0.075 : Math.hypot(gx, ey) < 0.045;
      if (Math.hypot(gx + 0.03, ey - 0.035) < 0.02) return [id('white'), 0.99, ge];
      return hole ? [id('ink'), 0.05, ge] : r < E[3] * 0.92 ? [id(iris), ey > 0.02 ? 0.55 : 0.85 + dot * 0.1, ge] : [id('ink'), 0.1, ge];
    }
    if (p.horn <= near + 0.002) {
      if (feathered) {
        const slot = Math.abs(p.lower - 0.012) < 0.016 && z > 0.55,
          hole = Math.hypot(ax - 0.1, (y - 0.2) * 1.4, z - 0.86) < 0.075;
        if (slot || hole) return [id('ink'), 0.1, gb];
      }
      return [id(horn), l * 0.95 + 0.06, gb];
    }
    if (p.nose !== undefined && p.nose <= near + 0.002) return [id(nose), l * 0.8 + 0.12, gb];
    if (r < E[3] * 1.25 && z > 0.2) return [id('ink'), 0.12, g];
    if (p.inner !== undefined && p.inner < 0.012) return [id(kind === 'tiger' ? 'white' : 'charcoal'), l * 0.8, g];
    const m = look(ax, y, z, o);
    if (m === 'ink') return [id('ink'), 0.2 + l * 0.25, g];
    if (feathered) {
      // Rows of small feathers, each with a dark lower edge and a light tip.
      const a = Math.atan2(x, z + 0.4) * 7,
        v = y * 6.5 + Math.cos(a * 0.5) * 0.2,
        row = Math.floor(v),
        u = a + (row & 1) * 0.5,
        cu = u - Math.floor(u) - 0.5,
        cv = v - row,
        rim = 0.2 + cu * cu * 2.2;
      l += cv < rim ? -0.09 : cv < rim + 0.22 ? 0.05 : 0;
    } else {
      // Fur runs back from the nose.
      const a = Math.atan2(y - 0.1, x),
        r2 = Math.hypot(x, y - 0.1);
      l += Math.sin(a * 26 + Math.sin(r2 * 9) * 2.4 + z * 4) * 0.055 * Math.min(1, r2 * 1.6);
      if (z > 0.6 && band(p.hide * 0 + ax * 9, 0.12) && band(y * 11, 0.12) && y < -0.12 && ax < 0.34) l -= 0.25;
    }
    // The seam of the lips.
    if (kind === 'wolf' && z > 0.35 && Math.abs(y + 0.31 - (0.9 - z) * 0.06) < 0.02) return [id('ink'), 0.1, g];
    if (
      kind === 'tiger' &&
      z > 0.45 &&
      ((Math.abs(y + 0.4 - ax * 0.5 + ax * ax * 0.6) < 0.018 && ax < 0.36) || (ax < 0.014 && y < -0.1 && y > -0.42))
    )
      return [id('ink'), 0.1, g];
    return [id(m || ramp), l, g];
  };
  return sculpt(s, D, colour, { far: 1.8, steps: 40, base: 0.13, ...place });
}
