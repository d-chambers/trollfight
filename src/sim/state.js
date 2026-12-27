// Small helpers for reading and changing GameState, shared by every rule file.

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const emit = (game, event) => void game.events.push(event);

/** A unit from either side. */
export const unitOf = (game, id) => game.units[id] ?? game.map?.units[id];

/** A squad from either side. */
export const squadOf = (game, id) => game.squads[id] ?? game.map?.squads[id];

/** The player's squad holding a unit, or undefined. */
export const squadHolding = (game, unitId) =>
  Object.values(game.squads).find((squad) => squad.members.some((member) => member.unitId === unitId));

export const membersOf = (game, squad) => squad.members.map((member) => unitOf(game, member.unitId));

export const livingOf = (game, squad) => membersOf(game, squad).filter((unit) => !unit.dead);

export const playerSquads = (game) => Object.values(game.map?.deployed ?? {}).filter((squad) => squad.side === 'player');

export const nextUnitId = (game) => `u${game.nextId++}`;
export const nextSquadId = (game) => `s${game.nextId++}`;

export const characterUnit = (game, characterId) =>
  Object.values(game.units).find((unit) => unit.character === characterId);

export const difficultyOf = (content, game) => content.rules.difficulty[game.difficulty];

/** Writes down why a number moved, for the player and for tools. */
function record(content, game, what, amount, value, why) {
  if (amount === 0) return;
  const { day, hour } = clockOf(content, game);
  const change = { what, amount, value, ...why, step: game.steps, mapId: game.map?.id ?? null, day, hour };
  game.changes.push(change);
  if (game.changes.length > content.rules.maxChanges) game.changes.shift();
  emit(game, { type: 'change', change });
}

/** @param {{cause: string}} why goes into the record, with any ids and the `parts` of the sum */
export function changeGold(content, game, amount, why) {
  const value = clamp(game.gold + amount, 0, content.rules.maxGold);
  const changed = value - game.gold;
  game.gold = value;
  record(content, game, 'gold', changed, value, why);
}

/** Easy halves what is lost. The odd half is kept for the next time. */
export function changeReputation(content, game, amount, why) {
  let whole = amount;
  if (amount < 0) {
    const exact = (amount * difficultyOf(content, game).losses) / 100 + game.lossCarry;
    whole = Math.trunc(exact);
    game.lossCarry = exact - whole;
  }
  const value = clamp(game.reputation + whole, 0, 100);
  const changed = value - game.reputation;
  game.reputation = value;
  record(content, game, 'reputation', changed, value, why);
}

/** Alignment and charisma. Those of enemies move too, but nobody writes it down. */
export function changeCharacter(content, game, unit, what, amount, why) {
  const value = clamp(unit.stats[what] + amount, 0, 100);
  const changed = value - unit.stats[what];
  unit.stats[what] = value;
  if (game.units[unit.id]) record(content, game, what, changed, value, { ...why, unitId: unit.id });
}

export const hasRoomFor = (content, game, itemId) =>
  Boolean(game.items[itemId]) || Object.keys(game.items).length < content.rules.maxItems;

/** Adds or, with a negative count, removes items. A find for which there is no room is lost: returns whether it was kept. */
export function changeItem(content, game, itemId, count) {
  const after = Math.max(0, (game.items[itemId] ?? 0) + count);
  if (count > 0 && !hasRoomFor(content, game, itemId)) return false;
  if (after === 0) delete game.items[itemId];
  else game.items[itemId] = after;
  emit(game, { type: 'item', itemId, count });
  return true;
}

/** How many of an item the army has: in the stock, worn, or still waiting for room. */
export const countOf = (game, itemId) => (game.items[itemId] ?? 0) + game.owed.reduce((sum, gift) => sum + (gift.itemId === itemId ? gift.count : 0), 0)
  + Object.values(game.units).filter(({ equip }) => equip === itemId).length;

/** Takes an item away: from the stock, then from what waits for room, and what is missing there from whoever wears it. */
export function takeItem(game, itemId, count) {
  const stock = Math.min(count, game.items[itemId] ?? 0);
  if (stock === game.items[itemId]) delete game.items[itemId];
  else if (stock > 0) game.items[itemId] -= stock;
  let taken = stock;
  for (const gift of game.owed) {
    if (gift.itemId !== itemId) continue;
    const part = Math.min(count - taken, gift.count);
    gift.count -= part;
    taken += part;
  }
  game.owed = game.owed.filter((gift) => gift.count !== 0);
  const wearers = Object.values(game.units).filter(({ equip }) => equip === itemId).slice(0, count - taken);
  for (const unit of wearers) unit.equip = null;
  taken += wearers.length;
  if (taken > 0) emit(game, { type: 'taken', itemId, count: taken });
}

export const sellPrice = (content, itemId) => Math.floor(content.items[itemId].price / 2);

/** Gold, and what everything in the stock and on the army would sell for. */
export const assetsOf = (content, game) => Object.entries(game.items).reduce((sum, [id, count]) => sum + sellPrice(content, id) * count, game.gold)
  + Object.values(game.units).reduce((sum, { equip }) => sum + (equip ? sellPrice(content, equip) : 0), 0);

/** Hours since midnight before day 1. */
export const hoursNow = (content, game) => content.maps[game.map.id].startHour + game.map.tick / content.rules.ticksPerHour;

/** @returns {{day: number, hour: number, minute: number, night: boolean, light: number}} light: 0 at midnight, 100 at noon, in steps of 25 */
export function clockOf(content, game) {
  const hours = game.map ? hoursNow(content, game) : 12;
  const whole = Math.floor(hours);
  const hour = whole % 24;
  const { dawnHour, duskHour } = content.rules;
  return {
    day: Math.floor(whole / 24) + 1,
    hour,
    minute: Math.floor((hours - whole) * 60),
    night: hour < dawnHour || hour >= duskHour,
    light: Math.round((12 - Math.abs(12 - (hours % 24))) / 3) * 25,
  };
}
