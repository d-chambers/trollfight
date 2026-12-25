// The real content under the real rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { playRandomly } from './random.js';

test('the content has no broken references', () => {
  assert.deepEqual(sim.validateContent(content), []);
});

test('random play on the real maps breaks nothing', () => {
  for (let seed = 1; seed <= 12; seed++) playRandomly(content, seed, 300);
});
