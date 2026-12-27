// The simulation's public interface: docs/ARCHITECTURE.md section 5. Nothing else in this folder is for outside use.

import { stepBattle } from './battle.js';
import { activity, plan } from './commands.js';
import { reportBattle } from './contact.js';
import { pumpDialogue } from './dialogue.js';
import { finishBattle, tickMap } from './march.js';
import { newGame } from './newgame.js';
import { test } from './script.js';

export { createBattle, hitChance, resolveBattle, stepBattle } from './battle.js';
export { activity, check, previewPath } from './commands.js';
export { persuasionNow } from './contact.js';
export { dialogueView } from './dialogue.js';
export { freeingEffect, isVisible, siteIncome } from './mapstate.js';
export { upkeep } from './march.js';
export { questionView } from './newgame.js';
export { speedAt, terrainAt } from './path.js';
export { REASONS } from './reasons.js';
export { validateGame } from './savecheck.js';
export { squadInfo } from './squads.js';
export { clockOf } from './state.js';
export { goodsAt, hiringOffers, reviveCost, sellPrice } from './trade.js';
export { promotions, spriteOf, unitActions, unitStats } from './units.js';
export { validateContent } from './validate.js';
export { legalCommands, playerView } from './view.js';

export const SAVE_VERSION = 1;

/** From each older version to the next. */
export const migrations = {};

/** @param {import('../core/types.js').NewGameOptions} options @returns {import('../core/types.js').GameState} */
export function createGame(content, options) {
  const game = newGame(content, options);
  pumpDialogue(content, game);
  return game;
}

/** @returns {import('../core/types.js').CommandResult} */
export function issue(content, game, command) {
  const planned = plan(content, game, command);
  if (typeof planned === 'string') return { ok: false, reason: planned };
  planned();
  pumpDialogue(content, game);
  return { ok: true };
}

/** Advances one map tick or one turn of a battle. False when the game is waiting for a command. */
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
