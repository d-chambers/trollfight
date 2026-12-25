// Squads meeting on the map: starting a battle, and everything that follows one. Rules: docs/GDD.md sections 2, 3 and 5.

import { deriveSeed } from '../core/rng.js';
import { decide } from './ai.js';
import { createBattle, hasLeaderFallen } from './battle.js';
import { defeat, endPursuit, halt, isBoss, reroute, sendHome, siteDef, withdraw } from './mapstate.js';
import { distance, pushPath, terrainAt } from './path.js';
import { paceOf, takeOver } from './squads.js';
import { clamp, clockOf, emit, livingOf, setback, squadOf, unitOf } from './state.js';
import { battleSide, gainExp } from './units.js';

/** Passes on the battle events that are new since `from`. */
export function reportBattle(game, battle, from) {
  for (const event of battle.log.slice(from)) emit(game, { type: 'battle', event });
}

/** True for squads that fight on touching: one of the player's and one that is not. */
export const areOpposed = (a, b) => (a.side === 'player') !== (b.side === 'player');

/** Whether a squad can be in a battle. After one it has a while to itself, whatever it or anybody else does, so that it can be given orders. */
const isReady = (game, squad) => squad.state !== 'pushed' && squad.readyTick <= game.map.tick;

/** Starts a battle between the two nearest opposed squads that touch; a commander comes first. True when one began. */
export function meet(content, game) {
  const { map } = game;
  const { contactRadius } = content.rules.map;
  const squads = Object.values(map.deployed);
  let pair = null;
  for (const own of squads) {
    if (own.side !== 'player' || !isReady(game, own)) continue;
    for (const foe of squads) {
      if (foe.side === 'player' || !isReady(game, foe)) continue;
      const gap = distance(own, foe);
      if (gap > contactRadius) continue;
      // A commander who has just made a speech should not send a passer-by to fight.
      const rank = isBoss(content, game, foe.id) ? -1 : gap;
      if (!pair || rank < pair.rank) pair = { own, foe, rank };
    }
  }
  if (pair) startBattle(content, game, pair.own, pair.foe);
  return pair !== null;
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
  if (result.dead.includes(game.leaderId)) setback(content, game, content.rules.reputation.leaderFell, { cause: 'leader_fell' });

  // The player's trolls can follow anybody: somebody takes over from a fallen leader at once, and only a squad with nobody left
  // who could goes home. The enemy follows one voice, and goes home without it.
  for (const squad of [own, foe]) {
    const group = squadOf(game, squad.id);
    if (squad.side === 'player' ? takeOver(content, game, group) : unitOf(game, group.leaderId).hp > 0) continue;
    Object.assign(squad, { routed: true, restingSince: null });
    endPursuit(squad);
  }
  push(content, game, own, foe, battle.result.winner);
  let spoils = { gold: 0, items: [] };
  const gone = { left: whyFinished(content, game, own, battle), right: whyFinished(content, game, foe, battle) };
  if (gone.right) spoils = defeat(content, game, foe.id, gone.right);
  if (gone.left) {
    withdraw(content, game, own.id);
    emit(game, { type: 'squadLost', squadId: own.id, side: 'player', name: squadOf(game, own.id).name, reason: gone.left });
  }
  emit(game, { type: 'battleEnded', result, exp, gold: spoils.gold, items: spoils.items, gone });
  for (const squad of [own, foe]) {
    if (!map.deployed[squad.id]) continue;
    if (squad.routed) sendHome(content, game, squad);
    else if (squad.side === 'player') reroute(content, game, squad);
    else decide(content, game, squad);
  }
}

/** Why a squad leaves the map after a battle: its commander fell, nobody is left, or it has been beaten too often. Null when it stays. */
function whyFinished(content, game, squad, battle) {
  const isCommander = isBoss(content, game, squad.id);
  if (isCommander && hasLeaderFallen(battle, 'right')) return 'commander_fell';
  if (livingOf(game, squadOf(game, squad.id)).length === 0) return 'wiped_out';
  // A commander fights until he falls. The others have only so many defeats in them.
  if (squad.side === 'player' || isCommander) return null;
  return squad.losses >= content.rules.map.breakAfter ? 'broke' : null;
}

/** Drives the loser back, or both after a draw. The loser also needs some hours before it can capture again. */
function push(content, game, own, foe, winner) {
  const rules = content.rules.map;
  const { ticksPerHour } = content.rules;
  // Both directions are measured before either squad starts to slide.
  const paths = [[own, foe, 'left'], [foe, own, 'right']].map(([squad, other, side]) => {
    const beaten = winner !== side && winner !== 'draw';
    squad.lastFoe = other.id;
    squad.readyTick = game.map.tick + rules.recoverHours * ticksPerHour;
    if (beaten || squad.routed) squad.losses++; // Being left without a leader is a defeat too, whatever the score.
    if (beaten) {
      squad.captureTick = game.map.tick + rules.captureRest * ticksPerHour;
    }
    if (winner === side) return null;
    const { move } = paceOf(content, game, squadOf(game, squad.id));
    return pushPath(content, game.map.id, move, squad, other, beaten ? rules.pushDistance : rules.drawPushDistance);
  });
  [own, foe].forEach((squad, index) => {
    const path = paths[index];
    if (!path) return;
    halt(squad);
    endPursuit(squad);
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
    const gap = average(input.right.units) - level;
    let total = (won ? rules.won : rules.lost) * clamp(1 + rules.perLevel * gap, rules.minScale, rules.maxScale);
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
  shareWithBench(content, game, input, Object.values(gained));
  return gained;
}

/** The rest of the army hears the story and learns a little from it, those behind the most. */
function shareWithBench(content, game, input, gains) {
  const { bench, perLevel, minScale, maxScale } = content.rules.exp;
  if (gains.length === 0) return;
  const share = bench * Math.round(gains.reduce((sum, gain) => sum + gain, 0) / gains.length);
  const enemyLevel = input.right.units.reduce((sum, unit) => sum + unit.level, 0) / input.right.units.length;
  const fought = new Set(input.left.units.map((unit) => unit.id));
  for (const unit of Object.values(game.units)) {
    if (unit.hp === 0 || fought.has(unit.id)) continue;
    gainExp(content, game, unit, Math.round(share * clamp(1 + perLevel * (enemyLevel - unit.level), minScale, maxScale)));
  }
}

/** What felling an enemy does to the killer's alignment. */
function conductFor(content, conduct, victim) {
  if (content.classes[victim.class].tags.includes('undead')) return conduct.undead;
  if (victim.alignment >= conduct.lightMin) return conduct.light;
  return victim.alignment <= conduct.darkMax ? conduct.dark : conduct.living;
}
