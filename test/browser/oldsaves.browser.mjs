// Saves of the first released build, daa708c, in today's game. saves/daa708c.json is what that build left in the
// browser's storage after a first battle; the sim's saves/daa708c.json holds one game for each kind of moment.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { createStorage } from '../../src/core/storage.js';
import { startPlayer } from './player.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const released = Object.entries(read('./saves/daa708c.json'));
const { version, saves } = read('../sim/saves/daa708c.json');
const players = [];
after(() => Promise.all(players.map((p) => p.close())));
async function begin(stored) {
  const p = await startPlayer({ stored });
  players.push(p);
  return p;
}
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

test('what the released build left behind continues, saves, loses and tries again', async () => {
  const p = await begin(released);
  await p.click('continue');
  await p.story();
  const { map, leaderName, seed } = await p.state();
  assert.deepEqual([map.id, leaderName, seed], ['map1', 'Bo', 7]);
  await p.click('menu');
  await p.save('2');
  await p.reload();
  await p.load('2');
  await lose(p);
  await p.click('retry');
  const again = await p.state();
  assert.deepEqual([again.map.id, again.map.tick, again.leaderName, again.seed], ['map1', 0, 'Bo', 7]);
  assert.deepEqual(await p.trouble(), []);
});

test('an old save beside the map start of another game does not try that one', async () => {
  const other = released.map(([key, text]) => {
    if (!key.endsWith('checkpoint')) return [key, text];
    const items = new Map();
    const store = createStorage({ getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k) });
    store.save('checkpoint', { version, data: saves.find((save) => save.when === 'dialogue').data, meta: JSON.parse(text.split('\n')[0]).meta });
    return [key, items.get(key)];
  });
  const p = await begin(other);
  await p.load('1');
  await lose(p);
  assert.equal((await p.look()).targets.find((t) => t.id === 'retry').enabled, false);
});

test('an old save older than the shared map start does not take it for its own', async () => {
  const p = await begin(released.map(([key, text]) => {
    if (!key.endsWith('checkpoint')) return [key, text];
    const items = new Map();
    const store = createStorage({ getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k) });
    const [head, data] = text.split('\n');
    store.save('checkpoint', { version, data: JSON.parse(data), meta: JSON.parse(head).meta }); // the same map, begun again just now
    return [key, items.get(key)];
  }));
  await p.load('1');
  await lose(p);
  assert.equal((await p.look()).targets.find((t) => t.id === 'retry').enabled, false);
});

test('every kind of moment opens and plays on', async () => {
  for (const { when, data } of saves) {
    const items = new Map();
    const store = createStorage({ getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v), removeItem: (k) => void items.delete(k) });
    store.save('1', { version, data, meta: { leaderName: data.leaderName, mapId: data.map?.id ?? null, day: 1, reputation: 50, activity: 'march' } });
    const p = await begin([...items]);
    await p.click('continue');
    if ((await p.look()).scene === 'battle') await p.fight();
    // News from the battle comes before any talk about it.
    await p.frames(2);
    while ((await p.look()).targets.some((t) => t.id === 'continue')) await p.click('continue');
    await p.story();
    if ((await p.look()).scene === 'camp') {
      await p.click('march');
      await p.story();
    }
    const { steps } = await p.state();
    await p.page.evaluate(() => window.__game.step(200));
    await p.frames(5);
    assert.ok((await p.state()).steps > steps, when);
    assert.deepEqual(await p.trouble(), [], when);
    await p.close();
    players.pop();
  }
});
