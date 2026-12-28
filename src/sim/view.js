// What a player may know now, and what they may do. Screens and AI players use the same rules of sight.

import { canAct, dataOf } from './battle.js';
import { activity, check, COMMANDS } from './commands.js';
import { persuasionNow } from './contact.js';
import { dialogueView } from './dialogue.js';
import { endingView, isBoss, isVisible, siteIncome, siteText } from './mapstate.js';
import { upkeep } from './march.js';
import { questionView } from './newgame.js';
import { squadInfo } from './squads.js';
import { clockOf, squadHolding, squadOf, unitOf } from './state.js';
import { goodsAt, hiringOffers } from './trade.js';
import { promotions, TACTICS, unitStats } from './units.js';

/** Everything a player may know now, as plain data. Hidden places, buried things, unseen enemies and dice are not in it. */
export function playerView(content, game) {
  const { map } = game;
  const now = activity(game);
  return structuredClone({
    activity: now,
    steps: game.steps,
    difficulty: game.difficulty,
    leaderName: game.leaderName,
    leaderId: game.leaderId,
    gold: game.gold,
    reputation: game.reputation,
    units: Object.values(game.units).map((unit) => ({ ...unit, now: unitStats(content, game, unit.id), squadId: squadHolding(game, unit.id)?.id ?? null })),
    squads: Object.values(game.squads).map((squad) => ({ ...squad, info: squadInfo(content, game, squad.id), on: map?.deployed[squad.id] ?? null })),
    items: game.items,
    cards: game.cards,
    mapsOpen: game.mapsOpen,
    mapsWon: game.mapsWon,
    days: game.stats.days,
    ended: endingView(content, game),
    changes: game.changes,
    question: now === 'questionnaire' ? questionView(content, game) : null,
    dialogue: dialogueView(content, game),
    map: map && mapView(content, game),
    battle: map?.battle ? battleView(content, game) : null,
  });
}

function mapView(content, game) {
  const { map } = game;
  const def = content.maps[map.id];
  return {
    id: map.id, name: def.name, status: map.status, reason: map.reason, revisit: map.revisit,
    clock: clockOf(content, game), noons: map.noons, deadline: def.deadline, nextNoon: upkeep(content, game),
    traderUntil: map.traderUntil, wallsBroken: map.wallsBroken, world: map.world,
    sites: def.sites.filter(({ id }) => map.sites[id].found).map(({ id, name, type, x, y, population, morale, favour, opens, needsFlight = false }) => ({
      id, name, type, x: x + 0.5, y: y + 0.5, owner: map.sites[id].owner, freed: map.sites[id].freed,
      text: siteText(content, game, id), needsFlight, ...(type === 'gate' && { opens: game.mapsOpen.includes(opens) ? opens : null }),
      ...(population !== undefined && { population, morale, favour, income: siteIncome(content, game, id) }),
      goods: goodsAt(content, game, id),
    })),
    found: def.buried.filter(({ id }) => map.dug.includes(id)).map(({ id, x, y }) => ({ id, x: x + 0.5, y: y + 0.5 })),
    others: Object.values(map.deployed).filter(({ id, side }) => side !== 'player' && isVisible(content, game, id)).map((squad) => {
      const { name, leaderId, members } = squadOf(game, squad.id);
      const leader = unitOf(game, leaderId);
      return {
        id: squad.id, side: squad.side, name, x: squad.x, y: squad.y, state: squad.state, siteId: squad.siteId, leaderless: squad.leaderless,
        boss: isBoss(content, game, squad), leader: { class: leader.class, character: leader.character, level: leader.level },
        // Whom it is made of is known once it has been fought.
        members: map.met.includes(squad.id) ? members.map(({ unitId, row, col }) => ({ row, col, class: unitOf(game, unitId).class, level: unitOf(game, unitId).level, dead: unitOf(game, unitId).dead })) : null,
      };
    }),
  };
}

function battleView(content, game) {
  const { battle } = game.map;
  const { input } = battle;
  return {
    terrain: input.terrain, light: input.light, wild: input.wild, round: battle.round, rounds: battle.rounds,
    damage: battle.damage, tactics: battle.tactics, order: battle.order.filter((id) => canAct(battle.fighters[id])),
    persuade: input.wild && !battle.persuaded ? persuasionNow(content, game) : null,
    fighters: Object.entries(battle.fighters).map(([id, fighter]) => {
      const { class: classId, character = null, name, level, stats } = dataOf(battle, id);
      return { id, class: classId, character, name, level, maxHp: stats.hp, leader: id === input[fighter.side].leaderId, ...fighter };
    }),
  };
}

// ---------------------------------------------------------------- what is legal

const CELLS = [0, 1].flatMap((row) => [0, 1, 2].map((col) => ({ row, col })));

/** Fields to try for each command type. Only what the player can see goes in. */
function* candidates(content, game, type) {
  const units = Object.keys(game.units);
  const squads = Object.keys(game.squads);
  const { map } = game;
  const sites = map ? content.maps[map.id].sites.filter(({ id }) => map.sites[id].found) : [];
  const items = Object.keys(game.items);
  const shops = [...sites.map(({ id }) => ({ siteId: id })), {}];
  switch (type) {
    case 'startMap': for (const mapId of game.mapsOpen) yield { mapId }; break;
    case 'deploy': case 'stop': case 'recall': case 'disbandSquad': for (const squadId of squads) yield { squadId }; break;
    case 'move': for (const squadId of squads) if (map.deployed[squadId]) {
      for (const { x, y } of sites) yield { squadId, to: { x: x + 0.5, y: y + 0.5 } };
    } break;
    case 'pursue': for (const squadId of squads) for (const targetId of Object.keys(map.deployed)) yield { squadId, targetId }; break;
    case 'hire': for (const squadId of squads) for (const { classId } of hiringOffers(content, game, squadId)) yield { squadId, classId }; break;
    case 'revive': for (const { siteId } of shops) for (const unitId of units) if (siteId && game.units[unitId].dead) yield { unitId, siteId }; break;
    case 'buy': for (const at of shops) for (const itemId of goodsAt(content, game, at.siteId) ?? []) yield { itemId, count: 1, ...at }; break;
    case 'sell': for (const at of shops) for (const itemId of items) yield { itemId, count: 1, ...at }; break;
    case 'useItem': for (const itemId of items) {
      const { target } = content.items[itemId];
      if (target === 'unit') for (const unitId of units) yield { itemId, unitId };
      else if (target === 'squad') for (const squadId of squads) yield { itemId, squadId };
      else if (target === 'site') { for (const squadId of squads) for (const { id: siteId } of sites) yield { itemId, squadId, siteId }; }
      else if (target === 'enemy') for (const targetId of Object.keys(map?.deployed ?? {})) yield { itemId, targetId };
      else yield { itemId };
    } break;
    case 'setTactic': for (const squadId of squads) for (const tactic of TACTICS) yield { squadId, tactic }; break;
    case 'playCard': case 'discardCard': for (const cardId of new Set(game.cards)) yield { cardId }; break;
    case 'createSquad': for (const unitId of units) for (const cell of CELLS) yield { unitId, ...cell }; break;
    case 'placeUnit': for (const squadId of squads) if (!map?.deployed[squadId]) for (const unitId of units) for (const cell of CELLS) yield { unitId, squadId, ...cell }; break;
    case 'removeUnit': case 'dismiss': for (const unitId of units) yield { unitId }; break;
    case 'setLeader': for (const squadId of squads) for (const { unitId } of game.squads[squadId].members) yield { squadId, unitId }; break;
    case 'renameSquad': for (const squadId of squads) for (const name of ['First Squad', 'Second Squad']) yield { squadId, name }; break;
    case 'renameUnit': for (const unitId of units) for (const name of ['Robin', 'Marian']) yield { unitId, name }; break;
    case 'equip': for (const unitId of units) for (const itemId of [null, ...items]) yield { unitId, itemId }; break;
    case 'promote': for (const unitId of units) for (const { classId } of promotions(content, game, unitId)) yield { unitId, classId }; break;
    case 'dialogueChoose': for (const { id } of dialogueView(content, game).choices) yield { choiceId: id }; break;
    case 'answer': for (const { id } of questionView(content, game).answers) yield { answerId: id }; break;
    default: yield {};
  }
}

/**
 * Every type of command that would be accepted now, with examples that would be. `move` takes any point that can be reached, a name
 * any words and a count any number: the examples only show some.
 * @param {number} [limit] most examples for each type
 * @returns {import('../core/types.js').LegalCommand[]}
 */
export function legalCommands(content, game, limit = 12) {
  const now = activity(game);
  const legal = [];
  for (const [type, { where }] of Object.entries(COMMANDS)) {
    if (!where.includes(now)) continue;
    const examples = [];
    for (const fields of candidates(content, game, type)) {
      if (examples.length >= limit) break;
      if (check(content, game, { type, ...fields }).ok) examples.push({ type, ...fields });
    }
    if (examples.length > 0) legal.push({ type, examples });
  }
  return legal;
}

