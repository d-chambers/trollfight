// node tools/art/faces.mjs [id,id|all] [zoom] [moods] [out]: portraits on one sheet, in .scratch/art/<out>.png
import { savePng, sheet, zoom } from './png.js';
import { renderPortrait, PORTRAIT_IDS } from '../../src/art/portraits.js';
const [ids = 'all', k = '3', moods = 'neutral', out = 'faces', per = '10'] = process.argv.slice(2);
const list = (ids === 'all' ? PORTRAIT_IDS : ids.split(',')).flatMap((id) => moods.split(',').map((mood) => renderPortrait(id, { mood }).bmp)), rows = [];
for (let i = 0; i < list.length; i += +per) rows.push(list.slice(i, i + +per));
savePng(`.scratch/art/${out}.png`, zoom(sheet(rows, { bg: '2a2434' }), +k));
