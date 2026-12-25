// The canvas and its scaling. The game is laid out in 640x360 logical pixels and drawn with DETAIL canvas pixels to each.
import { DETAIL } from './draw.js';

export const WIDTH = 640;
export const HEIGHT = 360;

/**
 * Where the canvas goes, in CSS pixels. Works in device pixels so that each logical pixel
 * covers a whole number of real ones even when the browser is zoomed. A window too small to show every
 * canvas pixel gets the whole picture shrunk to fit instead.
 */
export function computeLayout(windowWidth, windowHeight, ratio) {
  // The browser rounds the window size down to whole CSS pixels, so when zoomed the real one can be a little larger.
  const real = (size) => Math.ceil((size + 1) * ratio - 1e-6) - 1;
  const deviceWidth = Math.max(windowWidth * ratio, real(windowWidth));
  const deviceHeight = Math.max(windowHeight * ratio, real(windowHeight));
  const fit = Math.min(deviceWidth / WIDTH, deviceHeight / HEIGHT);
  const scale = fit >= DETAIL ? Math.floor(fit) : Math.min(windowWidth / WIDTH, windowHeight / HEIGHT) * ratio;
  return {
    scale: scale / ratio,
    left: Math.floor((deviceWidth - WIDTH * scale) / 2) / ratio,
    top: Math.floor((deviceHeight - HEIGHT * scale) / 2) / ratio,
  };
}

/** @param {HTMLCanvasElement} canvas */
export function createScreen(canvas) {
  canvas.width = WIDTH * DETAIL;
  canvas.height = HEIGHT * DETAIL;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;
  ctx.scale(DETAIL, DETAIL);
  let layout;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    layout = computeLayout(window.innerWidth, window.innerHeight, ratio);
    // Whole steps stay crisp. In between, uneven pixels would look worse than soft ones.
    const step = (layout.scale * ratio) / DETAIL;
    canvas.style.imageRendering = Math.abs(step - Math.round(step)) < 1e-6 ? 'pixelated' : 'auto';
    canvas.style.width = `${WIDTH * layout.scale}px`;
    canvas.style.height = `${HEIGHT * layout.scale}px`;
    canvas.style.left = `${layout.left}px`;
    canvas.style.top = `${layout.top}px`;
  }
  window.addEventListener('resize', resize);
  resize();

  const clamp = (value, max) => Math.max(0, Math.min(max - 1, Math.floor(value)));
  return {
    canvas,
    ctx,
    width: WIDTH,
    height: HEIGHT,
    /** Page pixels to logical pixels, kept inside the screen. */
    toLogical(pageX, pageY) {
      return {
        x: clamp((pageX - layout.left) / layout.scale, WIDTH),
        y: clamp((pageY - layout.top) / layout.scale, HEIGHT),
      };
    },
    /** Centre of a logical pixel, in page pixels. */
    toPage(x, y) {
      return { x: layout.left + (x + 0.5) * layout.scale, y: layout.top + (y + 0.5) * layout.scale };
    },
  };
}
