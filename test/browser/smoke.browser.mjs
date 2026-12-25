import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { openGame } from './harness.mjs';

let game;
before(async () => { game = await openGame({ query: '&seed=7' }); });
after(() => game?.close());

test('the page loads, draws and runs without errors', async () => {
  const { page, problems } = game;
  await page.evaluate(() => new Promise((done) => {
    let frames = 0;
    const next = () => (++frames > 30 ? done() : requestAnimationFrame(next));
    next();
  }));
  const colours = await page.evaluate(() => {
    const canvas = document.getElementById('screen');
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    return new Set(new Uint32Array(data.buffer)).size;
  });
  assert.ok(colours > 1, 'the canvas is blank');
  assert.equal(await page.locator('#failure').isHidden(), true);
  assert.deepEqual(await page.evaluate(() => window.__game.errors), []);
  assert.deepEqual(problems, []);
});

test('a module that fails to load shows the recovery screen', async () => {
  const { page } = game;
  const broken = await page.context().browser().newPage();
  await broken.route('**/src/scenes/index.js', (route) => route.abort());
  await broken.goto(page.url());
  await broken.locator('#failure').waitFor({ state: 'visible' });
  await broken.close();
});

test('the canvas scales by whole numbers and maps the mouse back', async () => {
  const { page } = game;
  const box = await page.locator('#screen').boundingBox();
  assert.deepEqual(box, { x: 0, y: 0, width: 1280, height: 720 });
  const point = await page.evaluate(() => window.__game.toPage(100, 50));
  assert.deepEqual(point, { x: 201, y: 101 });
});
