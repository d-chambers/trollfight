// Core pieces that need a real browser, independent of which scenes exist.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { openGame } from './harness.mjs';

let game;
before(async () => {
  game = await openGame();
  // Input and screen on a canvas of their own, so the game's scenes do not matter.
  await game.page.evaluate(async () => {
    window.__game.setLoop(false);
    const { createScreen } = await import(new URL('src/core/screen.js', document.baseURI).href);
    const { createInput } = await import(new URL('src/core/input.js', document.baseURI).href);
    const canvas = document.createElement('canvas');
    canvas.id = 'probe';
    canvas.style.cssText = 'position:absolute;z-index:9';
    document.body.append(canvas);
    window.probe = createInput(createScreen(canvas));
  });
});
after(() => game?.close());

test('mouse and keys arrive as logical events', async () => {
  const { page } = game;
  await page.mouse.move(200, 100);
  await page.mouse.move(400, 200);
  await page.mouse.down({ button: 'right' });
  await page.mouse.up({ button: 'right' });
  await page.keyboard.down('KeyW');
  const { events, held } = await page.evaluate(() => ({ events: window.probe.drain(), held: window.probe.isDown('KeyW') }));
  assert.deepEqual(events.map((event) => event.type), ['move', 'down', 'up', 'keydown']);
  assert.ok(events[2].time >= events[1].time);
  delete events[1].time;
  assert.deepEqual(events[1], { type: 'down', x: 200, y: 100, button: 2, shift: false });
  assert.equal(events[3].code, 'KeyW');
  assert.equal(held, true);
});

test('a click remembers the Shift it was made with', async () => {
  const { page } = game;
  await page.keyboard.down('Shift');
  await page.mouse.down();
  await page.mouse.up();
  await page.keyboard.up('Shift');
  const events = await page.evaluate(() => window.probe.drain());
  assert.deepEqual(events.filter(({ type }) => type === 'down' || type === 'up').map(({ shift }) => shift), [true, true]);
});

test('losing focus cancels and releases keys', async () => {
  const result = await game.page.evaluate(() => {
    window.dispatchEvent(new Event('blur'));
    return { events: window.probe.drain(), held: window.probe.isDown('KeyW') };
  });
  assert.deepEqual(result, { events: [{ type: 'cancel' }], held: false });
});

test('saves survive a reload', async () => {
  const { page } = game;
  await page.evaluate(async () => {
    const { browserStorage, createStorage } = await import(new URL('src/core/storage.js', document.baseURI).href);
    createStorage(browserStorage()).save('9', { version: 1, data: { gold: 5 }, meta: {} });
  });
  await page.reload();
  const loaded = await page.evaluate(async () => {
    const { browserStorage, createStorage } = await import(new URL('src/core/storage.js', document.baseURI).href);
    return createStorage(browserStorage()).load('9', { version: 1 });
  });
  assert.deepEqual(loaded.data, { gold: 5 });
});
