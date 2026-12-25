import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chance, createRng, deriveSeed, pick, random, randomInt, shuffled } from '../../src/core/rng.js';

const take = (rng, count) => Array.from({ length: count }, () => random(rng));

test('the same seed gives the same sequence, and state survives JSON', () => {
  const a = createRng(42);
  const b = createRng(42);
  assert.deepEqual(take(a, 10), take(b, 10));
  assert.deepEqual(take(JSON.parse(JSON.stringify(a)), 10), take(b, 10));
  assert.notDeepEqual(take(createRng(1), 5), take(createRng(2), 5));
});

test('the sequence never changes, or old saves and replays would', () => {
  assert.deepEqual(take(createRng(1), 3), [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
});

test('randomInt covers its range evenly, ends included', () => {
  const rng = createRng(3);
  const counts = {};
  for (let i = 0; i < 6000; i++) {
    const value = randomInt(rng, 1, 6);
    counts[value] = (counts[value] ?? 0) + 1;
  }
  assert.deepEqual(Object.keys(counts), ['1', '2', '3', '4', '5', '6']);
  for (const count of Object.values(counts)) assert.ok(count > 850 && count < 1150, `count ${count}`);
});

test('chance respects 0 and 100', () => {
  const rng = createRng(4);
  for (let i = 0; i < 500; i++) {
    assert.equal(chance(rng, 0), false);
    assert.equal(chance(rng, 100), true);
  }
});

test('pick and shuffled keep to the list and leave it alone', () => {
  const rng = createRng(5);
  const list = [1, 2, 3, 4, 5];
  assert.ok(list.includes(pick(rng, list)));
  assert.deepEqual(shuffled(rng, list).sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(list, [1, 2, 3, 4, 5]);
});

test('derived seeds are uint32 and differ', () => {
  const rng = createRng(6);
  const seeds = [deriveSeed(rng), deriveSeed(rng)];
  for (const seed of seeds) assert.equal(seed, seed >>> 0);
  assert.notEqual(seeds[0], seeds[1]);
});
