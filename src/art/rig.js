// The human skeleton: a pose in, joints out. Units are logical pixels; x to the figure's left, y up, z forward.
// Hands and weapon directions are given in the frame of the chest, which leans and twists on the hips.
import { V } from './solid.js';

export const ANIMS = {
  idle: { frames: 4, fps: 5, loop: true },
  walk: { frames: 6, fps: 10, loop: true },
  // The blow lands 0.3 s in: dip, wind up, hold, strike, then a long heavy follow-through.
  attack: { frames: 16, fps: 20, loop: false, keys: [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 5, 5, 6, 6, 7, 7] },
  // The spell leaves the hands 0.3 s in.
  cast: { frames: 8, fps: 10, loop: false, keys: [0, 1, 2, 3, 3, 3, 4, 4] },
  hurt: { frames: 4, fps: 10, loop: false, keys: [0, 0, 1, 2] },
  dead: { frames: 4, fps: 9, loop: false },
};
/** Animations that hold a drawing for several frames list which drawing each frame shows. */
export const keyOf = (anim, frame) => ANIMS[anim].keys?.[frame] ?? frame;
/** How many different drawings an animation has. */
export const keyCount = (anim) => (ANIMS[anim].keys ? Math.max(...ANIMS[anim].keys) + 1 : ANIMS[anim].frames);

/** Four heads tall. */
export const MAN = { hip: 17, hipW: 2.5, torso: 11, sh: 5.3, neck: 2.6, head: 1, up: 6.2, fore: 6, thigh: 8.6, shin: 8.4, bulk: 1 };
export const WOMAN = {
  hip: 16.8,
  hipW: 2.5,
  torso: 10,
  sh: 4.4,
  neck: 2.5,
  head: 0.95,
  up: 5.7,
  fore: 5.6,
  thigh: 8.5,
  shin: 8.3,
  bulk: 0.82,
  female: true,
};

// R and L are the hands, w the way the weapon points, wl the same for the left hand. grip puts the left hand on the shaft.
const STYLES = {
  sword: {
    idle: { R: [-6.5, -7.5, 5], L: [6.5, -7, 4.5], w: [0.05, 0.86, 0.5] },
    attack: [
      { R: [-7, -6, 3], L: [6, -6, 5], w: [-0.1, 0.9, 0.2], twist: -0.2, drop: 1 },
      { R: [-6.5, 2, -2], L: [5, -6, 6], w: [-0.2, 0.8, -0.6], twist: -0.55, drop: 1.6, z: -2, lean: -0.08 },
      { R: [-5.5, 5, -3], L: [5, -5, 7], w: [-0.1, 0.55, -0.85], twist: -0.7, drop: 1.4, z: -2.5, lean: -0.14 },
      { R: [-2, 1, 9], L: [6, -7, 1], w: [0.2, 0.45, 0.9], twist: 0.35, lean: 0.22, z: 4, step: 1 },
      { R: [2, -7, 9], L: [6.5, -8, -2], w: [0.7, -0.45, 0.65], twist: 0.6, lean: 0.34, z: 6, drop: 2, step: 1.2 },
      { R: [3, -8.5, 7.5], L: [6.5, -8, -2], w: [0.85, -0.5, 0.35], twist: 0.6, lean: 0.34, z: 6, drop: 2.6, step: 1.2 },
      { R: [-3, -8, 7], L: [6.5, -7, 3], w: [0.35, 0.2, 0.9], twist: 0.2, lean: 0.14, z: 3, drop: 1, step: 0.6 },
      { R: [-6, -7.6, 5.5], L: [6.5, -7, 4.5], w: [0.1, 0.75, 0.6], z: 0.6 },
    ],
  },
  // Two hands on a long blade or a great axe.
  great: {
    idle: { R: [-4, -8.5, 5], w: [0.35, 0.85, 0.35], grip: -2.4 },
    attack: [
      { R: [-5, -7, 4], w: [0.1, 0.9, 0.1], grip: -2.4, twist: -0.25, drop: 1.2 },
      { R: [-4, 2, 0], w: [-0.15, 0.8, -0.55], grip: -2.4, twist: -0.5, drop: 1, z: -2 },
      { R: [-3, 5, -1], w: [-0.1, 0.4, -0.9], grip: -2.4, twist: -0.6, z: -2.5, lean: -0.16 },
      { R: [-1, 1, 9], w: [0.15, 0.5, 0.85], grip: -2.4, twist: 0.25, lean: 0.25, z: 4, step: 1 },
      { R: [0, -8, 9], w: [0.25, -0.55, 0.8], grip: -2.4, twist: 0.4, lean: 0.42, z: 6, drop: 3, step: 1.3 },
      { R: [0, -9, 8], w: [0.3, -0.7, 0.65], grip: -2.4, twist: 0.4, lean: 0.44, z: 6, drop: 3.4, step: 1.3 },
      { R: [-2, -8.5, 7], w: [0.3, 0.2, 0.9], grip: -2.4, twist: 0.1, lean: 0.18, z: 3, drop: 1.4, step: 0.6 },
      { R: [-4, -8.5, 5], w: [0.35, 0.8, 0.45], grip: -2.4, z: 0.6 },
    ],
  },
  spear: {
    idle: { R: [-8.2, -6.4, 2.6], w: [-0.1, 0.98, 0.1], L: [6, -8, 3.5] },
    attack: [
      { R: [-6, -6, 1], w: [0.25, 0.35, 0.9], grip: 7, twist: -0.4, drop: 1.4 },
      { R: [-6, -4, -4], w: [0.3, 0.12, 0.95], grip: 8, twist: -0.7, drop: 2.2, z: -3 },
      { R: [-6, -4, -5], w: [0.3, 0.08, 0.95], grip: 8, twist: -0.8, drop: 2.5, z: -3.6, lean: -0.1 },
      { R: [-4, -4, 5], w: [0.12, 0.02, 1], grip: 5, twist: 0.1, lean: 0.24, z: 5, drop: 1.6, step: 1.2 },
      { R: [-3, -4, 9], w: [0.06, -0.06, 1], grip: 3, twist: 0.4, lean: 0.36, z: 7.5, drop: 2.6, step: 1.5 },
      { R: [-3, -4.4, 8.4], w: [0.06, -0.08, 1], grip: 3, twist: 0.4, lean: 0.36, z: 7.4, drop: 2.8, step: 1.5 },
      { R: [-5, -6, 4], w: [0.2, 0.3, 0.9], grip: 6, twist: -0.1, lean: 0.12, z: 3, drop: 1, step: 0.6 },
      { R: [-8, -6.6, 3], w: [-0.05, 0.96, 0.25], L: [6, -8, 3.5], z: 0.6 },
    ],
  },
  // The bow is in the left hand; the right draws.
  bow: {
    idle: { R: [-6, -8, 3.5], L: [5, -7, 6], wl: [-0.25, 0.9, 0.2], w: [0, 0, 1] },
    attack: [
      { R: [-2, -5, 7], L: [4, -4, 8.5], wl: [-0.1, 0.95, 0.1], w: [0, 0, 1], twist: -0.5, nock: 1 },
      { R: [-3.5, -1, 5], L: [4, -0.5, 10], wl: [0, 1, 0], w: [0.5, 0, 1], twist: -0.8, nock: 1, drop: 0.6 },
      { R: [-6, 0.4, 0.5], L: [4, 0, 10.5], wl: [0, 1, 0], w: [0.6, 0, 1], twist: -1, nock: 1, lean: -0.06, drop: 1 },
      { R: [-7.5, 0.6, -1], L: [4, 0, 10.5], wl: [0, 1, 0.05], w: [0.6, 0, 1], twist: -1, loose: 1, lean: -0.06, drop: 1 },
      { R: [-8, 0, -2], L: [4, -0.5, 10.5], wl: [0, 0.97, 0.2], w: [0.6, 0, 1], twist: -0.95, lean: -0.04, drop: 0.8 },
      { R: [-8, -1, -1.6], L: [4, -1.5, 10], wl: [0, 0.95, 0.3], w: [0.6, 0, 1], twist: -0.85, drop: 0.6 },
      { R: [-7, -5, 2], L: [4.6, -4, 8], wl: [-0.1, 0.95, 0.2], w: [0, 0, 1], twist: -0.4 },
      { R: [-6, -8, 3.5], L: [5, -7, 6.2], wl: [-0.2, 0.9, 0.2], w: [0, 0, 1] },
    ],
  },
  staff: {
    idle: { R: [-8.4, -5.5, 2.6], w: [-0.05, 1, 0.02], L: [5.5, -8, 4] },
    attack: [
      { R: [-6, -5, 3], w: [-0.1, 0.95, -0.1], L: [4, -6, 5], twist: -0.2, drop: 0.8 },
      { R: [-6, 1, -1], w: [-0.2, 0.8, -0.6], grip: -5, twist: -0.5, z: -1.5 },
      { R: [-5, 3, -2], w: [-0.2, 0.6, -0.8], grip: -5, twist: -0.6, z: -2, lean: -0.1 },
      { R: [-2, 0, 8], w: [0.1, 0.5, 0.86], grip: -5, twist: 0.3, lean: 0.2, z: 3, step: 0.9 },
      { R: [0, -6, 9], w: [0.3, -0.35, 0.9], grip: -5, twist: 0.45, lean: 0.32, z: 4.5, drop: 2, step: 1.1 },
      { R: [0, -6.6, 8.6], w: [0.3, -0.45, 0.85], grip: -5, twist: 0.45, lean: 0.32, z: 4.5, drop: 2.2, step: 1.1 },
      { R: [-4, -6, 6], w: [0.1, 0.6, 0.7], L: [5, -7, 4], twist: 0.1, lean: 0.12, z: 2, step: 0.5 },
      { R: [-8, -5.5, 3], w: [-0.03, 0.98, 0.12], L: [5.5, -8, 4], z: 0.4 },
    ],
  },
  fist: {
    idle: { R: [-5, -4.5, 6], L: [4.5, -3.5, 7.5], w: [0, 0.2, 1], wl: [0, 0.2, 1], drop: 1 },
    attack: [
      { R: [-6, -5, 4], L: [4, -3, 8], drop: 2, twist: -0.3 },
      { R: [-7, -4, -1], L: [3, -2, 8.5], drop: 2.4, twist: -0.7, z: -2 },
      { R: [-7, -4, -2.4], L: [3, -2, 9], drop: 2.6, twist: -0.9, z: -2.6, lean: -0.05 },
      { R: [-2, -1, 9.5], L: [6, -5, 1], twist: 0.6, lean: 0.24, z: 4.5, step: 1.1, drop: 1 },
      { R: [-1, -1, 11.6], L: [6.5, -5, -1], twist: 0.95, lean: 0.34, z: 7, step: 1.4, drop: 2 },
      { R: [-1, -1.4, 11.2], L: [6.5, -5, -1], twist: 0.95, lean: 0.34, z: 7, step: 1.4, drop: 2.2 },
      { R: [-4, -4, 7], L: [5, -4, 5], twist: 0.3, lean: 0.14, z: 3, step: 0.6, drop: 1.4 },
      { R: [-5, -4.5, 6], L: [4.5, -3.5, 7.5], drop: 1, z: 0.6 },
    ],
  },
  whip: {
    idle: { R: [-6.5, -6.5, 5], L: [6.5, -8, 2.5], w: [0, 0.4, 0.9], lash: 0 },
    attack: [
      { R: [-7, -3, 2], L: [5, -7, 5], w: [-0.2, 0.9, 0], twist: -0.3, lash: 0, drop: 0.8 },
      { R: [-6.5, 4, -2], L: [5, -6, 6], w: [-0.1, 0.7, -0.7], twist: -0.6, lash: 1, z: -1.6 },
      { R: [-5.5, 6, -3], L: [5, -5, 7], w: [0, 0.5, -0.8], twist: -0.7, lash: 1, z: -2, lean: -0.12 },
      { R: [-3, 3, 8], L: [6, -7, 1], w: [0.1, 0.4, 0.9], twist: 0.3, lash: 2, lean: 0.2, z: 3, step: 1 },
      { R: [-1, -2, 10], L: [6.5, -8, -1], w: [0.1, -0.05, 1], twist: 0.5, lash: 3, lean: 0.3, z: 4.5, step: 1.2, drop: 1.4 },
      { R: [-1, -4, 9], L: [6.5, -8, -1], w: [0.1, -0.3, 1], twist: 0.5, lash: 3, lean: 0.3, z: 4.5, step: 1.2, drop: 1.6 },
      { R: [-4, -6, 7], L: [6.5, -8, 2], w: [0, 0, 1], twist: 0.2, lash: 0, lean: 0.1, z: 2, step: 0.5 },
      { R: [-6.4, -6.5, 5], L: [6.5, -8, 2.5], w: [0, 0.35, 0.9], lash: 0 },
    ],
  },
  // Empty hands that shape something in the air: puppets, charms, breath.
  hands: {
    idle: { R: [-5, -5.5, 6.5], L: [5, -5.5, 6.5], w: [0, 0, 1], wl: [0, 0, 1] },
    attack: [
      { R: [-5, -5, 5], L: [5, -5, 5], drop: 0.8 },
      { R: [-7, 0, 2], L: [7, 0, 2], lean: -0.08 },
      { R: [-7.5, 4, 1], L: [7.5, 4, 1], lean: -0.14 },
      { R: [-4, 1, 9.5], L: [4, 1, 9.5], lean: 0.2, z: 2.5, step: 0.7 },
      { R: [-3, -2, 10.5], L: [3, -2, 10.5], lean: 0.28, z: 4, step: 1, drop: 1.2 },
      { R: [-3.5, -3, 10], L: [3.5, -3, 10], lean: 0.26, z: 3.8, step: 1, drop: 1.4 },
      { R: [-4.6, -4.6, 7.6], L: [4.6, -4.6, 7.6], lean: 0.1, z: 1.6, step: 0.4 },
      { R: [-5, -5.5, 6.5], L: [5, -5.5, 6.5] },
    ],
  },
};
STYLES.dual = {
  idle: { ...STYLES.sword.idle, L: [6.5, -7.5, 5], wl: [0.05, 0.5, 0.86] },
  attack: STYLES.sword.attack.map((p, i) => ({
    ...p,
    wl: [
      [0, 0.6, 0.8],
      [0.2, 0.4, 0.9],
      [0.2, 0.3, 0.95],
      [0.4, 0.1, 0.5],
      [0.5, 0.2, -0.5],
      [0.5, 0.2, -0.5],
      [0.2, 0.5, 0.8],
      [0.05, 0.5, 0.86],
    ][i],
  })),
};

const CAST = [
  { R: [-7.6, -6, 4], L: [5, -6, 5], w: [0, 1, 0.1], lean: 0.08, drop: 1 },
  { R: [-8.4, -1, 3], L: [6, -1, 5], w: [-0.06, 1, 0], lean: -0.05, charge: 1 },
  { R: [-8, 4, 2], L: [7, 5, 2.5], w: [-0.12, 1, 0], lean: -0.14, charge: 2 },
  { R: [-4, 2, 9], L: [4, 1.5, 9.5], w: [0.05, 0.85, 0.5], lean: 0.2, z: 2.6, step: 0.7, charge: 3 },
  { R: [-8, -4.6, 3.4], L: [5.5, -6, 5], w: [-0.03, 1, 0.08], lean: 0.04, z: 0.6 },
];

const REST = {
  anim: 'idle',
  key: 0,
  x: 0,
  z: 0,
  drop: 0,
  lean: 0,
  roll: 0,
  twist: 0,
  step: 0,
  head: [0, 0, 0],
  sway: 0,
  fall: 0,
  lift: 0,
  eyes: 1,
  w: [0, 1, 0],
  wl: [0, 1, 0],
};

/** What a figure does in one drawing. `hold` changes how this one stands at rest: { R, L, w, wl, grip, lean, head }. */
export function poseFor(style, anim, key, hold) {
  const st = STYLES[style] || STYLES.sword,
    idle = hold ? { ...st.idle, ...hold } : st.idle,
    base = { ...REST, ...idle, anim, key };
  if (anim === 'walk') {
    const a = (key / 6) * Math.PI * 2,
      s = Math.sin(a),
      swing = (q, k) => q && [q[0], q[1], q[2] + k * s];
    return {
      ...base,
      stride: a,
      lean: 0.07,
      twist: s * 0.12,
      R: swing(idle.R, 1.4),
      L: swing(idle.L, -1.4),
      drop: 0.7 * Math.abs(Math.cos(a)),
      sway: 1.2 + 0.4 * s,
    };
  }
  if (anim === 'attack') {
    const p = st.attack[key];
    return {
      ...base,
      L: null,
      grip: 0,
      ...p,
      w: p.w || idle.w,
      L: p.L || (p.grip ? null : idle.L),
      grip: p.grip || 0,
      wl: p.wl || idle.wl,
      cry: key > 2 && key < 6,
      sway: [0.2, -0.6, -1, 2, 2.6, 1.4, -0.4, 0][key],
    };
  }
  if (anim === 'cast')
    return {
      ...base,
      grip: 0,
      ...CAST[key],
      w: style === 'sword' || style === 'great' || style === 'dual' ? CAST[key].w : style === 'spear' || style === 'staff' ? CAST[key].w : idle.w,
      wl: idle.wl,
      cry: key === 2 || key === 3,
      sway: [0, 0.8, 2, 2.4, 0.4][key],
    };
  if (anim === 'hurt')
    return {
      ...base,
      grip: 0,
      R: [
        [-8, -3, 1],
        [-7.5, -5, 2],
        [-6.5, -7, 4],
      ][key],
      L: [
        [7, -1, 6],
        [6.5, -4, 6],
        [6, -6, 5],
      ][key],
      w: [[-0.6, 0.5, 0.5], [-0.4, 0.6, 0.6], idle.w][key],
      lean: [-0.34, -0.22, -0.06][key],
      z: [-3, -2.4, -0.6][key],
      drop: [1.4, 2, 0.8][key],
      twist: [-0.3, -0.2, 0][key],
      head: [
        [-0.3, 0.3, 0.1],
        [-0.2, 0.1, 0],
        [0, 0, 0],
      ][key],
      eyes: key < 2 ? 0 : 1,
      cry: key < 1,
      sway: [2.4, 1.2, 0][key],
    };
  if (anim === 'dead') {
    // The knees go, the body turns and falls on its side, and lies there with one arm out.
    return [
      {
        ...base,
        grip: 0,
        R: [-6, -8, 3],
        L: [3, -5, 5],
        w: [-0.6, 0.2, 0.8],
        lean: 0.3,
        drop: 5,
        head: [0, 0.4, 0.1],
        eyes: 0,
        cry: true,
        sway: 0.4,
      },
      { ...base, grip: 0, R: [-7, -7, 3], L: [4, -6, 5], w: null, drop: 7.6, lean: 0.35, fall: 0.5, head: [0.2, 0.4, 0.2], eyes: 0, sway: -0.6 },
      { ...base, grip: 0, R: [-7, -1, 4], L: [5, -5, 6], w: null, drop: 1.4, lean: 0.06, fall: 1.18, head: [0.2, 0.1, 0.2], eyes: 0, lie: 0.6 },
      { ...base, grip: 0, R: [-6, 5, 1], L: [9, -4, -1.5], w: null, drop: 0.6, lean: 0.04, fall: 1.5, head: [0.3, 0.1, 0.1], eyes: 0, lie: 1 },
    ][key];
  }
  const b = [0, 0.35, 0.7, 0.35][key];
  return {
    ...base,
    breath: b,
    drop: base.drop + b * 0.6,
    R: [idle.R[0], idle.R[1] - b * 0.4, idle.R[2]],
    L: idle.L && [idle.L[0], idle.L[1] - b * 0.4, idle.L[2]],
    sway: [0, 0.25, 0.4, 0.2][key],
  };
}

/** Two bones from a to b, bent toward `pole`. Returns the middle joint and where the end really is. */
function bend(a, b, l1, l2, pole) {
  const d = V.sub(b, a),
    full = V.len(d),
    len = Math.min(full, l1 + l2 - 0.05),
    dir = V.norm(d),
    k = (l1 * l1 - l2 * l2 + len * len) / (2 * len),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const side = V.norm(V.sub(pole, V.mul(dir, V.dot(pole, dir))));
  return [V.add(V.add(a, V.mul(dir, k)), V.mul(side, h)), V.add(a, V.mul(dir, len))];
}
const spin = (p, lean, roll, twist) => {
  // chest frame to world: twist about y, then roll, then lean
  let [x, y, z] = p;
  let c = Math.cos(twist),
    s = Math.sin(twist);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(roll);
  s = Math.sin(roll);
  [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(lean);
  s = Math.sin(lean);
  return [x, y * c - z * s, y * s + z * c];
};

/** Joint positions for a build and a pose. */
export function solve(b, p) {
  const chest = (q) => V.add(neck, spin(q, p.lean, p.roll, p.twist)),
    dir = (q) => spin(q, p.lean * 0.5, p.roll, p.twist);
  const hips = [p.x, b.hip - p.drop + (p.lift || 0), p.z],
    up = spin([0, b.torso, 0], p.lean, p.roll, 0),
    neck = V.add(hips, up);
  const hipTurn = p.twist * 0.35,
    hc = Math.cos(hipTurn),
    hs = Math.sin(hipTurn),
    hw = b.hipW;
  const hR = V.add(hips, [-hw * hc, -0.4, hw * hs]),
    hL = V.add(hips, [hw * hc, -0.4, -hw * hs]);
  const shR = chest([-b.sh, -0.6, 0]),
    shL = chest([b.sh, -0.6, 0]);
  const R = chest(p.R),
    wd = p.w ? V.norm(dir(p.w)) : null,
    L = p.grip ? V.add(R, V.mul(wd, p.grip)) : chest(p.L || [6, -8, 4]);
  const [eR, wR] = bend(shR, R, b.up, b.fore, spin([-0.7, -0.8, -0.75], 0, 0, p.twist)),
    [eL, wL] = bend(shL, L, b.up, b.fore, spin([0.7, -0.8, -0.75], 0, 0, p.twist));
  // Feet stay where they are put; a stride moves them in turn, a step sends the left one forward.
  let fR = [-hw - 1.3 + p.x * 0.5, p.lift || 0, -1.8 + p.z * 0.35],
    fL = [hw + 1.1 + p.x * 0.5, p.lift || 0, 2 + p.z * 0.7 + p.step * 3.4];
  if (p.stride !== undefined) {
    const foot = (a, s) => [s * (hw + 0.2), Math.max(0, Math.cos(a)) * 2.6 * (Math.sin(a) > -0.9 ? 1 : 0), Math.sin(a) * 4.6];
    fR = foot(p.stride, -1);
    fL = foot(p.stride + Math.PI, 1);
  }
  if (p.anim === 'dead') {
    fR = p.lie ? [-hw - 0.6, 0, -0.5] : [-hw - 1.4, 0, -5];
    fL = p.lie ? [hw + 0.6, 1.6, 2.4] : [hw + 1.4, 0, 2.4];
  }
  const ankle = (f) => [f[0], f[1] + 1.4, f[2]],
    ahead = [0, 0.1, 1];
  const [kR, aR] = bend(hR, ankle(fR), b.thigh, b.shin, [-0.3, 0.1, 1]),
    [kL, aL] = bend(hL, ankle(fL), b.thigh, b.shin, [0.35, 0.1, 1]);
  const head = V.add(neck, spin([0, b.neck + 4.1 * b.head, 0.7 + 0.8 * p.lean], p.lean * 0.6, p.roll + p.head[2], p.twist * 0.5));
  return {
    b,
    p,
    hips,
    neck,
    shR,
    shL,
    eR,
    eL,
    hR: wR,
    hL: wL,
    w: wd,
    wl: V.norm(dir(p.wl || [0, 1, 0])),
    hipR: hR,
    hipL: hL,
    kR,
    kL,
    fR: aR,
    fL: aL,
    head,
    headYaw: p.twist * 0.5 + p.head[0],
    headPitch: p.lean * 0.5 + p.head[1],
    headRoll: p.roll + p.head[2],
    hipTurn,
    ahead,
    chest,
    dir,
  };
}
