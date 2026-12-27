// Drawing cards. What they do in a battle is in battle.js. Rules: docs/GDD.md section 7.

import { pick, randomInt } from '../core/rng.js';
import { jumpToHour } from './march.js';
import { changeCharacter, changeReputation, emit, livingOf, playerSquads } from './state.js';
import { addStat } from './units.js';

/** Puts a card in the hand without its first effect. A full hand has no room for it. */
export function gainCard(content, game, cardId, squadId = null) {
  const kept = game.cards.length < content.rules.maxCards;
  if (kept) game.cards.push(cardId);
  emit(game, { type: 'cardDrawn', cardId, kept, squadId });
}

export const randomCard = (content, game) => pick(game.rng, Object.keys(content.cards));

/** Draws a card for freeing a place: its first effect touches the squad that did it, or everybody once the World is out. */
export function drawCard(content, game, squadId) {
  const cardId = randomCard(content, game);
  gainCard(content, game, cardId, squadId);
  const { draw } = content.cards[cardId];
  const cause = { cause: 'card', cardId };
  if (draw.type === 'reputation') {
    let amount = randomInt(game.rng, draw.min, draw.max);
    if (amount === 0) amount = randomInt(game.rng, 0, 1) === 0 ? -1 : 1; // Fortune always turns one way.
    return changeReputation(content, game, amount, cause);
  }
  if (draw.type === 'clock') return jumpToHour(content, game, draw.hour);
  if (draw.type === 'world') return void (game.map.world = true);
  const squads = game.map.world ? playerSquads(game).map(({ id }) => id) : [squadId];
  for (const id of squads) {
    for (const unit of livingOf(game, game.squads[id])) {
      if (draw.stat === 'cha' || draw.stat === 'ali') changeCharacter(content, game, unit, draw.stat, draw.amount, cause);
      else addStat(content, unit, draw.stat, draw.amount);
    }
  }
}
