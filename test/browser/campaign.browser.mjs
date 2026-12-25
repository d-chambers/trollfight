// From the title to a freed town, by mouse.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startPlayer } from './player.mjs';

let p;
before(async () => { p = await startPlayer(); });
after(() => p?.close());

test('a new player gets from the title to camp', async () => {
  await p.newGame({ name: 'Moss', skip: false });
  const game = await p.state();
  assert.equal(game.leaderName, 'Moss');
  assert.notEqual(game.leaderType, null);
});

test('a squad deploys and marches where it is told', async () => {
  await p.click('march');
  await p.story();
  await p.click('deploy');
  const { chosen } = (await p.look()).view;
  const places = async () => Object.fromEntries((await p.state()).squads[chosen].members.map(({ unitId, row, col }) => [`unit:${unitId}`, `cell:${row}:${col}`]));
  const before = await places();
  const [one, other] = Object.keys(before);
  const empty = (await p.look()).targets.find((t) => t.id.startsWith('cell:')).id;
  await p.drag(one, empty);
  assert.equal((await places())[one], empty, 'dragged to an empty place before leaving');
  await p.click(other);
  assert.ok((await p.look()).view.toasts.some((text) => text.includes('drag')), 'a plain click says how');
  assert.ok((await p.look()).view.toastBoxes.length > 0, 'where it can be seen');
  await p.shot('deploy-dragged');
  await p.drag(one, other);
  assert.deepEqual([(await places())[one], (await places())[other]], [before[other], empty], 'dragged onto someone, they swap');
  await p.press('Escape');
  await p.sendOut(null, 'soakham');
  const { deployed } = (await p.state()).map;
  const [entry] = Object.values(deployed).filter((squad) => squad.side === 'player');
  assert.ok(entry.path.length > 0);
  assert.equal((await p.look()).view.paused, true, 'time waits until the player says go');
});

test('a battle takes orders: speed, pause, tactic, a card, and says why retreat must wait', async () => {
  await p.marchTo('battle');
  await p.until(({ scene, targets }) => scene === 'battle' && targets.some((t) => t.id === 'cards'), { what: 'the controls' });
  await p.click('speed:2');
  assert.equal((await p.look()).view.speed, 2);
  await p.click('pause');
  const { targets, view } = await p.look();
  assert.equal(view.paused, true);
  const retreat = targets.find((t) => t.id === 'retreat');
  assert.equal(retreat.enabled, false);
  assert.match(retreat.reason, /first round/);
  await p.click('tactic:weak');
  assert.equal((await p.state()).map.battle.tactics.left, 'weak');
  const { cards } = await p.state();
  await p.openCards();
  await p.press('Escape');
  assert.equal((await p.state()).cards.length, cards.length, 'looking costs nothing');
  await p.openCards();
  await p.click('playCard');
  assert.equal((await p.state()).cards.length, cards.length - 1);
  await p.click('pause');
});

test('the battle ends with a result that explains itself, then the map returns', async () => {
  const { view } = await p.until(({ scene, view: now, targets }) => scene === 'battle' && now.result && targets.some((t) => t.id === 'continue'), { tries: 900, what: 'a result' });
  assert.ok(['left', 'right', 'draw'].includes(view.result.winner));
  assert.deepEqual(view.score, view.result.damage);
  await p.click('continue');
  await p.story();
  assert.equal((await p.look()).scene, 'map');
});

test('freeing a town shows it and hands over a card', async () => {
  await p.marchTo('liberation');
  const { view } = await p.look();
  await p.takeCard();
  const state = await p.state();
  assert.equal(state.map.sites[view.siteId].owner, 'player');
  if (view.cardId) assert.ok(state.cards.includes(view.cardId));
});

test('an enemy squad can be scouted', async () => {
  await p.story();
  const { view } = await p.look();
  const enemy = Object.values((await p.state()).map.deployed).find((squad) => squad.side !== 'player' && view.points[squad.id]?.x > 20 && view.points[squad.id].x < 480 && view.points[squad.id].y > 60 && view.points[squad.id].y < 270);
  await p.press('Escape'); // let go of our own squad, so the click looks instead of marching
  await p.click(`token:${enemy.id}`);
  await p.press('KeyI');
  assert.equal((await p.look()).scene, 'scout');
  await p.press('Escape');
});

test('nothing went wrong on the way', async () => assert.deepEqual(await p.trouble(), []));
