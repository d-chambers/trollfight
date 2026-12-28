// The state of the running map: places, enemy squads, routes, and how it starts and ends. Rules: docs/GDD.md sections 4 to 6.

import { chance, pick } from '../core/rng.js';
import { drawCard } from './cards.js';
import { distance, findPath, travelTime } from './path.js';
import { applyEffects, endingPoints, test } from './script.js';
import { alignmentOf, moveOf, squadInfo } from './squads.js';
import { changeGold, changeItem, changeReputation, characterUnit, clamp, difficultyOf, emit, membersOf, nextUnitId, playerSquads, squadHolding, squadOf, unitOf } from './state.js';
import { makeUnit, revive } from './units.js';

export const siteDef = (content, mapId, siteId) => content.maps[mapId].sites.find((site) => site.id === siteId);

export function siteCentre(content, mapId, siteId) {
  const { x, y } = siteDef(content, mapId, siteId);
  return { x: x + 0.5, y: y + 0.5 };
}

const baseOf = (content, map, side) => content.maps[map.id].sites.find((site) => site.type === 'base' && site.owner === side);

/** What people at a place say now. */
export function siteText(content, game, siteId) {
  const { text, textAfter } = siteDef(content, game.map.id, siteId);
  return game.mapsWon.includes(game.map.id) ? textAfter ?? text : text;
}

// ---------------------------------------------------------------- start and end

const placesOf = (game, mapId) => (game.places[mapId] ??= { gave: [], sites: null });

export function openMap(game, mapId) {
  if (game.mapsOpen.includes(mapId)) return;
  game.mapsOpen.push(mapId);
  emit(game, { type: 'mapOpened', mapId });
}

/** What a place is like as the player arrives on its map. After a victory it is as he left it; a gate is nobody's. */
function siteAtStart(site, revisit, left) {
  if (revisit && left?.[site.id]) return { ...left[site.id] };
  const isGate = site.type === 'gate';
  const isHis = !isGate && (revisit || site.owner === 'player');
  return { owner: isGate ? 'neutral' : isHis ? 'player' : site.owner, found: isHis || !(site.hidden || isGate), freed: isHis };
}

export function startMap(content, game, mapId) {
  const def = content.maps[mapId];
  const revisit = game.mapsWon.includes(mapId);
  const { sites: left } = placesOf(game, mapId);
  game.stats.days++; // The day of arrival counts, even for a short visit.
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
    sites: Object.fromEntries(def.sites.map((site) => [site.id, siteAtStart(site, revisit, left)])),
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
    meeting: null,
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
  Object.assign(map, { status: reason === 'boss_fallen' ? 'won' : 'lost', reason, battle: null, contact: null, meeting: null });
  if (map.status === 'lost') {
    Object.assign(game, { dialogue: null, dialogueQueue: [] });
    emit(game, { type: 'mapLost', mapId: map.id, reason });
    return;
  }
  const bonus = victoryBonus(content, game);
  changeGold(content, game, bonus, { cause: 'map_won' });
  const { score, parts } = victoryScore(content, game);
  changeReputation(content, game, score, { cause: 'map_won', parts });
  game.mapsWon.push(map.id);
  for (const flag of game.passing.splice(0)) delete game.flags[flag];
  emit(game, { type: 'mapWon', mapId: map.id, bonus });
  for (const id of def.unlocks) openMap(game, id);
  applyEffects(content, game, def.onWin);
  if (def.outro) game.dialogueQueue.push({ sceneId: def.outro, squadId: null });
  if (content.endings.maps.includes(map.id)) endGame(content, game);
}

/** What the freed land gives for a victory: a part of a day's income of all places held at that moment. The enemy's own base, just taken, does not count. */
const victoryBonus = (content, game) => {
  const held = content.maps[game.map.id].sites.filter(({ id, type, owner }) => game.map.sites[id].owner === 'player' && !(type === 'base' && owner === 'enemy'));
  return Math.floor((held.reduce((sum, { id }) => sum + siteIncome(content, game, id), 0) * content.rules.victoryPercent) / 100);
};

/** The first ending whose conditions hold, and who has a scene in it. */
function endGame(content, game) {
  const { list, partings } = content.endings;
  const { id, card, kind, text } = list.find(({ when }) => test(content, game, when));
  const companion = text.some((words) => words.includes('{companion}')) ? ['garrick_stroud', 'aldous_fenn'].find((character) => characterUnit(game, character)) : undefined;
  const there = Object.values(game.units).filter(({ dead, character }) => !dead && character).map(({ character }) => character);
  game.ended = {
    id, card, kind, points: endingPoints(content, game), reputation: game.reputation, days: game.stats.days,
    partings: kind === 'good' ? there.filter((character) => partings[character]) : [],
    companion: companion ?? null,
  };
  emit(game, { type: 'ended', ended: structuredClone(game.ended) });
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

/** From a map to camp: after a victory or a visit, or when the base has fallen, to try again. Everybody is healed, and the fallen are back. */
export function leaveMap(content, game) {
  const { id, revisit, sites } = game.map;
  const def = content.maps[id];
  const isWon = game.mapsWon.includes(id);
  if (isWon) {
    for (const site of def.sites) if (site.type === 'base') Object.assign(sites[site.id], { owner: 'player', freed: true });
    placesOf(game, id).sites = sites;
  }
  game.map = null;
  for (const unit of Object.values(game.units)) {
    revive(game, unit);
    unit.hp = unit.stats.hp;
  }
  if (def.camp && isWon && !revisit) game.dialogueQueue.push({ sceneId: def.camp, squadId: null });
}

/** The ending as the player reads it, or null while the game goes on. */
export function endingView(content, game) {
  if (!game.ended) return null;
  const { title, text } = content.endings.list.find(({ id }) => id === game.ended.id);
  const companion = characterUnit(game, game.ended.companion)?.name;
  return {
    ...structuredClone(game.ended), title,
    text: text.filter((words) => companion || !words.includes('{companion}')).map((words) => words.replaceAll('{leader}', game.leaderName).replaceAll('{companion}', companion)),
    partings: game.ended.partings.map((characterId) => ({ characterId, text: content.endings.partings[characterId].replaceAll('{leader}', game.leaderName) })),
  };
}

// ---------------------------------------------------------------- squads on the map

export function place(content, game, squadId, side, point, enemyId) {
  const squad = {
    id: squadId, side, ...(enemyId && { enemyId, home: { ...point } }), x: point.x, y: point.y, path: [], state: 'idle',
    facing: side === 'player' ? 'right' : 'left', readyTick: 0, siteId: null, visited: null, leaderless: false, pursuing: null,
  };
  game.map.deployed[squadId] = squad;
  noteSite(content, game, squad);
  squad.visited = squad.siteId; // Setting out from a place is no visit to it.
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
    for (const site of sites) if (site.type === 'gate' && near(site, searchRadius)) tryGate(game, site);
  }
  const siteId = sites.find((site) => map.sites[site.id].found && near(site, captureRadius))?.id ?? null;
  if (siteId !== squad.siteId) Object.assign(squad, { siteId, visited: null });
}

/** The sword that opens the Raven Gates. It must be carried, not worn. */
const GATE_KEY = 'dawnbringer';

function tryGate(game, { id, opens }) {
  if (!game.items[GATE_KEY] || game.mapsOpen.includes(opens)) return;
  emit(game, { type: 'gateOpened', siteId: id, mapId: opens });
  openMap(game, opens);
}

/** A player's squad has come to rest. If the place was his already, this is a visit: people talk, and things may happen. */
export function visit(content, game, squad) {
  const { siteId } = squad;
  if (!siteId || squad.side !== 'player' || squad.leaderless || squad.visited === siteId || game.map.sites[siteId].owner !== 'player') return;
  squad.visited = siteId;
  emit(game, { type: 'visited', siteId, squadId: squad.id });
  applyEffects(content, game, siteDef(content, game.map.id, siteId).onVisit, { squadId: squad.id });
}

/** What a squad that has just taken a place hears there as a visitor, unless it is gone by now, or has had something to decide. */
export function welcome(content, game, { visit: siteId, squadId, asked }) {
  if (!asked && game.map?.status === 'running' && game.map.deployed[squadId] && game.map.sites[siteId]?.owner === 'player') applyEffects(content, game, siteDef(content, game.map.id, siteId).onVisit, { squadId });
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

/** Every enemy squad of a map, those who take a boss's place included. */
export const enemyDefs = (content, mapId) => content.maps[mapId].enemies.flatMap(function chain(def) {
  return def.next ? [def, ...chain({ ...def.next, boss: true })] : [def];
});

export const enemyDef = (content, game, squad) => enemyDefs(content, game.map.id).find((def) => def.id === squad.enemyId);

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

export function spawnSquad(content, game, def) {
  const { map } = game;
  const wave = (map.waves[def.id] ?? 0) + 1;
  map.waves[def.id] = wave;
  const id = `${def.id}_${wave}`;
  raise(content, game, id, def, difficultyOf(content, game).level);
  place(content, game, id, 'enemy', siteCentre(content, map.id, baseOf(content, map, 'enemy').id), def.id);
}

/** An enemy squad that may come this often comes for ever. */
const ENDLESS = 255;
const comesAgain = (map, { id, times }) => times >= ENDLESS || (map.waves[id] ?? 0) < times;

/** Sends out the next enemy squad, if its hour has come and there are not too many about. The ones that have come least go first. */
export function spawnNext(content, game) {
  const { map } = game;
  const def = content.maps[map.id];
  if (map.revisit || map.bossFallen || map.tick < map.nextSpawn) return null;
  const out = Object.values(map.deployed).filter((squad) => squad.side === 'enemy' && !isBoss(content, game, squad)).length;
  const waiting = def.enemies.filter((enemy) => !enemy.boss && comesAgain(map, enemy));
  if (out >= def.enemyLimit || waiting.length === 0) return null;
  const next = waiting.reduce((best, enemy) => ((map.waves[enemy.id] ?? 0) < (map.waves[best.id] ?? 0) ? enemy : best));
  spawnSquad(content, game, next);
  map.nextSpawn = map.tick + def.spawnHours * content.rules.ticksPerHour;
  return map.deployed[`${next.id}_${map.waves[next.id]}`];
}

/** A squad is no longer there, so no battle with it can be waiting either. */
function offTheField({ map }, squadId) {
  delete map.deployed[squadId];
  if (map.meeting && [map.meeting.left, map.meeting.right].includes(squadId)) map.meeting = null;
}

/** Takes a squad that is not the player's off the map, with its units. */
export function removeSquad(content, game, squadId, reason) {
  const { map } = game;
  const squad = map.squads[squadId];
  const { side } = map.deployed[squadId];
  const seen = isVisible(content, game, squadId);
  offTheField(game, squadId);
  delete map.squads[squadId];
  for (const { unitId } of squad.members) delete map.units[unitId];
  for (const own of playerSquads(game)) if (own.pursuing === squadId) stopPursuit(game, own, 'gone');
  if (seen) emit(game, { type: 'squadLost', squadId, side, name: squad.name, reason });
}

// ---------------------------------------------------------------- squads the player loses

/** A squad goes over to the enemy, with everybody in it and what they wear, but for the faithful, who are back in the reserve. The main leader never does. */
export function loseSquad(content, game, squadId) {
  const squad = game.squads[squadId];
  if (!squad || squad.leaderId === game.leaderId) return;
  if (game.map) offTheField(game, squadId);
  delete game.squads[squadId];
  emit(game, { type: 'squadLost', squadId, side: 'player', name: squad.name, reason: 'surrendered' });
  for (const { unitId } of squad.members) {
    const { character, name } = game.units[unitId];
    if (content.characters[character]?.faithful) emit(game, { type: 'message', text: `${name} got away in the dark, and is back with the army.` });
    else delete game.units[unitId];
  }
}

/** Everybody in a squad falls. They can be brought back like others. @param {'fell'|'killed'} reason */
export function killSquad(content, game, squadId, reason) {
  const squad = game.squads[squadId];
  if (!squad) return;
  for (const unit of membersOf(game, squad)) {
    if (unit.dead) continue;
    Object.assign(unit, { dead: true, hp: 0 });
    game.stats.losses++;
    emit(game, { type: 'unitDied', unitId: unit.id });
  }
  if (game.map) offTheField(game, squadId);
  emit(game, { type: 'squadLost', squadId, side: 'player', name: squad.name, reason });
  if (game.map && game.units[game.leaderId].dead) finishMap(content, game, 'leader_fallen');
}

// ---------------------------------------------------------------- places

/** 100 less the gap between the main leader's affinity and the town's favour. */
const matchOf = (content, game, site) => 100 - Math.abs(content.classes[game.units[game.leaderId].class].affinity - site.favour);

/** Gold a town or base pays at noon. */
export function siteIncome(content, game, siteId) {
  const site = siteDef(content, game.map.id, siteId);
  if (!site.population) return 0;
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
  // What a place has to give it gives once, even if the stage is lost and begun again.
  const { gave } = placesOf(game, map.id);
  const first = !site.freed && !gave.includes(siteId);
  Object.assign(site, { owner: 'player', freed: true });
  const squad = map.deployed[squadId];
  if (squad?.siteId === siteId) squad.visited = siteId;
  emit(game, { type: 'siteFreed', siteId, squadId, first });
  const { amount, parts } = freeingEffect(content, game, squadId, siteId);
  changeReputation(content, game, amount, { cause: 'site_freed', siteId, parts });
  if (first) {
    game.stats.freed++;
    drawCard(content, game, squadId);
    if (def.type === 'temple' && !givesItem(content, game, def.onFree, { squadId })) templeFind(content, game, siteId, squadId);
  }
  if (!gave.includes(siteId)) {
    gave.push(siteId);
    applyEffects(content, game, def.onFree, { squadId });
  }
  // Then it is like any visit, but only once everything is said, for that may change what a visitor hears.
  if (def.onVisit?.length > 0) game.dialogueQueue.push({ visit: siteId, squadId });
  sitesChanged(content, game);
}

/** Where a place has something of its own to give now, nothing else is found. What waits for later does not count. */
const givesItem = (content, game, effects = [], cause = {}) => effects.some((effect) => effect.type === 'item'
  || (effect.type === 'when' && givesItem(content, game, test(content, game, effect.if, cause) ? effect.then : effect.else, cause)));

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
  const home = siteCentre(content, game.map.id, base.id);
  // Over closed ground only where there is no other way.
  if (game.map.sites[base.id].owner === squad.side && (walkTo(content, game, squad, home) || walkTo(content, game, squad, home, true))) return;
  leaveField(content, game, squad, 'no_base');
}

/** A squad without a leader is home, or has none to go to. */
export function leaveField(content, game, squad, reason) {
  if (squad.side === 'player') recall(content, game, squad.id, reason);
  else removeSquad(content, game, squad.id, 'went_home');
}

/** Takes a player's squad off the map and says why. */
export function recall(content, game, squadId, reason) {
  offTheField(game, squadId);
  emit(game, { type: 'recalled', squadId, reason });
}

/** Hours a squad needs to a point along the quickest way, or Infinity. */
export const hoursTo = (content, game, squad, point) =>
  travelTime(content, game.map, moveOf(content, game, squadOf(game, squad.id)), squad, point) / content.rules.map.pace;

export const breakWalls = (game) => { game.map.wallsBroken = true; };

export const randomGear = (content, game) => changeItem(content, game, pick(game.rng, equipment(content)), 1);

/** Wild creatures: one stands where it was met. */
export function meetWild(content, game, wild, squad) {
  const id = `wild_${nextUnitId(game)}`;
  const { name } = content.classes[wild.class];
  raise(content, game, id, { name: `Wild ${name}`, tactic: 'best', members: [{ class: wild.class, level: wild.level, row: 0, col: 1, leader: true }] }, 0);
  place(content, game, id, 'neutral', { x: squad.x, y: squad.y });
  return game.map.deployed[id];
}

