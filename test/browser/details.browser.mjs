// Small promises the screens make: a full hand, stopping when something happens, and never acting on what is hidden.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { gameInCamp, gameOnMap, placeSquad, startPlayer } from './player.mjs';

/** Play with a fresh page, and expect no trouble. */
async function play(options, body) {
  const p = await startPlayer(options);
  try {
    await body(p);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}
/** A map with no lessons left to interrupt. */
function calmMap(orders, options) {
  const game = gameOnMap(orders, options);
  for (const { id } of content.maps[game.map.id].events) if (id.startsWith('lesson_')) game.map.events[id] = true;
  return game;
}
/** Hold this many cards. */
function deal(game, count) {
  const all = Object.keys(content.cards);
  game.cards = all.slice(0, count);
  game.deck = all.slice(count);
  return game;
}
/** Wave news away until the map is quiet, and stop the clock. */
async function quiet(p) {
  for (let i = 0; i < 20; i++) {
    const { scene, view, targets } = await p.look();
    if (scene === 'dialogue') await p.story();
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (scene === 'map' && !view.paused) await p.click('pause');
    else if (scene === 'map') return;
    await p.frames(3);
  }
  throw new Error('The map never fell quiet');
}
/** Listen, wave news away and let time run until a scene opens. */
async function reach(p, wanted) {
  for (let i = 0; i < 80; i++) {
    const { scene, view, targets } = await p.look();
    if (scene === wanted) return;
    if (scene === 'dialogue') await p.story();
    else if (scene === 'giveUp') await p.click('later');
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (scene === 'map' && view.paused) await p.click('pause');
    await p.frames(3);
  }
  throw new Error(`Never reached ${wanted}`);
}
/** Put an enemy within reach of a squad of the player's in the open. */
function beside(game, foe = 'soakham_watch') {
  const own = placeSquad(game, 8.5, 16.5);
  Object.assign(game.map.deployed[foe], { x: 9.2, y: 16.5, siteId: null, path: [], order: { type: 'hold' } });
  return own;
}

test('a town freed with a full hand asks which card to give up, and so does a loaded game', async () => {
  const game = deal(calmMap([], { ticks: 300 }), content.rules.handLimit);
  delete game.map.deployed.soakham_watch;
  placeSquad(game, 9.5, 10.5);
  game.map.deployed[Object.keys(game.map.deployed).at(-1)].siteId = 'soakham';
  await play({ game }, async (p) => {
    await p.marchTo('liberation');
    await p.click('draw');
    let now = await p.until(({ targets }) => targets.some((t) => t.id === 'continue'), { what: 'the card' });
    while (now.targets.find((t) => t.id === 'continue').label === 'And another card') {
      await p.click('continue');
      await p.click('draw');
      now = await p.until(({ targets }) => targets.some((t) => t.id === 'continue'), { what: 'the next card' });
    }
    assert.match(now.targets.find((t) => t.id === 'continue').label, /Too many cards/);
    await p.shot('full-hand-town');
    await p.click('continue');
    await reach(p, 'giveUp');
    now = await p.look();
    const held = (await p.state()).cards;
    assert.ok(held.length > content.rules.handLimit);
    for (const id of held.slice(-4)) assert.ok(now.targets.find((t) => t.id === `card:${id}`).label.includes(content.cards[id].battleText));
    assert.equal(now.targets.find((t) => t.id === 'giveUp').enabled, false);
    await p.shot('full-hand');
    await p.click('later');
    await p.frames(5);
    assert.equal((await p.look()).scene, 'map', 'it does not ask again at once');
    await quiet(p);
    await p.click('menu');
    await p.save('2');
    await p.reload();
    await p.load('2');
    await reach(p, 'giveUp');
    while ((await p.look()).scene === 'giveUp') {
      const worst = (await p.state()).cards.at(-1);
      await p.click(`card:${worst}`);
      await p.click('giveUp');
      assert.ok(!(await p.state()).cards.includes(worst));
    }
    assert.equal((await p.state()).cards.length, content.rules.handLimit);
    assert.ok(!(await p.look()).targets.some((t) => t.id === 'tooManyCards'));
  });
});

test('the tarot button in a battle leads to giving up a card, and then to playing one', async () => {
  const game = deal(calmMap([], { ticks: 300 }), content.rules.handLimit + 2);
  beside(game);
  await play({ game }, async (p) => {
    await reach(p, 'battle');
    await p.openCards();
    assert.equal((await p.look()).scene, 'giveUp');
    await p.shot('full-hand-battle');
    for (let i = 0; i < 2; i++) {
      await p.click(`card:${(await p.state()).cards.at(-1)}`);
      await p.press('Enter');
    }
    await p.frames(1);
    assert.notEqual((await p.look()).view.hand, null, 'the hand opens');
    await p.click('playCard');
    assert.equal((await p.state()).cards.length, content.rules.handLimit - 1);
  });
});

test('every card there is can be compared', async () => {
  await play({ game: deal(calmMap([null], { ticks: 60 }), Object.keys(content.cards).length) }, async (p) => {
    await reach(p, 'giveUp');
    await p.shot('every-card');
    await p.press('Escape');
    assert.equal((await p.look()).scene, 'map');
    await quiet(p);
    await p.click('tooManyCards');
    assert.equal((await p.look()).scene, 'giveUp');
  });
});

test('waiting for morning ends when a window opens or a battle begins', async () => {
  const game = calmMap([null], { ticks: 2100 });
  const own = beside(game);
  Object.assign(game.map.deployed.soakham_watch, { x: 10.2 });
  await play({ game }, async (p) => {
    const waiting = async () => (await p.look()).targets.find((t) => t.id === 'untilDawn')?.label === 'Stop waiting';
    await quiet(p);
    await p.click('untilDawn');
    await p.frames(1);
    assert.ok(await waiting());
    await p.press('KeyH');
    await p.press('Escape');
    assert.ok(!await waiting(), 'after a window');
    await quiet(p);
    await p.click(`roster:${own}`);
    await p.frames(60);
    const { points } = (await p.look()).view;
    await p.clickAt(points.soakham_watch.x, points.soakham_watch.y - 5);
    await p.press('Escape');
    await p.click('untilDawn');
    await p.until(({ scene }) => scene === 'battle', { frames: 1, what: 'the battle' });
    await p.fight({ skip: true });
    await p.until(({ scene }) => scene === 'map', { frames: 1, what: 'the map' });
    assert.ok(!await waiting(), 'after a battle');
  });
});

test('a click on a hint does not reach the map, and panning ends when a window opens', async () => {
  const game = calmMap([], { ticks: 300 });
  const own = placeSquad(game, 9.5, 16.5);
  await play({ game }, async (p) => {
    await quiet(p);
    await p.click(`roster:${own}`);
    await p.frames(60);
    const hint = (await p.look()).targets.find((t) => t.id === 'hint');
    await p.clickAt(hint.x + 60, hint.y + hint.h / 2);
    assert.equal((await p.state()).map.deployed[own].path.length, 0, 'no order was given');
    assert.equal((await p.look()).view.selected, own);
    const at = (x, y) => p.page.evaluate(([px, py]) => window.__game.toPage(px, py), [x, y]).then((point) => p.page.mouse.move(point.x, point.y));
    await at(300, 200);
    await p.page.mouse.down({ button: 'middle' });
    await at(280, 200);
    await p.frames(2);
    const dragged = (await p.look()).view.camera;
    await p.press('KeyH');
    await p.page.mouse.up({ button: 'middle' });
    await p.frames(1);
    await p.press('Escape');
    await at(200, 180);
    await p.frames(2);
    assert.deepEqual((await p.look()).view.camera, dragged);
  });
});

test('the ground a tooltip names has the defence a battle there gives', async () => {
  await play({}, async (p) => {
    const wrong = await p.page.evaluate(async () => {
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const { createGround } = await import(new URL('src/scenes/mapview.js', document.baseURI).href);
      const { terrainAt, speedAt } = await import(new URL('src/sim/path.js', document.baseURI).href);
      const out = [];
      for (const map of Object.values(data.maps)) {
        const ground = createGround(data, map);
        for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) {
          const point = { x: x + 0.5, y: y + 0.5 };
          const told = ground.terrainAt(point.x, point.y);
          if (told.defence !== terrainAt(data, map.id, point).defence || told.speed.foot !== speedAt(data, map.id, 'foot', point)) out.push(`${map.id} ${x},${y}`);
        }
      }
      return out;
    });
    assert.deepEqual(wrong, []);
  });
});

test('a battle that is paused still shows its result after Skip or Retreat', async () => {
  for (const way of ['skip', 'retreat']) {
    const game = calmMap([], { ticks: 300 });
    beside(game);
    await play({ game }, async (p) => {
      await p.marchToBattle();
      await p.until(({ targets }) => targets.some((t) => t.id === way && t.enabled), { frames: 3, what: way });
      await p.press('Space');
      assert.ok((await p.look()).view.paused);
      await p.click(way);
      await p.until(({ view }) => view.result, { tries: 60, what: `the result after ${way}` });
    });
  }
});

test('cards come out only when what was decided has been seen', async () => {
  const game = calmMap([], { ticks: 300 });
  beside(game);
  await play({ game }, async (p) => {
    await p.marchToBattle();
    await p.until(({ view }) => view.busy, { frames: 1, what: 'a turn' });
    await p.press('KeyC');
    let now = await p.look();
    assert.ok(now.view.busy && now.view.wanted && now.view.hand === null, 'it waits');
    now = await p.until(({ view }) => view.hand !== null, { frames: 1, what: 'the cards' });
    assert.equal(now.view.busy, false);
    await p.press('Escape');
    await p.until(({ view }) => view.busy, { frames: 1, what: 'the next turn' });
    await p.press('Space');
    await p.openCards();
    assert.ok((await p.look()).view.paused, 'still paused behind the cards');
  });
});

test('a lost turn is taken off the turns that are left', async () => {
  const game = calmMap([], { ticks: 300 });
  beside(game);
  while (sim.activity(game) === 'march') sim.step(content, game);
  const { input, fighters } = game.map.battle;
  await play({}, async (p) => {
    const [before, after] = await p.page.evaluate(async ([given, now]) => {
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const { createField } = await import(new URL('src/scenes/battlefield.js', document.baseURI).href);
      const field = createField({ content: data, settings: { battleSpeed: 1 } }, given, now);
      const unit = Object.values(field.units).find(({ actionsLeft }) => actionsLeft > 0);
      const had = unit.actionsLeft;
      field.add([{ type: 'skip', unitId: unit.id, reason: 'stun' }]);
      field.update(1);
      return [had, unit.actionsLeft];
    }, [input, fighters]);
    assert.equal(after, before - 1);
  });
});

test('a fallen troll is refused a promotion for the right reason', async () => {
  const game = gameInCamp();
  const squad = Object.values(game.squads).find(({ members }) => members.some(({ unitId }) => game.units[unitId].class === 'bridgehand' && unitId !== game.leaderId));
  const unit = game.units[squad.members.find(({ unitId }) => game.units[unitId].class === 'bridgehand').unitId];
  Object.assign(unit, { level: 9, alignment: 50, charisma: 90, hp: 0 });
  await play({ game }, async (p) => {
    await p.click('army');
    await p.click(`squad:${squad.id}`);
    await p.click(`unit:${unit.id}`);
    await p.click('inspect');
    await p.click('tab:promote');
    await p.shot('promote-fallen');
    const offers = (await p.look()).targets.filter((t) => t.id.startsWith('promote:'));
    assert.ok(offers.length);
    for (const offer of offers) assert.match(offer.reason, /fallen/);
  });
});

test('every leader is shown whole before the player agrees', async () => {
  const seen = new Set();
  const { questionnaire } = content.story;
  const total = Object.keys(content.leaders).length;
  // Answers that lead to each leader, found by trying.
  const ways = new Map();
  const count = questionnaire.reduce((n, question) => n * question.answers.length, 1);
  for (let n = 0; n < count && ways.size < total; n++) {
    let left = n;
    const answers = questionnaire.map(({ answers: all }) => {
      const { id } = all[left % all.length];
      left = Math.floor(left / all.length);
      return id;
    });
    ways.set(sim.startingLeader(content, answers).leaderId, answers);
  }
  assert.equal(ways.size, total);
  for (const [leaderId, answers] of ways) {
    await play({}, async (p) => {
      await p.click('new');
      await p.frames(5);
      await p.page.keyboard.type('Moss');
      await p.frames(1);
      await p.press('Enter', 5);
      await p.story();
      for (const id of answers) {
        await p.until(({ targets }) => targets.some((t) => t.id === `choice:${id}`), { what: id });
        await p.click(`choice:${id}`);
      }
      const { targets } = await p.until(({ view }) => view.phase === 'reading', { what: 'the reading' });
      const begin = targets.find((t) => t.id === 'begin');
      assert.ok(begin.y + begin.h <= 260, `${leaderId}: ${begin.y}`);
      await p.shot(`leader-${leaderId}`);
      seen.add(leaderId);
    });
  }
  assert.equal(seen.size, total);
});

test('a squad that loses its wings stops, says so, and is shown no more flying routes', async () => {
  // A leader and a weakened flyer, off across the water, with a stubborn enemy in the way.
  const game = calmMap([], { ticks: 60, seed: 1 });
  const own = beside(game);
  const squad = game.squads[own];
  const flyer = game.units[squad.members.find(({ unitId }) => unitId !== squad.leaderId).unitId];
  const kind = Object.values(content.classes).find(({ move, size }) => move === 'air' && size === 2);
  Object.assign(flyer, { class: kind.id, stats: { ...kind.base }, hp: 1, equip: {} });
  squad.members = [{ unitId: squad.leaderId, row: 1, col: 0 }, { unitId: flyer.id, row: 0, col: 0 }];
  const leader = game.units[squad.leaderId];
  leader.level = 9;
  Object.assign(leader.stats, { str: 200, int: 200, dex: 200 });
  const foe = game.map.squads.soakham_watch;
  foe.tactic = 'weak';
  for (const { unitId } of foe.members) {
    const unit = game.map.units[unitId];
    Object.assign(unit.stats, { hp: unit.stats.hp + 400, dex: 200, agi: 200 });
    unit.hp += 400;
  }
  const water = { x: 15.5, y: 19.5 };
  await play({ game }, async (p) => {
    await quiet(p);
    await p.click(`roster:${own}`);
    await p.frames(60);
    const { points } = (await p.look()).view;
    const at = { x: points[own].x + (water.x - 8.5) * 16, y: points[own].y + (water.y - 16.5) * 16 };
    await p.clickAt(at.x, at.y);
    assert.ok((await p.look()).view.preview > 0, 'it can fly there');
    await reach(p, 'battle');
    await p.fight({ skip: true });
    const { view } = await p.until(({ view: now }) => now.notice, { frames: 1, what: 'the news' });
    assert.match(view.notice, /has lost whoever carried them/);
    await p.shot('route-lost');
    await p.click('continue');
    await p.frames(60);
    const now = (await p.look()).view.points[own];
    const { x, y } = (await p.state()).map.deployed[own];
    const point = await p.page.evaluate(([px, py]) => window.__game.toPage(px, py), [now.x + (water.x - x) * 16, now.y + (water.y - y) * 16]);
    await p.page.mouse.move(point.x, point.y);
    await p.frames(2);
    assert.equal((await p.look()).view.preview, null, 'no way there on foot');
  });
});

test('a pursuit ends with news when somebody else gets there first', async () => {
  const game = calmMap([], { ticks: 300 });
  beside(game);
  const chaser = placeSquad(game, 4.5, 16.5);
  for (const { unitId } of game.map.squads.soakham_watch.members) game.map.units[unitId].hp = 1;
  await play({ game }, async (p) => {
    await quiet(p);
    await p.click(`roster:${chaser}`);
    await p.frames(60);
    const { points } = (await p.look()).view;
    await p.clickAt(points.soakham_watch.x, points.soakham_watch.y - 5);
    assert.equal((await p.state()).map.deployed[chaser].pursuing, 'soakham_watch');
    await reach(p, 'battle');
    await p.fight({ skip: true });
    const told = async () => (await p.look()).view.whispers?.some((text) => /nobody left to pursue/.test(text));
    for (let i = 0; i < 60 && !(await told()); i++) {
      const { scene, view, targets } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (view.paused) await p.click('pause');
      await p.frames(3);
    }
    assert.ok(await told());
    await p.shot('pursuit-ended');
  });
});

test('an enemy headquarters says what its fall means, and the day\'s sum shows at noon', async () => {
  const game = calmMap([null], { ticks: 700 });
  const base = content.maps.map1.sites.find((site) => site.type === 'base' && site.owner === 'enemy');
  for (const foe of ['marrable_guard', 'school_yard']) Object.assign(game.map.deployed[foe], { x: 47.5, y: 30.5, siteId: null, path: [], order: { type: 'hold' } });
  const own = placeSquad(game, base.x + 0.5, base.y + 0.5);
  game.map.deployed[own].siteId = base.id;
  await play({ game }, async (p) => {
    await reach(p, 'liberation');
    await p.frames(20);
    await p.shot('headquarters');
    await p.click('continue');
    for (let i = 0; i < 80 && !(await p.look()).view.payday; i++) {
      const { scene, view, targets } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (scene === 'battle') await p.fight({ skip: true });
      else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (view.paused) await p.click('pause');
      await p.frames(5);
    }
    assert.match((await p.look()).view.payday, /^\+\d+ -\d+$/);
    await p.shot('payday');
  });
});

test('a lesson about something already done is left out', async () => {
  const p = await startPlayer();
  try {
    await p.newGame();
    await p.click('march');
    for (let i = 0; i < 10 && (await p.look()).scene !== 'map'; i++) await p.story();
    const lessons = [];
    await p.story();
    // Out and on the way before the clock has moved at all.
    await p.sendOut(null, 'soakham');
    for (let i = 0; i < 60; i++) {
      const { scene, targets, view } = await p.look();
      if (scene === 'dialogue') {
        lessons.push((await p.state()).dialogue.sceneId);
        await p.story();
      } else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
      else if (view.paused) await p.click('pause');
      await p.frames(2);
    }
    assert.ok(!lessons.includes('tut_move'), lessons.join());
    assert.equal((await p.state()).map.events.lesson_tut_move, true, 'it was due');
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
});

test('a close fight points at the cards', async () => {
  /** Whether the sides are near each other for some turns of the last round. */
  const comesClose = (start) => {
    const game = structuredClone(start);
    let turns = 0;
    while (sim.activity(game) === 'march') sim.step(content, game);
    while (sim.activity(game) === 'battle') {
      const { round, damage } = game.map.battle;
      if (round >= 2 && Math.abs(damage.left - damage.right) <= (damage.left + damage.right) * 0.1) turns++;
      sim.step(content, game);
    }
    return turns >= 2;
  };
  let game;
  for (let n = 1; n < 60 && !game; n++) {
    const tried = calmMap([], { ticks: 300, seed: n % 6 });
    beside(tried);
    // Stronger enemies each time, until they are a match.
    for (const { unitId } of tried.map.squads.soakham_watch.members) for (const stat of ['str', 'int', 'dex', 'hp']) tried.map.units[unitId].stats[stat] += n * 5;
    for (const { unitId } of tried.map.squads.soakham_watch.members) tried.map.units[unitId].hp = tried.map.units[unitId].stats.hp;
    if (comesClose(tried)) game = tried;
  }
  assert.ok(game, 'some fight is close');
  await play({ game }, async (p) => {
    await p.marchToBattle();
    let near = false;
    for (let i = 0; i < 400 && !near; i++) {
      const { view } = await p.look();
      if (view.result) break;
      near = view.close;
      if (near) await p.shot('close-fight');
      else await p.frames(2);
    }
    assert.ok(near, 'the hint came up');
  });
});

test('one press of Escape leaves a naming window, and keeps the old name', async () => {
  const game = gameInCamp();
  await play({ game }, async (p) => {
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    await p.click('army');
    await p.click('rename');
    await p.page.keyboard.type('Zzz');
    await p.press('Escape');
    assert.equal((await p.look()).scene, 'army');
    await p.click('rename');
    await p.page.keyboard.type('Zzz');
    await p.press('Enter');
    assert.equal((await p.look()).scene, 'army');
  });
});

test('aiming a chosen squad at an enemy shows the plan, with no tooltip over it', async () => {
  const game = calmMap([]);
  placeSquad(game, 9.5, 16.5);
  await play({ game }, async (p) => {
    await quiet(p);
    const { targets } = await p.look();
    const foe = targets.find((t) => t.id === 'token:soakham_watch');
    const over = async () => {
      const at = await p.page.evaluate(([x, y]) => window.__game.toPage(x, y), [foe.x + foe.w / 2, foe.y + foe.h / 2]);
      await p.page.mouse.move(at.x, at.y);
      await p.frames(45);
      return (await p.look()).view.tooltip;
    };
    await p.press('Escape');
    if ((await p.look()).scene !== 'map') await p.press('Escape');
    assert.ok(await over(), 'with nobody chosen, the tooltip says who they are');
    await p.click(targets.find((t) => t.id.startsWith('roster:')).id);
    assert.equal(await over(), null);
  });
});
