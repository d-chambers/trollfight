// What a player can count on: autosaves, trying a map again, leaving, closing the page, and damaged saves.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { SAVE_VERSION } from '../../src/sim/index.js';
import { gameInCamp, gameOnMap, saved, startPlayer } from './player.mjs';

const players = [];
const begin = async (options) => {
  const p = await startPlayer(options);
  players.push(p);
  return p;
};
after(() => Promise.all(players.map((p) => p.close())));

/** A company nobody can take for another. */
const known = (game, gold = 4321) => Object.assign(game, { gold });
const headers = (p) => p.page.evaluate(() => Object.fromEntries(Object.entries(localStorage)
  .filter(([key]) => key.startsWith('trollfight.save.')).map(([key, text]) => [key.slice(16), JSON.parse(text.split('\n')[0])])));
/** Nobody defends the bridge until it falls. */
async function lose(p) {
  await p.page.evaluate(() => {
    const game = window.__game;
    for (let i = 0; i < 300 && !game.fastForward({ until: 'defeat', maxSteps: 40000 }).matched; i++) {
      const choice = game.view?.choices?.at(-1);
      game.issue(choice ? { type: 'dialogueChoose', choiceId: choice.id } : { type: 'dialogueNext' });
    }
  });
  await p.until(({ scene }) => scene === 'defeat', { what: 'defeat' });
}
/** Let map time pass. */
async function march(p) {
  const { tick } = (await p.state()).map;
  while ((await p.state()).map.tick < tick + 60) {
    await p.page.evaluate(() => window.__game.step(60));
    await p.story();
  }
}
/** Fail every write, as a full browser does. */
const fill = (p) => p.page.evaluate(() => {
  Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
});

test('trying again returns to this map of this game, whatever was played in between', async () => {
  const p = await begin({ game: known(gameInCamp(3)) });
  await p.click('march');
  await p.story();
  await p.sendOut(null, 'soakham');
  await march(p);
  await p.click('menu');
  await p.save('2');
  await p.reload();
  await p.newGame({ name: 'Other' });
  await p.click('march');
  await p.story();
  await p.reload();
  await p.load('2');
  assert.ok((await p.state()).map.tick > 0);
  await lose(p);
  await p.click('retry');
  for (let round = 0; round < 2; round++) {
    const { gold, leaderName, map, seed } = await p.state();
    assert.deepEqual([gold, leaderName, map.id, map.tick, seed], [4321, 'Moss', 'map1', 0, 3]);
    if (round === 0) {
      // Again after losing once more, and closing the page in between.
      await p.story();
      await p.frames(30);
      await p.reload();
      await p.click('continue');
      await p.story();
      await lose(p);
      await fill(p);
      await p.click('retry');
    }
  }
  assert.deepEqual(await p.trouble(), []);
});

test('closing the page keeps the moment it was closed', async () => {
  const p = await begin();
  await p.click('new');
  await p.frames(5);
  await p.page.keyboard.type('Fern');
  await p.press('Enter', 5);
  await p.reload();
  await p.click('continue');
  await p.story();
  assert.equal((await p.look()).scene, 'questionnaire');
  await p.reload();
  await p.click('continue');
  assert.equal((await p.state()).leaderName, 'Fern');
  assert.equal((await p.look()).scene, 'questionnaire');
  for (let i = 0; i < 6; i++) {
    const { targets } = await p.until((now) => now.targets.some((t) => t.id.startsWith('choice:')));
    await p.click(targets.find((t) => t.id.startsWith('choice:')).id);
  }
  await p.click('begin');
  await p.story();
  await p.until(({ scene }) => scene === 'camp');
  await p.click('march');
  await p.story();
  await p.sendOut(null, 'soakham');
  await march(p);
  const before = await p.state();
  assert.ok(before.map.tick > 20);
  await p.reload();
  await p.click('continue');
  assert.deepEqual(await p.state(), before);
  assert.deepEqual(await p.trouble(), []);
});

test('hiding the page saves, and looking into an old save does not', async () => {
  const p = await begin({ game: known(gameInCamp()) });
  const hide = () => p.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
  });
  await hide();
  assert.equal((await headers(p)).auto, undefined);
  await p.click('march');
  await p.story();
  const { savedAt } = (await headers(p)).auto;
  await march(p);
  await hide();
  const later = (await headers(p)).auto;
  assert.ok(later.savedAt > savedAt);
  await p.frames(1);
});

test('leaving says so when the game could not be saved', async () => {
  const p = await begin({ game: gameOnMap([null]) });
  await march(p);
  await p.click('menu');
  await p.click('quit');
  const kept = await p.state();
  assert.ok((await headers(p)).auto);
  await p.click('yes');
  assert.equal((await p.look()).scene, 'title');
  await p.click('continue');
  assert.deepEqual(await p.state(), kept);
  await march(p);
  await fill(p);
  await p.click('menu');
  await p.click('quit');
  await p.shot('leave-unsaved');
  assert.equal((await p.look()).targets.find((t) => t.id === 'yes').label, 'Leave anyway');
  await p.click('no');
  assert.equal((await p.look()).scene, 'menu');
  assert.deepEqual(await p.trouble(), []);
});

test('a game begun after storage was blocked can still be played', async () => {
  const p = await begin();
  await p.page.evaluate(() => {
    for (const name of ['getItem', 'setItem', 'removeItem', 'key']) Storage.prototype[name] = () => { throw new DOMException('denied', 'SecurityError'); };
  });
  await p.newGame();
  assert.equal((await p.look()).scene, 'camp');
  await p.click('menu');
  await p.click('quit');
  assert.equal((await p.look()).targets.find((t) => t.id === 'yes').label, 'Leave anyway');
  await p.click('yes');
  assert.equal((await p.look()).scene, 'title');
  assert.deepEqual(await p.trouble(), []);
});

test('a renamed leader is known by the new name everywhere', async () => {
  const p = await begin({ game: gameInCamp() });
  const { leaderId } = await p.state();
  await p.page.evaluate((unitId) => window.__game.issue({ type: 'renameUnit', unitId, name: 'Thistle' }), leaderId);
  await p.click('menu');
  await p.save('2');
  await p.reload();
  const { auto, 2: slot } = await headers(p);
  assert.deepEqual([auto.meta.leaderName, slot.meta.leaderName], ['Thistle', 'Thistle']);
});

test('Continue picks the newest save that works, and says what happened', async () => {
  const good = saved('1', known(gameInCamp()));
  const stamp = (entries, change) => entries.map(([key, text]) => [key, change(text)]);
  await new Promise((resolve) => { setTimeout(resolve, 5); });
  const [[key, text]] = saved('auto', gameInCamp());
  // A newer game's save: the same bytes with a higher version and the checksum to match.
  const { createStorage } = await import('../../src/core/storage.js');
  const items = new Map();
  createStorage({ getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k) })
    .save('auto', { version: SAVE_VERSION + 1, data: JSON.parse(text.split('\n')[1]), meta: JSON.parse(text.split('\n')[0]).meta });
  items.delete('trollfight.tab');
  const p = await begin({ stored: [...good, ...items] });
  await p.click('continue');
  assert.equal((await p.state()).gold, 4321);
  assert.match((await p.look()).view.toasts.join(), /Autosave could not be opened.*newer version.*Slot 1/);
  await p.frames(30);
  await p.shot('continue-other');

  const none = await begin({ stored: stamp([[key, text]], (whole) => whole.slice(0, -9)) });
  await none.frames(30);
  const { targets } = await none.look();
  assert.ok(!targets.some((t) => t.id === 'continue'));
  await none.shot('title-damaged');
  await none.click('load');
  await none.click('delete:auto');
  assert.deepEqual([...await p.trouble(), ...await none.trouble()], []);
});

test('saving is quick enough not to be seen', async () => {
  const p = await begin({ game: gameOnMap([null, null], { ticks: 3000 }) });
  await p.frames(30);
  await p.click('menu');
  const worst = await p.page.evaluate(async () => {
    const { createStorage } = await import(new URL('src/core/storage.js', document.baseURI).href);
    const { content } = await import(new URL('src/data/index.js', document.baseURI).href);
    const sim = await import(new URL('src/sim/index.js', document.baseURI).href);
    const data = window.__game.state;
    data.log = Array.from({ length: 1500 }, () => 'forty letters of a very long campaign...'); // 60 KB more
    const storage = createStorage(localStorage);
    storage.claim();
    const times = [];
    for (let i = 0; i < 30; i++) {
      const from = performance.now();
      storage.save('3', { version: sim.SAVE_VERSION, migrations: sim.migrations, validate: (game) => sim.validateGame(content, game), data, meta: {}, start: data });
      times.push(performance.now() - from);
    }
    return times.sort((a, b) => a - b)[15];
  });
  console.log(`  a save of a large game takes ${worst.toFixed(1)} ms`);
  assert.ok(worst < 10, `${worst} ms`);
});
