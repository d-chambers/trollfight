// Squads meeting on the map: starting a battle, and everything that follows one. Rules: docs/GDD.md sections 2, 3 and 5.

import { deriveSeed } from '../core/rng.js';
import { decide } from './ai.js';
import { createBattle } from './battle.js';
import { defeat, halt, sendHome, siteDef, withdraw } from './mapstate.js';
import { distance, pushPath, terrainAt } from './path.js';
import { paceOf } from './squads.js';
import { changeReputation, clamp, clockOf, emit, livingOf, squadOf, unitOf } from './state.js';
import { battleSide, gainExp } from './units.js';

/** Passes on the battle events that are new since `from`. */
export function reportBattle(game, battle, from) {
  for (const event of battle.log.slice(from)) emit(game, { type: 'battle', event });
}

/** Starts a battle between the first two hostile squads in reach of each other. True when one began. */
export function meet(content, game) {
  const { map } = game;
  const ready = Object.keys(map.deployed).sort()
    .map((id) => map.deployed[id])
    .filter((squad) => squad.state !== 'pushed' && squad.readyTick <= map.tick);
  for (const own of ready) {
    if (own.side !== 'player') continue;
    const foe = ready.find((other) => other.side !== 'player' && distance(own, other) <= content.rules.map.contactRadius);
    if (!foe) continue;
    startBattle(content, game, own, foe);
    return true;
  }
  return false;
}

function startBattle(content, game, own, foe) {
  const { map } = game;
  const attacker = foe.state === 'moving' && own.state !== 'moving' ? 'right' : 'left';
  const defender = attacker === 'left' ? foe : own;
  const terrain = terrainAt(content, map.id, defender);
  const site = defender.siteId && siteDef(content, map.id, defender.siteId);
  own.facing = own.x <= foe.x ? 'right' : 'left';
  foe.facing = own.x <= foe.x ? 'left' : 'right';
  const input = {
    seed: deriveSeed(game.rng),
    terrain: terrain.id,
    defence: Math.max(terrain.defence, site ? content.rules.map.siteDefence[site.type] : 0),
    night: clockOf(content, game).night,
    attacker,
    left: battleSide(content, game, own.id, own.side),
    right: battleSide(content, game, foe.id, foe.side),
  };
  map.battle = createBattle(content, input);
  map.contact = { left: own.id, right: foe.id, siteId: defender.siteId };
  emit(game, { type: 'battleStarted', input });
  reportBattle(game, map.battle, 0);
}

/** Applies a finished battle to the campaign and clears it. */
export function concludeBattle(content, game) {
  const { map } = game;
  const { battle, contact } = map;
  const { result, input } = battle;
  const own = map.deployed[contact.left];
  const foe = map.deployed[contact.right];
  map.battle = null;
  map.contact = null;
  game.stats.battles++;
  if (result.winner === 'left') game.stats.won++;
  for (const side of ['left', 'right']) {
    for (const { id } of input[side].units) {
      unitOf(game, id).hp = result.hp[id];
      if (result.hp[id] > 0) continue;
      if (side === 'left') game.stats.losses++;
      emit(game, { type: 'unitDied', unitId: id });
    }
  }
  const exp = reward(content, game, battle);
  if (result.dead.includes(game.leaderId)) changeReputation(game, content.rules.reputation.leaderFell);

  push(content, game, own, foe, result.winner);
  let spoils = { gold: 0, items: [] };
  if (isFinished(content, game, foe)) spoils = defeat(content, game, foe.id);
  if (isFinished(content, game, own)) {
    withdraw(content, game, own.id);
    emit(game, { type: 'squadLost', squadId: own.id, side: 'player' });
  }
  emit(game, { type: 'battleEnded', result, exp, gold: spoils.gold, items: spoils.items });
  for (const squad of [own, foe]) {
    if (!map.deployed[squad.id]) continue;
    if (squad.routed) sendHome(content, game, squad);
    else decide(content, game, squad);
  }
}

/** Marks a squad whose leader fell as routed. True when it has nobody left, or was beaten for good. */
function isFinished(content, game, squad) {
  const own = squadOf(game, squad.id);
  if (livingOf(game, own).length === 0) return true;
  if (unitOf(game, own.leaderId).hp > 0) return false;
  const boss = content.maps[game.map.id].enemies.find((entry) => entry.id === squad.id)?.boss;
  if (squad.side !== 'player' && (boss || squad.reformed)) return true;
  squad.routed = true;
  squad.restingSince = null;
  return false;
}

/** Drives the loser back, or both after a draw, and gives everyone time to breathe. */
function push(content, game, own, foe, winner) {
  const rules = content.rules.map;
  // Both directions are measured before either squad starts to slide.
  const paths = [[own, foe, 'left'], [foe, own, 'right']].map(([squad, other, side]) => {
    const beaten = winner !== side && winner !== 'draw';
    squad.readyTick = game.map.tick + Math.round((beaten ? rules.loserRest : rules.winnerRest) * content.rules.ticksPerHour);
    if (winner === side) return null;
    const { move } = paceOf(content, game, squadOf(game, squad.id));
    return pushPath(content, game.map.id, move, squad, other, beaten ? rules.pushDistance : rules.drawPushDistance);
  });
  [own, foe].forEach((squad, index) => {
    const path = paths[index];
    if (!path) return;
    halt(squad);
    if (path.length > 0) Object.assign(squad, { path, state: 'pushed' });
  });
}

/** Experience, alignment and charisma for the player's side. Returns experience by unit id. */
function reward(content, game, battle) {
  const { exp: rules, conduct } = content.rules;
  const { result, input } = battle;
  const won = result.winner === 'left';
  const enemies = Object.fromEntries(input.right.units.map((unit) => [unit.id, unit]));
  // An enemy raised and felled again counts once, for whoever felled it last.
  const felled = {};
  for (const event of battle.log) {
    if (event.type === 'death' && enemies[event.unitId]) felled[event.unitId] = event.killer;
  }
  const average = (units) => units.reduce((sum, unit) => sum + unit.level, 0) / units.length;
  const brave = average(input.right.units) >= average(input.left.units);
  const gained = {};
  for (const { id, level } of input.left.units) {
    const unit = game.units[id];
    let alignment = 0;
    let charisma = 0;
    let total = won ? rules.won : rules.lost;
    for (const [victimId, killer] of Object.entries(felled)) {
      const victim = enemies[victimId];
      const scale = clamp(1 + rules.perLevel * (victim.level - level), rules.minScale, rules.maxScale);
      total += (killer === id ? rules.killer : rules.felled) * scale;
      if (killer !== id) continue;
      unit.kills++;
      game.stats.kills++;
      const bullied = victim.level <= level - conduct.bullyLevels;
      if (bullied) charisma += conduct.bullyCharisma;
      if (victim.level > level) charisma += conduct.braveCharisma;
      if (input.right.side !== 'enemy') continue; // Wild beasts are nobody's sin.
      alignment += conductFor(content, conduct, victim) + (bullied ? conduct.bullyAlignment : 0);
    }
    if (id === input.left.leaderId) {
      if (won && brave) charisma += conduct.leaderWin;
      if (result.reason === 'retreat') charisma += conduct.leaderRetreat;
    }
    unit.alignment = clamp(unit.alignment + clamp(alignment, -conduct.maxAlignment, conduct.maxAlignment), 0, 100);
    unit.charisma = clamp(unit.charisma + charisma, 0, 100);
    if (unit.hp === 0) continue;
    gained[id] = Math.min(rules.maxPerBattle, Math.round(total));
    gainExp(content, game, unit, gained[id]);
  }
  return gained;
}

/** What felling an enemy does to the killer's alignment. */
function conductFor(content, conduct, victim) {
  if (content.classes[victim.class].tags.includes('undead')) return conduct.undead;
  if (victim.alignment >= conduct.lightMin) return conduct.light;
  return victim.alignment <= conduct.darkMax ? conduct.dark : conduct.living;
}
