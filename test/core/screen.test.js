import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backing, computeLayout } from '../../src/core/screen.js';

test('scales by the largest whole number and centres', () => {
  assert.deepEqual(computeLayout(1920, 1080, 1), { scale: 3, left: 0, top: 0 });
  assert.deepEqual(computeLayout(1366, 768, 1), { scale: 2, left: 43, top: 24 });
});

test('uses device pixels on dense or zoomed displays', () => {
  const { scale } = computeLayout(1280, 720, 1.5); // 1920x1080 real pixels
  assert.equal(scale * 1.5, 3);
});

test('page zoom, which rounds the window size down, does not cost a whole step', () => {
  for (const [ratio, width, height] of [[1.1, 1280, 720], [1.5, 1280, 720], [1.75, 1280, 720], [3, 1280, 720], [1.1, 1920, 1080], [1.75, 1920, 1080], [2.5, 1920, 1080]]) {
    const layout = computeLayout(Math.floor(width / ratio), Math.floor(height / ratio), ratio);
    assert.equal(Math.round(layout.scale * ratio * 1000) / 1000, width / 640, `${width} at ${ratio}`);
    assert.ok(layout.left >= 0 && layout.top >= 0);
  }
});

test('a window too small for every canvas pixel is filled, not dropped to half size', () => {
  assert.equal(computeLayout(1279, 720, 1).scale, 1279 / 640);
  assert.equal(computeLayout(960, 540, 1).scale, 1.5);
});

test('the canvas is never enlarged by an uneven step', () => {
  assert.deepEqual(backing(2), { density: 2, smooth: false });
  assert.deepEqual(backing(4), { density: 2, smooth: false });
  assert.deepEqual(backing(3), { density: 4, smooth: true }, '1920x1080');
  assert.deepEqual(backing(5), { density: 6, smooth: true });
  assert.deepEqual(backing(1.5), { density: 2, smooth: true });
});

test('shrinks to fit a small window', () => {
  const { scale, left, top } = computeLayout(320, 360, 1);
  assert.equal(scale, 0.5);
  assert.deepEqual([left, top], [0, 90]);
});
