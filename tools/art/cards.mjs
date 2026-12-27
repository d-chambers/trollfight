// node tools/art/cards.mjs [ids|all] [zoom] [per row]: the card paintings without a browser.
import { savePng, sheet, zoom } from './png.js';
import { renderCard, CARD_IDS } from '../../src/art/cards.js';
const [ids = 'all', k = '1', per = '12'] = process.argv.slice(2), t = performance.now(), list = (ids === 'all' ? [...CARD_IDS, 'card_back'] : ids.split(',')).map((id) => renderCard(id).bmp), rows = [];
console.log(((performance.now() - t) / list.length).toFixed(0), 'ms each'); for (let i = 0; i < list.length; i += +per) rows.push(list.slice(i, i + +per)); savePng('.scratch/art/cards.png', zoom(sheet(rows, { bg: '2a2638', gap: 6 }), +k));
