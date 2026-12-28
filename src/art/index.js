// Public art interface. Images are generated on first use, kept on their own canvas and reused. Large pictures can be asked
// for ahead of time with `prepare`; a worker then paints them. See docs/ART.md.
import { Bitmap } from './raster.js';
import { pack } from './palette.js';
import { FONTS, lineWidth, wrap, renderLine } from './font.js';
import * as lib from './library.js';
import { bandsOf } from './land.js';
import { warnOnce } from './warn.js';
import { blit } from '../core/draw.js';

export { TILE, makeCamera, project, unproject, clampCamera } from './land.js';
export { CHART_SPOTS, chartPlace, fieldSpot, isLarge, lightAt } from './library.js';
export { townOf } from './standing.js';

const cache = new Map();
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
  if (!made) warnOnce(kind, id);
  frame = made ? toFrame(made) : cache.get(`?${size}`) || toFrame(placeholder(...size));
  if (!made) cache.set(`?${size}`, frame);
  cache.set(k, frame);
  return frame;
}

// Large pictures: the ground of a map, battle grounds and the title. They take megabytes, so only the latest are kept.
const KEEP = 12, pictures = new Map(), asked = new Map();
/** A map is shared out among the painters in bands; more of them would mostly paint each other's margins. */
const PAINTERS = Math.min(4, Math.max(1, (globalThis.navigator?.hardwareConcurrency ?? 2) - 1));
let ready = null, painters = [];
function keep(key, frame) { pictures.delete(key); pictures.set(key, frame); if (pictures.size > KEEP) pictures.delete(pictures.keys().next().value); return frame; }
/** One frame of the bands of a picture, from the top. */
function joined(parts) {
  if (parts.length === 1) return toFrame(parts[0]);
  const { w, density } = parts[0].bmp, h = parts.reduce((sum, { bmp }) => sum + bmp.h, 0), image = newCanvas(w, h), g = image.getContext('2d');
  let y = 0;
  for (const { bmp } of parts) { g.putImageData(new ImageData(new Uint8ClampedArray(bmp.px.buffer), w, bmp.h), 0, y); y += bmp.h; }
  return { ...parts[0], bmp: undefined, glows: parts.flatMap(({ glows = [] }) => glows), image, sx: 0, sy: 0, sw: w, sh: h, w: w / density, h: h / density };
}
function startPainters() {
  if (typeof Worker === 'undefined') return;
  const dismiss = () => { painters.forEach((p) => p.worker.terminate()); painters = []; for (const { resolve } of asked.values()) resolve(); asked.clear(); };
  const hire = () => {
    const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), painter = { worker, jobs: 0 };
    worker.addEventListener('message', ({ data: { key, part, made } }) => {
      painter.jobs--;
      const task = asked.get(key);
      if (!task) return;
      task.parts[part] = made;
      if (--task.left) return;
      asked.delete(key);
      if (key.startsWith('card:')) { if (!cache.has(key)) cache.set(key, joined(task.parts)); } // small, and kept for good
      else if (!pictures.has(key)) keep(key, joined(task.parts));
      task.resolve();
    });
    // Without them, pictures are drawn when they are wanted.
    worker.addEventListener('error', dismiss);
    painters.push(painter);
  };
  // Where workers are forbidden, making one throws.
  try { while (painters.length < PAINTERS) hire(); } catch { dismiss(); }
}
/** Starts the painters and draws the first letters. */
export function initArt() {
  ready ||= new Promise((resolve) => { setTimeout(resolve, 0); }).then(() => { measureText('ready'); startPainters(); setTimeout(() => { for (const { worker } of painters) worker.postMessage({}); }, 1500); });
  return ready;
}
const landKey = (map) => `land:${map.id}`;
/** A stage as plain data, which can be sent to the painter: terrain ids and roads as rows of tiles. */
const landJob = ({ width, height, idAt, road = () => false, busy = road, sites = [], seed = 1 }) => {
  const ids = [], roads = [], taken = []; for (let y = -2; y < height + 2; y++) for (let x = -2; x < width + 2; x++) { ids.push(idAt(x, y) ?? null); roads.push(!!road(x, y)); taken.push(!!busy(x, y)); }
  return { width, height, seed, ids, roads, busy: taken, sites };
};
/** Gives the jobs that make one picture to whoever has least to do. */
function ask(key, jobs) {
  if (pictures.has(key) || cache.has(key) || !painters.length) return Promise.resolve(); const old = asked.get(key); if (old) return old.promise;
  const list = jobs(); let resolve; const promise = new Promise((r) => { resolve = r; });
  asked.set(key, { promise, resolve, left: list.length, parts: [] });
  list.forEach((job, part) => { const painter = painters.reduce((a, b) => (b.jobs < a.jobs ? b : a)); painter.jobs++; painter.worker.postMessage({ key, part, job }); });
  return promise;
}
const landJobs = (map) => { const land = landJob(map); return bandsOf(map.height, painters.length).map((rows) => ({ land, rows })); };
/** Has large pictures painted in the background: `fields` [[terrain, time]], `maps` [map], `backgrounds` [id], `cards` [id]. Resolves when they are there. */
export function prepare({ fields = [], maps = [], backgrounds = [], cards = [] } = {}) {
  backgrounds.forEach(checkBackground);
  return Promise.all([...fields.map(([id, time = 'day']) => ask(`field:${id}:${time}`, () => [{ field: [id, time] }])), ...maps.map((map) => ask(landKey(map), () => landJobs(map))), ...backgrounds.map((id) => ask(`picture:${id}`, () => [{ background: id }])), ...cards.map((id) => ask(`card:${id}:`, () => [{ card: id }]))]).then(() => undefined);
}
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
  const side = o.side ?? 'player', anim = o.anim ?? 'idle', facing = o.facing ?? (side === 'player' ? 'back' : 'front'), shown = lib.spriteFrame(anim, o.frame), key = `${side}:${anim}:${shown}:${facing}`;
  const plain = fetch('sprite', id, key, () => lib.renderSprite(id, { side, anim, frame: o.frame, facing }), [60, 70, 30, 66]), light = lib.fighterLight(o.time);
  if (!light) return plain;
  const k = `lit:${id}:${key}:${o.time}`; if (!cache.has(k)) cache.set(k, tinted(plain, light)); return cache.get(k);
}
/** A picture in coloured light. Pixel by pixel, because blending would turn the half clear shadow light. */
function tinted(frame, light) {
  const image = newCanvas(frame.sw, frame.sh), g = image.getContext('2d');
  g.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, frame.sw, frame.sh);
  const picture = g.getImageData(0, 0, frame.sw, frame.sh), { data } = picture;
  for (let i = 0; i < data.length; i++) if (i % 4 < 3) data[i] *= light[i % 4] / 255;
  g.putImageData(picture, 0, 0);
  return { ...frame, image, sx: 0, sy: 0 };
}
/** Where the head of a standing figure is, seen from the front: { x, y } from its feet. */
export const headOf = (id) => lib.headOf(id);
export const getAnim = (id, anim) => lib.animOf(id, anim);
/** The figure that shows a unit: characters have one of their own, everybody else that of the class. */
export function lookOf(unit) {
  const look = lib.lookFor(unit), who = unit?.character; if (who && who !== 'leader' && look !== who && !look.startsWith(`${who}_`)) warnOnce('figure', who, `the class "${look}"`); return look;
}
export function getPortrait(id, { side = 'player', mood = 'neutral' } = {}) { if (!lib.hasPortrait(id)) warnOnce('portrait', id, 'the figure'); return fetch('portrait', id, `${side}:${mood}`, () => lib.renderPortrait(id, { side, mood }), [64, 64, 0, 0]); }
export function getIcon(id, { side = 'player', kind } = {}) { return fetch('icon', id, `${side}:${kind || ''}`, () => lib.renderCard(id) || lib.renderIcon(id, { side, kind }), [16, 16, 0, 0]); }
/** A card painting, 48 by 80; `card_back` is the back. `priestess` and `devil` are also classes, so cards have this function. */
export const getCard = (id) => fetch('card', id, '', () => lib.renderCard(id), [48, 80, 0, 0]);
/** The coin of a stage on the chart (`getBackground('chart')`), for its `chartPlace`: `open` or `won`, `lit` when chosen. */
export const getPin = (state, { lit = false } = {}) => fetch('pin', state, lit, () => lib.renderPin(state, { lit }), [36, 36, 18, 18]);
/** The birds of an open sky: [seconds behind, height, seconds for one crossing, beats a second]. */
const FLOCK = [[0, 92, 74, 1.1], [1.7, 80, 74, 1.2], [2.3, 106, 74, 1], [4, 70, 74, 1.15], [4.9, 117, 74, 1.05], [40, 150, 96, 0.9], [42, 139, 96, 1]];
const BEAT = [1, 0.5, -0.2, -0.8, -0.2, 0.5], REST = 6; // the wings in one beat; then so many steps of gliding
/** Draws a few ravens slowly crossing the screen, `seconds` after they set out. For the skies behind an ending. */
export function drawBirds(ctx, seconds) {
  for (const [behind, height, crossing, beats] of FLOCK) {
    const t = seconds + 12 - behind; if (t < 0) continue;
    const step = Math.floor(t * beats * BEAT.length) % (BEAT.length * 2 + REST), up = BEAT[step < BEAT.length * 2 ? step % BEAT.length : 1], x = ((t / crossing) % 1) * 720 - 40;
    blit(ctx, fetch('bird', 'raven', up, () => lib.renderBird(up), [28, 24, 14, 12]), Math.round(x * 2) / 2, Math.round((height + Math.sin(t * 0.35 + behind) * 7) * 2) / 2);
  }
}
export const getLogo = () => fetch('logo', 'logo', '', () => lib.renderLogo(), [380, 154, 190, 0]);
/** `title`, `title_empty`, `camp`, or a terrain id with an optional time: `forest_night`. Anything else is the empty title scene. */
const checkBackground = (id) => { if (!lib.hasBackground(id)) warnOnce('background', id, 'the empty title'); };
export const getBackground = (id) => { checkBackground(id); return picture(`picture:${id}`, () => lib.renderBackground(id)); };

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
