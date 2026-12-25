// Draws docs/logo.png for the README: node tools/art/logo.mjs
import { Bitmap, hash2 } from '../../src/art/raster.js';
import { renderBackground } from '../../src/art/library.js';
import { renderLine } from '../../src/art/font.js';
import { pack } from '../../src/art/palette.js';
import { savePng, zoom } from './png.js';

const W = 640, H = 236; // Of the lettering, in blocks of 2x2 image pixels.
const FOLK = ['2c4030', '48653a', '73893f', 'a2ab4f', 'e9b949', 'f7e08c'], PARADE = ['41435a', '6d7089', '9c9eae', 'cbc8c6', 'f4eeda', 'ffffff'];
const LETTERS = ['T', 'R', 'O', 'L', 'L', 'F', 'I', 'G', 'H', 'T'], WIDE = { I: 40 }, GAP = 4, BASE = 104;
const face = new Array(W * H).fill(null), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : face[y * W + x]);

const wide = (ch) => WIDE[ch] ?? 58, total = LETTERS.reduce((sum, ch) => sum + wide(ch) + GAP, -GAP);
let left = (W - total) >> 1;
LETTERS.forEach((ch, n) => {
  const glyph = renderLine('title', ch, '#ffffff', null, 8), used = [...glyph.px.keys()].filter((i) => glyph.px[i]);
  const xs = used.map((i) => i % glyph.w), ys = used.map((i) => (i / glyph.w) | 0), x0 = Math.min(...xs), y0 = Math.min(...ys), gw = Math.max(...xs) - x0 + 1, gh = Math.max(...ys) - y0 + 1;
  for (let i = 0; i < wide(ch); i++) {
    // Taller towards the ends, like a bridge seen from below.
    const tall = Math.round(66 + 24 * ((left + i - W / 2) / (total / 2)) ** 2);
    for (let j = 0; j < tall; j++) {
      if (glyph.px[(y0 + Math.floor((j / tall) * gh)) * glyph.w + x0 + Math.floor((i / wide(ch)) * gw)]) face[(BASE - tall + j) * W + left + i] = { ramp: n < 5 ? FOLK : PARADE, up: j / tall };
    }
  }
  if (ch === 'I') candle(left + wide(ch) / 2);
  left += wide(ch) + GAP;
});

/** A candle in place of the letter. */
function candle(cx) {
  for (let y = 0; y < H; y++) for (let x = cx - 30; x < cx + 30; x++) if (at(x, y)?.ramp === PARADE && Math.abs(x - cx) <= 20) face[y * W + x] = null;
  const drip = [6, 2, 0, 3, 9, 14, 8, 2, 0, 0, 2, 5, 11, 17, 10, 4];
  for (let y = 42; y < BASE; y++) for (let x = -13; x <= 13; x++) {
    const foot = y >= BASE - 8 ? 19 : 0, body = Math.abs(x) <= 10 || (Math.abs(x) <= 12 && y < 50 + drip[(x + 13) % 16]);
    if (body && y > 41 + (Math.abs(x) > 8 ? 2 : 0)) face[y * W + cx + x] = { ramp: PARADE, up: (x + 13) / 26 };
    if (foot) for (let k = -foot; k <= foot; k++) face[y * W + cx + k] = { ramp: FOLK.with(0, '7a4a1e').with(1, 'a86a26').with(2, 'c98a2e').with(3, 'e9b949'), up: 0.15 + (y - BASE + 8) / 12 };
  }
  for (let y = 36; y < 42; y++) for (const x of [0, 1]) face[y * W + cx + x] = { flat: '3a2a20' };
  for (let y = 10; y < 40; y++) for (let x = -9; x <= 9; x++) {
    const t = (y - 10) / 30, r = 8.5 * Math.sin(Math.PI * t ** 1.7) + 0.4, bend = Math.sin(t * 5) * 1.6 * (1 - t), d = Math.abs(x - bend) / r;
    if (d < 1) face[y * W + cx + x] = { flat: d < 0.42 && t > 0.45 ? 'fffbe0' : d < 0.72 && t > 0.25 ? 'ffd75e' : 'f08a24' };
  }
}

const top = new Bitmap(W, H), ink = pack('0d0a14');
const put = (x, y, color) => top.set(x, y, color);
const DEEP = 6;
// Behind: a heavy outline, then the sides of the letters going down.
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) for (let j = -3; j <= DEEP + 3; j++) for (let i = -3; i <= 3; i++) if (Math.abs(i) + Math.max(0, -j, j - DEEP) <= 4) put(x + i, y + j, ink);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)?.ramp) for (let j = 1; j <= DEEP; j++) put(x, y + j, pack(at(x, y).ramp[j > 3 ? 0 : 1]));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const p = at(x, y); if (!p) continue;
  if (p.flat) { put(x, y, pack(p.flat)); continue; }
  const lit = !at(x, y - 1) || !at(x, y - 2) || !at(x - 1, y), dark = !at(x, y + 1) || !at(x, y + 2) || !at(x + 1, y);
  const shade = 4.6 - p.up * 2.4 + (((x + y) & 1) - 0.5) * 0.5 + (hash2(x >> 1, y >> 1, 9) > 0.93 ? -1 : 0);
  put(x, y, pack(p.ramp[Math.max(1, Math.min(5, lit ? 5 : dark ? 1 : Math.round(shade)))]));
}
// Moss hangs from the folk's letters.
for (let x = 0; x < W; x++) for (let y = 1; y < BASE; y++) {
  if (at(x, y)?.ramp !== FOLK || at(x, y - 1) || Math.abs(x - W / 2) < 18) continue;
  const long = Math.floor(hash2(x >> 2, y >> 3, 3) * 9 + hash2(x, y >> 3, 4) * 3) - 4;
  for (let j = -1; j < long; j++) if (j < 0 || at(x, y + j)) put(x, y + j, pack(j < 0 ? 'a2ab4f' : j < long - 2 ? '73893f' : '48653a'));
}

const out = new Bitmap(1280, 480, 2);
out.draw(renderBackground('title').bmp, 0, 0, 0, 0, 1280, 480);
out.draw(zoom(top, 2), 0, 8);
const words = renderLine('title', 'Parade of the White King', '#f4eeda', null, 2), ribbon = new Bitmap(words.w, words.h); ribbon.px.set(words.px);
const rw = words.w + 56, rx = (1280 - rw) >> 1, ry = 246;
for (let y = 0; y < 60; y++) for (let x = 0; x < rw; x++) out.set(rx + x, ry + y, pack(y < 4 || y >= 56 ? '0d0a14' : y < 8 || y >= 52 ? 'e9b949' : '1d1826'));
out.draw(ribbon, rx + 28, ry + 12);
// Rounded corners, so that it sits well on a light or a dark page.
const R = 28;
for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
  const i = Math.max(R - x, x - (out.w - 1 - R), 0), j = Math.max(R - y, y - (out.h - 1 - R), 0);
  if (i * i + j * j > R * R) out.set(x, y, 0);
}
savePng('docs/logo.png', out);
