// Brings saves of older builds up to date. Each function takes the data of one version and returns that of the next.

/** Version 1 to 2: a renamed leader is known by the new name, and maps have their new rules. */
export const toVersion2 = (game) => addMapRules({ ...game, leaderName: game.units[game.leaderId]?.name ?? game.leaderName });

/** Sieges, setbacks, defeats and pursuit. Later builds of version 1 had some of these fields already. */
function addMapRules(game) {
  if (!game.map) return game;
  const { map } = game;
  const sites = Object.entries(map.sites).map(([id, site]) => [id, { siegeTick: null, changedTick: null, lost: 0, fit: null, ...site }]);
  const deployed = Object.entries(map.deployed).map(([id, { reformed, ...squad }]) =>
    [id, { captureTick: 0, lastFoe: null, losses: reformed ? 1 : 0, pursuing: null, ...squad }]);
  return { ...game, map: { setbacks: 0, ...map, sites: Object.fromEntries(sites), deployed: Object.fromEntries(deployed) } };
}

/** Version 2 to 3: a map knows how large the army was at its start. Nobody counted then, so it is the army of today. */
export const toVersion3 = (game) => (game.map ? { ...game, map: { ...game.map, army: Object.keys(game.units).length } } : game);
