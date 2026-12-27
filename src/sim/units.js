// Single units: making them, what they are by day and night, levels, class changes. Rules: docs/GDD.md sections 1 and 2.

import { createRng, pick, randomInt } from '../core/rng.js';
import { characterUnit, clamp, clockOf, emit, nextUnitId, unitOf } from './state.js';

export const GROWING = ['hp', 'str', 'agi', 'int'];
export const STATS = [...GROWING, 'cha', 'ali', 'luk'];
export const ELEMENTS = ['physical', 'fire', 'ice', 'lightning', 'dark', 'holy'];
export const TACTICS = ['best', 'strong', 'weak', 'leader'];
/** Fastest first: on a tie of carrying power the earlier one decides. */
export const MOVES = ['high_sky', 'low_sky', 'plains', 'forest', 'mountain', 'snow', 'swamp', 'shallows', 'deep_sea', 'slow'];

const CAPS = { hp: 999, str: 255, agi: 255, int: 255, cha: 100, ali: 100, luk: 100 };

/** Adds to a stat within its bounds. The undead never have hit points. */
export function addStat(content, unit, stat, amount) {
  if (stat === 'hp' && content.classes[unit.class].undead) return;
  const before = unit.stats[stat];
  unit.stats[stat] = clamp(before + amount, stat === 'hp' ? 1 : 0, CAPS[stat]);
  if (stat === 'hp' && !unit.dead) unit.hp = clamp(unit.hp + unit.stats.hp - before, 1, unit.stats.hp);
}

/**
 * What a named person is at a level: one who is met again later may be another by then. A level less than the one they are
 * known by still counts, for on the easy setting everybody has one less.
 */
function personAt(content, character, level) {
  const person = content.characters[character];
  const later = person?.later?.findLast((one) => one.level - 1 <= level);
  return later ? { ...person, ...later } : person;
}

/** What somebody does in each row. The hour can change it, see `formOf`. */
export const rowsOf = (content, { character, class: classId }) => content.characters[character]?.rows ?? content.classes[classId].rows;

/**
 * @param {{id: string, class?: string, character?: string, level: number, rng: Object}} options a named character has its own
 *   numbers at its own level; for any other level it is moved along by the average growth of its class
 */
export function makeUnit(content, { id, class: classId, character = null, level, rng }) {
  const person = personAt(content, character, level);
  const def = content.classes[classId ?? person.class];
  const unit = {
    id, class: def.id, name: person?.name ?? def.name, character, level: Math.max(1, level ?? person.level), exp: 0,
    hp: 0, dead: false, stats: { ...(person?.stats ?? def.base) }, equip: null, kills: 0,
  };
  if (person?.stats) {
    const levels = unit.level - person.level;
    for (const stat of GROWING) unit.stats[stat] = Math.max(1, unit.stats[stat] + levels * (def.growth[stat] + 1));
  } else {
    for (let i = 1; i < unit.level; i++) grow(content, unit, rng);
  }
  unit.hp = unit.stats.hp;
  return unit;
}

/** One level of growth in the current class. */
function grow(content, unit, rng) {
  const def = content.classes[unit.class];
  const gains = {};
  for (const stat of GROWING) {
    const rolled = def.growth[stat] + randomInt(rng, 0, 2);
    const before = unit.stats[stat];
    addStat(content, unit, stat, rolled);
    gains[stat] = unit.stats[stat] - before;
  }
  return gains;
}

export function levelUp(content, game, unit) {
  if (unit.level >= content.rules.maxLevel) return;
  unit.level++;
  unit.exp = 0; // Whatever was over is lost.
  const gains = grow(content, unit, game.rng);
  if (game.units[unit.id]) emit(game, { type: 'levelUp', unitId: unit.id, level: unit.level, gains });
}

export function gainExp(content, game, unit, amount) {
  if (unit.dead || unit.level >= content.rules.maxLevel) return;
  unit.exp += amount;
  if (unit.exp >= 100) levelUp(content, game, unit);
}

export const costOfUnit = (content, unit) => {
  const { first, perLevel } = content.classes[unit.class].cost;
  return first + perLevel * (unit.level - 1);
};

/** The class a unit is now: shape changers sleep, or walk as cursed men, while the sun is up. */
export function formOf(content, unit, night) {
  const def = content.classes[unit.class];
  return def.dayForm && !night ? content.classes[def.dayForm] : def;
}

/** Everything about a unit at an hour of the day, equipment counted. */
export function statsAt(content, unit, night) {
  const own = content.classes[unit.class];
  const form = formOf(content, unit, night);
  const person = personAt(content, unit.character, unit.level);
  const resist = person?.resist ?? form.resist;
  const item = content.items[unit.equip];
  const stats = { ...unit.stats };
  if (form !== own && !person?.stats) {
    // The day form is weaker by what its own table is weaker by. Hit points stay, so that no wound opens at sunrise.
    for (const stat of ['str', 'agi', 'int']) {
      stats[stat] += form.base[stat] - own.base[stat] + (form.growth[stat] - own.growth[stat]) * (unit.level - 1);
    }
  }
  for (const stat of ['str', 'int']) stats[stat] += item?.stats?.[stat] ?? 0;
  for (const stat of ['str', 'agi', 'int']) stats[stat] = clamp(stats[stat], 1, CAPS[stat]);
  return {
    ...stats,
    hpNow: unit.hp,
    dead: unit.dead,
    form: form.id,
    resist: Object.fromEntries(ELEMENTS.map((element) => [element, resist[element] + (item?.resist?.[element] ?? 0)])),
    affinity: person?.affinity ?? form.affinity,
    move: unit.dead ? 'slow' : form.move,
    carry: form.carry,
    cost: costOfUnit(content, unit),
    canLead: canLead(content, unit),
    arms: ['sword', 'spear', 'axe', 'staff', 'bow', 'necklace', 'ring', 'bag'].includes(item?.kind) ? item.element : null,
  };
}

/** @returns {import('../core/types.js').UnitStats} */
export const unitStats = (content, game, unitId) => statsAt(content, unitOf(game, unitId), clockOf(content, game).night);

/** What a unit does in each row, by the hour it is now. */
export const unitActions = (content, game, unitId) => {
  const unit = unitOf(game, unitId);
  return rowsOf(content, { ...unit, class: formOf(content, unit, clockOf(content, game).night).id });
};

/** Picture id: the class, with `_f` for a woman who leads the army. */
export const spriteOf = (unit) => (unit.sex === 'f' ? `${unit.class}_f` : unit.class);

/** Named people lead in the class they are known in, even one that cannot otherwise. */
export const canLead = (content, { character, class: classId }) => content.classes[classId].canLead || content.characters[character]?.class === classId;

// ---------------------------------------------------------------- classes

/** Classes a human can go back to, however they came by the one they have. */
function earlier(content, classId, found = []) {
  for (const id of content.classes[classId].from ?? []) {
    if (!content.classes[id].human || found.includes(id)) continue;
    found.push(id);
    earlier(content, id, found);
  }
  return found;
}

/** Every class a unit can hope for next, and what is still missing. @returns {import('../core/types.js').Promotion[]} */
export function promotions(content, game, unitId) {
  const unit = game.units[unitId];
  const own = content.classes[unit.class];
  if (own.kind === 'leader') return [];
  const list = Object.values(content.classes).filter((def) => def.from?.includes(own.id)).map((def) => {
    const { level = 1, ali = [0, 100], cha = 0, item } = def.needs;
    const missing = [];
    if (unit.level < level) missing.push('level');
    if (unit.stats.ali < ali[0]) missing.push('ali_low');
    if (unit.stats.ali > ali[1]) missing.push('ali_high');
    if (unit.stats.cha < cha) missing.push('cha');
    if (item) missing.push('item'); // Used on the unit with `useItem`, never with `promote`.
    return { classId: def.id, ok: missing.length === 0, back: false, needs: { ...def.needs }, missing };
  });
  if (!own.human) return list;
  return list.concat(earlier(content, own.id).map((classId) => ({ classId, ok: true, back: true, needs: {}, missing: [] })));
}

/** The class an item turns a unit into, or undefined. */
export const changeBy = (content, unit, itemId) =>
  Object.values(content.classes).find((def) => def.needs?.item === itemId && def.from.includes(unit.class));

/** Stats stay as they are; everything else comes with the class. */
export function changeClass(content, game, unit, classId) {
  const from = unit.class;
  const wasNamed = unit.name === content.classes[from].name;
  unit.class = classId;
  if (wasNamed) unit.name = content.classes[classId].name;
  if (content.classes[classId].undead) unit.hp = unit.stats.hp = 0;
  emit(game, { type: 'classChanged', unitId: unit.id, from, to: classId });
}

// ---------------------------------------------------------------- joining, falling and coming back

/** An ordinary recruit gets a name of its own, always the same for the same unit of the same game. */
function giveName(content, game, unit) {
  const { names } = content.story;
  const list = names[content.classes[unit.class].kind] ?? names.male;
  const taken = new Set(Object.values(game.units).map(({ name }) => name));
  const free = list.filter((name) => !taken.has(name));
  if (free.length > 0) unit.name = pick(createRng(game.seed + 7919 * Number(unit.id.slice(1))), free);
}

/** Puts a new unit into the army. @param {{class?: string, character?: string, level?: number}} who */
export function enlist(content, game, who) {
  const unit = makeUnit(content, { ...who, id: nextUnitId(game), rng: game.rng });
  if (!unit.character) giveName(content, game, unit);
  game.units[unit.id] = unit;
  emit(game, { type: 'recruited', unitId: unit.id });
  return unit;
}

export const isArmyFull = (content, game, more = 1) => Object.keys(game.units).length + more > content.rules.maxUnits;

/** A named person joins the reserve, once, and only if there is room for one more. */
export function recruitCharacter(content, game, characterId) {
  if (characterUnit(game, characterId)) return;
  if (isArmyFull(content, game)) emit(game, { type: 'armyFull', name: content.characters[characterId].name });
  else enlist(content, game, { character: characterId });
}

export function revive(game, unit) {
  if (!unit.dead) return;
  unit.dead = false;
  unit.hp = unit.stats.hp;
  emit(game, { type: 'unitRevived', unitId: unit.id });
}

export const healUnit = (unit, amount) => {
  if (!unit.dead) unit.hp = Math.min(unit.stats.hp, unit.hp + amount);
};

/** The numbers a unit takes into battle. */
export function battleUnit(content, unit, member, { night, terrain, bonus }) {
  const { hpNow, dead, form, affinity, move, carry, cost, canLead: _, arms, resist, ...stats } = statsAt(content, unit, night);
  return {
    id: unit.id, class: form, name: unit.name, character: unit.character, ...(unit.sex && { sex: unit.sex }),
    unique: Boolean(content.characters[unit.character]?.unique) || unit.character === 'leader',
    level: unit.level, row: member.row, col: member.col, hp: unit.hp, stats, resist, arms,
    move: content.terrain[terrain].speed[move],
    actions: rowsOf(content, { ...unit, class: form }).map(({ count }) => count + bonus),
  };
}
