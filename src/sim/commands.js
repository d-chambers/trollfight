// Every command the player can give. A plan returns a reason why not, or a function that does it,
// so `check` and `issue` can never disagree. Fields and rules: docs/GDD.md section 10.

import { changeTactic, isCardUseless, persuade, playCard, retreatFrom } from './battle.js';
import { persuasionNow, reportBattle } from './contact.js';
import { planChoose, planNext } from './dialogue.js';
import { halt, homeBase, isVisible, leaveMap, place, recall, setOff, siteCentre, startMap, stopPursuit, visit } from './mapstate.js';
import { finishBattle } from './march.js';
import { planAnswer } from './newgame.js';
import { findPath } from './path.js';
import { costOf, moveOf, planCreateSquad, planDisband, planDismiss, planPlace, planRemove, planSetLeader, squadInfo } from './squads.js';
import { changeGold, changeItem, hasRoomFor, playerSquads } from './state.js';
import { planBuy, planHire, planRevive, planSell, planUseItem } from './trade.js';
import { canLead, changeClass, isArmyFull, promotions, TACTICS } from './units.js';

const MAX_NAME = 20;
const ARMY = ['march', 'camp'];
const plain = (run) => (content, game) => () => run(content, game);

/** Type to where it is legal and how it is planned. */
export const COMMANDS = {
  startMap: { where: ['camp'], plan: planStartMap },
  leaveMap: { where: ['march', 'victory', 'defeat'], plan: planLeaveMap },
  deploy: { where: ['march'], plan: planDeploy },
  move: { where: ['march'], plan: planMove },
  pursue: { where: ['march'], plan: planPursue },
  stop: { where: ['march'], plan: planStop },
  recall: { where: ['march'], plan: planRecall },
  hire: { where: ['march'], plan: planHire },
  revive: { where: ['march'], plan: planRevive },
  buy: { where: ['march'], plan: planBuy },
  sell: { where: ['march'], plan: planSell },
  useItem: { where: ARMY, plan: planUseItem },
  setTactic: { where: ['march', 'battle', 'camp'], plan: planSetTactic },
  playCard: { where: ['battle'], plan: planPlayCard },
  retreat: { where: ['battle'], plan: plain((content, game) => inBattle(content, game, (battle) => retreatFrom(battle, 'left'))) },
  persuade: { where: ['battle'], plan: planPersuade },
  discardCard: { where: [...ARMY, 'battle'], plan: planDiscard },
  createSquad: { where: ARMY, plan: planCreateSquad },
  disbandSquad: { where: ARMY, plan: planDisband },
  placeUnit: { where: ARMY, plan: planPlace },
  removeUnit: { where: ARMY, plan: planRemove },
  setLeader: { where: ARMY, plan: planSetLeader },
  renameSquad: { where: ARMY, plan: (content, game, { squadId, name }) => planRename(game, game.squads[squadId], name) },
  renameUnit: { where: ARMY, plan: (content, game, { unitId, name }) => planRename(game, game.units[unitId], name) },
  equip: { where: ARMY, plan: planEquip },
  promote: { where: ARMY, plan: planPromote },
  dismiss: { where: ARMY, plan: planDismiss },
  dialogueNext: { where: ['dialogue'], plan: planNext },
  dialogueChoose: { where: ['dialogue'], plan: planChoose },
  answer: { where: ['questionnaire'], plan: planAnswer },
};

// ---------------------------------------------------------------- the map

function planStartMap(content, game, { mapId }) {
  if (!content.maps[mapId]) return 'not_found';
  if (!game.mapsOpen.includes(mapId)) return 'map_locked';
  return () => startMap(content, game, mapId);
}

/** A stage that is won can be left, and one whose base has fallen, to try it again. Nothing goes on without the main leader. */
function planLeaveMap(content, game) {
  const { status, reason, revisit } = game.map;
  if (reason === 'leader_fallen') return 'leader_fallen';
  return status !== 'running' || revisit ? () => leaveMap(content, game) : 'not_won';
}

/** A player's squad on the map that can take orders, or the reason there is none. */
function commandable(game, squadId) {
  if (!game.squads[squadId]) return game.map.squads[squadId] ? 'not_yours' : 'not_found';
  const squad = game.map.deployed[squadId];
  if (!squad) return 'squad_not_deployed';
  if (squad.leaderless) return 'squad_leaderless';
  return squad.state === 'pushed' ? 'squad_busy' : squad;
}

function planDeploy(content, game, { squadId }) {
  const { map } = game;
  const squad = game.squads[squadId];
  if (!squad) return map.squads[squadId] ? 'not_yours' : 'not_found';
  if (map.deployed[squadId]) return 'squad_deployed';
  const base = homeBase(content, game);
  if (!base) return 'no_base';
  const { problems } = squadInfo(content, game, squadId);
  if (problems.length > 0) return problems[0];
  if (playerSquads(game).length >= content.rules.maxDeployed) return 'too_many_deployed';
  const cost = costOf(content, game, squad);
  if (game.gold < cost) return 'not_enough_gold';
  return () => {
    changeGold(content, game, -cost, { cause: 'deployed' });
    place(content, game, squadId, 'player', siteCentre(content, map.id, base.id));
  };
}

const isPoint = (point) => Number.isFinite(point?.x) && Number.isFinite(point?.y);

/** A plan that `check` can describe: the way and the hours it takes. */
const withRoute = (route, apply) => Object.assign(apply, { route });

function planMove(content, game, { squadId, to }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  if (!isPoint(to)) return 'bad_value';
  const route = previewPath(content, game, squadId, { x: to.x, y: to.y });
  if (!route) return 'unreachable';
  return withRoute(route, () => {
    if (squad.pursuing) stopPursuit(game, squad);
    setOff(squad, route.path);
  });
}

function planPursue(content, game, { squadId, targetId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  if (game.map.deployed[targetId]?.side !== 'enemy' || !isVisible(content, game, targetId)) return 'not_found';
  const route = previewPath(content, game, squadId, targetId);
  if (!route) return 'unreachable';
  return withRoute(route, () => {
    squad.pursuing = targetId;
    setOff(squad, route.path);
  });
}

/** The route a squad would take to a point, or to where a visible squad is now, and the hours it needs; or null. */
export function previewPath(content, game, squadId, to) {
  const squad = game.map?.deployed[squadId];
  const target = typeof to !== 'string' ? to : isVisible(content, game, to) ? game.map.deployed[to] : null;
  if (!squad || !game.squads[squadId] || !isPoint(target)) return null;
  const found = findPath(content, game.map, moveOf(content, game, game.squads[squadId]), squad, target);
  return found && { path: found.path, hours: found.cost / content.rules.map.pace };
}

function planStop(content, game, { squadId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  if (squad.path.length === 0 && !squad.pursuing) return 'no_effect';
  return () => {
    if (squad.pursuing) stopPursuit(game, squad);
    halt(squad);
    visit(content, game, squad);
  };
}

function planRecall(content, game, { squadId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  const base = homeBase(content, game);
  if (!base) return 'no_base';
  return squad.siteId === base.id ? () => recall(content, game, squadId, 'ordered') : 'not_at_site';
}

// ---------------------------------------------------------------- battle

function planSetTactic(content, game, { squadId, tactic }) {
  const squad = game.squads[squadId];
  if (!squad) return game.map?.squads[squadId] ? 'not_yours' : 'not_found';
  if (!TACTICS.includes(tactic)) return 'bad_value';
  if (squad.tactic === tactic) return 'no_effect';
  return () => {
    squad.tactic = tactic;
    if (game.map?.contact?.left === squadId) inBattle(content, game, (battle) => changeTactic(battle, 'left', tactic));
  };
}

/** Changes the running battle, passes its events on, and finishes it if that ended it. */
function inBattle(content, game, change) {
  const { battle } = game.map;
  const before = battle.log.length;
  change(battle);
  reportBattle(game, battle, before);
  if (battle.result) finishBattle(content, game);
}

const withoutCard = (cards, cardId) => cards.filter((_, index) => index !== cards.indexOf(cardId));

function planPlayCard(content, game, { cardId }) {
  if (!content.cards[cardId]) return 'not_found';
  if (!game.cards.includes(cardId)) return 'not_enough_items';
  if (isCardUseless(content, game.map.battle, 'left', cardId)) return 'no_effect';
  return () => {
    game.cards = withoutCard(game.cards, cardId);
    inBattle(content, game, (battle) => playCard(content, battle, 'left', cardId));
  };
}

function planDiscard(content, game, { cardId }) {
  if (!content.cards[cardId]) return 'not_found';
  if (!game.cards.includes(cardId)) return 'not_enough_items';
  return () => { game.cards = withoutCard(game.cards, cardId); };
}

function planPersuade(content, game) {
  const { battle } = game.map;
  if (!battle.input.wild) return 'not_wild';
  if (battle.persuaded) return 'already_tried';
  if (isArmyFull(content, game)) return 'army_full';
  return () => {
    const percent = persuasionNow(content, game);
    inBattle(content, game, () => persuade(battle, battle.input.right.leaderId, percent));
  };
}

// ---------------------------------------------------------------- the army

function planRename(game, thing, name) {
  if (!thing) return 'not_found';
  const text = typeof name === 'string' ? name.trim() : '';
  if (text.length === 0 || text.length > MAX_NAME) return 'bad_value';
  if (text === thing.name) return 'no_effect';
  return () => {
    thing.name = text;
    if (thing.character === 'leader') game.leaderName = text; // What everybody calls them in conversation.
  };
}

/** One piece each. The undead and beasts wear them too. */
function planEquip(content, game, { unitId, itemId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unit.equip === itemId) return 'no_effect';
  if (itemId !== null) {
    if (!content.items[itemId]) return 'not_found';
    if (content.items[itemId].type !== 'equipment') return 'wrong_target';
    if (!game.items[itemId]) return 'not_enough_items';
  }
  // The last one of a kind leaves its place in the bag to the piece that comes off.
  if (unit.equip && !hasRoomFor(content, game, unit.equip) && game.items[itemId] !== 1) return 'bag_full';
  return () => {
    const worn = unit.equip;
    if (itemId !== null) changeItem(content, game, itemId, -1);
    if (worn) changeItem(content, game, worn, 1);
    unit.equip = itemId;
  };
}

function planPromote(content, game, { unitId, classId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unit.dead) return 'unit_dead';
  const option = promotions(content, game, unitId).find((entry) => entry.classId === classId);
  if (!option) return 'not_found';
  if (!option.ok) return 'requirements_not_met';
  const leads = Object.values(game.squads).some(({ leaderId }) => leaderId === unitId);
  if (leads && !canLead(content, { ...unit, class: classId })) return 'cannot_lead';
  return () => changeClass(content, game, unit, classId);
}

// ---------------------------------------------------------------- checking and doing

/** @param {import('../core/types.js').GameState} game @returns {import('../core/types.js').Activity} */
export function activity(game) {
  if (game.dialogue) return 'dialogue';
  if (game.leaderType === null) return 'questionnaire';
  if (game.ended) return 'ended';
  if (game.map?.battle) return 'battle';
  if (game.map) return { running: 'march', won: 'victory', lost: 'defeat' }[game.map.status];
  return 'camp';
}

/** A reason why not, or a function that carries the command out. */
export function plan(content, game, command) {
  const entry = COMMANDS[command.type];
  if (!entry) throw new Error(`Unknown command type: ${command.type}`);
  return entry.where.includes(activity(game)) ? entry.plan(content, game, command) : 'wrong_activity';
}

/** For `move` and `pursue` the answer also has the `path` and the `hours` it takes. @returns {import('../core/types.js').CommandResult} */
export function check(content, game, command) {
  const planned = plan(content, game, command);
  return typeof planned === 'string' ? { ok: false, reason: planned } : { ok: true, ...planned.route };
}
