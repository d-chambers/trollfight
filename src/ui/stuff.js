// What windows are made of: worn stone in the colour of a side, and parchment. A small tile of each is painted once and repeated.
import { DETAIL } from '../core/draw.js';

const SIZE = 256; // of a tile, in canvas pixels
/** Shades from the darkest to the lightest. */
const STUFF = {
  player: ['#1a2138', '#1f2843', '#242e4b', '#2a3553', '#33405f'],
  enemy: ['#35171a', '#401b1d', '#4b2022', '#552627', '#64302d'],
  neutral: ['#18291f', '#1d3226', '#233b2c', '#294433', '#33523d'],
  granite: ['#3b3a42', '#47464f', '#53515b', '#5f5d67', '#716f78'],
  parchment: ['#b0935f', '#c4a872', '#d2b983', '#dcc692', '#e6d3a4'],
};
/** How much of a tile shows its darker and lighter shades. */
const ROUGH = { player: 0.8, enemy: 0.8, neutral: 0.8, granite: 1.7, parchment: 1.1 };
const tiles = new Map();

function hash(x, y, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Smooth noise that repeats after `n` cells. */
function noise(x, y, n, seed) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const ease = (t) => t * t * (3 - 2 * t);
  const [u, v] = [ease(x - i), ease(y - j)];
  const at = (a, b) => hash(a % n, b % n, seed);
  const top = at(i, j) * (1 - u) + at(i + 1, j) * u;
  return top * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function paint(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(SIZE, SIZE);
  const shades = STUFF[kind].map((color) => [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16)));
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cloud = noise(x / 32, y / 32, 8, 1) * 0.5 + noise(x / 11 / 1.0667, y / 11 / 1.0667, Math.round(SIZE / 11.7337), 2) * 0.3 + noise(x / 4, y / 4, 64, 3) * 0.2;
      const pit = hash(x >> 1, y >> 1, 4) > 0.988 ? -1.1 : 0; // chips in the surface
      const tone = 2 + (cloud - 0.5) * 4 * ROUGH[kind] + pit + (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.6;
      const [r, g, b] = shades[Math.max(0, Math.min(4, Math.round(tone)))];
      image.data.set([r, g, b, 255], (y * SIZE + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Fills a box with one of `STUFF`. */
export function fill(ctx, kind, x, y, w, h) {
  if (!tiles.has(kind)) {
    const pattern = ctx.createPattern(paint(kind), 'repeat');
    pattern.setTransform(new DOMMatrix([1 / DETAIL, 0, 0, 1 / DETAIL, 0, 0]));
    tiles.set(kind, pattern);
  }
  ctx.fillStyle = tiles.get(kind);
  ctx.fillRect(x, y, w, h);
}
