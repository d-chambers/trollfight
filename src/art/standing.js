// What stands on the land: trees, mountains, towns, temples, bases and walls. Sizes are in map pixels (16 to a tile), the
// anchor is the middle of the foot. They are drawn at the scale they will be shown at, so they are always sharp.
import { Solid, V } from './solid.js';
import { SIDES, sideOf } from './palette.js';
import { Bitmap, hash2 } from './raster.js';
import { fbm, groundId } from './land.js';

const TAU = Math.PI * 2, r = (i, k = 0) => hash2(i, k, 91);
const box = (s, ramp, [x, y, z], [w, h, d], o = {}) => { // a block standing on y
  const X = w / 2, Z = d / 2, p = (a, b, c) => [x + a * X, y + b * h, z + c * Z], q = [p(-1, 0, 1), p(1, 0, 1), p(1, 0, -1), p(-1, 0, -1)], t = [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)];
  s.part(ramp, o); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.fan([q[i], q[j], t[j], t[i]]); } s.fan(t); return s;
};
const roof = (s, ramp, [x, y, z], [w, h, d], o = {}) => { // a ridge along x
  const X = w / 2 + 0.7, Z = d / 2 + 0.7, a = [x - X, y, z + Z], b = [x + X, y, z + Z], c = [x + X, y, z - Z], e = [x - X, y, z - Z], u = [x - X, y + h, z], v = [x + X, y + h, z];
  s.part(ramp, o).fan([a, b, v, u]).fan([c, e, u, v]).fan([a, u, e]).fan([b, c, v]); return s;
};
const tower = (s, ramp, x, z, R, h, cap, { y = 0, ch = R * 2.1, top = true } = {}) => {
  s.part(ramp).loft([{ y: y + h, x, z, rx: R }, { y: y + h * 0.5, x, z, rx: R * 0.96 }, { y, x, z, rx: R * 1.12 }], { seg: 14 });
  if (top) s.part(ramp, { bias: 0.08 }).loft([{ y: y + h + 1, x, z, rx: 0.1 }, { y: y + h + 1, x, z, rx: R * 1.25 }, { y: y + h - 1, x, z, rx: R * 1.25 }, { y: y + h - 1.6, x, z, rx: R }], { seg: 14 });
  if (cap) s.part(cap).loft([{ y: y + h + ch + 1, x, z, rx: 0.1 }, { y: y + h + 1, x, z, rx: R * 1.45 }], { seg: 14 });
  else for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; box(s, ramp, [x + Math.sin(a) * R * 1.05, y + h + 0.6, z + Math.cos(a) * R * 1.05], [R * 0.45, R * 0.55, R * 0.45], { line: false, bias: 0.1 }); }
};
const banner = (s, x, y, z, h, k = 1, ramp = 'team') => { s.part('wood').limb([x, y, z], 0.4, [x, y + h, z], 0.35); s.part(ramp, { bias: 0.12 }).mesh([0, 1, 2, 3].map((i) => [[x + i * 1.9 * k, y + h - 0.3 - i * 0.2, z + Math.sin(i * 1.4) * 0.8], [x + i * 1.9 * k, y + h - 4 * k + (i === 3 ? 1.2 : 0), z + Math.sin(i * 1.4) * 0.8]]), { open: true }); };
const window = (s, p, l = 1) => { (s.panes ||= []).push([s.pt(p), l]); return s.stamp(p, l > 1 ? ['kk', 'kk', 'kk'] : ['k', 'k'], { k: ['ink', 1] }, { over: 1.4 }); };

const leafy = (s, ramp, x, z, R, h, seed, bias = 0) => {
  s.part('wood').limb([x, 0, z], R * 0.24, [x, h * 0.6, z], R * 0.16);
  s.part(ramp, { bias }); s.ball(x, h, z, R * 0.82, R * 0.74, R * 0.82);
  for (let i = 0; i < 14; i++) { const a = r(seed, i) * TAU, u = r(seed + 5, i) * 1.5 - 0.55, q = Math.sqrt(Math.max(0, 1 - u * u)); s.ball(x + Math.cos(a) * q * R * 0.72, h + u * R * 0.66, z + Math.sin(a) * q * R * 0.72, R * (0.3 + r(seed, i + 40) * 0.16), undefined, undefined, 7); }
};
const pine = (s, ramp, x, z, R, h, seed, { snow = false, bias = 0 } = {}) => {
  s.part('wood').limb([x, 0, z], R * 0.2, [x, h * 0.4, z], R * 0.16);
  for (let i = 0; i < 4; i++) { const y0 = h * (0.16 + i * 0.2), R1 = R * (1 - i * 0.2), up = y0 + h * 0.4; s.part(ramp, { line: i > 0, bias }).loft([{ y: up, x, z, rx: 0.1, fold: 0 }, { y: y0 + h * 0.12, x, z, rx: R1 * 0.62, fold: 0.5 }, { y: y0, x, z, rx: R1, fold: 1 }], { seg: 16, folds: 6, deep: 0.2, turn: seed + i }); if (snow) s.part('snow', { line: false, bias: 0.08 }).loft([{ y: up + 0.2, x, z, rx: 0.1 }, { y: y0 + h * 0.15, x, z, rx: R1 * 0.52 }], { seg: 12, folds: 4, deep: 0.25, turn: seed + i * 2 }); }
};
/** A mountain: a noisy cone cut by ridges, with flat faces so that it reads as rock. */
const peak = (s, ramp, x, z, R, h, seed, { cap = 0, capRamp = 'snow', crater = 0, sharp = 1.25 } = {}) => {
  const rows = [], n = 9, seg = 22;
  for (let i = 0; i <= n; i++) { const t = i / n, row = []; for (let j = 0; j < seg; j++) { const a = (j / seg) * TAU, rid = Math.abs(((j * 0.5 + seed) % 2) - 1), k = 0.72 + rid * 0.36 + (r(seed + j, 3) - 0.5) * 0.26 + (r(seed * 7 + j, i) - 0.5) * 0.16, top = crater ? crater : 0; const q = top + (1 - top) * t ** (1 / sharp) * 1; row.push([x + Math.sin(a) * R * q * k, h * (1 - t) ** 1.02 * (1 - (i === 0 && !crater ? 0 : (r(seed + j * 3, i) - 0.5) * 0.14)) + (i === 0 ? 0 : 0), z + Math.cos(a) * R * q * k * 0.8]); } rows.push(row); }
  if (!crater) rows[0] = rows[0].map(() => [x, h, z]);
  s.part(ramp, { line: true }).mesh(rows, { flat: true, paint: (i, j) => (cap && i / n < cap + (r(seed + j, 9) - 0.5) * 0.22 ? capRamp : null) });
  if (crater) { s.part('fire', { glow: 0.8, line: false }).ball(x, h * 0.94, z, R * crater * 0.62, 0.6, R * crater * 0.5); }
};
/** A rounded hill, lit softly, with a worn crown. */
const mound = (s, ramp, x, z, R, h, seed) => {
  const rows = []; for (let i = 0; i <= 8; i++) { const t = i / 8, row = []; for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU, k = 1 + 0.12 * Math.sin(a * 2 + seed) + 0.09 * Math.sin(a * 5 + seed * 2.3) * t; row.push([x + Math.sin(a) * R * t * k, h * (0.5 + 0.5 * Math.cos(t * Math.PI)) * (1 + 0.1 * Math.sin(a * 3 + seed) * t), z + Math.cos(a) * R * t * k * 0.72]); } rows.push(row); }
  s.part(ramp, { bias: 0.06 }).mesh(rows);
  for (let i = 0; i < 9; i++) { const a = r(seed, i) * TAU, t = 0.2 + r(seed, i + 20) * 0.6, q = [x + Math.sin(a) * R * t, h * (0.5 + 0.5 * Math.cos(t * Math.PI)), z + Math.cos(a) * R * t * 0.72]; s.stroke([q, [q[0] + 1.6, q[1] + 0.2, q[2]]], ramp, i % 2 ? 1 : 2, { over: 1 }); }
};
const rocks = (s, n, R, seed, ramp = 'rock') => { for (let i = 0; i < n; i++) { const a = r(seed, i) * TAU, d = r(seed + 1, i) * R, q = 1 + r(seed + 2, i) * 1.8; s.part(ramp).ball(Math.sin(a) * d, q * 0.4, Math.cos(a) * d * 0.7, q * 1.3, q, q, 6); } };
const house = (s, x, z, w, d, h, wall, top, seed) => { s.at(() => { s.move(x, 0, z).rot('y', (seed % 2 ? 0.5 : -0.35) + r(seed, 4) * 0.2); box(s, wall, [0, 0, 0], [w, h, d]); roof(s, top, [0, h, 0], [w, h * 0.95, d]); window(s, [-w * 0.22, h * 0.6, d / 2 + 0.1]); window(s, [w * 0.24, h * 0.6, d / 2 + 0.1]); if (seed % 3 === 0) box(s, 'stone', [w * 0.28, h * 1.2, -d * 0.1], [1.2, h * 0.9, 1.2]); }); };

/** Draws one picture. `lit` lists window places for the night, filled while drawing. */
const PICTURES = {
  tree0: [26, 34, (s) => { leafy(s, 'leaf', 0, 0, 8.5, 14, 1); }], tree1: [32, 32, (s) => { leafy(s, 'leaf', -5, -2, 7, 12.5, 7); leafy(s, 'forest', 5, 2, 6.5, 10.5, 13); }],
  tree2: [30, 38, (s) => { pine(s, 'forest', -5, -2, 5.6, 21, 3); pine(s, 'leaf', 5, 1, 5, 17, 5); }], tree3: [34, 34, (s) => { leafy(s, 'forest', 5, -3, 7, 13, 21); pine(s, 'leaf', -6, 1, 5.2, 18, 9); }],
  snowtree0: [30, 38, (s) => { pine(s, 'teal', -5, -2, 5.6, 21, 3, { snow: true }); pine(s, 'forest', 5, 1, 5, 17, 5, { snow: true }); }], snowtree1: [28, 40, (s) => { pine(s, 'forest', 0, 0, 7, 25, 2, { snow: true }); }],
  deadtree: [24, 30, (s) => { s.part('umber').tube([[0, 0, 0, 1.6], [0.6, 6, 0, 1.2], [-0.4, 11, 0, 0.9], [0.8, 17, 0, 0.3]]); for (const [y, a, l] of [[7, 1, 7], [9, -1.1, 8], [12, 0.8, 6], [13, -0.7, 5]]) s.limb([0.2, y, 0], 0.7, [Math.sin(a) * l, y + 5, Math.cos(a) * 2], 0.2); }],
  palm: [30, 34, (s) => { s.part('umber').tube([[-1, 0, 0, 1.3], [0.4, 8, 0, 1], [2, 17, 0, 0.8]]); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; s.part('forest', { line: i % 2 === 0 }).tube([[2, 17, 0, 0.5], [2 + Math.sin(a) * 5, 18.4, Math.cos(a) * 5, 1.5, 0.4], [2 + Math.sin(a) * 9, 13.8, Math.cos(a) * 9, 0.2]]); } }],
  reeds: [24, 16, (s) => { for (let i = 0; i < 16; i++) { const x = (r(i, 1) - 0.5) * 17, z = (r(i, 2) - 0.5) * 9, h = 5 + r(i, 3) * 5; s.stroke([[x, 0, z], [x + (r(i, 4) - 0.5) * 2, h, z]], i % 3 ? 'olive' : 'grass', 2 + (i % 3), { soft: true }); if (i % 4 === 0) s.part('umber').limb([x, h - 1, z], 0.55, [x, h + 1, z], 0.55); } }],
  rocks: [24, 14, (s) => rocks(s, 6, 8, 3)], cactus: [16, 20, (s) => { s.part('forest').limb([0, 0, 0], 1.7, [0, 11, 0], 1.6).tube([[0, 5, 0, 1.1], [3.6, 5.4, 0, 1.1], [3.8, 9, 0, 1]]).tube([[0, 4, 0, 1], [-3.4, 4.4, 0, 1], [-3.6, 7.4, 0, 0.9]]); }],
  hill0: [46, 28, (s) => { mound(s, 'grass', 0, 0, 18, 12, 4); rocks(s, 3, 10, 5); }], hill1: [40, 24, (s) => { mound(s, 'grass', -2, 0, 15, 9.6, 9); mound(s, 'grass', 9, 2, 9, 6, 2); }],
  snowhill0: [46, 28, (s) => { mound(s, 'snow', 0, 0, 18, 12, 4); }], snowhill1: [40, 24, (s) => { mound(s, 'snow', -2, 0, 15, 9.6, 9); rocks(s, 3, 10, 8); }],
  mount0: [66, 58, (s) => { peak(s, 'rock', 8, -5, 21, 36, 11, { cap: 0.2 }); peak(s, 'rock', -8, 3, 22, 30, 3, {}); }], mount1: [58, 50, (s) => { peak(s, 'rock', 0, 0, 25, 33, 6, { cap: 0.14 }); }], mount2: [50, 38, (s) => { peak(s, 'rock', -6, 0, 17, 21, 15); peak(s, 'rock', 9, 2, 13, 15, 8); }],
  snowmount0: [66, 60, (s) => { peak(s, 'rock', 8, -5, 21, 39, 11, { cap: 0.62 }); peak(s, 'rock', -8, 3, 22, 31, 3, { cap: 0.5 }); }], snowmount1: [58, 52, (s) => { peak(s, 'rock', 0, 0, 25, 36, 6, { cap: 0.6 }); }],
  volcano: [80, 60, (s) => { peak(s, 'ember', 0, 0, 34, 34, 5, { crater: 0.26, sharp: 1 }); s.part('fire', { glow: 0.75, line: false }).tube([[1, 32, 7, 1.1], [3, 24, 12, 0.9], [2, 16, 17, 0.7], [4, 9, 21, 0.3]]); }],
  town: [58, 46, (s) => { house(s, -13, -8, 10, 8, 7, 'cream', 'ember', 1); house(s, 1, -10, 9, 8, 7, 'cream', 'umber', 2); house(s, 14, -5, 9, 8, 6.4, 'cream', 'ember', 4); tower(s, 'marble', 4, 0, 3.2, 17, 'slate'); house(s, -12, 5, 10, 8, 6.4, 'cream', 'umber', 3); house(s, 13, 8, 10, 8, 6.4, 'cream', 'ember', 6); house(s, 0, 11, 8, 7, 5.6, 'cream', 'umber', 5); window(s, [4, 12, 3.4], 2); banner(s, 4, 23, 0, 9, 0.9); }],
  city: [84, 62, (s) => { s.part('stone').loft([{ y: 9, rx: 30, rz: 23 }, { y: 0, rx: 31, rz: 24 }], { seg: 12, flat: true }); s.part('earth', { line: false }).loft([{ y: 6, rx: 0.1 }, { y: 6, rx: 29, rz: 22 }], { seg: 12 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; tower(s, 'stone', Math.sin(a) * 30, Math.cos(a) * 23, 3.4, 13); } [[-14, -6, 1], [0, -11, 2], [13, -6, 4], [-9, 5, 3], [11, 6, 6], [1, 9, 5]].forEach(([x, z, i]) => s.at(() => { s.move(0, 6, 0); house(s, x, z, 9, 7, 6, 'cream', i % 2 ? 'ember' : 'slate', i); })); tower(s, 'marble', 1, -1, 4, 24, 'slate'); window(s, [1, 19, 4.4], 2); banner(s, 1, 32, 0, 11); }],
  hidden: [50, 34, (s) => { house(s, -10, -3, 9, 7, 5.6, 'umber', 'moor', 1); house(s, 7, 1, 10, 8, 5.6, 'umber', 'moor', 2); leafy(s, 'leaf', 16, -5, 6, 11, 4); leafy(s, 'forest', -18, 2, 5.6, 9, 6); banner(s, -1, 0, 6, 12, 0.8); }],
  temple: [54, 52, (s) => { for (let i = 0; i < 3; i++) s.part('marble', { bias: -0.05 * i }).loft([{ y: 6 - i * 2, rx: 0.1 }, { y: 6 - i * 2, rx: 14 + i * 3, rz: 12 + i * 3 }, { y: 4 - i * 2, rx: 14 + i * 3, rz: 12 + i * 3 }], { seg: 8, flat: true }); s.part('slate').loft([{ y: 20, rx: 6.4 }, { y: 6, rx: 6.4 }], { seg: 12 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.4; s.part('marble', { bias: 0.08 }).limb([Math.sin(a) * 11, 6.6, Math.cos(a) * 10], 1.2, [Math.sin(a) * 11, 19, Math.cos(a) * 10], 1.05); } s.part('marble', { bias: 0.05 }).loft([{ y: 23, rx: 12.4, rz: 11.4 }, { y: 19.6, rx: 13.4, rz: 12.4 }], { seg: 24 }); s.part('teal', { metal: true }).loft([{ y: 33, rx: 0.2 }, { y: 31.6, rx: 4.6 }, { y: 28, rx: 9 }, { y: 23, rx: 12, rz: 11 }], { seg: 20 }); s.part('gold', { metal: true }).tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 4.6 + 0.85; return [Math.sin(a) * 3.1, 37.6 - Math.cos(a) * 3.1, 0, 0.75 * Math.sin((i / 10) * Math.PI) + 0.2]; }), { seg: 6 }); }],
  keep: [84, 74, (s) => { s.part('rock').loft([{ y: 6, rx: 26, rz: 21 }, { y: 0, rx: 33, rz: 27 }], { seg: 14, folds: 5, deep: 0.05, flat: true }); s.part('grass', { line: false }).loft([{ y: 6, rx: 0.1 }, { y: 6, rx: 26, rz: 21 }], { seg: 14 }); s.at(() => { s.move(0, 6, 0); box(s, 'stone', [0, 0, -13], [36, 11, 3]); box(s, 'stone', [-18, 0, 0], [3, 11, 26]); box(s, 'stone', [18, 0, 0], [3, 11, 26]); box(s, 'stone', [0, 0, 0], [17, 22, 14]); for (let i = -2; i <= 2; i++) for (const z of [7, -7]) box(s, 'stone', [i * 3.8, 22, z * 0.9], [2.1, 2.4, 1.8], { line: false, bias: 0.1 }); tower(s, 'stone', -7, -4, 4.4, 29, 'slate'); box(s, 'stone', [0, 0, 13], [36, 10, 3]); for (let i = -4; i <= 4; i++) if (i) box(s, 'stone', [i * 3.9, 10, 13], [2, 2, 3], { line: false, bias: 0.1 }); for (const [x, z] of [[-18, -13], [18, -13], [-18, 13], [18, 13]]) tower(s, 'stone', x, z, 4, 15); s.stamp([0, 4, 14.7], ['.kkkk.', 'kkkkkk', 'kkkkkk', 'kkkkkk', 'kkkkkk', 'kkkkkk'], { k: ['umber', 1] }, { over: 1.5, dx: -3, dy: -1 }); window(s, [-3, 16, 7.2], 2); window(s, [4, 16, 7.2], 2); window(s, [-7, 24, 0.8], 2); banner(s, 5, 22, 0, 13, 1.25); }); }],
  camp: [70, 46, (s) => { for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; if (i === 0 || i === 1 || i === 21) continue; s.part('wood').limb([Math.sin(a) * 25, 0, Math.cos(a) * 18], 1.4, [Math.sin(a) * 25, 7.4, Math.cos(a) * 18], 1.1); s.limb([Math.sin(a) * 25, 7.6, Math.cos(a) * 18], 1.1, [Math.sin(a) * 25, 9.4, Math.cos(a) * 18], 0.1); } const tent = (x, z, R, h, ramp) => { s.part(ramp).loft([{ y: h, x, z, rx: 0.3 }, { y: h * 0.45, x, z, rx: R * 0.7 }, { y: 0, x, z, rx: R }], { seg: 24, folds: 8, deep: 0.07 }); s.stamp([x, 1.6, z + R * 0.75], ['.k.', '.k.', 'kkk', 'kkk'], { k: ['ink', 1] }, { over: 4 }); }; tent(-11, -5, 6.6, 11, 'cream'); tent(12, -4, 6.6, 11, 'cream'); tent(0, 2, 9, 16, 'team'); s.part('fire', { glow: 0.8 }).ball(11, 1.6, 9, 1.4, 1.8, 1.4); banner(s, 0, 15, 2, 12, 1.2); }],
  wallx: [22, 22, (s) => { box(s, 'stone', [0, 0, 0], [17, 10, 5]); for (const x of [-6, 0, 6]) box(s, 'stone', [x, 10, 1.4], [3, 2.4, 2], { line: false, bias: 0.1 }); }], wally: [16, 32, (s) => { box(s, 'stone', [0, 0, 0], [5, 10, 17]); for (const z of [-6, 0, 6]) box(s, 'stone', [0, 10, z], [5, 2.2, 3], { line: false, bias: 0.1 }); }],
  walltower: [22, 32, (s) => { tower(s, 'stone', 0, 0, 5.4, 15); }], gate: [36, 34, (s) => { box(s, 'stone', [0, 0, 0], [18, 13, 6]); tower(s, 'stone', -10, 1, 4, 17); tower(s, 'stone', 10, 1, 4, 17); s.stamp([0, 4, 3.4], ['.kkkkkk.', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk'], { k: ['umber', 1] }, { over: 1.5, dx: -4, dy: -1 }); banner(s, 0, 13, 0, 9, 0.8); }],
  ruin: [34, 28, (s) => { box(s, 'marble', [0, 0, 0], [22, 1.6, 14]); for (const [x, z, h] of [[-8, -4, 14], [0, -5, 9], [8, -4, 12], [-8, 4, 6], [8, 4, 3]]) s.part('marble').limb([x, 1.6, z], 1.4, [x, h, z], 1.3); s.part('marble').limb([-1, 2.4, 3], 1.3, [5, 2.4, 5], 1.3); }],
  chest: [14, 13, (s) => { s.rot('y', 0.5); box(s, 'wood', [0, 0, 0], [8, 4, 5]); s.part('wood', { bias: 0.1 }).tube([[-4, 4, 0, 2.6], [4, 4, 0, 2.6]]); for (const x of [-3, 3]) s.part('gold', { metal: true }).limb([x, 0.4, 2.6], 0.5, [x, 5.4, 2], 0.5); s.part('gold', { metal: true }).ball(0, 3.8, 2.8, 0.9); }],
};
export const STANDING_IDS = Object.keys(PICTURES);
const SITE = { base: 'keep', enemybase: 'keep', castle: 'keep', village: 'town', trading_town: 'town', walled_town: 'city', shrine: 'temple', treasure: 'chest', landfall: 'camp' };
export const standingId = (id) => (PICTURES[id] ? id : SITE[id] || null);
/** Sizes grow in steps, so that a few drawings serve the whole depth of the view. */
export const stepScale = (k) => Math.max(0.5, Math.round(k * 8) / 8);
export function renderStanding(id, { side = 'neutral', scale = 1.5, lit = false } = {}) {
  id = standingId(id); if (!id) return null;
  const [w, h, draw] = PICTURES[id], k = stepScale(scale), W = Math.ceil(w * k) + 4, H = Math.ceil(h * k * 1.12) + 12, foot = Math.ceil((id === 'keep' || id === 'city' || id === 'temple' ? 17 : id === 'volcano' || id === 'camp' ? 13 : 8.5) * k);
  const s = new Solid(W, H + foot, { ox: W / 2, oy: H - 2, yaw: 0, pitch: 0.66, scale: k, swap: SIDES[sideOf(side)], ambient: 0.16 }); draw(s);
  const bmp = s.resolve();
  if (lit) return { bmp: glows(bmp, s), ax: W / 2, ay: H - 2, scale: k };
  if (!/mount|hill|volcano|wall|reeds/.test(id)) shadow(bmp, W / 2 + w * 0.1 * k, H - 2 + (id === 'keep' || id === 'temple' || id === 'city' ? 4 : 0) * k, w * (id.includes('tree') ? 0.3 : 0.42) * k, w * (id.includes('tree') ? 0.1 : 0.2) * k);
  return { bmp, ax: W / 2, ay: H - 2, scale: k };
}

/** A soft shadow on the ground, behind whatever is drawn already. Places are in logical pixels. */
export function shadow(bmp, x, y, rx, ry, alpha = 88) {
  const D = bmp.density; for (let Y = Math.floor((y - ry) * D); Y <= (y + ry) * D; Y++) for (let X = Math.floor((x - rx) * D); X <= (x + rx) * D; X++) { const q = ((X / D - x) / rx) ** 2 + ((Y / D - y) / ry) ** 2; if (q < 1 && !bmp.get(X, Y)) bmp.set(X, Y, ((q > 0.72 ? alpha * 0.55 : alpha) << 24 | 0x1c1410) >>> 0); }
}
/** Only the windows, lit, with a little light around them, to lay over a place at night. */
function glows(bmp, s) {
  const out = new Bitmap(bmp.w, bmp.h, bmp.density);
  for (const [[X, Y], l] of s.panes || []) { const x = Math.floor(X / 2), y = Math.floor(Y / 2), R = l > 1 ? 9 : 6; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = Math.hypot(i, j) / R; if (q < 1) { const a = Math.round((1 - q) * 110), old = out.get(x + i, y + j) >>> 24; if (a > old) out.set(x + i, y + j, ((a << 24) | 0x3a9cf0) >>> 0); } } for (let j = 0; j < (l > 1 ? 3 : 2); j++) for (let i = 0; i < l; i++) out.set(x + i, y + j, j ? 0xff50c8fd : 0xffc0f6ff); }
  return out;
}

/** Trees, mountains and the like for a whole map, off roads and sites: [{ id, x, y }] in map pixels, far to near. */
export function planStanding({ width, height, idAt, busy = () => false, seed = 1 }) {
  const out = [], h = (x, y, k) => hash2(x, y, seed * 13 + k), at = (x, y) => idAt(x, y) && groundId(idAt(x, y)), taken = new Set(), add = (id, x, y, k = 0, j = 5) => out.push({ id, x: x * 16 + 8 + (h(x, y, k) - 0.5) * j, y: y * 16 + 9 + (h(x, y, k + 1) - 0.5) * j });
  const big = (x, y, g) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (at(x + i, y + j) !== g || busy(x + i, y + j) || taken.has(`${x + i},${y + j}`)) return false; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) taken.add(`${x + i},${y + j}`); return true; };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const g = at(x, y), v = h(x, y, 7), id = idAt(x, y);
    if (id === 'wall') { const hor = idAt(x - 1, y) === 'wall' || idAt(x + 1, y) === 'wall', ver = idAt(x, y - 1) === 'wall' || idAt(x, y + 1) === 'wall'; if (hor && ver) add('walltower', x, y, 0, 0); else add(ver ? 'wally' : 'wallx', x, y, 0, 0); continue; }
    if (busy(x, y) || taken.has(`${x},${y}`)) continue;
    if (g === 'cliff' || g === 'snow_peak' || g === 'volcano') { const s = g === 'snow_peak' ? 'snowmount' : 'mount'; if (g === 'volcano' && at(x + 2, y) === 'volcano' && big(x, y, g)) out.push({ id: 'volcano', x: x * 16 + 16, y: y * 16 + 24 }); else if (big(x, y, g)) out.push({ id: s + (v > 0.45 ? 0 : 1), x: x * 16 + 16 + (v - 0.5) * 6, y: y * 16 + 24 }); else add(g === 'snow_peak' ? 'snowmount1' : 'mount2', x, y); }
    else if (g === 'hill' || g === 'snow_hill') { if (big(x, y, g)) out.push({ id: (g === 'hill' ? 'hill' : 'snowhill') + (v > 0.5 ? 0 : 1), x: x * 16 + 16, y: y * 16 + 20 }); else if (v > 0.4) add(g === 'hill' ? 'hill1' : 'snowhill1', x, y); }
    else if (g === 'forest' || g === 'snow_forest') { const p = g === 'forest' ? 'tree' : 'snowtree', n = g === 'forest' ? 4 : 2; for (const [dx, dy, k] of [[-0.25, -0.24, 1], [0.27, 0.2, 5]]) out.push({ id: p + Math.floor(h(x, y, k + 20) * n), x: (x + 0.5 + dx) * 16 + (h(x, y, k) - 0.5) * 6, y: (y + 0.5 + dy) * 16 + (h(x, y, k + 2) - 0.5) * 5 }); }
    else if (g === 'plain') { if (v > 0.965) add('tree0', x, y); } else if (g === 'swamp') { if (v > 0.55) add('reeds', x, y); else if (v < 0.06) add('deadtree', x, y); } else if (g === 'waste') { if (v > 0.93) add('deadtree', x, y); else if (v < 0.1) add('rocks', x, y); } else if (g === 'desert') { if (v > 0.965) add('cactus', x, y); else if (v < 0.04) add('rocks', x, y); else if (v > 0.5 && v < 0.52) add('palm', x, y); } else if (g === 'snow' && v > 0.975) add('snowtree1', x, y);
  }
  return out.sort((a, b) => a.y - b.y);
}
