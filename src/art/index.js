// Public art interface. Images are generated on first use, kept on their own canvas and reused.
import { Bitmap } from './raster.js';
import { pack } from './palette.js';
import { FONTS, lineWidth, wrap, renderLine } from './font.js';
import * as lib from './library.js';

const cache = new Map(), warned = new Set();
const newCanvas = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function toFrame({ bmp, ax = 0, ay = 0 }) {
  const image = newCanvas(bmp.w, bmp.h), data = new ImageData(bmp.w, bmp.h);
  new Uint32Array(data.data.buffer).set(bmp.px);
  image.getContext('2d').putImageData(data, 0, 0);
  return { image, sx: 0, sy: 0, w: bmp.w, h: bmp.h, ax, ay };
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

let ready = null;
/** Draws the pictures the first scenes need. Everything else is made on first use, in a few milliseconds each. */
export function initArt() {
  ready ||= new Promise((resolve) => { setTimeout(resolve, 0); }).then(() => { measureText('ready'); });
  return ready;
}
export function getSprite(id, o = {}) {
  const { palette = 'hearth', anim = 'idle', frame, facing = 'right', size = 'battle' } = o;
  const shown = id?.startsWith?.('fx_') ? frame : lib.spriteFrame(anim, frame);
  return fetch('sprite', id, `${palette}:${anim}:${shown}:${facing}:${size}`, () => (id?.startsWith?.('fx_') ? lib.renderEffect?.(id, frame) : lib.renderSprite(id, o)), size === 'map' ? [16, 24, 8, 23] : [32, 40, 16, 39]);
}
export { lookOf } from './people.js';
export function getAnim(id, anim) { return lib.animOf(id, anim); }
export { tileEdges } from './tiles.js';
export function getTile(id, { theme = 'marsh', variant = 0, mask = 15, same = mask, frame = 0 } = {}) {
  return fetch('tile', id, `${theme}:${variant}:${mask}:${same}:${frame}`, () => lib.renderTile?.(id, { theme, variant, mask, same, frame }), [16, 16, 0, 0]);
}
/**
 * Tree clumps, long hills and landmarks to draw over a finished ground, in order: [{ frame, x, y }] in map pixels.
 * `idAt(x, y)` is a tile's terrain id; `busy(x, y)` is true where there is a road, a bridge or a site.
 */
export function getScenery({ theme, width, height, idAt, busy }) {
  return lib.planScenery({ theme, width, height, idAt, busy }).map(({ id, x, y }) => ({ frame: fetch('scenery', id, '', () => lib.renderScenery(id), [16, 16, 8, 15]), x, y }));
}
export function getPortrait(id, { palette = 'hearth', mood = 'neutral' } = {}) {
  return fetch('portrait', id, `${palette}:${mood}`, () => lib.renderPortrait?.(id, { palette, mood }), [64, 64, 0, 0]);
}
export function getIcon(id) { return fetch('icon', id, '', () => lib.renderIcon?.(id), [16, 16, 0, 0]); }
export function getBackground(id) { return fetch('background', id, '', () => lib.renderBackground?.(id), [640, 360, 0, 0]); }

const text = new Map();
function lineImage(font, line, color, shade) {
  const k = `${font}|${color}|${shade || ''}|${line}`; let hit = text.get(k);
  if (hit) { text.delete(k); text.set(k, hit); return hit; }
  if (text.size > 1200) for (const old of text.keys()) { text.delete(old); if (text.size < 900) break; }
  hit = toFrame({ bmp: renderLine(font, line, color, shade) });
  text.set(k, hit);
  return hit;
}
/** align is relative to x. shadow is true or a colour; shade tints the lower half of large headings. */
export function drawText(ctx, value, x, y, { font = 'body', color = '#f5eed0', align = 'left', shadow = false, maxWidth = 0, shade = null } = {}) {
  const f = FONTS[font] || FONTS.body;
  let ly = Math.round(y);
  for (const line of wrap(font, value, maxWidth)) {
    if (line) {
      const lx = Math.round(align === 'center' ? x - lineWidth(f, line) / 2 : align === 'right' ? x - lineWidth(f, line) : x);
      if (shadow) { const s = lineImage(font, line, shadow === true ? '#0d0a14' : shadow), d = font === 'title' ? 2 : 1; ctx.drawImage(s.image, lx + d, ly + d); }
      ctx.drawImage(lineImage(font, line, color, shade).image, lx, ly);
    }
    ly += f.line;
  }
}
export function measureText(value, { font = 'body', maxWidth = 0 } = {}) {
  const f = FONTS[font] || FONTS.body, lines = wrap(font, value, maxWidth);
  return { width: Math.max(0, ...lines.map((l) => lineWidth(f, l))), height: lines.length * f.line };
}

const SKY = [[0, '5b6db0'], [5, '6a78b8'], [6.5, 'd9a58c'], [8, 'fff3e0'], [9, 'ffffff'], [16, 'ffffff'], [18, 'ffc08a'], [19.5, 'a87ca8'], [21, '5b6db0'], [24, '5b6db0']];
/** Colour to lay over the map with globalCompositeOperation 'multiply', so day, dusk and night share one tile set. */
export function skyTint(hour) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (SKY[i][0] < h) i++;
  const [h0, a] = SKY[i - 1], [h1, b] = SKY[i], t = (h - h0) / (h1 - h0), ch = (c, k) => parseInt(c.slice(k, k + 2), 16);
  return `rgb(${[0, 2, 4].map((k) => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * t)).join(',')})`;
}
