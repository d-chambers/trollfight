import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRng, randomInt } from '../../src/core/rng.js';
import { createSession, playReplay } from '../../src/core/session.js';
import { createTestHook } from '../../src/core/testhook.js';

// A tiny game with the sim's interface: gold grows by a random amount, and every 10 steps it waits.
const sim = {
  drainEvents: (game) => game.events.splice(0),
  activity: (game) => (game.waiting ? 'dialogue' : 'march'),
  check: (content, game, command) => (command.amount > game.gold ? { ok: false, reason: 'not_enough_gold' } : { ok: true }),
  issue(content, game, command) {
    if (command.type === 'dialogueNext') game.waiting = false;
    else {
      const result = sim.check(content, game, command);
      if (!result.ok) return result;
      game.gold -= command.amount;
    }
    return { ok: true };
  },
  step(content, game) {
    if (game.waiting) return false;
    game.steps++;
    game.gold += randomInt(game.rng, 1, content.max);
    game.events.push({ type: 'gold', value: game.gold });
    if (game.steps % 10 === 0) game.waiting = true;
    return true;
  },
};
const content = { max: 9 };
const newGame = () => ({ seed: 1, rng: createRng(1), steps: 0, gold: 0, waiting: false, events: [] });

function startedSession() {
  const session = createSession(sim, content);
  session.start(newGame());
  return session;
}

test('a session without a game is harmless', () => {
  const session = createSession(sim, content);
  assert.equal(session.step(), false);
  assert.equal(session.activity(), null);
  assert.equal(session.replay(), null);
});

test('events are handed out once', () => {
  const session = startedSession();
  session.step();
  session.step();
  assert.equal(session.takeEvents().length, 2);
  assert.equal(session.takeEvents().length, 0);
});

test('a replay reproduces the game exactly, whole or in part', () => {
  const session = startedSession();
  let atSeven;
  for (let i = 0; i < 25; i++) {
    if (!session.step()) session.issue({ type: 'dialogueNext' });
    if (i === 4) assert.equal(session.issue({ type: 'spend', amount: 3 }).ok, true);
    if (i === 5) assert.equal(session.issue({ type: 'spend', amount: 99999 }).ok, false);
    if (session.game.steps === 7) atSeven = structuredClone(session.game);
  }
  const replay = JSON.parse(JSON.stringify(session.replay()));
  assert.equal(replay.commands.length, 3);
  assert.deepEqual(playReplay(sim, content, replay), session.game);
  assert.deepEqual(playReplay(sim, content, replay, 7), atSeven);
});

test('the start of the map stays as it was until the map is left', () => {
  const maps = {
    ...sim,
    issue(_, game, { type }) {
      game.map = type === 'startMap' ? { tick: 0 } : null;
      return { ok: true };
    },
    step(_, game) {
      game.map.tick++;
      return true;
    },
  };
  const session = createSession(maps, content);
  session.start(newGame());
  assert.equal(session.mapStart, null);
  session.issue({ type: 'startMap' });
  const { changes } = session;
  session.step();
  assert.ok(session.changes > changes);
  assert.equal(session.game.map.tick, 1);
  assert.equal(session.mapStart.map.tick, 0);
  session.start(session.mapStart, session.mapStart);
  session.step();
  assert.equal(session.mapStart.map.tick, 0);
  session.issue({ type: 'leaveMap' });
  assert.equal(session.mapStart, null);
  session.end();
  assert.deepEqual([session.game, session.activity(), session.replay(), session.takeEvents()], [null, null, null, []]);
});

test('a replay that no longer fits is reported', () => {
  const session = startedSession();
  session.step();
  session.issue({ type: 'spend', amount: 1 });
  const replay = session.replay();
  replay.initial.gold = -100;
  assert.throws(() => playReplay(sim, content, replay), /diverged/);
});

test('the test hook fast-forwards until a match or a needed command', () => {
  let resyncs = 0;
  const app = { session: startedSession(), scenes: { top: { name: 'map', resync: () => resyncs++ }, names: ['map'] } };
  const hook = createTestHook(app, { loop: null, errors: [] });
  const waiting = hook.fastForward();
  assert.deepEqual([waiting.steps, waiting.matched, waiting.activity], [10, false, 'dialogue']);
  assert.equal(waiting.events.length, 10);
  assert.equal(hook.issue({ type: 'dialogueNext' }).ok, true);
  const matched = hook.fastForward({ until: 'gold' });
  assert.deepEqual([matched.steps, matched.matched], [1, true]);
  assert.equal(hook.step(3).steps, 3);
  assert.equal(resyncs, 3);
  app.session.step();
  app.session.game.waiting = true;
  const leftOver = hook.step();
  assert.deepEqual([leftOver.steps, leftOver.events.length], [0, 1]);
  assert.equal(app.session.takeEvents().length, 0);
  hook.state.gold = -1;
  assert.notEqual(app.session.game.gold, -1);
});

test('the test hook works before a game exists', () => {
  const app = { session: null, scenes: { top: null, names: [] } };
  const hook = createTestHook(app, { loop: null, errors: [] });
  assert.equal(hook.state, null);
  assert.equal(hook.issue({ type: 'x' }).ok, false);
  assert.equal(hook.fastForward().steps, 0);
  assert.deepEqual(hook.targets, []);
});
