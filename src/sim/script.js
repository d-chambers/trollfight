// The one implementation of conditions and effects (docs/ARCHITECTURE.md section 4).

import { gainCard, randomCard } from './cards.js';
import { breakWalls, killSquad, loseSquad, openMap, randomGear, revealSite, siteCentre } from './mapstate.js';
import { joinSquad, joinStartingSquads } from './newgame.js';
import { distance } from './path.js';
import { assetsOf, changeCharacter, changeGold, changeItem, changeReputation, characterUnit, clockOf, countOf, emit, livingOf, playerSquads, takeItem } from './state.js';
import { isArmyFull, recruitCharacter } from './units.js';

const within = (value, { min = -Infinity, max = Infinity }) => value >= min && value <= max;

/** Things and people come only once. Whatever there is no room for waits until there is some. */
function receive(content, game, gift) {
  if (take(content, game, gift)) return;
  const who = personOf(gift);
  if (who && isWaiting(game, who)) return;
  game.owed.push(gift);
  if (gift.itemId) emit(game, { type: 'message', text: `There is no room in the bag for this: ${content.items[gift.itemId].name}. It is kept for you until there is.` });
  else emit(game, { type: 'armyFull', name: gift.squad?.name ?? content.characters[gift.characterId].name });
}

const personOf = ({ characterId, squad }) => characterId ?? squad?.members.find(({ leader }) => leader).character;

const isWaiting = (game, characterId) => game.owed.some((gift) => personOf(gift) === characterId);

/** Whether there was room. */
function take(content, game, { itemId, count, characterId, squad }) {
  if (itemId) return changeItem(content, game, itemId, count);
  return squad ? joinSquad(content, game, squad) : recruitCharacter(content, game, characterId);
}

/** Hands over what waits, and lets in who waits, as far as there is room now. */
export function handOver(content, game) {
  if (game.owed.length > 0) game.owed = game.owed.filter((gift) => !take(content, game, gift));
}

/** Reputation, the leader's alignment, and a point for each treasure and seal in the army. */
export const endingPoints = (content, game) => game.reputation + game.units[game.leaderId].stats.ali
  + content.endings.points.filter((itemId) => countOf(game, itemId) > 0).length;

/**
 * True when a condition holds. Conditions about a map are false when no map is active.
 * @param {{squadId?: string|null}} [cause] the squad that brought the question up
 */
export function test(content, game, condition, cause = {}) {
  const { map } = game;
  const leader = game.units[game.leaderId];
  switch (condition.type) {
    case 'always': return true;
    case 'all': return condition.of.every((part) => test(content, game, part, cause));
    case 'any': return condition.of.some((part) => test(content, game, part, cause));
    case 'not': return !test(content, game, condition.of, cause);
    case 'flag': return (game.flags[condition.flag] ?? false) === (condition.is ?? true);
    case 'reputation': return within(game.reputation, condition);
    case 'leaderAlignment': return Boolean(leader) && within(leader.stats.ali, condition);
    case 'gold': return game.gold >= condition.min;
    case 'hasCharacter': return Boolean(characterUnit(game, condition.characterId)) || isWaiting(game, condition.characterId);
    case 'hasItem': return (condition.stock ? game.items[condition.itemId] ?? 0 : countOf(game, condition.itemId)) > 0;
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
    case 'inSquad': {
      const squad = game.squads[cause.squadId];
      return Boolean(squad) && livingOf(game, squad).some(({ character }) => character === condition.characterId);
    }
    case 'night': return Boolean(map) && clockOf(content, game).night;
    case 'sex': return game.sex === condition.is;
    case 'cleared': return Boolean(map) && game.mapsWon.includes(map.id);
    case 'assets': return within(assetsOf(content, game), condition);
    case 'leaderCharisma': return Boolean(leader) && within(leader.stats.cha, condition);
    case 'endingPoints': return Boolean(leader) && within(endingPoints(content, game), condition);
    case 'armyFull': return isArmyFull(content, game);
    default: throw new Error(`Unknown condition type: ${condition.type}`);
  }
}

/** Applies effects in order. @param {{squadId?: string}} [cause] the squad that brought them about */
export function applyEffects(content, game, effects = [], { squadId = null } = {}) {
  for (const effect of effects) {
    switch (effect.type) {
      case 'flag':
        game.flags[effect.flag] = effect.value;
        game.passing = game.passing.filter((flag) => flag !== effect.flag);
        if (effect.until === 'mapWon') game.passing.push(effect.flag);
        break;
      case 'reputation': changeReputation(content, game, effect.amount, { cause: 'story' }); break;
      case 'gold': changeGold(content, game, effect.amount, { cause: 'story' }); break;
      case 'item': receive(content, game, { itemId: effect.itemId, count: effect.count }); break;
      case 'card': gainCard(content, game, effect.cardId ?? randomCard(content, game), squadId); break;
      case 'recruit': receive(content, game, { characterId: effect.characterId }); break;
      case 'squadJoins': receive(content, game, { squad: effect.squad }); break;
      case 'startingSquads': joinStartingSquads(content, game); break;
      case 'dialogue': game.dialogueQueue.push({ sceneId: effect.sceneId, squadId }); break;
      case 'message': emit(game, { type: 'message', text: effect.text }); break;
      case 'revealSite': if (game.map) revealSite(content, game, effect.siteId); break; // Camp scenes may share text with map scenes.
      case 'when': applyEffects(content, game, test(content, game, effect.if, { squadId }) ? effect.then : effect.else, { squadId }); break;
      case 'takeItem': takeItem(game, effect.itemId, effect.count ?? 1); break;
      case 'leaderAlignment': changeCharacter(content, game, game.units[game.leaderId], 'ali', effect.amount, { cause: 'story' }); break;
      case 'openMap': openMap(game, effect.mapId); break;
      case 'squadSurrenders': loseSquad(content, game, squadId); break;
      case 'squadDies': killSquad(content, game, squadId, 'killed'); break;
      case 'breakWalls': if (game.map) breakWalls(game); break;
      case 'loseAllGold': changeGold(content, game, -game.gold, { cause: 'story' }); break;
      case 'randomGear': randomGear(content, game); break;
      default: throw new Error(`Unknown effect type: ${effect.type}`);
    }
  }
}
