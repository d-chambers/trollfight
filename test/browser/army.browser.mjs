// Looking after the army in camp: formations by drag and drop, equipment, promotion, trade and hiring.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { gameInCamp, startPlayer } from './player.mjs';

let p;
before(async () => { p = await startPlayer({ game: gameInCamp() }); });
after(() => p?.close());

test('buying, selling and hiring', async () => {
  await p.click('trade');
  const { gold, items, units } = await p.state();
  const itemId = (await p.look()).targets.find((t) => t.id.startsWith('item:')).id.slice(5);
  const had = items[itemId] ?? 0;
  await p.click(`item:${itemId}`);
  await p.press('KeyB');
  await p.press('KeyB');
  assert.ok((await p.state()).gold < gold);
  assert.equal((await p.state()).items[itemId], had + 2);
  await p.click('tab:sell');
  await p.click(`item:${itemId}`);
  await p.press('KeyB');
  assert.equal((await p.state()).items[itemId] ?? 0, had + 1);
  await p.click('tab:hire');
  await p.click('hire');
  assert.equal(Object.keys((await p.state()).units).length, Object.keys(units).length + 1);
  await p.press('Escape');
});

test('dragging moves a unit in its formation', async () => {
  await p.click('army');
  const { targets } = await p.look();
  const first = targets.find((t) => t.id.startsWith('unit:'));
  const cell = targets.find((t) => /^[a-z]+:1:\d$/.test(t.id));
  await p.drag(first.id, cell.id);
  const member = Object.values((await p.state()).squads).flatMap((squad) => squad.members).find((entry) => `unit:${entry.unitId}` === first.id);
  assert.deepEqual([member.row, member.col], cell.id.split(':').slice(1).map(Number));
});

test('a unit in reserve leads a new squad', async () => {
  const count = Object.keys((await p.state()).squads).length;
  const reserve = (await p.look()).targets.find((t) => t.id.startsWith('reserve:'));
  await p.click(reserve.id);
  await p.click('lead');
  await p.frames(5);
  const squads = Object.values((await p.state()).squads);
  assert.equal(squads.length, count + 1);
  assert.equal(squads.at(-1).leaderId, reserve.id.slice(8));
});

test('equipment changes hands on the unit sheet', async () => {
  const state = await p.state();
  const { targets } = await p.look();
  await p.click(targets.find((t) => t.id.startsWith('squad:')).id);
  await p.click(`unit:${state.leaderId}`);
  await p.click('inspect');
  await p.click('slot:weapon');
  const equip = (await p.look()).targets.find((t) => t.id.startsWith('equip:') && t.id !== 'equip:none' && t.enabled);
  assert.ok(equip, 'there is something to put on');
  await p.click(equip.id);
  assert.equal((await p.state()).units[state.leaderId].equip.weapon, equip.id.slice(6));
  await p.press('Escape'); // closes the list of things that fit
  await p.press('Escape');
});

test('every promotion says what it asks for', async () => {
  const { units, squads } = await p.state();
  const unit = Object.values(units).find((entry) => entry.class === 'bridgehand');
  const squad = Object.values(squads).find((entry) => entry.members.some((member) => member.unitId === unit.id));
  await p.click(`squad:${squad.id}`);
  await p.click(`unit:${unit.id}`);
  await p.click('inspect');
  await p.click('tab:promote');
  const paths = (await p.look()).targets.filter((t) => t.id.startsWith('promote:'));
  assert.ok(paths.length > 0);
  for (const path of paths) if (!path.enabled) assert.ok(path.reason.length > 5, path.id);
  await p.press('Escape');
  await p.press('Escape');
  assert.equal((await p.look()).scene, 'camp');
});

test('every disabled control gives a reason, and nothing went wrong', async () => {
  for (const target of (await p.look()).targets) if (!target.enabled) assert.ok(target.reason, target.id);
  assert.deepEqual(await p.trouble(), []);
});
