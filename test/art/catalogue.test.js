// Everything the rules name has a picture with something in it, at the right size and with an anchor.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { ANIMS } from '../../src/art/rig.js';
import { DETAIL } from '../../src/core/draw.js';
import { content } from '../../src/data/index.js';

const filled = (made, what, least = 20) => {
  assert.ok(made, `${what} is missing`); const { bmp, ax, ay } = made;
  assert.ok(Number.isFinite(ax) && Number.isFinite(ay), `${what} has no anchor`); assert.equal(bmp.density, DETAIL, `${what} is not as fine as the canvas`);
  assert.ok(bmp.w % DETAIL === 0 && bmp.h % DETAIL === 0, `${what} is not on whole logical pixels`); assert.ok(bmp.px.reduce((n, p) => n + (p !== 0), 0) >= least, `${what} is nearly empty`);
};
const cat = lib.catalogue(), classes = Object.keys(content.classes), characters = Object.keys(content.characters);

test('every class and character has a figure of its own size, front and back', () => {
  for (const id of new Set([...classes, ...cat.units])) for (const facing of ['front', 'back']) filled(lib.renderSprite(id, { facing }), `${id} ${facing}`, 300);
  assert.equal(lib.renderSprite('nobody'), null);
});
test('every drawing of every animation', () => {
  for (const id of ['fighter', 'knight', 'amazon', 'wizard', 'cleric', 'swordsman', 'brawler', 'beast_tamer', 'ninja', 'puppeteer', 'ghost', 'giant', 'griffin', 'octopus', 'dragon', 'hellhound']) for (const [anim, { frames }] of Object.entries(ANIMS)) {
    const seen = new Set(); for (let f = 0; f < frames; f++) seen.add(lib.spriteFrame(anim, f)); for (const key of seen) { let frame = 0; while (lib.spriteFrame(anim, frame) !== key) frame++; filled(lib.renderSprite(id, { anim, frame }), `${id} ${anim} ${frame}`, 300); }
  }
});
test('no figure is cut off by its box', () => {
  for (const id of cat.units) for (const [anim, frame] of [['idle', 0], ['attack', 3], ['attack', 7], ['dead', 3]]) for (const facing of ['front', 'back']) {
    const { bmp: { w, h, px } } = lib.renderSprite(id, { anim, frame, facing, ground: false, whole: true });
    for (let y = 0; y < h; y++) assert.ok(!px[y * w] && !px[y * w + w - 1], `${id} ${anim} ${frame} ${facing} touches a side`); for (let x = 0; x < w; x++) assert.ok(!px[x] && !px[(h - 1) * w + x], `${id} ${anim} ${frame} ${facing} touches the top or bottom`);
  }
});
test('the two sides differ in more than one place', () => {
  for (const id of ['fighter', 'knight', 'cleric', 'wizard']) { const a = lib.renderSprite(id, { side: 'player' }).bmp, b = lib.renderSprite(id, { side: 'enemy' }).bmp; let n = 0; for (let i = 0; i < a.px.length; i++) if (a.px[i] !== b.px[i]) n++; assert.ok(n > 60, `${id}: ${n}`); }
});
test('held frames share a drawing and the blow lands at 0.3 seconds', () => {
  assert.equal(lib.spriteFrame('attack', 1), lib.spriteFrame('attack', 2)); const { fps } = lib.animOf('fighter', 'attack'), at = Math.round(0.3 * fps);
  assert.notEqual(lib.spriteFrame('attack', at), lib.spriteFrame('attack', at - 2)); assert.equal(lib.spriteFrame('dead'), 3);
});
test('portraits of every class, and of characters by themselves or their class', () => {
  for (const id of new Set([...classes, ...cat.portraits])) filled(lib.renderPortrait(id), `portrait of ${id}`, 16384);
  for (const id of ['leader', 'leader_f', 'osmer', 'aldous_fenn']) for (const mood of ['grim', 'alarmed', 'pale', 'glad']) assert.notDeepEqual(lib.renderPortrait(id, { mood }).bmp.px, lib.renderPortrait(id).bmp.px, `${id} ${mood}`);
  const without = characters.filter((id) => !lib.renderPortrait(id) && !content.classes[content.characters[id].class]); assert.deepEqual(without, [], 'characters nobody can show');
  assert.equal(lib.renderPortrait('nobody'), null);
});
test('items, elements, statistics, ways of moving and actions have icons', () => {
  for (const [id, { kind, type }] of Object.entries(content.items)) filled(lib.renderIcon(id, { kind: kind ?? type }), `icon ${id}`, 60);
  for (const id of ['physical', 'fire', 'ice', 'lightning', 'dark', 'holy', 'hp', 'str', 'agi', 'int', 'cha', 'ali', 'luk', 'stun', 'sleep', 'charm', 'petrify', 'kissed', 'best', 'strong', 'weak', 'leader', 'high_sky', 'low_sky', 'plains', 'forest', 'mountain', 'snow', 'swamp', 'shallows', 'deep_sea', 'slow', ...cat.icons]) filled(lib.renderIcon(id), `icon ${id}`, 60);
  assert.equal(lib.iconFor('some_new_blade'), 'sword'); assert.equal(lib.iconFor('gibberish', 'ring'), 'ring'); assert.equal(lib.renderIcon('gibberish'), null);
});
test('a painting for each of the twenty-two cards, all different', () => {
  const ids = Object.keys(content.cards); assert.equal(ids.length, 22); const seen = new Set(); for (const id of ids) { const made = lib.renderCard(id); filled(made, `card ${id}`, 15000); seen.add(made.bmp.px.join()); } assert.equal(seen.size, 22); filled(lib.renderCard('card_back'), 'card back', 15000);
});
test('effects of every action, on every frame but the last sparks', () => {
  for (const id of new Set([...Object.values(content.actions).map((a) => a.fx).filter(Boolean), ...cat.effects])) { assert.ok(cat.effects.includes(id), `${id} has no drawing`); for (let f = 0; f < 6; f++) filled(lib.renderEffect(id, f), `${id} ${f}`, 8); }
});
test('unit looks fall back sensibly', () => {
  assert.equal(lib.lookFor({ class: 'lord_ice', female: true }), 'lord_ice_f'); assert.equal(lib.lookFor({ class: 'knight', female: true }), 'knight'); assert.equal(lib.lookFor({ class: 'wizard', character: 'osmer' }), 'osmer'); assert.equal(lib.lookFor({ class: 'knight', character: 'stranger' }), 'knight');
});
