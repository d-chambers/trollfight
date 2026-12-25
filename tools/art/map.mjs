// A real map drawn without a browser: node tools/art/map.mjs map1 [x y w h zoom] (in tiles).
import { savePng, zoom, fill } from './png.js';
import { renderTile, tileEdges } from '../../src/art/tiles.js';
import { planScenery, renderScenery } from '../../src/art/scenery.js';
import { renderIcon } from '../../src/art/library.js';
import { content } from '../../src/data/index.js';
const [id = 'map1', x0 = 0, y0 = 0, w, h, k = 2] = process.argv.slice(2), def = content.maps[id], names = Object.fromEntries(Object.values(content.terrain).map((t) => [t.char, t.id]));
const out = fill(def.width * 16, def.height * 16, '000000'), at = (x, y) => names[def.terrain[y]?.[x]], over = (x, y) => def.overlay[y]?.[x] ?? '.', site = new Set(def.sites.map((s) => `${s.x},${s.y}`));
const variant = (x, y) => (((x * 73856093) ^ (y * 19349663) ^ ((x + y) * 83492791)) >>> 3) % 48;
for (let y = 0; y < def.height; y++) for (let x = 0; x < def.width; x++) out.draw(renderTile(at(x, y), { theme: def.theme, variant: variant(x, y), ...tileEdges(at(x, y), (i, j) => at(x + i, y + j)) }).bmp, x * 16, y * 16);
for (let y = 0; y < def.height; y++) for (let x = 0; x < def.width; x++) { const c = over(x, y), on = (i, j) => over(x + i, y + j) !== '.' || site.has(`${x + i},${y + j}`); if (c !== '.') out.draw(renderTile(c === '=' ? 'bridge' : 'road', { theme: def.theme, variant: variant(x, y), mask: on(0, -1) | (on(1, 0) << 1) | (on(0, 1) << 2) | (on(-1, 0) << 3) }).bmp, x * 16, y * 16); }
const t0 = performance.now(), plan = planScenery({ theme: def.theme, width: def.width, height: def.height, idAt: at, busy: (x, y) => over(x, y) !== '.' || site.has(`${x},${y}`) || site.has(`${x},${y + 1}`) || site.has(`${x},${y - 1}`) });
for (const { id: k, x, y } of plan) { const f = renderScenery(k); blend(f.bmp, x - f.ax, y - f.ay); }
console.log(plan.length, 'pieces', Math.round(performance.now() - t0), 'ms');
for (const s of def.sites) { const b = renderIcon(`site_${s.type}_${s.owner || 'neutral'}`)?.bmp || renderIcon(`site_${s.type}`).bmp; out.draw(b, s.x * 16 + 8 - (b.w >> 1), s.y * 16 + 17 - b.h); }
console.log(def.width, def.height, def.sites.map((s) => `${s.id}@${s.x},${s.y}`).join(' '));
savePng('.scratch/art/map.png', zoom(out.crop(x0 * 16, y0 * 16, (w || def.width) * 16, (h || def.height) * 16), +k));

/** Like the canvas: see-through pixels darken what is under them. */
function blend(b, x0, y0) {
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const c = b.px[y * b.w + x] >>> 0, a = (c >>> 24) / 255, X = x + x0, Y = y + y0; if (!a || X < 0 || Y < 0 || X >= out.w || Y >= out.h) continue;
    const u = out.px[Y * out.w + X] >>> 0, mix = (s) => Math.round(((c >>> s) & 255) * a + ((u >>> s) & 255) * (1 - a)) << s; out.px[Y * out.w + X] = (0xff000000 | mix(16) | mix(8) | mix(0)) >>> 0;
  }
}
