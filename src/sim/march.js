// One tick of the running map: clock, noon, healing, movement, places, wild creatures, contact. Rules: docs/GDD.md sections 4 to 6.

import { chance, randomInt } from '../core/rng.js';
import { decide } from './ai.js';
import { areOpposed, concludeBattle, meet, settleMeeting, startBattle } from './contact.js';
import { enemyDef, finishMap, freeSite, halt, homeBase, isVisible, killSquad, leaveField, loseSite, meetWild, noteSite, removeSquad, sendHome, siteCentre, siteDef, siteIncome, spawnNext, stopPursuit, visit, walkTo } from './mapstate.js';
import { distance, isFalling, speedAt, terrainAt } from './path.js';
import { applyEffects, test } from './script.js';
import { costOf, moveOf } from './squads.js';
import { changeCharacter, changeGold, changeReputation, clockOf, emit, hoursNow, livingOf, membersOf, playerSquads, squadOf, unitOf } from './state.js';
import { healUnit } from './units.js';

// Ticks between looks at what moves too slowly to need one every tick. A squad covers about 0.2 tiles in CHECK_EVERY.
const CHECK_EVERY = 2;
const FOLLOW_EVERY = 20;

export function tickMap(content, game) {
  const { map } = game;
  const { ticksPerHour } = content.rules;
  map.tick++;
  if (map.tick % ticksPerHour === 0) strikeHour(content, game, true);
  if (map.tick % Math.round(ticksPerHour / 6) === 0 && lookForWild(content, game)) return;
  // A squad may leave the map while another one moves.
  for (const squad of Object.values(map.deployed)) {
    if (map.status !== 'running') return;
    if ((squad.path.length > 0 || squad.leaderless || squad.pursuing) && map.deployed[squad.id]) advance(content, game, squad);
  }
  if (map.tick % CHECK_EVERY !== 0) return;
  takeSites(content, game);
  const fresh = spawnNext(content, game);
  if (fresh) decide(content, game, fresh);
  checkEvents(content, game);
  engage(content, game);
}

/** Starts a battle if one is due. Waits while a scene is about to play, so that words come before blows. */
function engage(content, game) {
  if (game.map.status !== 'running' || isTalking(game)) return;
  if (meet(content, game)) checkEvents(content, game);
}

const isTalking = (game) => Boolean(game.dialogue) || game.dialogueQueue.length > 0;

/** Goes on with what has waited for a talk to end: a battle about to begin, or the end of the stage. False when there was nothing. */
export function resume(content, game) {
  const { map } = game;
  if (map?.status !== 'running' || isTalking(game)) return false;
  if (map.meeting) {
    settleMeeting(content, game);
    if (map.battle) checkEvents(content, game);
    return true;
  }
  if (map.revisit) return false;
  if (map.bossFallen) finishMap(content, game, 'boss_fallen');
  else if (!homeBase(content, game)) finishMap(content, game, 'base_lost');
  return map.status !== 'running';
}

/** Settles a finished battle, then fights the next one if two more squads are already in reach. */
export function finishBattle(content, game) {
  concludeBattle(content, game);
  if (game.map.status !== 'running') return;
  takeSites(content, game);
  checkEvents(content, game);
  engage(content, game);
}

// ---------------------------------------------------------------- the clock

/** Everything that happens on the hour. `isWalked` is false for hours a card or an item has skipped: no rest in those. */
function strikeHour(content, game, isWalked) {
  const { rules } = content;
  const { map } = game;
  const { day, hour } = clockOf(content, game);
  emit(game, { type: 'hour', day, hour });
  if (hour === 0) game.stats.days++;
  if (hour === rules.dawnHour) emit(game, { type: 'dawn', day });
  if (hour === rules.duskHour) emit(game, { type: 'dusk', day });
  if (hour === rules.noonHour) settleNoon(content, game);
  if (map.traderUntil === map.tick) emit(game, { type: 'trader', here: false });
  if (!isWalked) return;
  rest(content, game, hour);
  for (const squad of Object.values(map.deployed)) if (squad.state === 'idle') decide(content, game, squad);
}

/** Moves the clock on to the next time it is `hour`. Accounts are settled if noon is passed or reached. */
export function jumpToHour(content, game, hour) {
  const { map } = game;
  const { ticksPerHour } = content.rules;
  const now = hoursNow(content, game);
  const gap = (((hour - now) % 24) + 24) % 24 || 24;
  const target = map.tick + Math.round(gap * ticksPerHour);
  const skipped = target - map.tick;
  map.tick += ticksPerHour - (map.tick % ticksPerHour);
  for (; map.tick <= target; map.tick += ticksPerHour) strikeHour(content, game, false);
  map.tick = target;
  // Nothing on the map has noticed: whatever was a while away still is.
  for (const squad of Object.values(map.deployed)) if (squad.readyTick > 0) squad.readyTick += skipped;
  map.nextSpawn += skipped;
}

/** What the next noon will bring. */
export function upkeep(content, game) {
  const { map } = game;
  if (!map) return { income: 0, upkeep: 0 };
  return {
    income: content.maps[map.id].sites.reduce((sum, { id }) => sum + (map.sites[id].owner === 'player' ? siteIncome(content, game, id) : 0), 0),
    upkeep: playerSquads(game).reduce((sum, { id }) => sum + costOf(content, game, game.squads[id]), 0),
  };
}

function settleNoon(content, game) {
  const { map } = game;
  const { reputation } = content.rules;
  map.noons++;
  const { income, upkeep: cost } = upkeep(content, game);
  emit(game, { type: 'noon', income, upkeep: cost });
  changeGold(content, game, income, { cause: 'income' });
  changeGold(content, game, -cost, { cause: 'upkeep' });
  if (map.revisit) changeReputation(content, game, reputation.lingering, { cause: 'lingering' });
  else if (map.noons > content.maps[map.id].deadline) changeReputation(content, game, reputation.late, { cause: 'late' });
}

/** Squads standing in their own places recover, as do those at home. In temples hearts grow lighter too. */
function rest(content, game, hour) {
  const { map } = game;
  const { heal, templeHours } = content.rules.map;
  const away = new Set();
  for (const squad of Object.values(map.deployed)) {
    const units = membersOf(game, squadOf(game, squad.id));
    for (const { id } of units) away.add(id);
    if (squad.state !== 'idle' || !squad.siteId || map.sites[squad.siteId].owner !== squad.side) continue;
    const { type } = siteDef(content, map.id, squad.siteId);
    for (const unit of units) healUnit(unit, heal[type]);
    if (type !== 'temple' || hour % templeHours !== 0 || squad.side !== 'player') continue;
    for (const unit of units) if (!unit.dead) changeCharacter(content, game, unit, 'ali', 1, { cause: 'temple_rest', siteId: squad.siteId });
  }
  for (const unit of Object.values(game.units)) if (!away.has(unit.id)) healUnit(unit, heal.base);
}

// ---------------------------------------------------------------- wild creatures

/** One of the ten places for squads is picked; if a squad is on the move there, on the right ground, something may come out. */
function lookForWild(content, game) {
  const { map } = game;
  const { rules } = content;
  const squad = playerSquads(game)[randomInt(game.rng, 0, rules.maxDeployed - 1)];
  if (!squad || squad.state !== 'moving' || squad.leaderless || squad.readyTick > map.tick) return false;
  const terrain = terrainAt(content, map, squad).id;
  const luck = unitOf(game, game.squads[squad.id].leaderId).stats.luk;
  for (const wild of content.maps[map.id].wild) {
    if (wild.terrain !== terrain) continue;
    const gap = luck - content.classes[wild.class].base.luk;
    if (chance(game.rng, wildChance(content, gap))) return callWild(content, game, wild, squad);
  }
  return false;
}

export const wildChance = (content, gap) => content.rules.wild.find(({ upTo }) => gap <= upTo).percent;

export function callWild(content, game, wild, squad) {
  startBattle(content, game, squad, meetWild(content, game, wild, squad));
  return true;
}

// ---------------------------------------------------------------- movement

function advance(content, game, squad) {
  const pushed = squad.state === 'pushed';
  if (squad.pursuing && !follow(content, game, squad)) return;
  if (squad.path.length > 0) {
    move(content, game, squad);
    noteSite(content, game, squad);
    if (squad.path.length > 0) return;
    halt(squad);
    if (squad.pursuing) return; // It looks again for its quarry on the next tick.
  }
  if (pushed && isFalling(content, game.map, moveOf(content, game, squadOf(game, squad.id)), squad)) return fall(content, game, squad);
  if (squad.leaderless) return pushed ? sendHome(content, game, squad) : arriveHome(content, game, squad);
  if (!pushed && isVisible(content, game, squad.id)) emit(game, { type: 'arrived', squadId: squad.id, siteId: squad.siteId });
  if (!pushed) visit(content, game, squad);
  decide(content, game, squad);
}

/** Over the edge of an island in the sky: the squad counts as wiped out. */
function fall(content, game, squad) {
  if (squad.side === 'player') return killSquad(content, game, squad.id, 'fell');
  const { onBeaten } = enemyDef(content, game, squad);
  removeSquad(content, game, squad.id, 'fell');
  if (!squad.leaderless) applyEffects(content, game, onBeaten);
}

function arriveHome(content, game, squad) {
  const { siteId } = squad;
  const isHome = siteId && siteDef(content, game.map.id, siteId).type === 'base' && game.map.sites[siteId].owner === squad.side;
  if (isHome) leaveField(content, game, squad, 'no_leader');
  else sendHome(content, game, squad);
}

/** Keeps a squad on the heels of the one it pursues. False when that has come to an end. */
function follow(content, game, squad) {
  const target = game.map.deployed[squad.pursuing];
  const isSeen = target && isVisible(content, game, target.id);
  if (isSeen && squad.path.length > 0 && game.map.tick % FOLLOW_EVERY !== 0) return true;
  if (isSeen && walkTo(content, game, squad, target)) return true;
  stopPursuit(game, squad, isSeen ? 'unreachable' : 'gone');
  return false;
}

/** True when a step would take a squad into, or past, an opponent. Stepping away is always possible. */
function isBlocked(content, game, squad, to) {
  const { blockRadius } = content.rules.map;
  for (const other of Object.values(game.map.deployed)) {
    if (!areOpposed(squad, other)) continue;
    const gap = distance(to, other);
    if (gap < blockRadius && gap < distance(squad, other)) return true;
  }
  return false;
}

/** Walks along the path for one tick, or waits while an opponent bars the way. A slide ends there. The ground under the squad sets the pace. */
function move(content, game, squad) {
  const { pace, pushSpeed, stuckSpeed } = content.rules.map;
  const pushed = squad.state === 'pushed';
  const type = moveOf(content, game, squadOf(game, squad.id));
  const speed = pushed ? pushSpeed : pace * (speedAt(content, game.map, type, squad) || stuckSpeed);
  let left = speed / content.rules.ticksPerHour;
  while (left > 0 && squad.path.length > 0) {
    const [next] = squad.path;
    const gap = distance(squad, next);
    const share = gap <= left ? 1 : left / gap;
    const to = share === 1 ? next : { x: squad.x + (next.x - squad.x) * share, y: squad.y + (next.y - squad.y) * share };
    if (isBlocked(content, game, squad, to)) {
      if (pushed) squad.path = [];
      return;
    }
    if (!pushed && Math.abs(next.x - squad.x) > 1e-3) squad.facing = next.x > squad.x ? 'right' : 'left';
    squad.x = to.x;
    squad.y = to.y;
    if (share === 1) squad.path.shift();
    left -= gap;
  }
}

// ---------------------------------------------------------------- places, events, victory and defeat

/** Whoever stands on a place with no opponent on it takes it. */
function takeSites(content, game) {
  const { map } = game;
  for (const squad of Object.values(map.deployed)) {
    if (map.status !== 'running') return;
    if (!map.deployed[squad.id] || !squad.siteId || squad.side === 'neutral' || squad.state === 'pushed' || squad.leaderless) continue;
    if (map.sites[squad.siteId].owner === squad.side || siteDef(content, map.id, squad.siteId).type === 'gate') continue;
    const centre = siteCentre(content, map.id, squad.siteId);
    const held = Object.values(map.deployed).some((other) => areOpposed(squad, other) && other.side !== 'neutral' && other.state !== 'pushed'
      && distance(other, centre) <= content.rules.map.contactRadius);
    if (held) continue;
    if (squad.side === 'player') freeSite(content, game, squad.siteId, squad.id);
    else loseSite(content, game, squad.siteId, squad.id);
    for (const other of Object.values(map.deployed)) if (other.state === 'idle' || other.side === 'enemy') decide(content, game, other);
  }
}

/** Whether an event only says that something hidden is near. Those are still said on a visit. */
function isHint(map, { when, effects }) {
  const near = [when].concat(when.of ?? []).find(({ type }) => type === 'squadNear');
  return near && map.sites[near.siteId]?.found === false && effects.every(({ type }) => type === 'message');
}

export function checkEvents(content, game) {
  const { map } = game;
  if (map.status !== 'running') return;
  for (const event of content.maps[map.id].events) {
    if (map.revisit && !isHint(map, event)) continue;
    const before = map.events[event.id] ?? false;
    if (event.once && before) continue;
    const now = test(content, game, event.when);
    if (now !== before) map.events[event.id] = now;
    if (now && !before) applyEffects(content, game, event.effects);
  }
  // `resume` ends the stage once everybody has had their say: what a place just freed has to say it says only once.
  if (map.status !== 'running' || map.bossFallen || isTalking(game)) return;
  if (!homeBase(content, game)) finishMap(content, game, 'base_lost');
}
