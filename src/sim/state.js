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

/** Everybody in the player's army who is still standing. */
export const livingArmy = (game) => Object.values(game.units).filter((unit) => unit.hp > 0);

export const livingOf = (game, squad) => membersOf(game, squad).filter((unit) => unit.hp > 0);

export const nextUnitId = (game) => `u${game.nextId++}`;
export const nextSquadId = (game) => `s${game.nextId++}`;

export const characterUnit = (game, characterId) =>
  Object.values(game.units).find((unit) => unit.character === characterId);

export function changeGold(game, amount) {
  const value = Math.max(0, game.gold + amount);
  const changed = value - game.gold;
  game.gold = value;
  if (changed !== 0) emit(game, { type: 'gold', amount: changed, value });
}

/** Reputation lost to misfortune rather than choice. One map can cost only setbackLimit of it. */
export function setback(content, game, amount, cause) {
  const change = Math.max(amount, game.map.setbacks - content.rules.reputation.setbackLimit);
  if (change >= 0) return;
  game.map.setbacks -= change;
  shiftReputation(game, change, cause);
}

/** Reputation earned or spent by what the player does. The top is hard to climb: from softCap on, gains are halved. */
export function changeReputation(content, game, amount, cause) {
  const isHalved = amount > 0 && game.reputation >= content.rules.reputation.softCap;
  shiftReputation(game, isHalved ? Math.floor(amount / 2) : amount, cause);
}

/** Moves reputation by exactly this much, within its bounds. `cause` goes into the event: `{cause: 'site_lost', siteId}`. */
export function shiftReputation(game, amount, cause) {
  const value = clamp(game.reputation + amount, 0, 100);
  const changed = value - game.reputation;
  game.reputation = value;
  if (changed !== 0) emit(game, { type: 'reputation', amount: changed, value, ...cause });
}

/** Adds or, with a negative count, removes items; never below zero. */
export function changeItem(game, itemId, count) {
  const before = game.items[itemId] ?? 0;
  const after = Math.max(0, before + count);
  if (after === before) return;
  if (after === 0) delete game.items[itemId];
  else game.items[itemId] = after;
  emit(game, { type: 'item', itemId, count: after - before });
}

/** Hours since midnight before day 1. */
export const hoursNow = (content, game) =>
  content.maps[game.map.id].startHour + game.map.tick / content.rules.ticksPerHour;

export function isNight(content, hour) {
  const { dawnHour, duskHour } = content.rules;
  return hour < dawnHour || hour >= duskHour;
}

/** @returns {{day: number, hour: number, minute: number, night: boolean}} */
export function clockOf(content, game) {
  const hours = game.map ? hoursNow(content, game) : 12;
  const whole = Math.floor(hours);
  const hour = whole % 24;
  return {
    day: Math.floor(whole / 24) + 1,
    hour,
    minute: Math.floor((hours - whole) * 60),
    night: isNight(content, hour),
  };
}
