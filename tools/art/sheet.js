// Contact sheet, drawn only through the public art interface.
// ?view=units|anims|tokens|icons|cards|portraits|backgrounds|fx&zoom=n&ids=a,b&facing=left&labels=0&moods=neutral,grim
import * as art from '../../src/art/index.js';
import { drawFrame } from '../../src/core/draw.js';
import { catalogue } from '../../src/art/library.js';

const q = new URLSearchParams(location.search), view = q.get('view') || 'units', zoom = +(q.get('zoom') || 1), only = q.get('ids')?.split(',');
const cv = document.getElementById('c'), W = +(q.get('w') || 1200);
await art.initArt();
const items = [], pick = (l) => (only ? only : l), add = (frame, label) => items.push({ frame, label }), cat = catalogue();
if (view === 'units') for (const palette of ['hearth', 'parade']) for (const id of pick(cat.units)) add(art.getSprite(id, { palette, facing: q.get('facing') || (palette === 'parade' ? 'left' : 'right') }), id);
if (view === 'anims') for (const id of pick(cat.units)) for (const a of ['idle', 'walk', 'attack', 'cast', 'hurt', 'dead']) for (let f = 0; f < art.getAnim(id, a).frames; f++) add(art.getSprite(id, { anim: a, frame: f, facing: q.get('facing') || 'right' }), `${a} ${f}`);
if (view === 'tokens') for (const palette of ['hearth', 'parade']) for (const id of cat.units) add(art.getSprite(id, { palette, size: 'map' }));
if (view === 'icons') for (const id of pick(cat.icons)) add(art.getIcon(id), id);
if (view === 'cards') for (const id of pick(cat.cards)) add(art.getIcon(id), id);
if (view === 'portraits') for (const id of pick(cat.portraits)) for (const mood of (q.get('moods') || 'neutral').split(',')) add(art.getPortrait(id, { mood, palette: q.get('palette') || 'hearth' }), id);
if (view === 'backgrounds') for (const id of pick(cat.backgrounds)) add(art.getBackground(id), id);
if (view === 'fx') for (const id of pick(cat.effects)) for (let f = 0; f < art.getAnim(id, 'idle').frames; f++) add(art.getSprite(id, { frame: f }), id);
let x = 4, y = 4, row = 0; const labels = q.get('labels') !== '0', place = [];
for (const it of items) {
  const w = Math.max(it.frame.w, labels ? art.measureText(it.label || '', { font: 'small' }).width : 0) + 4, h = it.frame.h + (labels ? 12 : 2);
  if (x + w > W / zoom) { x = 4; y += row; row = 0; }
  place.push([it, x, y]); x += w; row = Math.max(row, h);
}
cv.width = W / zoom; cv.height = y + row + 4; cv.style.width = `${W}px`;
const ctx = cv.getContext('2d'); ctx.fillStyle = q.get('bg') || '#56664e'; ctx.fillRect(0, 0, cv.width, cv.height);
for (const [it, px, py] of place) { drawFrame(ctx, it.frame, px + it.frame.ax, py + it.frame.ay); if (labels && it.label) art.drawText(ctx, it.label, px, py + it.frame.h + 1, { font: 'small', shadow: true }); }
document.title = 'ready';
