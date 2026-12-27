// Poses a figure, dresses it and turns it into a picture: people on the human skeleton, beasts on their own.
import { Solid, FRONT, BACK, V } from './solid.js';
import { SIDES, sideOf, RAMPS, RAMP_NAMES, pack } from './palette.js';
import { MAN, WOMAN, poseFor, solve } from './rig.js';
import { PEOPLE, CHARACTER } from './people.js';
import { FOLK, BEASTS, beastPose } from './beasts.js';

/**
 * Fighters are painted in worn, earthen versions of the master ramps: greyer, darker, with brown in the lights and a cold deep
 * shade. Light and magic keep their fire; the colours of the two sides stay the strongest cloth on the field.
 */
const VIVID = new Set(['fire', 'light', 'storm', 'spirit', 'venom', 'ink']),
  TEAMS = new Set(['azure', 'crimson', 'gold']),
  SKIN = new Set(['fair', 'tan', 'brown']),
  // How bright each step stays: deep shade, shade, base, light, highlight.
  FADE = [0.9, 0.82, 0.8, 0.8, 0.83, 0.88];
const worn = (name) =>
  RAMPS[name].map((h, i) => {
    const n = parseInt(h, 16),
      c = [n >> 16, (n >> 8) & 255, n & 255],
      grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15,
      earth = [grey * 1.07, grey * 0.99, grey * 0.86],
      cold = [grey * 0.95, grey * 0.94, grey * 1.16],
      to = i < 2 ? cold : earth,
      k = VIVID.has(name) ? 0.06 : TEAMS.has(name) ? 0.2 : SKIN.has(name) ? 0.24 : 0.4,
      f = VIVID.has(name) ? 0.97 : SKIN.has(name) ? FADE[i] + 0.06 : FADE[i];
    return pack(
      c
        .map((v, q) =>
          Math.round(Math.min(255, (v + (to[q] - v) * k) * f))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    );
  });
/** Light and magic in battle: fires of tallow and pitch, not of glass. */
const dimmed = (name) =>
  RAMPS[name].map((h, i) => {
    const n = parseInt(h, 16),
      c = [n >> 16, (n >> 8) & 255, n & 255],
      grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15,
      to = [grey * 1.06, grey * 0.98, grey * 0.88];
    return pack(c.map((v, q) => Math.round(Math.min(255, (v + (to[q] - v) * 0.3) * (0.78 + i * 0.035))).toString(16).padStart(2, '0')).join(''));
  });
export const LIGHTS = { colors: [null, ...RAMP_NAMES.map(dimmed)], wear: 0.24, low: 0, flicker: 0.24 };
export const FINISH = { colors: [null, ...RAMP_NAMES.map(worn)], wear: 0.2, low: 0.1, steps: [0.32, 0.5, 0.7, 0.93] };

/** Figures in battle are drawn at this scale; joints are in the units of rig.js. */
export const BATTLE = 1.45;
export const SMALL = { w: 128, h: 122, ax: 64, ay: 88 },
  LARGE = { w: 292, h: 226, ax: 146, ay: 156 },
  /** For the parts of a monster that is larger than any fighter. */
  HUGE = { w: 400, h: 330, ax: 200, ay: 230 };
export const LOOKS = { ...PEOPLE, ...FOLK, ...BEASTS };
export const UNIT_IDS = Object.keys(LOOKS);
/** A class or character id, `leader` included, to the figure that shows it; null when nobody knows it. */
export const lookId = (id) => (LOOKS[id] ? id : CHARACTER[id] || null);
export const isLarge = (id) => !!LOOKS[lookId(id)]?.large;
export const boxOf = (id) => (LOOKS[lookId(id)]?.huge ? HUGE : isLarge(id) ? LARGE : SMALL);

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
    finish: FINISH,
  });
  s.push();
  pose(s, look, { anim, key, pose: own });
  s.pop();
  return s;
}
