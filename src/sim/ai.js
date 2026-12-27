// What enemy squads decide to do. Rules: docs/GDD.md section 5.

import { enemyDef, halt, siteCentre, walkTo } from './mapstate.js';
import { distance, travelTime } from './path.js';
import { moveOf } from './squads.js';
import { playerSquads, squadOf } from './state.js';

const CLOSE = 0.05;

/** Chooses what a squad does next. Called on arrival, once an hour, after a battle and when a place changes hands. */
export function decide(content, game, squad) {
  if (squad.side !== 'enemy' || squad.leaderless || squad.state === 'pushed') return;
  const { order } = enemyDef(content, game, squad);
  const target = order === 'hold' ? squad.home : order === 'hunt' ? mainSquad(game) ?? nearestPlace(content, game, squad) : nearestPlace(content, game, squad);
  if (!target || distance(squad, target) <= CLOSE || !walkTo(content, game, squad, target)) halt(squad);
}

const mainSquad = (game) => playerSquads(game).find(({ id }) => game.squads[id].leaderId === game.leaderId);

/** The player's place that can be reached soonest: towns, temples and the base. */
function nearestPlace(content, game, squad) {
  const { map } = game;
  const move = moveOf(content, game, squadOf(game, squad.id));
  let best = null;
  for (const { id } of content.maps[map.id].sites) {
    if (map.sites[id].owner !== 'player') continue;
    const point = siteCentre(content, map.id, id);
    const cost = travelTime(content, map, move, squad, point);
    if (cost !== Infinity && (!best || cost < best.cost)) best = { ...point, cost };
  }
  return best && { x: best.x, y: best.y };
}
