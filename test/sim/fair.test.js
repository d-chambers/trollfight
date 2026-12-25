// The Night Fair's two bonuses for holding all four stalls: a warden at 04:00, and the takings on a later evening.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { checkEvents } from '../../src/sim/march.js';

const STALLS = ['soup_lane', 'sharp_row', 'coat_market', 'odd_corner'];
const { ticksPerHour } = content.rules;

function atTheFair() {
  const answers = content.story.questionnaire.map((question) => question.answers[0].id);
  const game = sim.createGame(content, { seed: 7, leaderName: 'Test', answers });
  Object.assign(game, { dialogue: null, dialogueQueue: [], mapsOpen: ['side2'] });
  sim.issue(content, game, { type: 'startMap', mapId: 'side2' });
  const wardens = () => Object.values(game.units).filter((unit) => unit.class === 'tollwarden' && unit.level === 10 && !unit.character).length;
  return {
    game,
    hold: (ids) => STALLS.forEach((id) => { game.map.sites[id].owner = ids.includes(id) ? 'player' : 'enemy'; }),
    /** Moves the clock, and returns what the events of that moment paid. */
    reach(day, hour) {
      const { startHour } = content.maps.side2;
      const before = { gold: game.gold, nettles: game.items.four_leaf_nettle ?? 0, wardens: wardens() };
      game.map.tick = ((day - 1) * 24 + hour - startHour) * ticksPerHour;
      checkEvents(content, game);
      return { gold: game.gold - before.gold, nettles: (game.items.four_leaf_nettle ?? 0) - before.nettles, wardens: wardens() - before.wardens };
    },
    ticked: () => sim.goals(content, game).find(({ text }) => text.includes('four stalls')).done,
  };
}
const nothing = { gold: 0, nettles: 0, wardens: 0 };
const takings = { gold: 300, nettles: 1, wardens: 0 };

test('four stalls at 04:00 bring the warden, and at 20:00 the takings and the tick', () => {
  const fair = atTheFair();
  fair.hold(STALLS);
  assert.deepEqual(fair.reach(2, 3), nothing);
  assert.deepEqual(fair.reach(2, 4), { gold: 0, nettles: 0, wardens: 1 });
  assert.ok(!fair.ticked(), 'the goal is about the evening');
  assert.deepEqual(fair.reach(2, 19), nothing);
  assert.deepEqual(fair.reach(2, 20), takings);
  assert.ok(fair.ticked());
  assert.deepEqual(fair.reach(3, 20), nothing, 'only once');
  fair.hold([]);
  assert.ok(fair.ticked(), 'and it stays ticked');
});

test('a stall lost on the first evening leaves the goal open for a later one', () => {
  const fair = atTheFair();
  fair.hold(STALLS.slice(1));
  assert.deepEqual(fair.reach(2, 4), nothing);
  assert.deepEqual(fair.reach(2, 20), nothing);
  fair.hold(STALLS);
  assert.deepEqual(fair.reach(4, 12), nothing, 'not by day');
  assert.ok(!fair.ticked());
  assert.deepEqual(fair.reach(4, 20), takings);
  assert.ok(fair.ticked());
});
