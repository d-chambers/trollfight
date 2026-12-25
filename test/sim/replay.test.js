import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';

const answers = content.story.questionnaire.map((question) => question.answers[0].id);

/** A fixed way of playing the first map. `reload` passes the state through JSON at every chance. */
function play({ seed = 5, steps = 12000, reload = false }) {
  let game = sim.createGame(content, { seed, leaderName: 'Bo', answers });
  const events = [];
  for (let i = 0; i < steps; i++) {
    if (reload && i % 97 === 0) game = JSON.parse(JSON.stringify(game));
    const now = sim.activity(game);
    if (now === 'dialogue') {
      const { choices } = sim.dialogueView(content, game);
      sim.issue(content, game, choices.length ? { type: 'dialogueChoose', choiceId: choices.at(-1).id } : { type: 'dialogueNext' });
    } else if (now === 'camp') {
      sim.issue(content, game, { type: 'hire', classId: 'slinger' });
      sim.issue(content, game, { type: 'startMap', mapId: game.mapsOpen[0] });
    } else if (now === 'march' && i % 500 < 9) {
      const base = content.maps[game.map.id].sites.find((site) => site.type === 'base');
      for (const [index, squadId] of Object.keys(game.squads).entries()) {
        sim.issue(content, game, { type: 'deploy', squadId, siteId: base.id });
        const site = content.maps[game.map.id].sites[(index + 2) % 6];
        sim.issue(content, game, { type: 'move', squadId, to: { x: site.x + 0.5, y: site.y + 0.5 } });
      }
    }
    sim.step(content, game);
    events.push(...sim.drainEvents(game));
  }
  return { game, events };
}

test('the same seed and commands give the same game, event for event', () => {
  const first = play({});
  assert.ok(first.game.stats.battles > 3, 'the game played should have something in it');
  assert.deepEqual(play({}), first);
  assert.notDeepEqual(play({ seed: 6 }).game.rng, first.game.rng);
});

test('saving and loading in the middle of anything changes nothing', () => {
  const plain = play({});
  const reloaded = play({ reload: true });
  assert.deepEqual(reloaded, plain);
  assert.equal(JSON.stringify(reloaded.game), JSON.stringify(plain.game));
});

test('a damaged save is refused, never a crash', () => {
  const { game } = play({ steps: 6000 });
  assert.deepEqual(sim.validateGame(content, game), []);
  for (const damage of [
    (save) => void (save.gold = null),
    (save) => void (save.reputation = 400),
    (save) => void (save.rng = {}),
    (save) => void delete save.units[save.leaderId],
    (save) => void delete save.stats,
    (save) => void (save.items.nothing = 1),
    (save) => void save.cards.push(...save.deck.slice(0, 1)),
    (save) => void (Object.values(save.units)[0].class = 'gone'),
    (save) => void (Object.values(save.squads)[0].members = []),
    (save) => void (save.map.id = 'gone'),
    (save) => void (Object.values(save.map.deployed)[0].x = 'left'),
    (save) => void (save.map.deployed.ghost = { ...Object.values(save.map.deployed)[0], id: 'ghost' }),
  ]) {
    const save = structuredClone(game);
    damage(save);
    assert.notDeepEqual(sim.validateGame(content, save), [], String(damage));
  }
  for (const save of [null, 5, 'x', [], {}]) assert.notDeepEqual(sim.validateGame(content, save), []);
});
