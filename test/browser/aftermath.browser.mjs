// What is left after losing or winning: the fallen, the last one standing, quiet victories, and long place names.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { gameInCamp, placeSquad, startPlayer, talkThrough } from './player.mjs';

async function play(game, body) {
  const p = await startPlayer({ game });
  try {
    await body(p);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}
/** The start of any map, without its lessons. */
function onMap(mapId) {
  const game = gameInCamp();
  game.mapsOpen = [mapId];
  assert.deepEqual(sim.issue(content, game, { type: 'startMap', mapId }), { ok: true });
  talkThrough(game);
  for (let i = 0; i < 60; i++) {
    sim.step(content, game);
    talkThrough(game);
  }
  for (const { id } of content.maps[mapId].events) if (id.startsWith('lesson_')) game.map.events[id] = true;
  return game;
}
/** Wave things on until `stop` holds. */
async function until(p, stop, note = () => {}) {
  for (let i = 0; i < 120; i++) {
    const now = await p.look();
    note(now);
    if (stop(now)) return now;
    if (now.scene === 'dialogue') await p.story();
    else if (now.scene === 'battle') await p.fight({ skip: true });
    else if (now.targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (now.view.paused) await p.click('pause');
    await p.frames(3);
  }
  throw new Error('That never came');
}
const fell = (game, squadId, keep = () => false) => {
  for (const { unitId } of game.squads[squadId].members) if (!keep(unitId)) game.units[unitId].hp = 0;
};
const LONG = 12;

for (const map of Object.values(content.maps)) {
  test(`every long place name on ${map.name} fits wherever it is shown`, async () => {
    const places = map.sites.filter(({ name }) => name.length > LONG);
    for (let from = 0; from < places.length; from += 2) {
      const game = onMap(map.id);
      for (const site of map.sites) game.map.sites[site.id].found = true;
      for (const id of Object.keys(game.map.deployed)) if (game.map.squads[id]) delete game.map.deployed[id];
      const some = places.slice(from, from + 2);
      for (const site of some) {
        const centre = { x: site.x + 0.5, y: site.y + 0.5 };
        const at = placeSquad(game, centre.x, centre.y);
        game.map.deployed[at].siteId = site.id;
        game.map.sites[site.id].owner = 'player';
        const base = map.sites.find((one) => one.type === 'base' && one.owner === 'player');
        const to = placeSquad(game, base.x + 0.5, base.y + 0.5);
        Object.assign(game.map.deployed[to], { path: [centre], state: 'moving' });
      }
      // Enough of them for the list to scroll, which leaves the least room.
      const own = Object.keys(game.map.deployed);
      while (Object.keys(game.map.deployed).length < content.rules.maxDeployed) placeSquad(game, map.sites[0].x + 0.5, map.sites[0].y + 0.5);
      await play(game, async (p) => {
        await until(p, ({ scene, view }) => scene === 'map' && !view.notice);
        if (!(await p.look()).view.paused) await p.press('Space');
        await p.shot(`names-${map.id}-${from}`);
        for (const id of own) {
          await p.click(`roster:${id}`);
          await p.frames(3);
        }
        for (const site of some) {
          await p.press('Escape');
          await p.click(`roster:${own[some.indexOf(site) * 2]}`);
          await p.click('here');
          await p.frames(2);
          for (const id of ['deployHere', 'trade', 'revive']) {
            if (!(await p.look()).targets.some((t) => t.id === id && t.enabled)) continue;
            await p.click(id);
            await p.frames(2);
            await p.press('Escape');
          }
        }
      });
    }
  });
}

test('where there is no temple, nobody promises one, and the place that can help is named', async () => {
  const game = onMap('finale');
  const own = placeSquad(game, 0, 0);
  const foe = Object.values(game.map.deployed).find(({ side }) => side === 'enemy');
  Object.assign(game.map.deployed[own], { x: foe.x - 0.7, y: foe.y });
  fell(game, own, (id) => id === game.squads[own].leaderId);
  game.units[game.squads[own].leaderId].hp = 1;
  game.items = {};
  await play(game, async (p) => {
    const { view } = await until(p, ({ view: now }) => /Everyone in/.test(now.notice ?? ''));
    const door = content.maps.finale.sites.find((entry) => entry.revives);
    assert.ok(view.notice.endsWith(`They are carried home. They can be brought back at ${door.name}.`), view.notice);
    assert.doesNotMatch(view.log.join(' '), /temple/);
    await p.shot('no-temple');
  });
});

test('squads with nobody standing come last, and the last one standing can be set free', async () => {
  const game = gameInCamp();
  const [first, second, third] = Object.keys(game.squads);
  const others = Object.keys(game.squads).filter((id) => id !== first && game.squads[id].leaderId !== game.leaderId && !game.squads[id].members.some(({ unitId }) => unitId === game.leaderId));
  const [wiped, lone] = others;
  assert.ok(first && second && third && lone);
  fell(game, wiped);
  const { leaderId } = game.squads[lone];
  fell(game, lone, (id) => id === leaderId);
  await play(game, async (p) => {
    await p.click('army');
    const rows = (await p.look()).targets.filter((t) => t.id.startsWith('squad:')).sort((a, b) => a.y - b.y);
    assert.equal(rows.at(-1).id, `squad:${wiped}`);
    await p.click(`squad:${lone}`);
    assert.ok(!(await p.look()).targets.some((t) => t.id === 'remove'));
    await p.shot('last-one');
    await p.click('release');
    assert.equal((await p.look()).scene, 'confirm', 'it asks first');
    await p.click('no');
    assert.ok((await p.state()).squads[lone]);
    await p.click('release');
    await p.click('yes');
    const state = await p.state();
    assert.equal(state.squads[lone], undefined);
    assert.ok((await p.look()).targets.some((t) => t.id === `reserve:${leaderId}` && t.enabled));
    await p.press('Escape');
    await p.click('march');
    await p.click('yes'); // two have fallen, and that is said once
    await p.story();
    await until(p, ({ scene, view }) => scene === 'map' && !view.notice);
    await p.click('deploy');
    const list = (await p.look()).targets.filter((t) => t.id.startsWith('choose:')).sort((a, b) => a.y - b.y);
    assert.equal(list.at(-1).id, `choose:${wiped}`);
    await p.shot('deploy-wiped');
  });
});

test('Rook is heard out before anything says the map is won, and then it is said quietly', async () => {
  const game = onMap('map3');
  const guard = game.map.deployed.linnet_guard;
  const own = placeSquad(game, guard.x - 0.7, guard.y);
  for (const { unitId } of game.map.squads.linnet_guard.members) game.map.units[unitId].hp = 1;
  for (const { unitId } of game.squads[own].members) Object.assign(game.units[unitId].stats, { agi: 200, dex: 200, str: 200 });
  await play(game, async (p) => {
    const seen = [];
    const { view } = await until(p, ({ scene }) => scene === 'victory', ({ scene, view: now }) => {
      if (now.result?.winner === 'left') seen.push('won');
      seen.push(scene);
    });
    assert.equal(seen.at(-2), 'dialogue', seen.join());
    assert.equal(view.quiet, true);
    assert.equal(view.said, false, 'a silence first');
    await p.frames(200);
    assert.equal((await p.look()).view.said, true);
    await p.shot('quiet-victory');
  });
});

test('choices appear under the line already read, and nothing is typed out again', async () => {
  const game = gameInCamp();
  const [sceneId, scene] = Object.entries(content.story.scenes).find(([, { nodes, start }]) => nodes[start].lines.length > 1 && nodes[start].choices?.length > 1 && !nodes[start].choices[0].when);
  game.dialogue = { sceneId, nodeId: scene.start, line: scene.nodes[scene.start].lines.length - 1, background: null, music: null, squadId: null };
  await play(game, async (p) => {
    await p.until(({ view }) => view.typed, { what: 'the last line' });
    const { line } = (await p.look()).view;
    await p.clickAt(320, 300);
    const { view } = await p.look();
    assert.equal(view.line, line);
    assert.ok(view.choices.length > 1);
    assert.ok(view.typed, 'it is not typed again');
  });
});
