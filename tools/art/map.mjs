// A real map drawn without a browser: node tools/art/map.mjs map1 [x y w h zoom] (in tiles).
import { savePng, zoom, fill } from './png.js';
import { renderTile, tileEdges } from '../../src/art/tiles.js';
import { renderIcon } from '../../src/art/library.js';
import { content } from '../../src/data/index.js';
const [id = 'map1', x0 = 0, y0 = 0, w, h, k = 2] = process.argv.slice(2), def = content.maps[id], names = Object.fromEntries(Object.values(content.terrain).map((t) => [t.char, t.id]));
const out = fill(def.width * 16, def.height * 16, '000000'), at = (x, y) => names[def.terrain[y]?.[x]], over = (x, y) => def.overlay[y]?.[x] ?? '.', site = new Set(def.sites.map((s) => `${s.x},${s.y}`));
const variant = (x, y) => (((x * 73856093) ^ (y * 19349663) ^ ((x + y) * 83492791)) >>> 3) % 16;
for (let y = 0; y < def.height; y++) for (let x = 0; x < def.width; x++) out.draw(renderTile(at(x, y), { theme: def.theme, variant: variant(x, y), ...tileEdges(at(x, y), (i, j) => at(x + i, y + j)) }).bmp, x * 16, y * 16);
for (let y = 0; y < def.height; y++) for (let x = 0; x < def.width; x++) { const c = over(x, y), on = (i, j) => over(x + i, y + j) !== '.' || site.has(`${x + i},${y + j}`); if (c !== '.') out.draw(renderTile(c === '=' ? 'bridge' : 'road', { theme: def.theme, variant: variant(x, y), mask: on(0, -1) | (on(1, 0) << 1) | (on(0, 1) << 2) | (on(-1, 0) << 3) }).bmp, x * 16, y * 16); }
for (const s of def.sites) { const b = renderIcon(`site_${s.type}_${s.owner || 'neutral'}`)?.bmp || renderIcon(`site_${s.type}`).bmp; out.draw(b, s.x * 16 + 8 - (b.w >> 1), s.y * 16 + 17 - b.h); }
console.log(def.width, def.height, def.sites.map((s) => `${s.id}@${s.x},${s.y}`).join(' '));
savePng('.scratch/art/map.png', zoom(out.crop(x0 * 16, y0 * 16, (w || def.width) * 16, (h || def.height) * 16), +k));
