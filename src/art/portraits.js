// Portraits, 64 by 64 logical pixels: head and shoulders before a dim wall, lit from the upper left. The cast is in
// face/cast.js (people) and face/ranks.js (classes and beasts); face/draw.js models a person and face/paint.js paints it.
import { Solid } from './solid.js';
import { SIDES, sideOf, RAMPS, pack } from './palette.js';
import { LOOKS, lookId, pose } from './figures.js';
import { STORY } from './face/cast.js';
import { RANKS } from './face/ranks.js';
import { drawPerson, MOODS } from './face/draw.js';

export { MOODS };
export const SIZE = 64;
const WHO = { ...RANKS, ...STORY };
/** Ids that have a portrait of their own. */
export const OWN_PORTRAITS = new Set(Object.keys(WHO));
/** The god of the last battle is no person: the figure itself, close to, is its face. */
export const CLOSE_UPS = new Set(['baalgrim', 'baalgrim_right', 'baalgrim_left', 'dark_god', 'dark_god_right', 'dark_god_left']);
export const PORTRAIT_IDS = [...new Set([...OWN_PORTRAITS, ...Object.keys(LOOKS)])];

export function renderPortrait(id, { side = 'player', mood = 'neutral' } = {}) {
  if (!OWN_PORTRAITS.has(id)) return closeUp(id, side);
  const name = WHO[id].like ?? id;
  return { bmp: drawPerson(name, WHO[name], { side: sideOf(side), mood }), ax: 0, ay: 0 };
}
/** Without a face of its own, a figure is shown close to. */
function closeUp(id, side) {
  const look = LOOKS[lookId(id)]; if (!look) return null;
  const { build } = look, tall = build?.hip ? build.hip + build.torso + 5.4 : 33.4, [k, x, y] = look.close || [3.3, 31, 28 + 3.3 * 0.93 * tall];
  const s = new Solid(SIZE, SIZE, { ox: x, oy: y, yaw: 0.52, pitch: 0.16, scale: k, swap: SIDES[sideOf(side)], ambient: 0.16 });
  pose(s, { ...look, floats: 0 }, { anim: look.draw ? 'cast' : 'idle', key: 0, close: true });
  const bmp = s.resolve(), wall = pack(RAMPS[look.room || 'slate'][1]);
  for (let i = 0; i < bmp.px.length; i++) if (bmp.px[i] >>> 24 !== 255) bmp.px[i] = wall;
  return { bmp, ax: 0, ay: 0 };
}
