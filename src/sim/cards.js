// The tarot deck: drawing. Playing a card in battle is in battle.js.

import { shuffled } from '../core/rng.js';
import { applyEffects } from './script.js';
import { emit } from './state.js';

/**
 * Draws one card into the hand and applies its immediate effect. The hand may grow past its limit this way:
 * the player then chooses what to give up, and can play no card until that is done.
 */
export function drawCard(content, game, cause = {}) {
  if (game.deck.length === 0) {
    game.deck = shuffled(game.rng, Object.keys(content.cards).filter((id) => !game.cards.includes(id)));
  }
  if (game.deck.length === 0) return; // Every card there is, is in the hand.
  // The first cards of a campaign are kind ones.
  const { count, from } = content.rules.firstCards;
  const kind = game.stats.drawn < count ? game.deck.findIndex((id) => from.includes(id)) : 0;
  const [cardId] = game.deck.splice(Math.max(0, kind), 1);
  game.stats.drawn++;
  game.cards.push(cardId);
  emit(game, { type: 'cardDrawn', cardId });
  applyEffects(content, game, content.cards[cardId].onDraw, { ...cause, from: { cause: 'card', cardId } });
}

export const isHandTooFull = (content, game) => game.cards.length > content.rules.handLimit;

/** Puts a card of an overfull hand back under the deck. */
export function planGiveUpCard(content, game, { cardId }) {
  if (!content.cards[cardId]) return 'not_found';
  if (!game.cards.includes(cardId)) return 'not_enough_items';
  if (!isHandTooFull(content, game)) return 'no_effect';
  return () => {
    game.cards = game.cards.filter((id) => id !== cardId);
    game.deck.push(cardId);
  };
}
