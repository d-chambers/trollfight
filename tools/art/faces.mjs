// node tools/art/faces.mjs [ids|all] [zoom] [moods] [per row] [side] [out.png]: portraits without a browser.
import { savePng, sheet, zoom } from './png.js';
import { renderPortrait, PORTRAIT_IDS } from '../../src/art/portraits.js';

const [ids = 'all', size = '2', moods = 'neutral', per = '8', side = 'player', out = '.scratch/art/faces.png'] = process.argv.slice(2);
const start = performance.now();
const cells = (ids === 'all' ? PORTRAIT_IDS : ids.split(',')).flatMap((id) => moods.split(',').map((mood) => renderPortrait(id, { mood, side }).bmp));
console.log(cells.length, 'portraits,', ((performance.now() - start) / cells.length).toFixed(0), 'ms each');
const rows = [];
for (let i = 0; i < cells.length; i += Number(per)) rows.push(cells.slice(i, i + Number(per)));
savePng(out, zoom(sheet(rows, { bg: '1d1826', gap: 4 }), Number(size)));
