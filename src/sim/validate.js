// Checks content for broken references. Returns a list of problems, empty when all is well.

import { tileCentre } from './mapstate.js';
import { findPath, speedAt } from './path.js';
import { cellsOf, isCell, MAX_SLOTS } from './squads.js';
import { STATS, TACTICS } from './units.js';

const ELEMENTS = ['physical', 'fire', 'frost', 'storm', 'earth', 'light', 'dark'];
const MOVES = ['foot', 'heavy', 'forest', 'water', 'snow', 'mountain', 'air'];
const SLOTS = ['weapon', 'armor', 'shield', 'accessory'];
const STATUSES = ['poison', 'sleep', 'stun', 'charm', 'weaken', 'shielded', 'inspired'];
const SIDES = ['player', 'enemy', 'neutral'];
const SITE_TYPES = ['base', 'town', 'temple', 'hidden'];
const TABLES = ['classes', 'actions', 'items', 'cards', 'terrain', 'characters', 'leaders', 'squads', 'maps'];
const ID = /^[a-z][a-z0-9_]*$/;
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const centreOf = (site) => ({ x: site.x + 0.5, y: site.y + 0.5 });

/** True when every line of a node may be skipped: each ends in `or: null` if none of its speakers is there. */
const canBeSilent = ({ lines = [] }) => lines.every((line) => {
  while (line?.or !== undefined) line = line.or;
  return line === null;
});

/** True when a node leads back to itself through nodes that may all be silent, with no choice to stop at. */
function isSilentLoop(scene, nodeId) {
  const passes = (id) => scene.nodes[id] && !scene.nodes[id].choices?.length && canBeSilent(scene.nodes[id]);
  const nextOf = ({ branches = [], next }) => [...branches.map((branch) => branch.next), next];
  if (!passes(nodeId)) return false;
  const seen = new Set(nextOf(scene.nodes[nodeId]).filter(passes));
  for (const id of seen) nextOf(scene.nodes[id]).filter(passes).forEach((next) => seen.add(next));
  return seen.has(nodeId);
}

/** @param {import('../core/types.js').Content} content @returns {string[]} */
export function validateContent(content) {
  for (const table of [...TABLES, 'rules', 'story']) if (!isObject(content[table])) return [`content.${table} is missing`];
  /** @type {string[]} */
  const problems = [];
  const check = createChecks(content, (where, what) => void problems.push(`${where}: ${what}`));
  checkTables(content, check);
  checkUnits(content, check);
  checkMaps(content, check);
  checkStory(content, check);
  checkRules(content, check);
  return problems;
}

/** Small checks that report through `say(where, what)`. */
function createChecks(content, say) {
  const maps = Object.values(content.maps);
  const nodes = Object.values(content.story.scenes).flatMap((scene) => Object.values(scene.nodes));
  const allEffects = [
    ...maps.flatMap((map) => [map.onWin, ...map.events.map((event) => event.effects), ...map.sites.flatMap((site) => [site.onReveal, site.onLiberate])]),
    ...nodes.flatMap((node) => [node.effects, ...(node.choices ?? []).map((choice) => choice.effects)]),
  ].flatMap((list) => list ?? []);
  const siteIds = new Set(maps.flatMap((map) => map.sites.map((site) => site.id)));
  const squadIds = new Set([
    ...maps.flatMap((map) => map.enemies.map((squad) => squad.id)),
    ...allEffects.filter((effect) => effect.type === 'spawn').map((effect) => effect.squad.id),
  ]);

  const needs = (table, where, id) => void (content[table][id] || say(where, `unknown ${table} entry '${id}'`));
  const needsScene = (where, id) => void (content.story.scenes[id] || say(where, `unknown scene '${id}'`));
  const oneOf = (list, where, value) => void (list.includes(value) || say(where, `'${value}' is not one of ${list.join(', ')}`));
  const number = (where, value) => void (Number.isFinite(value) || say(where, `'${value}' is not a number`));
  const numbers = (keys, where, table) => Object.entries(table ?? {}).forEach(([key, value]) => {
    oneOf(keys, where, key);
    number(`${where}.${key}`, value);
  });
  // `map` is the MapDef a condition or effect belongs to, or null where any map may be running.
  const needsSite = (where, id, map) =>
    void ((map ? map.sites.some((site) => site.id === id) : siteIds.has(id)) || say(where, `unknown site '${id}'`));
  const needsSquad = (where, id) => void (squadIds.has(id) || say(where, `unknown enemy squad '${id}'`));
  const classOf = (member) => member.class ?? content.characters[member.character]?.class;

  function rows(where, list) {
    if (list?.length !== 3) return say(where, 'needs three rows');
    list.forEach((row, index) => {
      needs('actions', `${where}[${index}]`, row.action);
      if (!Number.isInteger(row.count) || row.count < 1) say(`${where}[${index}]`, 'count must be 1 or more');
    });
  }

  function equipment(where, classId, equip) {
    const kind = content.classes[classId];
    for (const [slot, itemId] of Object.entries(equip ?? {})) {
      needs('items', where, itemId);
      const item = content.items[itemId];
      if (kind && item && !(item.slot === slot && kind.slots.includes(slot) && kind.equipKinds[slot]?.includes(item.kind))) {
        say(where, `${classId} cannot wear ${itemId} as ${slot}`);
      }
    }
  }

  /** Only the player's squads must be led by a class that can lead; some beasts lead themselves. */
  function lineUp(where, members, playersOwn) {
    if (!members?.length) return say(where, 'has no members');
    if (members.filter((member) => member.leader).length !== 1) say(where, 'needs exactly one leader');
    const taken = new Set();
    let slots = 0;
    for (const member of members) {
      if (Boolean(member.class) === Boolean(member.character)) say(where, 'give a member a class or a character, not both');
      if (member.character) needs('characters', where, member.character);
      const kind = content.classes[classOf(member)];
      if (!kind) {
        say(where, `member has unknown class '${classOf(member)}'`);
        continue;
      }
      slots += kind.size;
      if (!isCell(kind.size, member.row, member.col)) say(where, `${kind.id} is outside the grid`);
      for (const cell of cellsOf(kind.size, member.row, member.col)) {
        if (taken.has(cell)) say(where, `two members share a cell in row ${member.row}`);
        taken.add(cell);
      }
      if (playersOwn && member.leader && !(content.characters[member.character]?.canLead ?? kind.canLead)) say(where, `${kind.id} cannot lead`);
      equipment(where, kind.id, member.equip);
    }
    if (slots > MAX_SLOTS) say(where, `uses ${slots} slots of ${MAX_SLOTS}`);
  }

  function condition(where, test, map) {
    switch (test?.type) {
      case 'always': case 'reputation': case 'leaderAlignment': case 'gold': case 'time':
      case 'playerDeployed': case 'leaderDead': case 'battlesFought': return;
      case 'inBattle': return test.squadId === undefined ? undefined : needsSquad(where, test.squadId);
      case 'armyLeft': return number(where, test.max);
      case 'armyFallen': return number(where, test.min);
      case 'all': case 'any': return test.of.forEach((part, index) => condition(`${where}.${test.type}[${index}]`, part, map));
      case 'not': return condition(`${where}.not`, test.of, map);
      case 'flag': return typeof test.flag === 'string' ? undefined : say(where, 'flag has no name');
      case 'hasCharacter': return needs('characters', where, test.characterId);
      case 'hasItem': return needs('items', where, test.itemId);
      case 'hasCard': return needs('cards', where, test.cardId);
      case 'mapWon': return needs('maps', where, test.mapId);
      case 'siteOwner': needsSite(where, test.siteId, map); return oneOf(SIDES, where, test.side);
      case 'sitesOwned': oneOf(SIDES, where, test.side); return number(where, test.min);
      case 'siteFound': return needsSite(where, test.siteId, map);
      case 'squadDefeated': return needsSquad(where, test.squadId);
      case 'squadNear': case 'enemyNear':
        needsSite(where, test.siteId, map);
        if (test.characterId) needs('characters', where, test.characterId);
        return number(where, test.radius);
      default: return say(where, `unknown condition '${test?.type}'`);
    }
  }

  function order(where, value, map) {
    oneOf(['hold', 'guard', 'patrol', 'capture', 'hunt'], where, value?.type);
    if (value?.type === 'guard') number(where, value.radius);
    if (value?.type === 'hunt') oneOf(['nearest', 'leader'], where, value.target);
    if (value?.type === 'patrol' && !value.points?.length) say(where, 'patrol has no points');
    if (value?.type === 'capture') {
      if (!value.sites?.length) say(where, 'capture has no sites');
      value.sites?.forEach((id) => needsSite(where, id, map));
    }
  }

  function enemySquad(where, def, map) {
    if (!ID.test(def.id) || /^[su]\d+$/.test(def.id)) say(where, `bad squad id '${def.id}'`);
    if (def.template) needs('squads', where, def.template);
    else lineUp(where, def.members, false);
    if (def.side) oneOf(['enemy', 'neutral'], `${where}.side`, def.side);
    if (def.tactic) oneOf(TACTICS, `${where}.tactic`, def.tactic);
    for (const id of def.drops ?? []) needs('items', `${where}.drops`, id);
    if (def.when) condition(`${where}.when`, def.when, map);
    order(`${where}.order`, def.order, map);
    if (!map) return;
    if (!(def.x >= 0 && def.y >= 0 && def.x < map.width && def.y < map.height)) return say(where, 'starts off the map');
    // A squad that cannot reach its goals would stand still for ever.
    const start = tileCentre(def);
    const goals = { patrol: () => def.order.points.map(tileCentre), capture: () => map.sites.filter((site) => def.order.sites.includes(site.id)).map(centreOf) }[def.order?.type]?.() ?? [];
    const members = def.members ?? content.squads[def.template]?.members ?? [];
    for (const move of new Set(members.map((member) => content.classes[classOf(member)]?.move).filter(Boolean))) {
      if (speedAt(content, map.id, move, start) === 0) say(where, `${move} cannot stand on its starting tile`);
      else for (const goal of goals) if (!findPath(content, map.id, move, start, goal)) say(where, `${move} cannot reach (${goal.x}, ${goal.y})`);
    }
  }

  const effects = (where, list, map) => (list ?? []).forEach((effect, index) => oneEffect(`${where}[${index}]`, effect, map));

  function oneEffect(where, effect, map) {
    switch (effect.type) {
      case 'drawCard': case 'win': case 'lose': return;
      case 'flag': case 'addFlag':
        if (typeof effect.flag !== 'string') say(where, 'flag has no name');
        if (effect.type === 'addFlag') return number(where, effect.amount);
        return effect.value === undefined ? say(where, 'flag has no value') : undefined;
      case 'reputation': case 'gold': return number(where, effect.amount);
      case 'item': needs('items', where, effect.itemId); return number(where, effect.count);
      case 'card': return needs('cards', where, effect.cardId);
      case 'message': return effect.text ? undefined : say(where, 'message has no text');
      case 'recruit': case 'leave':
        needs('characters', where, effect.characterId);
        if (content.characters[effect.characterId] && !content.characters[effect.characterId].class) say(where, `${effect.characterId} has no class`);
        return;
      case 'recruitClass': needs('classes', where, effect.class); return number(where, effect.level);
      case 'unit':
        oneOf(['target', 'leader', 'squad', 'deployed', 'army'], where, effect.scope);
        return numbers(STATS, where, effect.change?.stats);
      case 'dialogue': return needsScene(where, effect.sceneId);
      case 'revealSite': return needsSite(where, effect.siteId, map);
      case 'setOwner': needsSite(where, effect.siteId, map); return oneOf(SIDES, where, effect.side);
      case 'spawn': return enemySquad(`${where}.squad`, effect.squad, map);
      case 'removeSquad': return needsSquad(where, effect.squadId);
      case 'order': needsSquad(where, effect.squadId); return order(where, effect.order, map);
      default: return say(where, `unknown effect '${effect.type}'`);
    }
  }

  return { say, needs, needsScene, oneOf, number, numbers, rows, equipment, lineUp, condition, effects, enemySquad };
}

function checkTables(content, { say, needs, oneOf, number, numbers, effects }) {
  for (const table of TABLES) {
    for (const [id, entry] of Object.entries(content[table])) {
      if (!ID.test(id)) say(`${table}.${id}`, 'bad id');
      if (entry.id !== id) say(`${table}.${id}`, `repeats its id as '${entry.id}'`);
      if (typeof entry.name !== 'string' || !entry.name) say(`${table}.${id}`, 'has no name');
    }
  }
  for (const [id, action] of Object.entries(content.actions)) {
    const where = `actions.${id}`;
    oneOf(['melee', 'ranged', 'magic', 'heal', 'status', 'buff', 'raise'], `${where}.kind`, action.kind);
    oneOf(ELEMENTS, `${where}.element`, action.element);
    oneOf(['one', 'row', 'column', 'all'], `${where}.area`, action.area);
    oneOf(['enemy', 'ally'], `${where}.target`, action.target);
    number(`${where}.power`, action.power);
    number(`${where}.accuracy`, action.accuracy);
    if (action.status) {
      oneOf(STATUSES, `${where}.status`, action.status);
      number(`${where}.statusChance`, action.statusChance);
    } else if (['buff', 'status'].includes(action.kind)) say(where, `a ${action.kind} action needs a status`);
  }
  for (const [id, item] of Object.entries(content.items)) {
    const where = `items.${id}`;
    oneOf(['equipment', 'consumable', 'key'], `${where}.type`, item.type);
    number(`${where}.price`, item.price);
    numbers(STATS, `${where}.stats`, item.stats);
    numbers(ELEMENTS, `${where}.resist`, item.resist);
    if (item.element) oneOf(ELEMENTS, `${where}.element`, item.element);
    if (item.type === 'equipment') {
      oneOf(SLOTS, `${where}.slot`, item.slot);
      if (!Object.values(content.classes).some((kind) => kind.equipKinds[item.slot]?.includes(item.kind))) say(where, 'no class can wear it');
    }
    if (item.type === 'consumable' && !item.use?.length) say(where, 'has no use');
    effects(`${where}.use`, item.use, null);
  }
  for (const [id, card] of Object.entries(content.cards)) {
    const where = `cards.${id}`;
    const battle = card.battle ?? {};
    number(`${where}.number`, card.number);
    effects(`${where}.onDraw`, card.onDraw, null);
    oneOf(['damage', 'heal', 'status', 'stats', 'end', 'swap'], `${where}.battle.type`, battle.type);
    oneOf(['enemies', 'allies', 'all'], `${where}.battle.target`, battle.target);
    if (['damage', 'heal'].includes(battle.type)) number(`${where}.battle.power`, battle.power);
    if (battle.type === 'damage') oneOf(ELEMENTS, `${where}.battle.element`, battle.element);
    if (battle.type === 'status') oneOf(STATUSES, `${where}.battle.status`, battle.status);
    if (battle.type === 'stats') numbers(STATS, `${where}.battle.stats`, battle.stats);
  }
  for (const id of ['road', 'bridge', 'plain']) needs('terrain', 'terrain', id);
  needs('actions', 'actions', 'cudgel'); // A charmed unit's blow.
  const letters = {};
  for (const [id, terrain] of Object.entries(content.terrain)) {
    const where = `terrain.${id}`;
    if (terrain.char?.length !== 1) say(where, 'char must be one character');
    if (letters[terrain.char]) say(where, `shares its char with ${letters[terrain.char]}`);
    letters[terrain.char] = id;
    for (const move of MOVES) number(`${where}.speed.${move}`, terrain.speed?.[move]);
    number(`${where}.defence`, terrain.defence);
    if (!terrain.backdrop) say(where, 'has no backdrop');
  }
}

function checkUnits(content, { say, needs, oneOf, number, numbers, rows, equipment, lineUp }) {
  for (const [id, kind] of Object.entries(content.classes)) {
    const where = `classes.${id}`;
    oneOf(['player', 'enemy', 'both'], `${where}.side`, kind.side);
    oneOf([1, 2], `${where}.size`, kind.size);
    oneOf(MOVES, `${where}.move`, kind.move);
    for (const stat of STATS) {
      number(`${where}.base.${stat}`, kind.base?.[stat]);
      number(`${where}.growth.${stat}`, kind.growth?.[stat]);
    }
    for (const key of ['alignment', 'charisma', 'cost']) number(`${where}.${key}`, kind[key]);
    numbers(ELEMENTS, `${where}.resist`, kind.resist);
    rows(`${where}.rows`, kind.rows);
    kind.slots.forEach((slot) => oneOf(SLOTS, `${where}.slots`, slot));
    Object.keys(kind.equipKinds).forEach((slot) => oneOf(kind.slots, `${where}.equipKinds`, slot));
    for (const entry of kind.promotions) {
      needs('classes', `${where}.promotions`, entry.to);
      if (content.classes[entry.to] && content.classes[entry.to].size !== kind.size) say(`${where}.promotions`, `'${entry.to}' has another size`);
      if (entry.item) needs('items', `${where}.promotions`, entry.item);
    }
  }
  if (!content.characters.leader?.class) say('characters.leader', 'is missing or has no class');
  for (const [id, character] of Object.entries(content.characters)) {
    if (!character.class) continue;
    needs('classes', `characters.${id}`, character.class);
    numbers(STATS, `characters.${id}.stats`, character.stats);
    equipment(`characters.${id}.equip`, character.class, character.equip);
  }
  const starting = new Set(Object.values(content.leaders).flatMap((type) => type.squads));
  for (const [id, template] of Object.entries(content.squads)) lineUp(`squads.${id}`, template.members, starting.has(id));
  for (const [id, type] of Object.entries(content.leaders)) {
    const where = `leaders.${id}`;
    rows(`${where}.rows`, type.rows);
    numbers(STATS, `${where}.stats`, type.stats);
    number(`${where}.alignment`, type.alignment);
    number(`${where}.charisma`, type.charisma);
    type.squads.forEach((squadId) => needs('squads', `${where}.squads`, squadId));
    const holding = type.squads.filter((squadId) => content.squads[squadId]?.members.some((member) => member.character === 'leader'));
    if (holding.length !== 1 || holding[0] !== type.squads[0]) say(`${where}.squads`, 'the first squad, and only that one, must hold the leader');
    type.reserve.forEach((classId) => needs('classes', `${where}.reserve`, classId));
    Object.keys(type.items).forEach((itemId) => needs('items', `${where}.items`, itemId));
    type.cards.forEach((cardId) => needs('cards', `${where}.cards`, cardId));
  }
}

/** Reports a terrain or overlay grid that does not match the map. True when it is sound. */
function checkGrid(content, map, say) {
  const letters = new Set(Object.values(content.terrain).map((terrain) => terrain.char));
  let sound = true;
  const bad = (where, what) => {
    say(where, what);
    sound = false;
  };
  for (const [layer, known] of [['terrain', letters], ['overlay', new Set('.#=')]]) {
    const where = `maps.${map.id}.${layer}`;
    if (map[layer]?.length !== map.height) bad(where, `has ${map[layer]?.length} rows, not ${map.height}`);
    (map[layer] ?? []).forEach((row, y) => {
      if (row.length !== map.width) bad(where, `row ${y} has ${row.length} tiles, not ${map.width}`);
      for (const char of new Set(row)) if (!known.has(char)) bad(where, `row ${y} has unknown '${char}'`);
    });
  }
  return sound;
}

/** An optional map lies between two main ones, and leads nowhere but back to camp. */
function checkOpens(content, { id, opens, unlocks, intro }, { say, needs }) {
  const where = `maps.${id}`;
  const { after, before } = opens;
  needs('maps', `${where}.opens.after`, after);
  needs('maps', `${where}.opens.before`, before);
  const main = content.maps[after];
  if (main?.opens) say(`${where}.opens.after`, 'is an optional map itself');
  if (main && content.maps[before] && !main.unlocks.includes(before)) say(`${where}.opens`, `${after} does not unlock ${before}`);
  if (unlocks.length > 0) say(`${where}.unlocks`, 'must be empty on an optional map');
  if (Object.values(content.maps).some((map) => map.unlocks.includes(id))) say(where, 'is optional, so no map may unlock it');
  if (content.rules.firstMap === id) say(where, 'is optional, so it cannot be the first map');
  // Whoever gives the map up goes back to its start, where the first node has been entered already.
  const scene = content.story.scenes[intro];
  const first = scene?.nodes[scene.start];
  if (first && (first.effects?.length || canBeSilent(first))) say(`${where}.intro`, 'must begin with a line that is always spoken, and without effects');
}

function checkMaps(content, { say, needs, needsScene, oneOf, number, condition, effects, enemySquad }) {
  const reliefs = new Set();
  for (const map of Object.values(content.maps)) {
    const where = `maps.${map.id}`;
    if (!checkGrid(content, map, say)) continue; // Paths cannot be checked on a broken grid.
    const seen = new Set();
    const unique = (key) => void (seen.has(key) ? say(where, `repeats ${key}`) : seen.add(key));
    const bases = map.sites.filter((site) => site.type === 'base' && site.owner === 'player');
    if (bases.length === 0) say(where, 'gives the player no base');
    for (const site of map.sites) {
      const at = `${where}.sites.${site.id}`;
      unique(`site ${site.id}`);
      oneOf(SITE_TYPES, `${at}.type`, site.type);
      oneOf(SIDES, `${at}.owner`, site.owner);
      if (!(Number.isInteger(site.x) && Number.isInteger(site.y) && site.x >= 0 && site.y >= 0 && site.x < map.width && site.y < map.height)) {
        say(at, 'is off the map');
        continue;
      }
      if (['town', 'temple'].includes(site.type)) number(`${at}.alignment`, site.alignment);
      for (const itemId of site.shop ?? []) {
        needs('items', `${at}.shop`, itemId);
        if (content.items[itemId]?.price <= 0) say(`${at}.shop`, `sells ${itemId}, which has no price`);
      }
      for (const classId of site.hire ?? []) {
        needs('classes', `${at}.hire`, classId);
        if (content.classes[classId] && !content.classes[classId].hireCost) say(`${at}.hire`, `offers ${classId}, which has no price`);
      }
      effects(`${at}.onReveal`, site.onReveal, map);
      effects(`${at}.onLiberate`, site.onLiberate, map);
      // A hidden site may lie where only some can go, but somebody must be able to.
      const stranded = MOVES.filter((move) => bases.some((base) => !findPath(content, map.id, move, centreOf(base), centreOf(site))));
      if (stranded.length > 0 && (site.type !== 'hidden' || stranded.length === MOVES.length)) say(at, `cannot be reached by ${stranded.join(', ')}`);
    }
    for (const def of map.enemies) {
      unique(`enemy squad ${def.id}`);
      enemySquad(`${where}.enemies.${def.id}`, def, map);
    }
    for (const event of map.events) {
      unique(`event ${event.id}`);
      // Its flags outlast the map, so a second one of the same name would come unasked, or not at all.
      if (event.id.startsWith('relief_') && reliefs.has(event.id)) say(where, `repeats ${event.id} of another map`);
      if (event.id.startsWith('relief_')) reliefs.add(event.id);
      condition(`${where}.events.${event.id}.when`, event.when, map);
      effects(`${where}.events.${event.id}.effects`, event.effects, map);
      const ordered = event.effects.filter((effect) => effect.type === 'order').map((effect) => effect.squadId);
      const isNews = ordered.length > 0 && event.effects.some((effect) => effect.type === 'message');
      const isThere = (squadId) => map.enemies.some((enemy) => enemy.id === squadId && enemy.boss) || isStanding(event.when, squadId);
      if (isNews && !ordered.some(isThere)) say(`${where}.events.${event.id}`, 'may tell of a squad that is gone; test not squadDefeated');
    }
    map.goals.forEach((goal, index) => condition(`${where}.goals[${index}]`, goal.when, map));
    condition(`${where}.win`, map.win, map);
    condition(`${where}.lose`, map.lose, map);
    effects(`${where}.onWin`, map.onWin, map);
    for (const key of ['intro', 'outro', 'camp']) if (map[key]) needsScene(`${where}.${key}`, map[key]);
    map.unlocks.forEach((next) => needs('maps', `${where}.unlocks`, next));
    if (map.opens) checkOpens(content, map, { say, needs });
  }
}

/** True when a condition holds only while an enemy squad has not been defeated. */
function isStanding(when, squadId) {
  if (when.type === 'all') return when.of.some((part) => isStanding(part, squadId));
  return when.type === 'not' && when.of.type === 'squadDefeated' && when.of.squadId === squadId;
}

function checkStory(content, { say, needs, number, condition, effects }) {
  for (const [id, scene] of Object.entries(content.story.scenes)) {
    const where = `scenes.${id}`;
    if (scene.id !== id) say(where, `repeats its id as '${scene.id}'`);
    if (!scene.nodes[scene.start]) {
      say(where, `starts at unknown node '${scene.start}'`);
      continue;
    }
    const reached = new Set([scene.start]);
    const visit = (at, next) => void (scene.nodes[next] ? reached.add(next) : say(at, `goes to unknown node '${next}'`));
    // Walking a Set also visits entries added on the way.
    for (const nodeId of reached) {
      const node = scene.nodes[nodeId];
      const at = `${where}.${nodeId}`;
      const { lines = [], choices = [], branches = [] } = node;
      if (lines.length === 0) say(at, 'has no lines');
      for (let line of lines) {
        for (; line; line = line.or) {
          if (line.speaker !== null) needs('characters', at, line.speaker);
          else if (line.or !== undefined) say(at, 'has an `or` after narration, which never needs one');
          if (!line.text) say(at, 'has an empty line');
        }
      }
      if (nodeId === scene.start && choices.length > 0 && canBeSilent(node)) say(at, 'opens with choices but may have no line to show');
      if (isSilentLoop(scene, nodeId)) say(at, 'can go round for ever without a line');
      effects(`${at}.effects`, node.effects, null);
      if (choices.length > 0) {
        if (choices.every((choice) => choice.when)) say(at, 'every choice has a condition');
        if (new Set(choices.map((choice) => choice.id)).size !== choices.length) say(at, 'repeats a choice id');
        if (node.next || branches.length > 0) say(at, 'has choices, so its next and branches are never used');
      }
      for (const choice of choices) {
        if (choice.when) condition(`${at}.${choice.id}`, choice.when, null);
        effects(`${at}.${choice.id}`, choice.effects, null);
        if (choice.next) visit(at, choice.next);
      }
      for (const branch of branches) {
        condition(`${at}.branches`, branch.when, null);
        visit(at, branch.next);
      }
      if (node.next) visit(at, node.next);
    }
    for (const nodeId of Object.keys(scene.nodes)) if (!reached.has(nodeId)) say(`${where}.${nodeId}`, 'cannot be reached');
  }
  const { questionnaire } = content.story;
  if (!questionnaire?.length) return say('questionnaire', 'is empty');
  const offered = new Set();
  for (const question of questionnaire) {
    needs('cards', `questionnaire.${question.id}`, question.card);
    for (const answer of question.answers) {
      for (const [leaderId, points] of Object.entries(answer.points)) {
        needs('leaders', `questionnaire.${question.id}.${answer.id}`, leaderId);
        number(`questionnaire.${question.id}.${answer.id}`, points);
        offered.add(leaderId);
      }
    }
  }
  for (const id of Object.keys(content.leaders)) if (!offered.has(id)) say(`leaders.${id}`, 'no answer leads to it');
}

function checkRules(content, { say, needs, needsScene, number, condition }) {
  const { rules } = content;
  for (const key of ['ticksPerHour', 'dawnHour', 'duskHour', 'startReputation', 'startGold', 'maxLevel', 'maxDeployed',
    'maxTurns', 'maxUnits', 'handLimit', 'cardsPerBattle']) number(`rules.${key}`, rules[key]);
  for (const move of MOVES) number(`rules.map.moveSpeed.${move}`, rules.map.moveSpeed[move]);
  for (const [kind, id] of Object.entries(rules.battle.idleActions)) needs('actions', `rules.battle.idleActions.${kind}`, id);
  rules.campShop.flat().forEach((id) => needs('items', 'rules.campShop', id));
  rules.campHire.flat().forEach((id) => {
    needs('classes', 'rules.campHire', id);
    if (content.classes[id] && !content.classes[id].hireCost) say('rules.campHire', `offers ${id}, which has no price`);
  });
  needs('maps', 'rules.firstMap', rules.firstMap);
  needsScene('rules.openingScene', rules.openingScene);
  needsScene('rules.departureScene', rules.departureScene);
  rules.endings.forEach((ending, index) => {
    condition(`rules.endings[${index}]`, ending.when, null);
    needsScene(`rules.endings[${index}]`, ending.sceneId);
  });
  if (rules.endings.at(-1)?.when.type !== 'always') say('rules.endings', 'the last must always match');
}
