// Two tabs of one browser: only one of them saves, and the other says so.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { gameInCamp, saved, startPlayer } from './player.mjs';

let p;
after(() => p?.close());

test('a second tab takes over saving, and the first can take it back', async () => {
  p = await startPlayer({ game: Object.assign(gameInCamp(3), { gold: 4321 }) });
  await p.click('march');
  await p.story();
  while ((await p.state()).map.tick < 60) {
    await p.page.evaluate(() => window.__game.step(60));
    await p.story();
  }
  const owner = () => p.page.evaluate(() => JSON.parse(localStorage.getItem('trollfight.save.auto').split('\n')[0]).meta.leaderName);

  const other = await p.page.context().newPage();
  const errors = [];
  other.on('pageerror', (error) => errors.push(error.stack));
  await other.goto(p.page.url());
  await other.waitForFunction(() => window.__game?.scene);
  await other.evaluate(() => window.__game.setLoop(false));
  const click = async (id) => {
    const at = await other.evaluate((wanted) => {
      const t = window.__game.targets.find((target) => target.id === wanted);
      return window.__game.toPage(t.x + t.w / 2, t.y + t.h / 2);
    }, id);
    await other.mouse.click(at.x, at.y);
    await other.evaluate(() => window.__game.runFrames(3));
  };

  // Only looking at the title takes nothing.
  assert.equal((await p.look()).scene, 'map');
  await click('new');
  await click('yes');
  await other.keyboard.type('Second');
  await other.keyboard.press('Enter');
  await other.evaluate(() => window.__game.runFrames(5));
  assert.equal(await owner(), 'Second');

  await p.page.waitForFunction(() => window.__game.scene === 'elsewhere');
  await p.frames(3);
  await p.shot('elsewhere');
  await p.press('Escape');
  assert.equal((await p.look()).scene, 'elsewhere');
  await p.page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  assert.equal(await owner(), 'Second', 'the first tab leaves the autosave alone');

  await p.click('here');
  assert.equal((await p.look()).scene, 'map');
  assert.equal(await owner(), 'Moss');
  await other.waitForFunction(() => window.__game.scene === 'elsewhere');
  await other.evaluate(() => window.__game.runFrames(2));
  await other.close({ runBeforeUnload: false });
  assert.equal(await owner(), 'Moss');

  // A lost map does not take over the autosave.
  const lost = await p.state();
  lost.map.status = 'lost';
  lost.leaderName = 'Loser';
  await p.reload();
  await p.page.evaluate((entries) => entries.forEach(([key, value]) => localStorage.setItem(key, value)), saved('1', lost));
  await p.load('1');
  assert.equal((await p.look()).scene, 'defeat');
  await p.page.evaluate(() => {
    const text = localStorage.getItem('trollfight.tab');
    localStorage.setItem('trollfight.tab', '0'.repeat(text.length));
    window.dispatchEvent(new StorageEvent('storage', { key: 'trollfight.tab' }));
  });
  await p.page.waitForFunction(() => window.__game.scene === 'elsewhere');
  await p.frames(1);
  await p.click('here');
  assert.equal((await p.look()).scene, 'defeat');
  assert.equal(await owner(), 'Moss');

  await p.reload();
  await p.click('continue');
  const { gold, map } = await p.state();
  assert.equal(gold, 4321);
  assert.ok(map.tick > 0);
  assert.deepEqual([...await p.trouble(), ...errors], []);
});
