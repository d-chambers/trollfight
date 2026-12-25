/**
 * Draw an art frame with its anchor at (x, y), on whole pixels.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('./types.js').Frame} frame
 * @param {{flip?: boolean, alpha?: number, scale?: number}} [options]
 */
export function drawFrame(ctx, frame, x, y, { flip = false, alpha = 1, scale = 1 } = {}) {
  const { image, sx, sy, w, h, ax, ay } = frame;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(flip ? -scale : scale, scale);
  ctx.drawImage(image, sx, sy, w, h, -ax, -ay, w, h);
  ctx.restore();
}
