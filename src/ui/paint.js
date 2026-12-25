// Window frames, bars and marks drawn straight on the canvas.
import { getIcon } from '../art/index.js';
import { C, SIDE } from './theme.js';

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function outline(ctx, x, y, w, h, color) {
  rect(ctx, x, y, w, 1, color);
  rect(ctx, x, y + h - 1, w, 1, color);
  rect(ctx, x, y + 1, 1, h - 2, color);
  rect(ctx, x + w - 1, y + 1, 1, h - 2, color);
}

/** A carved wooden window with brass corners. */
export function windowFrame(ctx, x, y, w, h, { fill = C.panel, title = 0, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= 0.45;
  rect(ctx, x + 2, y + 2, w, h, '#000');
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= alpha;
  rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  ctx.globalAlpha *= 0.5;
  for (let row = y + 5; row < y + h - 3; row += 4) rect(ctx, x + 3, row, w - 6, 1, C.shade);
  ctx.restore();
  if (title) {
    rect(ctx, x + 2, y + 2, w - 4, title, C.panelLit);
    rect(ctx, x + 2, y + 2, w - 4, 1, '#50485c');
    rect(ctx, x + 2, y + title + 1, w - 4, 1, C.edge);
  }
  outline(ctx, x, y, w, h, C.ink);
  outline(ctx, x + 1, y + 1, w - 2, h - 2, C.edge);
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) {
    const px = (i, j, color) => rect(ctx, cx + i * dx, cy + j * dy, 1, 1, color);
    for (let i = 0; i < 5; i++) {
      px(i + 1, 1, C.edgeLit);
      px(1, i + 1, C.edgeLit);
    }
    px(2, 2, C.gold);
    px(3, 3, C.edge);
    px(0, 0, C.ink);
  }
}

/** A sunken area inside a window, for lists and grids. */
export function well(ctx, x, y, w, h, fill = C.shade) {
  rect(ctx, x, y, w, h, fill);
  rect(ctx, x, y, w, 1, C.ink);
  rect(ctx, x, y, 1, h, C.ink);
  rect(ctx, x, y + h - 1, w, 1, C.panelLit);
  rect(ctx, x + w - 1, y, 1, h, C.panelLit);
}

const FACE = {
  normal: { fill: '#3d2420', top: '#8b6039', low: '#1e1214' },
  primary: { fill: '#53331a', top: '#dfb554', low: '#26160f' },
  danger: { fill: '#5e1c22', top: '#cc5236', low: '#2a1016' },
  plain: { fill: C.panelUp, top: '#50485c', low: C.ink },
};

export function buttonFace(ctx, x, y, w, h, { style = 'normal', hover, down, disabled, active }) {
  const face = FACE[active ? 'primary' : style];
  rect(ctx, x, y, w, h, C.ink);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, disabled ? C.panelUp : face.fill);
  if (disabled) {
    outline(ctx, x + 1, y + 1, w - 2, h - 2, C.panelLit);
    return;
  }
  if (hover && !down) {
    ctx.save();
    ctx.globalAlpha *= 0.16;
    rect(ctx, x + 1, y + 1, w - 2, h - 2, C.gold);
    ctx.restore();
  }
  rect(ctx, x + 2, y + (down ? h - 2 : 1), w - 4, 1, face.top);
  rect(ctx, x + 1, y + (down ? 1 : h - 2), w - 2, 1, face.low);
  rect(ctx, x + 1, y + 2, 1, h - 4, face.top);
  rect(ctx, x + w - 2, y + 2, 1, h - 4, face.low);
  if (hover || active) outline(ctx, x, y, w, h, C.edgeLit);
}

/** Marching corners, so focus reads without relying on colour. */
export function focusRing(ctx, x, y, w, h, time) {
  const out = 1 + (Math.floor(time * 3) % 2);
  const [l, t, r, b] = [x - out - 1, y - out - 1, x + w + out, y + h + out];
  const size = Math.max(3, Math.min(6, w / 3, h / 3));
  for (const [cx, cy, dx, dy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
    rect(ctx, dx > 0 ? cx : cx - size + 1, cy, size, 1, '#fff');
    rect(ctx, cx, dy > 0 ? cy : cy - size + 1, 1, size, '#fff');
  }
}

export function bar(ctx, x, y, w, h, value, max, color, { back = C.ink, ghost } = {}) {
  rect(ctx, x, y, w, h, back);
  const inner = w - 2;
  const size = (v) => (max > 0 && v > 0 ? Math.max(1, Math.round((inner * Math.min(v, max)) / max)) : 0);
  if (ghost !== undefined) rect(ctx, x + 1, y + 1, size(ghost), h - 2, C.text);
  rect(ctx, x + 1, y + 1, size(value), h - 2, color);
  if (h > 4) {
    ctx.save();
    ctx.globalAlpha *= 0.3;
    rect(ctx, x + 1, y + 1, size(value), 1, '#fff');
    ctx.restore();
  }
}

/** Side badge: colour plus a shape. Pot for the Hearthfolk, crown for the Parade, dash for neutral. */
export function sideMark(ctx, side, x, y) {
  const { color, deep, mark } = SIDE[side];
  rect(ctx, x, y, 9, 9, C.ink);
  rect(ctx, x + 1, y + 1, 7, 7, deep);
  const dots = {
    pot: ['.......', '.#####.', '#.....#', '#######', '.#####.', '.#####.', '..###..'],
    crown: ['.......', '#..#..#', '##.#.##', '#######', '#######', '#######', '.......'],
    dash: ['.......', '.......', '.......', '.#####.', '.......', '.......', '.......'],
  }[mark];
  dots.forEach((line, j) => [...line].forEach((c, i) => c === '#' && rect(ctx, x + 1 + i, y + 1 + j, 1, 1, mark === 'dash' ? C.text : color)));
}

/** An icon scaled down or up to a whole factor inside a square. */
export function icon(ctx, id, x, y, size = 16, alpha = 1) {
  const frame = getIcon(id);
  const biggest = Math.max(frame.w, frame.h);
  const scale = biggest <= size ? Math.floor(size / biggest) : size / biggest;
  const w = Math.round(frame.w * scale);
  const h = Math.round(frame.h * scale);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.w, frame.h, Math.round(x + (size - w) / 2), Math.round(y + (size - h) / 2), w, h);
  ctx.restore();
}

/** Any art frame centred in a box and clipped to it. */
export function frameIn(ctx, frame, x, y, w, h, { scale = 1, flip = false, alpha = 1 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(x + w / 2), Math.round(y + h / 2));
  ctx.scale(flip ? -scale : scale, scale);
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.w, frame.h, -Math.round(frame.w / 2), -Math.round(frame.h / 2), frame.w, frame.h);
  ctx.restore();
}

export function dim(ctx, alpha = 0.6) {
  ctx.save();
  ctx.globalAlpha = alpha;
  rect(ctx, 0, 0, 640, 360, '#05030a');
  ctx.restore();
}
