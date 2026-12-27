// Saving by hand and by itself, and loading after the page is opened again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

test('a game is saved, the page reloaded, and the game goes on', { timeout: 150000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  const reload = async () => {
    await g.page.reload();
    await g.page.waitForFunction(() => window.__game?.scene);
    await g.stop();
  };
  try {
    await g.stop();
    await g.trial();
    await g.go('squad:s6');
    await g.go('site:reedham');
    await g.frames(200);
    await g.go('menu');
    await g.go('save');
    await g.go('slot:1');
    const saved = await g.state();
    await reload();
    await g.go('load');
    await g.go('slot:1');
    await g.go('begin');
    await g.until(async ({ scene }) => scene === 'map');
    const back = await g.state();
    assert.deepEqual([back.map.id, back.gold, Object.keys(back.units).length], [saved.map.id, saved.gold, Object.keys(saved.units).length]);
    assert.ok(back.map.deployed.s6.path.length > 0, 'the squad is still on its way');
    await reload();
    await g.go('continue');
    assert.equal((await g.state()).map.id, 'trial', 'the autosave is there too');
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
