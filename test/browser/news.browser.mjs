// What stops the clock and what does not, and whether the big things are said: reasons, commanders, close fights, and what to do next.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { finishMap } from '../../src/sim/mapstate.js';
import { gameInCamp, gameOnMap, placeSquad, startPlayer } from './player.mjs';

async function play(game, body) {
  const p = await startPlayer({ game });
  try {
    await body(p);
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p.close();
  }
}
/** The first map without lessons, and without any enemy but these. */
function calm(foes = [], orders = []) {
  const game = gameOnMap(orders, { ticks: 60 });
  for (const { id } of content.maps.map1.events) game.map.events[id] = true;
  for (const id of Object.keys(game.map.deployed)) if (game.map.squads[id] && !foes.includes(id)) delete game.map.deployed[id];
  return game;
}
const put = (game, id, x, y, more = {}) => Object.assign(game.map.deployed[id], { x, y, siteId: null, path: [], order: { type: 'hold' }, ...more });
const site = (id) => content.maps.map1.sites.find((entry) => entry.id === id);
/** Get past the loading, the talk and the old news, to a map that runs. */
async function run(p) {
  for (let i = 0; i < 30; i++) {
    const { scene, view, targets } = await p.look();
    if (scene === 'map' && !view.paused) return;
    if (scene === 'dialogue') await p.story();
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (scene === 'map') await p.press('Space');
    else await p.frames(3);
  }
  throw new Error('The map never ran');
}

test('an arrival is a quiet line, and a click on it goes to the squad', async () => {
  const game = calm();
  const own = placeSquad(game, 9.5, 16.5);
  Object.assign(game.map.deployed[own], { state: 'moving', path: [{ x: 10.5, y: 16.5 }] });
  await play(game, async (p) => {
    await run(p);
    const { view } = await p.until(({ view: now }) => now.whispers?.length, { frames: 5, what: 'the line' });
    assert.match(view.whispers[0], /has arrived/);
    assert.equal(view.paused, false);
    assert.equal(view.notice, null);
    await p.shot('whisper');
    await p.click(`whisper:${own}`);
    assert.equal((await p.look()).view.selected, own);
  });
});

test('an enemy in an empty town stops the clock, and its fall gives the reason for the bad name', async () => {
  const game = calm(['soakham_watch']);
  const { x, y } = site('soakham');
  game.map.sites.soakham.owner = 'player';
  game.map.sites.soakham.liberated = true;
  put(game, 'soakham_watch', x + 2.5, y + 0.5, { order: { type: 'capture', sites: ['soakham'] }, state: 'moving', path: [{ x: x + 0.5, y: y + 0.5 }] });
  await play(game, async (p) => {
    await run(p);
    const { view } = await p.until(({ view: now }) => now.notice, { frames: 3, what: 'the warning' });
    assert.equal(view.notice, 'siege');
    assert.ok(view.sieges[0].hours <= content.rules.map.holdHours);
    assert.ok(view.whispers.some((text) => /is coming for .*Nobody stands there/.test(text)), 'and it was seen coming');
    assert.ok(view.paused);
    await p.shot('town-in-danger');
    await p.click('continue');
    for (let i = 0; i < 60 && !(await p.look()).view.log.some((text) => /The Parade has taken/.test(text)); i++) {
      await run(p);
      await p.frames(60);
    }
    const { log } = (await p.look()).view;
    assert.ok(log.some((text) => /Reputation .*the Parade holds/.test(text)), `the log has the reason: ${log.join(' | ')}`);
    await p.click('log');
    await p.frames(20);
    await p.shot('log-reason');
  });
});

test('a weak squad standing about near an enemy stops the clock', async () => {
  const game = calm(['soakham_watch']);
  const own = placeSquad(game, 9.5, 16.5);
  for (const { unitId } of game.squads[own].members) game.units[unitId].hp = 5;
  put(game, 'soakham_watch', 12.3, 16.5, { state: 'moving', order: { type: 'patrol', path: [{ x: 14.5, y: 16.5 }] }, path: [{ x: 14.5, y: 16.5 }] });
  await play(game, async (p) => {
    await run(p);
    const { view } = await p.until(({ view: now }) => now.notice, { frames: 2, what: 'the warning' });
    assert.match(view.notice, /standing still with \d+% of its health/);
    assert.ok(view.paused);
    const { targets } = await p.look();
    assert.equal(targets.find((t) => t.id === 'fallBack').label, 'Back to Mudwick Span');
    await p.shot('weak-notice');
    await p.click('fallBack');
    const after = await p.until(({ view: now }) => !now.notice, { frames: 2, what: 'the notice to close' });
    assert.ok(!after.view.paused);
    const path = await p.page.evaluate((id) => window.__game.state.map.deployed[id].path, own);
    assert.ok(Math.hypot(path.at(-1).x - site('mudwick_span').x - 0.5, path.at(-1).y - site('mudwick_span').y - 0.5) < 0.6);
  });
});

/** Beat a squad in one blow, however it goes on. */
function brink(game, id) {
  for (const { unitId } of game.map.squads[id].members) game.map.units[unitId].hp = 1;
}

/** From the battle to its result. */
async function result(p) {
  for (let i = 0; i < 200 && !(await p.look()).view.report; i++) {
    const { targets } = await p.look();
    if (targets.some((t) => t.id === 'skip' && t.enabled)) await p.click('skip');
    await p.frames(10);
  }
  await p.frames(60);
}

test('a squad at rest is warned of the same enemy once, until it moves or is hurt', async () => {
  await play(gameInCamp(), async (p) => {
    const said = await p.page.evaluate(async () => {
      const { createWatch } = await import(new URL('src/scenes/watch.js', document.baseURI).href);
      const own = { id: 'own', side: 'player', state: 'idle', path: [], x: 5, y: 5 };
      const foe = { id: 'foe', side: 'enemy', state: 'moving', path: [{ x: 1, y: 1 }], x: 6, y: 5 };
      let now = 20;
      let told = 0;
      const ask = { mapDef: () => ({ sites: [] }), health: () => ({ now, max: 100 }), squadData: (name) => ({ name }) };
      const watch = createWatch({ ask, flow: { hushed: new Set(), alert: () => { told++; } }, session: { game: { map: { deployed: { own, foe }, sites: {} } } } });
      const look = (change = () => {}) => {
        change();
        watch.look();
        return told;
      };
      return [
        look(), look(() => { foe.x = 20; }), look(() => { foe.x = 6; now = 25; }), // it went away and came back
        look(() => { now = 10; }), // hurt in a fight
        look(() => { own.path = [{ x: 9, y: 9 }]; }), look(() => { own.path = []; }), // marched, and stands again
      ];
    });
    assert.deepEqual(said, [1, 1, 1, 2, 2, 3]);
  });
});

test('a commander who falls is beaten, even when the damage is against us', async () => {
  await play(gameInCamp(), async (p) => {
    const { heading, said } = await p.page.evaluate(async () => {
      const { readResult } = await import(new URL('src/scenes/battleresult.js', document.baseURI).href);
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const input = { left: { name: 'Ours', leaderId: 'a', units: [] }, right: { name: 'Theirs', leaderId: 'b', units: [] } };
      return readResult({ content: data }, { input, result: { result: { winner: 'right', reason: 'damage', damage: { left: 118, right: 286 }, hp: {} } }, tally: {}, cards: null, triumph: { name: 'Warden Lull', won: true } });
    });
    assert.equal(heading, 'Warden Lull is beaten!');
    assert.match(said, /settles it, whatever the damage says/);
  });
});

test('a battle lost for want of health says what heals, by the rules', async () => {
  const { healPerHour } = content.rules.map;
  await play(gameOnMap([], { ticks: 60 }), async (p) => {
    const told = await p.page.evaluate(async () => {
      const { createAsk } = await import(new URL('src/ui/ask.js', document.baseURI).href);
      const { mainReason } = await import(new URL('src/scenes/battleresult.js', document.baseURI).href);
      const { textWidth } = await import(new URL('src/ui/text.js', document.baseURI).href);
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const session = { game: window.__game.state, sim: null };
      const unit = (id) => ({ id, name: id, class: Object.keys(data.classes)[0], level: 5, hp: 30, stats: { hp: 100 }, row: 1, rows: [{ count: 2 }, { count: 2 }, { count: 1 }] });
      const app = { content: data, session };
      app.ask = createAsk(app);
      const text = mainReason(app, { left: { leaderId: 'a', units: [unit('a')] }, right: { units: [unit('x')] }, attacker: 'left', defence: 0 }, false, { winner: 'right', dead: [], reason: 'damage', damage: { left: 200, right: 300 } });
      return { text, wide: textWidth(text, 'small') };
    });
    assert.match(told.text, new RegExp(`towns ${healPerHour.town}%, temples ${healPerHour.temple}%, bases ${healPerHour.base}%`));
    assert.ok(told.wide <= 516, `${told.wide} wide`);
  });
});

test('beating a commander is a triumph', async () => {
  const boss = content.maps.map1.enemies.find((entry) => entry.boss).id;
  const game = calm([boss]);
  placeSquad(game, 9.5, 16.5);
  put(game, boss, 9.5, 16.5);
  brink(game, boss);
  await play(game, async (p) => {
    await p.until(({ scene }) => scene === 'map' || scene === 'dialogue', { what: 'the map' });
    await p.marchTo('battle');
    for (let i = 0; i < 100 && !(await p.look()).view.report; i++) {
      const { scene, targets } = await p.look();
      if (scene === 'dialogue') await p.story();
      else if (targets.some((t) => t.id === 'skip' && t.enabled)) await p.click('skip');
      await p.frames(10);
    }
    const { view } = await p.look();
    assert.match(view.report.heading, /is beaten!$/);
    await p.frames(40);
    await p.shot('triumph');
  });
});

test('the damage adds up with a card played, and with another enemy near there is a choice what to do', async () => {
  const game = calm(['soakham_watch', 'pennywade_walkers']);
  const own = placeSquad(game, 9.5, 16.5);
  put(game, 'soakham_watch', 9.5, 16.5);
  put(game, 'pennywade_walkers', 12.5, 16.5);
  brink(game, 'soakham_watch');
  // One of them can take a blow, so that there is time for a card.
  const tough = game.map.units[game.map.squads.soakham_watch.leaderId];
  tough.stats.hp += 300;
  tough.hp = tough.stats.hp;
  const card = Object.keys(content.cards).find((id) => content.cards[id].battle.type === 'damage');
  game.cards = [card];
  game.deck = game.deck.filter((id) => id !== card);
  await play(game, async (p) => {
    await p.marchToBattle();
    await p.openCards();
    await p.click(`card:${card}`);
    await p.press('Enter');
    await result(p);
    const { view, targets } = await p.look();
    assert.ok(view.report.sum.byCard > 0, 'the card has its share');
    assert.ok(Math.abs(view.report.sum.other) <= 2, `nothing is missing: ${JSON.stringify(view.report)}`);
    assert.equal(view.tooltip, null, 'the mouse has not moved since');
    await p.shot('next-steps');
    assert.ok(targets.some((t) => t.id === 'hold'));
    await p.click('fallBack');
    const goal = (await p.state()).map.deployed[own].path.at(-1);
    const home = site('mudwick_span');
    assert.ok(Math.hypot(goal.x - home.x - 0.5, goal.y - home.y - 0.5) < 0.6, 'on its way home');
  });
});

test('those ready to be promoted are marked and counted, and one button visits only them', async () => {
  const game = gameInCamp();
  const ready = Object.values(game.units).filter((unit) => content.classes[unit.class].promotions.length).slice(0, 4);
  for (const unit of ready) Object.assign(unit, { level: 12, alignment: 50, charisma: 60 });
  const rising = Object.keys(game.units).filter((id) => {
    const onward = content.classes[game.units[id].class].promotions.map(({ to }) => to);
    return sim.promotions(content, game, id).some((entry) => entry.ok && onward.includes(entry.classId));
  });
  assert.ok(rising.length > 1);
  await play(game, async (p) => {
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    assert.match((await p.look()).targets.find((t) => t.id === 'army').label, new RegExp(`${rising.length} to promote`));
    await p.shot('camp-promote');
    await p.click('army');
    await p.shot('army-promote');
    await p.click('promoteNext');
    const seen = new Set();
    for (let i = 0; i < rising.length; i++) {
      const { view } = await p.look();
      assert.equal(view.tab, 'promote');
      seen.add(view.unit);
      if (i === 0) await p.shot('sheet-promote');
      await p.click('nextReady');
    }
    assert.deepEqual([...seen].sort(), [...rising].sort());
  });
});

test('the shop says who gains what, and when nobody does', async () => {
  const game = gameInCamp();
  game.gold = 5000;
  await play(game, async (p) => {
    await p.until(({ scene }) => scene === 'camp', { what: 'camp' });
    await p.click('trade');
    const bead = (await p.look()).targets.find((t) => t.id.startsWith('item:') && content.items[t.id.slice(5)].type === 'equipment');
    await p.click(bead.id);
    assert.ok((await p.look()).view.gains.of > 0);
    await p.shot('shop-gains');
  });
});

test('with a squad chosen, a click on an enemy in a town goes after the enemy', async () => {
  const game = calm(['soakham_watch']);
  const own = placeSquad(game, 9.5, 14.5);
  const { x, y } = site('soakham');
  put(game, 'soakham_watch', x + 0.5, y + 0.5, { siteId: 'soakham' });
  await play(game, async (p) => {
    await run(p);
    await p.click('pause');
    await p.click(`roster:${own}`);
    await p.frames(60);
    const { points } = (await p.look()).view;
    await p.clickAt(points.soakham_watch.x, points.soakham_watch.y - 5);
    assert.equal((await p.state()).map.deployed[own].pursuing, 'soakham_watch');
  });
});

test('a base is not guarded by a squad that is leaving, and a guard that leaves is missed', async () => {
  const base = site('mudwick_span');
  for (const leaving of [true, false]) {
    const game = calm(['soakham_watch']);
    delete game.map.events.watch;
    const own = placeSquad(game, base.x + 0.5, base.y + 0.5);
    game.map.deployed[own].siteId = base.id;
    if (leaving) Object.assign(game.map.deployed[own], { state: 'moving', path: [{ x: base.x + 0.5, y: base.y + 8.5 }] });
    put(game, 'soakham_watch', base.x + 6.5, base.y - 4.5);
    await play(game, async (p) => {
      await p.until(({ scene }) => scene === 'map' || scene === 'dialogue', { what: 'the map' });
      await p.story();
      const heard = async (stop) => {
        for (let i = 0; i < 40; i++) {
          const { scene, view } = await p.look();
          if (scene === 'map' && stop(view)) return view;
          if (scene === 'dialogue') await p.story();
          else if (view.paused && !view.notice) await p.press('Space');
          await p.frames(5);
        }
        const { scenes, view } = await p.look();
        throw new Error(`Never said: ${stop} in ${scenes} ${JSON.stringify([leaving, view.notice, view.whispers, view.log, view.paused, view.selected])}`);
      };
      if (leaving) {
        await heard((view) => /is close to Mudwick Span/.test(view.notice ?? ''));
        return;
      }
      const quiet = await heard((view) => view.whispers.some((text) => /is close to Mudwick Span/.test(text)));
      assert.equal(quiet.notice, null);
      await p.click(`roster:${own}`);
      await p.frames(40);
      const { points } = (await p.look()).view;
      await p.clickAt(points[own].x, points[own].y + 90);
      assert.ok((await p.state()).map.deployed[own].path.length > 0, 'it leaves');
      // By the map's own warning, told again and aloud, or by ours.
      await heard((view) => /Nobody stays at Mudwick Span|is close to Mudwick Span/.test(view.notice ?? ''));
    });
  }
});

test('news about something else does not forget a base whose warning was only whispered', async () => {
  const base = site('mudwick_span');
  const game = calm(['soakham_watch']);
  const own = placeSquad(game, base.x + 0.5, base.y + 0.5);
  game.map.deployed[own].siteId = base.id;
  put(game, 'soakham_watch', base.x + 6.5, base.y - 4.5);
  game.events = [
    { type: 'message', text: 'The Parade is close to Mudwick Span. If nobody stands there, it falls in six hours.' },
    { type: 'message', text: 'The Seconds are looking for the reeve\'s squad, and nobody else.' },
  ];
  await play(game, async (p) => {
    const { view } = await p.until(({ view: now }) => now?.notice, { frames: 2, what: 'the announcement' });
    assert.match(view.notice, /The Seconds/);
    assert.ok(view.whispers.some((text) => /is close to Mudwick Span/.test(text)), 'the guarded base is only whispered about');
    await p.click('continue');
    await p.click(`roster:${own}`);
    await p.frames(40);
    const { points } = (await p.look()).view;
    await p.clickAt(points[own].x, points[own].y + 90);
    assert.ok((await p.state()).map.deployed[own].path.length > 0, 'it leaves');
    if ((await p.look()).view.paused) await p.press('Space');
    const after = await p.until(({ view: now }) => now?.notice, { frames: 5, what: 'the warning' });
    assert.match(after.view.notice, /Nobody stays at Mudwick Span/);
  });
});

test('a wild beast on the move is a danger too, to the weak and after a battle', async () => {
  const beast = 'wild_mossback';
  const game = calm([beast]);
  const own = placeSquad(game, 9.5, 16.5);
  for (const { unitId } of game.squads[own].members) game.units[unitId].hp = 5;
  put(game, beast, 12.3, 16.5, { state: 'moving', order: { type: 'patrol', path: [{ x: 14.5, y: 16.5 }] }, path: [{ x: 14.5, y: 16.5 }] });
  await play(game, async (p) => {
    await run(p);
    const { view } = await p.until(({ view: now }) => now.notice, { frames: 2, what: 'the warning' });
    assert.match(view.notice, /Mossback.* is close/);
  });
  const fight = calm(['soakham_watch', beast]);
  placeSquad(fight, 9.5, 16.5);
  put(fight, 'soakham_watch', 9.5, 16.5);
  put(fight, beast, 12.5, 16.5);
  brink(fight, 'soakham_watch');
  await play(fight, async (p) => {
    await p.marchToBattle();
    await result(p);
    assert.ok((await p.look()).targets.some((t) => t.id === 'fallBack'));
  });
});

test('a warning is shown before arrivals, and none grows old unseen', async () => {
  const { createWhispers } = await import('../../src/scenes/whispers.js');
  const whispers = createWhispers();
  const drawn = [];
  const ui = { hot: ({ label }) => drawn.push(label) };
  const frame = (dt) => {
    whispers.update(dt);
    drawn.length = 0;
    whispers.build(ui, () => {});
    return [...drawn];
  };
  const long = (who) => `${who} is standing at the end of a very long road, waiting to be told where else it might go today.`;
  whispers.add({ text: long('The warning'), kind: 'bad' });
  for (const name of ['One', 'Two', 'Three']) whispers.add({ text: long(name), kind: 'info', squadId: name });
  assert.equal(frame(0)[0], long('The warning'));
  const seen = new Set();
  for (let i = 0; i < 80; i++) for (const text of frame(1)) seen.add(text);
  assert.equal(seen.size, 4, 'everything had its turn');
  assert.deepEqual(whispers.texts, []);
});

test('healing by a card is credited to the card', async () => {
  const game = calm(['soakham_watch']);
  const own = placeSquad(game, 9.5, 16.5);
  put(game, 'soakham_watch', 9.5, 16.5);
  for (const { unitId } of game.squads[own].members) game.units[unitId].hp = Math.round(game.units[unitId].hp * 0.6);
  const card = Object.keys(content.cards).find((id) => content.cards[id].battle.type === 'heal');
  game.cards = [card];
  game.deck = game.deck.filter((id) => id !== card);
  await play(game, async (p) => {
    await p.marchToBattle();
    await p.openCards();
    await p.click(`card:${card}`);
    await p.press('Enter');
    await result(p);
    const { report } = (await p.look()).view;
    assert.ok(report.sum.byCard > 0, 'the card has its share');
    assert.ok(Math.abs(report.sum.other) <= 2, `nothing is missing: ${JSON.stringify(report)}`);
    assert.ok(!/however many/.test(report.said) || /Narrow/.test(report.heading));
    await p.shot('card-heals');
  });
});

test('a save made in a scene that has been rewritten still loads, and the scene starts again', async () => {
  const game = gameInCamp();
  const [id, scene] = Object.entries(content.story.scenes).find(([, { background }]) => background);
  game.dialogue = { sceneId: id, nodeId: 'a_part_long_gone', line: 3, background: null, music: null, squadId: null };
  await play(game, async (p) => {
    await p.load('1').catch(() => {});
    await p.until(({ scene: now }) => now === 'dialogue', { what: 'the scene' });
    const { dialogue } = await p.state();
    assert.equal(dialogue.sceneId, id);
    assert.equal(dialogue.nodeId, scene.start);
  });
});

test('only those off the map are counted as ready for promotion', async () => {
  const game = calm();
  const own = placeSquad(game, 9.5, 16.5);
  for (const unit of Object.values(game.units)) if (content.classes[unit.class].promotions.length) Object.assign(unit, { level: 12, alignment: 50, charisma: 60 });
  const now = Object.values(game.units).filter((unit) => {
    const onward = content.classes[unit.class].promotions.map(({ to }) => to);
    return onward.some((classId) => sim.check(content, game, { type: 'promote', unitId: unit.id, classId }).ok);
  });
  assert.ok(now.length > 0);
  assert.ok(game.squads[own].members.some(({ unitId }) => sim.promotions(content, game, unitId).some(({ ok }) => ok)), 'somebody on the map would be ready');
  await play(game, async (p) => {
    await run(p);
    assert.equal((await p.look()).targets.find((t) => t.id === 'army').label, `Promote (${now.length})`);
  });
});

test('aiming at an enemy who stands in a town tells of the pursuit and of the town', async () => {
  const game = calm(['soakham_watch']);
  placeSquad(game, 9.5, 16.5);
  await play(game, async (p) => {
    await run(p);
    await p.press('Space');
    const { targets, view } = await p.look();
    await p.click(targets.find((t) => t.id.startsWith('roster:')).id);
    const { soakham } = view.points;
    const at = await p.page.evaluate(([x, y]) => window.__game.toPage(x, y), [soakham.x, soakham.y - 6]);
    await p.page.mouse.move(at.x, at.y);
    const { view: now } = await p.until(({ view: seen }) => seen.plan.length, { frames: 2, what: 'the plan' });
    assert.match(now.plan.join(' | '), /Beat Soakham Watch and take Soakham.*(Fine|Fair|Poor) match: \d+ gold a day/);
    await p.shot('pursue-and-match');
  });
});

test('a base is only called safe when the enemy has gone', async () => {
  for (const [x, y, words] of [[8.5, 16.5, /siege of Mudwick Span is broken for now. Soakham Watch is still near/], [30.5, 16.5, /Mudwick Span is safe/]]) {
    const game = calm(['soakham_watch']);
    put(game, 'soakham_watch', x, y);
    game.map.sites.mudwick_span.siegeTick = game.map.tick;
    await play(game, async (p) => {
      await p.until(({ scene, view }) => scene === 'map' && view.sieges.length, { frames: 1, what: 'the siege' });
      await run(p);
      const { view } = await p.until(({ view: now }) => !now.sieges.length, { frames: 2, what: 'its end' });
      assert.ok(view.log.some((text) => words.test(text)), view.log.join(' | '));
    });
  }
});

test('nothing covers the title of a defeat or a victory', async () => {
  for (const status of ['lost', 'won']) {
    const game = calm();
    placeSquad(game, 9.5, 16.5);
    game.map.sites.mudwick_span.siegeTick = 1;
    finishMap(content, game, status);
    game.dialogue = null;
    game.dialogueQueue = [];
    game.events = [{ type: 'reputation', amount: -5, value: 45, cause: 'talk' }];
    await play(game, async (p) => {
      await p.until(({ scene }) => ['victory', 'defeat'].includes(scene), { what: 'the end' });
      await p.frames(20);
      const { view, targets } = await p.look();
      assert.deepEqual(view.toastBoxes, []);
      assert.ok(!targets.some(({ id }) => id.startsWith('siege:')));
      assert.ok(await p.page.evaluate(() => window.__game.state.map.sites.mudwick_span.siegeTick === 1), 'there was a siege');
      await p.shot(`message-${status}`);
    });
  }
});

test('a click on a crowded place does what the plan says', async () => {
  const game = calm(['soakham_watch']);
  const own = placeSquad(game, 9.5, 11.2);
  game.map.sites.soakham.owner = 'player';
  game.map.deployed[own].siteId = null;
  const at = async (p, x, y) => p.page.evaluate(([left, top]) => window.__game.toPage(left, top), [x, y]);
  put(game, 'soakham_watch', 22.5, 16.5);
  await play(game, async (p) => {
    await run(p);
    await p.press('Space');
    await p.click((await p.look()).targets.find((t) => t.id.startsWith('roster:')).id);
    const { points } = (await p.look()).view;
    // The chosen squad's own figure covers most of the building.
    const spot = await at(p, points[own].x, points.soakham.y);
    await p.page.mouse.move(spot.x, spot.y);
    const { view } = await p.until(({ view: now }) => now.plan.length, { frames: 2, what: 'the plan' });
    assert.match(view.plan[0], /Send .* to Soakham/);
    await p.page.mouse.click(spot.x, spot.y);
    await p.frames(5);
    const { path } = await p.page.evaluate((id) => window.__game.state.map.deployed[id], own);
    assert.ok(path.length && Math.hypot(path.at(-1).x - 9.5, path.at(-1).y - 10.5) < 0.6, 'the squad goes in');
  });
  // The name below a town where an enemy stands means the town; the enemy's figure means the enemy.
  const held = calm(['soakham_watch']);
  const mine = placeSquad(held, 9.5, 16.5);
  await play(held, async (p) => {
    await run(p);
    await p.press('Space');
    await p.click((await p.look()).targets.find((t) => t.id.startsWith('roster:')).id);
    const { points } = (await p.look()).view;
    for (const [dy, pursues] of [[15, false], [-8, true]]) {
      const spot = await at(p, points.soakham.x, points.soakham.y + dy);
      await p.page.mouse.move(spot.x, spot.y);
      await p.frames(3);
      await p.page.mouse.click(spot.x, spot.y);
      await p.frames(5);
      const { pursuing, path } = await p.page.evaluate((id) => window.__game.state.map.deployed[id], mine);
      assert.equal(Boolean(pursuing), pursues);
      assert.ok(path.length);
    }
  });
});

test('news that asks nothing of the player leaves the clock running, and leads to its place', async () => {
  const game = calm();
  placeSquad(game, 9.5, 16.5);
  game.events = [{ type: 'message', text: 'Paraders have set out from Eelmarket. They are taking towns back.' }];
  game.map.sites.eelmarket.found = true;
  await play(game, async (p) => {
    const { view, targets } = await p.until(({ view: now }) => now?.whispers?.some((text) => /Eelmarket/.test(text)), { frames: 2, what: 'the line' });
    assert.equal(view.notice, null);
    const line = targets.find((t) => t.id === 'whisper:eelmarket');
    await p.click(line.id);
  });
});

test('every loss has a reason, and a rout is not blamed on a detail', async () => {
  await play(gameInCamp(), async (p) => {
    const [rout, detail, close] = await p.page.evaluate(async () => {
      const { mainReason } = await import(new URL('src/scenes/battleresult.js', document.baseURI).href);
      const { content: data } = await import(new URL('src/data/index.js', document.baseURI).href);
      const name = Object.keys(data.classes).find((id) => !data.classes[id].tags.includes('undead'));
      const unit = (id, count = 2) => ({ id, name: id, class: name, level: 5, hp: 100, stats: { hp: 100 }, row: 1, rows: [{ count: 2 }, { count }, { count: 1 }] });
      const app = { content: data, session: { game: { cards: [] } }, ask: { hasPlace: () => true, tooManyCards: () => 0 } };
      const lose = (left, damage) => mainReason(app, { left: { leaderId: 'a', units: left }, right: { units: [unit('x'), unit('y')] }, attacker: 'left', defence: 0 }, false, { winner: 'right', dead: [], reason: 'time', damage });
      return [
        lose([unit('a', 1), unit('b')], { left: 202, right: 623 }),
        lose([unit('a', 1), unit('b')], { left: 400, right: 623 }),
        lose([unit('a'), unit('b')], { left: 198, right: 260 }),
      ];
    });
    assert.match(rout, /simply too strong.*another squad/);
    assert.match(detail, /got 1 of 2 turns/);
    assert.match(close, /a little stronger/);
  });
});

test('a squad that fought at home is not offered a way back there', async () => {
  const game = calm(['soakham_watch', 'wild_mossback']);
  const base = site('mudwick_span');
  const own = placeSquad(game, base.x + 0.5, base.y + 0.5);
  game.map.deployed[own].siteId = 'mudwick_span';
  put(game, 'soakham_watch', base.x + 0.6, base.y + 0.5);
  put(game, 'wild_mossback', base.x + 3.5, base.y + 0.5);
  brink(game, 'soakham_watch');
  await play(game, async (p) => {
    await p.marchToBattle();
    await result(p);
    const { targets } = await p.look();
    assert.ok(targets.some((t) => t.id === 'hold') && targets.some((t) => t.id === 'continue'));
    assert.ok(!targets.some((t) => t.id === 'fallBack'));
    await p.shot('home-steps');
  });
});

test('every item fits its line in the shop', async () => {
  const game = gameInCamp();
  for (const id of Object.keys(content.items)) game.items[id] = 1;
  await play(game, async (p) => {
    await p.click('trade');
    await p.click('tab:sell');
    const seen = new Set();
    const at = await p.page.evaluate(() => window.__game.toPage(180, 200));
    await p.page.mouse.move(at.x, at.y);
    for (let i = 0; i < 80 && seen.size < Object.keys(content.items).length; i++) {
      for (const { id } of (await p.look()).targets) if (id.startsWith('item:')) seen.add(id);
      await p.page.mouse.wheel(0, 100);
      await p.frames(3);
    }
    assert.equal(seen.size, Object.keys(content.items).length);
    await p.shot('shop-end');
  });
});
