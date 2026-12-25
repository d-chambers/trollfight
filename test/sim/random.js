// A player who presses everything, for finding states that should not exist.

import assert from 'node:assert/strict';
import { chance, createRng, pick, randomInt } from '../../src/core/rng.js';
import * as sim from '../../src/sim/index.js';

const TYPES = ['startMap', 'leaveMap', 'deploy', 'move', 'pursue', 'stop', 'recall', 'useItem', 'revive', 'buy', 'sell', 'hire', 'setTactic', 'playCard', 'giveUpCard', 'retreat',
  'dialogueNext', 'dialogueChoose', 'answer', 'createSquad', 'disbandSquad', 'placeUnit', 'removeUnit', 'setLeader', 'renameSquad', 'renameUnit',
  'equip', 'promote', 'dismiss'];
const JUNK = [undefined, null, '', 'nobody', -1, 1.5, NaN, {}, []];

/** Any command, mostly built from things that exist, sometimes from junk. */
function randomCommand(content, game, rng) {
  const some = (list) => (chance(rng, 3) || list.length === 0 ? pick(rng, JUNK) : pick(rng, list));
  const keys = (...tables) => tables.flatMap((entries) => Object.keys(entries ?? {}));
  const size = game.map ? content.maps[game.map.id] : { width: 9, height: 9 };
  const squad = keys(game.squads, game.map?.squads);
  const view = sim.dialogueView(content, game);
  return {
    type: sim.activity(game) === 'battle' && chance(rng, 40) ? pick(rng, ['playCard', 'setTactic', 'retreat']) : pick(rng, TYPES),
    mapId: some(keys(content.maps)),
    squadId: some(squad),
    targetId: some(squad),
    unitId: some(keys(game.units)),
    siteId: some(keys(game.map?.sites)),
    itemId: chance(rng, 10) ? null : some(keys(content.items)),
    classId: some(keys(content.classes)),
    cardId: some(keys(content.cards)),
    choiceId: some(view?.choices.map(({ id }) => id) ?? []),
    answerId: some(content.story.questionnaire.flatMap((question) => question.answers.map(({ id }) => id))),
    slot: some(['weapon', 'armor', 'shield', 'accessory']),
    tactic: some(['best', 'strong', 'weak', 'leader']),
    count: some([1, 2, 5]),
    row: some([0, 1, 2]),
    col: some([0, 1, 2]),
    name: some(['Bo', 'Mudlarks']),
    append: chance(rng, 20),
    to: chance(rng, 3) ? pick(rng, JUNK) : { x: randomInt(rng, -1, size.width) + random2(rng), y: randomInt(rng, -1, size.height) + random2(rng) },
  };
}
const random2 = (rng) => randomInt(rng, 0, 9) / 10;

/** What must hold in every state. */
export function checkState(content, game) {
  assert.deepEqual(sim.validateGame(content, game), []);
  assert.ok(Object.values(game.units).filter((unit) => unit.hp > 0).length <= content.rules.maxUnits + 10);
  const { map } = game;
  if (!map) return;
  if (map.battle) {
    // However the battle before it ended, these two are here, alive, and free to fight.
    const { input, fighters } = map.battle;
    const sides = [['left', game.squads, game.units], ['right', map.squads, map.units]];
    for (const [side, squads, units] of sides) {
      const id = map.contact[side];
      assert.notEqual(map.deployed[id].state, 'pushed');
      assert.deepEqual(input[side].units.map((unit) => unit.id).toSorted(), squads[id].members.map((member) => member.unitId).filter((unitId) => units[unitId].hp > 0).toSorted());
      for (const unit of input[side].units) assert.equal(units[unit.id].hp, unit.hp);
    }
    assert.equal(Object.keys(fighters).length, input.left.units.length + input.right.units.length);
  }
  const terrain = Object.values(content.terrain);
  for (const squad of Object.values(map.deployed)) {
    assert.ok(squad.state !== 'pushed' || squad.path.length > 0, `${squad.id} is pushed to nowhere`);
    assert.ok(squad.state !== 'moving' || squad.path.length > 0, `${squad.id} moves without a path`);
    const tile = content.maps[map.id].terrain[Math.floor(squad.y)][Math.floor(squad.x)];
    assert.ok(terrain.some((entry) => entry.char === tile));
    const members = (game.squads[squad.id] ?? map.squads[squad.id]).members.map(({ unitId }) => game.units[unitId] ?? map.units[unitId]);
    assert.ok(members.some((unit) => unit.hp > 0), `${squad.id} is a squad of the dead`);
    const { leaderId } = game.squads[squad.id] ?? map.squads[squad.id];
    assert.ok(squad.routed || map.battle || members.some((unit) => unit.id === leaderId && unit.hp > 0), `nobody leads ${squad.id}`);
  }
}

/** Plays `rounds` rounds of random commands, some of them legal, with time passing in between. */
export function playRandomly(content, seed, rounds) {
  const rng = createRng(seed);
  const game = sim.createGame(content, { seed, leaderName: 'Bo' });
  let battleSteps = 0;
  const seen = {};
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < 6; i++) {
      const command = randomCommand(content, game, rng);
      const before = JSON.stringify(game);
      const allowed = sim.check(content, game, command);
      assert.equal(JSON.stringify(game), before, `check changed the game: ${command.type}`);
      const result = sim.issue(content, game, command);
      assert.deepEqual([result.ok, result.reason], [allowed.ok, allowed.reason], `check and issue disagree about ${command.type}`);
      if (result.ok) seen[command.type] = (seen[command.type] ?? 0) + 1;
      else assert.equal(JSON.stringify(game), before, `a refused ${command.type} changed the game`);
    }
    // Help it along, or it would never leave the opening scene or field a squad.
    if (sim.activity(game) === 'dialogue') {
      const { choices } = sim.dialogueView(content, game);
      sim.issue(content, game, choices.length ? { type: 'dialogueChoose', choiceId: pick(rng, choices).id } : { type: 'dialogueNext' });
    } else if (sim.activity(game) === 'march') {
      const base = content.maps[game.map.id].sites.find((site) => site.type === 'base' && game.map.sites[site.id].owner === 'player');
      if (base) sim.issue(content, game, { type: 'deploy', squadId: pick(rng, [...Object.keys(game.squads), 'none']), siteId: base.id });
    }
    for (let i = randomInt(rng, 0, 120); i > 0 && sim.step(content, game); i--) {
      battleSteps = sim.activity(game) === 'battle' ? battleSteps + 1 : 0;
      assert.ok(battleSteps <= content.rules.maxTurns, 'a battle goes on for ever');
      if (battleSteps > 0 && chance(rng, 30)) break; // Give some orders during the fight.
    }
    for (const event of sim.drainEvents(game)) {
      if (event.type === 'reputation') assert.ok(event.cause, 'reputation changed for no reason');
      if (['squadLost', 'recalled'].includes(event.type)) assert.ok(event.reason, 'a squad left for no reason');
    }
    if (round % 5 === 0) checkState(content, game);
    if (['defeat', 'ending'].includes(sim.activity(game))) break;
  }
  checkState(content, game);
  return { game, seen };
}
