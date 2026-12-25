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

test('a click on a troll beside an item buys it and puts it on', async () => {
  await p.click('trade');
  const { targets } = await p.look();
  let row;
  for (const { id } of targets.filter((t) => t.id.startsWith('item:'))) {
    await p.click(id);
    row = (await p.look()).targets.find((t) => t.id.startsWith('give:') && t.enabled);
    if (row && !(await p.state()).items[id.slice(5)]) break;
    row = null;
  }
  assert.ok(row, 'something here is of use to somebody');
  const itemId = (await p.look()).view.chosen;
  const before = await p.state();
  await p.shot('shop-give');
  await p.click(row.id);
  const after = await p.state();
  assert.ok(Object.values(after.units[row.id.slice(5)].equip).includes(itemId), 'it is worn');
  assert.ok(after.gold < before.gold, 'and paid for');
  assert.equal(after.items[itemId] ?? 0, 0, 'with none left over');
  await p.clickAt(row.x + 20, row.y + 5);
  assert.equal((await p.state()).gold, after.gold, 'a second click there buys nothing for the next in line');
  assert.ok((await p.look()).view.toasts.some((text) => /now has/.test(text)));
  await p.shot('shop-given');
  await p.click('tab:hire');
  await p.shot('shop-hire');
  await p.press('Escape');
  assert.deepEqual(await p.trouble(), []);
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

test('looking at units moves nobody; Move does, and Undo puts them back', async () => {
  const { squad } = (await p.look()).view;
  const members = async () => Object.fromEntries((await p.state()).squads[squad].members.map(({ unitId, row, col }) => [unitId, `${row}${col}`]));
  const before = await members();
  const [a, b] = (await p.look()).targets.filter((t) => t.id.startsWith('unit:')).map((t) => t.id);
  await p.click(a);
  await p.click(b);
  assert.deepEqual(await members(), before);
  await p.click('move');
  await p.click(a);
  const moved = await members();
  assert.equal(moved[b.slice(5)], before[a.slice(5)]);
  assert.equal(moved[a.slice(5)], before[b.slice(5)]);
  await p.click('undo');
  assert.deepEqual(await members(), before);
});

test('the right button lets go of a unit being dragged', async () => {
  const { targets } = await p.look();
  const unit = targets.find((t) => t.id.startsWith('unit:'));
  const cell = targets.find((t) => /^[a-z]+:[0-2]:\d$/.test(t.id));
  const before = (await p.state()).squads;
  const [from, to] = await p.page.evaluate((list) => list.map((t) => window.__game.toPage(t.x + t.w / 2, t.y + t.h / 2)), [unit, cell]);
  await p.page.mouse.move(from.x, from.y);
  await p.page.mouse.down();
  await p.frames(1);
  await p.page.mouse.move(to.x, to.y, { steps: 3 });
  await p.frames(1);
  await p.page.mouse.down({ button: 'right' });
  await p.frames(1);
  await p.page.mouse.up();
  await p.page.mouse.up({ button: 'right' });
  await p.frames(1);
  assert.deepEqual((await p.state()).squads, before, 'nobody moved');
  // The next click is an ordinary one again.
  await p.click(unit.id);
  assert.equal((await p.look()).view.selected, unit.id.slice(5));
  await p.click(unit.id);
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
