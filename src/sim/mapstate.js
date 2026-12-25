// The state of the running map: sites, enemy squads, routes, and how it starts and ends.

import { distance, findPath, isPassable, travelTime } from './path.js';
import { applyEffects, test } from './script.js';
import { paceOf, regainLead, takeOver } from './squads.js';
import { changeGold, changeItem, changeReputation, clamp, emit, hoursNow, livingArmy, nextUnitId, shiftReputation, squadOf, unitOf } from './state.js';
import { gainExp, makeUnit, maxHp, revive } from './units.js';

export const siteDef = (content, mapId, siteId) => content.maps[mapId].sites.find((site) => site.id === siteId);

export function siteCentre(content, mapId, siteId) {
  const { x, y } = siteDef(content, mapId, siteId);
  return { x: x + 0.5, y: y + 0.5 };
}

/** Authored positions may name a tile by its integer corner; squads stand at its centre. */
export const tileCentre = ({ x, y }) => ({
  x: Number.isInteger(x) ? x + 0.5 : x,
  y: Number.isInteger(y) ? y + 0.5 : y,
});

// ---------------------------------------------------------------- start and end

export function startMap(content, game, mapId) {
  const def = content.maps[mapId];
  game.mapsOpen = game.mapsOpen.filter((id) => content.maps[id].opens?.before !== mapId);
  game.map = {
    id: mapId,
    tick: 0,
    status: 'running',
    reason: null,
    sites: Object.fromEntries(def.sites.map((site) => [site.id, {
      owner: site.owner,
      found: site.type !== 'hidden' && !site.hiddenUntilFound,
      liberated: site.owner === 'player',
      siegeTick: null,
      retaken: 0,
      changedTick: null,
      lost: 0,
      fit: null,
    }])),
    units: {},
    squads: {},
    deployed: {},
    defeated: [],
    events: {},
    spawned: [],
    battle: null,
    contact: null,
    setbacks: 0,
    army: livingArmy(game).length,
  };
  emit(game, { type: 'mapStarted', mapId });
  if (def.intro) game.dialogueQueue.push({ sceneId: def.intro, squadId: null });
  spawnReady(content, game);
}

/**
 * Opens the optional maps whose time it is: from winning the map `after` until the map `before` starts. They come behind
 * the main map, which is thus always the first of those open.
 */
export function openSideMaps(content, game) {
  const { map, mapsWon, mapsOpen } = game;
  for (const { id, opens } of Object.values(content.maps)) {
    if (!opens || mapsWon.includes(id) || mapsOpen.includes(id) || map?.id === opens.before) continue;
    if (mapsWon.includes(opens.after) && mapsOpen.includes(opens.before)) mapsOpen.push(id);
  }
}

/**
 * Turns the start of an optional map back into the camp it was started from, with the map still open. Give it a copy of
 * the game as it was right after `startMap`: what happened on the map since is thereby undone.
 */
export function backToCamp(content, game) {
  if (!content.maps[game.map.id].opens || game.map.tick > 0) throw new Error('Only the start of an optional map leads back to camp');
  Object.assign(game, { map: null, dialogue: null, dialogueQueue: [], events: [] });
}

/** @param {'won'|'lost'} status */
export function finishMap(content, game, status) {
  const { map } = game;
  if (map.status !== 'running') return;
  const def = content.maps[map.id];
  Object.assign(map, { status, reason: status === 'won' ? 'boss_defeated' : 'base_lost', battle: null, contact: null });
  if (status === 'lost') {
    game.dialogueQueue = [];
    emit(game, { type: 'mapLost', mapId: map.id, reason: map.reason });
    return;
  }
  if (!game.mapsWon.includes(map.id)) game.mapsWon.push(map.id);
  game.mapsOpen = game.mapsOpen.filter((id) => id !== map.id);
  for (const id of def.unlocks) {
    if (!game.mapsOpen.includes(id) && !game.mapsWon.includes(id)) game.mapsOpen.push(id);
  }
  openSideMaps(content, game);
  emit(game, { type: 'mapWon', mapId: map.id, reason: map.reason });
  applyEffects(content, game, def.onWin, { from: { cause: 'map_won' } });
  const { catchUpGap, catchUp } = content.rules.exp;
  const { level } = game.units[game.leaderId];
  for (const unit of Object.values(game.units)) {
    if (unit.hp > 0 && unit.level < level - catchUpGap) gainExp(content, game, unit, catchUp);
  }
  if (def.outro) game.dialogueQueue.push({ sceneId: def.outro, squadId: null });
}

/** From a won map to camp, or to an ending after the last main one. */
export function leaveMap(content, game) {
  const def = content.maps[game.map.id];
  game.map = null;
  for (const unit of Object.values(game.units)) {
    const essential = unit.id === game.leaderId || content.characters[unit.character]?.essential;
    if (unit.hp <= 0 && essential) revive(content, game, unit, 100);
    if (unit.hp > 0) unit.hp = maxHp(content, unit);
  }
  if (def.unlocks.length > 0 || def.opens) {
    if (def.camp) game.dialogueQueue.push({ sceneId: def.camp, squadId: null });
    return;
  }
  const { ending, sceneId } = content.rules.endings.find((entry) => test(content, game, entry.when));
  game.ending = ending;
  emit(game, { type: 'ending', ending });
  game.dialogueQueue.push({ sceneId, squadId: null });
}

// ---------------------------------------------------------------- squads on the map

/** Puts a squad on the map. */
export function place(content, game, squadId, side, point, order) {
  game.map.deployed[squadId] = {
    id: squadId,
    side,
    x: point.x,
    y: point.y,
    path: [],
    state: 'idle',
    facing: side === 'player' ? 'right' : 'left',
    readyTick: 0,
    captureTick: 0,
    lastFoe: null,
    siteId: null,
    order,
    home: { ...point },
    orderStep: 0,
    routed: false,
    losses: 0,
    restingSince: null,
    pursuing: null,
  };
  emit(game, { type: 'deployed', squadId, side, x: point.x, y: point.y });
  noteSite(content, game, game.map.deployed[squadId]);
}

/** Records the site a squad stands on, and reveals hidden ones it passes. */
export function noteSite(content, game, squad) {
  const { map } = game;
  squad.siteId = null;
  for (const site of content.maps[map.id].sites) {
    const state = map.sites[site.id];
    const gap = distance(squad, { x: site.x + 0.5, y: site.y + 0.5 });
    if (squad.side === 'player' && !state.found && gap <= (site.searchRadius ?? -1)) {
      revealSite(content, game, site.id, { squadId: squad.id });
    }
    if (state.found && gap <= content.rules.map.captureRadius) squad.siteId = site.id;
  }
}

export const isBoss = (content, game, squadId) =>
  Boolean(content.maps[game.map.id].enemies.find((entry) => entry.id === squadId)?.boss);

/** @param {import('../core/types.js').EnemySquadDef} def */
export function spawnSquad(content, game, def) {
  const { map } = game;
  if (map.squads[def.id] || map.defeated.includes(def.id)) return;
  const template = def.template ? content.squads[def.template] : undefined;
  const side = def.side ?? 'enemy';
  let leaderId;
  const members = (def.members ?? template.members).map((member) => {
    const id = nextUnitId(game);
    map.units[id] = makeUnit(content, {
      ...member, id, palette: side === 'enemy' ? 'parade' : 'neutral', rng: side === 'neutral' ? game.rng : undefined,
    });
    if (member.leader) leaderId = id;
    return { unitId: id, row: member.row, col: member.col };
  });
  map.squads[def.id] = { id: def.id, name: def.name ?? template?.name ?? def.id, leaderId, tactic: def.tactic ?? 'best', members };
  map.spawned.push(def.id);
  place(content, game, def.id, side, tileCentre(def), { ...def.order });
}

/** True while the player holds a base that was the enemy's: nobody comes from it, and the enemy cannot heal. */
export const hasStronghold = (content, game) => content.maps[game.map.id].sites
  .some((site) => site.type === 'base' && site.owner === 'enemy' && game.map.sites[site.id].owner === 'player');

/** Brings on enemy squads whose moment has come, but not on top of the player. A boss rises where he fell. */
export function spawnReady(content, game) {
  const { map } = game;
  for (const def of content.maps[map.id].enemies) {
    if (map.spawned.includes(def.id) || (def.when && !test(content, game, def.when))) continue;
    if (def.when && !def.boss && hasStronghold(content, game)) continue;
    const point = tileCentre(def);
    const crowded = def.when && !def.boss && Object.values(map.deployed).some((squad) =>
      squad.side === 'player' && distance(squad, point) < content.rules.map.spawnClear);
    if (!crowded) spawnSquad(content, game, def);
  }
}

/** Takes an enemy squad out of the map for good. */
export function removeSquad(content, game, squadId, reason) {
  const { map } = game;
  const squad = map.squads[squadId];
  if (!squad) return;
  const { side } = map.deployed[squadId];
  delete map.deployed[squadId];
  delete map.squads[squadId];
  for (const { unitId } of squad.members) delete map.units[unitId];
  map.defeated.push(squadId);
  emit(game, { type: 'squadLost', squadId, side, name: squad.name, reason });
}

/** An enemy squad beaten for good: its gold and goods go to the player. */
export function defeat(content, game, squadId, reason) {
  const { gold = 0, drops = [] } = content.maps[game.map.id].enemies.find((entry) => entry.id === squadId) ?? {};
  removeSquad(content, game, squadId, reason);
  changeGold(game, gold);
  for (const itemId of drops) changeItem(game, itemId, 1);
  return { gold, items: [...drops] };
}

/** Takes a player squad off the map, back to the army, with a living leader if it has one. */
export function withdraw(content, game, squadId) {
  delete game.map.deployed[squadId];
  takeOver(content, game, game.squads[squadId]);
}

// ---------------------------------------------------------------- sites

export function revealSite(content, game, siteId, cause = {}) {
  const site = game.map.sites[siteId];
  if (!site || site.found) return;
  site.found = true;
  emit(game, { type: 'siteFound', siteId });
  applyEffects(content, game, siteDef(content, game.map.id, siteId).onReveal, cause);
}

/** Changes a site's owner. The first time a player squad takes it is a liberation, with everything that brings. */
export function setOwner(content, game, siteId, side, squadId) {
  const { map } = game;
  const site = map.sites[siteId];
  if (!site || site.owner === side) return;
  const lost = site.owner === 'player' && side === 'enemy';
  const first = side === 'player' && !site.liberated;
  const def = siteDef(content, map.id, siteId);
  // A town held for a few hours only is no scandal to lose.
  const brief = site.changedTick !== null && map.tick - site.changedTick < content.rules.map.briefHours * content.rules.ticksPerHour;
  site.owner = side;
  site.changedTick = map.tick;
  if (side === 'player') site.liberated = true;
  emit(game, { type: 'siteTaken', siteId, side, squadId, liberated: first });
  if (side === 'player' && def.type === 'base' && def.owner === 'enemy') emit(game, { type: 'stronghold', siteId });
  if (lost && !brief) {
    const before = game.reputation;
    shiftReputation(game, content.rules.reputation.lostSite, { cause: 'site_lost', siteId });
    site.lost = before - game.reputation;
  } else if (side === 'player' && site.lost > 0) {
    shiftReputation(game, site.lost, { cause: 'site_retaken', siteId }); // Taking it back undoes the harm, once per loss.
    site.lost = 0;
  }
  if (first) liberate(content, game, def, squadId);
  for (const squad of Object.values(map.deployed)) if (squad.routed) sendHome(content, game, squad);
}

/** How well a squad's leader suits a town or temple, and so what freeing it will bring: 'great', 'good' or 'poor'. */
export function fitFor(content, game, squadId, siteId) {
  const { fitGreat, fitGood } = content.rules.reputation;
  const leader = game.units[game.squads[squadId].leaderId];
  const fit = 100 - Math.abs(leader.alignment - siteDef(content, game.map.id, siteId).alignment) + (leader.charisma - 50) / 2;
  return fit >= fitGreat ? 'great' : fit >= fitGood ? 'good' : 'poor';
}

/** Gold a site pays each day in the player's hands. */
/** True for a town that was lost once and freed again: the enemy leaves it alone. */
export const isFreeForGood = (content, game, siteId) =>
  siteDef(content, game.map.id, siteId).type !== 'base' && game.map.sites[siteId].retaken >= content.rules.map.retakeLimit;

/** Gold a site will bring on the next pay day, if it is still the player's then. */
export function siteIncome(content, game, siteId) {
  const { fit } = game.map.sites[siteId];
  const { fitIncome, fadeDay, fadePercent, payHour } = content.rules.economy;
  const nextPayDay = Math.ceil((hoursNow(content, game) - payHour) / 24) + 1;
  const share = nextPayDay >= fadeDay ? fadePercent / 100 : 1; // Nobody can give for ever.
  return Math.round(((siteDef(content, game.map.id, siteId).income ?? 0) * fitIncome[fit ?? 'good'] * share) / 100);
}

function liberate(content, game, def, squadId) {
  const { reputation: rules, conduct } = content.rules;
  game.stats.liberated++;
  if (squadId && def.type !== 'base') {
    const fit = fitFor(content, game, squadId, def.id);
    game.map.sites[def.id].fit = fit;
    changeReputation(content, game, { great: rules.freedGreat, good: rules.freedGood, poor: rules.freedPoor }[fit], { cause: 'site_freed', siteId: def.id });
    if (fit !== 'poor') {
      const leader = game.units[game.squads[squadId].leaderId];
      leader.charisma = clamp(leader.charisma + conduct.freedCharisma, 0, 100);
      leader.alignment = clamp(leader.alignment + conduct.freedAlignment, 0, 100);
    }
    emit(game, { type: 'freed', siteId: def.id, squadId, fit });
    const cards = def.type === 'town' ? rules.fitCards[fit] : 0;
    applyEffects(content, game, Array(cards).fill({ type: 'drawCard' }), { squadId });
  }
  applyEffects(content, game, def.onLiberate, squadId ? { squadId } : {});
}

// ---------------------------------------------------------------- routes

/** Sets a squad walking to a point. Returns false when there is no way there. */
export function walkTo(content, game, squad, point, anywhere = false) {
  const { move } = paceOf(content, game, squadOf(game, squad.id));
  const found = findPath(content, game.map.id, move, squad, point, anywhere);
  if (!found) return false;
  setOff(squad, found.path);
  return true;
}

export function setOff(squad, path) {
  squad.path = path;
  squad.state = 'moving';
}

/** Finds a new way for a squad that lost whoever carried it over the ground ahead, or stops it where there is none. */
export function reroute(content, game, squad) {
  if (squad.state !== 'moving' || squad.routed || squad.path.length === 0) return;
  const { move } = paceOf(content, game, squadOf(game, squad.id));
  if (isPassable(content, game.map.id, move, squad, squad.path) || walkTo(content, game, squad, squad.path.at(-1))) return;
  halt(squad);
  endPursuit(squad);
  emit(game, { type: 'routeLost', squadId: squad.id });
}

/** Forgets whom a squad was after, and the place it was to take from them. */
export function endPursuit(squad) {
  squad.pursuing = null;
  delete squad.takes;
}

export function halt(squad) {
  squad.path = [];
  squad.state = 'idle';
}

/** The site of its side that a squad can reach soonest, or undefined. `penalty` adds to the time to reach a point. */
export function nearestSite(content, game, squad, types, penalty = () => 0) {
  const { map } = game;
  const { move } = paceOf(content, game, squadOf(game, squad.id));
  let best;
  for (const def of content.maps[map.id].sites) {
    if (map.sites[def.id].owner !== squad.side || !types.includes(def.type)) continue;
    const point = siteCentre(content, map.id, def.id);
    const cost = travelTime(content, map.id, move, squad, point) + penalty(point);
    if (!best || cost < best.cost) best = { id: def.id, point, cost };
  }
  return best;
}

/** Points a routed squad at its nearest base. With none left it leaves the map at once, so it is never stranded. */
export function sendHome(content, game, squad) {
  if (squad.state === 'pushed') return; // It sets off when it stops sliding.
  const base = nearestSite(content, game, squad, ['base']);
  if (base) walkTo(content, game, squad, base.point, true);
  else if (squad.side === 'player') recall(content, game, squad.id, 'no_base');
  else defeat(content, game, squad.id, 'no_base');
}

/** Takes a player's squad off the map and says why. */
export function recall(content, game, squadId, reason) {
  withdraw(content, game, squadId);
  emit(game, { type: 'recalled', squadId, reason });
}

/** A revived unit may give his squad a leader again. One that was marching home for want of him stops there. */
export function rally(content, game, group, unit) {
  if (!regainLead(content, game, group, unit)) return;
  const squad = game.map?.deployed[group.id];
  if (!squad) return;
  if (!squad.routed) return reroute(content, game, squad);
  squad.routed = false;
  if (squad.state !== 'pushed') halt(squad);
  emit(game, { type: 'rallied', squadId: squad.id });
}

/** A routed squad that has reached a base: the player's leaves the map, an enemy reforms once and stands guard. */
export function arriveHome(content, game, squad) {
  if (squad.side === 'player') {
    recall(content, game, squad.id, 'no_leader');
    return;
  }
  const own = game.map.squads[squad.id];
  const living = own.members.map(({ unitId }) => unitOf(game, unitId)).filter((unit) => unit.hp > 0);
  own.leaderId = [...living].sort((a, b) => b.level - a.level || (a.id < b.id ? -1 : 1))[0].id;
  for (const unit of living) {
    unit.hp = Math.max(unit.hp, Math.round((maxHp(content, unit) * content.rules.map.reformPercent) / 100));
  }
  Object.assign(squad, {
    routed: false,
    order: { type: 'guard', radius: content.rules.map.reformRadius },
    orderStep: 0,
    home: { x: squad.x, y: squad.y },
  });
  halt(squad);
}

/** True for a base the player owns, and for any other owned site with a player squad on it. */
export function isBaseOrStoodOn(content, game, siteId) {
  const { map } = game;
  if (map.sites[siteId].owner !== 'player') return false;
  return siteDef(content, map.id, siteId).type === 'base' || Object.values(map.deployed).some((squad) =>
    squad.side === 'player' && squad.siteId === siteId && squad.state !== 'pushed' && !squad.routed);
}
