// Units: creation, levels, final stats, promotion, and joining or leaving the army. Rules: docs/GDD.md section 2.

import { chance, pick, randomInt } from '../core/rng.js';
import { changeItem, clamp, emit, isNight, clockOf, nextUnitId, squadHolding, squadOf, unitOf, characterUnit } from './state.js';
import { blowElement } from './battle.js';
import { rally } from './mapstate.js';

export const STATS = ['hp', 'str', 'vit', 'int', 'men', 'agi', 'dex'];
const VARIED = ['str', 'vit', 'int', 'agi', 'dex'];
export const TACTICS = ['best', 'strong', 'weak', 'leader'];

const classStats = (kind, level) => Object.fromEntries(
  STATS.map((stat) => [stat, Math.round(kind.base[stat] + kind.growth[stat] * (level - 1))]));

/**
 * Builds a unit from a MemberDef-like description. `rng` gives it the small personal differences of the player's
 * army and neutral recruits; enemies pass none.
 * @returns {import('../core/types.js').Unit}
 */
export function makeUnit(content, { id, class: classId, character: characterId, level, equip, palette, rng }) {
  const character = characterId ? content.characters[characterId] : undefined;
  const kind = content.classes[character?.class ?? classId];
  const unitLevel = level ?? character?.level ?? 1;
  const stats = classStats(kind, unitLevel);
  for (const [stat, extra] of Object.entries(character?.stats ?? {})) stats[stat] += extra;
  let { alignment, charisma } = kind;
  if (character) {
    alignment = character.alignment ?? alignment;
    charisma = character.charisma ?? charisma;
  } else if (rng) {
    const { rollSpread, traitSpread } = content.rules.unit;
    for (const stat of VARIED) stats[stat] += randomInt(rng, -rollSpread, rollSpread);
    alignment = clamp(alignment + randomInt(rng, -traitSpread, traitSpread), 0, 100);
    charisma = clamp(charisma + randomInt(rng, -traitSpread, traitSpread), 0, 100);
  }
  for (const stat of STATS) stats[stat] = Math.max(stat === 'hp' ? 1 : 0, stats[stat]);
  return {
    id,
    class: kind.id,
    name: character?.name ?? kind.name,
    character: character?.id ?? null,
    level: unitLevel,
    exp: 0,
    hp: stats.hp,
    stats,
    alignment,
    charisma,
    luck: character?.luck ?? 50,
    equip: { ...character?.equip, ...equip },
    palette: character?.palette ?? palette,
    kills: 0,
  };
}

/** What a unit does in each row; the player's own depends on the leader type. */
export function rowsOf(content, game, unit) {
  return unit.character === 'leader' ? content.leaders[game.leaderType].rows : content.classes[unit.class].rows;
}

export const canLead = (content, unit) =>
  content.characters[unit.character]?.canLead ?? content.classes[unit.class].canLead;

// ---------------------------------------------------------------- final numbers

/** Resistances after equipment, capped at immunity. */
function resistOf(content, unit) {
  const resist = { ...content.classes[unit.class].resist };
  for (const itemId of Object.values(unit.equip)) {
    for (const [element, percent] of Object.entries(content.items[itemId].resist ?? {})) {
      resist[element] = Math.min(100, (resist[element] ?? 0) + percent);
    }
  }
  return resist;
}

/** The element a unit's weapon, or a channeller's accessory, gives its blows. */
export function elementOf(content, unit) {
  const from = (slot) => content.items[unit.equip[slot]]?.element;
  const channels = content.classes[unit.class].abilities.includes('channel');
  return from('weapon') ?? (channels ? from('accessory') : undefined) ?? 'physical';
}

/**
 * Stats as they enter a battle.
 * @param {1|-1|0} light day, night, or neither (in camp)
 * @param {import('../core/types.js').Unit} [leader] whoever leads the unit's squad
 */
export function finalStats(content, unit, light, leader) {
  const rules = content.rules.prep;
  const { abilities } = content.classes[unit.class];
  const stats = { ...unit.stats };
  for (const itemId of Object.values(unit.equip)) {
    for (const [stat, extra] of Object.entries(content.items[itemId].stats ?? {})) stats[stat] += extra;
  }
  let scale = 1 + light * ((rules.alignment * (unit.alignment - 50)) / 50
    + (abilities.includes('day_blood') ? rules.blood : 0) - (abilities.includes('night_blood') ? rules.blood : 0));
  if (leader) {
    scale *= 1 + (leader.charisma - 50) * rules.charismaPerPoint
      + (content.classes[leader.class].abilities.includes('banner') ? rules.banner : 0);
  }
  stats.str = Math.round(stats.str * scale);
  stats.int = Math.round(stats.int * scale);
  const luck = Math.round((unit.luck - 50) * rules.luckPerPoint);
  stats.agi += luck;
  stats.dex += luck;
  for (const stat of STATS) stats[stat] = Math.max(stat === 'hp' ? 1 : 0, stats[stat]);
  return stats;
}

/** @returns {import('../core/types.js').UnitStats} */
export const unitStats = (content, game, unitId) => statsOf(content, game, unitOf(game, unitId));

/** What wearing an item would change for a unit, or null when it cannot wear it. */
export function equipEffect(content, game, unitId, itemId) {
  const unit = game.units[unitId];
  const item = content.items[itemId];
  if (!unit || !item || !fits(content, unit, item.slot, item)) return null;
  const dressed = { ...unit, equip: { ...unit.equip, [item.slot]: itemId } };
  const [now, then] = [unit, dressed].map((one) => ({
    ...statsOf(content, game, one), elements: rowsOf(content, game, one).map((row) => rowElement(content, one, row.action)),
  }));
  const changes = (before, after, keys) => Object.fromEntries(keys
    .map((key) => [key, (after[key] ?? 0) - (before[key] ?? 0)]).filter(([, change]) => change !== 0));
  const stats = changes(now, then, STATS);
  const resist = changes(now.resist, then.resist, [...new Set([...Object.keys(now.resist), ...Object.keys(then.resist)])]);
  const elements = now.elements.flatMap((from, row) => (from === then.elements[row] ? [] : [{ row, from, to: then.elements[row] }]));
  return { stats, resist, elements, useful: elements.length > 0 || [stats, resist].some((part) => Object.keys(part).length > 0) };
}

/** The element of a unit's blows in one row. A healer or drummer attacks with something else when there is nobody to help. */
function rowElement(content, unit, actionId) {
  const idle = content.rules.battle.idleActions[content.actions[actionId].kind];
  return blowElement(elementOf(content, unit), content.actions[idle ?? actionId], content.classes[unit.class].abilities.includes('channel'));
}

function statsOf(content, game, unit) {
  const unitId = unit.id;
  const squad = squadHolding(game, unitId)
    ?? Object.values(game.map?.squads ?? {}).find((entry) => entry.members.some((member) => member.unitId === unitId));
  const light = game.map ? (clockOf(content, game).night ? -1 : 1) : 0;
  return {
    ...finalStats(content, unit, light, squad && unitOf(game, squad.leaderId)),
    hpNow: unit.hp,
    resist: resistOf(content, unit),
  };
}

export function unitActions(content, game, unitId) {
  return rowsOf(content, game, unitOf(game, unitId)).map((row) => ({ ...row }));
}

/** One side of a BattleInput. Fallen members stay at home. */
export function battleSide(content, game, squadId, side) {
  const squad = squadOf(game, squadId);
  const leader = unitOf(game, squad.leaderId);
  const light = isNight(content, clockOf(content, game).hour) ? -1 : 1;
  const units = squad.members.flatMap(({ unitId, row, col }) => {
    const unit = unitOf(game, unitId);
    if (unit.hp <= 0) return [];
    const stats = finalStats(content, unit, light, leader);
    return [{
      id: unit.id,
      class: unit.class,
      name: unit.name,
      character: unit.character,
      palette: unit.palette,
      level: unit.level,
      row,
      col,
      hp: Math.min(unit.hp, stats.hp),
      stats,
      element: elementOf(content, unit),
      resist: resistOf(content, unit),
      rows: rowsOf(content, game, unit).map((entry) => ({ ...entry })),
      alignment: unit.alignment,
    }];
  });
  return { side, squadId, name: squad.name, tactic: squad.tactic, leaderId: squad.leaderId, canRetreat: side === 'player', units };
}

/** Maximum hit points including equipment, which is what healing fills up to. */
export function maxHp(content, unit) {
  return Object.values(unit.equip).reduce((sum, itemId) => sum + (content.items[itemId].stats?.hp ?? 0), unit.stats.hp);
}

// ---------------------------------------------------------------- growth and change

/** Adds experience and applies any levels gained. */
export function gainExp(content, game, unit, amount) {
  const { maxLevel } = content.rules;
  if (unit.level >= maxLevel) return;
  unit.exp += amount;
  while (unit.exp >= 100 && unit.level < maxLevel) {
    unit.exp -= 100;
    unit.level++;
    const { growth } = content.classes[unit.class];
    const gains = {};
    for (const stat of STATS) {
      const whole = Math.floor(growth[stat]);
      gains[stat] = whole + (chance(game.rng, (growth[stat] - whole) * 100) ? 1 : 0);
      unit.stats[stat] += gains[stat];
    }
    if (unit.hp > 0) unit.hp += gains.hp;
    if (unit.level % content.rules.unit.charismaEveryLevels === 0) unit.charisma = clamp(unit.charisma + 1, 0, 100);
    emit(game, { type: 'levelUp', unitId: unit.id, level: unit.level, gains });
  }
  if (unit.level >= maxLevel) unit.exp = 0;
}

export function revive(content, game, unit, percent) {
  unit.hp = Math.max(1, Math.round((maxHp(content, unit) * percent) / 100));
  emit(game, { type: 'unitRevived', unitId: unit.id });
  const squad = squadHolding(game, unit.id);
  if (squad) rally(content, game, squad, unit);
}

/** @param {import('../core/types.js').UnitChange} change */
export function changeUnit(content, game, unit, change) {
  for (const [stat, extra] of Object.entries(change.stats ?? {})) {
    unit.stats[stat] = Math.max(stat === 'hp' ? 1 : 0, unit.stats[stat] + extra);
    if (stat === 'hp' && unit.hp > 0) unit.hp = Math.max(1, unit.hp + extra);
  }
  const full = maxHp(content, unit);
  if (unit.hp > 0) {
    if (change.heal) unit.hp += Math.round((full * change.heal) / 100);
    if (change.damage) unit.hp = Math.max(1, unit.hp - Math.round((full * change.damage) / 100));
    unit.hp = Math.min(unit.hp, full);
  } else if (change.revive) {
    revive(content, game, unit, change.heal ?? 50);
  }
  for (const key of ['alignment', 'charisma', 'luck']) {
    if (change[key]) unit[key] = clamp(unit[key] + change[key], 0, 100);
  }
  if (change.exp) gainExp(content, game, unit, change.exp);
}

/** True when a UnitChange would do something to this unit, so items are not wasted. */
export function wouldChange(content, unit, change) {
  if (unit.hp <= 0) return Boolean(change.revive);
  return Boolean((change.heal && unit.hp < maxHp(content, unit)) || change.damage || change.stats
    || (change.exp && unit.level < content.rules.maxLevel)
    || ['alignment', 'charisma', 'luck'].some((key) => change[key] && clamp(unit[key] + change[key], 0, 100) !== unit[key]));
}

export function clampHp(content, unit) {
  unit.hp = Math.min(unit.hp, maxHp(content, unit));
}

// ---------------------------------------------------------------- promotion

const comesFrom = (content, unit) =>
  Object.values(content.classes).filter((kind) => kind.promotions.some((entry) => entry.to === unit.class));

/** Classes a unit can become, and the ones it may go back to. Reasons: level, alignment, charisma, item, dead. */
export function promotions(content, game, unitId) {
  const unit = game.units[unitId];
  if (!unit || unit.character === 'leader') return [];
  const alive = unit.hp > 0 ? [] : ['dead'];
  const forward = content.classes[unit.class].promotions.map((entry) => {
    const reasons = [...alive];
    if (unit.level < entry.level) reasons.push('level');
    if (unit.alignment < (entry.alignMin ?? 0) || unit.alignment > (entry.alignMax ?? 100)) reasons.push('alignment');
    if (unit.charisma < (entry.charisma ?? 0)) reasons.push('charisma');
    if (entry.item && !game.items[entry.item]) reasons.push('item');
    return { classId: entry.to, ok: reasons.length === 0, reasons };
  });
  const back = comesFrom(content, unit).map((kind) => ({ classId: kind.id, ok: alive.length === 0, reasons: [...alive] }));
  return [...forward, ...back];
}

export function promote(content, game, unit, classId) {
  const from = content.classes[unit.class];
  const to = content.classes[classId];
  const step = from.promotions.find((entry) => entry.to === classId);
  if (step?.item) changeItem(game, step.item, -1);
  const share = unit.hp / maxHp(content, unit);
  for (const stat of STATS) unit.stats[stat] = Math.max(stat === 'hp' ? 1 : 0, unit.stats[stat] + to.base[stat] - from.base[stat]);
  if (unit.name === from.name) unit.name = to.name;
  unit.class = to.id;
  for (const [slot, itemId] of Object.entries(unit.equip)) {
    if (fits(content, unit, slot, content.items[itemId])) continue;
    delete unit.equip[slot];
    changeItem(game, itemId, 1);
  }
  unit.hp = Math.max(1, Math.round(share * maxHp(content, unit)));
  emit(game, { type: 'promoted', unitId: unit.id, from: from.id, to: to.id });
}

export function fits(content, unit, slot, item) {
  const kind = content.classes[unit.class];
  return item.type === 'equipment' && item.slot === slot && kind.slots.includes(slot)
    && (kind.equipKinds[slot] ?? []).includes(item.kind);
}

// ---------------------------------------------------------------- joining and leaving

function addUnit(game, unit) {
  game.units[unit.id] = unit;
  emit(game, { type: 'recruited', unitId: unit.id });
  return unit;
}

export function recruitCharacter(content, game, characterId) {
  return characterUnit(game, characterId)
    ?? addUnit(game, makeUnit(content, { id: nextUnitId(game), character: characterId, palette: 'hearth' }));
}

export function recruitClass(content, game, classId, level) {
  const unit = makeUnit(content, { id: nextUnitId(game), class: classId, level, palette: 'hearth', rng: game.rng });
  giveName(content, game, unit);
  return addUnit(game, unit);
}

/** Names an ordinary unit as nobody else in the army is named. With no name left it keeps its class's. */
export function giveName(content, game, unit) {
  const used = new Set(Object.values(game.units).map(({ name }) => name));
  const free = (content.story.names ?? []).filter((name) => !used.has(name));
  if (free.length > 0) unit.name = pick(game.rng, free);
}
