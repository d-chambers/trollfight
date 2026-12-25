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
  await p.shot('march-both'); // the main road closes the side road, and some have fallen
  await p.click('yes');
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
  const lost = await p.page.evaluate(async () => {
    const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
    // Nobody defends the bridge; somebody comes for it in the end.
    for (let i = 0; i < 60; i++) {
      const { matched, activity } = window.__game.fastForward({ until: 'defeat', maxSteps: 40000 });
      if (matched) return true;
      if (activity !== 'dialogue' || window.__game.issue({ type: 'dialogueNext' }).ok) continue;
      const { sceneId, nodeId } = window.__game.state.dialogue;
      data.story.scenes[sceneId].nodes[nodeId].choices.some(({ id }) => window.__game.issue({ type: 'dialogueChoose', choiceId: id }).ok);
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

const lastDay = won('finale');
/** From the won finale, through the last scene with one choice, to its ending. */
async function endWith(choice, dealsKept = 0) {
  const game = structuredClone(lastDay);
  // Whatever the headless player did, this company could go either way.
  game.reputation = 90;
  game.units[game.leaderId].alignment = 60;
  game.flags.story_dob_paid = true;
  game.flags.story_kept = dealsKept;
  delete game.flags.story_end;
  game.dialogue = { sceneId: 'finale_outro', nodeId: content.story.scenes.finale_outro.start, line: 0, background: 'standing_court', music: 'dialogue', squadId: null };
  const p = await begin(game);
  await p.until(({ scene }) => scene === 'dialogue', { what: 'the last scene' });
  await p.read([choice]);
  await p.click('leaveMap');
  await p.story();
  return p;
}

for (const choice of ['hearth', 'crown', 'ashes']) {
  test(`the choice "${choice}" leads to its own ending`, async () => {
    const p = await endWith(choice);
    await p.until(({ scene }) => scene === 'ending', { what: 'an ending' });
    assert.equal((await p.state()).ending, choice);
    await p.frames(130);
    await p.shot(`ending-${choice}`);
    assert.deepEqual((await p.look()).view.toasts, []);
    assert.deepEqual(await p.trouble(), []);
  });
}

test('three deals never paid back close the way to "hearth"', async () => {
  const p = await endWith('hearth', 3);
  await p.until(({ scene }) => scene === 'ending', { what: 'an ending' });
  assert.notEqual((await p.state()).ending, 'hearth');
  assert.deepEqual(await p.trouble(), []);
});

test('late in the campaign a unit takes up a better trade', async () => {
  const p = await begin(won('map3'));
  await p.click('leaveMap');
  await p.story();
  await p.until(({ scene }) => scene === 'camp', { what: 'the last camp' });
  const state = await p.state();
  const ready = Object.values(state.units).flatMap((unit) => {
    const step = content.classes[unit.class].promotions.find(({ to }) => sim.promotions(content, state, unit.id).some((entry) => entry.ok && entry.classId === to));
    return step ? [{ unit, to: step.to }] : [];
  });
  assert.ok(ready.length, 'somebody has learned enough by now');
  const { unit, to } = ready[0];
  assert.ok((await p.look()).targets.some((t) => t.id === 'todo'), 'camp says so');
  await p.click('army');
  const squad = Object.values(state.squads).find((entry) => entry.members.some((member) => member.unitId === unit.id));
  if (squad) await p.click(`squad:${squad.id}`);
  await p.click(squad ? `unit:${unit.id}` : `reserve:${unit.id}`);
  await p.click('inspect');
  await p.click('tab:promote');
  await p.shot('promote-late');
  await p.click(`promote:${to}`);
  assert.equal((await p.state()).units[unit.id].class, to);
  assert.deepEqual(await p.trouble(), []);
});

test('the last map leads through the choice to an ending and the credits', async () => {
  const p = await begin(structuredClone(lastDay));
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
