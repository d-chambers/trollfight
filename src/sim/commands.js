// Every command the player can give. A plan returns a reason why not, or a function that does it,
// so `check` and `issue` can never disagree.

import { changeTactic, playCard, retreatFrom } from './battle.js';
import { isHandTooFull, planGiveUpCard } from './cards.js';
import { reportBattle } from './contact.js';
import { planChoose, planNext } from './dialogue.js';
import { endPursuit, halt, leaveMap, place, siteCentre, setOff, siteDef, startMap, recall } from './mapstate.js';
import { finishBattle } from './march.js';
import { planAnswer } from './newgame.js';
import { distance, findPath, pathCost } from './path.js';
import { planBuy, planHire, planRevive, planSell, planUseItem } from './shop.js';
import { costOf, dismissUnit, paceOf, planCreateSquad, planDisband, planPlace, planRemove, planSetLeader, squadInfo } from './squads.js';
import { changeGold, changeItem, emit, livingArmy, squadHolding } from './state.js';
import { clampHp, fits, promote, promotions, TACTICS } from './units.js';

const MAX_NAME = 20;
const ARMY = ['march', 'camp'];

/** Type to where it is legal and how it is planned. */
export const COMMANDS = {
  startMap: { where: ['camp'], plan: planStartMap },
  leaveMap: { where: ['victory'], plan: (content, game) => () => leaveMap(content, game) },
  deploy: { where: ['march'], plan: planDeploy },
  move: { where: ['march'], plan: planMove },
  pursue: { where: ['march'], plan: planPursue },
  stop: { where: ['march'], plan: planStop },
  recall: { where: ['march'], plan: planRecall },
  useItem: { where: ARMY, plan: planUseItem },
  revive: { where: ['march', 'camp'], plan: planRevive },
  buy: { where: ARMY, plan: planBuy },
  sell: { where: ARMY, plan: planSell },
  hire: { where: ARMY, plan: planHire },
  setTactic: { where: ['march', 'battle', 'camp'], plan: planSetTactic },
  playCard: { where: ['battle'], plan: planPlayCard },
  giveUpCard: { where: ['march', 'battle', 'camp'], plan: planGiveUpCard },
  retreat: { where: ['battle'], plan: planRetreat },
  dialogueNext: { where: ['dialogue'], plan: planNext },
  dialogueChoose: { where: ['dialogue'], plan: planChoose },
  answer: { where: ['questionnaire'], plan: planAnswer },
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
};

// ---------------------------------------------------------------- the map

function planStartMap(content, game, { mapId }) {
  if (!content.maps[mapId]) return 'not_found';
  if (!game.mapsOpen.includes(mapId)) return 'map_locked';
  return () => startMap(content, game, mapId);
}

/** A player squad on the map that can take orders, or the reason there is none. */
function commandable(game, squadId) {
  if (!game.squads[squadId]) return game.map.squads[squadId] ? 'not_yours' : 'not_found';
  const squad = game.map.deployed[squadId];
  if (!squad) return 'squad_not_deployed';
  return squad.state === 'pushed' || squad.routed ? 'squad_busy' : squad;
}

function planDeploy(content, game, { squadId, siteId }) {
  const { map } = game;
  const squad = game.squads[squadId];
  if (!squad) return map.squads[squadId] ? 'not_yours' : 'not_found';
  if (!map.sites[siteId]) return 'not_found';
  if (map.deployed[squadId]) return 'squad_deployed';
  if (siteDef(content, map.id, siteId).type !== 'base' || map.sites[siteId].owner !== 'player') return 'not_at_site';
  const { problems } = squadInfo(content, game, squadId);
  if (problems.length > 0) return problems[0];
  if (Object.values(map.deployed).filter((entry) => entry.side === 'player').length >= content.rules.maxDeployed) return 'too_many_deployed';
  const cost = costOf(content, game, squad);
  if (game.gold < cost) return 'not_enough_gold';
  return () => {
    changeGold(game, -cost);
    place(content, game, squadId, 'player', siteCentre(content, map.id, siteId), null);
  };
}

const isPoint = (point) => Number.isFinite(point?.x) && Number.isFinite(point?.y);

/** A plan that `check` can describe: the way and the hours it takes. */
const withRoute = (route, apply) => Object.assign(apply, { route });

function planMove(content, game, { squadId, to, append = false }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  if (!isPoint(to)) return 'bad_value';
  const target = { x: to.x, y: to.y };
  const route = append && squad.path.length > 0 ? longerPath(content, game, squad, target) : previewPath(content, game, squadId, target);
  if (!route) return 'unreachable';
  return withRoute(route, () => {
    endPursuit(squad);
    setOff(squad, route.path);
  });
}

/** The way a squad is going already, and from its end on to a further point; or null. */
function longerPath(content, game, squad, target) {
  const { move, speed } = paceOf(content, game, game.squads[squad.id]);
  const found = findPath(content, game.map.id, move, squad.path.at(-1), target);
  if (!found) return null;
  const path = [...squad.path, ...found.path];
  return { path, hours: pathCost(content, game.map.id, move, squad, path) / speed };
}

/** Follows an enemy squad until it is gone, and then takes the place where it stands now, unless the player holds that. */
function planPursue(content, game, { squadId, targetId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  const target = game.map.deployed[targetId];
  if (!target) return 'not_found';
  if (target.side === 'player') return 'bad_value';
  const route = previewPath(content, game, squadId, targetId);
  if (!route) return 'unreachable';
  const { siteId } = target;
  const isPost = siteId && target.state === 'idle' && game.map.sites[siteId].owner !== 'player' && siteDef(content, game.map.id, siteId).type !== 'hidden';
  const errand = isPost ? { takes: siteId } : {};
  return withRoute({ ...route, ...errand }, () => {
    endPursuit(squad);
    Object.assign(squad, { pursuing: targetId, ...errand });
    setOff(squad, route.path);
  });
}

/** The route a squad would take to a point, or to where the squad with that id is now, and the hours it needs; or null. */
export function previewPath(content, game, squadId, to) {
  const squad = game.map?.deployed[squadId];
  const target = typeof to === 'string' ? game.map?.deployed[to] : to;
  if (!squad || !game.squads[squadId] || !isPoint(target)) return null;
  const { move, speed } = paceOf(content, game, game.squads[squadId]);
  const found = findPath(content, game.map.id, move, squad, target);
  return found && { path: found.path, hours: found.cost / speed };
}

function planStop(content, game, { squadId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  if (squad.path.length === 0 && !squad.pursuing) return 'no_effect';
  return () => {
    endPursuit(squad);
    halt(squad);
  };
}

function planRecall(content, game, { squadId }) {
  const squad = commandable(game, squadId);
  if (typeof squad === 'string') return squad;
  const { map } = game;
  const onBase = Object.keys(map.sites).some((id) => map.sites[id].owner === 'player'
    && siteDef(content, map.id, id).type === 'base'
    && distance(squad, siteCentre(content, map.id, id)) <= content.rules.map.captureRadius);
  if (!onBase) return 'not_at_site';
  return () => recall(content, game, squadId, 'ordered');
}

// ---------------------------------------------------------------- battle

function planSetTactic(content, game, { squadId, tactic }) {
  const squad = game.squads[squadId];
  if (!squad) return game.map?.squads[squadId] ? 'not_yours' : 'not_found';
  if (!TACTICS.includes(tactic)) return 'bad_value';
  if (squad.tactic === tactic) return 'no_effect';
  return () => {
    squad.tactic = tactic;
    if (game.map?.battle && game.map.contact.left === squadId) inBattle(content, game, (battle) => changeTactic(battle, 'left', tactic));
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

function planPlayCard(content, game, { cardId }) {
  if (!content.cards[cardId]) return 'not_found';
  if (game.map.battle.cardsPlayed.length >= content.rules.cardsPerBattle) return 'card_already_played';
  if (!game.cards.includes(cardId)) return 'not_enough_items';
  if (isHandTooFull(content, game)) return 'hand_full';
  return () => {
    game.cards = game.cards.filter((id) => id !== cardId);
    inBattle(content, game, (battle) => playCard(content, battle, 'left', cardId));
  };
}

function planRetreat(content, game) {
  const { battle } = game.map;
  // The first round has to be fought.
  if (!battle.input.left.canRetreat || battle.round < 2) return 'cannot_retreat';
  return () => inBattle(content, game, () => retreatFrom(content, battle, 'left'));
}

// ---------------------------------------------------------------- the army

function planRename(game, thing, name) {
  if (!thing) return 'not_found';
  const text = typeof name === 'string' ? name.trim() : '';
  if (text.length === 0 || text.length > MAX_NAME) return 'bad_value';
  return () => {
    thing.name = text;
    if (thing === game.units[game.leaderId]) game.leaderName = text; // What everybody calls them in conversation.
  };
}

function planEquip(content, game, { unitId, slot, itemId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (squadIsOut(game, unitId)) return 'squad_deployed';
  const worn = unit.equip[slot];
  if (itemId === null) {
    if (!worn) return 'no_effect';
  } else {
    if (!content.items[itemId]) return 'not_found';
    if (!fits(content, unit, slot, content.items[itemId])) return 'cannot_equip';
    if (worn === itemId) return 'no_effect';
    if (!game.items[itemId]) return 'not_enough_items';
  }
  return () => {
    if (worn) changeItem(game, worn, 1);
    delete unit.equip[slot];
    if (itemId !== null) {
      changeItem(game, itemId, -1);
      unit.equip[slot] = itemId;
    }
    clampHp(content, unit);
  };
}

const squadIsOut = (game, unitId) => Boolean(game.map?.deployed[squadHolding(game, unitId)?.id]);

function planPromote(content, game, { unitId, classId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unit.hp <= 0) return 'unit_dead';
  if (squadIsOut(game, unitId)) return 'squad_deployed';
  const option = promotions(content, game, unitId).find((entry) => entry.classId === classId);
  if (!option) return 'not_found';
  return option.ok ? () => promote(content, game, unit, classId) : 'requirements_not_met';
}

function planDismiss(content, game, { unitId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unitId === game.leaderId || content.characters[unit.character]?.essential) return 'leader_required';
  if (squadIsOut(game, unitId)) return 'squad_deployed';
  const squad = squadHolding(game, unitId);
  if (squad?.leaderId === unitId && squad.members.length > 1) return 'needs_leader';
  return () => {
    const { map } = game;
    const living = livingArmy(game).length;
    // Sending trolls home is no loss, so the share of the army still alive stays as it was. Hired ones beyond it do not count.
    if (map && unit.hp > 0 && living <= map.army) map.army = Math.max(1, (map.army * (living - 1)) / living);
    dismissUnit(content, game, unitId);
  };
}
