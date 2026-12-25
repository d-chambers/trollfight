// Slips of the hand and awkward names: a double click, Enter on an empty field, and the widest letters there are.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { content } from '../../src/data/index.js';
import { gameOnMap, placeSquad, startPlayer } from './player.mjs';

let p;
let squads;
before(async () => {
  const game = gameOnMap([], { ticks: 60 });
  for (const { id } of content.maps.map1.events) game.map.events[id] = true;
  squads = [placeSquad(game, 9.5, 16.5), placeSquad(game, 9.5, 16.5), placeSquad(game, 9.5, 16.5)];
  game.units[game.leaderId].name = 'W'.repeat(16);
  game.leaderName = 'W'.repeat(16);
  p = await startPlayer({ game });
  await calm();
});
after(() => p?.close());

async function calm() {
  for (let i = 0; i < 30; i++) {
    const { scene, targets, view } = await p.look();
    if (scene === 'dialogue') await p.story();
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (i > 4) {
      if (!view.paused) await p.press('Space');
      return;
    }
    await p.frames(10);
  }
}
const target = async (start) => (await p.look()).targets.find((t) => t.id.startsWith(start));
/** Two quick clicks on the same place, with a few frames between them. */
async function twice(id) {
  const t = await target(id);
  assert.ok(t?.enabled, id);
  const at = await p.page.evaluate(([x, y]) => window.__game.toPage(x, y), [t.x + t.w / 2, t.y + t.h / 2]);
  await p.page.mouse.move(at.x, at.y);
  for (let i = 0; i < 2; i++) {
    await p.frames(3);
    await p.page.mouse.down();
    await p.page.mouse.up();
  }
  await p.frames(3);
  assert.deepEqual((await p.look()).view.toasts.filter((text) => /way/.test(text)), [], 'no order was tried');
}
const marching = async () => Object.values((await p.state()).map.deployed).filter((squad) => squad.side === 'player' && squad.path.length).length;
/** Long enough that the next click is no longer part of a double one. */
const wait = () => p.page.waitForTimeout(450);

test('a double click on a row of the crowd list only picks the squad', async () => {
  await p.click((await target('crowd:')).id);
  await twice(`who:${squads[1]}`);
  assert.equal((await p.look()).view.selected, squads[1]);
  assert.equal(await marching(), 0);
});

test('a double click on Back to the game only closes the menu', async () => {
  await wait();
  await p.click('menu');
  await twice('resume');
  assert.equal((await p.look()).scene, 'map');
  assert.equal((await p.look()).view.selected, squads[1]);
  assert.equal(await marching(), 0);
});

test('a double click on Send only sends the squad out', async () => {
  await wait();
  await p.click('deploy');
  await p.frames(5);
  await p.shot('slips-deploy');
  await twice('send');
  assert.equal((await p.look()).scene, 'map');
  assert.equal(await marching(), 0);
});

test('a click elsewhere straight after closing a window is an order', async () => {
  await wait();
  await p.click(`roster:${squads[0]}`);
  await p.frames(60);
  await p.click('menu');
  await p.click('resume');
  const goal = async () => (await p.state()).map.deployed[squads[0]].path.at(-1);
  await p.click('site:soakham');
  const first = await goal();
  assert.ok(first, 'the first click');
  const { soakham } = (await p.look()).view.points;
  await p.clickAt(soakham.x, soakham.y + 40);
  assert.notDeepEqual(await goal(), first, 'and the next');
});

test('the widest name fits the formation and the save list', async () => {
  await p.click('army');
  await p.frames(5);
  await p.shot('slips-army');
  await p.press('Escape', 5);
  await p.click('menu');
  await p.save('1');
  await p.frames(5);
  await p.shot('slips-saves');
  assert.deepEqual(await p.trouble(), []);
});

test('Enter on an empty name keeps the field open', async () => {
  const q = await startPlayer();
  try {
    await q.click('new');
    await q.frames(5);
    await q.page.keyboard.type('ab');
    await q.press('Backspace');
    await q.press('Backspace');
    await q.press('Enter', 3);
    await q.page.keyboard.type('cd');
    await q.frames(2);
    assert.equal((await q.look()).view.name, 'cd');
    await q.press('Enter', 5);
    assert.equal((await q.state()).leaderName, 'cd');
  } finally {
    await q.close();
  }
});
