// The trial battle with a whole army: marching, shopping, hiring, several battles, a card.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

test('the trial is played through several battles with a card and a hire', { timeout: 90000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  try {
    await g.stop();
    await g.trial();
    for (const id of ['squads', 'deploy', 'deploy']) await g.go(id);
    await g.press('Escape');
    const { map: { deployed } } = await g.state();
    assert.equal(Object.values(deployed).filter(({ side }) => side === 'player').length, 3, 'two more squads are on the map');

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
    await g.go('close');
    assert.equal(Object.keys((await g.state()).units).length, before + 1);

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
