// Checks content for broken references and impossible maps. Returns a list of problems, empty when all is well.

import { enemyDefs, siteCentre } from './mapstate.js';
import { distance, findPath, speedAt } from './path.js';
import { inTheWay, isCell, MAX_SLOTS } from './squads.js';
import { ELEMENTS, GROWING, MOVES, STATS, TACTICS } from './units.js';

const ID = /^[a-z][a-z0-9_]*$/;
const TABLES = ['classes', 'actions', 'items', 'cards', 'terrain', 'characters', 'leaders', 'squads', 'maps'];
const ACTION_TYPES = ['blow', 'special', 'magic', 'drain', 'strike', 'halve', 'petrify', 'stun', 'charm', 'heal', 'kiss', 'none'];
const TARGETS = ['unit', 'squad', 'site', 'enemy', 'none'];
const SITE_TYPES = ['base', 'town', 'temple', 'gate'];
const SIZE = { S: 1, L: 2 };
/** Places nearer to each other than this many tiles would be drawn over each other. */
const APART = 2;

/** @param {import('../core/types.js').Content} content @returns {string[]} */
export function validateContent(content) {
  const problems = [];
  const say = (where, what) => void problems.push(`${where}: ${what}`);
  const need = (where, table, id) => { if (!content[table]?.[id]) say(where, `unknown ${table} '${id}'`); };
  const words = (where, ...texts) => { for (const text of texts) if (typeof text !== 'string' || text.trim() === '') say(where, 'words are missing'); };
  const number = (where, value, min = -Infinity, max = Infinity) => { if (!Number.isFinite(value) || value < min || value > max) say(where, `${value} is not a number from ${min} to ${max}`); };
  /** Flags by name, with the first place that reads or sets them. */
  const read = new Map();
  const written = new Set();
  const range = (where, { type, min, max }) => { if (min === undefined && max === undefined) say(where, `'${type}' needs a min or a max`); else number(where, (max ?? Infinity) >= (min ?? -Infinity) ? 0 : NaN); };
  const effects = (where, list = [], map) => { for (const effect of list) checkEffect(where, effect, map); };
  const scene = (where, id) => { if (!content.story.scenes[id]) say(where, `unknown scene '${id}'`); };

  function checkCondition(where, when, map) {
    const site = (id) => { if (map && !map.sites.some((entry) => entry.id === id)) say(where, `unknown site '${id}'`); };
    switch (when?.type) {
      case 'always': case 'time': case 'bossFallen': case 'night': case 'cleared': case 'armyFull': break;
      case 'flag': if (!read.has(when.flag)) read.set(when.flag, where); if (!ID.test(when.flag)) say(where, `'${when.flag}' is no name for a flag`); break;
      case 'reputation': case 'leaderAlignment': case 'leaderCharisma': case 'assets': case 'endingPoints': range(where, when); break;
      case 'gold': number(where, when.min); break;
      case 'sex': if (!['m', 'f'].includes(when.is)) say(where, "'sex' is m or f"); break;
      case 'all': case 'any': for (const part of when.of) checkCondition(where, part, map); break;
      case 'not': checkCondition(where, when.of, map); break;
      case 'hasCharacter': case 'inSquad': need(where, 'characters', when.characterId); break;
      case 'hasItem': need(where, 'items', when.itemId); break;
      case 'mapWon': need(where, 'maps', when.mapId); break;
      case 'siteOwner': case 'siteFound': case 'squadNear': site(when.siteId); break;
      case 'inBattle': if (when.enemyId && map && !enemyDefs(content, map.id).some(({ id }) => id === when.enemyId)) say(where, `unknown enemy '${when.enemyId}'`); break;
      default: say(where, `unknown condition '${when?.type}'`);
    }
  }
  function checkEffect(where, effect, map) {
    switch (effect.type) {
      case 'startingSquads': case 'squadSurrenders': case 'squadDies': case 'breakWalls': case 'loseAllGold': case 'randomGear': break;
      case 'flag':
        written.add(effect.flag);
        if (!ID.test(effect.flag)) say(where, `'${effect.flag}' is no name for a flag`);
        if (!['boolean', 'number', 'string'].includes(typeof effect.value)) say(where, `flag '${effect.flag}' needs a value`);
        if (![undefined, 'mapWon'].includes(effect.until)) say(where, `flag '${effect.flag}' cannot last until '${effect.until}'`);
        break;
      case 'when': checkCondition(where, effect.if, map); if (!effect.then) say(where, "'when' needs a then"); effects(where, effect.then, map); effects(where, effect.else, map); break;
      case 'takeItem': need(where, 'items', effect.itemId); number(where, effect.count ?? 1, 1); break;
      case 'openMap': need(where, 'maps', effect.mapId); break;
      case 'reputation': case 'gold': case 'leaderAlignment': number(where, effect.amount); break;
      case 'item': need(where, 'items', effect.itemId); number(where, effect.count, 1); break;
      case 'card': if (effect.cardId) need(where, 'cards', effect.cardId); break;
      case 'recruit': if (!content.characters[effect.characterId]?.class) say(where, `'${effect.characterId}' cannot be recruited`); break;
      case 'squadJoins': checkSquad(where, effect.squad); break;
      case 'dialogue': scene(where, effect.sceneId); break;
      case 'revealSite': if (map && !map.sites.some(({ id }) => id === effect.siteId)) say(where, `unknown site '${effect.siteId}'`); break;
      case 'message': words(where, effect.text); break;
      default: say(where, `unknown effect '${effect.type}'`);
    }
  }
  function rows(at, both) {
    if (both.length !== 2) say(at, 'needs two rows');
    for (const { action, count, turns = [] } of both) {
      for (const id of [action, ...turns.flat()]) need(at, 'actions', id);
      number(`${at} count`, count, 1, 9);
    }
  }
  function checkSquad(where, { name, tactic, members }) {
    words(where, name);
    if (!TACTICS.includes(tactic)) say(where, `unknown tactic '${tactic}'`);
    if (!members.some(({ leader }) => leader)) return say(where, 'needs a leader');
    if (members.filter(({ leader }) => leader).length !== 1) say(where, 'has more than one leader');
    const placed = [];
    for (const member of members) {
      const isMain = member.class === 'leader';
      const def = isMain ? { size: 'S', canLead: true } : content.classes[member.class ?? content.characters[member.character]?.class];
      if (!def) { say(where, `unknown member '${member.class ?? member.character}'`); continue; }
      if (member.leader && !member.character && !def.canLead) say(where, `'${member.class ?? member.character}' cannot lead`);
      if (!isMain && !member.character) number(`${where} level`, member.level, 1, content.rules.maxLevel);
      const size = SIZE[def.size];
      if (!isCell(size, member.row, member.col)) say(where, `'${member.class ?? member.character}' stands outside the grid, in row ${member.row}, col ${member.col}`);
      const place = { size, row: member.row, col: member.col };
      if (placed.some((other) => inTheWay(other, place))) say(where, `'${member.class ?? member.character}' stands in somebody's way in row ${member.row}, col ${member.col}`);
      placed.push(place);
    }
    if (placed.reduce((sum, { size }) => sum + size, 0) > MAX_SLOTS) say(where, 'is too big');
  }

  for (const table of TABLES) {
    for (const [id, entry] of Object.entries(content[table] ?? {})) if (entry.id !== id || !ID.test(id)) say(`${table}.${id}`, 'has the wrong id');
  }

  for (const def of Object.values(content.classes)) {
    const at = `classes.${def.id}`;
    words(at, def.name, def.text);
    if (!SIZE[def.size]) say(at, `unknown size '${def.size}'`);
    if (!MOVES.includes(def.move)) say(at, `unknown move '${def.move}'`);
    for (const stat of STATS) number(`${at}.base.${stat}`, def.base[stat], ['cha', 'ali', 'luk'].includes(stat) || (stat === 'hp' && def.undead) ? 0 : 1, 200);
    for (const stat of GROWING) number(`${at}.growth.${stat}`, def.growth[stat], 0, 20);
    for (const element of ELEMENTS) number(`${at}.resist.${element}`, def.resist[element], -100, 200);
    number(`${at}.cost`, def.cost.first, 0);
    rows(at, def.rows);
    for (const id of [...(def.from ?? []), ...(def.hires ?? []), ...[def.dayForm, def.formOf].filter(Boolean)]) need(at, 'classes', id);
    if (def.from && !def.needs) say(at, 'needs conditions');
    if (def.needs?.item) need(at, 'items', def.needs.item);
    if (def.dayForm && content.classes[def.dayForm]?.formOf !== def.id) say(at, 'its day form does not know it');
  }
  for (const def of Object.values(content.actions)) {
    const at = `actions.${def.id}`;
    words(at, def.name, def.fx, def.sfx);
    if (!ACTION_TYPES.includes(def.type)) say(at, `unknown type '${def.type}'`);
    if (def.elements.length === 0 || !def.elements.every((element) => ELEMENTS.includes(element))) say(at, 'has a wrong element');
    if (!['attack', 'cast'].includes(def.anim)) say(at, 'has a wrong anim');
  }
  for (const def of Object.values(content.items)) {
    const at = `items.${def.id}`;
    words(at, def.name, def.text);
    number(`${at}.price`, def.price, 1);
    if (def.type === 'equipment') {
      if (def.element && !ELEMENTS.includes(def.element)) say(at, 'has a wrong element');
      if (!def.stats && !def.resist) say(at, 'does nothing');
    } else if (def.type === 'story') {
      if (def.use) say(at, 'a story item cannot be used');
    } else if (def.type !== 'consumable') say(at, `unknown type '${def.type}'`);
    else if (!TARGETS.includes(def.target) || !def.use) say(at, 'cannot be used');
    if (def.use?.type === 'change' && !Object.values(content.classes).some(({ needs }) => needs?.item === def.id)) say(at, 'changes nobody');
    for (const { class: id } of def.use?.of ?? []) need(at, 'classes', id);
    if (def.use?.small) need(at, 'classes', def.use.small);
  }
  if (Object.keys(content.items).length > 200) say('items', 'there are too many');
  for (const def of Object.values(content.cards)) {
    words(`cards.${def.id}`, def.name, def.drawText, def.battleText);
    for (const stat of Object.keys(def.bonus)) if (!STATS.includes(stat)) say(`cards.${def.id}`, `unknown stat '${stat}'`);
    const question = content.story.questions[def.id];
    if (!question || question.answers.length !== 3) { say(`questions.${def.id}`, 'needs three answers'); continue; }
    words(`questions.${def.id}`, question.text, ...question.answers.map(({ text }) => text));
    for (const { points } of question.answers) for (const type of Object.keys(content.leaders)) number(`questions.${def.id}`, points[type], 1, 5);
  }
  // Otherwise the last recruits of a full army would have no name left.
  for (const [kind, list] of Object.entries(content.story.names)) if (new Set(list).size <= content.rules.maxUnits) say(`names.${kind}`, 'are fewer than an army may have people');
  const chars = new Set();
  for (const def of Object.values(content.terrain)) {
    if (def.char.length !== 1 || chars.has(def.char)) say(`terrain.${def.id}`, 'needs a letter of its own');
    chars.add(def.char);
    for (const move of MOVES) number(`terrain.${def.id}.${move}`, def.speed[move], 0, 7);
  }
  for (const def of Object.values(content.characters)) {
    words(`characters.${def.id}`, def.name, def.title);
    if (def.side !== undefined && !['player', 'enemy', 'neutral'].includes(def.side)) say(`characters.${def.id}`, `unknown side '${def.side}'`);
    if (def.class) { need(`characters.${def.id}`, 'classes', def.class); for (const { stats } of [def, ...(def.later ?? [])]) for (const stat of STATS) number(`characters.${def.id}.${stat}`, stats[stat], 0); }
    if (def.rows) rows(`characters.${def.id}`, def.rows);
    for (const id of def.hires ?? []) need(`characters.${def.id}`, 'classes', id);
  }
  for (const def of Object.values(content.leaders)) {
    need(`leaders.${def.id}`, 'classes', def.class);
    for (const id of [def.own, ...def.squads]) need(`leaders.${def.id}`, 'squads', id);
    for (const id of def.reserve) need(`leaders.${def.id}`, 'classes', id);
  }
  for (const def of Object.values(content.squads)) checkSquad(`squads.${def.id}`, def);

  const { rules } = content;
  for (const id of [...rules.spoils, ...rules.trader.goods]) need('rules', 'items', id);
  for (const id of [rules.firstMap, rules.trialMap]) need('rules', 'maps', id);
  for (const id of [rules.openingScene, rules.departureScene]) scene('rules', id);

  for (const def of Object.values(content.story.scenes)) {
    const at = `scenes.${def.id}`;
    const reached = new Set([def.start]);
    for (const id of reached) {
      const node = def.nodes[id];
      if (!node) { say(at, `unknown node '${id}'`); continue; }
      for (const { speaker, text } of node.lines) { words(at, text); if (speaker !== null) need(at, 'characters', speaker); }
      if (node.choices && (node.lines.length === 0 || node.choices.every(({ when }) => when))) say(at, `node '${id}' can leave the player without a choice`);
      effects(at, node.effects);
      for (const choice of node.choices ?? []) { words(at, choice.text); effects(at, choice.effects); if (choice.when) checkCondition(at, choice.when); if (choice.next) reached.add(choice.next); }
      for (const { when, next } of node.branches ?? []) { checkCondition(at, when); reached.add(next); }
      if (node.next) reached.add(node.next);
      if (node.lines.length === 0 && [node.next, ...(node.branches ?? []).map(({ next }) => next)].some((next) => def.nodes[next]?.lines.length === 0)) say(at, `node '${id}' leads from silence to silence`);
    }
    for (const id of Object.keys(def.nodes)) if (!reached.has(id)) say(at, `node '${id}' is never reached`);
  }

  for (const map of Object.values(content.maps)) checkMap(map);

  const { endings } = content;
  for (const id of endings.points) need('endings.points', 'items', id);
  for (const { id, card, kind, title, text, when } of endings.list) {
    const at = `endings.${id}`;
    need(at, 'cards', card);
    words(at, title, ...text);
    if (!['good', 'middling', 'bad'].includes(kind)) say(at, `unknown kind '${kind}'`);
    checkCondition(at, when);
  }
  if (endings.list.at(-1).when.type !== 'always') say('endings', 'the last one must take whatever is left');
  for (const [id, text] of Object.entries(endings.partings)) { need('endings.partings', 'characters', id); words(`endings.partings.${id}`, text); }

  for (const [flag, where] of read) if (!written.has(flag)) say(where, `flag '${flag}' is asked for, but nothing ever sets it`);
  return problems;

  function checkMap(map) {
    const at = `maps.${map.id}`;
    words(at, map.name, map.briefing, map.music);
    for (const layer of ['terrain', 'overlay']) {
      if (map[layer].length !== map.height || map[layer].some((row) => row.length !== map.width)) return say(at, `${layer} has the wrong size`);
    }
    if (map.terrain.some((row) => [...row].some((char) => !chars.has(char)))) return say(at, 'terrain has an unknown letter');
    if (map.overlay.some((row) => /[^.#]/.test(row))) say(at, 'overlay has an unknown letter');
    const enemies = enemyDefs(content, map.id);
    const ids = [...map.sites, ...map.buried, ...enemies, ...map.events].map(({ id }) => id);
    for (const id of new Set(ids.filter((one, index) => ids.indexOf(one) !== index))) say(at, `the id '${id}' is used twice`);
    for (const key of ['startHour', 'deadline', 'enemyLimit', 'spawnHours']) number(`${at}.${key}`, map[key], 0);
    const isInside = ({ x, y }) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < map.width && y < map.height;
    const bases = Object.fromEntries(['player', 'enemy'].map((side) => [side, map.sites.filter(({ type, owner }) => type === 'base' && owner === side)]));
    if (bases.player.length !== 1 || bases.enemy.length !== 1) return say(at, 'each side needs one base');
    if (!isInside(bases.player[0]) || !isInside(bases.enemy[0])) return say(at, 'a base is off the map');
    const home = siteCentre(content, map.id, bases.player[0].id);
    const canGo = (move, id) => Boolean(findPath(content, { id: map.id }, move, home, siteCentre(content, map.id, id)));
    if (map.enemies.filter(({ boss }) => boss).length !== 1) say(at, 'needs one boss');
    for (const site of map.sites) {
      const where = `${at}.${site.id}`;
      words(where, site.name, site.text, ...(site.textAfter === undefined ? [] : [site.textAfter]));
      if (!SITE_TYPES.includes(site.type)) say(where, `unknown type '${site.type}'`);
      if (!isInside(site)) { say(where, 'is off the map'); continue; }
      if (['base', 'town'].includes(site.type)) for (const key of ['population', 'morale', 'favour']) number(`${where}.${key}`, site[key], 0, key === 'population' ? 100000 : 100);
      if (site.type === 'gate') need(`${where}.opens`, 'maps', site.opens);
      else if (!['player', 'enemy', 'neutral'].includes(site.owner)) say(where, `unknown owner '${site.owner}'`);
      if (site.look !== undefined && !ID.test(site.look)) say(where, 'look is not an id');
      for (const id of site.shop ?? []) need(`${where}.shop`, 'items', id);
      effects(`${where}.onFree`, site.onFree, map);
      effects(`${where}.onVisit`, site.onVisit, map);
      for (const other of map.sites) if (other.id < site.id && distance(site, other) < APART) say(where, `stands on top of '${other.id}'`);
      const onFoot = canGo('plains', site.id);
      if (!onFoot && !site.needsFlight) say(where, 'cannot be reached on foot: open a way, or say needsFlight: true');
      if (onFoot && site.needsFlight) say(where, 'says needsFlight, but can be reached on foot');
      if (!onFoot && !canGo('low_sky', site.id)) say(where, 'cannot be reached at all');
      if (site.type === 'base' && !onFoot && !map.noGroundRoute) say(where, 'no way on foot joins the two bases, so the enemy\'s foot squads never leave: open one, or say noGroundRoute: true on the map');
    }
    for (const spot of map.buried) {
      if (!isInside(spot)) say(`${at}.${spot.id}`, 'is off the map');
      else if (speedAt(content, { id: map.id }, 'low_sky', { x: spot.x + 0.5, y: spot.y + 0.5 }) <= 1) say(`${at}.${spot.id}`, 'lies inside a wall');
      if (spot.item) need(`${at}.${spot.id}`, 'items', spot.item);
    }
    for (const { class: id, terrain, level } of map.wild) {
      need(`${at}.wild`, 'classes', id);
      number(`${at}.wild.${id}`, level, 1);
      if (terrain === null) continue;
      need(`${at}.wild.${id}`, 'terrain', terrain);
      if (content.terrain[terrain] && !map.terrain.some((row) => row.includes(content.terrain[terrain].char))) say(`${at}.wild.${id}`, `lives on ${terrain}, of which the map has none`);
    }
    for (const enemy of enemies) {
      checkSquad(`${at}.${enemy.id}`, enemy);
      number(`${at}.${enemy.id}.times`, enemy.times, 1);
      if (!['hold', 'capture', 'hunt'].includes(enemy.order)) say(`${at}.${enemy.id}`, `unknown order '${enemy.order}'`);
      if (enemy.next && !enemy.boss) say(`${at}.${enemy.id}`, 'only a boss can have somebody take his place');
      effects(`${at}.${enemy.id}.onMeet`, enemy.onMeet, map);
      effects(`${at}.${enemy.id}.onBeaten`, enemy.onBeaten, map);
    }
    for (const event of map.events) { checkCondition(`${at}.${event.id}`, event.when, map); effects(`${at}.${event.id}`, event.effects, map); }
    for (const goal of map.goals) { words(at, goal.text); checkCondition(at, goal.when, map); }
    effects(`${at}.onWin`, map.onWin, map);
    if (map.army) checkArmy(`${at}.army`, map.army);
    for (const id of [map.intro, map.outro, map.camp].filter(Boolean)) scene(at, id);
    for (const id of map.unlocks) need(at, 'maps', id);
  }

  function checkArmy(at, { password, leaderName, gold, own, squads, reserve }) {
    words(at, password, leaderName);
    if (password !== password.trim().toUpperCase()) say(at, 'its password must be in capitals');
    number(`${at}.gold`, gold, 0);
    for (const type of Object.keys(content.leaders)) {
      if (!own[type] || squads[type]?.length !== 3) { say(at, `needs an own squad and three others for '${type}'`); continue; }
      checkSquad(`${at}.own.${type}`, own[type]);
      for (const squad of squads[type]) checkSquad(`${at}.squads.${squad.id}`, squad);
    }
    for (const { class: id, level } of reserve) { need(`${at}.reserve`, 'classes', id); number(`${at}.reserve.${id}`, level, 1); }
  }
}
