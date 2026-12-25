// How a map and the story end, starting from games the headless player has brought there.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { playCampaign } from '../../tools/players.mjs';
import { gameInCamp, startPlayer } from './player.mjs';

const players = [];
const begin = async (game) => {
  const p = await startPlayer({ game });
  players.push(p);
  return p;
};
after(() => Promise.all(players.map((p) => p.close())));

/** The first game won as far as `lastMap`. */
function won(lastMap) {
  for (let seed = 1; seed < 40; seed++) {
    const { game } = playCampaign(content, { seed, styleName: 'aggressive', lastMap });
    if (sim.activity(game) === 'victory' && game.map?.id === lastMap) return game;
  }
  throw new Error(`Nobody won ${lastMap}`);
}

test('a won map shows what it took, and leads to camp and the next map', async () => {
  const p = await begin(won('map1'));
  assert.equal((await p.look()).scene, 'victory');
  await p.shot('victory');
  await p.click('leaveMap');
  await p.story();
  await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
  await p.shot('camp2');
  await p.click('march');
  await p.story();
  assert.equal((await p.look()).scene, 'map');
  assert.equal((await p.state()).map.id, 'map2');
  await p.frames(30);
  await p.shot('map-two');
  assert.deepEqual(await p.trouble(), []);
});

test('a lost base ends the map, and it can be tried again', async () => {
  const p = await begin(gameInCamp(3));
  await p.click('march');
  await p.story();
  const lost = await p.page.evaluate(() => {
    // Nobody defends the bridge; somebody comes for it in the end.
    for (let i = 0; i < 60; i++) {
      const { matched, activity } = window.__game.fastForward({ until: 'defeat', maxSteps: 40000 });
      if (matched) return true;
      if (activity === 'dialogue') window.__game.issue({ type: 'dialogueNext' });
    }
    return false;
  });
  assert.ok(lost, 'the base falls');
  await p.story();
  await p.until(({ scene }) => scene === 'defeat', { what: 'the defeat screen' });
  await p.shot('defeat');
  await p.click('retry');
  await p.story();
  const state = await p.state();
  assert.equal(state.map.id, 'map1');
  assert.equal((await p.look()).scene, 'map');
  assert.deepEqual(await p.trouble(), []);
});

test('the last map leads through the choice to an ending and the credits', async () => {
  const p = await begin(won('finale'));
  await p.click('leaveMap');
  await p.story();
  await p.until(({ scene }) => scene === 'ending', { what: 'an ending' });
  await p.frames(130);
  await p.shot('ending');
  await p.click('credits');
  await p.frames(300);
  await p.shot('credits');
  await p.press('Escape');
  assert.equal((await p.look()).scene, 'title');
  assert.deepEqual(await p.trouble(), []);
});

test('a temple brings back the fallen', async () => {
  const game = gameInCamp(5);
  const squad = Object.values(game.squads).find((entry) => entry.leaderId === game.leaderId);
  const fallen = squad.members.find((member) => member.unitId !== game.leaderId).unitId;
  const p = await begin(game);
  await p.click('march');
  await p.story();
  await p.sendOut(squad.id, 'drowned_bell');
  await p.marchTo('liberation');
  await p.takeCard();
  await p.story();
  // Death arrives by save: the shortest way to a fallen squadmate standing at a temple.
  const state = await p.state();
  state.units[fallen].hp = 0;
  const later = await begin(state);
  await later.until(({ scene }) => scene === 'map');
  await later.click(`token:${squad.id}`);
  await later.click('here');
  await later.click('revive');
  await later.shot('revive');
  await later.click(`revive:${fallen}`);
  assert.ok((await later.state()).units[fallen].hp > 0);
  assert.deepEqual([...await p.trouble(), ...await later.trouble()], []);
});
