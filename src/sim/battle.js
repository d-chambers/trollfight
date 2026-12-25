// Automatic squad battles. Self-contained: needs only content and a BattleInput. Rules: docs/GDD.md.

import { chance, createRng, pick, random } from '../core/rng.js';
import { clamp } from './state.js';

const ROWS = [0, 1, 2];
const PHYSICAL = ['melee', 'ranged'];
const other = (side) => (side === 'left' ? 'right' : 'left');

// ---------------------------------------------------------------- lookups

/** Joins each fixed input unit, its class and its changing fighter into one view. */
function viewOf(content, battle) {
  const all = {};
  const teams = {};
  for (const side of ['left', 'right']) {
    // In order of id, so that no choice depends on how the squad was put together.
    const units = [...battle.input[side].units].sort((a, b) => (a.id < b.id ? -1 : 1));
    teams[side] = units.map((unit) => {
      const kind = content.classes[unit.class];
      all[unit.id] = {
        id: unit.id,
        side,
        unit,
        kind,
        fighter: battle.fighters[unit.id],
        leads: battle.input[side].leaderId === unit.id,
        can: (ability) => kind.abilities.includes(ability),
        is: (tag) => kind.tags.includes(tag),
      };
      return all[unit.id];
    });
  }
  const fell = { left: hasLeaderFallen(battle, 'left'), right: hasLeaderFallen(battle, 'right') };
  return {
    get: (id) => all[id],
    team: (side) => teams[side],
    living: (side) => teams[side].filter((one) => one.fighter.hp > 0),
    isLed: (side) => !fell[side] && teams[side].some((one) => one.leads && one.fighter.hp > 0),
  };
}

/** True once a side's leader has gone down in this battle, even if somebody has raised them since. */
export const hasLeaderFallen = (battle, side) =>
  battle.log.some((event) => event.type === 'death' && event.unitId === battle.input[side].leaderId);

const columnsOf = (one) => (one.kind.size === 2 ? [one.fighter.col, one.fighter.col + 1] : [one.fighter.col]);
const hasStatus = (one, status) => one.fighter.statuses.some((entry) => entry.status === status);
const statOf = (one, stat) => Math.max(0, one.unit.stats[stat] * (1 + (one.fighter.percent[stat] ?? 0) / 100));
const actionOf = (content, one) => content.actions[one.unit.rows[one.fighter.row].action];

function attackStat(one, kind) {
  if (kind === 'melee') return statOf(one, 'str');
  if (kind === 'ranged') return (statOf(one, 'str') + statOf(one, 'dex')) / 2;
  return statOf(one, 'int');
}

/** A living squadmate ahead in the same column covers a unit from melee. */
const isCovered = (target, team) =>
  team.some((mate) => mate !== target && mate.fighter.row < target.fighter.row
    && columnsOf(mate).some((col) => columnsOf(target).includes(col)));

const log = (battle, event) => void battle.log.push(event);

// ---------------------------------------------------------------- creation and rounds

/**
 * @param {import('../core/types.js').Content} content
 * @param {import('../core/types.js').BattleInput} input
 * @returns {import('../core/types.js').BattleState}
 */
export function createBattle(content, input) {
  const fighters = {};
  for (const side of ['left', 'right']) {
    for (const unit of input[side].units) {
      fighters[unit.id] = {
        side,
        row: unit.row,
        col: unit.col,
        hp: unit.hp,
        actionsLeft: unit.hp > 0 ? unit.rows[unit.row].count : 0,
        statuses: [],
        percent: {},
        raised: false,
        raiseUsed: false,
        burned: false,
      };
    }
  }
  const battle = {
    input,
    rng: createRng(input.seed),
    tactics: { left: input.left.tactic, right: input.right.tactic },
    fighters,
    order: [],
    round: 0,
    turns: 0,
    damage: { left: 0, right: 0 },
    cardsPlayed: [],
    swapEnds: null,
    log: [],
    result: null,
  };
  settle(content, battle);
  return battle;
}

/** Fills `order` for the next round, or leaves it empty when nobody can act any more. */
function nextRound(content, battle) {
  const { rounds, orderSpread } = content.rules.battle;
  if (battle.round >= rounds) return;
  const view = viewOf(content, battle);
  const ready = [...view.living('left'), ...view.living('right')].filter((one) => one.fighter.actionsLeft > 0);
  if (ready.length === 0) return;
  if (battle.round > 0) expireStatuses(battle);
  battle.round++;
  log(battle, { type: 'round', round: battle.round });
  if (battle.swapEnds === battle.round) {
    for (const side of ['left', 'right']) {
      for (const one of view.team(side)) if (one.fighter.row !== one.unit.row) moveToRow(battle, one, one.unit.row);
    }
  }
  battle.order = ready
    .map((one) => ({ id: one.id, speed: statOf(one, 'agi') + random(battle.rng) * orderSpread }))
    .sort((a, b) => b.speed - a.speed || (a.id < b.id ? -1 : 1))
    .map(({ id }) => id);
}

function moveToRow(battle, one, row) {
  one.fighter.row = row;
  log(battle, { type: 'moved', unitId: one.id, row, col: one.fighter.col });
}

function expireStatuses(battle) {
  for (const [id, fighter] of Object.entries(battle.fighters)) {
    for (const entry of fighter.statuses) {
      entry.rounds--;
      if (entry.rounds <= 0) log(battle, { type: 'status', target: id, status: entry.status, on: false });
    }
    fighter.statuses = fighter.statuses.filter((entry) => entry.rounds > 0);
  }
}

// ---------------------------------------------------------------- estimates

/** Damage before the random spread, percent chance to hit, and the element used. */
function estimate(content, battle, view, source, target, action) {
  const rules = content.rules.battle;
  const physical = PHYSICAL.includes(action.kind);
  const raw = (attackStat(source, action.kind) * action.power) / 100;
  const guard = statOf(target, physical ? 'vit' : 'men');
  const element = blowElement(source.unit.element, action, source.can('channel'));
  let damage = raw <= 0 ? 0 : (rules.damageScale * raw * raw) / (raw + guard);
  damage *= 1 - (target.unit.resist[element] ?? 0) / 100;
  if (target.side !== battle.input.attacker) damage *= 1 - (battle.input.defence ?? content.terrain[battle.input.terrain].defence) / 100;
  const mates = view.living(source.side);
  const led = view.isLed(source.side);
  if (!led) damage *= source.can('zeal') ? rules.zealDamage : rules.leaderlessDamage;
  if (source.is('beast') && mates.some((mate) => mate.can('beast_friend'))) damage *= rules.friendDamage;
  if (source.is('construct') && mates.some((mate) => mate.can('doll_friend'))) damage *= rules.friendDamage;
  if (source.can('rage') && source.fighter.hp < source.unit.stats.hp / 2) damage *= rules.rageDamage;
  if (hasStatus(source, 'weaken')) damage *= rules.weakenDealt;
  if (hasStatus(target, 'weaken')) damage *= rules.weakenTaken;
  if (hasStatus(source, 'inspired')) damage *= rules.inspiredDamage;
  if (hasStatus(target, 'shielded')) damage *= rules.shieldedDamage;
  let hit = 100;
  if (!hasStatus(target, 'sleep') && !hasStatus(target, 'stun')) {
    hit = action.accuracy + (physical
      ? (statOf(source, 'dex') - statOf(target, 'agi')) * rules.physicalHit
      : (statOf(source, 'int') - statOf(target, 'int')) * rules.magicHit);
  }
  if (!led) hit -= rules.leaderlessAccuracy;
  if (battle.tactics[source.side] === 'leader' && action.area === 'one') hit -= rules.leaderTacticAccuracy;
  if (action.kind === 'melee' && isCovered(target, view.living(target.side))) {
    damage *= rules.coveredDamage;
    hit -= rules.coveredAccuracy;
  }
  return { damage: Math.max(0, damage), hit: clamp(hit, rules.minHit, rules.maxHit), element };
}

/** A weapon's element replaces plain physical damage, and the element of a channeller's magic. */
export function blowElement(own, action, channels) {
  if (own === 'physical') return action.element;
  return (PHYSICAL.includes(action.kind) ? action.element === 'physical' : channels) ? own : action.element;
}

function inArea(target, team, area, column) {
  if (area === 'all') return team;
  if (area === 'row') return team.filter((one) => one.fighter.row === target.fighter.row);
  if (area === 'column') return team.filter((one) => columnsOf(one).includes(column));
  return [target];
}

function threatOf(content, one) {
  const action = actionOf(content, one);
  return (attackStat(one, action.kind) * Math.max(action.power, 60) * one.unit.rows[one.fighter.row].count) / 100;
}

/** Chooses a target by tactic; returns everyone the action will reach. */
function chooseTargets(content, battle, view, source, action) {
  const foes = view.living(other(source.side));
  const tactic = battle.tactics[source.side];
  const total = (target, column) => inArea(target, foes, action.area, column).reduce((sum, one) => {
    const { damage, hit } = estimate(content, battle, view, source, one, action);
    return sum + (Math.min(damage, one.fighter.hp) * hit) / 100;
  }, 0);
  const score = (target, column) => {
    if (tactic === 'leader' && target.leads) return 1e6;
    if (tactic === 'leader' || tactic === 'best') return total(target, column);
    const { damage, hit } = estimate(content, battle, view, source, target, action);
    if (tactic === 'weak') return (-Math.ceil(target.fighter.hp / Math.max(damage, 1)) * 1000) / hit;
    return threatOf(content, target) * Math.min(1, (damage * hit) / 100 / target.fighter.hp);
  };
  let candidates = foes;
  if (action.kind === 'melee' && tactic === 'strong') {
    const open = foes.filter((one) => !isCovered(one, foes));
    if (open.length > 0) candidates = open;
  }
  let best = null;
  for (const target of candidates) {
    for (const column of action.area === 'column' ? columnsOf(target) : [target.fighter.col]) {
      const value = score(target, column);
      if (!best || value > best.value || (value === best.value && target.id < best.target.id)) best = { value, target, column };
    }
  }
  return best ? inArea(best.target, foes, action.area, best.column) : [];
}

// ---------------------------------------------------------------- outcomes

/** Removes hit points and scores them for the other side. A fallen unit keeps its actions in case it is raised. */
function hurt(battle, target, amount, { source = null, element, critical = false, minimum = 0 }) {
  const { fighter } = target;
  const dealt = Math.min(fighter.hp - minimum, Math.max(0, Math.round(amount)));
  if (dealt <= 0) return;
  fighter.hp -= dealt;
  battle.damage[other(target.side)] += dealt;
  log(battle, { type: 'hit', source, target: target.id, amount: dealt, element, critical, hpAfter: fighter.hp });
  setStatus(battle, target, 'sleep', 0);
  if (fighter.hp > 0) return;
  fighter.statuses = [];
  fighter.burned = element === 'fire' || element === 'light';
  log(battle, { type: 'death', unitId: target.id, killer: source });
}

function heal(battle, target, amount, source = null) {
  const { fighter, unit } = target;
  const healed = Math.min(unit.stats.hp - fighter.hp, Math.max(0, Math.round(amount)));
  if (healed <= 0) return 0;
  fighter.hp += healed;
  log(battle, { type: 'heal', source, target: target.id, amount: healed, hpAfter: fighter.hp });
  return healed;
}

/** Sets a status for a number of rounds; 0 removes it. */
function setStatus(battle, target, status, rounds) {
  const { fighter } = target;
  const had = hasStatus(target, status);
  fighter.statuses = fighter.statuses.filter((entry) => entry.status !== status);
  if (rounds > 0) fighter.statuses.push({ status, rounds });
  if (had !== rounds > 0) log(battle, { type: 'status', target: target.id, status, on: rounds > 0 });
}

function raise(battle, target, percent, sourceId) {
  const { fighter, unit } = target;
  fighter.hp = Math.max(1, Math.round((unit.stats.hp * percent) / 100));
  log(battle, { type: 'raise', source: sourceId, target: target.id, hpAfter: fighter.hp });
}

// ---------------------------------------------------------------- one turn

/**
 * One unit's turn. Returns false once the battle is over.
 * @param {import('../core/types.js').Content} content
 * @param {import('../core/types.js').BattleState} battle
 */
export function stepBattle(content, battle) {
  if (battle.result) return false;
  const view = viewOf(content, battle);
  takeTurn(content, battle, view, view.get(battle.order.shift()));
  settle(content, battle);
  return battle.result === null;
}

function takeTurn(content, battle, view, source) {
  const rules = content.rules.battle;
  const { fighter } = source;
  battle.turns++;
  fighter.actionsLeft--;
  if (hasStatus(source, 'poison')) {
    hurt(battle, source, (source.unit.stats.hp * rules.poisonPercent) / 100, { element: 'physical', minimum: 1 });
  }
  if (hasStatus(source, 'stun')) {
    log(battle, { type: 'skip', unitId: source.id, reason: 'stun' });
    setStatus(battle, source, 'stun', 0);
  } else if (hasStatus(source, 'sleep') && !chance(battle.rng, rules.wakeChance)) {
    log(battle, { type: 'skip', unitId: source.id, reason: 'sleep' });
  } else {
    setStatus(battle, source, 'sleep', 0);
    act(content, battle, view, source);
  }
}

function announce(battle, source, action, targets) {
  log(battle, {
    type: 'turn',
    unitId: source.id,
    actionId: action.id,
    targets: targets.map((one) => one.id),
    actionsLeft: source.fighter.actionsLeft,
  });
}

function act(content, battle, view, source) {
  const rules = content.rules.battle;
  let action = actionOf(content, source);
  if (hasStatus(source, 'charm')) return actCharmed(content, battle, view, source);
  if (action.kind === 'heal' && actHeal(rules, battle, view, source, action)) return;
  if (action.kind === 'raise' && actRaise(rules, battle, view, source, action)) return;
  if (action.kind === 'buff' && actBuff(rules, battle, view, source, action)) return;
  // A healer, raiser or drummer with nobody to help attacks instead.
  const idle = rules.idleActions[action.kind];
  if (idle) action = content.actions[idle];
  const targets = chooseTargets(content, battle, view, source, action);
  if (targets.length === 0) return void log(battle, { type: 'skip', unitId: source.id, reason: 'no_target' });
  announce(battle, source, action, targets);
  for (const target of targets) strike(content, battle, view, source, target, action);
}

/** A charmed unit hits one of its own, once. */
function actCharmed(content, battle, view, source) {
  setStatus(battle, source, 'charm', 0);
  const mates = view.living(source.side).filter((one) => one !== source);
  if (mates.length === 0) return void log(battle, { type: 'skip', unitId: source.id, reason: 'charm' });
  const target = pick(battle.rng, mates);
  const blow = { ...content.actions.cudgel, power: content.rules.battle.charmPower };
  announce(battle, source, blow, [target]);
  const { damage, element } = estimate(content, battle, view, source, target, blow);
  hurt(battle, target, Math.max(1, damage), { source: source.id, element });
}

function actHeal(rules, battle, view, source, action) {
  const mates = view.living(source.side);
  const share = (one) => one.fighter.hp / one.unit.stats.hp;
  const wounded = mates.filter((one) => share(one) < rules.healBelow / 100).sort((a, b) => share(a) - share(b));
  if (wounded.length === 0) return false;
  const targets = inArea(wounded[0], mates, action.area, wounded[0].fighter.col);
  announce(battle, source, action, targets);
  const flat = action.area === 'one' ? rules.healFlatOne : rules.healFlatMany;
  for (const target of targets) {
    const amount = ((statOf(source, 'int') * action.power) / 100) * (0.95 + random(battle.rng) * 0.1) + flat;
    battle.damage[source.side] += Math.round(heal(battle, target, amount, source.id) * rules.healScore);
  }
  return true;
}

function actRaise(rules, battle, view, source, action) {
  if (source.fighter.raiseUsed) return false;
  const fallen = view.team(source.side).find(({ fighter, kind, is }) =>
    fighter.hp === 0 && is('undead') && kind.size === 1 && !fighter.raised && !fighter.burned);
  if (!fallen) return false;
  announce(battle, source, action, [fallen]);
  source.fighter.raiseUsed = true;
  fallen.fighter.raised = true;
  raise(battle, fallen, rules.raisePercent, source.id);
  return true;
}

function actBuff(rules, battle, view, source, action) {
  const useful = (one) => one !== source && one.fighter.actionsLeft > 0 && !hasStatus(one, action.status);
  const mates = view.living(source.side).filter(useful);
  const row = ROWS.find((index) => mates.some((one) => one.fighter.row === index));
  if (row === undefined) return false;
  const targets = action.area === 'all' ? mates : mates.filter((one) => one.fighter.row === row);
  announce(battle, source, action, targets);
  for (const target of targets) setStatus(battle, target, action.status, rules.statusRounds[action.status]);
  return true;
}

function strike(content, battle, view, source, intended, action) {
  const rules = content.rules.battle;
  const physical = PHYSICAL.includes(action.kind);
  let target = intended;
  let scale = 1;
  if (action.area === 'one' && physical) {
    const guard = guardOf(view, intended);
    if (guard && chance(battle.rng, rules.guardChance)) {
      log(battle, { type: 'guard', unitId: guard.id, target: intended.id });
      target = guard;
      scale = rules.guardDamage;
    }
  }
  const { damage, hit, element } = estimate(content, battle, view, source, target, action);
  if (!chance(battle.rng, hit)) return void log(battle, { type: 'miss', source: source.id, target: target.id });
  let amount = damage * scale * (1 + (random(battle.rng) * 2 - 1) * rules.damageSpread);
  let critical = false;
  if (physical) {
    const odds = rules.critBase + Math.max(0, statOf(source, 'dex') - rules.critFrom) * rules.critPerDex;
    critical = chance(battle.rng, odds + (source.can('keen') ? rules.critKeen : 0));
    if (critical) amount *= rules.critDamage;
  }
  const immune = (target.unit.resist[element] ?? 0) >= 100;
  hurt(battle, target, immune ? 0 : Math.max(1, amount), { source: source.id, element, critical });
  if (target.fighter.hp === 0 || !action.status || target.can('unmoved')) return;
  let odds = action.statusChance + (statOf(source, 'int') - statOf(target, 'int')) * rules.statusPerInt;
  if (target.can('steadfast') || target.can('steady')) odds *= rules.steadyStatus;
  if (chance(battle.rng, clamp(odds, rules.minStatus, rules.maxStatus))) {
    setStatus(battle, target, action.status, rules.statusRounds[action.status]);
  }
}

/** An awake shield bearer beside a unit, or directly ahead of it, may take a blow for it. */
const guardOf = (view, target) => view.living(target.side).find((one) => {
  if (one === target || !one.can('shield_allies') || hasStatus(one, 'sleep') || hasStatus(one, 'stun')) return false;
  const gap = target.fighter.row - one.fighter.row;
  if (gap !== 0 && gap !== 1) return false;
  return columnsOf(one).some((a) => columnsOf(target).some((b) => Math.abs(a - b) <= (gap === 0 ? 1 : 0)));
});

// ---------------------------------------------------------------- the end

/** Drops units that cannot act, starts rounds, and ends the battle when it is time. */
function settle(content, battle) {
  if (battle.result) return;
  const view = viewOf(content, battle);
  if (view.living('left').length === 0 || view.living('right').length === 0) return finish(content, battle, 'wiped_out');
  if (battle.turns >= content.rules.maxTurns) return finish(content, battle, 'damage');
  const canAct = (id) => battle.fighters[id].hp > 0 && battle.fighters[id].actionsLeft > 0;
  battle.order = battle.order.filter(canAct);
  if (battle.order.length === 0) nextRound(content, battle);
  if (battle.order.length === 0) finish(content, battle, 'damage');
}

/** @param {'wiped_out'|'damage'|'retreat'|'card'} reason @param {'left'|'right'} [winner] */
function finish(content, battle, reason, winner) {
  const view = viewOf(content, battle);
  const { left, right } = battle.damage;
  if (reason === 'wiped_out') {
    winner = view.living('left').length > 0 ? 'left' : view.living('right').length > 0 ? 'right' : 'draw';
  }
  winner ??= left > right ? 'left' : right > left ? 'right' : 'draw';
  // The unquiet get up again if anyone on their side is still standing.
  const fell = new Set(battle.log.flatMap((event) => (event.type === 'death' ? [event.unitId] : [])));
  for (const side of ['left', 'right']) {
    if (view.living(side).length === 0) continue;
    for (const one of view.team(side)) {
      if (one.fighter.hp > 0 || !fell.has(one.id) || !one.can('unquiet') || one.fighter.burned) continue;
      raise(battle, one, content.rules.battle.unquietPercent, one.id);
    }
  }
  const kills = {};
  for (const event of battle.log) {
    if (event.type !== 'death' || !event.killer) continue;
    const victims = (kills[event.killer] ??= []);
    if (!victims.includes(event.unitId)) victims.push(event.unitId);
  }
  battle.order = [];
  battle.result = {
    winner,
    reason,
    damage: { left, right },
    dead: Object.keys(battle.fighters).filter((id) => battle.fighters[id].hp === 0),
    hp: Object.fromEntries(Object.entries(battle.fighters).map(([id, fighter]) => [id, fighter.hp])),
    kills,
    rounds: battle.round,
    idle: idleReasons(content, battle),
  };
  log(battle, { type: 'end', result: battle.result });
}

/**
 * Why each unit that did nothing useful in a finished battle did not: neither damage to the enemy, nor healing, cheering or raising.
 * @returns {Object<string, {reason: 'fell'|'asleep'|'stunned'|'charmed'|'missed'|'immune'|'cut_short', times: number}>}
 */
function idleReasons(content, battle) {
  const found = {};
  for (const [id, fighter] of Object.entries(battle.fighters)) {
    const turns = battle.log.filter((event) => event.type === 'turn' && event.unitId === id);
    const helped = turns.some((event) => ['heal', 'raise', 'buff'].includes(content.actions[event.actionId].kind));
    const hits = battle.log.filter((event) => event.type === 'hit' && event.source === id);
    if (helped || hits.some((event) => battle.fighters[event.target].side !== fighter.side)) continue;
    const misses = battle.log.filter((event) => event.type === 'miss' && event.source === id).length;
    const skipped = (reason) => battle.log.filter((event) => event.type === 'skip' && event.unitId === id && event.reason === reason).length;
    if (turns.length === 0 && fighter.actionsLeft === 0 && !battle.log.some((event) => event.unitId === id)) continue; // Never took part.
    // What cost it the most turns; the first of equals.
    const [reason, times] = [
      ['asleep', skipped('sleep')],
      ['stunned', skipped('stun')],
      ['charmed', skipped('charm') + hits.length],
      ['missed', misses],
      [battle.log.some((event) => event.type === 'death' && event.unitId === id) ? 'fell' : 'cut_short', fighter.actionsLeft],
    ].reduce((most, entry) => (entry[1] > most[1] ? entry : most), ['immune', 0]);
    found[id] = { reason, times: times || turns.length };
  }
  return found;
}

/** Runs a whole battle. */
export function resolveBattle(content, input) {
  const battle = createBattle(content, input);
  while (stepBattle(content, battle));
  return battle;
}

// ---------------------------------------------------------------- orders during a battle

export function changeTactic(battle, side, tactic) {
  battle.tactics[side] = tactic;
  log(battle, { type: 'tactic', side, tactic });
}

/** `side` gives up the field. */
export function retreatFrom(content, battle, side) {
  finish(content, battle, 'retreat', other(side));
}

/** Plays a tarot card for `side`. */
export function playCard(content, battle, side, cardId) {
  const rules = content.rules.battle;
  const { battle: effect } = content.cards[cardId];
  const view = viewOf(content, battle);
  battle.cardsPlayed.push(cardId);
  log(battle, { type: 'card', cardId });
  if (effect.type === 'end') return finish(content, battle, 'card');
  if (effect.type === 'swap') {
    for (const one of swappable(view.team(other(side)))) moveToRow(battle, one, 2 - one.fighter.row);
    battle.swapEnds = battle.round + rules.swapRounds;
    return settle(content, battle);
  }
  const targets = [
    ...(effect.target !== 'enemies' ? view.living(side) : []),
    ...(effect.target !== 'allies' ? view.living(other(side)) : []),
  ];
  const highest = battle.input[side].units.reduce((level, unit) => Math.max(level, unit.level), 0);
  const power = (effect.power ?? 0) + highest * rules.cardPerLevel;
  for (const target of targets) {
    if (effect.type === 'damage') {
      const base = (rules.damageScale * power * power) / (power + statOf(target, 'men'));
      hurt(battle, target, base * (1 - (target.unit.resist[effect.element] ?? 0) / 100), { element: effect.element });
    } else if (effect.type === 'heal') {
      battle.damage[target.side] += Math.round(heal(battle, target, power) * rules.healScore);
    } else if (effect.type === 'status') {
      const resists = target.can('steadfast') || target.can('steady') ? rules.steadyStatus : 1;
      const lands = target.side === side || (!target.can('unmoved') && chance(battle.rng, (effect.power ?? rules.cardStatusChance) * resists));
      if (lands) setStatus(battle, target, effect.status, rules.statusRounds[effect.status]);
    } else {
      const { percent } = target.fighter;
      for (const [stat, change] of Object.entries(effect.stats)) percent[stat] = (percent[stat] ?? 0) + change;
      log(battle, { type: 'stats', target: target.id, stats: { ...effect.stats } });
    }
  }
  settle(content, battle);
}

/** Units the `swap` card can turn round: not the unmoved, nor anyone who would land on somebody staying put. */
function swappable(team) {
  let moving = team.filter((one) => !one.can('unmoved'));
  for (;;) {
    const staying = team.filter((one) => !moving.includes(one));
    const free = moving.filter((one) => !staying.some((mate) =>
      mate.fighter.row === 2 - one.fighter.row && columnsOf(mate).some((col) => columnsOf(one).includes(col))));
    if (free.length === moving.length) return free;
    moving = free;
  }
}
