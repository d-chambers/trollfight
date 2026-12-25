// Giving orders on the map: towns with friends in them, messages that keep out of the way, sieges, and squads on one spot.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { gameInCamp, gameOnMap, startPlayer } from './player.mjs';

const crosses = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
let p;
let squads;

before(async () => {
  // Two squads stand together on the road, and an enemy has walked round them to the gate.
  const game = gameOnMap([{ x: 9.5, y: 16.5 }, { x: 9.5, y: 16.5 }], { ticks: 500 });
  squads = Object.keys(game.map.deployed).filter((id) => game.squads[id]);
  Object.assign(game.map.deployed.soakham_watch, { x: 4.5, y: 16.5, siteId: 'mudwick_span', path: [], order: { type: 'hold' } });
  p = await startPlayer({ game });
});
after(() => p?.close());

/** Let time run, waving things on, until something holds. */
const calm = async (stop) => {
  for (let i = 0; i < 300; i++) {
    const now = await p.look();
    if (stop(now)) return now;
    if (now.scene === 'dialogue') await p.story();
    else if (now.scene === 'battle') await p.fight({ skip: true });
    else if (now.targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (now.view.paused) await p.click('pause');
    await p.frames(10);
  }
  throw new Error('That never came');
};

test('squads on one spot are drawn apart, and each can be picked', async () => {
  await calm(({ scene, view }) => scene === 'map' && !view.notice);
  await p.frames(30);
  const { view, targets } = await p.look();
  const [a, b] = squads.map((id) => view.points[id]);
  assert.ok(Math.abs(a.x - b.x) >= 20, `${a.x} and ${b.x}`);
  for (const id of squads) assert.ok(targets.some((t) => t.id === `token:${id}`));
  await p.clickAt(a.x, a.y - 5);
  assert.equal((await p.look()).view.selected, squads[0]);
  await p.click(`roster:${squads[1]}`);
  assert.equal((await p.look()).view.selected, squads[1]);
  await p.press('Escape');
});

test('a siege stops the clock, says when the base falls and who can come', async () => {
  const { view, targets } = await calm(({ view: now }) => now.notice === 'siege');
  assert.ok(view.paused);
  assert.ok(view.sieges[0].hours > 5);
  for (const id of ['continue', 'goToBase', 'defend', ...squads.map((squad) => `rescue:${squad}`)]) assert.ok(targets.some((t) => t.id === id), id);
  for (const box of view.toastBoxes) for (const t of targets.filter(({ id }) => /^(continue|goToBase|defend|rescue)/.test(id))) assert.ok(!crosses(box, t), `${box.text} covers ${t.id}`);
  await p.click(`rescue:${squads[0]}`);
  assert.ok((await p.state()).map.deployed[squads[0]].path.length > 0);
  await p.click('goToBase');
  const after = await p.look();
  assert.equal(after.view.site, 'mudwick_span');
  assert.ok(after.view.paused, 'there is time to think');
  assert.ok(after.targets.some((t) => t.id === 'siege:mudwick_span'), 'the countdown stays');
});

test('the countdown survives saving and loading, and ends when the gate is clear', async () => {
  await p.press('Escape');
  await p.click('menu');
  await p.save('2');
  await p.reload();
  await p.load('2');
  await p.until(({ scene, view }) => scene === 'map' && view.sieges.length === 1, { what: 'the countdown after loading' });
  const { targets } = await calm(({ scene, view }) => scene === 'map' && view.sieges.length === 0);
  assert.ok(!targets.some((t) => t.id.startsWith('siege:')));
});

test('a squad can be sent to a town where a friend stands, and after an enemy', async () => {
  // A quiet morning: one squad at home, one on the road, and an enemy in the open.
  const game = gameOnMap([null, { x: 9.5, y: 16.5 }], { ticks: 200 });
  const [home, away] = Object.keys(game.map.deployed).filter((id) => game.squads[id]);
  Object.assign(game.map.deployed.pennywade_walkers, { x: 13.5, y: 19.5, siteId: null });
  const q = await startPlayer({ game });
  try {
    await q.until(({ scene }) => scene === 'map', { what: 'the map' });
    await q.story();
    for (let i = 0; i < 5 && (await q.look()).targets.some((t) => t.id === 'continue'); i++) await q.click('continue');
    if (!(await q.look()).view.paused) await q.press('Space');
    await q.click(`roster:${away}`);
    await q.frames(60);
    const { points } = (await q.look()).view;
    await q.clickAt(points[home].x, points[home].y - 5);
    assert.equal((await q.look()).view.selected, away, 'the friend was not picked instead');
    const goal = (await q.state()).map.deployed[away].path.at(-1);
    assert.ok(Math.hypot(goal.x - 4.5, goal.y - 16.5) < 0.6, 'on its way');
    // Shift is let go before the game gets round to the click.
    const spot = await q.page.evaluate(([x, y]) => window.__game.toPage(x, y), [points[away].x + 40, points[away].y]);
    await q.page.mouse.move(spot.x, spot.y);
    await q.frames(1);
    await q.page.keyboard.down('Shift');
    await q.page.mouse.down();
    await q.page.mouse.up();
    await q.page.keyboard.up('Shift');
    await q.frames(1);
    const { path } = (await q.state()).map.deployed[away];
    assert.ok(path.some(({ x, y }) => Math.hypot(x - goal.x, y - goal.y) < 0.01), 'the first goal stays on the way');
    assert.notDeepEqual(path.at(-1), goal);
    await q.clickAt(points.pennywade_walkers.x, points.pennywade_walkers.y - 5);
    assert.equal((await q.state()).map.deployed[away].pursuing, 'pennywade_walkers');
    await q.shot('pursuit');
    await q.clickAt(points[home].x, points[home].y - 5, { button: 'right' });
    assert.equal((await q.look()).view.selected, home, 'right click picks the friend');
    assert.deepEqual(await q.trouble(), []);
  } finally {
    await q.close();
  }
});

test('waiting for morning runs the night quickly and stops at dawn, or at any news', async () => {
  const q = await startPlayer({ game: gameOnMap([null, null], { ticks: 2100 }) });
  try {
    let mornings = 0;
    for (let i = 0; i < 60 && !mornings; i++) {
      const { scene, view, targets } = await q.look();
      if (scene === 'dialogue') await q.story();
      else if (scene === 'battle') await q.fight({ skip: true });
      else if (targets.some((t) => t.id === 'continue')) await q.click('continue');
      else if (view.toasts.some((text) => text.startsWith('It is morning'))) mornings++;
      else if (targets.some((t) => t.id === 'untilDawn' && t.label === 'Wait for morning')) await q.click('untilDawn');
      await q.frames(30);
    }
    assert.equal(mornings, 1);
    const { view, targets } = await q.look();
    assert.ok(view.paused, 'time to think about the day');
    assert.ok(!targets.some((t) => t.id === 'untilDawn'), 'no waiting by day');
    assert.deepEqual(await q.trouble(), []);
  } finally {
    await q.close();
  }
});

test('nothing went wrong', async () => assert.deepEqual(await p.trouble(), []));

test('Shift adds a place as a stop, and does not give up the way for a chase', async () => {
  const game = gameOnMap([null, { x: 9.5, y: 16.5 }], { ticks: 200 });
  const away = Object.keys(game.map.deployed).filter((id) => game.squads[id])[1];
  for (const id of Object.keys(game.map.deployed)) if (game.map.squads[id] && !['pennywade_walkers', 'soakham_watch'].includes(id)) delete game.map.deployed[id];
  Object.assign(game.map.deployed.pennywade_walkers, { x: 13.5, y: 19.5, siteId: null, path: [], order: { type: 'hold' } });
  const soakham = content.maps.map1.sites.find(({ id }) => id === 'soakham');
  Object.assign(game.map.deployed.soakham_watch, { x: soakham.x + 0.5, y: soakham.y + 0.5, siteId: 'soakham', path: [], order: { type: 'guard' } });
  game.map.sites.soakham.found = true;
  const q = await startPlayer({ game });
  try {
    await q.until(({ scene }) => scene === 'map', { what: 'the map' });
    await q.story();
    for (let i = 0; i < 5 && (await q.look()).targets.some((t) => t.id === 'continue'); i++) await q.click('continue');
    if (!(await q.look()).view.paused) await q.press('Space');
    await q.click(`roster:${away}`);
    await q.frames(60);
    const march = async () => (await q.state()).map.deployed[away];
    const { points } = (await q.look()).view;
    const first = { x: points[away].x + 40, y: points[away].y };
    const base = content.maps.map1.sites.find(({ id }) => id === 'mudwick_span');
    // Each time: a first goal, and then a place, by its building, its name, or whoever stands in it.
    for (const [id, dx, dy, at] of [['mudwick_span', 12, -12, base], ['mudwick_span', 0, 15, base], ['soakham', 0, -6, soakham], ['soakham', 14, -14, soakham], ['soakham', 0, 15, soakham]]) {
      await q.clickAt(first.x, first.y);
      const goal = (await march()).path.at(-1);
      await q.page.keyboard.down('Shift');
      await q.clickAt(points[id].x + dx, points[id].y + dy);
      const { plan } = (await q.look()).view;
      await q.page.keyboard.up('Shift');
      const { path, pursuing } = await march();
      const where = `${id} ${dx},${dy}`;
      assert.equal(pursuing, null, where);
      assert.ok(path.some(({ x, y }) => Math.hypot(x - goal.x, y - goal.y) < 0.01), `${where}: the first goal stays on the way`);
      assert.ok(Math.hypot(path.at(-1).x - at.x - 0.5, path.at(-1).y - at.y - 0.5) < 0.01, `${where}: and the place is the last stop`);
      assert.match(plan[0], /^Then on to /, where);
    }
    // An enemy in the open.
    const before = (await march()).path;
    await q.page.keyboard.down('Shift');
    await q.clickAt(points.pennywade_walkers.x, points.pennywade_walkers.y - 5);
    const { plan, toasts } = (await q.look()).view;
    await q.shot('shift-chase');
    await q.page.keyboard.up('Shift');
    assert.deepEqual((await march()).path, before);
    assert.equal((await march()).pursuing, null);
    assert.ok(toasts.some((text) => /chase cannot be a stop/.test(text)), toasts.join());
    assert.match(plan.join(), /chase cannot be a stop/);
    // Without Shift the chase begins.
    await q.clickAt(points.pennywade_walkers.x, points.pennywade_walkers.y - 5);
    assert.equal((await march()).pursuing, 'pennywade_walkers');
    assert.deepEqual(await q.trouble(), []);
  } finally {
    await q.close();
  }
});

test('no place is hidden behind the squad panel while a squad waits to be sent', async () => {
  const game = gameInCamp();
  game.mapsOpen = ['map2', 'side1'];
  assert.ok(sim.issue(content, game, { type: 'startMap', mapId: 'side1' }).ok);
  const p = await startPlayer({ game });
  try {
    await p.until(({ scene }) => scene !== 'load' && scene !== 'title', { what: 'the game' });
    await p.story();
    await p.until(({ scene }) => scene === 'map', { what: 'the map' });
    for (let i = 0; i < 10 && (await p.look()).view.notice; i++) await p.click('continue');
    const across = Object.values(game.squads).find(({ name }) => name === 'First Across').id;
    await p.click('deploy');
    await p.click(`choose:${across}`);
    await p.click('send');
    await p.until(({ scene }) => scene === 'map', { what: 'the map' });
    await p.frames(60);
    const place = async () => (await p.look()).view.points.mudlark_hythe;
    const spot = await place();
    assert.ok(spot.x < 402 && spot.y >= 291 && spot.y < 341, `where the panel used to be: ${JSON.stringify(spot)}`);
    assert.ok((await p.look()).targets.some((t) => t.id === 'aim'));
    await p.shot('aim');
    const click = async ({ x, y }) => {
      await p.clickAt(x, y);
      await p.frames(5);
    };
    await click(spot);
    const goal = (await p.state()).map.deployed[across].path.at(-1);
    assert.deepEqual([Math.floor(goal.x), Math.floor(goal.y)], [12, 22]);
    // With orders given the panel is back. A click on its bare parts makes room again, and Orders brings it back.
    const ids = async () => (await p.look()).targets.map((t) => t.id);
    assert.ok((await ids()).includes('stop'));
    await click({ x: 70, y: 354 });
    assert.ok((await ids()).includes('aim'));
    await p.click('showSquad');
    assert.ok((await ids()).includes('stop'));
    // Adding stops needs the room too.
    await p.page.keyboard.down('Shift');
    await p.frames(3);
    assert.ok((await ids()).includes('aim'));
    await p.shot('aim-stop');
    await p.page.keyboard.up('Shift');
    await p.frames(3);
    assert.ok((await ids()).includes('stop'));
    await p.press('Escape');
    assert.equal((await p.look()).view.selected, null);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});
