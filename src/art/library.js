// Every picture as plain pixels, without a canvas: index.js, the worker, the tools and the tests all draw from here.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap } from './raster.js';
import { RAMPS } from './palette.js';
import { drawFigure, boxOf, lookId, isLarge, UNIT_IDS, LOOKS } from './figures.js';
import { ANIMS, keyOf } from './rig.js';
import { GROUND, groundId, renderLand } from './land.js';
import { shadow, STANDING_IDS } from './standing.js';
import { renderField, FIELD_IDS, TIMES } from './fields.js';
import { PORTRAIT_IDS } from './portraits.js';
import { ICON_IDS } from './icons.js';
import { CARD_IDS } from './cards.js';
import { EFFECT_IDS, FX } from './effects.js';
import { renderTitle } from './title.js';
import { ground, lay, tone } from './scene.js';

export { isLarge, renderLand, renderField, FIELD_IDS };
export { renderStanding, planStanding, stepScale } from './standing.js';
export { fieldSpot } from './fields.js';
export { renderMarker } from './markers.js';
export { renderPortrait } from './portraits.js';
export { renderIcon, iconFor } from './icons.js';
export { renderCard } from './cards.js';
export { renderEffect } from './effects.js';
export { renderTitle, renderLogo } from './title.js';

/** A stage sent as plain data, back to the form `renderLand` takes. The rows reach two tiles past each edge. */
export const landOf = ({ width, height, seed, ids, roads }) => { const at = (list) => (x, y) => (x < -2 || y < -2 || x >= width + 2 || y >= height + 2 ? undefined : list[(y + 2) * (width + 4) + x + 2] ?? undefined); return { width, height, seed, idAt: at(ids), road: at(roads) }; };
const SKY = [[0, '6474b8'], [5, '6c7cc0'], [6.5, 'd9a58c'], [8, 'fff3e0'], [9, 'ffffff'], [16, 'ffffff'], [18, 'ffc08a'], [19.5, 'a87ca8'], [21, '6878bc'], [24, '6474b8']];
/** The light of an hour, to lay over the finished map with globalCompositeOperation 'multiply'. */
export function lightAt(hour) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (SKY[i][0] < h) i++;
  const [h0, a] = SKY[i - 1], [h1, b] = SKY[i], t = (h - h0) / (h1 - h0), ch = (c, k) => parseInt(c.slice(k, k + 2), 16);
  return `rgb(${[0, 2, 4].map((k) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * t)).join(',')})`;
}
/** Cuts away the empty border, on whole logical pixels, and moves the anchor to match. */
function trim({ bmp, ax, ay }) {
  const { w, h, px } = bmp; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  x0 = Math.max(0, Math.floor(x0 / D) - 1); y0 = Math.max(0, Math.floor(y0 / D) - 1); const W = Math.min(w / D, Math.floor(x1 / D) + 2) - x0, H = Math.min(h / D, Math.floor(y1 / D) + 2) - y0;
  return { bmp: bmp.crop(x0 * D, y0 * D, W * D, H * D), ax: ax - x0, ay: ay - y0 };
}
export function renderSprite(id, { side = 'player', anim = 'idle', frame, facing = 'front', ground: onGround = true, whole = false } = {}) {
  if (!lookId(id)) return null;
  const a = ANIMS[anim] ? anim : 'idle', bmp = drawFigure(id, { side, anim: a, key: spriteFrame(a, frame), facing }).resolve(), box = boxOf(id), k = isLarge(id) ? 2 : 1;
  if (onGround) shadow(bmp, box.ax + 2, box.ay + 1, 17 * k * (a === 'dead' && k === 1 ? 1.5 : 1), 7 * k, 80);
  const out = { bmp, ax: box.ax, ay: box.ay }; return whole ? out : trim(out);
}
/** The number of the drawing a frame shows; held frames share one. */
export function spriteFrame(anim, frame) {
  const a = ANIMS[anim] ? anim : 'idle', n = ANIMS[a].frames;
  return keyOf(a, frame === undefined ? (a === 'dead' ? n - 1 : 0) : ANIMS[a].loop ? ((frame % n) + n) % n : Math.max(0, Math.min(n - 1, frame)));
}
export const animOf = (id, anim = 'idle') => { if (String(id).startsWith('fx_')) return FX; const { frames, fps, loop } = ANIMS[anim] || ANIMS.idle; return { frames, fps, loop }; };
/** The figure of a unit: the character's own if there is one, the woman's drawing of a class that has two, else the class. */
export function lookFor(unit) {
  const { character, class: cls, female } = unit || {}, own = character && lookId(character); if (own && character !== 'leader') return character;
  const woman = `${cls}_f`; return female && LOOKS[woman] ? woman : cls ?? 'fighter';
}
/** A plain square of a terrain's colours. */
export function renderSwatch(id) { const [ramp, lo, hi] = GROUND[groundId(id)].ramp; return { bmp: ground(16, 16, () => [ramp, (lo + hi) / 2, 1]), ax: 0, ay: 0 }; }
/** The camp by night: tents and a fire on open ground. */
function renderCamp() {
  const { bmp } = renderField('plain', 'night'), put = (id, x, y) => { const { bmp: b, ax, ay } = renderSprite(id, { side: 'player', facing: x > 320 ? 'front' : 'back' }), o = new Bitmap(b.w, b.h, D); for (let i = 0; i < b.px.length; i++) if (b.px[i] >>> 24 === 255) o.px[i] = b.px[i]; lay(bmp, o, Math.round((x - ax) * D), Math.round((y - ay) * D)); };
  const cx = 320 * D, cy = 216 * D; for (let y = cy - 160; y < cy + 170; y++) for (let x = cx - 330; x < cx + 330; x++) { const d = Math.hypot((x - cx) / 330, (y - cy) / 165); if (d > 1) continue; const c = bmp.px[y * bmp.w + x], k = (1 - d) ** 1.4 * 1.5; bmp.px[y * bmp.w + x] = (0xff000000 | (Math.min(255, ((c >> 16) & 255) * (1 + k * 0.2)) << 16) | (Math.min(255, ((c >> 8) & 255) * (1 + k * 1.1) + k * 14) << 8) | Math.min(255, (c & 255) * (1 + k * 2.2) + k * 34)) >>> 0; }
  put('wizard', 244, 196); put('knight', 402, 192); put('fighter', 274, 262); put('cleric', 372, 268);
  for (let y = -46; y < 8; y++) for (let x = -22; x < 22; x++) { const t = (8 - y) / 54, r = 19 * (1 - t) ** 0.8 * (0.8 + 0.2 * Math.sin(t * 9)), d = Math.abs(x + Math.sin(t * 6) * 3) / r; if (d < 1) bmp.set(cx + x, cy + y, tone('fire', 5 - d * 2.6 - t * 1.2, x + 40, y + 60, 0.5)); }
  return { bmp, ax: 0, ay: 0 };
}
export function renderBackground(id) {
  if (id === 'title') return renderTitle(); if (id === 'camp') return renderCamp();
  const m = String(id).match(/^(.+?)(?:_(day|dusk|night))?$/); return GROUND[m?.[1]] ? renderField(m[1], m[2] || 'day') : renderTitle({ company: false });
}
export const catalogue = () => ({ units: UNIT_IDS, portraits: PORTRAIT_IDS, standing: STANDING_IDS, fields: FIELD_IDS, times: TIMES, icons: ICON_IDS, cards: CARD_IDS, effects: EFFECT_IDS, ramps: Object.keys(RAMPS) });
