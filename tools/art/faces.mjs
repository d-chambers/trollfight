// node tools/art/faces.mjs [ids|all] [zoom] [moods] [per row] [side] [out]: portraits without a browser.
import { savePng, sheet, zoom } from './png.js';
import { renderPortrait, PORTRAIT_IDS } from '../../src/art/portraits.js';
const [ids = 'all', k = '2', moods = 'neutral', per = '8', side = 'player', out = 'faces'] = process.argv.slice(2), t = performance.now();
const cells = (ids === 'all' ? PORTRAIT_IDS : ids.split(',')).flatMap((id) => moods.split(',').map((mood) => renderPortrait(id, { mood, side }).bmp)), rows = [];
console.log(cells.length, 'portraits,', ((performance.now() - t) / cells.length).toFixed(0), 'ms each'); for (let i = 0; i < cells.length; i += +per) rows.push(cells.slice(i, i + +per)); savePng(`.scratch/art/${out}.png`, zoom(sheet(rows, { bg: '1d1826', gap: 4 }), +k));
