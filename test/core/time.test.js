import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createClock } from '../../src/core/clock.js';
import { createLoop, FRAME } from '../../src/core/loop.js';

test('the clock gives 20 steps a second, times speed', () => {
  for (const speed of [1, 2, 4]) {
    const clock = createClock();
    clock.speed = speed;
    let steps = 0;
    for (let i = 0; i < 600; i++) steps += clock.advance(FRAME);
    assert.equal(steps, 200 * speed);
  }
});

test('a paused clock owes nothing afterwards', () => {
  const clock = createClock();
  clock.paused = true;
  for (let i = 0; i < 100; i++) assert.equal(clock.advance(FRAME), 0);
  clock.paused = false;
  assert.equal(clock.advance(FRAME), 0);
});

/** A loop driven by hand. */
function manualLoop(update = () => {}) {
  let next = null;
  const seen = { updates: 0, draws: 0, errors: [] };
  const loop = createLoop({
    update(dt) { seen.updates++; update(dt); },
    draw() { seen.draws++; },
    onError: (error) => seen.errors.push(error),
    schedule(callback) { next = callback; return 0; },
  });
  return { loop, seen, frame(ms) { const callback = next; next = null; callback?.(ms); } };
}

test('updates follow elapsed time, not display rate', () => {
  for (const rate of [30, 60, 144]) {
    const { loop, seen, frame } = manualLoop();
    loop.start();
    for (let i = 0; i <= rate; i++) frame((i * 1000) / rate);
    assert.ok(Math.abs(seen.updates - 60) <= 1, `${rate} Hz gave ${seen.updates}`);
    assert.equal(seen.draws, rate + 1);
  }
});

test('a long stall is dropped instead of replayed', () => {
  const { loop, seen, frame } = manualLoop();
  loop.start();
  frame(0);
  frame(60000);
  assert.equal(seen.updates, 5);
  frame(60000 + 1000 / 60);
  assert.ok(seen.updates <= 6);
});

test('an exception stops the loop and is reported once', () => {
  const { loop, seen, frame } = manualLoop(() => { throw new Error('boom'); });
  loop.start();
  frame(0);
  frame(20);
  frame(40);
  assert.equal(seen.errors.length, 1);
  assert.equal(loop.running, false);
});

test('stopping and restarting does not double the loop', () => {
  const { loop, seen, frame } = manualLoop();
  loop.start();
  loop.stop();
  loop.start();
  frame(0);
  frame(1000 / 60);
  assert.equal(seen.updates, 1);
});
