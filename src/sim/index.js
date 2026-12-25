// The simulation's public interface: docs/ARCHITECTURE.md section 5. Nothing else in this folder is for outside use.

import { stepBattle } from './battle.js';
import { COMMANDS } from './commands.js';
import { reportBattle } from './contact.js';
import { pumpDialogue } from './dialogue.js';
import { finishBattle, tickMap } from './march.js';
import { toVersion2, toVersion3, toVersion4, toVersion5, toVersion6 } from './migrate.js';
import { newGame } from './newgame.js';
import { test } from './script.js';

export { createBattle, resolveBattle, stepBattle } from './battle.js';
export { previewPath } from './commands.js';
export { dialogueView } from './dialogue.js';
export { backToCamp, fitFor, siteIncome } from './mapstate.js';
export { upkeep } from './march.js';
export { repairSave } from './migrate.js';
export { startingLeader } from './newgame.js';
export { reviveCost, sellPrice, trade } from './shop.js';
export { squadInfo } from './squads.js';
export { clockOf } from './state.js';
export { equipEffect, promotions, unitActions, unitStats } from './units.js';
export { validateContent } from './validate.js';
export { validateGame } from './savecheck.js';

export const SAVE_VERSION = 6;

/** From each older version to the next. */
export const migrations = { 1: toVersion2, 2: toVersion3, 3: toVersion4, 4: toVersion5, 5: toVersion6 };

/** @param {import('../core/types.js').NewGameOptions} options @returns {import('../core/types.js').GameState} */
export function createGame(content, options) {
  const game = newGame(content, options);
  pumpDialogue(content, game);
  return game;
}

/** @param {import('../core/types.js').GameState} game @returns {import('../core/types.js').Activity} */
export function activity(game) {
  if (game.dialogue) return 'dialogue';
  if (game.leaderType === null) return 'questionnaire';
  if (game.map?.battle) return 'battle';
  if (game.map) return { running: 'march', won: 'victory', lost: 'defeat' }[game.map.status];
  return game.ending ? 'ending' : 'camp';
}

/** A reason why not, or a function that carries the command out. */
function plan(content, game, command) {
  const entry = COMMANDS[command.type];
  if (!entry) throw new Error(`Unknown command type: ${command.type}`);
  return entry.where.includes(activity(game)) ? entry.plan(content, game, command) : 'wrong_activity';
}

/** For `move` and `pursue` the answer also has the `path` and the `hours` it takes. @returns {import('../core/types.js').CommandResult} */
export function check(content, game, command) {
  const planned = plan(content, game, command);
  return typeof planned === 'string' ? { ok: false, reason: planned } : { ok: true, ...planned.route };
}

/** @returns {import('../core/types.js').CommandResult} */
export function issue(content, game, command) {
  const planned = plan(content, game, command);
  if (typeof planned === 'string') return { ok: false, reason: planned };
  planned();
  pumpDialogue(content, game);
  return { ok: true };
}

/** Advances one map tick or one combat action. False when the game is waiting for a command. */
export function step(content, game) {
  const now = activity(game);
  if (now === 'march') {
    tickMap(content, game);
  } else if (now === 'battle') {
    const { battle } = game.map;
    const before = battle.log.length;
    stepBattle(content, battle);
    reportBattle(game, battle, before);
    if (battle.result) finishBattle(content, game);
  } else {
    return false;
  }
  game.steps++;
  pumpDialogue(content, game);
  return true;
}

export const drainEvents = (game) => game.events.splice(0);

/** The active map's goals, ticked when met. */
export function goals(content, game) {
  if (!game.map) return [];
  return content.maps[game.map.id].goals.map(({ text, when }) => ({ text, done: test(content, game, when) }));
}
