// node tools/art/icons.mjs [icons|effects] [zoom]: contact sheets without a browser.
import { savePng, sheet, zoom } from './png.js';
import { renderIcon, ICON_IDS } from '../../src/art/icons.js';
import { renderEffect, EFFECT_IDS } from '../../src/art/effects.js';
const [what = 'icons', k = '1'] = process.argv.slice(2), t = performance.now(), cells = what === 'icons' ? [...ICON_IDS, 'cursor', 'cursor_target'].map((id) => renderIcon(id).bmp) : EFFECT_IDS.flatMap((id) => [0, 1, 2, 3, 4, 5, 6, 7].map((f) => renderEffect(id, f).bmp)), per = what === 'icons' ? 20 : 8, rows = [];
console.log(cells.length, ((performance.now() - t) / cells.length).toFixed(1), 'ms each'); for (let i = 0; i < cells.length; i += per) rows.push(cells.slice(i, i + per)); savePng(`.scratch/art/${what}.png`, zoom(sheet(rows, { bg: '3a4238', gap: 6 }), +k));
