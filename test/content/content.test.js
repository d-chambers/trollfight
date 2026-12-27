import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { partings, tales } from '../../src/data/story/endings.js';
import { validateContent } from '../../src/sim/index.js';

test('the content holds together', () => assert.deepEqual(validateContent(content), []));

test('the validator notices what is broken', () => {
  const before = validateContent(content).length;
  const broken = (change) => { const copy = structuredClone(content); change(copy); return validateContent(copy).length > before; };
  assert.ok(broken((copy) => { copy.classes.knight.rows[0].action = 'moo'; }));
  assert.ok(broken((copy) => { copy.maps.trial.sites[1].x = 24; copy.maps.trial.sites[1].y = 1; copy.maps.trial.terrain[1] = 'o'.repeat(48); copy.maps.trial.terrain[0] = 'o'.repeat(48); copy.maps.trial.terrain[2] = 'o'.repeat(48); }));
  assert.ok(broken((copy) => { copy.characters.osric_hale.rows[0].turns[2] = ['moo']; }));
  assert.ok(broken((copy) => { copy.maps.trial.sites[1].needsFlight = true; }), 'it can be reached on foot');
  assert.ok(broken((copy) => { copy.maps.trial.sites[1].type = 'gate'; }), 'a gate leads somewhere');
  assert.ok(broken((copy) => { copy.maps.trial.sites[1].onVisit = [{ type: 'when', if: { type: 'flag', flag: 'trial_never', is: true }, then: [] }]; }), 'nobody sets the flag');
  assert.ok(broken((copy) => { Object.assign(copy.maps.trial.sites[1], { x: copy.maps.trial.sites[2].x + 1, y: copy.maps.trial.sites[2].y }); }), 'two places in one');
  assert.ok(broken((copy) => { copy.maps.trial.enemies[0].next = { id: 'other', name: 'Other', tactic: 'best', times: 1, order: 'hold', members: [] }; }), 'a squad of nobody');
  assert.ok(broken((copy) => { delete copy.story.questions.sun; }));
  assert.ok(broken((copy) => { copy.items.hiring_fair.use.small = 'missing_guest'; }));
  assert.ok(broken((copy) => { Object.values(copy.story.scenes).flatMap(({ nodes }) => Object.values(nodes)).find(({ choices }) => choices).choices[0].next = 'nowhere'; }));
});

test('nothing of the old game is left in the words', () => {
  assert.ok(!/\b(trolls?|turnips?|penny soup|hearth(lord|folk|mother)s?)\b/i.test(JSON.stringify({ ...content, terrain: null })));
});

test('the long tales of the endings are what is shown, and each recruit has a parting', () => {
  assert.deepEqual(content.endings.list.map(({ id }) => id).sort(), Object.keys(tales).sort());
  for (const { id, text } of content.endings.list) assert.equal(text, tales[id]);
  assert.equal(content.endings.partings, partings);
  assert.equal(Object.keys(partings).length, 18);
});

test('files, scenes and flags of a stage carry its name', () => {
  const shared = ['morwen_spared', 'morwen_dead', 'azgarth_pact', 'censer_given', 'pearl_sold_back'];
  const ids = Object.keys(content.maps);
  const isNamed = (id) => ids.some((mapId) => id.startsWith(`${mapId}_`));
  const flags = [...JSON.stringify({ maps: content.maps, scenes: content.story.scenes }).matchAll(/"flag":"(\w+)"/g)].map(([, id]) => id);
  assert.deepEqual([...new Set(flags)].filter((id) => !shared.includes(id) && !isNamed(id)), []);
  for (const { id, intro, outro, camp } of Object.values(content.maps)) for (const scene of [intro, outro, camp]) if (scene && id.startsWith('stage')) assert.ok(scene.startsWith(`${id}_`), `${scene} of ${id}`);
});
