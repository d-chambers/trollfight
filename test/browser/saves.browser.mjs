// Options, saving, loading and playing without a mouse.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { gameInCamp, startPlayer } from './player.mjs';

let p;
before(async () => { p = await startPlayer({ game: gameInCamp() }); });
after(() => p?.close());

test('a game saves to a slot, changes, and loads back', async () => {
  const { gold } = await p.state();
  await p.save('2');
  if ((await p.look()).scene !== 'camp') await p.press('Escape');
  await p.click('trade');
  await p.press('KeyB');
  assert.notEqual((await p.state()).gold, gold);
  await p.press('Escape');
  await p.click('menu');
  await p.load('2');
  assert.equal((await p.look()).scene, 'camp');
  assert.equal((await p.state()).gold, gold);
});

test('a battle saved half way goes on after loading', async () => {
  await p.click('march');
  await p.story();
  await p.sendOut(null, 'soakham');
  await p.marchTo('battle');
  await p.until(({ targets }) => targets.some((t) => t.id === 'pause'), { what: 'the controls' });
  await p.frames(100);
  await p.story();
  await p.press('Escape');
  await p.save('3');
  const { battle } = (await p.state()).map;
  assert.ok(battle.log.length > 0);
  await p.reload();
  await p.load('3');
  assert.equal((await p.look()).scene, 'battle');
  assert.deepEqual((await p.state()).map.battle.input, battle.input);
  await p.fight();
  await p.story();
  assert.equal((await p.look()).scene, 'map');
});

test('the questionnaire starts over after closing the game in the middle of it', async () => {
  await p.reload();
  await p.click('new');
  if ((await p.look()).scene === 'confirm') await p.click('yes');
  await p.frames(5);
  await p.page.keyboard.type('Fern');
  await p.press('Enter', 5);
  await p.story();
  const choices = ({ targets }) => targets.some((t) => t.id.startsWith('choice:'));
  await p.until(choices);
  await p.click((await p.look()).targets.find((t) => t.id.startsWith('choice:')).id);
  await p.until(choices);
  await p.click('back'); // the question before
  await p.until(choices);
  await p.click('back'); // the menu
  await p.save('2');
  await p.reload();
  await p.load('2');
  assert.equal((await p.look()).scene, 'questionnaire');
  await p.until(choices);
});

test('options last through a reload', async () => {
  await p.reload();
  await p.click('options');
  await p.click('battleSpeed:4');
  await p.click('screenShake');
  await p.reload();
  const settings = JSON.stringify(await p.page.evaluate(() => JSON.parse(localStorage.getItem('trollfight.settings'))));
  assert.match(settings, /"battleSpeed":4/);
  assert.match(settings, /"screenShake":false/);
});

test('the keyboard alone starts a new game', async () => {
  for (let i = 0; i < 12 && (await p.look()).scene === 'title'; i++) {
    await p.press('Tab');
    if ((await p.look()).targets.find((t) => t.focused)?.id === 'new') await p.press('Enter', 5);
  }
  assert.notEqual((await p.look()).scene, 'title');
});

test('nothing went wrong', async () => assert.deepEqual(await p.trouble(), []));
