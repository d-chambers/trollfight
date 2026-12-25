// One tick of the running map: clock, wages, healing, movement, sites, events, contact. Rules: docs/GDD.md section 5.

import { decide, healthOf } from './ai.js';
import { areOpposed, concludeBattle, meet } from './contact.js';
import { arriveHome, endPursuit, finishMap, halt, hasStronghold, isBoss, isFreeForGood, noteSite, sendHome, setOwner, siteCentre, siteDef, spawnReady, siteIncome, walkTo } from './mapstate.js';
import { distance, speedAt } from './path.js';
import { applyEffects, test } from './script.js';
import { costOf, paceOf } from './squads.js';
import { changeGold, clockOf, emit, membersOf, setback, squadHolding, squadOf } from './state.js';
import { maxHp, revive } from './units.js';

// Ticks between looks at what moves too slowly to need one every tick. A squad covers at most 0.2 tiles in CHECK_EVERY.
const HEAL_EVERY = 10;
const CHECK_EVERY = 5;
const FOLLOW_EVERY = 20;

export function tickMap(content, game) {
  const { map } = game;
  map.tick++;
  if (map.tick % content.rules.ticksPerHour === 0) strikeHour(content, game);
  if (map.tick % HEAL_EVERY === 0) heal(content, game);
  // A squad may leave the map while another one moves.
  for (const squad of Object.values(map.deployed)) {
    if ((squad.path.length > 0 || squad.routed || squad.pursuing) && map.deployed[squad.id]) advance(content, game, squad);
  }
  if (map.tick % CHECK_EVERY !== 0) return;
  takeSites(content, game);
  think(content, game);
  checkEvents(content, game);
  engage(content, game);
}

/** Starts a battle if one is due. Waits while a scene is about to play, so that words come before blows. */
export function engage(content, game) {
  if (game.map.status !== 'running' || game.dialogue || game.dialogueQueue.length > 0) return;
  if (meet(content, game)) checkEvents(content, game);
}

/** Settles a finished battle, then fights the next one if two more squads are already in reach. */
export function finishBattle(content, game) {
  concludeBattle(content, game);
  checkEvents(content, game);
  engage(content, game);
}

// ---------------------------------------------------------------- the clock

function strikeHour(content, game) {
  const { rules } = content;
  const { day, hour } = clockOf(content, game);
  emit(game, { type: 'hour', day, hour });
  if (hour === 0) {
    game.stats.days++;
    for (const deadline of content.maps[game.map.id].deadlines ?? []) {
      if (deadline.day === day) setback(content, game, deadline.reputation, { cause: 'deadline' });
    }
  }
  if (hour === rules.dawnHour) emit(game, { type: 'dawn', day });
  if (hour === rules.duskHour) emit(game, { type: 'dusk', day });
  if (hour === rules.economy.payHour) payDay(content, game);
  const leader = game.units[game.leaderId];
  if (hour === rules.map.leaderReturnHour && leader.hp === 0) revive(content, game, leader, rules.map.leaderReturnPercent);
}

/** Gold expected at the next pay hour. */
export function upkeep(content, game) {
  const { map } = game;
  if (!map) return { income: 0, upkeep: 0 };
  const income = content.maps[map.id].sites
    .reduce((sum, site) => sum + (map.sites[site.id].owner === 'player' ? siteIncome(content, game, site.id) : 0), 0);
  const cost = Object.values(map.deployed)
    .filter((squad) => squad.side === 'player')
    .reduce((sum, { id }) => sum + Math.ceil((costOf(content, game, game.squads[id]) * content.rules.economy.upkeepPercent) / 100), 0);
  return { income, upkeep: cost };
}

function payDay(content, game) {
  const { unpaidDamage } = content.rules.economy;
  const { income, upkeep: wages } = upkeep(content, game);
  const short = game.gold + income < wages;
  emit(game, { type: 'income', amount: income, upkeep: wages });
  changeGold(game, income - wages);
  if (!short) return;
  setback(content, game, content.rules.reputation.unpaid, { cause: 'unpaid' });
  const spared = squadHolding(game, game.leaderId)?.id;
  for (const squad of Object.values(game.map.deployed)) {
    if (squad.side !== 'player' || squad.id === spared) continue;
    for (const unit of membersOf(game, game.squads[squad.id])) {
      if (unit.hp > 0) unit.hp = Math.max(1, unit.hp - Math.round((maxHp(content, unit) * unpaidDamage) / 100));
    }
  }
}

// ---------------------------------------------------------------- healing

/** Heals by the hour's percentage, in whole points spread evenly over it. */
function heal(content, game) {
  const { map } = game;
  const { healPerHour, enemyHealPerHour } = content.rules.map;
  const mend = (unit, percent) => {
    if (unit.hp <= 0) return;
    const full = maxHp(content, unit);
    if (unit.hp >= full) return;
    const perTick = (full * percent) / 100 / content.rules.ticksPerHour;
    unit.hp = Math.min(full, unit.hp + Math.floor(perTick * map.tick) - Math.floor(perTick * (map.tick - HEAL_EVERY)));
  };
  const away = new Set();
  const enemyPercent = hasStronghold(content, game) ? 0 : enemyHealPerHour;
  for (const squad of Object.values(map.deployed)) {
    const units = membersOf(game, squadOf(game, squad.id));
    if (squad.side === 'player') for (const { id } of units) away.add(id);
    if (squad.state !== 'idle' || squad.routed) continue;
    let percent = 0;
    // What is done to a commander stays done.
    if (squad.side !== 'player') percent = isBoss(content, game, squad.id) || squad.losses > 0 ? 0 : enemyPercent;
    else if (squad.siteId && map.sites[squad.siteId].owner === 'player') percent = healPerHour[siteDef(content, map.id, squad.siteId).type];
    if (percent > 0) for (const unit of units) mend(unit, percent);
  }
  for (const unit of Object.values(game.units)) if (!away.has(unit.id)) mend(unit, healPerHour.base);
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
    if (pushed) stopSliding(content, game, squad);
  }
  if (squad.routed) return pushed ? sendHome(content, game, squad) : arriveOrLeave(content, game, squad);
  if (!pushed) emit(game, { type: 'arrived', squadId: squad.id, siteId: squad.siteId });
  decide(content, game, squad);
}

/** Keeps a squad on the heels of the one it pursues. False when that has come to an end. */
function follow(content, game, squad) {
  const target = game.map.deployed[squad.pursuing];
  if (target && squad.path.length > 0 && game.map.tick % FOLLOW_EVERY !== 0) return true;
  if (target && walkTo(content, game, squad, target)) return true;
  const ended = { type: 'pursuitEnded', squadId: squad.id, targetId: squad.pursuing, reason: target ? 'unreachable' : 'gone' };
  const { takes } = squad;
  endPursuit(squad);
  const goesOn = takes !== undefined && walkTo(content, game, squad, siteCentre(content, game.map.id, takes));
  if (!goesOn) halt(squad);
  emit(game, goesOn ? { ...ended, takes } : ended);
  return false;
}

/** A squad that has been pushed back gets a moment to find its feet, and then takes orders again. */
function stopSliding(content, game, squad) {
  squad.readyTick = game.map.tick + content.rules.map.recoverHours * content.rules.ticksPerHour;
  if (squad.side === 'player' && !squad.routed) emit(game, { type: 'ready', squadId: squad.id });
}

/** True when a step would take a squad into, or past, an opponent. Stepping away is always possible. */
function isBlocked(content, game, squad, to) {
  const { blockRadius } = content.rules.map;
  const { deployed } = game.map;
  for (const id in deployed) {
    const other = deployed[id];
    if (!areOpposed(squad, other)) continue;
    const gap = distance(to, other);
    if (gap < blockRadius && gap < distance(squad, other)) return true;
  }
  return false;
}

/** Walks along the path for one tick, or waits while an opponent bars the way. A slide ends there. The ground under the squad sets the pace. */
function move(content, game, squad) {
  const { pushSpeed, stuckSpeed } = content.rules.map;
  const { move: type, speed } = paceOf(content, game, squadOf(game, squad.id));
  const pushed = squad.state === 'pushed';
  const pace = pushed ? pushSpeed : (speed * (speedAt(content, game.map.id, type, squad) || stuckSpeed)) / 100;
  let left = pace / content.rules.ticksPerHour;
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

/** A routed squad with nowhere left to walk is either home or needs a new way there. */
function arriveOrLeave(content, game, squad) {
  const { map } = game;
  const home = squad.siteId && map.sites[squad.siteId].owner === squad.side && siteDef(content, map.id, squad.siteId).type === 'base';
  if (home) arriveHome(content, game, squad);
  else sendHome(content, game, squad);
}

// ---------------------------------------------------------------- sites

function takeSites(content, game) {
  const { map } = game;
  const squads = Object.values(map.deployed);
  const isPresent = (squad) => squad.state !== 'pushed' && !squad.routed;
  const besieged = new Set();
  let changed = false;
  for (const squad of squads) {
    if (!squad.siteId) continue;
    const { owner, changedTick } = map.sites[squad.siteId];
    if (owner === squad.side || squad.side === 'neutral' || !isPresent(squad) || squad.captureTick > map.tick) continue;
    const site = siteDef(content, map.id, squad.siteId);
    if (site.type === 'hidden') continue;
    const centre = { x: site.x + 0.5, y: site.y + 0.5 };
    if (squads.some((other) => other.side === owner && isPresent(other) && distance(other, centre) <= content.rules.map.contactRadius)) continue;
    const rules = content.rules.map;
    // What the player holds does not fall at once: there are some hours to get somebody there.
    if (owner === 'player') {
      const state = map.sites[squad.siteId];
      const isBase = site.type === 'base';
      if (isFreeForGood(content, game, squad.siteId)) continue;
      // The siege of a base takes fit troops, unless the commander leads it himself.
      if (isBase && !isBoss(content, game, squad.id) && healthOf(content, game, squad.id) < rules.siegeHealth) continue;
      besieged.add(squad.siteId);
      if (state.siegeTick === null) {
        state.siegeTick = map.tick;
        emit(game, { type: 'siege', siteId: squad.siteId, squadId: squad.id, losesMap: wouldLose(content, game, squad.siteId) });
      }
      if (map.tick - state.siegeTick < (isBase ? rules.siegeHours : rules.holdHours) * content.rules.ticksPerHour) continue;
      if (!isBase) state.retaken++;
    } else if (changedTick !== null && map.tick - changedTick < rules.settleHours * content.rules.ticksPerHour) {
      continue; // It has only just changed hands.
    }
    setOwner(content, game, squad.siteId, squad.side, squad.id);
    changed = true;
  }
  for (const [id, state] of Object.entries(map.sites)) if (!besieged.has(id)) state.siegeTick = null;
  if (changed) for (const squad of Object.values(map.deployed)) decide(content, game, squad);
}

/** Every squad thinks again once an hour, in turn rather than all at once. */
function think(content, game) {
  const { map } = game;
  map.spawned.forEach((id, index) => {
    const squad = map.deployed[id];
    if (squad && (map.tick + index * CHECK_EVERY) % content.rules.ticksPerHour === 0) decide(content, game, squad);
  });
}

/** Whether the map is lost once the enemy holds a site. */
function wouldLose(content, game, siteId) {
  const sites = { ...game.map.sites, [siteId]: { ...game.map.sites[siteId], owner: 'enemy' } };
  return test(content, { ...game, map: { ...game.map, sites } }, content.maps[game.map.id].lose);
}

// ---------------------------------------------------------------- events, victory and defeat

export function checkEvents(content, game) {
  const { map } = game;
  const def = content.maps[map.id];
  if (map.status !== 'running') return;
  for (const event of def.events) {
    const before = map.events[event.id] ?? false;
    if (event.once && before) continue;
    const now = test(content, game, event.when);
    if (now !== before) map.events[event.id] = now;
    if (now && !before) applyEffects(content, game, event.effects);
    if (map.status !== 'running') return;
  }
  spawnReady(content, game);
  if (test(content, game, def.lose)) finishMap(content, game, 'lost');
  else if (test(content, game, def.win)) finishMap(content, game, 'won');
}
