// What a newcomer needs to see, and scenes that few players reach.
import assert from 'node:assert/strict';
import { within } from './walk.mjs';

/** Strong squads beside the commander of a stage. Runs in the page. */
const besideBoss = ({ content, sim, game, enlist, send }, { mapId, squads, people = [], items = [], good = false, withLeader = false }) => {
  const strong = (unit) => {
    unit.level = 60;
    Object.assign(unit.stats, { hp: 1500, str: 990, agi: 400, int: 400 });
    unit.hp = 1500;
    return unit;
  };
  game.gold = 300000;
  strong(game.units[game.leaderId]);
  if (good) {
    game.units[game.leaderId].stats.ali = 95;
    game.reputation = 95;
  }
  squads.forEach((who, i) => {
    const members = who.map((id, k) => ({ unitId: strong(enlist(content.characters[id] ? { character: id } : { class: id, level: 40 })).id, row: k ? 0 : 1, col: k ? (k - 1) * 2 : 1 }));
    game.squads[`y${i}`] = { id: `y${i}`, name: `Company ${i + 1}`, tactic: 'leader', leaderId: members[0].unitId, members };
  });
  for (const character of people) enlist({ character });
  for (const id of items) game.items[id] = 1;
  if (!game.mapsOpen.includes(mapId)) game.mapsOpen.push(mapId);
  sim.issue(content, game, { type: 'startMap', mapId });
  while (sim.activity(game) === 'dialogue') sim.issue(content, game, { type: 'dialogueNext' });
  const ids = [...(withLeader ? [Object.keys(game.squads)[0]] : []), ...squads.map((_, i) => `y${i}`)];
  for (const id of ids) send(id);
  const boss = Object.values(game.map.deployed).find((on) => on.enemyId && content.maps[mapId].enemies.some(({ id, boss: isBoss }) => isBoss && id === on.enemyId));
  ids.forEach((id, i) => Object.assign(game.map.deployed[id], { x: boss.x + i * 0.4, y: boss.y + 0.6, siteId: null, visited: null }));
};
const onMap = ({ content, sim, game }, mapId) => {
  if (!game.mapsOpen.includes(mapId)) game.mapsOpen.push(mapId);
  sim.issue(content, game, { type: 'startMap', mapId });
  while (sim.activity(game) === 'dialogue') sim.issue(content, game, { type: sim.dialogueView(content, game).choices.length ? 'dialogueChoose' : 'dialogueNext', choiceId: sim.dialogueView(content, game).choices[0]?.id });
};

for (const [mapId, yes] of [['stage07', 'yes'], ['stage24', 'yield']]) {
  within(`a squad on the screen can go over to the commander of ${mapId}`, async (g) => {
    await g.ready(besideBoss, { mapId, squads: [['knight', 'fighter', 'fighter']] });
    await g.go('begin');
    for (let i = 0; i < 300 && !(await g.see(`answer:${yes}`)); i++) {
      const { scene, view } = await g.now();
      if (scene === 'map') { if (view.paused || view.holding) await g.press('Space'); } else await g.press('Enter');
      await g.frames(10);
    }
    await g.go(`answer:${yes}`);
    await g.frames(60); // the talk goes on over a map that the squad has left
    await g.talk();
    await g.frames(10);
    assert.equal((await g.now()).scene, 'map');
    assert.equal((await g.state()).squads.y0, undefined);
    assert.match((await g.now()).view.hold, /laid down their arms/);
  });
}

within('nothing comes between the fall of the last enemy and the last scene', async (g) => {
  await g.ready(besideBoss, { mapId: 'stage25', good: true, squads: [['casimir_dray', 'ilse_faraday', 'tristam'], ['liriel', 'selwyn_marsh', 'high_priestess']] });
  await g.go('begin');
  const trail = [];
  for (let i = 0; i < 500; i++) {
    const { scene, view } = await g.now();
    if (scene === 'ending') break;
    const talk = scene === 'story' ? (await g.state()).dialogue.sceneId : '';
    if (trail.at(-1) !== scene + talk) trail.push(scene + talk);
    if (scene === 'battle') { if (await g.see('skip')) await g.go('skip'); } else if (scene === 'story') await g.go(await g.see('answer:fight') ?? await g.see('answer:*') ?? await g.see('skip') ?? 'next');
    else if (scene === 'map') {
      if (view.paused || view.holding) await g.press('Space');
      await g.page.evaluate(() => {
        const all = Object.values(window.__game.state.map?.deployed ?? {});
        const target = all.find(({ enemyId }) => ['last_prince', 'mage', 'god'].includes(enemyId));
        if (target) for (const { id, state } of all) if (id[0] === 'y' && state === 'idle') window.__game.issue({ type: 'pursue', squadId: id, targetId: target.id });
      });
      await g.frames(20);
    } else await g.go(await g.see('continue') ?? 'title');
    await g.frames(4);
  }
  assert.equal((await g.now()).scene, 'ending', trail.join(', '));
  assert.deepEqual(trail.slice(-2), ['battle', 'storystage25_won']);
}, 170000);

within('a squad that is sent out is chosen for its march, and its band hides no place that it can go to', async (g) => {
  await g.bigArmy({ squads: 5, units: 30, more: `(kit) => { kit.game.map = null; kit.game.mapsWon = kit.game.mapsWon.filter((id) => id !== 'stage03'); (${onMap})(kit, 'stage03'); }` });
  await g.go('begin');
  await g.press('KeyQ');
  await g.go('list:x1');
  await g.go('deploy');
  await g.frames(80);
  assert.equal((await g.now()).view.selected.squad, 'x1');
  const { band, squad } = await g.page.evaluate(() => {
    const { targets, view } = window.__game;
    const at = (id) => targets.find((one) => one.id === id);
    return { band: { top: at('march').y - 11, low: at('march').y + 33, right: at('use').x + 32 }, squad: view.squads.find(({ id }) => id === 'x1') };
  });
  assert.ok(squad.y + 20 < band.top || squad.y - 20 > band.low || squad.x > band.right, `the squad at ${squad.x}, ${squad.y} is clear of the band from ${band.top} to ${band.low}`);
  await g.go('squads');
  assert.ok(await g.see('list:x2'), 'one click brings the list back');
});

within('the player\'s base is clear of the windows when a stage begins', async (g) => {
  for (const mapId of ['stormrest', 'stage07', 'stage12', 'stage20']) {
    await g.ready(onMap, mapId);
    await g.go('begin');
    for (const look of ['first', 'other']) {
      const [x, y] = await g.page.evaluate(async () => {
        const [{ project, TILE }, { content }] = await Promise.all(['src/art/index.js', 'src/data/index.js'].map((file) => import(new URL(file, document.baseURI).href)));
        const { state: { map }, view } = window.__game;
        const site = content.maps[map.id].sites.find(({ id, type }) => type === 'base' && map.sites[id].owner === 'player');
        const p = project(view.camera, (site.x + 0.5) * TILE, (site.y + 0.5) * TILE);
        return [p.x, p.y];
      });
      const isHidden = (x < 116 && y > 262) || (x > 500 && y < 140) || (x > 350 && y > 306) || x < 20 || x > 620 || y > 345;
      assert.ok(!isHidden, `${mapId}, ${look} view: the base is at ${Math.round(x)}, ${Math.round(y)}`);
      await g.press('KeyF');
      await g.frames(70);
    }
    await g.page.reload();
    await g.page.waitForFunction(() => window.__game?.scene);
    await g.stop();
  }
}, 200000);

within('no word of a land or a place is cut', async (g) => {
  await g.ready(({ content, game }) => { game.mapsOpen = Object.keys(content.maps).filter((id) => id !== 'trial'); });
  for (const id of (await g.state()).mapsOpen) {
    await g.press('KeyP');
    await g.reach(`land:${id}`, 100, 150);
  }
  await g.frames(3);
  assert.deepEqual((await g.now()).view.cut, []);
  // What people say is shown whole, so the window only has to have room for the longest.
  const { longest, room } = await g.page.evaluate(async () => {
    const [{ content }, { blockHeight }] = await Promise.all(['src/data/index.js', 'src/ui/text.js'].map((file) => import(new URL(file, document.baseURI).href)));
    const heights = Object.values(content.maps).flatMap(({ sites }) => sites.flatMap(({ text, textAfter }) => [text, textAfter].filter(Boolean).map((words) => blockHeight(words, 'small', 214))));
    return { longest: Math.max(...heights), room: 326 - 36 - 30 - 146 };
  });
  assert.ok(longest <= room, `the longest words need ${longest} of ${room} points`);
});

within('a full squad shows no open place, and says why', async (g) => {
  await g.bigArmy({ squads: 3, units: 20 });
  await g.go('army');
  const unit = await g.page.evaluate(() => window.__game.targets.find(({ id, x }) => id.startsWith('unit:') && x > 440).id);
  await g.go(unit);
  const full = Object.values((await g.state()).squads).find(({ members }) => members.length === 5);
  await g.go(await g.wait(`unit:cell:${full.id}*`));
  assert.match((await g.now()).view.toasts.join(' '), /a large unit takes two/);
  assert.equal(Object.values((await g.state()).squads).find(({ id }) => id === full.id).members.length, 5);
});

within('a save says where it was made and how hard the game is, and loading asks on the march', async (g) => {
  await g.ready(({ game }) => { game.mapsWon = ['stage01']; game.mapsOpen = ['stage01', 'stage02']; });
  await g.go('menu');
  await g.go('save');
  await g.go('slot:1');
  const meta = (slot) => g.page.evaluate(async (wanted) => {
    const { createStorage, browserStorage } = await import(new URL('src/core/storage.js', document.baseURI).href);
    return createStorage(browserStorage()).list().find((one) => one.slot === wanted).meta;
  }, slot);
  const { wonId, difficulty } = await meta('1');
  assert.deepEqual([wonId, difficulty], ['stage01', 'normal']);
  await g.press('Escape');
  await g.press('Escape');
  await g.go('stage:stage02');
  await g.go('start');
  await g.go('begin');
  await g.talk();
  await g.go('menu');
  await g.go('load');
  await g.go('slot:1');
  assert.equal((await g.now()).scene, 'confirm');
  await g.go('yes');
  await g.frames(10);
  assert.equal((await g.state()).map, null);
});

within('things of the story are not sold by a slip, and a temple brings everybody back at once', async (g) => {
  const at = (kind, more = '') => `({ content, sim, game }) => {
    game.map = null;
    sim.issue(content, game, { type: 'startMap', mapId: 'stage03' });
    const site = content.maps.stage03.sites.find((one) => (${JSON.stringify(kind)} === 'shop' ? one.shop?.length : one.type === ${JSON.stringify(kind)}) && !one.hidden);
    const [squad] = Object.values(game.map.deployed);
    Object.assign(squad, { x: site.x + 0.5, y: site.y + 0.5, siteId: site.id, visited: site.id });
    game.items = { kings_cup: 1, herb_poultice: 2 };
    ${more}
  }`;
  await g.bigArmy({ squads: 2, units: 14, more: at('shop') });
  await g.go('begin');
  await g.go('squad:*');
  await g.go('shop');
  await g.go('mode:sell');
  await g.go('goods:kings_cup');
  await g.go('trade');
  assert.equal((await g.now()).scene, 'confirm');
  await g.go('no');
  assert.equal((await g.state()).items.kings_cup, 1);
  await g.go('goods:herb_poultice');
  await g.go('trade');
  assert.equal((await g.state()).items.herb_poultice, 1);

  await g.page.reload();
  await g.page.waitForFunction(() => window.__game?.scene);
  await g.stop();
  await g.bigArmy({ squads: 2, units: 14, more: at('temple', 'for (const { unitId } of game.squads[squad.id].members.slice(-2)) if (unitId !== game.squads[squad.id].leaderId) Object.assign(game.units[unitId], { dead: true, hp: 0 });') });
  await g.go('begin');
  await g.go('squads');
  await g.go(`list:${Object.keys((await g.state()).map.deployed)[0]}`);
  await g.go('revive');
  await g.go('all');
  const { squads, units, map } = await g.state();
  const own = Object.keys(map.deployed).find((id) => squads[id]);
  assert.ok(squads[own].members.every(({ unitId }) => !units[unitId].dead));
});

within('the arrows reach the answers at once, and a click on the land lets a stopped clock go on', async (g) => {
  await g.ready(besideBoss, { mapId: 'stage07', squads: [['knight', 'fighter', 'fighter']] });
  await g.go('begin');
  for (let i = 0; i < 300 && !(await g.see('answer:yes')); i++) {
    const { scene, view } = await g.now();
    if (scene === 'map') { if (view.paused || view.holding) await g.press('Space'); } else await g.press('Enter');
    await g.frames(10);
  }
  const focused = () => g.page.evaluate(() => window.__game.targets.find((one) => one.focused)?.id);
  await g.press('ArrowDown');
  assert.equal(await focused(), await g.see('answer:*'));
  while (await focused() !== 'answer:yes') await g.press('ArrowDown');
  await g.press('Enter');
  await g.frames(60);
  await g.talk();
  await g.frames(10);
  assert.ok((await g.now()).view.holding, 'the clock has stopped for the news');
  const box = await g.page.locator('canvas').boundingBox();
  const bare = await g.page.evaluate(() => {
    const isFree = (x, y) => !window.__game.targets.some((one) => x > one.x - 4 && x < one.x + one.w + 4 && y > one.y - 4 && y < one.y + one.h + 4);
    for (let y = 150; y < 260; y += 6) for (let x = 150; x < 480; x += 6) if (isFree(x, y)) return [x, y];
    return null;
  });
  await g.page.mouse.click(box.x + (bare[0] / 640) * box.width, box.y + (bare[1] / 360) * box.height);
  await g.frames(3);
  assert.equal((await g.now()).view.holding, false);
}, 100000);

within('whoever comes with a talk speaks before being shown as one of the army', async (g) => {
  await g.ready(besideBoss, { mapId: 'stage01', squads: [['knight', 'fighter', 'fighter']], withLeader: true });
  await g.go('begin');
  const trail = [];
  for (let i = 0; i < 300 && trail.at(-1) !== 'joined'; i++) {
    const { scene, view } = await g.now();
    if (trail.at(-1) !== scene) trail.push(scene);
    if (scene === 'battle') { if (await g.see('skip')) await g.go('skip'); } else if (scene === 'map') { if (view.paused || view.holding) await g.press('Space'); } else if (await g.see('answer:*')) await g.go('answer:*'); else if (scene !== 'joined') await g.press('Enter');
    await g.frames(6);
  }
  assert.deepEqual(trail.slice(-2), ['story', 'joined'], trail.join(', '));
}, 100000);

within('a march can be ordered to a place where another squad of ours stands', async (g) => {
  await g.bigArmy({ squads: 5, units: 30, more: `(kit) => { kit.game.map = null; kit.game.mapsWon = kit.game.mapsWon.filter((id) => id !== 'stage03'); (${onMap})(kit, 'stage03'); kit.send('x1'); kit.send('x2'); const { deployed } = kit.game.map; Object.assign(deployed.x2, { x: deployed.x1.x - 5, siteId: null }); }` });
  await g.go('begin');
  await g.go('squad:x2');
  await g.go('march');
  const other = await g.page.evaluate(() => window.__game.targets.find(({ id }) => id.startsWith('squad:') && id !== 'squad:x2').id);
  await g.go(other);
  const { map } = await g.state();
  assert.equal(map.deployed.x2.state, 'moving');
  assert.ok(map.deployed.x2.path.length > 0);
});
