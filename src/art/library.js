// DOM-free catalogue of every image. Each function returns { bmp, ax, ay } or null for an unknown id.
import { ANIMS } from './rig.js';
import { UNITS, drawUnit, drawToken, unitBox, TOKEN } from './units.js';

export { renderTile } from './tiles.js';
import { TILE_IDS, THEMES } from './tiles.js';
import { ICON_IDS, SITE_IDS, renderIcon as plainIcon } from './icons.js';

import { PORTRAIT_IDS } from './portraits.js';
export { renderPortrait } from './portraits.js';

import { BACKGROUND_IDS } from './backgrounds.js';
export { renderBackground } from './backgrounds.js';

export function renderIcon(id) { return plainIcon(id); }
export function renderSprite(id, { palette = 'hearth', anim = 'idle', frame, facing = 'right', size = 'battle' } = {}) {
  if (!UNITS[id]) return null;
  const a = ANIMS[anim] ? anim : 'idle', n = ANIMS[a].frames, f = frame === undefined ? (a === 'dead' ? n - 1 : 0) : ANIMS[a].loop ? ((frame % n) + n) % n : Math.max(0, Math.min(n - 1, frame));
  const mirror = facing === 'left', box = size === 'map' ? TOKEN : unitBox(id), draw = size === 'map' ? drawToken : drawUnit;
  return { bmp: draw(id, { palette, anim: a, frame: f, mirror }).bitmap(), ax: mirror ? box.w - box.ax : box.ax, ay: box.ay };
}
export function animOf(id, anim) { return ANIMS[anim] || ANIMS.idle; }
/** Ids by kind, for the contact sheet and the coverage test. */
export const catalogue = () => ({ units: Object.keys(UNITS), icons: [...ICON_IDS, ...SITE_IDS], cards: [], portraits: PORTRAIT_IDS, backgrounds: BACKGROUND_IDS, effects: [], tiles: TILE_IDS, themes: THEMES });
