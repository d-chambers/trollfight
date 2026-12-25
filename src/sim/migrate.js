// Brings saves of older builds up to date. Each function takes the data of one version and returns that of the next.

import { createBattle } from './battle.js';
import { repairDialogue } from './dialogue.js';
import { openSideMaps } from './mapstate.js';
import { seatEveryone } from './squads.js';
import { livingArmy } from './state.js';
import { battleSide } from './units.js';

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

/**
 * Version 5 to 6: squads stand in two rows instead of three. The middle row joins the back one, or the front one where nobody
 * stood there. `repairSave` parts those who end up in one place, and starts a fight in progress again, so its cards come back.
 */
export function toVersion6(game) {
  const inTwoRows = (squads) => Object.fromEntries(Object.entries(squads).map(([id, squad]) => {
    const front = squad.members.some((member) => member.row === 0) ? 0 : 1;
    return [id, { ...squad, members: squad.members.map((member) => ({ ...member, row: member.row === front ? 0 : 1 })) }];
  }));
  const map = game.map && { ...game.map, squads: inTwoRows(game.map.squads), battle: game.map.battle && { input: game.map.battle.input } };
  return { ...game, squads: inTwoRows(game.squads), map, cards: [...game.cards, ...(game.map?.battle?.cardsPlayed ?? [])] };
}

/**
 * Fits a loaded save to the content as it is now, whatever its version: its scenes may have been rewritten, optional
 * maps may have been added where it stands, and a fight by older rules starts again.
 */
export function repairSave(content, game) {
  const { map } = game;
  for (const squad of [...Object.values(game.squads), ...Object.values(map?.squads ?? {})]) seatEveryone(content, game, squad);
  if (map?.battle && !map.battle.fighters) {
    const { left, right } = map.contact;
    map.battle = createBattle(content, {
      ...map.battle.input, left: battleSide(content, game, left, 'player'), right: battleSide(content, game, right, map.deployed[right].side),
    });
  }
  // The King rises once, in his hall or on the road. Before version 5 only the hall was recorded.
  if (game.map?.events.king_rises) game.map.events.king_carried = true;
  openSideMaps(content, game);
  repairDialogue(content, game);
}
