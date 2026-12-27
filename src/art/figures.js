// Poses a figure, dresses it and turns it into a picture: people on the human skeleton, beasts on their own.
import { Solid, FRONT, BACK, V } from './solid.js';
import { SIDES, sideOf } from './palette.js';
import { MAN, WOMAN, poseFor, solve } from './rig.js';
import { PEOPLE, CHARACTER } from './people.js';
import { FOLK, BEASTS, beastPose } from './beasts.js';

/** Figures in battle are drawn at this scale; joints are in the units of rig.js. */
export const BATTLE = 1.45;
export const SMALL = { w: 128, h: 122, ax: 64, ay: 88 },
  LARGE = { w: 292, h: 226, ax: 146, ay: 156 };
export const LOOKS = { ...PEOPLE, ...FOLK, ...BEASTS };
export const UNIT_IDS = Object.keys(LOOKS);
/** A class or character id, `leader` included, to the figure that shows it; null when nobody knows it. */
export const lookId = (id) => (LOOKS[id] ? id : CHARACTER[id] || null);
export const isLarge = (id) => !!LOOKS[lookId(id)]?.large;
export const boxOf = (id) => (isLarge(id) ? LARGE : SMALL);

/** Lays the whole figure down for the last drawings of a fall. */
function tip(s, p) {
  if (p.fall)
    s.move(0, 2.6 * Math.min(1, p.fall), 0)
      .rot('y', 0.5 * p.fall)
      .move(0, 0, p.fall * 11)
      .rot('x', -p.fall * 0.97);
}

/** Adds a figure to a Solid that is already placed. `close` is for close-ups: weapons and shields are left out. */
export function pose(s, look, { anim = 'idle', key = 0, pose: own = null, style, close = false } = {}) {
  if (look.draw) {
    const p = own || beastPose(anim, key);
    if (look.floats && !p.fall) s.move(0, look.floats + (p.flap || 0) * 1.5, 0);
    look.draw(s, p);
    return;
  }
  const b = { ...(look.female ? WOMAN : MAN), ...look.build },
    p = { ...poseFor(style || look.style, anim, key, look.hold), ...own };
  if (look.floats && anim !== 'dead') {
    s.move(0, look.floats + (p.breath || 0) * 1.6, 0);
    if (anim === 'walk') {
      p.stride = undefined;
      p.lean = 0.24;
    }
  }
  const j = solve(b, p);
  tip(s, p);
  look.dress({ s, close, j, p, b, skin: look.skin || 'fair', hair: look.hair, V });
}
export function drawFigure(
  id,
  { side = 'player', anim = 'idle', key = 0, facing = 'front', scale = BATTLE, box = boxOf(id), yaw, pitch, pose: own, light, swap, ambient } = {},
) {
  const look = LOOKS[lookId(id)] || LOOKS.fighter;
  const s = new Solid(box.w, box.h, {
    ox: box.ax,
    oy: box.ay,
    yaw: yaw ?? (facing === 'back' ? BACK : FRONT),
    pitch,
    scale: scale * ((look.scale || BATTLE) / BATTLE),
    swap: swap || SIDES[sideOf(side)],
    light,
    ambient,
  });
  s.push();
  pose(s, look, { anim, key, pose: own });
  s.pop();
  return s;
}
