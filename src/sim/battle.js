// A battle between two squads, from its input alone. Rules: docs/GDD.md section 3.

import { createRng, pick, randomInt } from '../core/rng.js';
import { rowsOf } from './units.js';

const other = (side) => (side === 'left' ? 'right' : 'left');
const log = (battle, event) => void battle.log.push(event);
const isMagic = ({ type }) => ['magic', 'drain', 'stun', 'charm'].includes(type);

/** @param {import('../core/types.js').BattleInput} input @returns {import('../core/types.js').BattleState} */
export function createBattle(content, input) {
  const fighters = {};
  for (const side of ['left', 'right']) {
    for (const unit of input[side].units) {
      fighters[unit.id] = {
        side, row: unit.row, col: unit.col, hp: unit.hp, dead: false, away: false, actionsLeft: unit.actions[unit.row], done: 0, statuses: [],
      };
    }
  }
  return {
    input,
    rng: createRng(input.seed),
    tactics: { left: input.left.tactic, right: input.right.tactic },
    fighters,
    order: [],
    round: 0,
    rounds: Math.max(...Object.values(fighters).map(({ actionsLeft }) => actionsLeft)),
    damage: { left: 0, right: 0 },
    defence: { left: 100, right: 100 },
    agility: { left: 0, right: 0 },
    ward: { left: false, right: false },
    persuaded: false,
    kills: [],
    bitten: {},
    log: [],
    result: null,
  };
}

export function resolveBattle(content, input) {
  const battle = createBattle(content, input);
  while (stepBattle(content, battle));
  return battle;
}

// ---------------------------------------------------------------- reading

/** A unit's numbers. They never change in a battle; what does change is in its Fighter. */
export function dataOf(battle, id) {
  const { side } = battle.fighters[id];
  return battle.input[side].units.find((unit) => unit.id === id);
}

const isPresent = (fighter) => !fighter.dead && !fighter.away;
const present = (battle, side) => Object.keys(battle.fighters).filter((id) => battle.fighters[id].side === side && isPresent(battle.fighters[id]));
const isUndead = (content, battle, id) => Boolean(content.classes[dataOf(battle, id).class].undead);
const isIdle = ({ statuses }) => ['stun', 'sleep', 'petrify'].some((status) => statuses.includes(status));
const canAct = (fighter) => isPresent(fighter) && fighter.actionsLeft > 0 && !isIdle(fighter);
/** The side a unit fights for: the other one while it is charmed. */
const causeOf = (battle, id) => {
  const { side, statuses } = battle.fighters[id];
  return statuses.includes('charm') ? other(side) : side;
};
const agilityOf = (battle, id) => dataOf(battle, id).stats.agi + battle.agility[battle.fighters[id].side];
/** How far a unit's heart is from the hour, 0 to 100. */
const strangeness = (battle, id) => Math.abs(dataOf(battle, id).stats.ali - battle.input.light);

// ---------------------------------------------------------------- one turn

/** Lets the next unit act. False when the battle is over. */
export function stepBattle(content, battle) {
  if (battle.result) return false;
  for (;;) {
    while (battle.order.length > 0) {
      const id = battle.order.shift();
      if (!canAct(battle.fighters[id])) continue;
      act(content, battle, id);
      settle(battle);
      return battle.result === null;
    }
    if (battle.round >= battle.rounds || !Object.values(battle.fighters).some(canAct)) {
      endByDamage(battle);
      return false;
    }
    startRound(battle);
  }
}

function startRound(battle) {
  battle.round++;
  const rolls = {};
  for (const id of [...present(battle, 'left'), ...present(battle, 'right')]) {
    const { stats, move } = dataOf(battle, id);
    rolls[id] = agilityOf(battle, id) + stats.luk / 2 + move + randomInt(battle.rng, 3, 10);
  }
  battle.order = Object.keys(rolls).sort((a, b) => rolls[b] - rolls[a]);
  log(battle, { type: 'round', round: battle.round });
}

function act(content, battle, id) {
  const fighter = battle.fighters[id];
  const action = nextAction(content, battle, id);
  fighter.actionsLeft--;
  fighter.done++;
  const { type, targets } = aim(content, battle, id, action);
  if (targets.length === 0) return log(battle, { type: 'skip', unitId: id, reason: 'no_target' });
  log(battle, { type: 'turn', unitId: id, actionId: action.id, targets, actionsLeft: fighter.actionsLeft });
  const element = elementOf(battle, id, action, targets[0]);
  for (const target of targets) {
    if (battle.result) return;
    if (type === 'mend') mend(battle, id, target);
    else if (type === 'kiss') setStatus(battle, target, 'kissed', true);
    else strike(content, battle, id, target, action, element);
    const partner = action.joint && partnerOf(battle, id);
    if (partner && isPresent(battle.fighters[target])) strike(content, battle, partner, target, action, elementOf(battle, partner, action, target));
    settle(battle);
  }
}

/** Most do the same thing every time. Those with `turns` do one thing after another, or one of several at random. */
function nextAction(content, battle, id) {
  const { row, done } = battle.fighters[id];
  const { action, turns } = rowsOf(content, dataOf(battle, id))[row];
  if (!turns) return content.actions[action];
  const possible = turns[done % turns.length].filter((one) => isPossible(content, battle, id, content.actions[one]));
  return content.actions[possible.length > 0 ? pick(battle.rng, possible) : action];
}

function isPossible(content, battle, id, action) {
  if (action.joint) return Boolean(partnerOf(battle, id));
  return !action.death || present(battle, other(causeOf(battle, id))).some((foe) => isDoomed(battle, foe));
}

/** Another of the same kind who can still lift a hand for the same side. */
const partnerOf = (battle, id) => present(battle, battle.fighters[id].side).find((one) => one !== id
  && dataOf(battle, one).class === dataOf(battle, id).class && !isIdle(battle.fighters[one]) && causeOf(battle, one) === causeOf(battle, id));

/** Whom an action goes for. Best lets healers tend allies even when undead are present. */
function aim(content, battle, id, action) {
  const cause = causeOf(battle, id);
  const friends = present(battle, cause);
  const foes = present(battle, other(cause)).filter((foe) => foe !== id);
  const tactic = battle.tactics[battle.fighters[id].side];
  const first = (list) => (action.all ? list : list.slice(0, 1));
  if (action.type === 'none') return { targets: [] };
  if (action.type === 'heal') {
    const undead = foes.filter((foe) => isUndead(content, battle, foe));
    if (tactic !== 'best' && undead.length > 0) return { type: 'heal', targets: first(rank(content, battle, id, undead, tactic, action)) };
    const share = (friend) => battle.fighters[friend].hp / dataOf(battle, friend).stats.hp;
    const hurt = friends.filter((friend) => !isUndead(content, battle, friend) && share(friend) < 1).sort((a, b) => share(a) - share(b));
    return { type: 'mend', targets: first(hurt) };
  }
  if (action.type === 'kiss') {
    const worth = (friend) => battle.fighters[friend].actionsLeft * dataOf(battle, friend).stats.str;
    const waiting = friends.filter((friend) => friend !== id && canAct(battle.fighters[friend]) && !battle.fighters[friend].statuses.includes('kissed'));
    return { type: 'kiss', targets: waiting.sort((a, b) => worth(b) - worth(a)).slice(0, 1) };
  }
  const near = ['blow', 'halve', 'petrify'].includes(action.type) ? withinReach(content, battle, id, foes) : foes;
  return { type: 'attack', targets: first(rank(content, battle, id, near, tactic, action)) };
}

/** Where a unit stands from left to right, seen by its own squad; a large one stands between two columns. */
const placeOf = (content, battle, id) => battle.fighters[id].col + (content.classes[dataOf(battle, id).class].size === 'L' ? 0.5 : 0);

/** Blows land on the front row. With one man left there, on the far side, the one straight ahead in the back is open too. */
export function withinReach(content, battle, id, foes) {
  const front = foes.filter((foe) => battle.fighters[foe].row === 0);
  if (front.length === 0) return foes;
  if (front.length > 1) return front;
  const facing = battle.fighters[id].side !== battle.fighters[foes[0]].side;
  const own = placeOf(content, battle, id);
  const gap = (foe) => Math.abs((facing ? 2 - placeOf(content, battle, foe) : placeOf(content, battle, foe)) - own);
  if (gap(front[0]) <= 1) return front;
  return [...front, ...foes.filter((foe) => battle.fighters[foe].row === 1 && gap(foe) < 1)];
}

/** Foes in the order a tactic wants them. Those the action cannot harm come last. */
function rank(content, battle, attacker, foes, tactic, action) {
  const { fighters } = battle;
  const threat = (id) => {
    const { str, int } = dataOf(battle, id).stats;
    return (fighters[id].statuses.some((status) => status !== 'kissed') ? 0 : 1000) + Math.max(str, int) * (1 + fighters[id].actionsLeft);
  };
  const leads = (id) => (id === battle.input[fighters[id].side].leaderId ? 1 : 0);
  const value = {
    best: threat,
    strong: (id) => fighters[id].hp,
    weak: (id) => -fighters[id].hp,
    leader: (id) => leads(id) * 1e6 + threat(id),
  }[tactic];
  const harmless = (id) => {
    if (action.death) return isDoomed(battle, id) ? 0 : 1;
    return isUndead(content, battle, id) && !canHurtUndead(action, elementOf(battle, attacker, action, id)) ? 1 : 0;
  };
  return [...foes].sort((a, b) => harmless(a) - harmless(b) || value(b) - value(a));
}

const canHurtUndead = ({ type }, element) => element === 'holy' || ['heal', 'halve', 'petrify'].includes(type);

/** The weapon's element for blows, strikes and arrows; else the first target's weakest element. */
function elementOf(battle, id, action, target) {
  const { arms } = dataOf(battle, id);
  if (arms && (['blow', 'strike'].includes(action.type) || action.id === 'arrow')) return arms;
  const { resist } = dataOf(battle, target);
  return action.elements.reduce((best, element) => (resist[element] < resist[best] ? element : best));
}

// ---------------------------------------------------------------- the formulas

const HIT = [[-49, 40], [-33, 50], [-17, 60], [-1, 70], [15, 80], [31, 90]];
const HARDER = { halve: 10, petrify: 30, stun: 40, charm: 40 };

/** Percent chance for a difference of speeds, capped before harder-effect penalties. */
export function hitChance(difference, type) {
  const base = HIT.find(([up]) => Math.floor(difference) <= up)?.[1] ?? 100;
  return base - (HARDER[type] ?? 0);
}

function doesHit(battle, id, target, action) {
  const attacker = dataOf(battle, id);
  const defender = dataOf(battle, target);
  const hard = HARDER[action.type] !== undefined;
  const roll = (unit, unitId) => (isMagic(action) ? unit.stats.int : agilityOf(battle, unitId)) + unit.stats.luk / 2
    + (hard ? randomInt(battle.rng, 3, 10) : unit.move + randomInt(battle.rng, 0, 7));
  const friendly = battle.fighters[id].side === battle.fighters[target].side ? 10 : 0;
  const difference = roll(attacker, id) - roll(defender, target) - friendly;
  return randomInt(battle.rng, 0, 99) < hitChance(difference, action.type);
}

const TACTIC = { weak: 4, strong: -4, best: 0, leader: 0 };

/**
 * What a blow does, before the target's hit points limit it. `raw` is the attack before anything is absorbed.
 * @param {{power: number, move: number, time: number, tactic: string, roll: number, bonus: number}} attack
 * @param {{power: number, move: number, time: number, tactic: string, roll: number, resist: number, defence: number}} guard defence: percent of the usual
 */
export function damageOf(attack, guard) {
  const raw = attack.power / 2 + 2 * attack.move - attack.time / 5 + TACTIC[attack.tactic] + attack.roll + attack.bonus;
  const absorbed = ((guard.power / 2 + 2 * guard.move - guard.time / 5 + guard.roll) * guard.resist * guard.defence) / 10000 - TACTIC[guard.tactic];
  return { raw, amount: Math.max(1, Math.floor(raw - absorbed)) };
}

/** @param {number} [power] of a healer: its INT, ALI, distance from the hour and a roll of 0 to 7 */
export const healingOf = (int, ali, time, roll) => Math.max(1, Math.floor((int + ali / 2 - time / 4 + roll) / 4));

function strike(content, battle, id, target, action, element) {
  const { fighters, rng } = battle;
  const miss = (reason) => log(battle, { type: 'miss', source: id, target, reason });
  if (isMagic(action) && battle.ward[fighters[target].side]) return miss('warded');
  const undead = isUndead(content, battle, target);
  if (undead && !canHurtUndead(action, element)) return miss('undead');
  if (!doesHit(battle, id, target, action)) return miss('dodged');
  if (action.type === 'stun' || action.type === 'charm') return setStatus(battle, target, action.type, true);
  if (undead) {
    // It stands or falls. Stone is the one thing that only stops it.
    return action.type === 'petrify' ? setStatus(battle, target, 'petrify', true) : hurt(battle, id, target, 1, element);
  }
  if (action.death) return hurt(battle, id, target, fighters[target].hp, element);
  if (action.type === 'halve') return hurt(battle, id, target, Math.floor(fighters[target].hp / 2), element);

  const stat = isMagic(action) ? 'int' : 'str';
  const attacker = dataOf(battle, id);
  const defender = dataOf(battle, target);
  const { raw, amount } = damageOf({
    power: attacker.stats[stat], move: attacker.move, time: strangeness(battle, id), tactic: battle.tactics[fighters[id].side],
    roll: randomInt(rng, 1, 8), bonus: fighters[id].statuses.includes('kissed') ? content.rules.battle.kiss : 0,
  }, {
    power: defender.stats[stat], move: defender.move, time: strangeness(battle, target), tactic: battle.tactics[fighters[target].side],
    roll: randomInt(rng, 3, 10), resist: defender.resist[element], defence: battle.defence[fighters[target].side],
  });
  const before = fighters[target].hp;
  hurt(battle, id, target, action.type === 'strike' ? Math.floor(amount * 1.5) : amount, element);
  const done = before - fighters[target].hp;
  if (action.type === 'strike') recoil(battle, id, Math.floor(raw / 2));
  if (action.type === 'drain') restore(battle, id, id, done);
  if (fighters[target].dead) return;
  if (action.type === 'petrify') setStatus(battle, target, 'petrify', true);
  if (content.classes[attacker.class].bites && defender.class === 'fighter' && randomInt(rng, 1, 8) === 1) {
    battle.bitten[target] = attacker.class;
    log(battle, { type: 'bitten', target });
  }
}

/** Recoil can kill its user, and counts as neither enemy damage nor a card kill. */
function recoil(battle, id, amount) {
  const fighter = battle.fighters[id];
  if (isUndeadData(battle, id)) return;
  const paid = Math.min(Math.max(0, amount), fighter.hp);
  fighter.hp -= paid;
  log(battle, { type: 'recoil', unitId: id, amount: paid, hpAfter: fighter.hp });
  if (fighter.hp === 0) kill(battle, id, id);
}
const isUndeadData = (battle, id) => dataOf(battle, id).stats.hp === 0;

function mend(battle, id, target) {
  const { int, ali } = dataOf(battle, id).stats;
  restore(battle, id, target, healingOf(int, ali, strangeness(battle, id), randomInt(battle.rng, 0, 7)));
}

function restore(battle, source, target, amount) {
  const fighter = battle.fighters[target];
  const healed = Math.min(amount, dataOf(battle, target).stats.hp - fighter.hp);
  if (healed <= 0) return;
  fighter.hp += healed;
  log(battle, { type: 'heal', source, target, amount: healed, hpAfter: fighter.hp });
}

function setStatus(battle, target, status, on) {
  const fighter = battle.fighters[target];
  if (fighter.statuses.includes(status) === on) return;
  fighter.statuses = on ? [...fighter.statuses, status] : fighter.statuses.filter((entry) => entry !== status);
  log(battle, { type: 'status', target, status, on });
}

const WAKE = [[-48, 10], [-32, 20], [0, 30], [48, 40]];

/** Percent chance that a blow brings a stunned unit round. */
export const wakeChance = (value) => WAKE.find(([up]) => value <= up)?.[1] ?? 50;

/** Takes hit points off. `source` null is a card, which counts for nobody's victory. */
function hurt(battle, source, target, amount, element) {
  const fighter = battle.fighters[target];
  const undead = isUndeadData(battle, target);
  const done = undead ? 1 : Math.min(amount, fighter.hp);
  fighter.hp = undead ? 0 : fighter.hp - done;
  if (source !== null) battle.damage[other(fighter.side)] += done;
  log(battle, { type: 'hit', source, target, amount: done, element, hpAfter: fighter.hp });
  if (fighter.hp <= 0) return kill(battle, source, target);
  if (done === 0) return;
  if (fighter.statuses.includes('sleep')) setStatus(battle, target, 'sleep', false);
  if (fighter.statuses.includes('stun')) {
    const { str, luk } = dataOf(battle, target).stats;
    const value = str + luk / 2 - strangeness(battle, target) + randomInt(battle.rng, 3, 10);
    if (randomInt(battle.rng, 0, 99) < wakeChance(value)) setStatus(battle, target, 'stun', false);
  }
}

function kill(battle, source, target) {
  const fighter = battle.fighters[target];
  Object.assign(fighter, { hp: 0, dead: true, statuses: [] });
  battle.kills.push({ victim: target, killer: source, card: source === null });
  log(battle, { type: 'death', unitId: target, killer: source });
}

// ---------------------------------------------------------------- the end

/** Ends the battle after an action and its recoil if a vital leader or a whole side has fallen. */
function settle(battle) {
  if (battle.result) return;
  // Finish the blow and its recoil before taking the result snapshot. The main leader's fall loses even a mutual finishing blow.
  for (const side of ['left', 'right']) {
    const { vital } = battle.input[side];
    if (vital && battle.fighters[vital].dead) return end(battle, other(side), 'leader_fallen');
  }
  for (const side of ['right', 'left']) {
    if (present(battle, side).length > 0) continue;
    const wiped = battle.input[side].units.every(({ id }) => battle.fighters[id].dead);
    if (wiped) return end(battle, other(side), 'wiped_out');
    return endByDamage(battle);
  }
}

/** The side that did more wins, but a boss who is still standing is never beaten. */
function endByDamage(battle) {
  const { input, damage } = battle;
  if (input.right.boss || input.left.boss) return end(battle, input.right.boss ? 'right' : 'left', 'boss_stands');
  end(battle, damage.left === damage.right ? 'draw' : damage.left > damage.right ? 'left' : 'right', 'damage');
}

function end(battle, winner, reason) {
  const ids = Object.keys(battle.fighters);
  battle.result = {
    winner, reason, damage: { ...battle.damage },
    dead: ids.filter((id) => battle.fighters[id].dead),
    hp: Object.fromEntries(ids.map((id) => [id, battle.fighters[id].hp])),
  };
  log(battle, { type: 'end', result: battle.result });
}

// ---------------------------------------------------------------- what the player can do

export function changeTactic(battle, side, tactic) {
  battle.tactics[side] = tactic;
  log(battle, { type: 'tactic', side, tactic });
}

export const retreatFrom = (battle, side) => end(battle, other(side), 'retreat');

/** @param {number} percent chance, see `persuasion` in contact.js */
export function persuade(battle, target, percent) {
  battle.persuaded = true;
  const success = randomInt(battle.rng, 0, 99) < percent;
  log(battle, { type: 'persuade', target, percent, success });
  if (success) end(battle, 'left', 'joined');
}

/** Whether a card would do nothing at all in this battle, so that nobody wastes one. */
export function isCardUseless(content, battle, side, cardId) {
  const { battle: effect } = content.cards[cardId];
  const foes = present(battle, other(side));
  const friends = present(battle, side);
  const { fighters } = battle;
  const common = foes.filter((id) => !dataOf(battle, id).unique);
  switch (effect.type) {
    case 'attack': return !foes.some((id) => isTouched(content, battle, id, effect));
    case 'heal': return !friends.some((id) => fighters[id].hp < dataOf(battle, id).stats.hp);
    case 'status': return !common.some((id) => !fighters[id].statuses.includes(effect.status));
    case 'dismiss': case 'swap': return battle.input[other(side)].boss;
    case 'death': return !common.some((id) => isDoomed(battle, id));
    case 'cure': return !friends.some((id) => fighters[id].statuses.some((status) => status !== 'kissed'));
    case 'sun': return ![...common, ...friends].some((id) => sunHarms(content, battle, id));
    case 'ward': return battle.ward[side];
    case 'scatter': return foes.length < 2 || !foes.includes(battle.input[other(side)].leaderId);
    default: return false;
  }
}

const isDoomed = (battle, id) => !isUndeadData(battle, id) && battle.fighters[id].hp * 2 <= dataOf(battle, id).stats.hp;
const sunHarms = (content, battle, id) => !dataOf(battle, id).unique && (isUndead(content, battle, id) || sunlight(dataOf(battle, id).stats.ali, 7) > 0);
/** Damage of the Sun card. */
export const sunlight = (ali, roll) => Math.max(0, Math.floor((100 - ali) ** 2 / 50 - 20 + roll));

/** The undead feel only holy cards, and an earthquake only those who stand on the ground. */
function isTouched(content, battle, id, { element, ground }) {
  if (isUndead(content, battle, id) && element !== 'holy') return false;
  return !ground || !['high_sky', 'low_sky'].includes(content.classes[dataOf(battle, id).class].move);
}

export function playCard(content, battle, side, cardId) {
  const { battle: effect } = content.cards[cardId];
  const { fighters, input, rng } = battle;
  const foeSide = other(side);
  const foes = present(battle, foeSide);
  const friends = present(battle, side);
  log(battle, { type: 'card', cardId });
  const each = (ids, change) => {
    for (const id of ids) {
      if (battle.result) return;
      if (!fighters[id].dead) {
        change(id);
        settle(battle);
      }
    }
  };
  const common = foes.filter((id) => !dataOf(battle, id).unique);
  switch (effect.type) {
    case 'attack': each(foes, (id) => {
      if (!isTouched(content, battle, id, effect)) return;
      const { stats, resist } = dataOf(battle, id);
      const raw = (input[side].caster[effect.stat] * content.rules.battle.cardPower) / 100 + randomInt(rng, 1, 8);
      const absorbed = ((stats[effect.stat] / 2 + randomInt(rng, 3, 10)) * resist[effect.element] * battle.defence[foeSide]) / 10000;
      hurt(battle, null, id, Math.max(1, Math.floor(raw - absorbed)), effect.element);
    }); break;
    case 'heal': each(friends, (id) => restore(battle, null, id, effect.amount === 'full' ? Infinity : effect.amount)); break;
    case 'action':
      battle.rounds++;
      each(friends, (id) => void fighters[id].actionsLeft++);
      break;
    case 'status': each(common, (id) => setStatus(battle, id, effect.status, true)); break;
    case 'defence': {
      const at = effect.side === 'own' ? side : foeSide;
      battle.defence[at] = Math.max(0, Math.round((battle.defence[at] * (100 + effect.percent)) / 100));
      break;
    }
    case 'dismiss': end(battle, side, 'card'); break;
    case 'death': each(common, (id) => { if (isDoomed(battle, id)) hurt(battle, null, id, 999, 'dark'); }); break;
    case 'cure': each(friends, (id) => {
      for (const status of fighters[id].statuses) if (status !== 'kissed') setStatus(battle, id, status, false);
    }); break;
    case 'agility': battle.agility[side] += effect.amount; break;
    case 'swap': each(foes, (id) => {
      const fighter = fighters[id];
      const spent = dataOf(battle, id).actions[fighter.row] - fighter.actionsLeft;
      fighter.row = 1 - fighter.row;
      // It keeps what it has done, and has what its new row leaves it.
      fighter.actionsLeft = Math.max(0, dataOf(battle, id).actions[fighter.row] - spent);
      battle.rounds = Math.max(battle.rounds, battle.round + fighter.actionsLeft);
      log(battle, { type: 'moved', unitId: id, row: fighter.row, col: fighter.col });
    }); break;
    case 'sun': each([...foes, ...friends], (id) => {
      if (!sunHarms(content, battle, id)) return;
      const amount = isUndead(content, battle, id) ? 1 : sunlight(dataOf(battle, id).stats.ali, randomInt(rng, 0, 7));
      if (amount > 0) hurt(battle, null, id, amount, 'holy');
    }); break;
    case 'ward': battle.ward[side] = true; break;
    case 'scatter': each(foes, (id) => {
      if (id === input[foeSide].leaderId) return;
      fighters[id].away = true;
      log(battle, { type: 'away', unitId: id });
    }); break;
    default: throw new Error(`Unknown card effect: ${effect.type}`);
  }
  settle(battle);
}
