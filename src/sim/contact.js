// Squads meeting on the map: starting a battle, and everything that follows one. Rules: docs/GDD.md sections 3 to 5.

import { chance, deriveSeed, pick } from '../core/rng.js';
import { decide } from './ai.js';
import { createBattle, dataOf } from './battle.js';
import { enemyDef, finishMap, freeSite, halt, isBoss, killSquad, recall, removeSquad, sendHome, spawnSquad, stopPursuit, walkTo } from './mapstate.js';
import { distance, isFalling, pushPath, terrainAt } from './path.js';
import { applyEffects } from './script.js';
import { freeCell, moveOf } from './squads.js';
import { changeCharacter, changeItem, clamp, clockOf, emit, livingOf, squadOf, unitOf } from './state.js';
import { battleUnit, changeClass, enlist, gainExp, statsAt } from './units.js';

/** Passes on the battle events that are new since `from`. */
export function reportBattle(game, battle, from) {
  for (const event of battle.log.slice(from)) emit(game, { type: 'battle', event });
}

/** True for squads that fight on touching: one of the player's and one that is not. */
export const areOpposed = (a, b) => (a.side === 'player') !== (b.side === 'player');

const isReady = (game, squad) => squad.state !== 'pushed' && squad.readyTick <= game.map.tick;

/** Brings the two nearest opposed squads that touch together. True when a battle began. */
export function meet(content, game) {
  const { map } = game;
  const squads = Object.values(map.deployed).filter((squad) => isReady(game, squad));
  let pair = null;
  for (const own of squads) {
    if (own.side !== 'player') continue;
    for (const foe of squads) {
      if (foe.side === 'player') continue;
      const gap = distance(own, foe);
      if (gap <= content.rules.map.contactRadius && (!pair || gap < pair.gap)) pair = { own, foe, gap };
    }
  }
  if (pair) encounter(content, game, pair.own, pair.foe);
  return map.battle !== null;
}

/** Some have something to say, or to offer, before the first blow. The battle waits until the talk is over. */
function encounter(content, game, own, foe) {
  const { map } = game;
  map.meeting = { left: own.id, right: foe.id };
  if (foe.side === 'enemy') applyEffects(content, game, enemyDef(content, game, foe).onMeet, { squadId: own.id });
  if (map.meeting && game.dialogueQueue.length === 0) settleMeeting(content, game);
}

/** The battle begins, unless one of the two is no longer there. */
export function settleMeeting(content, game) {
  const { map } = game;
  const own = map.deployed[map.meeting.left];
  const foe = map.deployed[map.meeting.right];
  map.meeting = null;
  if (own && foe) startBattle(content, game, own, foe);
}

export function startBattle(content, game, own, foe) {
  const { map } = game;
  const { night, light } = clockOf(content, game);
  const ground = terrainAt(content, map, own.state === 'moving' ? foe : own).id;
  own.facing = own.x <= foe.x ? 'right' : 'left';
  foe.facing = own.x <= foe.x ? 'left' : 'right';
  const wild = foe.side === 'neutral';
  if (!wild && !map.met.includes(foe.id)) map.met.push(foe.id);
  const input = {
    seed: deriveSeed(game.rng), terrain: ground, light, night, wild,
    left: battleSide(content, game, own, { night, terrain: ground }),
    right: battleSide(content, game, foe, { night, terrain: ground }),
  };
  map.battle = createBattle(content, input);
  map.contact = { left: own.id, right: foe.id, siteId: own.siteId ?? foe.siteId };
  emit(game, { type: 'battleStarted', input });
}

/** One side of a battle, with everything the battle needs to know. */
function battleSide(content, game, mapSquad, where) {
  const squad = squadOf(game, mapSquad.id);
  const leader = unitOf(game, squad.leaderId);
  const bonus = leader.dead ? 0 : content.classes[leader.class].leaderBonus ?? 0;
  const isOwn = mapSquad.side === 'player';
  const boss = isBoss(content, game, mapSquad);
  const units = squad.members.filter(({ unitId }) => !unitOf(game, unitId).dead)
    .map((member) => battleUnit(content, unitOf(game, member.unitId), member, { ...where, bonus }));
  const hasMain = isOwn && units.some(({ id }) => id === game.leaderId);
  const { str, int } = isOwn ? statsAt(content, game.units[game.leaderId], where.night) : {};
  return {
    side: mapSquad.side, squadId: mapSquad.id, name: squad.name, tactic: squad.tactic, leaderId: squad.leaderId,
    vital: hasMain ? game.leaderId : boss ? squad.leaderId : null, boss,
    caster: isOwn ? { id: game.leaderId, str, int } : null, units,
  };
}

/** Percent chance that a wild creature listens. `leader` is a UnitStats, `creature` a ClassDef. */
export function persuasion(content, leader, creature) {
  const value = leader.cha - creature.base.cha + leader.luk / 2 - Math.abs(leader.affinity - creature.affinity) + 30;
  return content.rules.persuade.find(({ upTo }) => value <= upTo).percent;
}

export function persuasionNow(content, game) {
  const { input } = game.map.battle;
  const leader = statsAt(content, game.units[input.left.leaderId], input.night);
  return persuasion(content, leader, content.classes[unitOf(game, input.right.leaderId).class]);
}

// ---------------------------------------------------------------- afterwards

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
      const unit = unitOf(game, id);
      unit.hp = result.hp[id];
      if (!result.dead.includes(id)) continue;
      unit.dead = true;
      if (side === 'left') game.stats.losses++;
      emit(game, { type: 'unitDied', unitId: id });
    }
  }
  const exp = reward(content, game, battle);
  for (const [id, classId] of Object.entries(battle.bitten)) {
    const unit = game.units[id];
    if (unit && !unit.dead) changeClass(content, game, unit, content.classes[classId].formOf ?? classId);
  }
  emit(game, { type: 'battleEnded', result, exp });
  if (game.units[game.leaderId].dead) return finishMap(content, game, 'leader_fallen');
  if (foe.side === 'neutral') settleWild(content, game, own, foe, result);
  else settleFoe(content, game, own, foe, battle);
  if (map.status !== 'running' || !map.deployed[own.id]) return;
  own.readyTick = map.tick + content.rules.map.recoverHours * content.rules.ticksPerHour;
  settleOwn(content, game, own);
}

/** The creature is gone, whatever happened, or it comes along. */
function settleWild(content, game, own, foe, result) {
  const creature = unitOf(game, game.map.squads[foe.id].leaderId);
  removeSquad(content, game, foe.id, result.reason === 'joined' ? 'joined' : result.dead.includes(creature.id) ? 'wiped_out' : 'left');
  if (result.reason === 'joined') adopt(content, game, creature, game.squads[own.id]);
}

/** Takes a unit into the army as it is, into a squad if there is room and else into the reserve. */
export function adopt(content, game, stranger, squad) {
  const { id: _, name, ...rest } = stranger;
  const unit = enlist(content, game, { class: stranger.class, level: 1 });
  Object.assign(unit, structuredClone(rest));
  const cell = squad && freeCell(content, game, squad, unit.class);
  if (cell) squad.members.push({ unitId: unit.id, ...cell });
  return unit;
}

function settleFoe(content, game, own, foe, battle) {
  const { map } = game;
  const { result } = battle;
  const squad = map.squads[foe.id];
  foe.readyTick = map.tick + content.rules.map.recoverHours * content.rules.ticksPerHour;
  push(content, game, own, foe, result.winner);
  const wiped = livingOf(game, squad).length === 0;
  if (wiped && chance(game.rng, content.rules.spoilsPercent)) {
    const itemId = pick(game.rng, content.rules.spoils);
    if (changeItem(content, game, itemId, 1)) emit(game, { type: 'spoils', itemId });
  }
  const def = enemyDef(content, game, foe);
  const hasFallen = result.dead.includes(squad.leaderId);
  if (def.boss && hasFallen) {
    const { siteId } = foe;
    removeSquad(content, game, foe.id, 'boss_fallen');
    applyEffects(content, game, def.onBeaten, { squadId: own.id });
    if (map.status !== 'running') return;
    if (def.next) return void spawnSquad(content, game, { ...def.next, boss: true });
    map.bossFallen = true;
    // His base falls to whoever beat him.
    if (siteId && map.sites[siteId].owner === 'enemy' && livingOf(game, game.squads[own.id]).length > 0) freeSite(content, game, siteId, own.id);
    return;
  }
  if (wiped || isLostInSky(content, game, foe)) removeSquad(content, game, foe.id, wiped ? 'wiped_out' : 'fell');
  if (hasFallen) applyEffects(content, game, def.onBeaten, { squadId: own.id });
  if (!map.deployed[foe.id] || map.status !== 'running') return;
  if (unitOf(game, squad.leaderId).dead && !foe.leaderless) {
    foe.leaderless = true;
    emit(game, { type: 'leaderless', squadId: foe.id, side: 'enemy' });
  }
  if (foe.leaderless) sendHome(content, game, foe);
  else decide(content, game, foe);
}

/** True for a squad whose flier has fallen over the open sky, unless it is being driven back over land. */
const isLostInSky = (content, game, on) => on.state !== 'pushed' && isFalling(content, game.map, moveOf(content, game, squadOf(game, on.id)), on);

/** A squad of the player's after a battle: gone, going home, or free to go on the way it was going. */
function settleOwn(content, game, own) {
  const squad = game.squads[own.id];
  if (livingOf(game, squad).length === 0) {
    recall(content, game, own.id, 'no_leader');
    emit(game, { type: 'squadLost', squadId: own.id, side: 'player', name: squad.name, reason: 'wiped_out' });
    return;
  }
  if (isLostInSky(content, game, own)) return killSquad(content, game, own.id, 'fell');
  if (game.units[squad.leaderId].dead) {
    if (!own.leaderless) emit(game, { type: 'leaderless', squadId: own.id, side: 'player' });
    own.leaderless = true;
    stopPursuit(game, own);
    return sendHome(content, game, own);
  }
  // Whoever carried it may have fallen, so it looks for its way anew.
  if (own.state === 'moving' && own.path.length > 0 && !walkTo(content, game, own, own.path.at(-1))) halt(own);
}

/** Drives the loser back, or both after a draw. */
function push(content, game, own, foe, winner) {
  const rules = content.rules.map;
  // Both directions are measured before either squad starts to slide.
  const paths = [[own, foe, 'left'], [foe, own, 'right']].map(([squad, other, side]) => {
    if (winner === side) return null;
    if (side === 'right' && isBoss(content, game, foe)) return null; // He stays where he is.
    const move = moveOf(content, game, squadOf(game, squad.id));
    return pushPath(content, game.map, move, squad, other, winner === 'draw' ? rules.drawPush : rules.push);
  });
  [own, foe].forEach((squad, index) => {
    const path = paths[index];
    if (!path) return;
    halt(squad);
    if (squad.pursuing) stopPursuit(game, squad);
    if (path.length > 0) Object.assign(squad, { path, state: 'pushed' });
  });
}

// ---------------------------------------------------------------- experience, alignment and charisma

export const expFor = (content, gap) => content.rules.exp.byGap[clamp(gap, -5, 4)];

/** Charisma for a killing blow, by enemy level less own level. */
export const charismaFor = (gap) => clamp((gap + 2) * 2, -8, 8);

/** Alignment for a killing blow: the level gap, and how far the killer stands from what the victim's kind is. */
export function alignmentFor(gap, own, theirs) {
  const apart = own - theirs;
  const step = apart >= 30 ? 3 : apart >= 20 ? 2 : apart >= 10 ? 1 : apart >= 0 ? 0 : apart >= -10 ? -1 : apart >= -20 ? -2 : -3;
  return { amount: gap + step, step };
}

/** What a battle taught the player's side. Returns experience by unit id. */
function reward(content, game, battle) {
  const { result, input } = battle;
  const gained = {};
  const give = (unit, amount) => {
    if (unit.dead) return;
    gained[unit.id] = (gained[unit.id] ?? 0) + amount;
    gainExp(content, game, unit, amount);
  };
  const own = input.left.units;
  for (const { victim, killer, card } of battle.kills) {
    if (battle.fighters[victim].side !== 'right') continue;
    const fallen = dataOf(battle, victim);
    game.stats.kills++;
    if (card) {
      const main = game.units[game.leaderId];
      give(main, expFor(content, fallen.level - main.level));
      continue;
    }
    for (const { id, level } of own) give(game.units[id], expFor(content, fallen.level - level));
    const unit = game.units[killer];
    if (!unit) continue; // One of their own, charmed.
    unit.kills++;
    const gap = fallen.level - dataOf(battle, killer).level;
    const theirs = content.classes[fallen.class].base.ali;
    const { amount, step } = alignmentFor(gap, unit.stats.ali, theirs);
    changeCharacter(content, game, unit, 'ali', amount, { cause: 'kill', parts: { gap, step } });
    changeCharacter(content, game, unit, 'cha', charismaFor(gap), { cause: 'kill', parts: { gap } });
  }
  for (const { id } of own) {
    give(game.units[id], content.rules.exp.battle);
    if (result.reason === 'retreat' && !game.units[id].dead) changeCharacter(content, game, game.units[id], 'cha', -1, { cause: 'fled' });
  }
  return gained;
}

