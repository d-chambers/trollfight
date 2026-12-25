// Many squads on one spot: the count beside them opens a list of who is who.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { gameOnMap, placeSquad, startPlayer } from './player.mjs';

const VIEW = { x: 0, y: 24, w: 506, h: 336 };
const crosses = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const { width, height } = content.maps.map1;

/** `count` squads at a point, `foes` of them enemies who stand still and cannot fight yet. */
function crowded(count, foes, x, y) {
  const game = gameOnMap([], { ticks: 60 });
  for (const { id } of content.maps.map1.events) game.map.events[id] = true;
  const enemies = Object.keys(game.map.deployed).filter((id) => game.map.squads[id]);
  enemies.forEach((id, i) => {
    if (i >= foes) delete game.map.deployed[id];
    else Object.assign(game.map.deployed[id], { x, y, siteId: null, path: [], order: { type: 'hold' }, readyTick: 1e6 });
  });
  const own = [];
  for (let i = foes; i < count; i++) {
    own.push(placeSquad(game, x, y));
    game.map.deployed[own.at(-1)].readyTick = 1e6;
  }
  return { game, own, foes: enemies.slice(0, foes) };
}
async function play(game, body) {
  const p = await startPlayer({ game });
  try {
    for (let i = 0; i < 20; i++) {
      const { scene, targets } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (scene === 'map' && i > 3) break;
      await p.frames(10);
    }
    if (!(await p.look()).view.paused) await p.press('Space');
    await body(p);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}
const find = async (p, start) => (await p.look()).targets.filter((t) => t.id.startsWith(start));
const rows = async (p) => (await p.look()).targets.filter((t) => t.id.startsWith('who:'));
const isOpen = async (p) => (await find(p, 'whoPanel')).length > 0;
async function openList(p) {
  const [count] = await find(p, 'crowd:');
  assert.ok(count, 'there is a button');
  await p.click(count.id);
  assert.ok(await isOpen(p), 'it opens the list');
}

for (const [count, foes] of [[3, 1], [8, 3], [10, 3]]) {
  test(`the list of ${count} squads names everyone, picks yours, and goes after theirs`, async () => {
    const { game, own, foes: enemies } = crowded(count, foes, 14.5, 10.5);
    await play(game, async (p) => {
      const [button] = await find(p, 'crowd:');
      assert.equal(button.label, `${count} squads here`);
      await openList(p);
      assert.equal((await p.look()).view.paused, true);
      const [panel] = await find(p, 'whoPanel');
      assert.ok(panel.x >= 0 && panel.x + panel.w <= VIEW.w && panel.y >= VIEW.y && panel.y + panel.h <= 291, JSON.stringify(panel));
      assert.ok(!crosses(panel, button), 'the count can still be clicked');
      await p.shot(`crowd-${count}`);
      const shown = (await rows(p)).map((t) => t.id.slice(4));
      assert.deepEqual(shown.slice(0, own.length), [...own].sort((a, b) => a.localeCompare(b)).slice(0, shown.length), 'yours first');
      // One of yours.
      await p.click(`who:${own[1]}`);
      assert.equal((await p.look()).view.selected, own[1]);
      assert.equal(await isOpen(p), false, 'a choice closes it');
      // One of theirs, with that one chosen. The last row may have to be scrolled to.
      await openList(p);
      const [box] = await find(p, 'whoPanel');
      const middle = await p.page.evaluate(([x, y]) => window.__game.toPage(x, y), [box.x + 50, box.y + 60]);
      await p.page.mouse.move(middle.x, middle.y);
      await p.page.mouse.wheel(0, 500);
      await p.frames(30);
      await p.shot(`crowd-${count}-end`);
      await p.click(`who:${enemies[0]}`);
      assert.equal((await p.state()).map.deployed[own[1]].pursuing, enemies[0]);
      assert.equal((await p.look()).view.selected, own[1]);
      // With nobody chosen, a click looks at them, as on their figure.
      await p.press('Escape');
      await openList(p);
      await p.page.mouse.move(middle.x, middle.y);
      await p.page.mouse.wheel(0, 500);
      await p.frames(2);
      await p.click(`who:${enemies[0]}`);
      assert.equal((await p.look()).view.selected, enemies[0]);
    });
  });
}

test('two squads have no button, and the list never touches the clock', async () => {
  const two = crowded(2, 1, 14.5, 10.5);
  await play(two.game, async (p) => assert.deepEqual(await find(p, 'crowd:'), []));
  const { game } = crowded(4, 0, 14.5, 10.5);
  await play(game, async (p) => {
    await p.press('Space');
    const before = (await p.state()).map.tick;
    await openList(p);
    await p.frames(60);
    assert.equal((await p.look()).view.paused, false);
    assert.ok((await p.state()).map.tick > before, 'time goes on');
    assert.ok(await isOpen(p));
  });
});

test('Escape, a right click, the count and a click elsewhere close the list, and send nobody', async () => {
  const { game, own } = crowded(4, 1, 14.5, 10.5);
  await play(game, async (p) => {
    await p.click(`roster:${own[0]}`);
    await p.frames(60);
    const still = async (how) => {
      assert.equal(await isOpen(p), false, how);
      assert.equal((await p.look()).view.selected, own[0], `${how}: the choice stays`);
      const { path, pursuing } = (await p.state()).map.deployed[own[0]];
      assert.deepEqual([path.length, pursuing], [0, null], `${how}: nobody marches`);
    };
    await openList(p);
    await p.press('Escape');
    await still('Escape');
    assert.equal((await p.look()).scene, 'map');
    await openList(p);
    await p.clickAt(30, 200, { button: 'right' });
    await still('right click');
    await openList(p);
    await p.click((await find(p, 'crowd:'))[0].id);
    await still('the count');
    await openList(p);
    await p.click('whoClose');
    await still('the x');
    await openList(p);
    const { points } = (await p.look()).view;
    const ground = { x: points[own[0]].x, y: points[own[0]].y + 60 };
    await p.clickAt(ground.x, ground.y);
    await still('bare ground');
    // A town's name means the town, whether the list is open or not.
    await p.press('Escape');
    await openList(p);
    await p.clickAt(points.soakham.x, points.soakham.y + 15);
    assert.equal(await isOpen(p), false);
    assert.equal((await p.look()).view.site, 'soakham');
    await p.click(`roster:${own[0]}`);
    await p.frames(60);
    // The next click on the ground is an order again, also when a button closed the list.
    await openList(p);
    await p.click('speed:2');
    await p.press('Space');
    assert.equal(await isOpen(p), false);
    await p.clickAt(ground.x, ground.y);
    assert.ok((await p.state()).map.deployed[own[0]].path.length > 0, 'an order');
  });
});

test('the list keeps its rows in place while squads arrive, leave and go home', async () => {
  const base = content.maps.map1.sites.find((site) => site.id === 'mudwick_span');
  const at = { x: base.x + 0.5, y: base.y + 0.5 };
  const { game, own } = crowded(5, 0, at.x, at.y);
  for (const id of own) game.map.deployed[id].siteId = base.id;
  const late = placeSquad(game, at.x + 2.5, at.y);
  Object.assign(game.map.deployed[late], { state: 'moving', path: [at] });
  await play(game, async (p) => {
    await openList(p);
    const before = await rows(p);
    assert.equal(before.length, 5);
    const issue = async (command) => assert.equal((await p.page.evaluate((c) => window.__game.issue(c), command)).ok, true, command.type);
    await issue({ type: 'move', squadId: own[0], to: { x: at.x + 6, y: at.y } });
    await issue({ type: 'recall', squadId: own[2] });
    const steady = async () => {
      const now = await rows(p);
      for (const row of before) {
        const t = now.find(({ id }) => id === row.id);
        assert.deepEqual([t?.x, t?.y], [row.x, row.y], `${row.label} stays where it was`);
      }
      return now;
    };
    await p.press('Space');
    for (let i = 0; i < 400 && (await steady()).length < 6; i++) await p.frames(5);
    const after = await steady();
    assert.equal(after.at(-1).id, `who:${late}`, 'the newcomer is below');
    assert.equal(after.find((t) => t.id === `who:${own[2]}`).reason, 'This squad is no longer on the map.');
    for (let i = 0; i < 400 && Math.abs((await p.state()).map.deployed[own[0]].x - at.x) < 3; i++) await p.frames(5);
    await steady();
    await p.shot('crowd-changed');
    // One that left can still be chosen.
    await p.click(`who:${own[0]}`);
    assert.equal((await p.look()).view.selected, own[0]);
    // Everyone goes while it is open.
    await openList(p);
    for (const id of [own[1], own[3], own[4]]) await issue({ type: 'recall', squadId: id });
    await p.frames(5);
    assert.ok(await isOpen(p), 'it does not vanish under the mouse');
    await p.press('Escape');
    assert.equal(await isOpen(p), false);
  });
});

test('a battle in the crowd closes the list, and afterwards it can be opened again', async () => {
  const { game, foes } = crowded(5, 1, 14.5, 10.5);
  const tick = game.map.tick + 60;
  for (const entry of Object.values(game.map.deployed)) entry.readyTick = tick;
  await play(game, async (p) => {
    await openList(p);
    await p.press('Space');
    await p.until(({ scene }) => scene === 'battle' || scene === 'dialogue', { frames: 3, what: 'the battle' });
    await p.marchTo('battle');
    await p.fight({ skip: true });
    await p.until(({ scene }) => scene === 'map', { what: 'the map' });
    assert.equal(await isOpen(p), false);
    for (let i = 0; i < 5 && (await p.look()).targets.some((t) => t.id === 'continue'); i++) await p.click('continue');
    if (!(await p.look()).view.paused) await p.press('Space');
    await openList(p);
    assert.ok(foes.length);
    await p.shot('crowd-after-battle');
  });
});

for (const [x, y] of [[0.5, 0.5], [width - 0.5, 0.5], [0.5, height - 0.5], [width - 0.5, height - 0.5], [width / 2, 0.5], [width / 2, height - 0.5]]) {
  test(`at ${x}, ${y}, by the edge, the count and the list are in view and hide no figure or town from the mouse`, async () => {
    const { game, own } = crowded(8, 3, x, y);
    await play(game, async (p) => {
      await p.click(`roster:${own[0]}`);
      await p.frames(90);
      await p.press('Escape');
      const { targets } = await p.look();
      const count = targets.find((t) => t.id.startsWith('crowd:'));
      assert.ok(count && count.w === 18 && count.h === 11, JSON.stringify(count));
      for (const t of targets.filter(({ id }) => /^(token|site|hint|siege|whisper|logLines|panel)/.test(id))) assert.ok(!crosses(count, t), `the count covers ${t.id}`);
      await openList(p);
      const [panel] = await find(p, 'whoPanel');
      assert.ok(panel.x >= 0 && panel.x + panel.w <= VIEW.w && panel.y >= VIEW.y && panel.y + panel.h <= 291, JSON.stringify(panel));
      await p.shot(`crowd-edge-${Math.round(x)}-${Math.round(y)}`);
    });
  });
}

test('under a siege the list leaves the countdown free, and the warning closes it', async () => {
  const { game } = crowded(8, 3, 14.5, 10.5);
  const base = content.maps.map1.sites.find((site) => site.id === 'mudwick_span');
  const [besieger] = Object.keys(game.map.deployed).filter((id) => game.map.squads[id]);
  Object.assign(game.map.deployed[besieger], { x: base.x + 2.5, y: base.y + 0.5, state: 'moving', order: { type: 'capture', sites: [base.id] }, path: [{ x: base.x + 0.5, y: base.y + 0.5 }] });
  await play(game, async (p) => {
    await openList(p);
    for (let i = 0; i < 200 && (await p.look()).view.notice !== 'siege'; i++) {
      const { view } = await p.look();
      if (view.paused && !view.notice) await p.press('Space');
      if (view.notice) await p.click('continue');
      await p.frames(5);
    }
    assert.equal((await p.look()).view.notice, 'siege');
    assert.equal(await isOpen(p), false, 'the warning is alone');
    await p.click('continue');
    const roster = (await find(p, 'roster:'))[0].id;
    await p.click(roster);
    await p.frames(90);
    await openList(p);
    const [panel] = await find(p, 'whoPanel');
    for (const line of await find(p, 'siege:')) assert.ok(!crosses(panel, line), 'the countdown is free');
    await p.shot('crowd-siege');
  });
});

test('the count never lies over the countdown of two sieges', async () => {
  const { game } = crowded(7, 2, 3.5, 1.2);
  const [one, two] = Object.keys(game.map.deployed).filter((id) => game.map.squads[id]);
  game.map.sites.soakham.owner = 'player';
  game.map.sites.soakham.liberated = true;
  for (const [id, siteId] of [[one, 'mudwick_span'], [two, 'soakham']]) {
    const { x, y } = content.maps.map1.sites.find((site) => site.id === siteId);
    Object.assign(game.map.deployed[id], { x: x + 2.5, y: y + 0.5, state: 'moving', order: { type: 'capture', sites: [siteId] }, path: [{ x: x + 0.5, y: y + 0.5 }] });
  }
  await play(game, async (p) => {
    for (let i = 0; i < 300 && (await p.look()).view.sieges.length < 2; i++) {
      const { view, scene } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (view.notice) await p.click('continue');
      else if (view.paused) await p.press('Space');
      await p.frames(5);
    }
    for (let i = 0; i < 5 && (await p.look()).view.notice; i++) await p.click('continue');
    if (!(await p.look()).view.paused) await p.press('Space');
    await p.click((await find(p, 'roster:'))[0].id);
    await p.frames(90);
    const lines = await find(p, 'siege:');
    assert.equal(lines.length, 2);
    await p.shot('crowd-two-sieges');
    for (const count of await find(p, 'crowd:')) for (const line of lines) assert.ok(!crosses(count, line), JSON.stringify([count, line]));
  });
});

test('the keyboard opens the list and chooses from it', async () => {
  const { game, own } = crowded(4, 1, 14.5, 10.5);
  await play(game, async (p) => {
    for (let i = 0; i < 60; i++) {
      await p.press('Tab');
      if ((await p.look()).targets.find((t) => t.focused)?.id.startsWith('crowd:')) break;
    }
    await p.press('Enter');
    assert.ok(await isOpen(p));
    await p.press('ArrowDown');
    await p.press('Enter');
    assert.equal((await p.look()).view.selected, [...own].sort((a, b) => a.localeCompare(b))[1]);
  });
});

test('a message leaves the names of towns uncovered when there is room', async () => {
  const { game } = crowded(3, 0, 12.5, 10.5);
  game.events = [{ type: 'item', itemId: Object.keys(content.items)[0], count: 1 }];
  const p = await startPlayer({ game, settings: { tips: false } });
  try {
    const { view } = await p.until(({ scene, view: now }) => scene === 'map' && now.toastBoxes.some(({ text }) => /^Received/.test(text)), { frames: 1, what: 'the message' });
    for (const { id } of content.maps.map1.sites.filter((site) => view.points[site.id])) {
      const { x, y } = view.points[id];
      for (const box of view.toastBoxes) assert.ok(!crosses(box, { x: x - 20, y: y + 11, w: 40, h: 9 }), `${box.text} covers ${id}`);
    }
    await p.shot('crowd-toast');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});
