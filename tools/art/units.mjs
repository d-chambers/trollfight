// node tools/art/units.mjs [id,id|all|people] [zoom] [anims|line|sil] [palette] [out]: writes .scratch/art/<out>.png
import { savePng, sheet, zoom, silhouette } from './png.js';
import { drawUnit, UNIT_IDS } from '../../src/art/units.js';
import { NAMED_IDS } from '../../src/art/people.js';
import { DETAIL as D } from '../../src/core/draw.js';
import { keyCount } from '../../src/art/rig.js';
const [ids = 'all', k = '2', anims = 'idle,attack', palette = 'hearth', out = 'units', per = '6'] = process.argv.slice(2);
const list = ids === 'all' ? UNIT_IDS : ids === 'people' ? NAMED_IDS : ids.split(','), bmp = (id, o) => { const b = drawUnit(id, { palette, ...o }).bitmap(); return b.w === 108 * D ? b.crop(14 * D, 10 * D, 84 * D, 80 * D) : b.crop(10 * D, 14 * D, 140 * D, 124 * D); };
const chunks = []; for (let i = 0; i < list.length; i += +per) chunks.push(list.slice(i, i + +per));
const rows = anims === 'line' ? chunks.map((l) => l.map((id) => bmp(id))) : anims === 'sil' ? chunks.map((l) => l.map((id) => silhouette(bmp(id))))
  : list.flatMap((id) => anims.split(',').map((a) => Array.from({ length: keyCount(a) }, (_, frame) => bmp(id, { anim: a, frame }))));
savePng(`.scratch/art/${out}.png`, zoom(sheet(rows, { bg: anims === 'sil' ? '8a9a88' : '56664e' }), +k));
