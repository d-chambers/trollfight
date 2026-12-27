// Draws docs/logo.png for the README and .scratch/art/title.png: node tools/art/logo.mjs
import { savePng } from './png.js';
import { over } from './compose.js';
import { renderTitle, renderLogo } from '../../src/art/title.js';
const t = performance.now(), scr = renderTitle().bmp; console.log('title', Math.round(performance.now() - t), 'ms'); const logo = renderLogo(); over(scr, logo.bmp, 60, 8); savePng('.scratch/art/title.png', scr);
const out = scr.crop(0, 0, 1280, 480), R = 28; for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) { const i = Math.max(R - x, x - (out.w - 1 - R), 0), j = Math.max(R - y, y - (out.h - 1 - R), 0); if (i * i + j * j > R * R) out.set(x, y, 0); } savePng('docs/logo.png', out);
