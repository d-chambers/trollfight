// Help where it is needed: what beats a marshal, one question about skipping, reviving many at once, trolls left at home, and the fallen on the march.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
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
async function quiet(p) {
  for (let i = 0; i < 20; i++) {
    const { scene, view, targets } = await p.look();
    if (scene === 'dialogue') await p.story();
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (scene === 'map' && view.paused) return;
    else await p.frames(3);
  }
}

test('a battle lost to a marshal says how to beat one', async () => {
  await play(gameInCamp(), async (p) => {
    const [lost, knows, other, won] = await p.page.evaluate(async () => {
      const { marshalHint } = await import(new URL('src/scenes/battleresult.js', document.baseURI).href);
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const said = (squadId, tactic, winner) => marshalHint({ ask: { mapDef: () => data.maps.map1, squadData: () => ({ tactic }) } }, { left: { squadId: 's1' }, right: { squadId, name: 'Them', leaderId: 'x', units: [{ id: 'x', name: 'Marshal Ebba Marrable' }] } }, { winner });
      const boss = data.maps.map1.enemies.find((entry) => entry.boss).id;
      return [said(boss, 'best', 'right'), said(boss, 'leader', 'right'), said('soakham_watch', 'best', 'right'), said(boss, 'best', 'left')];
    });
    assert.match(lost, /If Marshal Ebba Marrable falls.*Leader tactic/);
    assert.deepEqual([knows, other, won], ['', '', '']);
  });
});

test('skipping is asked about once, and only where a choice lies ahead', async () => {
  const { scenes } = content.story;
  const inScene = (sceneId) => {
    const game = gameOnMap([], { ticks: 60 });
    const scene = scenes[sceneId];
    game.dialogue = { sceneId, nodeId: scene.start, line: 0, background: scene.background ?? null, music: null, squadId: null };
    return game;
  };
  await play(inScene('map1_tansy'), async (p) => {
    await p.click('skip');
    assert.equal((await p.look()).scene, 'confirm');
    await p.click('no');
    await p.click('skip');
    assert.equal((await p.look()).scene, 'confirm'); // nothing was skipped, so it is asked again
    await p.click('yes');
    const choice = (await p.look()).targets.find((t) => t.id.startsWith('choice:') && t.enabled);
    await p.click(choice.id);
    await p.click('skip');
    assert.notEqual((await p.look()).scene, 'confirm');
  });
  const plain = Object.keys(scenes).find((id) => Object.values(scenes[id].nodes).every(({ choices = [] }) => !choices.length));
  await play(inScene(plain), async (p) => {
    await p.click('skip');
    assert.notEqual((await p.look()).scene, 'confirm');
  });
});

/** Four fallen, a temple of ours, and a squad in it or not. */
function laidOut({ present, gold = 5000 }) {
  const game = gameOnMap([], { ticks: 60 });
  game.gold = gold;
  const temple = content.maps.map1.sites.find((entry) => entry.type === 'temple');
  Object.assign(game.map.sites[temple.id], { owner: 'player', found: true, liberated: true });
  const own = placeSquad(game, temple.x + (present ? 0.5 : 4.5), temple.y + 0.5);
  if (present) game.map.deployed[own].siteId = temple.id;
  const fallen = Object.values(game.units).filter((unit) => !game.squads[own].members.some(({ unitId }) => unitId === unit.id)).slice(0, 4).map(({ id }) => id);
  for (const id of fallen) game.units[id].hp = 0;
  return { game, temple, own, fallen };
}
const toTemple = async (p, temple, own) => {
  await quiet(p);
  if (own) {
    await p.click(`roster:${own}`);
    await p.click('here');
  } else await p.click(`site:${temple.id}`);
  if (!(await p.look()).targets.some((t) => t.id === 'revive')) await p.shot('no-revive');
  await p.click('revive');
};

test('a temple brings everybody back with one click and one message', async () => {
  const { game, temple, own, fallen } = laidOut({ present: true });
  await play(game, async (p) => {
    await toTemple(p, temple, own);
    await p.shot('revive-all');
    await p.click('reviveAll');
    const { units, gold } = await p.state();
    assert.ok(fallen.every((id) => units[id].hp > 0));
    assert.ok(gold < 5000);
    const { toasts } = (await p.look()).view;
    assert.equal(toasts.filter((text) => /back on their feet/.test(text)).length, 1, toasts.join());
  });
});

test('a temple with nobody of ours in it, or too little gold, says so in the window', async () => {
  for (const options of [{ present: false }, { present: true, gold: 10 }]) {
    const { game, temple, own } = laidOut(options);
    await play(game, async (p) => {
      await toTemple(p, temple, options.present && own);
      const button = (await p.look()).targets.find((t) => t.id === 'reviveAll');
      assert.equal(button.enabled, false);
      assert.match(button.reason, options.present ? /You need \d+ gold/ : /squad standing there/);
      await p.shot(`revive-refused-${options.present ? 'gold' : 'nobody'}`);
    });
  }
});

test('deploying tells of trolls who are in no squad, and leads to Army', async () => {
  const game = gameOnMap([], { ticks: 60 });
  await play(game, async (p) => {
    await quiet(p);
    await p.press('KeyB');
    assert.equal((await p.look()).scene, 'deploy');
    await p.shot('deploy-spare');
    await p.click('makeSquad');
    assert.equal((await p.look()).scene, 'army');
    await p.press('Escape');
    assert.equal((await p.look()).scene, 'deploy');
  });
});

test('marching on with fallen trolls is mentioned once', async () => {
  const game = gameInCamp();
  for (const unit of Object.values(game.units).filter(({ id }) => id !== game.leaderId).slice(-2)) unit.hp = 0;
  await play(game, async (p) => {
    await p.click('march');
    assert.equal((await p.look()).scene, 'confirm');
    await p.shot('march-fallen');
    await p.click('no');
    await p.click('march');
    await p.story();
    assert.equal((await p.look()).scene, 'map');
  });
});

test('whoever holds five cards is told once how to play one', async () => {
  const drawn = (n) => {
    const game = gameOnMap([], { ticks: 60 });
    const cards = Object.keys(content.cards);
    game.cards = cards.slice(0, n);
    game.deck = cards.slice(n);
    game.events = [{ type: 'cardDrawn', cardId: cards[n - 1] }];
    return game;
  };
  for (const [n, told] of [[4, 0], [5, 1]]) await play(drawn(n), async (p) => {
    await p.until(({ scene, view }) => scene === 'map' && view.log, { what: 'the map' });
    await p.frames(5);
    const { log } = (await p.look()).view;
    assert.equal(log.filter((text) => /press Tarot/.test(text)).length, told, log.join('\n'));
  });
});

test('the fallen can be revived in camp, also from the question before marching', async () => {
  const game = gameInCamp();
  game.gold = 5000;
  const fallen = Object.values(game.units).filter(({ id }) => id !== game.leaderId).slice(-2);
  for (const unit of fallen) unit.hp = 0;
  await play(game, async (p) => {
    await p.shot('camp-fallen');
    await p.click('march');
    await p.shot('march-fallen');
    await p.click('other');
    assert.equal((await p.look()).scene, 'revive');
    await p.click(`revive:${fallen[0].id}`);
    assert.ok((await p.state()).units[fallen[0].id].hp > 0);
    await p.shot('camp-revive');
    await p.press('Escape');
    await p.click('revive');
    await p.click(`revive:${fallen[1].id}`);
    await p.press('Escape');
    assert.ok(!(await p.look()).targets.some((t) => t.id === 'revive'), 'nobody is left to revive');
    await p.click('march');
    assert.notEqual((await p.look()).scene, 'confirm');
  });
});

test('going back to an old trade is not called a promotion, and is asked about', async () => {
  const game = gameInCamp();
  const leaving = (unit) => sim.promotions(content, game, unit.id).find(({ classId }) => !content.classes[unit.class].promotions.some(({ to }) => to === classId));
  const unit = Object.values(game.units).find((entry) => leaving(entry)?.ok);
  assert.ok(unit, 'somebody has an old trade');
  const { classId } = leaving(unit);
  const squad = Object.values(game.squads).find((entry) => entry.members.some(({ unitId }) => unitId === unit.id));
  await play(game, async (p) => {
    await p.click('army');
    if (squad) await p.click(`squad:${squad.id}`);
    await p.click(squad ? `unit:${unit.id}` : `reserve:${unit.id}`);
    await p.click('inspect');
    await p.click('tab:promote');
    const button = (await p.look()).targets.find((t) => t.id === `promote:${classId}`);
    assert.equal(button.label, 'Go back');
    await p.click(button.id);
    await p.shot('go-back');
    await p.click('no');
    assert.equal((await p.state()).units[unit.id].class, unit.class);
    await p.click(button.id);
    await p.click('yes');
    assert.equal((await p.state()).units[unit.id].class, classId);
  });
});

test('a fallen leader is said to stand up today or tomorrow, as it is', async () => {
  for (const [hours, day] of [[1, 'tomorrow'], [18, 'today']]) {
    const game = gameOnMap([], { ticks: 60 });
    game.map.tick = hours * content.rules.ticksPerHour;
    game.units[game.leaderId].hp = 0;
    game.events = [{ type: 'unitDied', unitId: game.leaderId }];
    await play(game, async (p) => {
      const { view } = await p.until(({ view: now }) => /not dead/.test(now?.notice), { what: 'the news' });
      assert.match(view.notice, new RegExp(`stand up again ${day} at 06:00`));
    });
  }
});
