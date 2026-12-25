// Squads: the grid of two rows by three, leaders, and moving units between squads and the reserve.

import { canLead } from './units.js';
import { changeItem, emit, nextSquadId, squadHolding, squadOf, unitOf } from './state.js';

export const MAX_SLOTS = 5;

const sizeOf = (content, unit) => content.classes[unit.class].size;

/** Cells a unit covers, as `row * 3 + col`. */
export function cellsOf(size, row, col) {
  const first = row * 3 + col;
  return size === 2 ? [first, first + 1] : [first];
}

export function isCell(size, row, col) {
  return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row <= 1 && col >= 0 && col <= 3 - size;
}

/** Gives a place of their own to those who share one, as near to it as there is. A large unit goes first, as it fits in fewer. */
export function seatEveryone(content, game, squad) {
  const taken = new Set();
  const sizeFor = ({ unitId }) => content.classes[unitOf(game, unitId)?.class]?.size ?? 1;
  for (const member of squad.members.toSorted((a, b) => sizeFor(b) - sizeFor(a))) {
    const size = sizeFor(member);
    const places = [member.col, 1, 0, 2].map((col) => ({ row: member.row, col })).concat([1, 0, 2].map((col) => ({ row: 1 - member.row, col })));
    const free = places.find(({ row, col }) => isCell(size, row, col) && cellsOf(size, row, col).every((cell) => !taken.has(cell)));
    if (!free) continue; // more than a squad can hold: the save is refused elsewhere
    Object.assign(member, free);
    for (const cell of cellsOf(size, free.row, free.col)) taken.add(cell);
  }
}

/** Why a line-up is not legal, or null. `members` is `{unitId, row, col}[]`. */
function layoutProblem(content, game, members) {
  const taken = new Set();
  let slots = 0;
  for (const { unitId, row, col } of members) {
    const size = sizeOf(content, unitOf(game, unitId));
    if (!isCell(size, row, col)) return 'bad_cell';
    slots += size;
    for (const cell of cellsOf(size, row, col)) {
      if (taken.has(cell)) return 'cell_taken';
      taken.add(cell);
    }
  }
  return slots > MAX_SLOTS ? 'squad_full' : null;
}

/** Movement type and speed. A walking large unit sets the type, else a flier carries everyone, else the leader does. */
export function paceOf(content, game, squad) {
  const { moveSpeed } = content.rules.map;
  const { plain } = content.terrain;
  const living = squad.members.map(({ unitId }) => unitOf(game, unitId)).filter((unit) => unit.hp > 0);
  const large = living.filter((unit) => sizeOf(content, unit) === 2).map((unit) => content.classes[unit.class].move);
  const walking = large.filter((type) => type !== 'air')
    .sort((a, b) => moveSpeed[a] * plain.speed[a] - moveSpeed[b] * plain.speed[b]);
  const move = walking[0] ?? large[0] ?? content.classes[unitOf(game, squad.leaderId).class].move;
  return { move, speed: moveSpeed[move] };
}

/** Gold to deploy: nothing for the squad of the player's own character. */
export function costOf(content, game, squad) {
  if (squad.members.some(({ unitId }) => unitId === game.leaderId)) return 0;
  return squad.members.reduce((sum, { unitId }) => {
    const unit = unitOf(game, unitId);
    return sum + (unit.hp > 0 ? content.classes[unit.class].cost : 0);
  }, 0);
}

/** @returns {import('../core/types.js').SquadInfo} */
export function squadInfo(content, game, squadId) {
  const squad = squadOf(game, squadId);
  const units = squad.members.map(({ unitId }) => unitOf(game, unitId));
  const leader = unitOf(game, squad.leaderId);
  const problems = [];
  if (units.every((unit) => unit.hp <= 0)) problems.push('squad_empty');
  else if (leader.hp <= 0) problems.push('needs_leader');
  return {
    slots: units.reduce((sum, unit) => sum + sizeOf(content, unit), 0),
    cost: costOf(content, game, squad),
    ...paceOf(content, game, squad),
    alignment: Math.round(units.reduce((sum, unit) => sum + unit.alignment, 0) / units.length),
    charisma: leader.charisma,
    valid: problems.length === 0,
    problems,
  };
}

// ---------------------------------------------------------------- changes

const isDeployed = (game, squadId) => Boolean(game.map?.deployed[squadId]);

export function planCreateSquad(content, game, { unitId, row, col }) {
  const unit = game.units[unitId];
  if (!unit) return 'not_found';
  if (unit.hp <= 0) return 'unit_dead';
  if (!canLead(content, unit)) return 'cannot_lead';
  if (!isCell(sizeOf(content, unit), row, col)) return 'bad_cell';
  const from = squadHolding(game, unitId);
  const problem = from && whyCannotLeave(game, from, unitId);
  if (problem) return problem;
  return () => {
    if (from) take(game, from, unitId);
    const id = nextSquadId(game);
    game.squads[id] = { id, name: `${unit.name}'s squad`, leaderId: unitId, tactic: 'best', members: [{ unitId, row, col }] };
  };
}

function whyCannotLeave(game, squad, unitId) {
  if (isDeployed(game, squad.id)) return 'squad_deployed';
  return squad.leaderId === unitId && squad.members.length > 1 ? 'needs_leader' : null;
}

/** Removes a member, and the squad with its last one. */
const take = (game, squad, unitId) => setMembers(game, squad, squad.members.filter((member) => member.unitId !== unitId));

function setMembers(game, squad, members) {
  squad.members = members;
  // Whoever has left does not come back as leader.
  if (!members.some((member) => member.unitId === squad.formerLeaderId)) delete squad.formerLeaderId;
  if (members.length === 0) delete game.squads[squad.id];
}

export function planDisband(content, game, { squadId }) {
  if (!game.squads[squadId]) return 'not_found';
  if (isDeployed(game, squadId)) return 'squad_deployed';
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
  if (from && isDeployed(game, from.id)) return 'squad_deployed';
  const old = from?.members.find((member) => member.unitId === unitId);
  if (from === to && old.row === row && old.col === col) return 'no_effect';

  const wanted = cellsOf(size, row, col);
  const covers = (member) => cellsOf(sizeOf(content, game.units[member.unitId]), member.row, member.col);
  const displaced = to.members.filter((member) => member.unitId !== unitId && covers(member).some((cell) => wanted.includes(cell)));
  // Keep a displaced unit's offset, so two small units swap with one large one side by side.
  const moved = displaced.map((member) => ({ unitId: member.unitId, row: old?.row, col: old && old.col + Math.max(0, member.col - col) }));
  const gone = new Set(displaced.map((member) => member.unitId));
  const staying = to.members.filter((member) => member.unitId !== unitId && !gone.has(member.unitId));
  const placed = [...staying, { unitId, row, col }];
  let left = null;
  if (from === to) {
    placed.push(...moved);
  } else {
    if (gone.has(to.leaderId)) return 'leader_in_the_way';
    if (from) {
      left = from.members.filter((member) => member.unitId !== unitId).concat(moved);
      if (from.leaderId === unitId && left.length > 0) return 'needs_leader';
    }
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
  if (game.units[unitId].hp <= 0) return 'unit_dead';
  if (!canLead(content, game.units[unitId])) return 'cannot_lead';
  if (squad.leaderId === unitId) return 'no_effect';
  return () => {
    squad.leaderId = unitId;
    delete squad.formerLeaderId; // The player has chosen, so nobody takes the lead back.
  };
}

/** The best replacement leader among the living, or undefined. */
export function heirOf(content, game, squad) {
  return squad.members
    .map(({ unitId }) => unitOf(game, unitId))
    .filter((unit) => unit.hp > 0 && canLead(content, unit))
    .sort((a, b) => b.charisma - a.charisma || b.level - a.level || (a.id < b.id ? -1 : 1))[0];
}

/** Makes sure a leader who is standing leads one of the player's squads. False when nobody is left who could. The fallen one is remembered. */
export function takeOver(content, game, squad) {
  if (unitOf(game, squad.leaderId).hp > 0) return true;
  const heir = heirOf(content, game, squad);
  if (!heir) return false;
  squad.formerLeaderId ??= squad.leaderId;
  lead(game, squad, heir.id);
  return true;
}

/** Gives the lead of a squad to a unit just revived, if it was his or if nobody else could take it. True when it did. */
export function regainLead(content, game, squad, unit) {
  if (squad.formerLeaderId === unit.id) {
    delete squad.formerLeaderId;
    lead(game, squad, unit.id);
    return true;
  }
  return unitOf(game, squad.leaderId).hp <= 0 && takeOver(content, game, squad);
}

function lead(game, squad, unitId) {
  const formerId = squad.leaderId;
  squad.leaderId = unitId;
  emit(game, { type: 'leaderChanged', squadId: squad.id, side: 'player', unitId, formerId });
}

/** Takes a unit out of the army for good, wherever it is. Its equipment stays. */
export function dismissUnit(content, game, unitId) {
  const unit = game.units[unitId];
  const squad = squadHolding(game, unitId);
  if (squad) {
    take(game, squad, unitId);
    if (squad.leaderId === unitId && game.squads[squad.id]) {
      const heir = heirOf(content, game, squad) ?? game.units[squad.members.find((member) => canLead(content, game.units[member.unitId]))?.unitId];
      if (heir) squad.leaderId = heir.id;
      else delete game.squads[squad.id];
    }
    if (!game.squads[squad.id] && game.map) delete game.map.deployed[squad.id];
  }
  for (const itemId of Object.values(unit.equip)) changeItem(game, itemId, 1);
  delete game.units[unitId];
  emit(game, { type: 'left', unitId, name: unit.name });
}
