// Brings saves of older builds up to date. Each function takes the data of one version and returns that of the next.

/** Version 1 to 2: sieges, setbacks, defeats and pursuit. Later builds of version 1 had some of these fields already. */
export function addMapRules(game) {
  if (!game.map) return game;
  const { map } = game;
  const sites = Object.entries(map.sites).map(([id, site]) => [id, { siegeTick: null, changedTick: null, lost: 0, fit: null, ...site }]);
  const deployed = Object.entries(map.deployed).map(([id, { reformed, ...squad }]) =>
    [id, { captureTick: 0, lastFoe: null, losses: reformed ? 1 : 0, pursuing: null, ...squad }]);
  return { ...game, map: { setbacks: 0, ...map, sites: Object.fromEntries(sites), deployed: Object.fromEntries(deployed) } };
}
