// DOM-free catalogue of every image. Each function returns { bmp, ax, ay } or null for an unknown id.
import { ANIMS, keyOf } from './rig.js';
import { UNITS, unitOf, drawUnit, drawToken, unitBox, TOKEN } from './units.js';
import { NAMED_IDS } from './people.js';
import { TILE_IDS, THEMES } from './tiles.js';
import { ICON_IDS, SITE_IDS, renderIcon as renderSmallIcon } from './icons.js';
import { CARD_IDS, renderCard } from './cards.js';
import { PORTRAIT_IDS } from './portraits.js';
import { BACKGROUND_IDS } from './backgrounds.js';
import { EFFECT_IDS, FX } from './effects.js';

export { renderTile } from './tiles.js';
export { renderPortrait } from './portraits.js';
export { renderBackground } from './backgrounds.js';
export const hasBackground = (id) => BACKGROUND_IDS.includes(id);
export { renderEffect } from './effects.js';
export { renderScenery, planScenery } from './scenery.js';
import { SCENERY_IDS } from './scenery.js';
export const renderIcon = (id) => renderSmallIcon(id) || renderCard(id);
/** The number of the drawing a frame shows; held frames share one. */
export function spriteFrame(anim, frame) {
  const a = ANIMS[anim] ? anim : 'idle', n = ANIMS[a].frames;
  return keyOf(a, frame === undefined ? (a === 'dead' ? n - 1 : 0) : ANIMS[a].loop ? ((frame % n) + n) % n : Math.max(0, Math.min(n - 1, frame)));
}
export function renderSprite(id, { palette = 'hearth', anim = 'idle', frame, facing = 'right', size = 'battle' } = {}) {
  if (!unitOf(id)) return null;
  const a = ANIMS[anim] ? anim : 'idle', f = spriteFrame(a, frame);
  const mirror = facing === 'left', box = size === 'map' ? TOKEN : unitBox(id), draw = size === 'map' ? drawToken : drawUnit;
  return { bmp: draw(id, { palette, anim: a, frame: f, mirror }).bitmap(), ax: mirror ? box.w - box.ax : box.ax, ay: box.ay };
}
export const animOf = (id, anim) => (id?.startsWith?.('fx_') ? FX : ANIMS[anim] || ANIMS.idle);
/** Ids by kind, for the contact sheet and the coverage test. */
export const catalogue = () => ({ units: Object.keys(UNITS), people: NAMED_IDS, icons: [...ICON_IDS, ...SITE_IDS], cards: CARD_IDS, portraits: PORTRAIT_IDS, backgrounds: BACKGROUND_IDS, effects: EFFECT_IDS, tiles: TILE_IDS, themes: THEMES, scenery: SCENERY_IDS });
