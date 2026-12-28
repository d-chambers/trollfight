// Squads: the grid of two rows by three, leaders, and moving units between squads and the reserve.

import { changeItem, clockOf, emit, hasRoomFor, livingOf, membersOf, nextSquadId, squadHolding, squadOf, unitOf } from './state.js';
import { canLead, costOfUnit, MOVES, statsAt } from './units.js';

export const MAX_SLOTS = 5;

const SIZE = { S: 1, L: 2 };
export const sizeOf = (content, unit) => SIZE[content.classes[unit.class].size];

const overlap = (a, b) => a.row === b.row && a.col < b.col + b.size && b.col < a.col + a.size;

/**
 * Whether two units, `{size, row, col}`, are in each other's way. A large one moves over to its edge of the row, left for col 0 and
 * right for col 1, so that two of them fit in one row, and a small one in the middle between them.
 */
export function inTheWay(a, b) {
  if (a.row !== b.row || a.size === b.size) return a.row === b.row && a.col === b.col;
  const small = a.size === 1 ? a : b;
  return small.col !== 1 && overlap(a, b);
}

export function isCell(size, row, col) {
  return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row <= 1 && col >= 0 && col <= 3 - size;
}

/** Why a line-up is not legal, or null. `members` is `{unitId, row, col}[]`. */
function layoutProblem(content, game, members) {
  const placed = [];
  let slots = 0;
  for (const { unitId, row, col } of members) {
    const size = sizeOf(content, unitOf(game, unitId));
    if (!isCell(size, row, col)) return 'bad_cell';
    slots += size;
    if (placed.some((other) => inTheWay(other, { size, row, col }))) return 'cell_taken';
    placed.push({ size, row, col });
  }
  return slots > MAX_SLOTS ? 'squad_full' : null;
}

/** How a squad moves: as its member with the most carrying power, the dead included, who carry on as dead weight. */
export function carrierOf(content, game, squad) {
  const { night } = clockOf(content, game);
  return membersOf(game, squad)
    .map((unit) => {
      const { move, carry } = statsAt(content, unit, night);
      return { id: unit.id, move, carry };
    })
    .reduce((best, one) => (one.carry > best.carry || (one.carry === best.carry && MOVES.indexOf(one.move) < MOVES.indexOf(best.move)) ? one : best));
}

export const moveOf = (content, game, squad) => carrierOf(content, game, squad).move;

/** Gold for a day on the map: paid at deployment and at every noon. The dead cost nothing. */
export const costOf = (content, game, squad) => livingOf(game, squad).reduce((sum, unit) => sum + costOfUnit(content, unit), 0);

export const slotsOf = (content, game, squad) => membersOf(game, squad).reduce((sum, unit) => sum + sizeOf(content, unit), 0);

/** Average alignment of the living, which is what a town sees. */
export function alignmentOf(game, squad) {
  const units = livingOf(game, squad);
  return units.reduce((sum, unit) => sum + unit.stats.ali, 0) / Math.max(1, units.length);
}

/** @returns {import('../core/types.js').SquadInfo} */
export function squadInfo(content, game, squadId) {
  const squad = squadOf(game, squadId);
  const leader = unitOf(game, squad.leaderId);
  const { id: carrierId, move } = carrierOf(content, game, squad);
  const problems = leader.dead ? ['needs_leader'] : [];
  return {
    slots: slotsOf(content, game, squad),
    cost: costOf(content, game, squad),
    move,
    carrierId,
    ali: alignmentOf(game, squad),
    affinity: statsAt(content, leader, clockOf(content, game).night).affinity,
    valid: problems.length === 0,
    problems,
  };
}

/** A free place for a unit of a size, front row first for those who fight better there, or null. */
export function freeCell(content, game, squad, classId) {
  const def = content.classes[classId];
  const size = SIZE[def.size];
  if (slotsOf(content, game, squad) + size > MAX_SLOTS) return null;
  const placed = squad.members.map(({ unitId, row, col }) => ({ size: sizeOf(content, unitOf(game, unitId)), row, col }));
  const rows = def.rows[1].count > def.rows[0].count ? [1, 0] : [0, 1];
  // Where nobody has to move over, if there is such a place.
  for (const isTaken of [overlap, inTheWay]) {
    for (const row of rows) {
      for (const col of size === 2 ? [0, 1] : [1, 0, 2]) {
        if (!placed.some((other) => isTaken(other, { size, row, col }))) return { row, col };
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------- changes

const isDeployed = (game, squadId) => Boolean(game.map?.deployed[squadId]);

export function planCreateSquad(content, game, { unitId, row, col }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unit.dead) return 'unit_dead';
  if (!canLead(content, unit)) return 'cannot_lead';
  if (!isCell(sizeOf(content, unit), row, col)) return 'bad_cell';
  const from = squadHolding(game, unitId);
  if (from?.members.length === 1) return 'no_effect';
  const problem = (from && whyCannotLeave(game, from, unitId))
    ?? (Object.keys(game.squads).length >= content.rules.maxSquads ? 'too_many_squads' : null);
  if (problem) return problem;
  return () => {
    if (from) take(game, from, unitId);
    formSquad(game, `${unit.name}'s squad`.slice(0, 20), 'best', [{ unitId, row, col }], unitId);
  };
}

/** @returns {string} the id of the new squad */
export function formSquad(game, name, tactic, members, leaderId) {
  const id = nextSquadId(game);
  game.squads[id] = { id, name, leaderId, tactic, members };
  return id;
}

function whyCannotLeave(game, squad, unitId) {
  if (isDeployed(game, squad.id)) return 'squad_deployed';
  if (unitId === game.leaderId) return 'main_leader';
  return squad.leaderId === unitId && squad.members.length > 1 ? 'needs_leader' : null;
}

/** Removes a member, and the squad with its last one. */
const take = (game, squad, unitId) => setMembers(game, squad, squad.members.filter((member) => member.unitId !== unitId));

function setMembers(game, squad, members) {
  squad.members = members;
  if (members.length === 0) delete game.squads[squad.id];
}

export function planDisband(content, game, { squadId }) {
  const squad = game.squads[squadId];
  if (!squad) return 'not_found';
  if (isDeployed(game, squadId)) return 'squad_deployed';
  if (squad.leaderId === game.leaderId) return 'main_leader';
  return () => void delete game.squads[squadId];
}

export function planRemove(content, game, { unitId }) {
  if (!game.units[unitId]) return 'not_found';
  const squad = squadHolding(game, unitId);
  if (!squad) return 'no_effect';
  return whyCannotLeave(game, squad, unitId) ?? (() => take(game, squad, unitId));
}

/** Moves a unit to a cell. Whoever is there goes to the place it came from, or to the reserve. */
export function planPlace(content, game, { unitId, squadId, row, col }) {
  const unit = game.units[unitId];
  const to = game.squads[squadId];
  if (!unit || !to) return 'not_found';
  if (isDeployed(game, squadId)) return 'squad_deployed';
  const size = sizeOf(content, unit);
  if (!isCell(size, row, col)) return 'bad_cell';
  const from = squadHolding(game, unitId);
  const old = from?.members.find((member) => member.unitId === unitId);
  if (from === to && old.row === row && old.col === col) return 'no_effect';
  if (from && from !== to) {
    const problem = whyCannotLeave(game, from, unitId);
    if (problem) return problem;
  }
  const others = to.members.filter((member) => member.unitId !== unitId);
  let displaced = others.filter((member) => inTheWay({ size: sizeOf(content, game.units[member.unitId]), row: member.row, col: member.col }, { size, row, col }));
  // In a full squad, a small unit put on a large one that has moved over takes its place, not the gap beside it.
  if (!displaced.length && size === 1 && from !== to && slotsOf(content, game, to) + size > MAX_SLOTS) displaced = others.filter((member) => member.row === row && member.col === col);
  // Keep a displaced unit's offset, so two small units swap with one large one side by side.
  const moved = displaced.map((member) => ({ unitId: member.unitId, row: old?.row, col: old && old.col + Math.max(0, member.col - col) }));
  const gone = new Set(displaced.map((member) => member.unitId));
  const staying = to.members.filter((member) => member.unitId !== unitId && !gone.has(member.unitId));
  const placed = [...staying, { unitId, row, col }];
  let left = null;
  if (from === to) placed.push(...moved);
  else {
    if (gone.has(to.leaderId)) return to.leaderId === game.leaderId ? 'main_leader' : 'needs_leader';
    // The one who comes the other way must not leave a lone leader without a squad to lead.
    if (from) left = from.members.filter((member) => member.unitId !== unitId).concat(moved);
    if (left?.length > 0 && !left.some((member) => member.unitId === from.leaderId)) return 'needs_leader';
  }
  const problem = layoutProblem(content, game, placed) ?? (left && layoutProblem(content, game, left));
  if (problem) return problem;
  return () => {
    setMembers(game, to, placed);
    if (left) setMembers(game, from, left);
  };
}

export function planSetLeader(content, game, { squadId, unitId }) {
  const squad = game.squads[squadId];
  if (!squad || !squad.members.some((member) => member.unitId === unitId)) return 'not_found';
  if (isDeployed(game, squadId)) return 'squad_deployed';
  if (squad.leaderId === unitId) return 'no_effect';
  if (squad.leaderId === game.leaderId) return 'main_leader';
  if (game.units[unitId].dead) return 'unit_dead';
  if (!canLead(content, game.units[unitId])) return 'cannot_lead';
  return () => { squad.leaderId = unitId; };
}

export function planDismiss(content, game, { unitId }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unitId === game.leaderId) return 'main_leader';
  const squad = squadHolding(game, unitId);
  const problem = squad && whyCannotLeave(game, squad, unitId);
  if (problem) return problem;
  if (unit.equip && !hasRoomFor(content, game, unit.equip)) return 'bag_full';
  return () => {
    if (squad) take(game, squad, unitId);
    if (unit.equip) changeItem(content, game, unit.equip, 1);
    delete game.units[unitId];
    emit(game, { type: 'left', unitId, name: unit.name });
  };
}
