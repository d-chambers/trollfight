// Checks a loaded game, so that a damaged save is refused instead of crashing later.

import { enemyDefs } from './mapstate.js';
import { inTheWay, isCell, MAX_SLOTS } from './squads.js';
import { STATS, TACTICS } from './units.js';

const SIZE = { S: 1, L: 2 };

const SIDES = ['player', 'enemy', 'neutral'];

/** @param {import('../core/types.js').Content} content @returns {string[]} problems, empty when the game is sound */
export function validateGame(content, data) {
  try {
    return problemsIn(content, data);
  } catch (error) {
    return [`unreadable: ${error.message}`];
  }
}

function problemsIn(content, game) {
  const problems = [];
  const say = (what) => void problems.push(what);
  const number = (name, value, min = -Infinity, max = Infinity) => {
    if (!Number.isFinite(value) || value < min || value > max) say(`${name} is ${value}`);
  };
  findBadValues(game, 'game', say);
  number('rng', game.rng.s, 0);
  number('steps', game.steps, 0);
  number('nextId', game.nextId, 1);
  number('gold', game.gold, 0);
  number('reputation', game.reputation, 0, 100);
  if (typeof game.leaderName !== 'string') say('leaderName is missing');
  for (const key of ['events', 'dialogueQueue', 'answers', 'cards', 'questions', 'changes', 'typeOrder', 'passing', 'owed']) if (!Array.isArray(game[key])) say(`${key} is not a list`);
  for (const { itemId, count, characterId, squad } of Array.isArray(game.owed) ? game.owed : []) {
    if (itemId ? !content.items[itemId] || !(count > 0) : squad ? !Array.isArray(squad.members) : !content.characters[characterId]) say('something unknown is waiting to be handed over');
  }
  if (game.leaderType !== null) {
    if (!content.leaders[game.leaderType]) say(`unknown leader type '${game.leaderType}'`);
    if (!game.units[game.leaderId]) say('the leader is missing');
  }
  checkUnits(content, game.units, 'units', say, number);
  checkSquads(content, game.squads, game.units, 'squads', say);
  for (const [id, count] of Object.entries(game.items)) {
    if (!content.items[id]) say(`unknown item '${id}'`);
    number(`items.${id}`, count, 1);
  }
  for (const id of [...game.cards, ...game.questions, game.lastCard]) if (!content.cards[id]) say(`unknown card '${id}'`);
  if (!content.rules.difficulty[game.difficulty]) say(`unknown difficulty '${game.difficulty}'`);
  for (const id of [...game.mapsWon, ...game.mapsOpen]) if (!content.maps[id]) say(`unknown map '${id}'`);
  const { scenes } = content.story;
  if (game.dialogue && !scenes[game.dialogue.sceneId]?.nodes[game.dialogue.nodeId]) say('dialogue is at an unknown node');
  for (const { sceneId, visit } of game.dialogueQueue) if (visit ? !game.map?.sites[visit] : !scenes[sceneId]) say(`unknown scene '${sceneId ?? visit}'`);
  for (const key of ['battles', 'won', 'kills', 'losses', 'freed', 'days']) number(`stats.${key}`, game.stats[key], 0);
  if (game.map !== null) checkMap(content, game, say, number);
  for (const [id, { gave, sites }] of Object.entries(game.places)) checkPlaces(content, id, gave, sites, say);
  if (game.ended !== null && !content.endings.list.some(({ id }) => id === game.ended.id)) say(`unknown ending '${game.ended.id}'`);
  return problems;
}

function checkPlaces(content, mapId, gave, sites, say) {
  const def = content.maps[mapId];
  if (!def) return say(`unknown map '${mapId}'`);
  for (const id of [...gave, ...Object.keys(sites ?? {})]) if (!def.sites.some((site) => site.id === id)) say(`unknown site '${id}'`);
  for (const [id, { owner }] of Object.entries(sites ?? {})) if (!SIDES.includes(owner)) say(`site '${id}' has no owner`);
}

/** JSON turns NaN and Infinity into null, so numbers are also checked where they are expected. */
function findBadValues(value, where, say) {
  if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) say(`${where} is ${value}`);
  if (value === null || typeof value !== 'object') return;
  for (const [key, inner] of Object.entries(value)) findBadValues(inner, `${where}.${key}`, say);
}

function checkUnits(content, units, name, say, number) {
  for (const [id, unit] of Object.entries(units)) {
    const where = `${name}.${id}`;
    if (unit.id !== id) say(`${where} has the wrong id`);
    if (!content.classes[unit.class]) say(`${where} has unknown class '${unit.class}'`);
    if (unit.character !== null && !content.characters[unit.character]) say(`${where} is unknown character '${unit.character}'`);
    number(`${where}.hp`, unit.hp, 0);
    number(`${where}.level`, unit.level, 1);
    number(`${where}.exp`, unit.exp, 0);
    for (const stat of STATS) number(`${where}.stats.${stat}`, unit.stats[stat], 0);
    if (typeof unit.dead !== 'boolean') say(`${where}.dead is ${unit.dead}`);
    if (unit.equip !== null && content.items[unit.equip]?.type !== 'equipment') say(`${where} wears unknown '${unit.equip}'`);
  }
}

function checkSquads(content, squads, units, name, say) {
  const placed = new Set();
  for (const [id, squad] of Object.entries(squads)) {
    const where = `${name}.${id}`;
    if (squad.id !== id) say(`${where} has the wrong id`);
    if (!TACTICS.includes(squad.tactic)) say(`${where} has unknown tactic '${squad.tactic}'`);
    if (!squad.members.some((member) => member.unitId === squad.leaderId)) say(`${where} has no leader`);
    const taken = [];
    let slots = 0;
    for (const { unitId, row, col } of squad.members) {
      const kind = content.classes[units[unitId]?.class];
      if (!kind) {
        say(`${where} holds missing unit ${unitId}`);
        continue;
      }
      if (placed.has(unitId)) say(`${unitId} is in two squads`);
      placed.add(unitId);
      const size = SIZE[kind.size];
      slots += size;
      if (!isCell(size, row, col)) say(`${where} has ${unitId} outside the grid`);
      if (taken.some((other) => inTheWay(other, { size, row, col }))) say(`${where} has two units in one cell`);
      taken.push({ size, row, col });
    }
    if (slots > MAX_SLOTS) say(`${where} uses ${slots} slots`);
  }
}

function checkMap(content, game, say, number) {
  const { map } = game;
  const def = content.maps[map.id];
  if (!def) return say(`unknown map '${map.id}'`);
  number('map.tick', map.tick, 0);
  number('map.noons', map.noons, 0);
  number('map.nextSpawn', map.nextSpawn, 0);
  if (!['running', 'won', 'lost'].includes(map.status)) say(`map status is '${map.status}'`);
  checkUnits(content, map.units, 'map.units', say, number);
  checkSquads(content, map.squads, map.units, 'map.squads', say);
  for (const id of Object.keys(map.units)) if (game.units[id]) say(`${id} is on both sides`);
  for (const { id } of def.sites) if (!SIDES.includes(map.sites[id]?.owner)) say(`site '${id}' has no owner`);
  for (const [id, squad] of Object.entries(map.deployed)) {
    if (!(squad.side === 'player' ? game.squads : map.squads)[id]) say(`deployed squad '${id}' does not exist`);
    number(`${id}.x`, squad.x, 0, def.width);
    number(`${id}.y`, squad.y, 0, def.height);
    number(`${id}.readyTick`, squad.readyTick, 0);
    if (!Array.isArray(squad.path)) say(`${id} has no path`);
    if (squad.enemyId !== undefined && !enemyDefs(content, map.id).some((enemy) => enemy.id === squad.enemyId)) say(`${id} is unknown enemy '${squad.enemyId}'`);
    if (squad.siteId !== null && !map.sites[squad.siteId]) say(`${id} stands on unknown site '${squad.siteId}'`);
  }
  for (const id of Object.keys(map.sites)) if (!def.sites.some((site) => site.id === id)) say(`unknown site '${id}'`);
  if (map.meeting && !(map.deployed[map.meeting.left] && map.deployed[map.meeting.right])) say('a meeting without its squads');
  if (map.battle && !(map.deployed[map.contact?.left] && map.deployed[map.contact?.right])) say('there is a battle without its squads');
}
