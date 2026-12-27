import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { mainSquad, onTheMarch } from './helpers.js';

const issue = (game, command) => sim.issue(content, game, command);

test('a leader who hires nobody is told so, wherever the squad stands', () => {
  const game = onTheMarch();
  assert.equal(content.classes[game.units[game.leaderId].class].hires, undefined);
  assert.equal(issue(game, { type: 'hire', squadId: mainSquad(game).id, classId: 'fighter' }).reason, 'cannot_hire');
  assert.ok(sim.REASONS.cannot_hire);
});
