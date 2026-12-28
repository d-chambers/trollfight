// Saving by hand and by itself, and loading after the page is opened again.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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

test('a game is downloaded from any slot and from the menu, and loads in a browser that has none', { timeout: 150000 }, async () => {
  const g = await walk({ query: '&seed=7' });
  const fetchFile = async (id) => {
    const coming = g.page.waitForEvent('download');
    await g.go(id);
    const download = await coming;
    return { name: download.suggestedFilename(), text: await readFile(await download.path(), 'utf8') };
  };
  const give = async (text) => {
    const coming = g.page.waitForEvent('filechooser');
    await g.go('file');
    await (await coming).setFiles({ name: 'any.save', mimeType: '', buffer: Buffer.from(text) });
    await g.page.waitForTimeout(200);
    await g.frames(3);
  };
  try {
    await g.stop();
    await g.trial();
    await g.frames(100);
    const saved = await g.state();
    await g.go('menu');
    await g.go('save');
    const now = await fetchFile('download');
    assert.match(now.name, /^trollfight-.+-\d{4}-\d\d-\d\d\.save$/);
    await g.go('slot:1');
    await g.go('close');
    await g.go('load');
    const slot = await fetchFile('download:1');
    assert.equal(slot.text.slice(slot.text.indexOf('\n')), now.text.slice(now.text.indexOf('\n')), 'the same game');
    const [, , start] = (await fetchFile('download:checkpoint')).text.split('\n');
    assert.equal(JSON.parse(start).map.id, saved.map.id, 'the start of the stage can still be tried again from a file');
    assert.ok(await g.see('download:auto'), 'the autosave can be downloaded too');

    // Over a game in progress it asks first.
    await give(slot.text);
    assert.equal((await g.now()).scene, 'confirm');
    await g.go('no');

    await g.page.evaluate(() => { window.__game.setLoop(false); localStorage.clear(); });
    await g.page.addInitScript(() => { if (!sessionStorage.cleared) { localStorage.clear(); sessionStorage.cleared = '1'; } });
    await g.page.reload();
    await g.page.waitForFunction(() => window.__game?.scene);
    await g.stop();
    assert.equal(await g.see('continue'), null, 'nothing is saved here');
    await g.go('load');
    await give('{"game":"pigeon-city"}');
    assert.equal((await g.now()).scene, 'load', 'another kind of file changes nothing');
    await give(slot.text);
    await g.go('begin');
    await g.until(async ({ scene }) => scene === 'map');
    const back = await g.state();
    assert.deepEqual([back.map.id, back.gold, back.steps, Object.keys(back.units).length], [saved.map.id, saved.gold, saved.steps, Object.keys(saved.units).length]);
    await g.page.reload();
    await g.page.waitForFunction(() => window.__game?.scene);
    await g.stop();
    assert.ok(await g.see('continue'), 'the file became the autosave');
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
