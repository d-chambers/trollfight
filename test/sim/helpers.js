import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';

export { content, sim };

/** A trial game on the march with no scene open. */
export function onTheMarch(options = {}) {
  const game = sim.createGame(content, { seed: 5, leaderName: 'Wren', mode: 'trial', ...options });
  sim.issue(content, game, { type: 'startMap', mapId: 'trial' });
  skipTalk(game);
  sim.drainEvents(game);
  return game;
}

export function skipTalk(game) {
  while (sim.activity(game) === 'dialogue') {
    const { choices } = sim.dialogueView(content, game);
    sim.issue(content, game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
  }
}

export const mainSquad = (game) => Object.values(game.squads).find(({ leaderId }) => leaderId === game.leaderId);

const RESIST = { physical: 50, fire: 50, ice: 50, lightning: 50, dark: 50, holy: 50 };

/** A battle unit with plain numbers: whatever is not given is easy to reckon with. */
export const fighter = (id, row, col, { class: classId = 'fighter', stats = {}, resist = {}, actions, ...rest } = {}) => ({
  id, class: classId, name: id, character: null, unique: false, level: 1, row, col, arms: null, move: 5,
  hp: stats.hp ?? 100, stats: { hp: 100, str: 50, agi: 50, int: 50, cha: 50, ali: 50, luk: 50, ...stats },
  resist: { ...RESIST, ...resist }, actions: actions ?? content.classes[classId].rows.map(({ count }) => count), ...rest,
});

export function battleInput(left, right, { seed = 1, light = 50, leftTactic = 'best', rightTactic = 'best', boss = false, wild = false } = {}) {
  const side = (name, units, tactic, isBoss) => ({
    side: name, squadId: name, name, tactic, leaderId: units[0].id, vital: isBoss ? units[0].id : null, boss: isBoss,
    caster: { id: units[0].id, str: 60, int: 60 }, units,
  });
  return { seed, terrain: 'plain', light, night: false, wild, left: side('player', left, leftTactic, false), right: side(wild ? 'neutral' : 'enemy', right, rightTactic, boss) };
}
