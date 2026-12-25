// What enemy and neutral squads decide to do. Rules: docs/GDD.md section 6.

import { halt, nearestSite, siteCentre, tileCentre, walkTo } from './mapstate.js';
import { distance } from './path.js';
import { membersOf, squadOf } from './state.js';
import { maxHp } from './units.js';

const CLOSE = 0.05;

/** Average share of hit points, 0 to 100, counting the fallen as 0. */
export function healthOf(content, game, squadId) {
  const units = membersOf(game, squadOf(game, squadId));
  return units.reduce((sum, unit) => sum + (100 * unit.hp) / maxHp(content, unit), 0) / units.length;
}

const playerSquads = (game) => Object.values(game.map.deployed).filter((squad) => squad.side === 'player');

/** The squad with the smallest `measure` up to `limit`, or undefined. Ties go to the first deployed. */
function closest(squads, measure, limit) {
  let best;
  for (const squad of squads) {
    const gap = measure(squad);
    if (gap <= limit && (!best || gap < best.gap)) best = { squad, gap };
  }
  return best?.squad;
}

/** Chooses what a squad does next. Called once an hour, on arrival, after a battle and when sites change hands. */
export function decide(content, game, squad) {
  if (squad.side === 'player' || squad.routed || squad.state === 'pushed') return;
  // Holding means coming straight back after being driven off.
  if (squad.order.type === 'hold') return go(content, game, squad, squad.home);
  if (fallBack(content, game, squad)) return;
  ({ guard, patrol, capture, hunt })[squad.order.type](content, game, squad);
}

/** A battered squad rests at the nearest site its side owns, or where it stands. True while it does. */
function fallBack(content, game, squad) {
  const { fleeBelow, fleeUntil, restHours } = content.rules.map;
  if (content.maps[game.map.id].enemies.find((entry) => entry.id === squad.id)?.boss) return false;
  const health = healthOf(content, game, squad.id);
  if (squad.restingSince === null) {
    if (health >= fleeBelow) return false;
    squad.restingSince = game.map.tick;
  }
  const refuge = nearestSite(content, game, squad, ['base', 'town', 'temple']);
  const arrived = !refuge || distance(squad, refuge.point) <= CLOSE;
  // The clock for the longest rest starts on arrival.
  if (!arrived) squad.restingSince = game.map.tick;
  if (health >= fleeUntil || game.map.tick - squad.restingSince >= restHours * content.rules.ticksPerHour) {
    squad.restingSince = null;
    return false;
  }
  if (arrived) halt(squad);
  else go(content, game, squad, refuge.point);
  return true;
}

/** Walks to a point, or stands still when it is there already or there is no way. */
function go(content, game, squad, { x, y }) {
  if (distance(squad, { x, y }) <= CLOSE || !walkTo(content, game, squad, { x, y })) halt(squad);
}

function guard(content, game, squad) {
  const { radius } = squad.order;
  // Once out, it follows a little further than it would set out.
  const limit = distance(squad, squad.home) > CLOSE ? radius + content.rules.map.guardSlack : radius;
  const target = closest(playerSquads(game), (other) => distance(other, squad.home), limit);
  go(content, game, squad, target ?? squad.home);
}

const nearby = (content, game, squad) =>
  closest(playerSquads(game), (other) => distance(other, squad), content.rules.map.captureChase);

function patrol(content, game, squad) {
  const target = nearby(content, game, squad);
  if (target) return go(content, game, squad, target);
  const points = squad.order.points.map(tileCentre);
  if (distance(squad, points[squad.orderStep]) <= CLOSE) squad.orderStep = (squad.orderStep + 1) % points.length;
  go(content, game, squad, points[squad.orderStep]);
}

function capture(content, game, squad) {
  const target = nearby(content, game, squad);
  if (target) return go(content, game, squad, target);
  const { sites } = squad.order;
  const wanted = sites.findIndex((id) => game.map.sites[id].owner !== squad.side);
  squad.orderStep = wanted === -1 ? sites.length - 1 : wanted;
  go(content, game, squad, siteCentre(content, game.map.id, sites[squad.orderStep]));
}

function hunt(content, game, squad) {
  const { huntRange, woundedBelow } = content.rules.map;
  const prey = playerSquads(game);
  let target;
  if (squad.order.target === 'leader') {
    target = prey.find((other) => game.squads[other.id].members.some(({ unitId }) => unitId === game.leaderId));
  }
  target ??= closest(
    prey.filter((other) => distance(other, squad) <= huntRange),
    (other) => distance(other, squad) * (healthOf(content, game, other.id) < woundedBelow ? 0.5 : 1),
    huntRange,
  );
  go(content, game, squad, target ?? squad.home);
}
