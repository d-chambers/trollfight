// Things of a long campaign, done on the real screen with mouse and keys, from games made ready beforehand.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

const within = (name, run, timeout = 100000) => test(name, { timeout }, async () => {
  const g = await walk({ query: '&seed=7' });
  try {
    await g.stop();
    await run(g);
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
/** From the name to the first map. */
const toFirstMap = async (g) => {
  await g.go('start');
  await g.go('skip');
  for (let i = 0; i < 6; i++) await g.go('answer:*');
  await g.go('card:4');
  await g.go('continue');
  await g.go('continue');
  await g.talk();
  await g.go('start');
  await g.go('begin');
  await g.talk();
};
/** On a land that is won, with a squad in the first place of this kind. Runs in the page. */
const standingAt = ({ content, sim, game }, kind) => {
  const mapId = 'stage03';
  game.map = null;
  sim.issue(content, game, { type: 'startMap', mapId });
  const site = content.maps[mapId].sites.find((one) => (kind === 'shop' ? one.shop?.length : one.type === kind) && !one.hidden);
  game.items = {};
  for (const one of Object.values(content.items).filter(({ type }) => type === 'equipment').slice(0, 5)) game.items[one.id] = 1;
  const [squad] = Object.values(game.map.deployed);
  Object.assign(squad, { x: site.x + 0.5, y: site.y + 0.5, siteId: site.id, visited: site.id });
};
const inShop = `(kit) => (${standingAt})(kit, 'shop')`;
/** One of the squad there has fallen, and one in the reserve. */
const inTemple = `(kit) => {
  (${standingAt})(kit, 'temple');
  const { units, squads, map } = kit.game;
  const { members, leaderId } = squads[Object.keys(map.deployed).find((id) => squads[id])];
  const away = new Set(Object.values(squads).flatMap((squad) => squad.members.map(({ unitId }) => unitId)));
  for (const id of [members.find(({ unitId }) => unitId !== leaderId).unitId, Object.keys(units).find((one) => !away.has(one))]) Object.assign(units[id], { dead: true, hp: 0 });
}`;

within('a shop sells one or several, and buys things back for half', async (g) => {
  await g.bigArmy({ squads: 3, units: 20, more: inShop });
  await g.go('begin');
  await g.go('squad:*');
  await g.go('shop');
  const { view } = await g.now();
  const before = await g.state();
  await g.go('more');
  await g.go('more');
  await g.go('trade');
  const after = await g.state();
  assert.equal(after.items[view.itemId], (before.items[view.itemId] ?? 0) + 3);
  assert.ok(after.gold < before.gold);
  const each = (before.gold - after.gold) / 3;
  await g.go('mode:sell');
  await g.reach(`goods:${view.itemId}`, 300, 120);
  await g.go('trade');
  const sold = await g.state();
  assert.equal(sold.items[view.itemId], after.items[view.itemId] - 1);
  assert.equal(sold.gold - after.gold, Math.floor(each / 2));
  await g.go('close');
  assert.equal((await g.now()).scene, 'map');
});

within('a temple brings back the fallen of the squad that stands in it, for money', async (g) => {
  await g.bigArmy({ squads: 3, units: 20, more: inTemple });
  await g.go('begin');
  const before = await g.state();
  await g.go('squads');
  await g.go(`list:${Object.keys(before.map.deployed)[0]}`);
  const dead = Object.values(before.units).filter((unit) => unit.dead);
  const isHere = ({ id }) => Object.keys(before.map.deployed).some((squadId) => before.squads[squadId]?.members.some(({ unitId }) => unitId === id));
  const fallen = dead.filter(isHere);
  assert.ok(fallen.length === 1 && dead.length > 1);
  await g.go('revive');
  for (const unit of dead) assert.equal(Boolean(await g.see(`revive:${unit.id}`)), isHere(unit));
  await g.go(`revive:${fallen[0].id}`);
  const after = await g.state();
  assert.equal(after.units[fallen[0].id].dead, false);
  assert.ok(after.units[fallen[0].id].hp > 0);
  assert.ok(after.gold < before.gold);
});

within('somebody takes a piece of equipment, takes it off, and changes class', async (g) => {
  await g.bigArmy({ squads: 3, units: 20, more: ({ content, game }) => { game.items = Object.fromEntries(Object.values(content.items).filter(({ type }) => type === 'equipment').slice(0, 9).map(({ id }) => [id, 1])); for (const unit of Object.values(game.units)) if (unit.class === 'fighter') { unit.level = 9; Object.assign(unit.stats, { cha: 80, ali: 70 }); } } });
  await g.go('army');
  const { units } = await g.state();
  const fighter = Object.values(units).filter((unit) => unit.class === 'fighter' && !unit.dead).sort((a, b) => b.level - a.level)[0];
  await g.reach(`unit:${fighter.id}`, 200, 200);
  await g.go('sheet');
  await g.go('tab:equipment');
  const piece = (await g.go('equip:*')).slice('equip:'.length);
  assert.equal((await g.state()).units[fighter.id].equip, piece);
  await g.go('unequip');
  assert.equal((await g.state()).units[fighter.id].equip, null);
  await g.go('tab:classes');
  const ids = await g.page.evaluate(() => window.__game.targets.filter(({ id }) => id.startsWith('class:')).map(({ id }) => id));
  for (const id of ids) if (!(await g.see('promote'))) await g.go(id);
  await g.go('promote');
  assert.notEqual((await g.state()).units[fighter.id].class, 'fighter');
});

within('an army of 25 squads and 100 people is sorted, listed, moved and thinned out', async (g) => {
  await g.bigArmy();
  await g.go('army');
  const { units } = await g.state();
  const reserve = () => g.page.evaluate(() => window.__game.targets.filter(({ id, x }) => id.startsWith('unit:') && x > 440).map(({ id }) => id.slice(5)));
  await g.go('sort:name');
  const names = (await reserve()).map((id) => units[id]).filter(({ dead }) => !dead).map(({ name }) => name);
  assert.ok(names.length > 5);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));

  // From the list of squads to one far down, and somebody of the reserve into it by dragging.
  await g.go('lines');
  await g.reach('line:x20', 200, 200);
  await g.wait('panel:x20');
  await g.go('sort:level');
  const middle = async (id) => g.page.evaluate((wanted) => {
    const { x, y, w, h } = window.__game.targets.find((one) => one.id === wanted);
    return window.__game.toPage(x + w / 2, y + h / 2);
  }, id);
  const large = await g.page.evaluate(async () => {
    const { content } = await import(new URL('src/data/index.js', document.baseURI).href);
    return Object.values(content.classes).filter(({ size }) => size === 'L').map(({ id }) => id);
  });
  const mover = (await reserve()).find((id) => !large.includes(units[id].class));
  const [from, to] = [await middle(`unit:${mover}`), await middle('panel:x20')];
  await g.page.mouse.move(from.x, from.y);
  await g.page.mouse.down();
  await g.page.mouse.move(from.x - 30, from.y + 4, { steps: 3 });
  await g.frames(2);
  await g.page.mouse.move(to.x, to.y, { steps: 5 });
  await g.frames(2);
  await g.page.mouse.up();
  await g.frames(3);
  assert.ok((await g.state()).squads.x20.members.some(({ unitId }) => unitId === mover));

  // Out again, and dismissed.
  await g.go('out');
  await g.go('sheet');
  await g.go('dismiss');
  await g.go('yes');
  const { units: left } = await g.state();
  assert.equal(left[mover], undefined);
  assert.equal(Object.keys(left).length, Object.keys(units).length - 1);
});

within('things of the story cannot be used', async (g) => {
  await g.bigArmy({ squads: 2, units: 12 });
  await g.go('items');
  const story = await g.page.evaluate(async () => {
    const { content } = await import(new URL('src/data/index.js', document.baseURI).href);
    return Object.keys(window.__game.state.items).find((id) => content.items[id].type === 'story');
  });
  await g.reach(`item:${story}`, 100, 200);
  assert.equal((await g.now()).view.itemId, story);
  assert.equal(await g.see('aim:*'), null);
});

within('a land that is won can be entered again and left at any time', async (g) => {
  await g.bigArmy({ squads: 2, units: 12 });
  const { stats: { days } } = await g.state();
  await g.go('places');
  await g.reach('land:stage02', 100, 200);
  await g.go('start');
  await g.go('begin');
  assert.equal((await g.state()).stats.days, days + 1);
  await g.go('leave');
  await g.wait('stage:*');
  assert.equal((await g.now()).scene, 'chart');
});

within('when the base has fallen the army goes back to the chart, and the stage stays open', async (g) => {
  await g.ready(({ content, sim, game, finish }) => {
    game.mapsOpen.push('stage02');
    sim.issue(content, game, { type: 'startMap', mapId: 'stage02' });
    while (sim.activity(game) === 'dialogue') sim.issue(content, game, { type: 'dialogueNext' });
    finish('base_lost');
  });
  await g.go('begin');
  await g.go('chart');
  await g.wait('stage:stage02');
  const state = await g.state();
  assert.equal(state.map, null);
  assert.deepEqual(state.mapsWon, []);
});

within('a victory pays its reward before the eyes of the player', async (g) => {
  await g.ready(({ content, sim, game, finish }) => {
    game.mapsOpen.push('stage02');
    sim.issue(content, game, { type: 'startMap', mapId: 'stage02' });
    while (sim.activity(game) === 'dialogue') sim.issue(content, game, { type: 'dialogueNext' });
    finish('boss_fallen');
  });
  await g.go('begin');
  await g.talk();
  await g.wait('continue');
  const { view: { bonus, paid } } = await g.now();
  assert.ok(bonus > 0 && paid < bonus);
  await g.frames(200);
  assert.equal((await g.now()).view.paid, bonus);
  await g.go('continue');
  await g.talk();
  await g.wait('stage:*');
});

within('whoever is dropped on the name of a squad sends nobody away', async (g) => {
  await g.bigArmy({ squads: 2, units: 12, more: ({ game, enlist }) => { game.units[enlist({ class: 'griffin', level: 12 }).id].name = 'Aaa'; } });
  await g.go('army');
  await g.go('sort:name');
  const { squads, units } = await g.state();
  const griffin = Object.values(units).find(({ name }) => name === 'Aaa').id;
  const middle = async (id) => g.page.evaluate((wanted) => {
    const { x, y, w, h } = window.__game.targets.find((one) => one.id === wanted);
    return window.__game.toPage(x + w / 2, y + h / 2);
  }, id);
  const [from, to] = [await middle(`unit:${griffin}`), await middle('panel:x0')];
  await g.page.mouse.move(from.x, from.y);
  await g.page.mouse.down();
  await g.page.mouse.move(to.x, to.y, { steps: 6 });
  await g.frames(2);
  await g.page.mouse.up();
  await g.frames(3);
  const { x0 } = (await g.state()).squads;
  for (const { unitId } of squads.x0.members) assert.ok(x0.members.some((one) => one.unitId === unitId));
});

for (const kind of ['good', 'bad']) {
  within(`the ${kind} ending is told to its last card, and leads to the title`, async (g) => {
    await g.ready(({ content, sim, game, enlist, finish }, { isGood }) => {
      for (const character of ['osmer', 'garrick_stroud', 'kestrin']) enlist({ character });
      game.reputation = isGood ? 95 : 0;
      if (isGood) for (const id of ['dawnbringer', 'kings_cup', 'queens_bracelet']) game.items[id] = 1;
      else game.units[game.leaderId].stats.ali = 0;
      game.mapsOpen.push('stage25');
      sim.issue(content, game, { type: 'startMap', mapId: 'stage25' });
      while (sim.activity(game) === 'dialogue') sim.issue(content, game, { type: 'dialogueNext' });
      if (!isGood) game.map.noons = 90;
      finish('boss_fallen');
    }, { isGood: kind === 'good' });
    await g.wait('continue');
    assert.equal((await g.state()).ended.kind, kind);
    const steps = new Set();
    for (let i = 0; i < 400 && !steps.has('card'); i++) {
      const { view: { step } } = await g.now();
      steps.add(step);
      if (step === 'credits') await g.frames(240);
      else if (step !== 'card') await g.press('Enter');
    }
    assert.ok(['story', 'credits', 'card'].every((step) => steps.has(step)), [...steps].join());
    assert.equal(steps.has('partings'), kind === 'good');
    await g.go('title');
    await g.wait('new');
  });
}

within('on Hard the enemies of a new game are two levels higher', async (g) => {
  const levelOn = async (difficulty) => {
    await g.go('new');
    if (await g.see('yes')) await g.go('yes');
    await g.go(`difficulty:${difficulty}`);
    await toFirstMap(g);
    const { map } = await g.state();
    const [boss] = Object.values(map.squads);
    const { level } = map.units[boss.leaderId];
    await g.go('menu');
    await g.go('title');
    if (await g.see('yes')) await g.go('yes');
    return level;
  };
  const hard = await levelOn('hard');
  assert.equal(hard - await levelOn('normal'), 2);
});

within('under the name MUSICROOM every piece can be played', async (g) => {
  await g.go('new');
  await g.go('name');
  await g.press('Control+Backspace');
  await g.page.keyboard.type('Musicroom');
  await g.frames(3);
  await g.go('start');
  await g.go('piece:siege');
  assert.equal((await g.now()).view.playing, 'siege');
  await g.reach('piece:credits', 300, 200);
  await g.go('title');
  await g.wait('new');
});

within('under the name WYRMROCK the bonus stage begins with its own army', async (g) => {
  await g.go('new');
  await g.go('name');
  await g.press('Control+Backspace');
  await g.page.keyboard.type('Wyrmrock');
  await g.frames(3);
  await toFirstMap(g);
  const { map, squads } = await g.state();
  assert.equal(map.id, 'wyrmrock');
  assert.ok(Object.keys(squads).length > 1);
});
