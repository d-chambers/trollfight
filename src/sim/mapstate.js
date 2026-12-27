// The state of the running map: places, enemy squads, routes, and how it starts and ends. Rules: docs/GDD.md sections 4 to 6.

import { chance, pick } from '../core/rng.js';
import { drawCard } from './cards.js';
import { distance, findPath, travelTime } from './path.js';
import { applyEffects } from './script.js';
import { alignmentOf, moveOf, squadInfo } from './squads.js';
import { changeItem, changeReputation, clamp, difficultyOf, emit, nextUnitId, playerSquads, squadHolding, squadOf, unitOf } from './state.js';
import { makeUnit, revive } from './units.js';

export const siteDef = (content, mapId, siteId) => content.maps[mapId].sites.find((site) => site.id === siteId);

export function siteCentre(content, mapId, siteId) {
  const { x, y } = siteDef(content, mapId, siteId);
  return { x: x + 0.5, y: y + 0.5 };
}

const baseOf = (content, map, side) => content.maps[map.id].sites.find((site) => site.type === 'base' && site.owner === side);

// ---------------------------------------------------------------- start and end

export function startMap(content, game, mapId) {
  const def = content.maps[mapId];
  const revisit = game.mapsWon.includes(mapId);
  game.map = {
    id: mapId,
    tick: 0,
    noons: 0,
    status: 'running',
    reason: null,
    revisit,
    wallsBroken: false,
    world: false,
    traderUntil: 0,
    sites: Object.fromEntries(def.sites.map((site) => [site.id, {
      owner: revisit ? 'player' : site.owner, found: revisit || !site.hidden, freed: revisit || site.owner === 'player',
    }])),
    dug: [],
    units: {},
    squads: {},
    deployed: {},
    waves: {},
    nextSpawn: def.spawnHours * content.rules.ticksPerHour,
    met: [],
    bossFallen: revisit,
    events: {},
    battle: null,
    contact: null,
  };
  emit(game, { type: 'mapStarted', mapId });
  if (!revisit) {
    if (def.intro) game.dialogueQueue.push({ sceneId: def.intro, squadId: null });
    for (const enemy of def.enemies) if (enemy.boss) spawnSquad(content, game, enemy);
  }
  // The leader's own squad stands at the base from the start, and has cost nothing.
  place(content, game, squadHolding(game, game.leaderId).id, 'player', siteCentre(content, mapId, baseOf(content, game.map, 'player').id));
}

/** @param {'boss_fallen'|'leader_fallen'|'base_lost'} reason */
export function finishMap(content, game, reason) {
  const { map } = game;
  if (map.status !== 'running') return;
  const def = content.maps[map.id];
  Object.assign(map, { status: reason === 'boss_fallen' ? 'won' : 'lost', reason, battle: null, contact: null });
  if (map.status === 'lost') {
    Object.assign(game, { dialogue: null, dialogueQueue: [] });
    emit(game, { type: 'mapLost', mapId: map.id, reason });
    return;
  }
  const { score, parts } = victoryScore(content, game);
  changeReputation(content, game, score, { cause: 'map_won', parts });
  if (!game.mapsWon.includes(map.id)) game.mapsWon.push(map.id);
  for (const id of def.unlocks) if (!game.mapsOpen.includes(id)) game.mapsOpen.push(id);
  emit(game, { type: 'mapWon', mapId: map.id });
  applyEffects(content, game, def.onWin);
  if (def.outro) game.dialogueQueue.push({ sceneId: def.outro, squadId: null });
}

/** Reputation for winning now: days in hand, and how the freed towns like the main leader. */
export function victoryScore(content, game) {
  const { map } = game;
  const { deadline, sites } = content.maps[map.id];
  const freed = sites.filter((site) => site.type !== 'temple' && map.sites[site.id].owner === 'player');
  const match = freed.reduce((sum, site) => sum + matchOf(content, game, site), 0) / Math.max(1, freed.length);
  return {
    score: clamp(Math.trunc(deadline - map.noons + match / 20), -5, 5),
    parts: { deadline, noons: map.noons, match: Math.round(match) },
  };
}

/** From a finished map to camp. Everybody is healed, and the fallen are back. */
export function leaveMap(content, game) {
  const { id, revisit } = game.map;
  const def = content.maps[id];
  game.map = null;
  for (const unit of Object.values(game.units)) {
    revive(game, unit);
    unit.hp = unit.stats.hp;
  }
  if (def.camp && !revisit) game.dialogueQueue.push({ sceneId: def.camp, squadId: null });
}

// ---------------------------------------------------------------- squads on the map

export function place(content, game, squadId, side, point, enemyId) {
  const squad = {
    id: squadId, side, ...(enemyId && { enemyId, home: { ...point } }), x: point.x, y: point.y, path: [], state: 'idle',
    facing: side === 'player' ? 'right' : 'left', readyTick: 0, siteId: null, leaderless: false, pursuing: null,
  };
  game.map.deployed[squadId] = squad;
  noteSite(content, game, squad);
  if (isVisible(content, game, squadId)) emit(game, { type: 'deployed', squadId, side, x: point.x, y: point.y });
}

/** Records the place a squad stands on, and turns up what lies hidden where the player's squads pass. */
export function noteSite(content, game, squad) {
  const { map } = game;
  const { searchRadius, captureRadius } = content.rules.map;
  const { sites, buried } = content.maps[map.id];
  const near = ({ x, y }, radius) => distance(squad, { x: x + 0.5, y: y + 0.5 }) <= radius;
  if (squad.side === 'player') {
    for (const site of sites) if (!map.sites[site.id].found && near(site, searchRadius)) revealSite(content, game, site.id);
    for (const spot of buried) if (!map.dug.includes(spot.id) && near(spot, searchRadius)) dig(content, game, spot, squad.id);
  }
  squad.siteId = sites.find((site) => map.sites[site.id].found && near(site, captureRadius))?.id ?? null;
}

export function revealSite(content, game, siteId) {
  const site = game.map.sites[siteId];
  if (site.found) return;
  site.found = true;
  emit(game, { type: 'siteFound', siteId });
}

export function dig(content, game, spot, squadId) {
  game.map.dug.push(spot.id);
  const itemId = spot.item ?? pick(game.rng, equipment(content));
  changeItem(content, game, itemId, 1);
  emit(game, { type: 'dug', buriedId: spot.id, itemId, squadId });
}

/** What can turn up by chance. Rare things come only from events. */
const equipment = (content) => Object.values(content.items).filter(({ type, rare }) => type === 'equipment' && !rare).map(({ id }) => id);

/** Whether the player can see a squad: near one of his own squads or places. */
export function isVisible(content, game, squadId) {
  const { map } = game;
  const squad = map.deployed[squadId];
  if (!squad) return false;
  if (squad.side !== 'enemy' || map.contact?.right === squadId) return true;
  const { sight } = content.rules.map;
  return playerSquads(game).some((own) => distance(own, squad) <= sight)
    || content.maps[map.id].sites.some((site) => map.sites[site.id].owner === 'player' && distance(squad, { x: site.x + 0.5, y: site.y + 0.5 }) <= sight);
}

// ---------------------------------------------------------------- enemies

export const enemyDef = (content, game, squad) => content.maps[game.map.id].enemies.find((def) => def.id === squad.enemyId);

export const isBoss = (content, game, squad) => Boolean(squad.enemyId && enemyDef(content, game, squad).boss);

/** Makes units for a squad that is not the player's. */
export function raise(content, game, id, { name, tactic, members }, levels) {
  const { map } = game;
  const line = members.map((member) => {
    const level = (member.level ?? content.characters[member.character]?.level) + levels;
    const unit = makeUnit(content, { ...member, level, id: nextUnitId(game), rng: game.rng });
    map.units[unit.id] = unit;
    return { unitId: unit.id, row: member.row, col: member.col, leads: member.leader };
  });
  map.squads[id] = { id, name, tactic, leaderId: line.find(({ leads }) => leads).unitId, members: line.map(({ leads, ...member }) => member) };
}

function spawnSquad(content, game, def) {
  const { map } = game;
  const wave = (map.waves[def.id] ?? 0) + 1;
  map.waves[def.id] = wave;
  const id = `${def.id}_${wave}`;
  raise(content, game, id, def, difficultyOf(content, game).level);
  place(content, game, id, 'enemy', siteCentre(content, map.id, baseOf(content, map, 'enemy').id), def.id);
}

/** Sends out the next enemy squad, if its hour has come and there are not too many about. The ones that have come least go first. */
export function spawnNext(content, game) {
  const { map } = game;
  const def = content.maps[map.id];
  if (map.revisit || map.bossFallen || map.tick < map.nextSpawn) return null;
  const out = Object.values(map.deployed).filter((squad) => squad.side === 'enemy' && !isBoss(content, game, squad)).length;
  const waiting = def.enemies.filter((enemy) => !enemy.boss && (map.waves[enemy.id] ?? 0) < enemy.times);
  if (out >= def.enemyLimit || waiting.length === 0) return null;
  const next = waiting.reduce((best, enemy) => ((map.waves[enemy.id] ?? 0) < (map.waves[best.id] ?? 0) ? enemy : best));
  spawnSquad(content, game, next);
  map.nextSpawn = map.tick + def.spawnHours * content.rules.ticksPerHour;
  return map.deployed[`${next.id}_${map.waves[next.id]}`];
}

/** Takes a squad that is not the player's off the map, with its units. */
export function removeSquad(content, game, squadId, reason) {
  const { map } = game;
  const squad = map.squads[squadId];
  const { side } = map.deployed[squadId];
  const seen = isVisible(content, game, squadId);
  delete map.deployed[squadId];
  delete map.squads[squadId];
  for (const { unitId } of squad.members) delete map.units[unitId];
  for (const own of playerSquads(game)) if (own.pursuing === squadId) stopPursuit(game, own, 'gone');
  if (seen) emit(game, { type: 'squadLost', squadId, side, name: squad.name, reason });
}

// ---------------------------------------------------------------- places

/** 100 less the gap between the main leader's affinity and the town's favour. */
const matchOf = (content, game, site) => 100 - Math.abs(content.classes[game.units[game.leaderId].class].affinity - site.favour);

/** Gold a town or base pays at noon. */
export function siteIncome(content, game, siteId) {
  const site = siteDef(content, game.map.id, siteId);
  if (site.type === 'temple') return 0;
  const usual = (site.population * (matchOf(content, game, site) + site.morale) * (game.reputation + 150)) / 40000;
  return Math.floor((usual * difficultyOf(content, game).income) / 100);
}

/** What freeing a town with a squad does to reputation, and why. Temples do not count. */
export function freeingEffect(content, game, squadId, siteId) {
  const site = siteDef(content, game.map.id, siteId);
  if (site.type === 'temple') return { amount: 0, parts: {} };
  const squad = game.squads[squadId];
  const { affinity } = squadInfo(content, game, squadId);
  const alignment = Math.round(alignmentOf(game, squad));
  const gap = Math.abs(affinity - site.favour);
  return {
    amount: Math.trunc((alignmentOf(game, squad) - site.morale - gap) / 20),
    parts: { alignment, morale: site.morale, affinity, favour: site.favour },
  };
}

/** A player squad takes a place. The first time brings a card, words of thanks, and in a temple perhaps a find. */
export function freeSite(content, game, siteId, squadId) {
  const { map } = game;
  const site = map.sites[siteId];
  const def = siteDef(content, map.id, siteId);
  const first = !site.freed;
  Object.assign(site, { owner: 'player', freed: true });
  emit(game, { type: 'siteFreed', siteId, squadId, first });
  const { amount, parts } = freeingEffect(content, game, squadId, siteId);
  changeReputation(content, game, amount, { cause: 'site_freed', siteId, parts });
  if (first) {
    game.stats.freed++;
    drawCard(content, game, squadId);
    if (def.type === 'temple') templeFind(content, game, siteId, squadId);
    applyEffects(content, game, def.onFree, { squadId });
  }
  sitesChanged(content, game);
}

function templeFind(content, game, siteId, squadId) {
  const { luk } = unitOf(game, game.squads[squadId].leaderId).stats;
  if (!chance(game.rng, findChance(content, luk))) return;
  const itemId = pick(game.rng, equipment(content));
  if (changeItem(content, game, itemId, 1)) emit(game, { type: 'templeFind', siteId, itemId });
}

export const findChance = (content, luk) => content.rules.templeFind.find(({ upTo }) => luk <= upTo).percent;

export function loseSite(content, game, siteId, squadId) {
  game.map.sites[siteId].owner = 'enemy';
  emit(game, { type: 'siteLost', siteId, squadId });
  changeReputation(content, game, content.rules.reputation.siteLost, { cause: 'site_lost', siteId });
  sitesChanged(content, game);
}

/** Squads on their way home may have lost it, or have a nearer one now. */
function sitesChanged(content, game) {
  for (const squad of Object.values(game.map.deployed)) if (squad.leaderless) sendHome(content, game, squad);
}

/** Whether the player holds a base to deploy from. */
export const homeBase = (content, game) => {
  const base = baseOf(content, game.map, 'player');
  return game.map.sites[base.id].owner === 'player' ? base : null;
};

/** The player's place a squad of his stands on, ready to trade, or undefined. */
export const squadAt = (game, siteId) => (game.map?.sites[siteId]?.owner === 'player'
  ? playerSquads(game).find((squad) => squad.siteId === siteId && squad.state === 'idle' && !squad.leaderless) : undefined);

// ---------------------------------------------------------------- routes

/** Sets a squad walking to a point. Returns false when there is no way there. */
export function walkTo(content, game, squad, point, anywhere = false) {
  const found = findPath(content, game.map, moveOf(content, game, squadOf(game, squad.id)), squad, point, anywhere);
  if (!found) return false;
  setOff(squad, found.path);
  return true;
}

export function setOff(squad, path) {
  squad.path = path;
  squad.state = 'moving';
}

export function halt(squad) {
  squad.path = [];
  squad.state = 'idle';
}

export function stopPursuit(game, squad, reason) {
  if (reason) emit(game, { type: 'pursuitEnded', squadId: squad.id, targetId: squad.pursuing, reason });
  squad.pursuing = null;
  if (reason) halt(squad);
}

/** Points a squad without a leader at its base. With none left it leaves the map at once, so it is never stranded. */
export function sendHome(content, game, squad) {
  if (squad.state === 'pushed') return; // It sets off when it stops sliding.
  const base = baseOf(content, game.map, squad.side);
  if (game.map.sites[base.id].owner === squad.side && walkTo(content, game, squad, siteCentre(content, game.map.id, base.id), true)) return;
  leaveField(content, game, squad, 'no_base');
}

/** A squad without a leader is home, or has none to go to. */
export function leaveField(content, game, squad, reason) {
  if (squad.side === 'player') recall(content, game, squad.id, reason);
  else removeSquad(content, game, squad.id, 'went_home');
}

/** Takes a player's squad off the map and says why. */
export function recall(content, game, squadId, reason) {
  delete game.map.deployed[squadId];
  emit(game, { type: 'recalled', squadId, reason });
}

/** Hours a squad needs to a point along the quickest way, or Infinity. */
export const hoursTo = (content, game, squad, point) =>
  travelTime(content, game.map, moveOf(content, game, squadOf(game, squad.id)), squad, point) / content.rules.map.pace;

/** Wild creatures: one stands where it was met. */
export function meetWild(content, game, wild, squad) {
  const id = `wild_${nextUnitId(game)}`;
  const { name } = content.classes[wild.class];
  raise(content, game, id, { name: `Wild ${name}`, tactic: 'best', members: [{ class: wild.class, level: wild.level, row: 0, col: 1, leader: true }] }, 0);
  place(content, game, id, 'neutral', { x: squad.x, y: squad.y });
  return game.map.deployed[id];
}

