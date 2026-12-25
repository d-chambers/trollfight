// The hidden extras in the real game: each is found with the mouse, and the game's state stays exactly as it was.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { CARD_BOX, CARD_CLICKS, CARD_WORDS, knock, LANTERN, LANTERNS, nameRemark, PORTRAIT_BOX, PRODS, prodded, RECEIPT_AT, SIGNS, signSpot } from '../../src/scenes/secrets.js';
import { gameInCamp, gameOnMap, startPlayer } from './player.mjs';

async function play(options, body) {
  const p = await startPlayer(options);
  try {
    await body(p, () => p.page.evaluate(async () => (await import(new URL('src/scenes/secrets.js', document.baseURI).href)).heard.text));
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}
const middle = ({ x, y, w, h }) => [x + w / 2, y + h / 2];

test('the title: lanterns in midwinter, knocks, names and the spare card', () => play({}, async (p, heard) => {
  await p.page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await p.reload();
  await p.clickAt(...middle(LANTERNS[1]));
  assert.equal(await heard(), LANTERN[0]);
  await p.frames(5);
  await p.shot('secret-lantern');
  for (let i = 0; i < 3; i++) await p.clickAt(330, 290);
  assert.equal(await heard(), knock(3));
  await p.shot('secret-knock');
  for (let i = 3; i < RECEIPT_AT; i++) await p.clickAt(330, 290);
  assert.equal(await heard(), 'receipt');
  await p.shot('secret-receipt');
  assert.equal((await p.look()).scene, 'title');

  await p.click('new');
  await p.frames(5);
  await p.page.keyboard.type('Turnip');
  await p.frames(60);
  assert.equal(await heard(), `Pell: ${nameRemark('turnip')}`);
  await p.shot('secret-name');
  await p.press('Enter', 5);
  await p.story();
  await p.until(({ targets }) => targets.some((t) => t.id.startsWith('choice:')), { what: 'the first question' });
  const before = await p.state();
  for (let i = 0; i < CARD_CLICKS; i++) await p.clickAt(...middle(CARD_BOX));
  assert.equal(await heard(), `Pell: ${CARD_WORDS[0]}`);
  await p.shot('secret-card');
  assert.deepEqual(await p.state(), before);
  await p.click((await p.look()).targets.find((t) => t.id.startsWith('choice:')).id);
  assert.equal((await p.look()).view.step, 1, 'the reading goes on under it');
}));

test('a unit sheet: the portrait answers, and nobody is changed by it', () => play({ game: gameInCamp() }, async (p, heard) => {
  await p.click('army');
  const before = await p.state();
  const hodd = Object.values(before.units).find((unit) => unit.character === 'hodd');
  await p.click((await p.look()).targets.find((t) => t.id.startsWith('unit:')).id);
  await p.click('inspect');
  for (let i = 0; i < 40 && (await p.look()).view.unit !== hodd.id; i++) await p.click('next');
  for (let i = 0; i < PRODS; i++) await p.clickAt(...middle(PORTRAIT_BOX));
  assert.equal(await heard(), prodded(hodd, PRODS));
  await p.shot('secret-prod');
  assert.deepEqual(await p.state(), before);
}));

for (const mapId of Object.keys(SIGNS).filter((id) => content.maps[id])) {
  test(`the sign on ${mapId} can be read, and is no order to anybody`, () => {
    const game = mapId === 'map1' ? gameOnMap([]) : gameInCamp();
    if (mapId !== 'map1') game.mapsOpen = [mapId];
    return play({ game }, async (p, heard) => {
      if (mapId !== 'map1') {
        await p.click('march');
        await p.story();
      }
      await p.until(({ scene }) => scene === 'map', { what: 'the map' });
      for (let i = 0; i < 20; i++) {
        const { scene, targets } = await p.look();
        if (scene === 'dialogue') await p.story();
        else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
        else break;
        await p.frames(3);
      }
      await p.frames(600); // let the news go by
      const spot = signSpot(content.maps[mapId]);
      const where = async () => {
        const { camera } = (await p.look()).view;
        return [(spot.x + 0.5) * 16 - camera.x, (spot.y + 0.5) * 16 - camera.y + 24];
      };
      for (let [key, far] of [['KeyD', async () => (await where())[0] - 300], ['KeyS', async () => (await where())[1] - 180]]) {
        for (let i = 0; i < 100 && (await far()) > 0; i++) {
          await p.page.keyboard.down(key);
          await p.frames(5);
          await p.page.keyboard.up(key);
          const at = (await p.look()).view.camera;
          await p.frames(1);
          if (i > 3 && at.x === 0 && at.y === 0) break;
        }
      }
      const before = await p.state();
      for (const line of SIGNS[mapId].lines) {
        const [x, y] = await where();
        const point = await p.page.evaluate(([a, b]) => window.__game.toPage(a, b), [x, y]);
        await p.page.mouse.move(point.x, point.y);
        await p.frames(2);
        assert.equal(await heard(), line);
        if (line === SIGNS[mapId].lines[0]) await p.shot(`secret-sign-${mapId}`);
        await p.clickAt(x, y);
      }
      assert.deepEqual(await p.state(), before);
    });
  });
}
