// The trial battle with a whole army: marching, shopping, hiring, several battles, a card.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

test('the trial is played through several battles with a card and a hire', { timeout: 90000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  try {
    await g.stop();
    await g.trial();
    for (const id of ['squads', 'deploy', 'squads', 'deploy']) await g.go(id); // whoever is sent out is chosen for its march
    await g.press('Escape');
    const { map: { deployed } } = await g.state();
    const ours = Object.values(deployed).filter(({ side }) => side === 'player').map(({ id }) => id);
    assert.equal(ours.length, 3, 'two more squads are on the map');

    // Clicked again and again at one point, the pile at the base hands over every squad.
    const first = ours[1];
    const at = await g.page.evaluate((id) => {
      const { x, y } = window.__game.view.squads.find((one) => one.id === id);
      return window.__game.toPage(x, y);
    }, first);
    const picked = [];
    for (let i = 0; i < 4; i++) {
      await g.page.mouse.click(at.x, at.y);
      await g.frames(3);
      picked.push((await g.now()).view.selected.squad);
    }
    assert.deepEqual([...picked.slice(0, 3)].sort(), [...ours].sort());
    assert.equal(picked[3], picked[0]);

    // A speed closes the squad's window and lets time run.
    await g.go('speed:2');
    const { view: running } = await g.now();
    assert.deepEqual([running.selected, running.paused, running.holding], [null, false, false]);

    // A right click beside a town is meant for the town.
    await g.go('squad:s17');
    await g.go('march');
    await g.ground(10.3, 14.3, 'right');
    assert.deepEqual((await g.state()).map.deployed.s17.path.at(-1), { x: 9.5, y: 13.5 });
    await g.until(async () => (await g.state()).map.sites.millbank.owner === 'player');
    await g.until(async ({ scene }) => scene === 'map' && !(await g.state()).map.deployed.s17.path.length);
    await g.go('squad:s17');
    await g.go('shop');
    await g.go('trade');
    await g.go('close');
    assert.equal(Object.values((await g.state()).items).reduce((sum, n) => sum + n, 0), 1);
    const before = Object.keys((await g.state()).units).length;
    if (!await g.see('hire')) await g.go('squad:s17');
    await g.go('hire');
    await g.go('hire');
    const { units, squads } = await g.state();
    assert.equal(Object.keys(units).length, before + 1);
    // The squad is full now: the window has closed, and the map says who came.
    const { scene, view } = await g.now();
    assert.equal(scene, 'map');
    assert.ok(view.lines.includes(`${Object.values(units).at(-1).name} joined ${squads.s17.name}`), view.lines.at(-1));

    let played = null;
    const seen = await g.until(async ({ scene }, { battles }) => scene === 'defeat' || (played && battles >= 4), {
      async fight(n) {
        if (!n) {
          // Everything a battle offers is there from the first moment, with a label.
          const labels = await g.page.evaluate(() => Object.fromEntries(window.__game.targets.map(({ id, label }) => [id, label])));
          for (const id of ['cards', 'tactics', 'retreat', 'pause', 'speed', 'skip']) assert.ok(labels[id], `${id} can be clicked`);
          await g.go('tactics');
          await g.go('tactic:weak');
          assert.equal((await g.state()).map.battle.tactics.left, 'weak');
        }
        if (played || !await g.see('cards')) return;
        const hand = (await g.state()).cards;
        await g.go('cards');
        for (const id of hand) {
          await g.go(`card:${id}`);
          if (!await g.see('play')) continue; // it would change nothing here
          await g.go('play');
          assert.equal((await g.state()).cards.length, hand.length - 1);
          played = id;
          break;
        }
        if (!played) await g.go('cancel');
      },
    });
    assert.ok(seen.battles >= 3, `${seen.battles} battles`);
    assert.ok(played, 'a card was played');
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});

test('a base left alone is lost, but not without a warning', { timeout: 60000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  try {
    await g.stop();
    await g.trial();
    const [own] = Object.keys((await g.state()).map.deployed);
    await g.page.evaluate((squadId) => window.__game.issue({ type: 'move', squadId, to: { x: 2.5, y: 32.5 } }), own);
    await g.go('speed:4');
    let warned = false;
    await g.until(async ({ scene, view }) => {
      if (scene === 'map') {
        warned ||= view.lines.some((line) => line.includes('near our base'));
        if (!view.holding && !view.paused) await g.frames(120);
      }
      return scene === 'defeat';
    });
    assert.equal((await g.state()).map.reason, 'base_lost');
    assert.ok(warned, 'the enemy was called out on the way');
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});

test('a battle played on by the test tools does not leave its screen behind', { timeout: 60000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  try {
    await g.stop();
    await g.trial();
    const jump = (until) => g.page.evaluate((wanted) => window.__game.fastForward({ until: wanted }), until);
    await jump('battle');
    await g.frames(4);
    assert.equal((await g.now()).scenes.at(-1), 'battle');
    await jump('march');
    await g.frames(4);
    const { activity, scenes } = await g.now();
    assert.equal(activity, 'march');
    assert.deepEqual(scenes, ['map']);
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
