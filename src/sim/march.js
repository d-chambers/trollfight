// One tick of the running map: clock, wages, healing, movement, sites, events, contact. Rules: docs/GDD.md section 5.

import { decide } from './ai.js';
import { concludeBattle, meet } from './contact.js';
import { arriveHome, finishMap, halt, noteSite, sendHome, setOwner, siteDef, spawnReady } from './mapstate.js';
import { distance, speedAt } from './path.js';
import { applyEffects, test } from './script.js';
import { costOf, paceOf } from './squads.js';
import { changeGold, changeReputation, clockOf, emit, membersOf, squadHolding, squadOf } from './state.js';
import { maxHp, revive } from './units.js';

const HEAL_EVERY = 10;

export function tickMap(content, game) {
  const { map } = game;
  map.tick++;
  if (map.tick % content.rules.ticksPerHour === 0) strikeHour(content, game);
  if (map.tick % HEAL_EVERY === 0) heal(content, game);
  // A squad may leave the map while another one moves.
  for (const squad of Object.values(map.deployed)) if (map.deployed[squad.id]) advance(content, game, squad);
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
      if (deadline.day === day) changeReputation(game, deadline.reputation);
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
    .reduce((sum, site) => sum + (map.sites[site.id].owner === 'player' ? site.income ?? 0 : 0), 0);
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
  changeReputation(game, content.rules.reputation.unpaid);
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
  for (const squad of Object.values(map.deployed)) {
    const units = membersOf(game, squadOf(game, squad.id));
    if (squad.side === 'player') for (const { id } of units) away.add(id);
    if (squad.state !== 'idle' || squad.routed) continue;
    let percent = squad.side === 'player' ? 0 : enemyHealPerHour;
    if (squad.siteId && map.sites[squad.siteId].owner === squad.side) {
      percent = Math.max(percent, healPerHour[siteDef(content, map.id, squad.siteId).type]);
    }
    if (percent > 0) for (const unit of units) mend(unit, percent);
  }
  for (const unit of Object.values(game.units)) if (!away.has(unit.id)) mend(unit, healPerHour.base);
}

// ---------------------------------------------------------------- movement

function advance(content, game, squad) {
  const pushed = squad.state === 'pushed';
  if (squad.path.length > 0) {
    move(content, game, squad);
    noteSite(content, game, squad);
    if (squad.path.length > 0) return;
    halt(squad);
  } else if (!squad.routed) return;
  if (squad.routed) return pushed ? sendHome(content, game, squad) : arriveOrLeave(content, game, squad);
  if (!pushed) emit(game, { type: 'arrived', squadId: squad.id, siteId: squad.siteId });
  decide(content, game, squad);
}

/** Walks along the path for one tick. The ground under the squad sets the pace. */
function move(content, game, squad) {
  const { pushSpeed, stuckSpeed } = content.rules.map;
  const { move: type, speed } = paceOf(content, game, squadOf(game, squad.id));
  const pushed = squad.state === 'pushed';
  const pace = pushed ? pushSpeed : (speed * (speedAt(content, game.map.id, type, squad) || stuckSpeed)) / 100;
  let left = pace / content.rules.ticksPerHour;
  while (left > 0 && squad.path.length > 0) {
    const [next] = squad.path;
    const gap = distance(squad, next);
    if (!pushed && Math.abs(next.x - squad.x) > 1e-3) squad.facing = next.x > squad.x ? 'right' : 'left';
    if (gap <= left) {
      squad.x = next.x;
      squad.y = next.y;
      squad.path.shift();
    } else {
      squad.x += ((next.x - squad.x) * left) / gap;
      squad.y += ((next.y - squad.y) * left) / gap;
    }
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
  const present = Object.values(map.deployed).filter((squad) => squad.state !== 'pushed' && !squad.routed);
  let changed = false;
  for (const squad of present) {
    if (!squad.siteId || squad.side === 'neutral') continue;
    const { owner } = map.sites[squad.siteId];
    if (owner === squad.side) continue;
    const site = siteDef(content, map.id, squad.siteId);
    if (site.type === 'hidden') continue;
    const centre = { x: site.x + 0.5, y: site.y + 0.5 };
    if (present.some((other) => other.side === owner && distance(other, centre) <= content.rules.map.contactRadius)) continue;
    setOwner(content, game, squad.siteId, squad.side, squad.id);
    changed = true;
  }
  if (changed) for (const squad of Object.values(map.deployed)) decide(content, game, squad);
}

/** Every squad thinks again once an hour, in turn rather than all at once. */
function think(content, game) {
  const { map } = game;
  map.spawned.forEach((id, index) => {
    const squad = map.deployed[id];
    if (squad && (map.tick + index * 7) % content.rules.ticksPerHour === 0) decide(content, game, squad);
  });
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
