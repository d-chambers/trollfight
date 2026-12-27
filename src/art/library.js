// Every picture as plain pixels, without a canvas: index.js, the worker, the tools and the tests all draw from here.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap } from './raster.js';
import { PITCH } from './solid.js';
import { RAMPS } from './palette.js';
import { drawFigure, boxOf, lookId, isLarge, BATTLE, UNIT_IDS, LOOKS } from './figures.js';
import { ANIMS, keyOf, MAN, WOMAN } from './rig.js';
import { renderLand } from './land.js';
import { renderStanding, shadow, STANDING_IDS } from './standing.js';
import { renderField, FIELD_IDS, TIMES } from './fields.js';
import { MOODS, CLOSE_UPS, OWN_PORTRAITS } from './portraits.js';
import { ICON_IDS } from './icons.js';
import { CARD_IDS } from './cards.js';
import { EFFECT_IDS, FX } from './effects.js';
import { renderTitle } from './title.js';
import { ground, lay, raven, tone } from './scene.js';
import { renderChart } from './chart.js';
import { renderView, settle, VIEW_IDS } from './views.js';

export { isLarge, renderLand, renderField, FIELD_IDS };
export { renderStanding, planStanding, stepScale } from './standing.js';
export { fieldSpot } from './fields.js';
export { renderMarker } from './markers.js';
export { renderPortrait } from './portraits.js';
export { renderIcon, iconFor } from './icons.js';
export { renderCard } from './cards.js';
export { renderEffect } from './effects.js';
export { CHART_SPOTS, chartPlace, renderPin } from './chart.js';
/** A raven far off, flying to the right; `up` is how high its wings are, from 1 to -1. */
export function renderBird(up) { const b = new Bitmap(28 * D, 24 * D, D); raven(b, 14, 12, 1, up); return { bmp: b, ax: 14, ay: 12 }; }
export { renderTitle, renderLogo } from './title.js';

/** A stage sent as plain data, back to the form `renderLand` takes. The rows reach two tiles past each edge. */
export const landOf = ({ width, height, seed, ids, roads, busy = roads, sites = [] }) => { const at = (list) => (x, y) => (x < -2 || y < -2 || x >= width + 2 || y >= height + 2 ? undefined : list[(y + 2) * (width + 4) + x + 2] ?? undefined); return { width, height, seed, sites, idAt: at(ids), road: at(roads), busy: at(busy) }; };
const SKY = [[0, '5a64a8'], [4.6, '6468a8'], [6, 'dcb8a8'], [7.5, 'f6e2c6'], [9, 'ffffff'], [15.5, 'ffffff'], [17, 'ffe2b0'], [18.4, 'eeae7e'], [19.4, 'a8809c'], [21, '5f66aa'], [24, '5a64a8']];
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
/** The figure of a unit: the character's own in this class if there is one (somebody who changes by night), else the character's own, the woman's drawing of a class that has two, else the class. */
export function lookFor(unit) {
  const { character, class: cls, female } = unit || {}, own = character && lookId(character), changed = `${character}_${cls}`; if (character && LOOKS[changed]) return changed; if (own && character !== 'leader') return character;
  const woman = `${cls}_f`; return female && LOOKS[woman] ? woman : cls ?? 'fighter';
}

/** Whether a face was made for `id`. Without one, `renderPortrait` shows the figure close to. */
export const hasPortrait = (id) => OWN_PORTRAITS.has(id) || CLOSE_UPS.has(id);

/** Where the head is in a standing figure seen from the front, in logical pixels from the feet: for a beast by its id, or its `kin`. */
const HEADS = { dragon: [21, -56], beast: [18, -30], water: [1, -25], griffin: [12, -56], cockatrice: [8, -52], wyrm: [9, -59], wyvern: [9, -59], dark_god: [8, -92], dark_god_right: [-10, -56], dark_god_left: [6, -56], baalgrim: [8, -92], baalgrim_right: [-10, -56], baalgrim_left: [6, -56] };
export function headOf(id) {
  const look = LOOKS[lookId(id)] ?? LOOKS.fighter;
  if (look.draw) { const [x, y] = HEADS[lookId(id)] ?? HEADS[look.kin] ?? HEADS.dragon; return { x, y }; }
  const body = { ...(look.female ? WOMAN : MAN), ...look.build };
  return { x: 0, y: -(body.hip + body.torso + body.neck + 3.4 + (look.floats ?? 0)) * (look.scale ?? BATTLE) * Math.cos(PITCH) };
}
/** The light on a fighter: a third as strong as on the ground (`GRADE` in fields.js), so that they belong there and still read well. */
export const fighterLight = (time) => ({ dusk: [255, 241, 233], night: [207, 214, 233] })[time] ?? null;
/** The camp by night: tents and a fire on open ground. */
function renderCamp() {
  const { bmp } = renderField('plain', 'night'), put = (id, x, y) => { const { bmp: b, ax, ay } = renderSprite(id, { side: 'player', facing: x > 320 ? 'front' : 'back' }), o = new Bitmap(b.w, b.h, D); for (let i = 0; i < b.px.length; i++) if (b.px[i] >>> 24 === 255) o.px[i] = b.px[i]; lay(bmp, o, Math.round((x - ax) * D), Math.round((y - ay) * D)); };
  const cx = 320 * D, cy = 216 * D; for (let y = cy - 160; y < cy + 170; y++) for (let x = cx - 330; x < cx + 330; x++) { const d = Math.hypot((x - cx) / 330, (y - cy) / 165); if (d > 1) continue; const c = bmp.px[y * bmp.w + x], k = (1 - d) ** 1.4 * 1.5; bmp.px[y * bmp.w + x] = (0xff000000 | (Math.min(255, ((c >> 16) & 255) * (1 + k * 0.2)) << 16) | (Math.min(255, ((c >> 8) & 255) * (1 + k * 1.1) + k * 14) << 8) | Math.min(255, (c & 255) * (1 + k * 2.2) + k * 34)) >>> 0; }
  for (const [x, y, k] of [[196, 128, 2.6], [446, 176, 2.6]]) { const t = renderStanding('tent', { side: 'player', scale: k }); lay(bmp, t.bmp.map((c) => (c >>> 24 === 255 ? (0xff000000 | ((((c >> 16) & 255) * 0.62) << 16) | ((((c >> 8) & 255) * 0.54) << 8) | ((c & 255) * 0.56)) >>> 0 : 0)), Math.round((x - t.ax) * D), Math.round((y - t.ay) * D)); }
  put('wizard', 244, 196); put('knight', 402, 192); put('fighter', 274, 262); put('cleric', 372, 268);
  for (let y = -46; y < 8; y++) for (let x = -22; x < 22; x++) { const t = (8 - y) / 54, r = 19 * (1 - t) ** 0.8 * (0.8 + 0.2 * Math.sin(t * 9)), d = Math.abs(x + Math.sin(t * 6) * 3) / r; if (d < 1) bmp.set(cx + x, cy + y, tone('fire', 5 - d * 2.6 - t * 1.2, x + 40, y + 60, 0.5)); }
  return { bmp, ax: 0, ay: 0 };
}
const BACKGROUNDS = ['title', 'title_empty', 'camp', 'chart', ...VIEW_IDS];
const fieldName = (id) => { const [, ground, time = 'day'] = String(id).match(/^(.+?)(?:_(day|dusk|night))?$/) ?? []; return FIELD_IDS.includes(ground) ? [ground, time] : null; };
/** Whether a scene can be played before `id`. Anything else shows the empty title scene. */
export const hasBackground = (id) => BACKGROUNDS.includes(id) || fieldName(id) !== null;
export function renderBackground(id) {
  if (VIEW_IDS.includes(id)) return renderView(id); if (id === 'title') return quiet(renderTitle()); if (id === 'camp') return renderCamp(); if (id === 'chart') return renderChart();
  const field = fieldName(id); return field ? renderField(...field) : quiet(renderTitle({ company: false }));
}
const quiet = (made) => { settle(made.bmp); return made; };
export const catalogue = () => ({ units: UNIT_IDS, portraits: [...OWN_PORTRAITS, ...CLOSE_UPS], moods: Object.keys(MOODS), backgrounds: BACKGROUNDS, standing: STANDING_IDS, fields: FIELD_IDS, times: TIMES, icons: ICON_IDS, cards: CARD_IDS, effects: EFFECT_IDS, ramps: Object.keys(RAMPS) });
