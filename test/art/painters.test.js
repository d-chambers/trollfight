// The painters that work in the background: where a browser forbids them, the game goes on without.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('the art starts where making a worker throws, and ends the workers already made', async (t) => {
  let made = 0, ended = 0;
  globalThis.Worker = class {
    constructor() { if (made === 1) throw new DOMException('Workers are forbidden here.', 'SecurityError'); made++; }
    addEventListener() {}
    postMessage() { assert.fail('nobody is left to paint'); }
    terminate() { ended++; }
  };
  // More than one painter is wanted only where there are several processors.
  Object.defineProperty(globalThis, 'navigator', { value: { hardwareConcurrency: 8 }, configurable: true });
  t.after(() => { delete globalThis.Worker; });
  const { initArt } = await import('../../src/art/index.js');
  await initArt();
  assert.deepEqual([made, ended], [1, 1]);
  await new Promise((resolve) => { setTimeout(resolve, 1600); }); // They would get their first word by now.
});
