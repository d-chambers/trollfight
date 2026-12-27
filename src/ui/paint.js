// Window frames, buttons, bars and marks, drawn straight on the canvas. Half a logical pixel is one canvas pixel.
import { getIcon } from '../art/index.js';
import { blit, snap } from '../core/draw.js';
import { drawLine, textWidth } from './text.js';
import { C, SIDE } from './theme.js';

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

/** A data window: solid colour in a thick gold frame with square corners. `title` is the height of its heading. */
export function windowFrame(ctx, x, y, w, h, { side = 'player', title = 0 } = {}) {
  const { panel, up } = SIDE[side];
  rect(ctx, x + 3, y + 3, w, h, 'rgba(4,6,16,0.5)');
  rect(ctx, x, y, w, h, C.ink);
  outline(ctx, x + 0.5, y + 0.5, w - 1, h - 1, C.edgeDark, 3.5);
  outline(ctx, x + 1, y + 1, w - 2, h - 2, C.edge, 2.5);
  outline(ctx, x + 1.5, y + 1.5, w - 3, h - 3, C.edgeLit, 1);
  outline(ctx, x + 3.5, y + 3.5, w - 7, h - 7, C.ink, 0.5);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, panel);
  if (title) {
    rect(ctx, x + 4, y + 4, w - 8, title, up);
    rect(ctx, x + 4, y + 4 + title, w - 8, 0.5, C.edgeLit);
    rect(ctx, x + 4, y + 4.5 + title, w - 8, 0.5, C.ink);
  }
  for (const [cx, cy] of [[x, y], [x + w - 5, y], [x, y + h - 5], [x + w - 5, y + h - 5]]) {
    rect(ctx, cx, cy, 5, 5, C.ink);
    rect(ctx, cx + 0.5, cy + 0.5, 4, 4, C.edge);
    rect(ctx, cx + 1, cy + 1, 2.5, 2.5, C.edgeLit);
    rect(ctx, cx + 1, cy + 1, 1, 1, '#fff4c8');
  }
}

/** A speech window: a thin double white line round a see-through dark blue. */
export function speechFrame(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, 'rgba(12,20,58,0.86)');
  outline(ctx, x, y, w, h, C.ink, 0.5);
  outline(ctx, x + 1, y + 1, w - 2, h - 2, '#eef2ff');
  outline(ctx, x + 3, y + 3, w - 6, h - 6, 'rgba(226,234,255,0.75)', 0.5);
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
  ctx.fillStyle = '#fdfcf4';
  ctx.fill();
  ctx.restore();
  drawLine(ctx, text, left + w / 2, (below ? y + 8 : top) + 6, { color: '#1a1c34', align: 'center' });
}

/** A sunken area inside a window, for lists and grids. */
export function well(ctx, x, y, w, h, fill = C.shade) {
  rect(ctx, x, y, w, h, fill);
  outline(ctx, x, y, w, h, C.ink, 0.5);
  rect(ctx, x, y + h - 0.5, w, 0.5, 'rgba(255,255,255,0.25)');
}

const FACE = {
  normal: { fill: '#1d2f6c', top: '#7d9ae4', low: '#0e1838' },
  primary: { fill: '#8c5a18', top: '#ffdd88', low: '#40260a' },
  danger: { fill: '#842a26', top: '#f08a70', low: '#3c1014' },
  plain: { fill: '#22377a', top: '#5c7ccc', low: '#111c42' },
};

export function buttonFace(ctx, x, y, w, h, { style = 'normal', hover, down, disabled, active }) {
  const face = FACE[active ? 'primary' : style];
  rect(ctx, x, y, w, h, C.ink);
  if (disabled) {
    rect(ctx, x + 1, y + 1, w - 2, h - 2, '#283764');
    return;
  }
  rect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, face.fill);
  if (hover && !down) rect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 'rgba(255,226,140,0.2)');
  rect(ctx, x + 0.5, y + (down ? h - 1.5 : 0.5), w - 1, 1, face.top);
  rect(ctx, x + 0.5, y + (down ? 0.5 : h - 1.5), w - 1, 1, face.low);
  rect(ctx, x + 0.5, y + 1, 0.5, h - 2, face.top);
  rect(ctx, x + w - 1, y + 1, 0.5, h - 2, face.low);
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
  rect(ctx, x + 0.5, y + 0.5, size(value), 0.5, 'rgba(255,255,255,0.45)');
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
