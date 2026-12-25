// Money: shops, hiring, revival and using items. Rules: docs/GDD.md section 5.

import { applyEffects } from './script.js';
import { isBaseOrStoodOn, siteDef } from './mapstate.js';
import { changeGold, changeItem, livingArmy } from './state.js';
import { recruitClass, revive, wouldChange } from './units.js';

/** What the camp offers grows with every main map won. Optional ones do not count. */
const forCamp = (content, list, game) => list[Math.min(game.mapsWon.filter((id) => !content.maps[id].opens).length, list.length - 1)];

/** Shops charge the feared more and the welcome less. */
function buyPrice(content, game, itemId) {
  const { lowPrice, highPrice } = content.rules.reputation;
  let percent = 100;
  if (game.reputation < lowPrice.below) percent += lowPrice.percent;
  if (game.reputation >= highPrice.from) percent += highPrice.percent;
  return Math.round((content.items[itemId].price * percent) / 100);
}

export const sellPrice = (content, game, itemId) =>
  Math.floor((content.items[itemId].price * content.rules.economy.sellPercent) / 100);

export const reviveCost = (content, game, unitId) => game.units[unitId].level * content.rules.economy.reviveCostPerLevel;

/** What can be bought and hired in camp, or at a site. Prices are final. */
export function trade(content, game, siteId) {
  const { rules } = content;
  const site = siteId === undefined ? undefined : siteDef(content, game.map.id, siteId);
  const isCamp = !site || site.type === 'base';
  const items = isCamp ? forCamp(content, rules.campShop, game) : site.shop ?? [];
  const hires = isCamp ? forCamp(content, rules.campHire, game) : site.hire ?? [];
  // Recruits come a little below the army they join.
  const living = livingArmy(game);
  const average = living.reduce((sum, unit) => sum + unit.level, 0) / Math.max(1, living.length);
  const level = Math.max(1, Math.round(average) - rules.economy.hireLevelBelow);
  const percent = rules.economy.fitHire[(site && game.map.sites[siteId].fit) ?? 'good'];
  return {
    items: items.map((itemId) => ({ itemId, buy: buyPrice(content, game, itemId) })),
    hires: hires.map((classId) => ({
      classId, level, cost: Math.round(((content.classes[classId].hireCost + rules.economy.hirePerLevel * (level - 1)) * percent) / 100),
    })),
  };
}

/** Why nobody can trade here, or null. In camp there is no site; on a map there must be one. */
function whyNoTrade(content, game, siteId) {
  if (!game.map) return siteId === undefined ? null : 'not_at_site';
  if (siteId === undefined) return 'not_at_site';
  if (!game.map.sites[siteId]) return 'not_found';
  return isBaseOrStoodOn(content, game, siteId) ? null : 'not_at_site';
}

const isCount = (count) => Number.isInteger(count) && count >= 1 && count <= 99;

export function planBuy(content, game, { itemId, count = 1, siteId }) {
  if (!content.items[itemId]) return 'not_found';
  if (!isCount(count)) return 'bad_value';
  const problem = whyNoTrade(content, game, siteId);
  if (problem) return problem;
  const offer = trade(content, game, siteId).items.find((entry) => entry.itemId === itemId);
  if (!offer) return 'not_sold_here';
  if (game.gold < offer.buy * count) return 'not_enough_gold';
  return () => {
    changeGold(game, -offer.buy * count);
    changeItem(game, itemId, count);
  };
}

export function planSell(content, game, { itemId, count = 1, siteId }) {
  if (!content.items[itemId]) return 'not_found';
  if (!isCount(count)) return 'bad_value';
  const problem = whyNoTrade(content, game, siteId);
  if (problem) return problem;
  if (content.items[itemId].price <= 0 || trade(content, game, siteId).items.length === 0) return 'not_sold_here';
  if ((game.items[itemId] ?? 0) < count) return 'not_enough_items';
  return () => {
    changeItem(game, itemId, -count);
    changeGold(game, sellPrice(content, game, itemId) * count);
  };
}

export function planHire(content, game, { classId, siteId }) {
  if (!content.classes[classId]) return 'not_found';
  const problem = whyNoTrade(content, game, siteId);
  if (problem) return problem;
  const offer = trade(content, game, siteId).hires.find((entry) => entry.classId === classId);
  if (!offer) return 'not_sold_here';
  // The fallen keep their places, or reviving them would take the army over its limit.
  if (Object.keys(game.units).length >= content.rules.maxUnits) return 'army_full';
  if (game.gold < offer.cost) return 'not_enough_gold';
  return () => {
    changeGold(game, -offer.cost);
    recruitClass(content, game, classId, offer.level);
  };
}

const canRevive = (site) => site.type === 'temple' || site.revives === true;

/** Why nobody can be revived here, or null. In camp there is no site; on a map there must be one. */
function whyNoRevival(content, game, siteId) {
  if (!game.map) return siteId === null ? null : 'not_at_site';
  return canRevive(siteDef(content, game.map.id, siteId)) && isBaseOrStoodOn(content, game, siteId) ? null : 'not_at_site';
}

export function planRevive(content, game, { unitId, siteId = null }) {
  const unit = game.units[unitId];
  if (!unit || (game.map && !game.map.sites[siteId])) return 'not_found';
  if (unit.hp > 0) return 'unit_alive';
  const problem = whyNoRevival(content, game, siteId);
  if (problem) return problem;
  const cost = reviveCost(content, game, unitId);
  if (game.gold < cost) return 'not_enough_gold';
  return () => {
    changeGold(game, -cost);
    revive(content, game, unit, content.rules.economy.reviveHealth);
  };
}

export function planUseItem(content, game, { itemId, unitId }) {
  const item = content.items[itemId];
  const unit = game.units[unitId];
  if (!item || !unit) return 'not_found';
  if (!game.items[itemId]) return 'not_enough_items';
  if (item.type !== 'consumable') return 'no_effect';
  const revives = item.use.some((effect) => effect.type === 'unit' && effect.change.revive);
  if (unit.hp <= 0 && !revives) return 'unit_dead';
  if (unit.hp > 0 && revives) return 'unit_alive';
  const useful = item.use.some((effect) => effect.type !== 'unit' || effect.scope !== 'target' || wouldChange(content, unit, effect.change));
  if (!useful) return 'no_effect';
  return () => {
    changeItem(game, itemId, -1);
    applyEffects(content, game, item.use, { unitId, from: { cause: 'item', itemId } });
  };
}
