// Troll skeleton: poses in, joints out. All coordinates are pixels from the ground point between the feet, y up is negative.
// Sprites are authored facing right; Sculpt mirrors the light when the result will be flipped.

export const ANIMS = {
  idle: { frames: 4, fps: 5, loop: true },
  walk: { frames: 4, fps: 8, loop: true },
  // The blow lands 0.3 s in: dip, wind up, hold, strike, then a long heavy follow-through.
  attack: { frames: 16, fps: 20, loop: false, keys: [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 5, 5, 6, 6, 7, 7] },
  cast: { frames: 7, fps: 10, loop: false, keys: [0, 1, 2, 3, 3, 3, 4] },
  hurt: { frames: 4, fps: 10, loop: false, keys: [0, 0, 1, 2] },
  dead: { frames: 4, fps: 9, loop: false },
};
/** Animations that hold a drawing for several frames list which drawing each frame shows. */
export const keyOf = (anim, frame) => ANIMS[anim].keys?.[frame] ?? frame;
/** How many different drawings an animation has. */
export const keyCount = (anim) => (ANIMS[anim].keys ? Math.max(...ANIMS[anim].keys) + 1 : ANIMS[anim].frames);

const BUILD = { leg: 10, legR: 2.7, stance: 4.4, torso: 10.5, chest: 5.5, hip: 4, upper: 6.5, fore: 6.5, armR: 2.2, hand: 3, foot: 3, headX: 3, headY: -5, head: 1 };

// Hand positions are relative to the chest; ang is the weapon angle, 0 straight up, positive leaning toward the foe.
const STYLES = {
  // One weapon in the near hand, the far hand free or holding a shield.
  swing: {
    idle: { near: [-6, 7], far: [8, 6], ang: -0.42 },
    attack: [
      { near: [-8, 3], far: [8, 5], ang: -0.6, lean: -0.06, crouch: 1.5, x: -1 },
      { near: [-10, -3], far: [9, 4], ang: -1.0, lean: -0.2, crouch: 2.5, x: -4 },
      { near: [-9, -7], far: [10, 3], ang: -1.2, lean: -0.27, crouch: 2, x: -5 },
      { near: [8, -4], far: [2, 7], ang: 0.9, lean: 0.3, x: 6, crouch: 1, smear: 1, step: 1 },
      { near: [11, 5], far: [0, 8], ang: 1.95, lean: 0.42, x: 9, crouch: 3, smear: 2, step: 1.2 },
      { near: [8, 10], far: [-1, 8], ang: 2.4, lean: 0.4, x: 9, crouch: 4, step: 1.2 },
      { near: [3, 10], far: [3, 8], ang: 1.6, lean: 0.2, x: 5, crouch: 1.5, step: 0.6 },
      { near: [-3, 8], far: [7, 7], ang: 0.3, x: 1 },
    ],
  },
  // Both hands on a heavy weapon.
  two: {
    idle: { near: [-4, 8], ang: -0.75, grip: 5 },
    attack: [
      { near: [-5, 5], ang: -0.95, grip: 5, lean: -0.05, crouch: 2, x: -1 },
      { near: [-6, -4], ang: -1.15, grip: 5, lean: -0.2, crouch: 1, x: -3 },
      { near: [-5, -9], ang: -1.4, grip: 4, lean: -0.28, crouch: -1, x: -4 },
      { near: [7, -4], ang: 0.9, grip: 5, lean: 0.32, x: 6, crouch: 1, smear: 1, step: 1 },
      { near: [9, 6], ang: 2.05, grip: 5, lean: 0.5, x: 9, crouch: 4, smear: 2, step: 1.3 },
      { near: [8, 9], ang: 2.2, grip: 5, lean: 0.46, x: 9, crouch: 5, step: 1.3 },
      { near: [5, 9], ang: 1.6, grip: 5, lean: 0.25, x: 5, crouch: 2, step: 0.7 },
      { near: [-1, 9], ang: 0.1, grip: 5.5, x: 1 },
    ],
  },
  // Long pole, thrust.
  pole: {
    idle: { near: [-5, 7], far: [6, 4], ang: 0.12, grip: 0 },
    attack: [
      { near: [-7, 6], ang: 0.9, grip: 7, lean: -0.05, crouch: 1.5, x: -2 },
      { near: [-10, 4], ang: 1.3, grip: 9, lean: -0.18, crouch: 2.5, x: -4 },
      { near: [-11, 3], ang: 1.45, grip: 10, lean: -0.24, crouch: 3, x: -6 },
      { near: [6, 3], ang: 1.55, grip: 7, lean: 0.36, x: 7, crouch: 1, thrust: 1, step: 1.1 },
      { near: [9, 3], ang: 1.58, grip: 7, lean: 0.46, x: 10, crouch: 3, thrust: 2, step: 1.4 },
      { near: [8, 4], ang: 1.62, grip: 7, lean: 0.42, x: 9, crouch: 3, thrust: 1, step: 1.3 },
      { near: [0, 5], ang: 1.35, grip: 8, lean: 0.15, x: 4, crouch: 1, step: 0.5 },
      { near: [-4, 6], ang: 0.5, grip: 4, x: 1 },
    ],
  },
  fist: {
    idle: { near: [-3, 6], far: [8, 3], ang: 0 },
    attack: [
      { near: [-6, 4], far: [8, 2], lean: -0.06, crouch: 2, x: -1 },
      { near: [-10, 2], far: [9, 1], lean: -0.2, crouch: 3, x: -4 },
      { near: [-11, 0], far: [10, 0], lean: -0.26, crouch: 3, x: -5 },
      { near: [13, -2], far: [-2, 5], lean: 0.35, x: 7, crouch: 1, thrust: 1, step: 1.1 },
      { near: [16, -1], far: [-4, 5], lean: 0.44, x: 10, crouch: 2, thrust: 2, step: 1.3 },
      { near: [14, 2], far: [-3, 5], lean: 0.42, x: 9, crouch: 3, thrust: 1, step: 1.2 },
      { near: [6, 4], far: [3, 5], lean: 0.2, x: 4, crouch: 1, step: 0.5 },
      { near: [0, 5], far: [7, 4], x: 1 },
    ],
  },
  // Arms held out, reaching: the risen.
  grasp: {
    idle: { near: [6, 5], far: [11, 3], ang: 0 },
    attack: [
      { near: [3, 5], far: [8, 3], lean: -0.05, x: -1 },
      { near: [0, -2], far: [5, -4], lean: -0.14, x: -2, crouch: 1 },
      { near: [-2, -8], far: [4, -10], lean: -0.22, x: -3, crouch: -1 },
      { near: [12, -4], far: [14, -6], lean: 0.32, x: 7, crouch: 1, step: 0.9, thrust: 1 },
      { near: [14, 4], far: [16, 3], lean: 0.46, x: 10, crouch: 3, step: 1.1, thrust: 2 },
      { near: [9, 8], far: [12, 7], lean: 0.44, x: 9, crouch: 4, step: 1.1, thrust: 1 },
      { near: [8, 6], far: [12, 5], lean: 0.2, x: 4, crouch: 1, step: 0.4 },
      { near: [7, 5], far: [11, 3], x: 1 },
    ],
  },
  drum: {
    idle: { near: [4, 6], far: [13, 4], ang: 0.9 },
    attack: [
      { near: [2, 2], far: [12, 3], ang: 0.5, crouch: 1 },
      { near: [-1, -6], far: [11, 0], ang: -0.2, lean: -0.1, x: -1 },
      { near: [-3, -10], far: [8, -9], ang: -0.6, lean: -0.18, x: -2, crouch: -1 },
      { near: [6, 5], far: [14, 4], ang: 1.6, lean: 0.14, x: 2, crouch: 1, beat: 1 },
      { near: [6, 8], far: [14, 7], ang: 1.8, lean: 0.24, x: 3, crouch: 3, beat: 2 },
      { near: [5, 1], far: [13, 7], ang: 1.0, lean: 0.16, x: 2, crouch: 1, beat: 2 },
      { near: [6, 7], far: [12, -1], ang: 1.7, lean: 0.06, crouch: 1, beat: 1 },
      { near: [4, 5], far: [13, 4], ang: 0.9 },
    ],
  },
  bow: {
    idle: { near: [-4, 8], far: [7, 5], ang: 0.25 },
    attack: [
      { near: [3, 4], far: [8, 3], ang: 0.5, draw: 0, crouch: 1 },
      { near: [1, -1], far: [11, -1], ang: 0.1, draw: 0.35, lean: -0.05, crouch: 1 },
      { near: [-4, -1], far: [12, -1], ang: 0, draw: 1, lean: -0.14, x: -2, crouch: 1.5 },
      { near: [-7, -2], far: [12, -1], ang: 0, draw: 0, lean: -0.08, x: -1, loose: 1, thrust: 1 },
      { near: [-9, -1], far: [12, 0], ang: 0.1, draw: 0, lean: -0.2, x: -3, crouch: 1 },
      { near: [-9, 2], far: [12, 1], ang: 0.25, draw: 0, lean: -0.16, x: -3, crouch: 1 },
      { near: [-6, 4], far: [10, 3], ang: 0.25, draw: 0, x: -1 },
      { near: [-4, 7], far: [8, 5], ang: 0.25, draw: 0 },
    ],
  },
  sling: {
    idle: { near: [-9, -3], far: [8, 5], ang: -0.5, whirl: 0.45 },
    attack: [
      { near: [-7, -3], far: [8, 3], ang: -1.6, lean: -0.08, x: -1, crouch: 1 },
      { near: [-4, -10], far: [9, 2], ang: 0.4, lean: -0.14, x: -2, crouch: 1 },
      { near: [-7, -8], far: [10, 1], ang: -1.3, lean: -0.24, x: -4, crouch: 2 },
      { near: [8, -7], far: [2, 6], ang: 1.0, lean: 0.28, x: 4, loose: 1, step: 0.9 },
      { near: [11, 0], far: [0, 7], ang: 2.0, lean: 0.38, x: 6, crouch: 2, step: 1.1, spent: 1 },
      { near: [7, 7], far: [0, 8], ang: 2.5, lean: 0.36, x: 6, crouch: 3, step: 1.1, spent: 1 },
      { near: [1, 8], far: [3, 7], ang: 1.6, lean: 0.15, x: 3, crouch: 1, step: 0.5, spent: 1 },
      { near: [-5, 5], far: [6, 7], ang: 0.4, x: 1 },
    ],
  },
  staff: {
    idle: { near: [-5, 6], far: [7, 6], ang: 0.06 },
    attack: [
      { near: [-6, 4], far: [7, 5], ang: -0.2, lean: -0.05, crouch: 1, x: -1 },
      { near: [-8, -2], far: [9, 3], ang: -0.6, lean: -0.16, crouch: 1, x: -3 },
      { near: [-7, -6], far: [10, 1], ang: -0.8, lean: -0.22, x: -4 },
      { near: [8, -2], far: [2, 6], ang: 0.9, lean: 0.25, x: 4, smear: 1, step: 0.9 },
      { near: [10, 5], far: [0, 7], ang: 1.8, lean: 0.34, x: 6, crouch: 2, smear: 2, step: 1 },
      { near: [8, 8], far: [0, 8], ang: 2.0, lean: 0.32, x: 6, crouch: 3, step: 1 },
      { near: [3, 8], far: [4, 7], ang: 1.2, lean: 0.14, x: 3, crouch: 1, step: 0.4 },
      { near: [-4, 7], far: [7, 6], ang: 0.25, x: 1 },
    ],
  },
  // A tree, both hands, straight down.
  fell: {
    idle: { near: [-6, 7], far: [8, 6], ang: -0.42 },
    attack: [
      { near: [-6, 4], ang: -0.6, grip: 9, lean: -0.05, crouch: 5, x: -2 },
      { near: [-4, -5], ang: -0.7, grip: 9, lean: -0.14, crouch: 2, x: -4 },
      { near: [-3, -9], ang: -1.1, grip: 9, lean: -0.24, crouch: -2, x: -6 },
      { near: [6, -6], ang: 0.8, grip: 9, lean: 0.24, x: 6, smear: 1, step: 1 },
      { near: [8, 6], ang: 2.05, grip: 9, lean: 0.46, x: 9, crouch: 9, smear: 2, step: 1.6 },
      { near: [8, 7], ang: 2.1, grip: 9, lean: 0.46, x: 9, crouch: 10, step: 1.6 },
      { near: [5, 7], ang: 1.5, grip: 9, lean: 0.24, x: 5, crouch: 5, step: 0.8 },
      { near: [-3, 8], far: [6, 8], ang: 0.2, x: 1 },
    ],
  },
  // Both fists, for things made of boulders. Hands are placed on the golem's own scale.
  pound: {
    idle: { near: [-3, 6], far: [8, 3], ang: 0 },
    attack: [
      { near: [-3, 7], far: [8, 5], lean: 0.08, crouch: 3 },
      { near: [-3, -4], far: [6, -10], lean: -0.12, crouch: 1, x: -3 },
      { near: [1.6, -13.4], far: [2.8, -19], lean: -0.24, crouch: -1, x: -5 },
      { near: [11, -4], far: [15, -5], lean: 0.24, x: 5, step: 0.8 },
      { near: [14, 8.6], far: [19, 7], lean: 0.42, x: 8, crouch: 3, step: 1 },
      { near: [14, 8.4], far: [19, 6.8], lean: 0.42, x: 8, crouch: 3.4, step: 1 },
      { near: [6, 8], far: [12, 6], lean: 0.2, x: 4, crouch: 2, step: 0.4 },
      { near: [-2, 6], far: [8, 4], x: 1 },
    ],
  },
  // The King does not hurry. The chain on his staff does.
  lash: {
    idle: { near: [-5, 6], far: [7, 6], ang: 0.06 },
    attack: [
      { near: [-6, 4], far: [7, 6], ang: -0.1, lean: -0.02 },
      { near: [-7, 0], far: [7, 5], ang: -0.6, lean: -0.08, x: -2 },
      { near: [-7, -2], far: [7, 4], ang: -0.9, lean: -0.12, x: -3 },
      { near: [3, 0], far: [5, 7], ang: 0.7, lean: 0.12, x: 3, step: 0.4 },
      { near: [7, 3], far: [4, 8], ang: 1.7, lean: 0.2, x: 5, crouch: 1, step: 0.6 },
      { near: [7, 4], far: [4, 8], ang: 1.9, lean: 0.2, x: 5, crouch: 1, step: 0.6 },
      { near: [2, 5], far: [6, 7], ang: 1.0, lean: 0.08, x: 2, step: 0.2 },
      { near: [-4, 6], far: [7, 6], ang: 0.2 },
    ],
  },
};
const CAST = [
  { near: [-6, 5], far: [5, 5], ang: 0, lean: 0.08, crouch: 1 },
  { near: [-6, 0], far: [7, 0], ang: -0.1, lean: -0.05, charge: 1 },
  { near: [-6, -7], far: [8, -9], ang: -0.2, lean: -0.2, x: -2, crouch: -1, charge: 2 },
  { near: [3, -3], far: [13, -2], ang: 0.5, lean: 0.26, x: 4, crouch: 2, charge: 3, step: 0.8 },
  { near: [-3, 4], far: [8, 4], ang: 0.15, charge: 0 },
];
const lerp = (a, b, t) => a + (b - a) * t;

/** Resolves an animation frame to a pose. Dead frames use `fall`, a whole-body rotation. */
export function poseFor(style, anim, frame, seed = 0) {
  const st = STYLES[style] || STYLES.swing, idle = st.idle;
  const base = { anim, key: frame, x: 0, crouch: 0, lean: 0, ang: 0, step: 0, smear: 0, head: [0, 0], fall: 0, eyes: 1, sway: 0, ...idle };
  if (anim === 'walk') {
    const s = [1, 0, -1, 0][frame], up = [0, -1, 0, -1][frame];
    return { ...base, near: [idle.near[0] + s * 1.5, idle.near[1]], far: idle.far && [idle.far[0] - s * 1.5, idle.far[1]], crouch: up, lean: 0.07, stride: s, lift: frame === 1 ? 'far' : frame === 3 ? 'near' : null, sway: s };
  }
  if (anim === 'attack') { const p = st.attack[frame]; return { ...base, far: null, ...p, far: p.far || null, mouth: frame > 2 && frame < 6, sway: [0, 1, 1.5, -2, -3, -1, 1, 0.5][frame] }; }
  if (anim === 'cast') return { ...base, grip: 0, ...CAST[frame], mouth: frame === 2 || frame === 3, sway: [0, 1, 2, -2, -1][frame] };
  if (anim === 'hurt') return { ...base, grip: 0, near: [[-9, -2], [-8, 2], [-6, 5]][frame], far: [[8, -4], [6, 1], [7, 4]][frame], ang: idle.ang - 0.5, lean: [-0.42, -0.3, -0.08][frame], x: [-5, -4, -1][frame], crouch: [2, 3, 1][frame], head: [[-3, 2], [-1, 2], [0, 1]][frame], eyes: 0, mouth: frame < 2, sway: [3, 1, 0][frame] };
  if (anim === 'dead') {
    // The knees go, then the rest; the last drawing is a body at rest, one knee up, one arm flung out.
    return { ...base, grip: 0, near: [[-6, 6], [-8, -5], [-8, -9], [-9, -7]][frame], far: [[5, 5], [7, -7], [8, -5], [2, 9]][frame], ang: 0, fall: -[0.24, 0.95, 1.62, 1.5][frame], eyes: 0, mouth: frame < 3, crouch: [6, 3, 0, 0][frame], lean: [0.2, -0.1, -0.1, 0.06][frame], head: [[2, 2], [1, 2], [-4, 0], [-3, 1.6]][frame], limp: frame, sway: 1 };
  }
  // Idle: chest settles, then the head follows a frame later.
  const b = [0, 0.5, 1, 0.5][frame], h = [0, 0, 1, 1][frame];
  return { ...base, near: [idle.near[0], idle.near[1] + b * 0.6], far: idle.far && [idle.far[0], idle.far[1] + b * 0.6], breath: b, head: [0, h * 0.6], blink: false, sway: (frame - 1.5) / 3, ang: idle.ang + (idle.whirl ? idle.whirl * [-1, 0, 1, 0][frame] : 0) };
}

function elbow(ax, ay, bx, by, l1, l2, side) {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.2) || 0.1;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return { e: [ax + ux * a - uy * h * side, ay + uy * a + ux * h * side], w: [ax + ux * d, ay + uy * d] };
}

/** Joint positions for a build and a pose. */
export function solve(build, p) {
  const b = { ...BUILD, ...build }, s = p.step * 5, st = b.stance;
  const hip = [p.x, -b.leg + p.crouch * 0.7], sn = Math.sin(p.lean), cs = Math.cos(p.lean);
  const T = b.torso - (p.breath || 0) * 0.7;
  const chest = [hip[0] + sn * T, hip[1] - cs * T];
  const nearS = [chest[0] - b.chest * 0.85, chest[1] + 2], farS = [chest[0] + b.chest * 0.75, chest[1] + 1.5];
  let nf = [-st + p.x * 0.4 - s * 0.2, 0], ff = [st + p.x * 0.7 + s, -1];
  if (p.stride !== undefined) {
    nf = [-st * 0.5 + p.stride * st * 0.9, p.lift === 'near' ? -2 : 0]; ff = [st * 0.5 - p.stride * st * 0.9, p.lift === 'far' ? -2.5 : -1];
  }
  if (p.limp > 1) { nf = [-st - 1.4, -b.leg * 0.45]; ff = [st * 0.2, p.limp === 2 ? -3 : -0.6]; }
  const near = [chest[0] + p.near[0] * (b.reach || 1), chest[1] + p.near[1] * (b.reachY || 1)];
  let far = p.far ? [chest[0] + p.far[0] * (b.reach || 1), chest[1] + p.far[1] * (b.reachY || 1)] : null;
  const N = elbow(...nearS, ...near, b.upper, b.fore, 1);
  if (p.grip || !far) far = [N.w[0] + Math.sin(p.ang) * (p.grip || 4), N.w[1] - Math.cos(p.ang) * (p.grip || 4)];
  const F = elbow(...farS, ...far, b.upper, b.fore, -1);
  const nHip = [hip[0] - b.hip * 0.6, hip[1]], fHip = [hip[0] + b.hip * 0.6, hip[1]];
  const knee = (h, f) => { const k = elbow(...h, f[0], f[1] - 1.5, b.leg * 0.55, b.leg * 0.55, 1); return k.e; };
  return {
    b, p, hip, chest, nearS, farS, nearE: N.e, nearH: N.w, farE: F.e, farH: F.w, nHip, fHip, nf, ff,
    nK: knee(nHip, nf), fK: knee(fHip, ff), lean: p.lean,
    head: [chest[0] + b.headX + sn * 4 + p.head[0], chest[1] + b.headY + p.head[1]], ang: p.ang,
  };
}
export { lerp };
