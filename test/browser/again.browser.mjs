// Lessons after a talk with scenery, trolls just brought back, and names and texts that were too long for their place.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { gameInCamp, gameOnMap, placeSquad, startPlayer } from './player.mjs';

async function play(game, body) {
  const p = await startPlayer({ game });
  try {
    await body(p);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}

test('a lesson straight after a talk with scenery keeps it, and is never told over black', async () => {
  const game = gameOnMap([], { ticks: 60 });
  const { map1_tansy: talk } = content.story.scenes;
  const [lesson] = Object.values(content.story.scenes).filter((scene) => scene.id.startsWith('tut_') && !scene.background);
  game.dialogue = { sceneId: 'map1_tansy', nodeId: talk.start, line: 0, background: talk.background, music: null, squadId: null };
  game.dialogueQueue = [{ sceneId: lesson.id, squadId: null }];
  await play(game, async (p) => {
    await p.until(({ scene }) => scene === 'dialogue', { what: 'the talk' });
    let seen = null;
    for (let i = 0; i < 60 && !seen; i++) {
      const { scene, view, targets } = await p.look();
      if (scene !== 'dialogue') break;
      if ((await p.state()).dialogue.sceneId === lesson.id) seen = view;
      else if (targets.some((t) => t.id.startsWith('choice:'))) await p.click(targets.find((t) => t.id.startsWith('choice:')).id);
      else await p.press('Space');
    }
    assert.ok(seen, 'the lesson came straight after');
    assert.ok(seen.scenery, 'with something behind it');
    await p.frames(40);
    await p.shot('lesson-after-talk');
  });
});

test('somebody brought back is said to be weak', async () => {
  const game = gameOnMap([], { ticks: 60 });
  game.gold = 5000;
  const temple = content.maps.map1.sites.find((entry) => entry.type === 'temple');
  Object.assign(game.map.sites[temple.id], { owner: 'player', found: true, liberated: true });
  const own = placeSquad(game, temple.x + 0.5, temple.y + 0.5);
  game.map.deployed[own].siteId = temple.id;
  const fallen = Object.values(game.units).find((unit) => !game.squads[own].members.some(({ unitId }) => unitId === unit.id));
  fallen.hp = 0;
  await play(game, async (p) => {
    for (let i = 0; i < 20; i++) {
      const { scene, view, targets } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (scene === 'map' && view.paused) break;
      else await p.frames(3);
    }
    await p.click('roster:' + own);
    await p.click('here');
    await p.click('revive');
    await p.click(`revive:${fallen.id}`);
    await p.shot('revive-weak');
    await p.press('Escape');
    const { hp } = (await p.state()).units[fallen.id];
    assert.ok((await p.look()).view.log.some((text) => text.includes(`with ${hp} of`) && /rest before a fight/.test(text)));
  });
});

test('long names and the longest supplies fit', async () => {
  const game = gameInCamp();
  const [squad] = Object.values(game.squads);
  squad.name = "Bartholomew Mudd's squad";
  const supplies = Object.values(content.items).filter((item) => item.type === 'consumable');
  for (const { id } of supplies) game.items[id] = 2;
  await play(game, async (p) => {
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    await p.click('army');
    await p.click(`squad:${squad.id}`);
    await p.frames(20);
    await p.shot('long-squad-name');
    await p.click(`unit:${squad.leaderId}`);
    await p.click('inspect');
    await p.click('tab:items');
    await p.frames(20);
    await p.shot('supplies');
  });
});
