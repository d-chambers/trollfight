import assert from 'node:assert/strict';
import { test } from 'node:test';
import { world } from './fixture.js';
import { playRandomly } from './random.js';

test('no sequence of commands, legal or not, breaks the game', () => {
  const total = {};
  for (let seed = 1; seed <= 40; seed++) {
    const { seen } = playRandomly(world(), seed, 250);
    for (const [type, count] of Object.entries(seen)) total[type] = (total[type] ?? 0) + count;
  }
  // The test means little unless most commands get through at times.
  for (const type of ['startMap', 'deploy', 'move', 'recall', 'useItem', 'buy', 'sell', 'hire', 'setTactic', 'playCard', 'createSquad', 'placeUnit',
    'removeUnit', 'setLeader', 'equip', 'dismiss', 'answer', 'dialogueNext']) assert.ok(total[type] > 0, `${type} never succeeded`);
});
