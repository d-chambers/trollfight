// A human head, carved as one skin over a skull: a table of cross sections, then pushes and dents for brow, sockets, nose,
// cheekbones, mouth and chin. Eyes, brows, lips and lines are painted onto it, so they turn with the head.
import { bell, clamp, curve, mix, noise, smooth } from './relief.js';

/** How a face differs from this one. 1 is ordinary size, 0 is none. */
export const FACE = {
  wide: 1, long: 1, jaw: 1, chin: 1, cheek: 1, hollow: 0.5, fat: 0, brow: 1, nose: 1, noseW: 1, noseLong: 1, hook: 0, snub: 0, bent: 0, lips: 1, mouth: 1, eye: 1, set: 1, slant: 0, lid: 0.3, bag: 0.2,
  arch: 0.3, thick: 1, age: 0, stern: 0, smile: 0, gape: 0, open: 1, gaze: 0, female: false, stubble: 0, freckles: 0, warts: 0, blind: 0, forehead: 1, fresh: 0,
};
// y, half width, front, back, how square
const SECTIONS = [
  [-1.16, 0.02, 0.42, 0.36, 2], [-1.12, 0.17, 0.64, 0.3, 2], [-1.02, 0.33, 0.75, 0.1, 2.15], [-0.86, 0.47, 0.74, -0.14, 2.3], [-0.66, 0.59, 0.73, -0.42, 2.35], [-0.4, 0.65, 0.73, -0.66, 2.25],
  [-0.15, 0.68, 0.74, -0.86, 2.15], [0.1, 0.69, 0.75, -0.98, 2.2], [0.3, 0.71, 0.8, -1.02, 2.3], [0.6, 0.7, 0.76, -1, 2.2], [0.86, 0.58, 0.56, -0.84, 2.1], [1.06, 0.34, 0.24, -0.5, 2], [1.13, 0.02, -0.06, -0.14, 2],
];

export function makeHead(given) {
  const f = { ...FACE, ...given }, W = f.female ? 0.95 : 1, row = [];
  const table = curve(SECTIONS.map(([y, w, front, back, sq]) => {
    const low = smooth(-0.2, -0.7, y), tip = smooth(-0.8, -1.05, y);
    let k = f.wide * W * mix(1, (1 + (f.jaw - 1) * 0.6) * (f.female ? 0.8 : 1), low * (1 - tip)) * mix(1, f.chin * (f.female ? 0.74 : 1), tip); k *= 1 + f.fat * 0.15 * bell((y + 0.6) / 0.4) + (y > 0.3 ? (f.forehead - 1) * 0.6 : 0);
    return [y, w * k, front + f.fat * 0.04 * low, back, sq + (f.female ? -0.1 : 0.06 * f.jaw * low)];
  }));
  const D = []; // x, y, sx, sy, turn, height: one of each side unless x is 0
  const dent = (x, y, sx, sy, turn, h) => { for (const d of x ? [-1, 1] : [1]) { const c = Math.cos(turn * d), s = Math.sin(turn * d); D.push([x * d, y, c / sx, s / sx, -s / sy, c / sy, h, Math.max(sx, sy) * 2.4]); } };
  const hard = (f.female ? 0.55 : 1) * (1 - 0.3 * f.fresh), eyeX = 0.29 * f.set, old = f.age;
  dent(0.3, 0.25, 0.2, 0.075, -0.12, 0.085 * f.brow * hard); dent(0, 0.27, 0.12, 0.09, 0, 0.03 * f.brow * hard); // the ridge of the brow
  dent(0.27, 0.62, 0.2, 0.16, 0, 0.03); dent(0.62, 0.34, 0.12, 0.2, 0, -0.05 - 0.03 * old); // forehead, temples
  dent(eyeX, 0.05, 0.19, 0.12, 0.05, mix(f.female ? -0.115 : -0.15, -0.09, f.fresh) - 0.02 * (f.brow - 1) - 0.03 * old * hard); dent(0.13, 0.07, 0.06, 0.1, 0, -0.07); // sockets
  dent(eyeX, 0.005, 0.12, 0.075, 0, 0.085 * f.eye); // the ball in the eye
  dent(eyeX + 0.02, 0.09, 0.15, 0.035, -0.16, 0.03 * f.lid * 2); // a heavy lid
  dent(eyeX, -0.13, 0.1, 0.035, 0.1, 0.035 * (1 - f.fresh) * f.bag + 0.02 * old); dent(eyeX + 0.02, -0.2, 0.14, 0.03, 0.25, (f.fresh > 0.5 ? 0.01 : -0.02) - 0.03 * f.bag - 0.02 * old); // bags
  dent(0.46, -0.17, 0.17, 0.09, 0.3, (0.075 + 0.02 * f.smile) * f.cheek * (1 - 0.5 * f.fresh)); if (f.fresh) { dent(0.3, -0.27, 0.17, 0.15, 0, 0.055 * f.fresh); dent(0.15, -0.2, 0.09, 0.14, 0, 0.03 * f.fresh); } dent(0.36, -0.28, 0.13, 0.12, 0, 0.035 + 0.06 * f.fat + 0.04 * Math.max(0, f.smile)); // cheekbones, cheeks
  dent(0.44, -0.52, 0.13, 0.17, -0.3, -0.1 * f.hollow + 0.1 * f.fat); // hollows
  dent(0.2, -0.53, 0.035, 0.13, -0.32, -0.025 * (1 - f.fresh) - 0.035 * old - 0.02 * Math.max(0, f.smile) - 0.015 * f.fat); // the fold from nose to mouth
  dent(0, -0.62, 0.24, 0.16, 0, 0.055); dent(0, -0.82, 0.14, 0.04, 0, -0.05); dent(0, -0.98, 0.14, 0.09, 0, 0.09 * f.chin); if (f.fat) dent(0, -1.12, 0.3, 0.08, 0, 0.1 * f.fat); // mouth, crease, chin
  if (!f.female) dent(0.5, -0.7, 0.1, 0.12, 0, 0.04 * f.jaw);
  dent(0.055, -0.575, 0.09, 0.035, 0.15, 0.035 * f.lips); dent(0, -0.69, 0.12, 0.045, 0, 0.05 * f.lips); dent(0, -0.63, 0.2, 0.018, 0, -0.03); dent(0, -0.5, 0.02, 0.06, 0, -0.02); // lips
  if (f.gape) dent(0, -0.68, 0.13, 0.08, 0, -0.1 * f.gape);
  // The nose: its height and half width from the root down; its sides are flat and meet in a ridge
  const L = f.noseLong, root = f.female ? 0.02 : 0.05;
  const noseAt = curve([[-0.14, 0, 0.1], [0, root, 0.1], [0.14, 0.1 * f.nose + 0.05 * f.hook, 0.115], [0.28, 0.16 * f.nose + 0.075 * f.hook, 0.14], [0.44, (0.27 + 0.03 * f.snub) * f.nose, 0.165], [0.505, (0.27 - 0.03 * f.snub) * f.nose, 0.17], [0.56, 0.12 * f.nose, 0.17], [0.6, 0, 0.16]]), N = [];
  dent(0.135 * f.noseW, -0.38 * L + 0.02 * (L - 1), 0.055 * f.noseW, 0.055, 0, 0.1 * f.nose * f.noseW);
  const lean = f.bent * 0.08;
  let row0 = NaN, near = []; // only the pushes that reach this height
  const push = (x, y) => {
    if (y !== row0) { row0 = y; near = D.filter((d) => Math.abs(y - d[1]) < d[7]); }
    let h = 0; for (let i = 0; i < near.length; i++) { const e = near[i], X = x - e[0]; if (X > e[7] || X < -e[7]) continue; const Y = y - e[1], p = e[2] * X + e[3] * Y, q = e[4] * X + e[5] * Y, s = p * p + q * q; if (s < 5) h += e[6] * Math.exp(-s); }
    const t = (0.14 - y) / L; if (t > -0.14 && t < 0.6) { noseAt(t, N); const X = Math.abs(x - lean * bell((t - 0.25) / 0.2)) / (N[1] * f.noseW); if (X < 1.6) h += N[0] * (1 - smooth(0.12, 1.25, X)); }
    return h;
  };
  /** The point on the skin at an angle round the head (0 is the front) and a height. */
  const around = (a, y) => {
    table(y, row); const [w, front, back, sq] = row, pow = 2 / sq, mid = Math.min((front + back) / 2 + 0.08, front - 0.02), S = Math.sin(a), C = Math.cos(a), x = Math.sign(S) * Math.abs(S) ** pow * w, deep = C > 0 ? front - mid : mid - back;
    const z = mid + Math.sign(C) * Math.abs(C) ** pow * deep; return [x, y * (y < 0 ? f.long : 1), z + (C > 0 ? smooth(0, 0.35, C) * push(x, y) : 0)];
  };
  /** The point of the face at `x` across and `y` up. */
  const on = (x, y, lift = 0) => { table(y, row); const [w, front, back, sq] = row, mid = Math.min((front + back) / 2 + 0.08, front - 0.02), S = clamp(Math.abs(x) / w, 0, 0.999) ** sq; return [x, y * (y < 0 ? f.long : 1), mid + (1 - S) ** (1 / sq) * (front - mid) + push(x, y) + lift]; };
  return { f, around, on, eyeX };
}

/** Lays the skin and paints eyes, brows, lips and lines. Returns the strokes for `paint`. */
export function layHead(r, head, { skin = 'fair', brows = 'chestnut', iris = 'azure', lip = null, beard = null, shade = null, glow = null, scalp = null, paintOn = null, hatted = false, seed = 1 } = {}) {
  const { f, around, on, eyeX } = head, strokes = [], tall = 0.058 * f.eye * (0.35 + 0.65 * f.open), wide = 0.148 * f.eye ** 0.5, half = clamp(f.open), old = f.age;
  const lidAt = (e) => (1 - Math.abs(e) ** 2.3) * tall * 1.05 + f.slant * e * 0.03 - 0.006, underAt = (e) => -(1 - e * e) * 0.048 * f.eye * (0.6 + 0.4 * f.open) + f.slant * e * 0.03 - 0.006;
  const beardAt = (x, y) => { const a = Math.abs(x); return smooth(-0.36, -0.56, y + a * 0.22 - 0.12 * smooth(0.4, 0.62, a)); };
  const mark = (x, y, l) => {
    if (scalp && (y > 1.3 || y > 0.7 - 0.5 * Math.abs(x) ** 3 - 2.6 * Math.max(0, Math.abs(x) - 0.56))) return { ramp: scalp, add: -0.14 + (noise(x * 24, y * 5, 2) - 0.5) * 0.3 }; if (y > 0.6) return null; const a = Math.abs(x), d = x < 0 ? -1 : 1, e = (a - eyeX) / wide;
    // Eyes
    if (e > -1.12 && e < 1.05 && Math.abs(y) < 0.12) {
      const up = lidAt(e), low = underAt(e);
      if (y < up && y > low) {
        const shut = f.open < 0.2; if (shut) return { add: -0.05 };
        const X = x - d * eyeX - f.gaze * 0.045, q = Math.hypot(X, y - 0.012) / (0.064 * f.eye ** 0.5), near = (up - y) / tall;
        if (f.blind === d) return { ramp: 'ashen', set: 0.5 + (q < 1 ? 0.12 : 0) - (near < 0.35 ? 0.2 : 0) };
        if (glow) return { ramp: glow, set: q < 1 ? 0.95 : 0.62 };
        if (q < 0.42) return { ramp: 'night', set: 0.08 }; if (q < 1) return { ramp: iris, set: near < 0.4 ? 0.2 : X * d < 0 || y < 0 ? 0.55 : 0.4 };
        return { ramp: 'linen', set: clamp(l * 0.5 + 0.36 - (near < 0.36 ? 0.26 : 0) - Math.abs(e) * 0.14, 0.2, 0.72) };
      }
      if (y >= up && y < up + 0.05) return { add: -0.05 };
      if (y <= low && y > low - 0.02) return { add: 0.03 };
    }
    // Lips
    const lx = a / (0.215 * f.mouth), my = mouthY(a), wideLip = Math.max(0, 1 - lx * lx);
    if (lx < 1) {
      if (f.gape && y < my + 0.01 && y > my - 0.13 * f.gape * wideLip) return { ramp: 'night', set: y > my - 0.035 && lx < 0.7 ? 0.1 : 0.1 };
      const drop = f.gape * 0.13 * wideLip, red = lip ?? (f.female ? 'rose' : null);
      if (y > my && y < my + (0.05 + 0.012 * bell((a - 0.05) / 0.04)) * f.lips * wideLip ** 0.6) return red ? { ramp: red, add: -0.14 } : { add: -0.1 };
      if (y <= my - drop && y > my - drop - 0.07 * f.lips * wideLip ** 0.6) return red ? { ramp: red, add: -0.02 } : { add: -0.02 };
    }
    let add = 0;
    if (beard) add -= 0.05 * beardAt(x, y);
    if (f.stubble) add -= beardAt(x, y) * f.stubble * (0.1 + 0.1 * noise(x * 26, y * 26, seed));
    if (f.freckles && y < 0.02 && y > -0.36) { const s = noise(x * 21, y * 21, seed + 4); if (s > 0.76) add -= 0.1 * f.freckles; }
    if (shade) add += shade(x, y) || 0;
    const own = paintOn?.(x, y, l); if (own) return own;
    return add ? { add } : null;
  };
  r.of(skin, { kind: 'skin', mark, fill: 0.1 + 0.13 * f.fresh, grain: 0.85 - 0.55 * f.fresh, soft: f.fresh, bias: 0.045 * f.fresh });
  const from = hatted ? 0.68 : 1.13, to = -1.16; // rows lie closer on the face than on the crown
  r.sheet(74, 84, (s, t) => { const q = (s - 0.5) * 2, a = Math.PI * (0.62 * q + 0.38 * q ** 3), y = t < 0.2 ? mix(from, 0.45, t / 0.2) : mix(0.45, to, (t - 0.2) / 0.8); return around(a, y); }, { round: true, uv: (s, t, p) => (p[2] > -0.05 || p[1] < 0 ? [p[2] > -0.05 ? p[0] : 0.8, p[1] < 0 ? p[1] / f.long : p[1]] : [9, 9]) });
  function mouthY(a) { return -0.63 + (f.smile * 0.035 - 0.012) * (a / 0.2) ** 2 - 0.012 * bell(a / 0.03) + 0.01 * bell((a - 0.06) / 0.04); }

  // Lines, from the middle of the face outward
  const line = (list, width, dark, more) => strokes.push({ points: list.map(([x, y, up = 0.01]) => r.spot(on(x, y, up))), width, dark, ...more });
  const paintLine = (list, width, ramp, step, more) => strokes.push({ points: list.map(([x, y, up = 0.01]) => r.spot(on(x, y, up))), width, ramp, step, ...more });
  const run = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  for (const d of [-1, 1]) {
    const X = (x) => d * x, stern = f.stern, shut = f.open < 0.2;
    // Lids: a dark line above that grows outward, a thin one below, and the crease
    paintLine(run(8, (t) => { const e = -1.05 + 2.15 * t; return [X(eyeX + e * wide), (shut ? underAt(e) + 0.012 : lidAt(e)) + 0.004]; }), f.female ? [1.6, 2.9] : [1.5, 2.1], glow && !f.female ? skin : 'night', glow && !f.female ? 0.05 : 0.1, { taper: false });
    if (!shut) line(run(6, (t) => { const e = -0.7 + 1.6 * t; return [X(eyeX + e * wide), underAt(e) - 0.012]; }), 1.1, 1.3);
    line(run(6, (t) => { const e = -0.85 + 1.95 * t; return [X(eyeX + e * wide), lidAt(e) + 0.045 + 0.012 * (1 - f.lid) - 0.02 * f.lid * t]; }), 1.2, f.female ? 1.2 : 1.8);
    if (!shut && !glow && f.blind !== d && d * r.m[2] < 0.1) paintLine([[X(eyeX) + f.gaze * 0.045 - 0.028, 0.03, 0.03], [X(eyeX) + f.gaze * 0.045 - 0.02, 0.03, 0.03]], 1.4, 'linen', 0.95, { taper: false });
    // Brows
    const inner = 0.13 * f.set + 0.02 * stern * -0.6, base = 0.225 + (f.female ? 0.035 : -0.012) - (f.thick - 1) * 0.01;
    const browAt = (t) => [X(mix(inner, 0.52 * f.set, t)), base - stern * 0.05 * (1 - t) ** 1.4 + (f.arch * 0.09 + Math.max(0, -stern) * 0.05) * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62) - 0.1 * t * t + (d > 0 ? 0.008 : 0), 0.015];
    if (brows) { paintLine(run(9, browAt), [3.4 * f.thick * (f.female ? 0.62 : 1), 1.1], brows, 0.17, { taper: false }); if (f.thick > 0.9 && !f.female) paintLine(run(6, (t) => { const p = browAt(0.08 + t * 0.7); return [p[0], p[1] + 0.022, 0.02]; }), 1, brows, 0.45); }
    if (stern > 0.25) line([[X(0.05), 0.16], [X(0.065), 0.25], [X(0.055), 0.33]], 1.3, 1.2 + stern); // the frown
    // Nostril, wing, fold, corner of the mouth
    const nx = 0.075 * f.noseW, ny = 0.14 - 0.555 * f.noseLong; strokes.push({ points: [[X(nx * 0.55), ny + 0.004, 0.05], [X(nx * 1.5), ny + 0.022, 0.03]].map(([x, y, up]) => r.spot(on(x, y, up))), width: 2, ramp: skin, step: 0.08, taper: false, deep: 0.3 });
    line([[X(0.17 * f.noseW), ny + 0.12], [X(0.205 * f.noseW), ny + 0.055], [X(0.17 * f.noseW), ny + 0.012]], 1.2, 1.6);
    const fold = old * 1.8 + Math.max(0, f.smile) * 1.1 * (1 - 0.6 * f.fresh) + f.fat * (1 - f.fresh * 0.8) + (f.female ? 0 : 0.5 * (1 - f.fresh)); if (fold > 0.45) line([[X(0.21), -0.37], [X(0.275), -0.47], [X(0.315), -0.6], [X(0.3), -0.7 - 0.05 * old]], [1.7, 1], Math.min(2.6, fold));
    if (old > 0.3) {
      line([[X(eyeX - 0.12), -0.09], [X(eyeX), -0.165 - 0.02 * f.bag], [X(eyeX + 0.13), -0.11]], 1.2, 1.4 * old + f.bag);
      for (const [a, b] of [[0.05, 0.035], [0, -0.03], [-0.05, -0.09]]) line([[X(eyeX + 0.19), a * 0.6], [X(eyeX + 0.28), b]], 1, 1.3 * old);
      line([[X(0.23), -0.72], [X(0.25), -0.86]], 1.1, 1.2 * old); line([[X(0.5), -0.3], [X(0.45), -0.5], [X(0.4), -0.66]], 1.2, 1.1 * old);
    } else if (f.bag > 0.3) line([[X(eyeX - 0.12), -0.085], [X(eyeX), -0.15], [X(eyeX + 0.12), -0.1]], 1.1, 1.6 * f.bag);
    line([[X(0.2 * f.mouth), mouthY(0.2)], [X(0.235 * f.mouth), mouthY(0.235) - 0.012]], 1.9, 2.2);
  }
  if (old > 0.35 || f.stern < -0.85) for (const [y, k] of [[0.42, 1], [0.52, 0.8], [0.61, 0.6]]) line(run(6, (t) => [mix(-0.34, 0.34, t), y + 0.03 * Math.sin(t * 6 + y * 9)]), 1.1, 1.5 * k * Math.max(old, 0.7));
  if (!f.gape) paintLine(run(10, (t) => { const x = mix(-0.205, 0.205, t) * f.mouth; return [x, mouthY(Math.abs(x)), 0.02]; }), [1.8, 1.8], skin, 0.07);
  line([[-0.1, -0.79], [0, -0.805], [0.1, -0.79]], 1.6, 1.3);
  if (f.gape) paintLine(run(6, (t) => [mix(-0.12, 0.12, t), -0.655, 0.05]), 1.6, 'linen', 0.6);
  if (f.warts) for (const [x, y] of [[0.2, -0.3], [-0.12, -0.9]]) paintLine([[x, y, 0.03], [x + 0.02, y, 0.03]], 2.4, skin, 0.62, { taper: false });
  // Ears
  if (f.ears !== 0) for (const d of [-1, 1]) {
    const k = f.ears ?? 1, X = d * 0.69 * f.wide * (f.female ? 0.95 : 1), tip = f.pointed ?? 0;
    r.of(skin, { kind: 'skin', bias: -0.05, grain: 0.5 }).push().move(X, -0.1, -0.1).rot('y', d * 0.55).rot('z', -d * 0.16);
    r.lock([[0, -0.2 * k, 0.02, 0.05], [d * 0.05, -0.14 * k, 0, 0.055], [d * 0.12 * k, 0.03, -0.03, 0.055], [d * (0.12 + tip * 0.12) * k, (0.17 + tip * 0.3) * k, -0.06, 0.05 - tip * 0.03], [d * 0.03, 0.2 * k, -0.02, 0.05], [-d * 0.02, 0.08, 0, 0.04]], { joined: true, flat: 1 });
    r.of(skin, { kind: 'skin', bias: -0.22, grain: 0.5 }).ball(d * 0.045, 0.01, -0.04, 0.09 * k, 0.17 * k, 0.05).pop();
  }
  return { strokes, line, paintLine };
}
