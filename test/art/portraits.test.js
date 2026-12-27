// Portraits: finished pictures with few colours, one of its own for everybody, that show moods and sides.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOODS, OWN_PORTRAITS, CLOSE_UPS, renderPortrait } from '../../src/art/portraits.js';
import { STORY } from '../../src/art/face/cast.js';
import { RANKS } from '../../src/art/face/ranks.js';
import { PAINTS, TEAMS } from '../../src/art/face/colours.js';
import { content } from '../../src/data/index.js';

const own = Object.entries({ ...RANKS, ...STORY }).filter(([, who]) => !who.like), pictures = new Map(own.map(([id]) => [id, renderPortrait(id).bmp]));
const differs = (a, b, step = 1) => { let n = 0; for (let i = 0; i < a.px.length; i += step) n += a.px[i] !== b.px[i]; return (n * step) / a.px.length; };

test('everybody in the rules has a portrait made for them', () => {
  assert.deepEqual([...Object.keys(content.classes), ...Object.keys(content.characters)].filter((id) => !OWN_PORTRAITS.has(id) && !CLOSE_UPS.has(id)), []);
  for (const [id, { like }] of Object.entries(RANKS)) if (like) assert.ok(STORY[like] || (RANKS[like] && !RANKS[like].like), `${id} is like ${like}`);
});
test('a portrait is filled, 128 pixels square and of at most 32 colours', () => {
  for (const [id, bmp] of pictures) {
    assert.deepEqual([bmp.w, bmp.h, bmp.density], [128, 128, 2], id);
    assert.ok(bmp.px.every((c) => c >>> 24 === 255), `${id} has holes`); const n = new Set(bmp.px).size; assert.ok(n >= 12 && n <= 32, `${id} has ${n} colours`);
  }
});
test('no two people have the same portrait', () => {
  const all = [...pictures]; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(differs(all[i][1], all[j][1], 7) > 0.3, `${all[i][0]} and ${all[j][0]}`);
});
test('a portrait comes out the same every time', () => { for (const id of ['osmer', 'ysolde', 'dragon']) assert.equal(differs(renderPortrait(id).bmp, pictures.get(id)), 0, id); });
test('open faces show every mood, closed helmets have one', () => {
  for (const [id, who] of own) {
    if (who.head) continue; // beasts and skulls may open their jaws
    for (const mood of STORY[id] && content.characters[id]?.class ? Object.keys(MOODS).filter((name) => name !== 'neutral') : ['alarmed']) { const change = differs(renderPortrait(id, { mood }).bmp, pictures.get(id)); if (who.closed) assert.equal(change, 0, `${id} ${mood}`); else assert.ok(change > 0.001, `${id} ${mood}`); }
  }
});
test('classes wear the colour of their side', () => { const alike = Object.keys(RANKS).filter((id) => !RANKS[id].like && content.classes[id] && differs(renderPortrait(id, { side: 'enemy' }).bmp, pictures.get(id)) < 0.004); assert.deepEqual(alike, []); });
test('every paint has eight steps', () => { for (const [name, steps] of Object.entries(PAINTS)) assert.equal(steps.length, 8, name); for (const { team, trim } of Object.values(TEAMS)) assert.ok(PAINTS[team] && PAINTS[trim]); });
