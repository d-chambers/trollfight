// Buying, selling, hiring, reviving and using things. Rules: docs/GDD.md sections 6 and 9.

import { pick, randomInt } from '../core/rng.js';
import { gainCard, randomCard } from './cards.js';
import { callWild, jumpToHour } from './march.js';
import { breakWalls, dig, enemyDef, halt, homeBase, isVisible, noteSite, recall, removeSquad, revealSite, siteCentre, siteDef, squadAt, stopPursuit, visit } from './mapstate.js';
import { speedAt } from './path.js';
import { formSquad, freeCell, moveOf } from './squads.js';
import { changeCharacter, changeGold, changeItem, hasRoomFor, livingOf, membersOf, playerSquads, sellPrice, squadHolding } from './state.js';
import { addStat, canLead, changeBy, changeClass, costOfUnit, enlist, healUnit, isArmyFull, levelUp, revive } from './units.js';

const isTraderHere = (game) => Boolean(game.map) && game.map.traderUntil > game.map.tick;

/** What is on sale at a place of the player's, or from the travelling trader without a `siteId`. Null when nobody is trading. */
export function goodsAt(content, game, siteId) {
  if (siteId === undefined) return isTraderHere(game) ? content.rules.trader.goods : null;
  return (squadAt(game, siteId) && siteDef(content, game.map.id, siteId).shop) || null;
}

const isCount = (count) => Number.isInteger(count) && count >= 1 && count <= 99;

export function planBuy(content, game, { itemId, count = 1, siteId }) {
  if (!content.items[itemId]) return 'not_found';
  if (!isCount(count)) return 'bad_value';
  const goods = goodsAt(content, game, siteId);
  if (!goods) return 'not_at_site';
  if (!goods.includes(itemId)) return 'not_sold_here';
  if (!hasRoomFor(content, game, itemId)) return 'bag_full';
  const price = content.items[itemId].price * count;
  if (game.gold < price) return 'not_enough_gold';
  return () => {
    changeGold(content, game, -price, { cause: 'bought', itemId });
    changeItem(content, game, itemId, count);
  };
}

export function planSell(content, game, { itemId, count = 1, siteId }) {
  if (!content.items[itemId]) return 'not_found';
  if (!isCount(count)) return 'bad_value';
  if ((game.items[itemId] ?? 0) < count) return 'not_enough_items';
  if (!goodsAt(content, game, siteId)) return 'not_at_site';
  return () => {
    changeItem(content, game, itemId, -count);
    changeGold(content, game, sellPrice(content, itemId) * count, { cause: 'sold', itemId });
  };
}

// ---------------------------------------------------------------- people

/** The classes a leader can hire. */
const hiresOf = (content, leader) => [...(content.characters[leader.character]?.hires ?? content.classes[leader.class].hires ?? []), ...(leader.class === 'witch' && leader.squash ? ['squash_head'] : [])];

/** Whom a squad could hire where it stands: class, level and price. Empty when nobody can be hired there. */
export function hiringOffers(content, game, squadId) {
  const squad = game.squads[squadId];
  const on = game.map?.deployed[squadId];
  if (!squad || !on?.siteId || content.maps[game.map.id].noHire || !squadAt(game, on.siteId)) return [];
  if (siteDef(content, game.map.id, on.siteId).type !== 'town' || on.state !== 'idle' || on.leaderless) return [];
  const leader = game.units[squad.leaderId];
  const level = Math.max(1, leader.level - content.rules.hireLevelsBelow);
  return hiresOf(content, leader).map((classId) => ({ classId, level, price: costOfUnit(content, { class: classId, level }) }));
}

export function planHire(content, game, { squadId, classId }) {
  const squad = game.squads[squadId];
  if (!squad || !content.classes[classId]) return 'not_found';
  if (!game.map.deployed[squadId]) return 'squad_not_deployed';
  if (content.maps[game.map.id].noHire) return 'no_hire_here';
  if (!hiresOf(content, game.units[squad.leaderId]).includes(classId)) return 'cannot_hire';
  const offer = hiringOffers(content, game, squadId).find((entry) => entry.classId === classId);
  if (!offer) return 'not_at_site';
  if (isArmyFull(content, game)) return 'army_full';
  const cell = freeCell(content, game, squad, classId);
  if (!cell) return 'squad_full';
  if (game.gold < offer.price) return 'not_enough_gold';
  return () => {
    const unit = enlist(content, game, { class: classId, level: offer.level });
    changeGold(content, game, -offer.price, { cause: 'hired', unitId: unit.id });
    squad.members.push({ unitId: unit.id, ...cell });
  };
}

export const reviveCost = (content, unit) => costOfUnit(content, unit) * content.rules.reviveFactor;

/** The dead must be brought to the temple: only squads that stand in it get theirs back. */
export const fallenAt = (game, siteId) => playerSquads(game).filter((on) => on.siteId === siteId && on.state === 'idle')
  .flatMap(({ id }) => membersOf(game, game.squads[id])).filter(({ dead }) => dead);

export function planRevive(content, game, { unitId, siteId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (!unit.dead) return 'unit_alive';
  if (!squadAt(game, siteId) || siteDef(content, game.map.id, siteId).type !== 'temple') return 'not_at_site';
  if (!fallenAt(game, siteId).includes(unit)) return 'not_in_temple';
  const price = reviveCost(content, unit);
  if (game.gold < price) return 'not_enough_gold';
  return () => {
    changeGold(content, game, -price, { cause: 'revived', unitId });
    revive(game, unit);
    comeBack(game, unit);
  };
}

/** A squad whose leader is back takes orders again. */
function comeBack(game, unit) {
  const squad = squadHolding(game, unit.id);
  const on = game.map?.deployed[squad?.id];
  if (!on?.leaderless || squad.leaderId !== unit.id) return;
  on.leaderless = false;
  if (on.state === 'moving') halt(on);
}

// ---------------------------------------------------------------- using things

/** Each plans one kind of use: a reason, or what happens after the item is gone. */
const USES = {
  heal: (content, game, { amount }, { unit }) => {
    if (unit.dead) return 'unit_dead';
    return unit.hp >= unit.stats.hp ? 'no_effect' : () => healUnit(unit, amount);
  },
  healSquad: (content, game, { amount }, { squad }) => {
    const hurt = livingOf(game, squad).filter((unit) => unit.hp < unit.stats.hp);
    return hurt.length === 0 ? 'no_effect' : () => hurt.forEach((unit) => healUnit(unit, amount));
  },
  revive: (content, game, use, { unit }) => (unit.dead ? () => {
    revive(game, unit);
    comeBack(game, unit);
  } : 'unit_alive'),
  level: (content, game, use, { unit }) => {
    if (unit.dead) return 'unit_dead';
    return unit.level >= content.rules.maxLevel ? 'no_effect' : () => levelUp(content, game, unit);
  },
  stat: (content, game, { stat, min, max }, { unit, itemId }) => {
    if (unit.dead) return 'unit_dead';
    if (stat === 'hp' && content.classes[unit.class].undead) return 'wrong_target';
    if (['cha', 'ali', 'luk'].includes(stat) && unit.stats[stat] >= 100) return 'no_effect';
    return () => {
      const amount = randomInt(game.rng, min, max);
      if (stat === 'cha' || stat === 'ali') changeCharacter(content, game, unit, stat, amount, { cause: 'item', itemId });
      else addStat(content, unit, stat, amount);
    };
  },
  change: (content, game, use, { unit, itemId }) => {
    if (unit.dead) return 'unit_dead';
    const def = changeBy(content, unit, itemId);
    if (!def) return 'wrong_target';
    // Whoever leads must still be able to afterwards, by day as by night.
    if (squadHolding(game, unit.id)?.leaderId === unit.id && !canLead(content, { ...unit, class: def.id })) return 'cannot_lead';
    return () => changeClass(content, game, unit, def.id);
  },
  squash: (content, game, use, { unit }) => {
    if (unit.class !== 'witch') return 'wrong_target';
    return unit.squash ? 'no_effect' : () => { unit.squash = true; };
  },
  card: (content, game) => (game.cards.length >= content.rules.maxCards ? 'no_effect' : () => gainCard(content, game, randomCard(content, game))),
  home: (content, game, use, { on, squad }) => {
    if (squad.leaderId === game.leaderId) return 'main_squad';
    if (on.state === 'pushed') return 'squad_busy';
    const base = homeBase(content, game);
    return base ? () => land(content, game, on, siteCentre(content, game.map.id, base.id)) : 'no_base';
  },
  gather: (content, game) => {
    const main = squadHolding(game, game.leaderId);
    const on = game.map.deployed[main.id];
    if (!on) return 'squad_not_deployed';
    if (on.state === 'pushed' || on.leaderless) return 'squad_busy';
    const others = playerSquads(game).filter((other) => other !== on && other.state !== 'pushed' && !other.leaderless
      && speedAt(content, game.map, moveOf(content, game, game.squads[other.id]), on) > 0);
    return others.length === 0 ? 'no_effect' : () => others.forEach((other) => land(content, game, other, on));
  },
  warp: (content, game, use, { on, siteId }) => {
    if (on.state === 'pushed' || on.leaderless) return 'squad_busy';
    const site = game.map.sites[siteId];
    if (!site?.found) return 'not_found';
    if (site.owner !== 'player' || !site.freed || siteDef(content, game.map.id, siteId).type !== 'town') return 'not_at_site';
    return on.siteId === siteId ? 'no_effect' : () => land(content, game, on, siteCentre(content, game.map.id, siteId));
  },
  clock: (content, game, { hour }) => () => jumpToHour(content, game, hour),
  // These two never say that there is nothing left to find: that would be a secret told.
  findBuried: (content, game) => () => {
    const left = content.maps[game.map.id].buried.filter(({ id }) => !game.map.dug.includes(id));
    if (left.length > 0) dig(content, game, pick(game.rng, left), null);
  },
  findHidden: (content, game) => () => {
    const left = Object.keys(game.map.sites).filter((id) => !game.map.sites[id].found);
    if (left.length > 0) revealSite(content, game, pick(game.rng, left));
  },
  breakWalls: (content, game) => (game.map.wallsBroken ? 'no_effect' : () => breakWalls(game)),
  callWild: (content, game, use, { on }) => {
    const { wild } = content.maps[game.map.id];
    if (wild.length === 0) return 'no_effect';
    if (on.state === 'pushed' || on.leaderless) return 'squad_busy';
    return () => callWild(content, game, pick(game.rng, wild), on);
  },
  winOver: (content, game, use, { targetId }) => {
    const target = game.map.deployed[targetId];
    if (!target || target.side !== 'enemy' || !isVisible(content, game, targetId)) return 'not_found';
    if (enemyDef(content, game, target).boss) return 'wrong_target';
    const squad = game.map.squads[targetId];
    if (squad.members.some(({ unitId }) => content.characters[game.map.units[unitId].character]?.unique)) return 'wrong_target';
    if (isArmyFull(content, game, squad.members.length)) return 'army_full';
    if (Object.keys(game.squads).length >= content.rules.maxSquads) return 'too_many_squads';
    return () => winOver(content, game, squad);
  },
  join: (content, game, { of, small }, { squad }) => {
    if (isArmyFull(content, game)) return 'army_full';
    const places = of.map(({ class: classId }) => freeCell(content, game, squad, classId));
    const spare = small && freeCell(content, game, squad, small);
    if (places.some((cell) => !cell && !spare)) return 'squad_full';
    return () => {
      let roll = randomInt(game.rng, 1, of.reduce((sum, { weight }) => sum + weight, 0));
      const index = of.findIndex(({ weight }) => (roll -= weight) <= 0);
      const cell = places[index] || spare;
      const classId = places[index] ? of[index].class : small;
      const unit = enlist(content, game, { class: classId, level: Math.max(1, game.units[game.leaderId].level - content.rules.hireLevelsBelow) });
      squad.members.push({ unitId: unit.id, ...cell });
    };
  },
  trader: (content, game) => (isTraderHere(game) ? 'no_effect' : () => {
    const { ticksPerHour, trader } = content.rules;
    // On the hour, so that the hour that ends it can say so.
    game.map.traderUntil = (Math.ceil(game.map.tick / ticksPerHour) + trader.hours) * ticksPerHour;
    game.events.push({ type: 'trader', here: true });
  }),
};

/** Kinds of use that work without a map. */
const IN_CAMP = ['level', 'stat', 'change', 'squash', 'card', 'join'];

function land(content, game, squad, { x, y }) {
  if (squad.pursuing) stopPursuit(game, squad);
  halt(squad);
  Object.assign(squad, { x, y });
  noteSite(content, game, squad);
  if (squad.leaderless) recall(content, game, squad.id, 'no_leader');
  else visit(content, game, squad);
}

function winOver(content, game, squad) {
  const ids = {};
  for (const { unitId } of squad.members) {
    const { id: _, name, ...rest } = structuredClone(game.map.units[unitId]);
    const unit = enlist(content, game, { class: rest.class, level: 1 });
    Object.assign(unit, rest);
    ids[unitId] = unit.id;
  }
  const { leaderId } = squad;
  const members = squad.members.map(({ unitId, row, col }) => ({ unitId: ids[unitId], row, col }));
  removeSquad(content, game, squad.id, 'joined');
  const squadId = formSquad(game, squad.name, squad.tactic, members, ids[leaderId]);
  game.events.push({ type: 'squadJoined', squadId });
}

export function planUseItem(content, game, { itemId, unitId, squadId, siteId, targetId }) {
  const item = content.items[itemId];
  if (!item) return 'not_found';
  if (!item.use) return 'wrong_target';
  if (!game.items[itemId]) return 'not_enough_items';
  if (!game.map && !IN_CAMP.includes(item.use.type)) return 'wrong_activity';
  const on = {};
  if (item.target === 'unit') {
    on.unit = game.units[unitId];
    if (!on.unit) return 'not_found';
  } else if (item.target === 'squad' || item.target === 'site') {
    on.squad = game.squads[squadId];
    if (!on.squad) return 'not_found';
    on.on = game.map?.deployed[squadId];
    if (!on.on && !['healSquad', 'join'].includes(item.use.type)) return 'squad_not_deployed';
  }
  const apply = USES[item.use.type](content, game, item.use, { ...on, itemId, siteId, targetId });
  if (typeof apply === 'string') return apply;
  return () => {
    changeItem(content, game, itemId, -1);
    apply();
  };
}
