import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { validateContent } from '../../src/sim/index.js';

test('the content holds together', () => assert.deepEqual(validateContent(content), []));

test('the validator notices what is broken', () => {
  const broken = (change) => { const copy = structuredClone(content); change(copy); return validateContent(copy).length > 0; };
  assert.ok(broken((copy) => { copy.classes.knight.rows[0].action = 'moo'; }));
  assert.ok(broken((copy) => { copy.maps.trial.sites[1].x = 24; copy.maps.trial.sites[1].y = 1; copy.maps.trial.terrain[1] = 'o'.repeat(48); copy.maps.trial.terrain[0] = 'o'.repeat(48); copy.maps.trial.terrain[2] = 'o'.repeat(48); }));
  assert.ok(broken((copy) => { delete copy.story.questions.sun; }));
  assert.ok(broken((copy) => { copy.items.hiring_fair.use.small = 'missing_guest'; }));
  assert.ok(broken((copy) => { Object.values(copy.story.scenes).flatMap(({ nodes }) => Object.values(nodes)).find(({ choices }) => choices).choices[0].next = 'nowhere'; }));
});

test('nothing of the old game is left in the words', () => {
  assert.ok(!/troll(?!fight)|turnip|penny soup|hearth/i.test(JSON.stringify({ ...content, terrain: null })));
});
