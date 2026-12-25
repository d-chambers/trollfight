// Minimal PNG writer, so art can be inspected without a browser.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { Bitmap } from '../../src/art/raster.js';
import { pack } from '../../src/art/palette.js';

const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (type, data) => {
  const b = Buffer.concat([Buffer.from(type), data]), o = Buffer.alloc(data.length + 12);
  o.writeUInt32BE(data.length); b.copy(o, 4); o.writeUInt32BE(crc(b), data.length + 8);
  return o;
};
export function savePng(path, bmp) {
  const raw = Buffer.alloc((bmp.w * 4 + 1) * bmp.h), src = Buffer.from(bmp.px.buffer);
  for (let y = 0; y < bmp.h; y++) src.copy(raw, y * (bmp.w * 4 + 1) + 1, y * bmp.w * 4, (y + 1) * bmp.w * 4);
  const head = Buffer.alloc(13); head.writeUInt32BE(bmp.w); head.writeUInt32BE(bmp.h, 4); head.set([8, 6, 0, 0, 0], 8);
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
export function fill(w, h, color) { const b = new Bitmap(w, h); b.px.fill(pack(color)); return b; }
export function zoom(bmp, k) {
  const b = new Bitmap(bmp.w * k, bmp.h * k);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) b.px[y * b.w + x] = bmp.px[((y / k) | 0) * bmp.w + ((x / k) | 0)];
  return b;
}
/** Lays bitmaps out in rows on a flat ground. */
export function sheet(rows, { bg = '4a5a48', gap = 2 } = {}) {
  const w = Math.max(...rows.map((r) => r.reduce((s, b) => s + b.w + gap, gap)));
  const h = rows.reduce((s, r) => s + Math.max(0, ...r.map((b) => b.h)) + gap, gap), out = fill(w, h, bg);
  let y = gap;
  for (const r of rows) { let x = gap; for (const b of r) { out.draw(b, x, y); x += b.w + gap; } y += Math.max(0, ...r.map((b) => b.h)) + gap; }
  return out;
}
export const silhouette = (bmp) => bmp.map(() => pack('101018'));
