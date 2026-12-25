import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeLayout } from '../../src/core/screen.js';

test('scales by the largest whole number and centres', () => {
  assert.deepEqual(computeLayout(1920, 1080, 1), { scale: 3, left: 0, top: 0 });
  assert.deepEqual(computeLayout(1366, 768, 1), { scale: 2, left: 43, top: 24 });
});

test('uses device pixels on dense or zoomed displays', () => {
  const { scale } = computeLayout(1280, 720, 1.5); // 1920x1080 real pixels
  assert.equal(scale * 1.5, 3);
});

test('shrinks to fit a small window', () => {
  const { scale, left, top } = computeLayout(320, 360, 1);
  assert.equal(scale, 0.5);
  assert.deepEqual([left, top], [0, 90]);
});
