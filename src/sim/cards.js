// The tarot deck: drawing. Playing a card in battle is in battle.js.

import { shuffled } from '../core/rng.js';
import { applyEffects } from './script.js';
import { emit } from './state.js';

/** Draws one card into the hand and applies its immediate effect. */
export function drawCard(content, game, cause = {}) {
  if (game.deck.length === 0) {
    game.deck = shuffled(game.rng, Object.keys(content.cards).filter((id) => !game.cards.includes(id)));
  }
  const cardId = game.deck.shift();
  if (game.cards.length < content.rules.handLimit) game.cards.push(cardId);
  else game.deck.push(cardId);
  emit(game, { type: 'cardDrawn', cardId });
  applyEffects(content, game, content.cards[cardId].onDraw, cause);
}
