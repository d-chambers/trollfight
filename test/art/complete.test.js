// Everything the content names has a picture of its own. The game would show something else and warn; here it is an error.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { content } from '../../src/data/index.js';

const known = lib.catalogue();
const classes = Object.values(content.classes);
const people = Object.keys(content.characters);
/** Fails with the list of ids that `have` lacks. */
const all = (ids, have, what) => assert.deepEqual([...new Set(ids)].filter((id) => !have.includes(id)), [], `without ${what}`);

test('every class and character has a figure', () => all([...classes.map(({ id }) => id), ...people.filter((id) => id !== 'leader')], known.units, 'a figure'));
test('every class and character has a portrait', () => all([...classes.map(({ id }) => id), ...people], known.portraits, 'a portrait'));
test('a class is as large in the art as in the rules', () => {
  assert.deepEqual(classes.filter(({ id, size }) => lib.isLarge(id) !== (size === 'L')).map(({ id }) => id), []);
});
test('every item has an icon', () => all(Object.keys(content.items), known.icons, 'an icon'));
test('every terrain has a ground', () => all(Object.keys(content.terrain), known.fields, 'a ground'));
test('every place on a map has a picture', () => {
  all(Object.values(content.maps).flatMap(({ sites }) => sites.map(({ look }) => look).filter(Boolean)), known.standing, 'a picture');
});
test('every scene has a background and moods that exist', () => {
  const scenes = Object.values(content.story.scenes);
  assert.deepEqual(scenes.map(({ background }) => background).filter((id) => id && !lib.hasBackground(id)), [], 'unknown backgrounds');
  const moods = scenes.flatMap(({ nodes }) => Object.values(nodes).flatMap(({ lines }) => lines.map(({ mood }) => mood).filter(Boolean)));
  all(moods, known.moods, 'a face for the mood');
  for (const id of ['title', 'title_empty', 'camp', 'forest', 'forest_night']) assert.ok(lib.hasBackground(id), id);
  assert.ok(!lib.hasBackground('forest_noon'));
});
test('the head of every figure is inside its picture', () => {
  for (const id of known.units) {
    const { bmp, ax, ay } = lib.renderSprite(id);
    const { x, y } = lib.headOf(id);
    const [px, py] = [Math.round((ax + x) * bmp.density), Math.round((ay + y) * bmp.density)];
    assert.ok(bmp.px[py * bmp.w + px] >>> 24 === 255, `${id}: nothing at its head`);
  }
});
