// Whole games: the bot to the end, replays, saves and random orders.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRng } from '../../src/core/rng.js';
import { begin, content, fuzz, playMap, playReplay, sim } from '../../tools/players.mjs';

test('the first map can be won by every kind of leader, and goes on to camp and back', () => {
  for (const seed of [1, 2, 3, 4]) {
    const session = begin({ seed, difficulty: ['easy', 'normal', 'hard', 'normal'][seed - 1] });
    assert.equal(playMap(session, 'stage01', { rng: createRng(seed) }).result, 'victory');
    const { game } = session;
    assert.ok(Object.values(game.units).some(({ character }) => character === 'osmer'));
    assert.equal(Object.keys(game.squads).length, 7);
    assert.ok(session.issue({ type: 'leaveMap' }).ok);
    while (sim.activity(game) === 'dialogue') session.issue({ type: 'dialogueNext' });
    assert.equal(sim.activity(game), 'camp');
    assert.ok(session.issue({ type: 'startMap', mapId: 'stage01' }).ok);
    assert.equal(sim.activity(game), 'march');
    assert.ok(session.issue({ type: 'leaveMap' }).ok);
  }
});

test('the trial comes to an end, its replay gives the same game, and so does a save taken half way', () => {
  const session = begin({ seed: 4, mode: 'trial', leaderType: 'sword' });
  playMap(session, 'trial', { rng: createRng(4), maxDays: 4 });
  const { game } = session;
  const replay = JSON.parse(JSON.stringify(session.replay()));
  const again = playReplay(sim, content, replay);
  const plain = (state) => ({ ...JSON.parse(JSON.stringify(state)), events: [] });
  assert.deepEqual(plain(again), plain(game));

  const half = JSON.parse(JSON.stringify(playReplay(sim, content, replay, Math.floor(replay.steps / 2))));
  assert.deepEqual(sim.validateGame(content, half), []);
  const twin = structuredClone(half);
  for (const state of [half, twin]) for (let i = 0; i < 1500; i++) { sim.step(content, state); sim.drainEvents(state); }
  assert.deepEqual(half, twin);
});

test('a damaged save is refused', () => {
  const { game } = begin({ seed: 1, mode: 'trial' });
  const broken = (change) => { const copy = structuredClone(game); change(copy); return sim.validateGame(content, copy).length > 0; };
  assert.deepEqual(sim.validateGame(content, game), []);
  assert.ok(broken((copy) => { copy.gold = null; }));
  assert.ok(broken((copy) => { copy.units[copy.leaderId].class = 'troll'; }));
  assert.ok(broken((copy) => { copy.cards.push('nine_of_cups'); }));
  assert.ok(broken((copy) => { delete copy.squads; }));
});

test('random orders never break a game, and all that work are listed as legal', () => {
  for (let seed = 1; seed <= 12; seed++) fuzz(seed, 1200);
});
