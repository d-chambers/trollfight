/** Image pixels per logical pixel, each way: the canvas, the pictures and the text are all this much finer than the layout. */
export const DETAIL = 2;
/** The nearest place, in logical pixels, that falls on a canvas pixel. */
export const snap = (value) => Math.round(value * DETAIL) / DETAIL;

/**
 * Draw an art frame's whole picture into a box, in logical pixels.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('./types.js').Frame} frame
 */
export function blit(ctx, { image, sx, sy, sw, sh, w, h }, x, y, width = w, height = h) {
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

/**
 * Draw an art frame with its anchor at (x, y), on whole canvas pixels.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('./types.js').Frame} frame
 * @param {{flip?: boolean, alpha?: number, scale?: number}} [options]
 */
export function drawFrame(ctx, frame, x, y, { flip = false, alpha = 1, scale = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(snap(x), snap(y));
  ctx.scale(flip ? -scale : scale, scale);
  blit(ctx, frame, -frame.ax, -frame.ay);
  ctx.restore();
}
