// Optional journeys: the choice in camp, what is said about them, and the way back.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { finishMap } from '../../src/sim/mapstate.js';
import { gameInCamp, saved, startPlayer, talkThrough } from './player.mjs';

/** A stand-in made from map1, for as long as there is no side1. Runs here and in the page. */
function standIn(data) {
  data.maps.side1 ??= {
    ...structuredClone(data.maps.map1), id: 'side1', name: 'The Drowned Toll', opens: { after: 'map1', before: 'map2' }, unlocks: [], events: [], intro: undefined, outro: undefined, camp: undefined,
    briefing: 'The old toll house has been under water since the thaw, and somebody is still taking the toll. A boat goes in the morning.',
  };
}
standIn(content);

/** The camp after map1, as the game is saved there. */
function between({ side = true } = {}) {
  const game = gameInCamp(5);
  if (!side) return game;
  game.mapsWon = ['map1'];
  game.mapsOpen = ['map2', 'side1'];
  return game;
}
/** Load a game that may be on the stand-in. */
async function begin(game, start = null) {
  const p = await startPlayer({ stored: saved('1', game, start) });
  await p.page.evaluate(async (source) => {
    const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
    new Function(`return ${source}`)()(data);
  }, String(standIn));
  await p.load('1');
  return p;
}
async function camp(options) {
  const p = await begin(between(options));
  await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
  return p;
}
/** Out on the journey, an hour in, with some gold spent, and how it began. */
function away() {
  const game = between();
  assert.ok(sim.issue(content, game, { type: 'startMap', mapId: 'side1' }).ok);
  const start = structuredClone(game);
  talkThrough(game);
  for (let i = 0; i < 60; i++) {
    sim.step(content, game);
    talkThrough(game);
  }
  game.gold -= 100;
  return { game, start };
}

test('camp offers the main road and an optional journey, and says what each is', async () => {
  const p = await camp();
  try {
    const { view, targets } = await p.look();
    assert.equal(view.next, 'map2', 'the main road is chosen at first');
    const rows = targets.filter((t) => t.id.startsWith('map:'));
    assert.deepEqual(rows.map((t) => t.id), ['map:map2', 'map:side1']);
    await p.shot('camp-main');
    await p.click('map:side1');
    await p.frames(2);
    assert.equal((await p.look()).view.next, 'side1');
    await p.shot('camp-side');
    // Going on along the main road closes the journey, so it asks.
    await p.click('map:map2');
    await p.click('march');
    assert.equal((await p.look()).scene, 'confirm');
    await p.shot('camp-leave-behind');
    await p.click('no');
    assert.equal((await p.look()).scene, 'camp');
    await p.click('map:side1');
    await p.click('march');
    await p.story();
    assert.equal((await p.state()).map.id, 'side1');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('with one road there is nothing to choose and nothing to confirm', async () => {
  const p = await camp({ side: false });
  try {
    assert.ok(!(await p.look()).targets.some((t) => t.id.startsWith('map:')));
    await p.shot('camp-one-road');
    await p.click('march');
    await p.story();
    assert.equal((await p.state()).map.id, 'map1');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('a journey can be given up from the menu, and camp is as it was', async () => {
  const { game, start } = away();
  const p = await begin(game, start);
  try {
    await p.until(({ scene }) => scene === 'map' || scene === 'dialogue', { what: 'the map' });
    await p.story();
    await p.click('menu');
    await p.shot('side-menu');
    await p.click('turnBack');
    await p.shot('side-give-up');
    await p.click('yes');
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    const after = await p.state();
    assert.equal(after.gold, start.gold);
    assert.equal(after.map, null);
    assert.ok((await p.look()).targets.some((t) => t.id === 'map:side1'), 'it can be tried again');
    // The camp has nothing to give up.
    await p.click('menu');
    assert.ok(!(await p.look()).targets.some((t) => t.id === 'turnBack'));
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('a lost journey can be tried again, or left for the camp', async () => {
  const { game, start } = away();
  game.map.sites[content.maps.side1.sites.find(({ type, owner }) => type === 'base' && owner === 'player').id].owner = 'enemy';
  finishMap(content, game, 'lost');
  const p = await begin(game, start);
  try {
    const { targets } = await p.until(({ scene }) => scene === 'defeat', { what: 'the defeat' });
    await p.shot('side-defeat');
    for (const id of ['retry', 'turnBack', 'load', 'title']) {
      const t = targets.find((entry) => entry.id === id);
      assert.ok(t?.enabled && t.y + t.h <= 360, id);
    }
    await p.click('turnBack');
    await p.click('yes');
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    assert.equal((await p.state()).gold, start.gold);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('a won journey leads back to camp, by the same fire, with the main road ahead', async () => {
  const { game, start } = away();
  finishMap(content, game, 'won');
  talkThrough(game);
  const p = await begin(game, start);
  try {
    const { targets } = await p.until(({ scene }) => scene === 'victory', { what: 'the victory' });
    assert.equal(targets.find((t) => t.id === 'leaveMap').label, 'Back to camp');
    await p.shot('side-victory');
    await p.click('leaveMap');
    await p.story();
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    await p.shot('side-camp-after');
    assert.equal((await p.look()).view.next, 'map2');
    assert.ok(!(await p.look()).targets.some((t) => t.id.startsWith('map:')));
    await p.click('march');
    await p.story();
    assert.equal((await p.state()).map.id, 'map2');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('the music changes as soon as the story says so, and stays so', async () => {
  const { game, start } = away();
  const p = await begin(game, start);
  const music = () => p.page.evaluate(async () => (await import(new URL('src/audio/index.js', document.baseURI).href)).audioStatus().music);
  const arrange = (happens) => p.page.evaluate(async (now) => {
    const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
    data.maps.side1.musicWhen = [{ when: { type: 'flag', flag: 'test_broken' }, music: 'map3' }];
    if (now) data.maps.side1.events.push({ id: 'test_breaks', when: { type: 'time', day: 1, hour: 0 }, effects: [{ type: 'flag', flag: 'test_broken', value: true }], once: true });
  }, happens);
  try {
    await p.until(({ scene }) => scene === 'map' || scene === 'dialogue', { what: 'the map' });
    await p.story();
    assert.notEqual(await music(), 'map3');
    await arrange(true);
    for (let i = 0; i < 40 && (await music()) !== 'map3'; i++) {
      const { view, targets } = await p.look();
      if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (view.paused) await p.press('Space');
      await p.frames(5);
    }
    assert.equal(await music(), 'map3');
    // A window opened and closed keeps it.
    await p.click('log');
    await p.press('Escape');
    assert.equal(await music(), 'map3');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('the King says himself that he is coming, and nothing says it before him', async () => {
  const game = gameInCamp(5);
  game.mapsOpen = ['finale'];
  assert.ok(sim.issue(content, game, { type: 'startMap', mapId: 'finale' }).ok);
  talkThrough(game);
  const def = content.maps.finale;
  for (const { id } of def.events) if (!id.startsWith('king_walks')) game.map.events[id] = true;
  game.map.tick = (9 * 24 + 20 - def.startHour) * content.rules.ticksPerHour - 20;
  // The Parade stands still, and only the King is to come.
  for (const id of Object.keys(game.map.deployed)) if (id !== 'king_first') game.map.deployed[id].order = { type: 'hold' };
  game.events = [];
  const p = await startPlayer({ game });
  try {
    for (let i = 0; i < 100 && (await p.look()).scene !== 'dialogue'; i++) {
      const { view } = await p.look();
      assert.doesNotMatch(view.notice ?? '', /The King is walking/);
      if (view.notice) await p.click('continue');
      else if (view.paused) await p.press('Space');
      await p.frames(2);
    }
    assert.match((await p.look()).view.line, /The King is walking down the hall/);
    await p.story();
    for (let i = 0; i < 10; i++) {
      assert.doesNotMatch((await p.look()).view.notice ?? '', /The King is walking/);
      await p.frames(2);
    }
    assert.ok((await p.look()).view.log.some((text) => /The King is walking to the Court Door/.test(text)), 'the log has it');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});
