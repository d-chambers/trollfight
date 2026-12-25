// node tools/art/bgs.mjs id,id [columns] [out]: story and battle pictures at 1x.
import { savePng, sheet } from './png.js';
import { renderBackground, BACKGROUND_IDS } from '../../src/art/backgrounds.js';
import '../../src/art/people.js'; // named people
const [ids = 'all', per = '2', out = 'bgs'] = process.argv.slice(2), list = ids === 'all' ? BACKGROUND_IDS : ids.split(','), rows = [];
for (let i = 0; i < list.length; i += +per) rows.push(list.slice(i, i + +per).map((id) => { const t = performance.now(), b = renderBackground(id).bmp; console.log(id, Math.round(performance.now() - t), 'ms'); return b; }));
savePng(`.scratch/art/${out}.png`, sheet(rows, { bg: '000000', gap: 4 }));
