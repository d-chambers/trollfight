// The one implementation of conditions and effects (docs/ARCHITECTURE.md section 4).

import { decide } from './ai.js';
import { drawCard } from './cards.js';
import { distance } from './path.js';
import { changeGold, changeItem, changeReputation, characterUnit, clockOf, emit, livingArmy, livingOf, squadHolding } from './state.js';
import { finishMap, recall, removeSquad, reroute, revealSite, setOwner, siteCentre, spawnSquad } from './mapstate.js';
import { dismissUnit } from './squads.js';
import { changeUnit, recruitCharacter, recruitClass } from './units.js';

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
    case 'leaderAlignment': return Boolean(game.leaderId) && within(game.units[game.leaderId].alignment, condition);
    case 'gold': return game.gold >= condition.min;
    case 'hasCharacter': {
      const unit = characterUnit(game, condition.characterId);
      return Boolean(unit) && (condition.alive === undefined || unit.hp > 0 === condition.alive);
    }
    case 'hasItem': return (game.items[condition.itemId] ?? 0) > 0
      || Object.values(game.units).some((unit) => Object.values(unit.equip).includes(condition.itemId));
    case 'hasCard': return game.cards.includes(condition.cardId);
    case 'mapWon': return game.mapsWon.includes(condition.mapId);
    case 'time': {
      if (!map) return false;
      const now = clockOf(content, game);
      if (condition.day === undefined) return now.hour >= (condition.hour ?? 0);
      return now.day > condition.day || (now.day === condition.day && now.hour >= (condition.hour ?? 0));
    }
    case 'siteOwner': return map?.sites[condition.siteId]?.owner === condition.side;
    case 'sitesOwned':
      return Boolean(map) && Object.values(map.sites).filter((site) => site.owner === condition.side).length >= condition.min;
    case 'siteFound': return map?.sites[condition.siteId]?.found === true;
    case 'squadDefeated': return Boolean(map) && map.defeated.includes(condition.squadId);
    case 'squadNear': {
      if (!map) return false;
      const centre = siteCentre(content, map.id, condition.siteId);
      const unit = condition.characterId && characterUnit(game, condition.characterId);
      if (condition.characterId && !unit) return false;
      const only = unit && squadHolding(game, unit.id)?.id;
      return Object.values(map.deployed).some((squad) =>
        squad.side === 'player' && (!condition.characterId || squad.id === only) && distance(squad, centre) <= condition.radius);
    }
    case 'playerDeployed':
      return Boolean(map) && Object.values(map.deployed).filter((squad) => squad.side === 'player').length >= condition.min;
    case 'armyFallen': {
      const army = Object.values(game.units);
      return army.length > 0 && (100 * army.filter((unit) => unit.hp <= 0).length) / army.length >= condition.min;
    }
    case 'armyLeft': return Boolean(map) && (100 * livingArmy(game).length) / map.army <= condition.max;
    case 'battlesFought': return game.stats.battles >= condition.min;
    // Tested as a battle is joined, before the first blow, so a scene can play before the fight.
    case 'inBattle': return Boolean(map?.battle) && (condition.squadId === undefined || map.contact.right === condition.squadId);
    case 'enemyNear': {
      if (!map) return false;
      const centre = siteCentre(content, map.id, condition.siteId);
      return Object.values(map.deployed).some((squad) =>
        squad.side === 'enemy' && !squad.routed && distance(squad, centre) <= condition.radius);
    }
    case 'leaderDead': return Boolean(map) && game.units[game.leaderId].hp <= 0;
    default: throw new Error(`Unknown condition type: ${condition.type}`);
  }
}

/** Units a `unit` effect applies to. `target` and `squadId` come from whatever triggered the effect. */
function unitsIn(game, scope, { unitId, squadId }) {
  const inSquads = (ids) => ids.flatMap((id) => game.squads[id]?.members.map((member) => game.units[member.unitId]) ?? []);
  switch (scope) {
    case 'target': return unitId ? [game.units[unitId]] : [];
    case 'leader': return game.leaderId ? [game.units[game.leaderId]] : [];
    case 'squad': return squadId ? inSquads([squadId]) : [];
    case 'deployed': return inSquads(Object.keys(game.map?.deployed ?? {}));
    case 'army': return Object.values(game.units);
    default: throw new Error(`Unknown unit scope: ${scope}`);
  }
}

/**
 * Applies effects in order.
 * @param {{unitId?: string, squadId?: string, from?: Object}} [cause] what triggered them: a unit and squad for the `target` and
 *   `squad` scopes, and `from`, which goes into reputation events
 */
export function applyEffects(content, game, effects = [], cause = {}) {
  for (const effect of effects) applyEffect(content, game, effect, cause);
}

function applyEffect(content, game, effect, cause) {
  const { map } = game;
  switch (effect.type) {
    case 'flag': game.flags[effect.flag] = effect.value; break;
    case 'addFlag': game.flags[effect.flag] = Number(game.flags[effect.flag] ?? 0) + effect.amount; break;
    case 'reputation': changeReputation(content, game, effect.amount, cause.from ?? { cause: 'story' }); break;
    case 'gold': changeGold(game, effect.amount); break;
    case 'item': changeItem(game, effect.itemId, effect.count); break;
    case 'card': if (!game.cards.includes(effect.cardId)) {
      game.cards.push(effect.cardId);
      game.deck = game.deck.filter((id) => id !== effect.cardId);
      emit(game, { type: 'cardDrawn', cardId: effect.cardId });
    } break;
    case 'drawCard': drawCard(content, game, cause); break;
    case 'recruit': recruitCharacter(content, game, effect.characterId); break;
    case 'recruitClass': recruitClass(content, game, effect.class, effect.level); break;
    case 'leave': {
      const unit = characterUnit(game, effect.characterId);
      if (!unit) break;
      const group = squadHolding(game, unit.id);
      const squad = map?.deployed[group?.id];
      dismissUnit(content, game, unit.id);
      if (!squad) break;
      if (!map.deployed[squad.id]) emit(game, { type: 'squadLost', squadId: squad.id, side: 'player', name: group.name, reason: 'story' });
      // The others may have been left without anyone to carry them, or with nobody standing.
      else if (livingOf(game, group).length > 0) reroute(content, game, squad);
      else recall(content, game, squad.id, 'story');
      break;
    }
    case 'unit':
      for (const unit of unitsIn(game, effect.scope, cause)) changeUnit(content, game, unit, effect.change);
      break;
    case 'dialogue': game.dialogueQueue.push({ sceneId: effect.sceneId, squadId: cause.squadId ?? null }); break;
    case 'message': emit(game, { type: 'message', text: effect.text }); break;
    // The rest need a map. Camp scenes may share text with map scenes, so they are ignored there, not errors.
    case 'revealSite': if (map) revealSite(content, game, effect.siteId, cause); break;
    case 'setOwner': if (map) setOwner(content, game, effect.siteId, effect.side, null); break;
    case 'spawn': if (map) spawnSquad(content, game, effect.squad); break;
    case 'removeSquad': if (map) removeSquad(content, game, effect.squadId, 'story'); break;
    case 'order': {
      const squad = map?.deployed[effect.squadId];
      if (!squad || squad.side === 'player') break;
      Object.assign(squad, { order: { ...effect.order }, orderStep: 0 });
      decide(content, game, squad);
      break;
    }
    case 'win': if (map) finishMap(content, game, 'won'); break;
    case 'lose': if (map) finishMap(content, game, 'lost'); break;
    default: throw new Error(`Unknown effect type: ${effect.type}`);
  }
}
