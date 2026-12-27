// Public art interface. Images are generated on first use, kept on their own canvas and reused. Large pictures can be asked
// for ahead of time with `prepare`; a worker then paints them. See docs/ART.md.
import { Bitmap } from './raster.js';
import { pack } from './palette.js';
import { FONTS, lineWidth, wrap, renderLine } from './font.js';
import * as lib from './library.js';
import { blit } from '../core/draw.js';

export { TILE, makeCamera, project, unproject, clampCamera } from './land.js';
export { fieldSpot, isLarge, lightAt } from './library.js';

const cache = new Map(), warned = new Set();
const newCanvas = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function toFrame({ bmp, ax = 0, ay = 0, ...rest }) {
  const image = newCanvas(bmp.w, bmp.h), data = new ImageData(bmp.w, bmp.h);
  new Uint32Array(data.data.buffer).set(bmp.px);
  image.getContext('2d').putImageData(data, 0, 0);
  const k = bmp.density ?? 1;
  return { ...rest, image, sx: 0, sy: 0, sw: bmp.w, sh: bmp.h, w: bmp.w / k, h: bmp.h / k, ax, ay };
}
/** Magenta checker with a cross: impossible to miss, harmless to draw. */
function placeholder(w, h, ax, ay) {
  const bmp = new Bitmap(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) bmp.px[y * w + x] = pack(x === ((y * w) / h | 0) || !x || !y || x === w - 1 || y === h - 1 ? 'ffffff' : ((x >> 2) + (y >> 2)) & 1 ? 'c0359a' : '3a1030');
  return { bmp, ax, ay };
}
function fetch(kind, id, key, make, size) {
  const k = `${kind}:${id}:${key}`; let frame = cache.get(k);
  if (frame) return frame;
  const made = make();
  if (!made && !warned.has(`${kind}:${id}`)) { warned.add(`${kind}:${id}`); console.warn(`art: unknown ${kind} "${id}"`); }
  frame = made ? toFrame(made) : cache.get(`?${size}`) || toFrame(placeholder(...size));
  if (!made) cache.set(`?${size}`, frame);
  cache.set(k, frame);
  return frame;
}

// Large pictures: the ground of a map, battle grounds and the title. They take megabytes, so only the latest are kept.
const KEEP = 12, pictures = new Map(), asked = new Map();
let ready = null, painter = null;
function keep(key, frame) { pictures.delete(key); pictures.set(key, frame); if (pictures.size > KEEP) pictures.delete(pictures.keys().next().value); return frame; }
function startPainter() {
  if (typeof Worker === 'undefined') return;
  painter = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  painter.addEventListener('message', ({ data: { key, made } }) => { const done = asked.get(key); asked.delete(key); if (made && !pictures.has(key)) keep(key, toFrame(made)); done?.resolve(); });
  // Without it, pictures are drawn when they are wanted.
  painter.addEventListener('error', () => { painter = null; for (const { resolve } of asked.values()) resolve(); asked.clear(); });
}
/** Starts the painter and draws the first letters. */
export function initArt() {
  ready ||= new Promise((resolve) => { setTimeout(resolve, 0); }).then(() => { measureText('ready'); startPainter(); });
  return ready;
}
const landKey = (map) => `land:${map.id}`;
/** A stage as plain data, which can be sent to the painter: terrain ids and roads as rows of tiles. */
const landJob = ({ width, height, idAt, road = () => false, seed = 1 }) => {
  const ids = [], roads = []; for (let y = -2; y < height + 2; y++) for (let x = -2; x < width + 2; x++) { ids.push(idAt(x, y) ?? null); roads.push(!!road(x, y)); }
  return { width, height, seed, ids, roads };
};
function ask(key, job) {
  if (pictures.has(key)) return Promise.resolve(); const old = asked.get(key); if (old) return old.promise;
  if (!painter) return Promise.resolve();
  let resolve; const promise = new Promise((r) => { resolve = r; }); asked.set(key, { promise, resolve }); painter.postMessage({ key, job: job() }); return promise;
}
/** Has large pictures painted in the background: `fields` [[terrain, time]], `maps` [map], `backgrounds` [id]. Resolves when they are there. */
export function prepare({ fields = [], maps = [], backgrounds = [] } = {}) {
  return Promise.all([...fields.map(([id, time = 'day']) => ask(`field:${id}:${time}`, () => ({ field: [id, time] }))), ...maps.map((map) => ask(landKey(map), () => ({ land: landJob(map) }))), ...backgrounds.map((id) => ask(`picture:${id}`, () => ({ background: id })))]).then(() => undefined);
}
export const prepareBackgrounds = (ids) => { prepare({ backgrounds: [...new Set(ids)] }); };
const picture = (key, make) => (pictures.has(key) ? keep(key, pictures.get(key)) : keep(key, toFrame(make())));

/** The painted ground of a map: { id, width, height, idAt, road?, seed? }, kept by `id`. Draw it with `drawLand`. */
export const getLand = (map) => picture(landKey(map), () => lib.renderLand(map));
export { paintLand as drawLand } from './land.js';
/** Forests, hills and mountains for a map, sorted from the back: [{ id, x, y }] in map pixels. */
export function getStandingPlan(map) { const k = `plan:${map.id}`; if (!cache.has(k)) cache.set(k, lib.planStanding(map)); return cache.get(k); }
/** A standing picture for a point `project` scaled by `scale`. `lit` gives its lit windows only, for night. */
export function getStanding(id, { side = 'neutral', scale = 1.5, lit = false } = {}) { const k = lib.stepScale(scale); return fetch('standing', id, `${side}:${k}:${lit}`, () => lib.renderStanding(id, { side, scale: k, lit }), [32, 32, 16, 30]); }
export function getMarker(id, { side = 'player', role = null, facing = 'front', frame = 0 } = {}) { const f = ((frame % 4) + 4) % 4; return fetch('marker', id, `${side}:${role}:${facing}:${f}`, () => lib.renderMarker(id, { side, role, facing, frame: f }), [60, 62, 28, 50]); }
/** A battle ground the size of the screen; `time` is day, dusk or night. */
export const getField = (id, time = 'day') => picture(`field:${id}:${time}`, () => lib.renderField(id, time));
/** Which battle ground light belongs to an hour. */
export const timeOf = (hour) => { const h = ((hour % 24) + 24) % 24; return h >= 7.5 && h < 17 ? 'day' : h >= 5 && h < 19.5 ? 'dusk' : 'night'; };

export function getSprite(id, o = {}) {
  if (id?.startsWith?.('fx_')) return fetch('effect', id, o.frame, () => lib.renderEffect(id, o.frame), [72, 80, 36, 42]);
  const side = o.side ?? o.palette ?? 'player', anim = o.anim ?? 'idle', facing = o.facing === 'back' || (o.facing === undefined && side === 'player' && o.palette === undefined) ? 'back' : 'front';
  const shown = lib.spriteFrame(anim, o.frame); return fetch('sprite', id, `${side}:${anim}:${shown}:${facing}`, () => lib.renderSprite(id, { side, anim, frame: o.frame, facing }), [60, 70, 30, 66]);
}
export const getAnim = (id, anim) => lib.animOf(id, anim);
/** The figure that shows a unit: characters have one of their own, everybody else that of the class. */
export const lookOf = (unit) => lib.lookFor(unit);
export function getPortrait(id, { side, palette, mood = 'neutral' } = {}) { const s = side ?? palette ?? 'player'; return fetch('portrait', id, `${s}:${mood}`, () => lib.renderPortrait(id, { side: s, mood }), [64, 64, 0, 0]); }
export function getIcon(id, { side = 'player', kind } = {}) { return fetch('icon', id, `${side}:${kind || ''}`, () => lib.renderCard(id) || lib.renderIcon(id, { side, kind }), [16, 16, 0, 0]); }
/** A card painting, 48 by 80; `card_back` is the back. `priestess` and `devil` are also classes, so cards have this function. */
export const getCard = (id) => fetch('card', id, '', () => lib.renderCard(id), [48, 80, 0, 0]);
export const getLogo = () => fetch('logo', 'logo', '', () => lib.renderLogo(), [380, 154, 190, 0]);
/** `title`, `title_empty`, `camp`, or a terrain id with an optional time: `forest_night`. Anything else is the empty title scene. */
export const getBackground = (id) => picture(`picture:${id}`, () => lib.renderBackground(id));

const text = new Map();
function lineImage(font, line, color, shade, detail) {
  const k = `${font}|${detail || ''}|${color}|${shade || ''}|${line}`; let hit = text.get(k);
  if (hit) { text.delete(k); text.set(k, hit); return hit; }
  if (text.size > 1200) for (const old of text.keys()) { text.delete(old); if (text.size < 900) break; }
  hit = toFrame({ bmp: renderLine(font, line, color, shade, detail) });
  text.set(k, hit);
  return hit;
}
/** align is relative to x. shadow is true or a colour; shade tints the lower half of large headings. */
export function drawText(ctx, value, x, y, { font = 'body', color = '#f5eed0', align = 'left', shadow = false, maxWidth = 0, shade = null, detail } = {}) {
  const f = FONTS[font] || FONTS.body;
  let ly = Math.round(y);
  for (const line of wrap(font, value, maxWidth)) {
    if (line) {
      const lx = Math.round(align === 'center' ? x - lineWidth(f, line) / 2 : align === 'right' ? x - lineWidth(f, line) : x);
      if (shadow) { const s = lineImage(font, line, shadow === true ? '#0d0a14' : shadow, null, detail), d = font === 'title' ? 2 : 1; blit(ctx, s, lx + d, ly + d); }
      blit(ctx, lineImage(font, line, color, shade, detail), lx, ly);
    }
    ly += f.line;
  }
}
export function measureText(value, { font = 'body', maxWidth = 0 } = {}) {
  const f = FONTS[font] || FONTS.body, lines = wrap(font, value, maxWidth);
  return { width: Math.max(0, ...lines.map((l) => lineWidth(f, l))), height: lines.length * f.line };
}

// Kept only so that the old map screen still loads until it is replaced: flat square ground, and no tile edges.
export const skyTint = (hour) => lib.lightAt(hour);
export const tileEdges = () => ({ mask: 15, same: 15 });
export const getTile = (id) => fetch('tile', id, '', () => lib.renderSwatch(id), [16, 16, 0, 0]);
export const getScenery = () => [];
