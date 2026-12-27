// Checks content for broken references and impossible maps. Returns a list of problems, empty when all is well.

import { siteCentre } from './mapstate.js';
import { findPath, speedAt } from './path.js';
import { inTheWay, isCell, MAX_SLOTS } from './squads.js';
import { ELEMENTS, GROWING, MOVES, STATS, TACTICS } from './units.js';

const ID = /^[a-z][a-z0-9_]*$/;
const TABLES = ['classes', 'actions', 'items', 'cards', 'terrain', 'characters', 'leaders', 'squads', 'maps'];
const ACTION_TYPES = ['blow', 'special', 'magic', 'drain', 'strike', 'halve', 'petrify', 'stun', 'charm', 'heal', 'kiss', 'none'];
const TARGETS = ['unit', 'squad', 'site', 'enemy', 'none'];
const SIZE = { S: 1, L: 2 };

/** @param {import('../core/types.js').Content} content @returns {string[]} */
export function validateContent(content) {
  const problems = [];
  const say = (where, what) => void problems.push(`${where}: ${what}`);
  const need = (where, table, id) => { if (!content[table]?.[id]) say(where, `unknown ${table} '${id}'`); };
  const words = (where, ...texts) => { for (const text of texts) if (typeof text !== 'string' || text.trim() === '') say(where, 'words are missing'); };
  const number = (where, value, min = -Infinity, max = Infinity) => { if (!Number.isFinite(value) || value < min || value > max) say(where, `${value} is not a number from ${min} to ${max}`); };
  const effects = (where, list = []) => { for (const effect of list) checkEffect(where, effect); };
  const scene = (where, id) => { if (!content.story.scenes[id]) say(where, `unknown scene '${id}'`); };

  function checkCondition(where, when, map) {
    const site = (id) => { if (map && !map.sites.some((entry) => entry.id === id)) say(where, `unknown site '${id}'`); };
    switch (when?.type) {
      case 'always': case 'flag': case 'reputation': case 'leaderAlignment': case 'gold': case 'time': case 'bossFallen': break;
      case 'all': case 'any': for (const part of when.of) checkCondition(where, part, map); break;
      case 'not': checkCondition(where, when.of, map); break;
      case 'hasCharacter': need(where, 'characters', when.characterId); break;
      case 'hasItem': need(where, 'items', when.itemId); break;
      case 'mapWon': need(where, 'maps', when.mapId); break;
      case 'siteOwner': case 'siteFound': case 'squadNear': site(when.siteId); break;
      case 'inBattle': if (when.enemyId && map && !map.enemies.some(({ id }) => id === when.enemyId)) say(where, `unknown enemy '${when.enemyId}'`); break;
      default: say(where, `unknown condition '${when?.type}'`);
    }
  }
  function checkEffect(where, effect) {
    switch (effect.type) {
      case 'flag': case 'startingSquads': break;
      case 'reputation': case 'gold': number(where, effect.amount); break;
      case 'item': need(where, 'items', effect.itemId); number(where, effect.count, 1); break;
      case 'card': if (effect.cardId) need(where, 'cards', effect.cardId); break;
      case 'recruit': if (!content.characters[effect.characterId]?.class) say(where, `'${effect.characterId}' cannot be recruited`); break;
      case 'squadJoins': checkSquad(where, effect.squad); break;
      case 'dialogue': scene(where, effect.sceneId); break;
      case 'revealSite': break;
      case 'message': words(where, effect.text); break;
      default: say(where, `unknown effect '${effect.type}'`);
    }
  }
  function checkSquad(where, { name, tactic, members }) {
    words(where, name);
    if (!TACTICS.includes(tactic)) say(where, `unknown tactic '${tactic}'`);
    if (members.filter(({ leader }) => leader).length !== 1) say(where, 'needs one leader');
    const placed = [];
    for (const member of members) {
      const isMain = member.class === 'leader';
      const def = isMain ? { size: 'S', canLead: true } : content.classes[member.class ?? content.characters[member.character]?.class];
      if (!def) { say(where, `unknown member '${member.class ?? member.character}'`); continue; }
      if (member.leader && !def.canLead) say(where, `'${member.class}' cannot lead`);
      if (!isMain && !member.character) number(`${where} level`, member.level, 1, content.rules.maxLevel);
      const size = SIZE[def.size];
      if (!isCell(size, member.row, member.col)) say(where, 'a member stands outside the grid');
      const place = { size, row: member.row, col: member.col };
      if (placed.some((other) => inTheWay(other, place))) say(where, 'two members stand in one cell');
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
    if (def.rows.length !== 2) say(at, 'needs two rows');
    for (const { action, count } of def.rows) { need(at, 'actions', action); number(`${at} count`, count, 1, 9); }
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
    } else if (!TARGETS.includes(def.target) || !def.use) say(at, 'cannot be used');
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
  const chars = new Set();
  for (const def of Object.values(content.terrain)) {
    if (def.char.length !== 1 || chars.has(def.char)) say(`terrain.${def.id}`, 'needs a letter of its own');
    chars.add(def.char);
    for (const move of MOVES) number(`terrain.${def.id}.${move}`, def.speed[move], 0, 7);
  }
  for (const def of Object.values(content.characters)) {
    words(`characters.${def.id}`, def.name, def.title);
    if (def.side !== undefined && !['player', 'enemy', 'neutral'].includes(def.side)) say(`characters.${def.id}`, `unknown side '${def.side}'`);
    if (def.class) { need(`characters.${def.id}`, 'classes', def.class); for (const stat of STATS) number(`characters.${def.id}.${stat}`, def.stats[stat], 0); }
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
  return problems;

  function checkMap(map) {
    const at = `maps.${map.id}`;
    words(at, map.name, map.briefing, map.music);
    for (const layer of ['terrain', 'overlay']) {
      if (map[layer].length !== map.height || map[layer].some((row) => row.length !== map.width)) return say(at, `${layer} has the wrong size`);
    }
    if (map.terrain.some((row) => [...row].some((char) => !chars.has(char)))) return say(at, 'terrain has an unknown letter');
    if (map.overlay.some((row) => /[^.#]/.test(row))) say(at, 'overlay has an unknown letter');
    const ids = [...map.sites, ...map.buried, ...map.enemies, ...map.events].map(({ id }) => id);
    if (new Set(ids).size !== ids.length) say(at, 'an id is used twice');
    const isInside = ({ x, y }) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < map.width && y < map.height;
    const bases = Object.fromEntries(['player', 'enemy'].map((side) => [side, map.sites.filter(({ type, owner }) => type === 'base' && owner === side)]));
    if (bases.player.length !== 1 || bases.enemy.length !== 1) return say(at, 'each side needs one base');
    if (map.enemies.filter(({ boss }) => boss).length !== 1) say(at, 'needs one boss');
    for (const site of map.sites) {
      const where = `${at}.${site.id}`;
      words(where, site.name, site.text);
      if (!isInside(site)) { say(where, 'is off the map'); continue; }
      if (site.type !== 'temple') for (const key of ['population', 'morale', 'favour']) number(`${where}.${key}`, site[key], 0, key === 'population' ? 50000 : 100);
      if (site.look !== undefined && !ID.test(site.look)) say(where, 'look is not an id');
      for (const id of site.shop ?? []) need(where, 'items', id);
      effects(where, site.onFree);
      // Everybody on foot must be able to go everywhere.
      if (!findPath(content, { id: map.id }, 'plains', siteCentre(content, map.id, bases.player[0].id), siteCentre(content, map.id, site.id))) say(where, 'cannot be reached on foot');
    }
    for (const spot of map.buried) {
      if (!isInside(spot)) say(`${at}.${spot.id}`, 'is off the map');
      else if (speedAt(content, { id: map.id }, 'plains', { x: spot.x + 0.5, y: spot.y + 0.5 }) === 0) say(`${at}.${spot.id}`, 'lies where nobody can walk');
      if (spot.item) need(`${at}.${spot.id}`, 'items', spot.item);
    }
    for (const { class: id, terrain, level } of map.wild) { need(at, 'classes', id); if (terrain !== null) need(at, 'terrain', terrain); number(at, level, 1); }
    for (const enemy of map.enemies) {
      checkSquad(`${at}.${enemy.id}`, enemy);
      number(`${at}.${enemy.id}.times`, enemy.times, 1);
      if (!['hold', 'capture', 'hunt'].includes(enemy.order)) say(`${at}.${enemy.id}`, `unknown order '${enemy.order}'`);
    }
    for (const event of map.events) { checkCondition(`${at}.${event.id}`, event.when, map); effects(`${at}.${event.id}`, event.effects); }
    for (const goal of map.goals) { words(at, goal.text); checkCondition(at, goal.when, map); }
    effects(at, map.onWin);
    for (const id of [map.intro, map.outro, map.camp].filter(Boolean)) scene(at, id);
    for (const id of map.unlocks) need(at, 'maps', id);
  }
}
