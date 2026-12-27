// The first stage, won by clicking, and what comes after it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

test('stage 1 is won with the mouse, and new ways open on the chart', { timeout: 90000 }, async () => {
  const g = await walk({ query: '&seed=11' });
  try {
    await g.stop();
    await g.newGame('bbcacb');
    const at = (siteId) => async () => (await g.state()).map.sites[siteId].owner === 'player';
    await g.march('s6', 8.5, 8.5);
    await g.until(at('nethercote'));
    await g.until(async ({ scene }) => scene === 'map' && (await g.state()).map.noons >= 1);
    await g.go('squads');
    await g.go('deploy');
    const boss = async () => {
      const { map } = await g.state();
      return Object.keys(map.deployed).filter((id) => ['s6', 's13'].includes(id) && !map.deployed[id].path.length);
    };
    // Both squads go for the commander, again and again, until he falls.
    const seen = await g.until(async ({ scene }) => {
      if (scene === 'victory') return true;
      if (scene === 'map') for (const id of await boss()) {
        await g.go(`squad:${id}`);
        await g.go('site:greywatch');
      }
      return false;
    });
    assert.ok(seen.battles >= 1);
    await g.go('continue');
    const trail = [];
    for (let i = 0; i < 200 && (await g.now()).scene !== 'chart'; i++) {
      const { scene } = await g.now();
      if (trail.at(-1) !== scene) trail.push(scene);
      if (scene === 'story') await g.talk();
      else if (['joined', 'gift', 'visit'].includes(scene)) await g.press('Enter');
      await g.frames(10);
    }
    assert.equal((await g.now()).scene, 'chart', trail.join(', '));
    assert.ok(await g.wait('stage:stage02'), 'the next stage is on the chart');
    assert.deepEqual((await g.state()).mapsWon, ['stage01']);
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
