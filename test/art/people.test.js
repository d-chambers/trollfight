// Named people and the different looks of a class.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { ANIMS } from '../../src/art/rig.js';
import { lookOf } from '../../src/art/people.js';
import { content } from '../../src/data/index.js';

const small = Object.keys(content.classes).filter((id) => content.classes[id].size === 1);
const ids = [...lib.catalogue().people, ...small.flatMap((id) => [1, 2, 3].map((n) => `${id}~${n}`))];
test('every look has a portrait and a sprite that stays inside its frame', () => {
  for (const id of ids) {
    assert.ok(lib.renderPortrait(id), `portrait of ${id}`);
    for (const anim of ['idle', 'dead']) {
      const { bmp } = lib.renderSprite(id, { anim }), { w, h, px } = bmp;
      for (let y = 0; y < h; y++) assert.ok(!px[y * w] && !px[y * w + w - 1], `${id} ${anim} touches a side`);
      for (let x = 0; x < w; x++) assert.ok(!px[x] && !px[(h - 1) * w + x], `${id} ${anim} touches the top or bottom`);
    }
  }
});
test('named people are drawn in every animation, on both sides and at both sizes', () => {
  for (const id of lib.catalogue().people) for (const palette of ['hearth', 'parade']) for (const [anim, { frames }] of Object.entries(ANIMS)) for (let frame = 0; frame < frames; frame++) for (const size of ['battle', 'map']) {
    assert.ok(lib.renderSprite(id, { anim, frame, palette, size, facing: frame % 2 ? 'left' : 'right' }).bmp.count() > 100, `${id} ${anim} ${frame}`);
  }
});
test('a unit keeps its look, and a named person changes picture with their trade', () => {
  assert.equal(lookOf({ id: 'u1', class: 'tollwarden', character: 'hodd' }), 'hodd');
  assert.equal(lookOf({ id: 'u1', class: 'banneret', character: 'hodd' }), 'banneret');
  assert.equal(lookOf({ id: 'u7', class: 'slinger' }), lookOf({ id: 'u7', class: 'slinger' }));
  const looks = new Set(Array.from({ length: 40 }, (_, i) => lookOf({ id: `u${i}`, class: 'slinger' }))); assert.equal(looks.size, 4);
  for (const id of looks) assert.ok(lib.renderSprite(id), id);
  for (const id of ['slinger~9', 'nobody~1', 'slinger~x']) assert.equal(lib.renderSprite(id), null);
});
