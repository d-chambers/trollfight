// Lays pictures over each other without a browser.
import { pack } from '../../src/art/palette.js';
export function over(dst, src, x, y) { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const c = src.px[j * src.w + i], a = c >>> 24; if (!a) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue; const k = Y * dst.w + X; if (a === 255) { dst.px[k] = c; continue; } const d = dst.px[k], m = (s) => Math.round((((c >>> s) & 255) * a + ((d >>> s) & 255) * (255 - a)) / 255); dst.px[k] = ((255 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0; } return dst; }
export function multiply(dst, rgb) { const [r, g, b] = rgb.match(/\d+/g).map(Number); for (let i = 0; i < dst.px.length; i++) { const c = dst.px[i]; dst.px[i] = ((255 << 24) | ((((c >> 16) & 255) * b / 255) << 16) | ((((c >> 8) & 255) * g / 255) << 8) | ((c & 255) * r / 255)) >>> 0; } return dst; }
export { pack };
