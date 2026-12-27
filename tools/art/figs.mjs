// node tools/art/figs.mjs <out> <ids> [zoom] [views]: figures without a browser. Views: line, anims, or a list of animations.
import { savePng, sheet, zoom } from './png.js';
import { renderSprite, catalogue } from '../../src/art/library.js';
import { keyCount, ANIMS } from '../../src/art/rig.js';
const [out = 'figs', ids = 'all', k = '1', view = 'line', per = '6'] = process.argv.slice(2);
const list = ids === 'all' ? catalogue().units : ids.split(','), firstFrame = (a, key) => (ANIMS[a].keys ? ANIMS[a].keys.indexOf(key) : key);
const get = (id, o) => { const r = renderSprite(id, o); if (!r) throw new Error(id); return r.bmp; };
const t = performance.now(); let rows = [], n = 0;
if (view === 'line') { const cells = list.map((id) => ['front', 'back'].map((facing) => get(id, { facing, side: facing === 'front' ? 'enemy' : 'player' }))); n = cells.length * 2; for (let i = 0; i < cells.length; i += +per) rows.push(cells.slice(i, i + +per).flat()); }
else if (view === 'sil') { const { silhouette } = await import('./png.js'); for (let i = 0; i < list.length; i += +per) rows.push(list.slice(i, i + +per).map((id) => silhouette(get(id, {})))); }
else for (const id of list) for (const a of view === 'anims' ? Object.keys(ANIMS) : view.split(',')) for (const facing of ['front', 'back']) { rows.push(Array.from({ length: keyCount(a) }, (_, i) => get(id, { anim: a, frame: firstFrame(a, i), facing }))); n += rows.at(-1).length; }
console.log(`${n} drawings, ${((performance.now() - t) / n).toFixed(1)} ms each`);
savePng(`.scratch/art/${out}.png`, zoom(sheet(rows, { bg: '5c6a4c' }), +k));
