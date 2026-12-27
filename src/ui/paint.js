// Window frames, buttons, bars and marks, drawn straight on the canvas. Half a logical pixel is one canvas pixel.
import { getIcon } from '../art/index.js';
import { blit, snap } from '../core/draw.js';
import { fill } from './stuff.js';
import { drawLine, textWidth } from './text.js';
import { C } from './theme.js';

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(snap(x), snap(y), snap(w), snap(h));
}

export function outline(ctx, x, y, w, h, color, thick = 1) {
  rect(ctx, x, y, w, thick, color);
  rect(ctx, x, y + h - thick, w, thick, color);
  rect(ctx, x, y + thick, thick, h - 2 * thick, color);
  rect(ctx, x + w - thick, y + thick, thick, h - 2 * thick, color);
}

/** Runs `draw` with the canvas partly see-through. */
export function faded(ctx, alpha, draw) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  draw();
  ctx.restore();
}

/** Light from the upper left on a raised slab, or on a sunken one. */
function bevel(ctx, x, y, w, h, thick, { sunk = false, light = 0.22, dark = 0.45 } = {}) {
  const [a, b] = [`rgba(255,244,214,${light})`, `rgba(0,0,6,${dark})`];
  rect(ctx, x, y, w, thick, sunk ? b : a);
  rect(ctx, x, y + thick, thick, h - thick, sunk ? b : a);
  rect(ctx, x + thick, y + h - thick, w - thick, thick, sunk ? a : b);
  rect(ctx, x + w - thick, y + thick, thick, h - 2 * thick, sunk ? a : b);
}

/** A data window: a slab of dark stone let into a carved granite frame with bronze corners. `title` is the height of its heading. */
export function windowFrame(ctx, x, y, w, h, { side = 'player', title = 0 } = {}) {
  [x, y, w, h] = [snap(x), snap(y), snap(w), snap(h)];
  rect(ctx, x + 3, y + 3, w, h, 'rgba(4,5,12,0.45)');
  rect(ctx, x, y, w, h, C.ink);
  fill(ctx, 'granite', x + 0.5, y + 0.5, w - 1, h - 1);
  bevel(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 0.5, { light: 0.5 });
  outline(ctx, x + 3, y + 3, w - 6, h - 6, C.edgeDark, 1);
  outline(ctx, x + 3, y + 3, w - 6, h - 6, C.edge, 0.5);
  fill(ctx, side, x + 4, y + 4, w - 8, h - 8);
  bevel(ctx, x + 4, y + 4, w - 8, h - 8, 0.5, { sunk: true, light: 0.12, dark: 0.7 });
  if (title) {
    rect(ctx, x + 4.5, y + 4.5, w - 9, title - 0.5, 'rgba(0,0,8,0.3)');
    rect(ctx, x + 4, y + 4 + title, w - 8, 0.5, C.ink);
    rect(ctx, x + 4, y + 4.5 + title, w - 8, 0.5, C.edge);
  }
  // Corner plates, each with a rivet.
  for (const [cx, cy] of [[x, y], [x + w - 6, y], [x, y + h - 6], [x + w - 6, y + h - 6]]) {
    rect(ctx, cx, cy, 6, 6, C.ink);
    rect(ctx, cx + 0.5, cy + 0.5, 5, 5, C.edge);
    bevel(ctx, cx + 0.5, cy + 0.5, 5, 5, 0.5, { light: 0.45 });
    rect(ctx, cx + 2, cy + 2, 2, 2, C.edgeDark);
    rect(ctx, cx + 2, cy + 2, 1, 1, C.edgeLit);
  }
}

/** A speech window: the picture shows dimly through dark glass, in a thin double line of pale bronze. */
export function speechFrame(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, 'rgba(14,16,30,0.88)');
  outline(ctx, x, y, w, h, C.ink, 0.5);
  outline(ctx, x + 1, y + 1, w - 2, h - 2, '#d9cfae');
  outline(ctx, x + 3, y + 3, w - 6, h - 6, 'rgba(217,207,174,0.5)', 0.5);
}

/** A strip of parchment with worn ends, for names of places and headings; write on it in `INK`. */
export const INK = '#33200e';
export function parchment(ctx, x, y, w, h) {
  [x, y, w, h] = [snap(x), snap(y), snap(w), snap(h)];
  rect(ctx, x + 2, y + 2, w, h, 'rgba(4,5,12,0.4)');
  const worn = (row) => [0, 1, 0.5, 1.5, 0.5, 0, 1, 0.5][(row * 5 + 3) % 8];
  for (let i = 0; i * 2 < h; i++) rect(ctx, x + worn(i) - 0.5, y + i * 2, w - worn(i) - worn(i + 3) + 1, Math.min(2, h - i * 2), '#4a3318');
  for (let i = 0; i * 2 < h - 1; i++) fill(ctx, 'parchment', x + worn(i), y + 0.5 + i * 2, w - worn(i) - worn(i + 3), Math.min(2, h - 1 - i * 2));
  rect(ctx, x + 2, y + h - 2, w - 4, 1, 'rgba(90,58,20,0.35)');
}

/** A white balloon with a jagged edge, for something shouted. `x` is its middle and `y` the tip that points down, or up when it hangs `below`. `left` is its left edge. */
export function balloon(ctx, text, x, y, { left, below = false }) {
  const w = textWidth(text, 'body') + 22;
  const h = 24;
  const top = y - h - 8;
  const shape = (grow) => {
    ctx.beginPath();
    const n = Math.max(6, Math.round(w / 12));
    const at = (i, px, py) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
    let k = 0;
    for (let i = 0; i <= n; i++) at(k++, left - grow + ((w + 2 * grow) * i) / n, top - grow + (i % 2 ? 3 : 0));
    for (let i = 1; i <= 3; i++) at(k++, left + w + grow - (i % 2 ? 3 : 0), top - grow + ((h + 2 * grow) * i) / 3);
    const tip = Math.max(left + 14, Math.min(left + w - 14, x));
    let pointed = false;
    for (let i = n - 1; i >= 0; i--) {
      const px = left - grow + ((w + 2 * grow) * i) / n;
      if (!pointed && px < tip) {
        ctx.lineTo(tip + 5 + grow, top + h + grow - 2);
        ctx.lineTo(tip, top + h + 8 + grow * 1.6);
        ctx.lineTo(tip - 4 - grow, top + h + grow - 2);
        pointed = true;
      }
      ctx.lineTo(px, top + h + grow - (i % 2 ? 3 : 0));
    }
    for (let i = 2; i >= 1; i--) ctx.lineTo(left - grow + (i % 2 ? 3 : 0), top - grow + ((h + 2 * grow) * i) / 3);
    ctx.closePath();
  };
  ctx.save();
  if (below) {
    ctx.translate(0, y * 2);
    ctx.scale(1, -1);
  }
  shape(1);
  ctx.fillStyle = C.ink;
  ctx.fill();
  shape(0);
  ctx.fillStyle = '#f6eed6';
  ctx.fill();
  ctx.restore();
  drawLine(ctx, text, left + w / 2, (below ? y + 8 : top) + 6, { color: INK, align: 'center' });
}

/** A sunken area inside a window, for lists and grids. */
export function well(ctx, x, y, w, h, color = C.shade) {
  rect(ctx, x, y, w, h, color);
  bevel(ctx, x, y, w, h, 0.5, { sunk: true, light: 0.2, dark: 0.8 });
}

/** Tints over worn stone. */
const FACE = {
  normal: 'rgba(24,32,62,0.35)',
  primary: 'rgba(132,88,24,0.72)',
  danger: 'rgba(140,34,26,0.66)',
  plain: 'rgba(16,22,44,0.55)',
};

export function buttonFace(ctx, x, y, w, h, { style = 'normal', hover, down, disabled, active }) {
  rect(ctx, x, y, w, h, C.ink);
  fill(ctx, 'player', x + 0.5, y + 0.5, w - 1, h - 1);
  if (disabled) {
    rect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 'rgba(10,12,24,0.45)');
    return;
  }
  rect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, FACE[active ? 'primary' : style]);
  if (hover && !down) rect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 'rgba(255,226,150,0.16)');
  bevel(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 1, { sunk: down, light: style === 'primary' || active ? 0.42 : 0.26, dark: 0.5 });
  if (hover || active) outline(ctx, x, y, w, h, C.edgeLit, active ? 1 : 0.5);
}

/** Moving corners, so that focus shows without colour. */
export function focusRing(ctx, x, y, w, h, time) {
  const out = 1 + (Math.floor(time * 3) % 2);
  const [l, t, r, b] = [x - out - 1, y - out - 1, x + w + out, y + h + out];
  const size = Math.max(3, Math.min(6, w / 3, h / 3));
  for (const [cx, cy, dx, dy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
    rect(ctx, dx > 0 ? cx : cx - size + 1, cy, size, 1, '#ffffff');
    rect(ctx, cx, dy > 0 ? cy : cy - size + 1, 1, size, '#ffffff');
  }
}

/** `ghost` is an older value, shown pale behind the new one. */
export function bar(ctx, x, y, w, h, value, max, color, { ghost } = {}) {
  rect(ctx, x, y, w, h, C.ink);
  const size = (v) => (max > 0 && v > 0 ? Math.max(1, ((w - 1) * Math.min(v, max)) / max) : 0);
  if (ghost !== undefined) rect(ctx, x + 0.5, y + 0.5, size(ghost), h - 1, '#ffffff');
  rect(ctx, x + 0.5, y + 0.5, size(value), h - 1, color);
  rect(ctx, x + 0.5, y + 0.5, size(value), 0.5, 'rgba(255,255,255,0.35)');
}

/** An icon inside a square; `size` 16 is its own. */
export function icon(ctx, id, x, y, size = 16, alpha = 1, options = {}) {
  const frame = getIcon(id, options);
  const scale = Math.min(size / frame.w, size / frame.h);
  faded(ctx, alpha, () => blit(ctx, frame, snap(x + (size - frame.w * scale) / 2), snap(y + (size - frame.h * scale) / 2), frame.w * scale, frame.h * scale));
}

/** The icon of an item; one without a drawing shows its kind. @param {import('../core/types.js').ItemDef} item */
export const itemIcon = (ctx, item, x, y, size = 16, alpha = 1) => icon(ctx, item.id, x, y, size, alpha, { kind: item.kind ?? item.type });

/** One line of text in a dark outline, to be read on any picture. */
export function outlined(ctx, text, x, y, options = {}) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) drawLine(ctx, text, x + dx, y + dy, { ...options, color: C.ink });
  drawLine(ctx, text, x, y, { color: '#ffffff', ...options });
}

export function dim(ctx, alpha = 0.55) {
  rect(ctx, 0, 0, 640, 360, `rgba(5,7,20,${alpha})`);
}
