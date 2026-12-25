// Brings saves of older builds up to date. Each function takes the data of one version and returns that of the next.

import { livingArmy } from './state.js';

/** Version 1 to 2: sieges, setbacks, defeats and pursuit. Later builds of version 1 had some of these fields already. */
export function toVersion2(game) {
  if (!game.map) return game;
  const { map } = game;
  const sites = Object.entries(map.sites).map(([id, site]) => [id, { siegeTick: null, changedTick: null, lost: 0, fit: null, ...site }]);
  const deployed = Object.entries(map.deployed).map(([id, { reformed, ...squad }]) =>
    [id, { captureTick: 0, lastFoe: null, losses: reformed ? 1 : 0, pursuing: null, ...squad }]);
  return { ...game, map: { setbacks: 0, ...map, sites: Object.fromEntries(sites), deployed: Object.fromEntries(deployed) } };
}

/**
 * Version 2 to 3: a leader who was renamed is known by the new name, and a map knows how many set out on it.
 * Nobody counted then, so it is those standing today.
 */
export function toVersion3(game) {
  const leaderName = game.units[game.leaderId]?.name ?? game.leaderName;
  const map = game.map && { ...game.map, army: Math.max(1, livingArmy(game).length) };
  return { ...game, leaderName, map };
}

/** Version 3 to 4: how often each site was taken back, and how many cards were drawn. A running game is past its first cards. */
export function toVersion4(game) {
  const sites = game.map && Object.fromEntries(Object.entries(game.map.sites).map(([id, site]) => [id, { retaken: 0, ...site }]));
  return { ...game, stats: { drawn: 99, ...game.stats }, map: game.map && { ...game.map, sites } };
}

/** Version 4 to 5: the finale keeps flags for its hall having marched and the King having set out. Before, only the events told. */
export function toVersion5(game) {
  if (game.map?.id !== 'finale') return game;
  const { hall_empties: hasMarched, king_walks: isOut } = game.map.events;
  return { ...game, flags: { ...game.flags, ...(hasMarched && { finale_struck: true }), ...(isOut && { finale_king_out: true }) } };
}
