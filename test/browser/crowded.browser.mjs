// Many things at once: a siege with any number of squads out, and battles that follow one another without a pause.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { gameOnMap, placeSquad, startPlayer } from './player.mjs';

const WINDOWS = [{ width: 1280, height: 720 }, { width: 640, height: 360 }, { width: 1920, height: 1080 }, { width: 1024, height: 768 }, { width: 800, height: 1000 }];

for (let out = 0; out <= 8; out++) {
  const viewport = WINDOWS[out % WINDOWS.length];
  test(`the siege warning fits with ${out} squads out, in a window of ${viewport.width} by ${viewport.height}`, async () => {
    const game = gameOnMap([], { ticks: 300 });
    for (let i = 0; i < out; i++) placeSquad(game, 7.5 + (i % 4), 16.5 + Math.floor(i / 4) * 0.2);
    Object.assign(game.map.deployed.soakham_watch, { x: 4.5, y: 16.5, siteId: 'mudwick_span', path: [], order: { type: 'hold' } });
    const q = await startPlayer({ game, viewport });
    try {
      for (let i = 0; i < 60 && (await q.look()).view.notice !== 'siege'; i++) {
        const { scene, view, targets } = await q.look();
        if (scene === 'dialogue') await q.story();
        else if (targets.some((t) => t.id === 'continue')) await q.click('continue');
        else if (view.paused) await q.click('pause');
        await q.frames(5);
      }
      const { view, targets } = await q.look();
      assert.equal(view.notice, 'siege');
      const box = targets.find((t) => t.id === 'noticePanel');
      if (box) assert.ok(box.y >= 24 && box.y + box.h <= 360 && box.x >= 0 && box.x + box.w <= 506, JSON.stringify(box));
      for (const id of ['continue', 'goToBase', 'defend']) {
        const t = targets.find((entry) => entry.id === id);
        assert.ok(t && t.y + t.h <= 360, id);
      }
      const rows = targets.filter((t) => t.id.startsWith('rescue:'));
      assert.ok(rows.length >= Math.min(out, 2), `${rows.length} squads can be sent`);
      await q.shot(`siege-${out}`);
      if (out < 4) {
        // One more squad makes the list longer while the warning is open.
        await q.click('defend');
        await q.click('send');
        await q.frames(10);
      } else await q.click('continue');
      assert.deepEqual(await q.trouble(), []);
    } finally {
      await q.close();
    }
  });
}

/** `count` squads, each with an enemy within reach, so that every battle is due on the same tick. */
function facingOff(count, { lessons }) {
  const game = gameOnMap([], { ticks: 300 });
  const foes = ['soakham_watch', 'pennywade_walkers', 'ferry_guard'].slice(0, count);
  const pairs = foes.map((foe, i) => {
    const [x, y] = [[8.5, 16.5], [12.5, 16.5], [16.5, 16.5]][i];
    Object.assign(game.map.deployed[foe], { x: x + 0.7, y, siteId: null, path: [], order: { type: 'hold' } });
    return { own: placeSquad(game, x, y), foe };
  });
  if (!lessons) for (const { id } of content.maps.map1.events) if (id.startsWith('lesson_')) game.map.events[id] = true;
  return { game, pairs };
}

/** Which of the pairs is fighting on screen. Everyone there must be in the state of that battle. */
async function onScreen(q, game, pairs) {
  const { view } = await q.until(({ scene, view: now }) => scene === 'battle' && !now.result, { frames: 2, what: 'a battle on screen' });
  const shown = view.fighters.sort();
  const pair = pairs.find(({ foe }) => game.map.squads[foe].members.some(({ unitId }) => shown.includes(unitId)));
  const all = [...game.squads[pair.own].members, ...game.map.squads[pair.foe].members].map(({ unitId }) => unitId).sort();
  assert.deepEqual(shown, all);
  return pair.foe;
}
const toBattle = async (q) => {
  for (let i = 0; i < 80; i++) {
    const { scene, view, targets } = await q.look();
    if (scene === 'battle') return;
    if (scene === 'dialogue') await q.story();
    else if (scene === 'map' && targets.some((t) => t.id === 'continue')) await q.click('continue');
    else if (scene === 'map' && view.paused) await q.click('pause');
    await q.frames(4);
  }
  throw new Error('No battle came');
};
/** Watch or skip the battle on screen. Its own result must be the one that shows. */
async function finish(q, { skip }) {
  const { battles } = (await q.state()).stats;
  for (let i = 0; i < 900 && !(await q.look()).view.result; i++) {
    const { scene, targets } = await q.look();
    if (scene === 'dialogue') await q.story();
    else if (skip && targets.some((t) => t.id === 'skip' && t.enabled)) await q.click('skip');
    await q.frames(10);
  }
  await q.until(({ targets }) => targets.some((t) => t.id === 'continue'), { what: 'the result' });
  assert.equal((await q.state()).stats.battles, battles + 1, 'one battle at a time');
}

for (const { count, lessons, skip } of [{ count: 2, lessons: false, skip: false }, { count: 3, lessons: false, skip: true }, { count: 3, lessons: true, skip: true }]) {
  test(`${count} battles due at once are shown one after the other${lessons ? ', with talk between them' : ''}${skip ? ', skipped' : ''}`, async () => {
    const { game, pairs } = facingOff(count, { lessons });
    const q = await startPlayer({ game });
    try {
      const seen = [];
      for (let i = 0; i < count; i++) {
        await toBattle(q);
        await q.story();
        seen.push(await onScreen(q, game, pairs));
        await finish(q, { skip });
        if (!lessons && i + 1 < count) assert.equal((await q.look()).activity, 'battle', 'the next one is already waiting');
        await q.shot(`chain-${count}-${i}`);
        await q.click('continue');
      }
      assert.equal(new Set(seen).size, count, seen.join());
      assert.deepEqual(await q.trouble(), []);
    } finally {
      await q.close();
    }
  });
}

test('saving between two battles that follow at once', async () => {
  const { game, pairs } = facingOff(3, { lessons: false });
  const q = await startPlayer({ game });
  try {
    await toBattle(q);
    const first = await onScreen(q, game, pairs);
    await finish(q, { skip: true });
    // The tab closes over the first result. The autosave holds the start of the second battle.
    await q.reload();
    await q.click('continue');
    await toBattle(q);
    const second = await onScreen(q, game, pairs);
    assert.notEqual(second, first);
    await q.press('Escape');
    await q.save('2');
    await q.reload();
    await q.load('2');
    assert.equal(await onScreen(q, game, pairs), second);
    await finish(q, { skip: false });
    await q.click('continue');
    await toBattle(q);
    assert.ok(![first, second].includes(await onScreen(q, game, pairs)));
    assert.deepEqual(await q.trouble(), []);
  } finally {
    await q.close();
  }
});

