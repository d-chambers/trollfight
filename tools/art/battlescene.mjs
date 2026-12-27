// node tools/art/battlescene.mjs [out] [ground] [day|dusk|night] [enemy ids] [player ids] [frame]: five against five, without a browser.
import { savePng } from './png.js';
import { over } from './compose.js';
import * as lib from '../../src/art/library.js';
const [out = 'battle', ground = 'plain', time = 'day', them = 'fighter,knight,fighter,wizard,cleric', us = 'knight,fighter,amazon,wizard,cleric', act = ''] = process.argv.slice(2), D = 2;
const t = performance.now(), scr = lib.renderField(ground, time).bmp; console.log('field', Math.round(performance.now() - t), 'ms');
const all = []; for (const [side, ids] of [['enemy', them], ['player', us]]) { let row = 0, col = 0; const list = ids.split(','); list.forEach((id, i) => { const large = lib.isLarge?.(id); if (col + (large ? 2 : 1) > 3) { row++; col = 0; } const p = lib.fieldSpot(side, row, list.length === 5 && row === 1 && !large ? col * 1.2 + 0.4 : col, large); col += large ? 2 : 1; const on = act && i === 0; all.push({ ...p, f: lib.renderSprite(id, { side, facing: side === 'enemy' ? 'front' : 'back', anim: on ? 'attack' : 'idle', frame: on ? +act : i % 4 }) }); }); }
for (const q of all.sort((a, b) => a.y - b.y)) over(scr, q.f.bmp, (q.x - q.f.ax) * D, (q.y - q.f.ay) * D);
savePng(`.scratch/land/${out}.png`, scr);
