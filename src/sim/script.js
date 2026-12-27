// The one implementation of conditions and effects (docs/ARCHITECTURE.md section 4).

import { gainCard, randomCard } from './cards.js';
import { revealSite, siteCentre } from './mapstate.js';
import { joinSquad, joinStartingSquads } from './newgame.js';
import { distance } from './path.js';
import { changeGold, changeItem, changeReputation, characterUnit, clockOf, emit, playerSquads } from './state.js';
import { recruitCharacter } from './units.js';

const within = (value, { min = -Infinity, max = Infinity }) => value >= min && value <= max;

/** True when a condition holds. Conditions about a map are false when no map is active. */
export function test(content, game, condition) {
  const { map } = game;
  switch (condition.type) {
    case 'always': return true;
    case 'all': return condition.of.every((part) => test(content, game, part));
    case 'any': return condition.of.some((part) => test(content, game, part));
    case 'not': return !test(content, game, condition.of);
    case 'flag': return (game.flags[condition.flag] ?? false) === (condition.is ?? true);
    case 'reputation': return within(game.reputation, condition);
    case 'leaderAlignment': return Boolean(game.leaderId) && within(game.units[game.leaderId].stats.ali, condition);
    case 'gold': return game.gold >= condition.min;
    case 'hasCharacter': return Boolean(characterUnit(game, condition.characterId));
    case 'hasItem': return (game.items[condition.itemId] ?? 0) > 0 || Object.values(game.units).some(({ equip }) => equip === condition.itemId);
    case 'mapWon': return game.mapsWon.includes(condition.mapId);
    case 'time': {
      if (!map) return false;
      const { day, hour } = clockOf(content, game);
      const from = condition.hour ?? 0;
      return condition.day === undefined ? hour >= from : day > condition.day || (day === condition.day && hour >= from);
    }
    case 'siteOwner': return map?.sites[condition.siteId]?.owner === condition.side;
    case 'siteFound': return map?.sites[condition.siteId]?.found === true;
    case 'squadNear': return Boolean(map)
      && playerSquads(game).some((squad) => distance(squad, siteCentre(content, map.id, condition.siteId)) <= condition.radius);
    // Tested as a battle is joined, before the first blow, so a scene can play before the fight.
    case 'inBattle': return Boolean(map?.battle)
      && (condition.enemyId === undefined || map.deployed[map.contact.right]?.enemyId === condition.enemyId);
    case 'bossFallen': return map?.bossFallen === true;
    default: throw new Error(`Unknown condition type: ${condition.type}`);
  }
}

/** Applies effects in order. @param {{squadId?: string}} [cause] the squad that brought them about */
export function applyEffects(content, game, effects = [], { squadId = null } = {}) {
  for (const effect of effects) {
    switch (effect.type) {
      case 'flag': game.flags[effect.flag] = effect.value; break;
      case 'reputation': changeReputation(content, game, effect.amount, { cause: 'story' }); break;
      case 'gold': changeGold(content, game, effect.amount, { cause: 'story' }); break;
      case 'item': changeItem(content, game, effect.itemId, effect.count); break;
      case 'card': gainCard(content, game, effect.cardId ?? randomCard(content, game), squadId); break;
      case 'recruit': recruitCharacter(content, game, effect.characterId); break;
      case 'squadJoins': joinSquad(content, game, effect.squad); break;
      case 'startingSquads': joinStartingSquads(content, game); break;
      case 'dialogue': game.dialogueQueue.push({ sceneId: effect.sceneId, squadId }); break;
      case 'message': emit(game, { type: 'message', text: effect.text }); break;
      case 'revealSite': if (game.map) revealSite(content, game, effect.siteId); break; // Camp scenes may share text with map scenes.
      default: throw new Error(`Unknown effect type: ${effect.type}`);
    }
  }
}
