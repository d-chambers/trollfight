// The simulation's read-only questions, bound to the running game.
import * as sim from '../sim/index.js';

/** @param {any} app needs `content` and `session` */
export function createAsk(app) {
  const bind = (name) => (...args) => sim[name](app.content, app.session.game, ...args);
  const game = () => app.session.game;
  const ask = {
    clock: bind('clockOf'),
    stats: bind('unitStats'),
    actions: bind('unitActions'),
    squad: bind('squadInfo'),
    promotions: bind('promotions'),
    path: bind('previewPath'),
    dialogue: bind('dialogueView'),
    trade: bind('trade'),
    sellPrice: bind('sellPrice'),
    reviveCost: bind('reviveCost'),
    upkeep: bind('upkeep'),
    goals: bind('goals'),
    /** Plain lookups over both sides. */
    unit: (id) => game().units[id] ?? game().map?.units[id],
    squadData: (id) => game().squads[id] ?? game().map?.squads[id],
    classOf: (unit) => app.content.classes[unit.class],
    squadOfUnit: (unitId) => Object.values(game().squads).find((squad) => squad.members.some((m) => m.unitId === unitId)) ?? null,
    reserve() {
      const placed = new Set(Object.values(game().squads).flatMap((squad) => squad.members.map((m) => m.unitId)));
      return Object.values(game().units).filter((unit) => !placed.has(unit.id));
    },
    mapDef: () => (game().map ? app.content.maps[game().map.id] : null),
    siteDef: (id) => app.content.maps[game().map.id].sites.find((site) => site.id === id),
    deployed: (id) => game().map?.deployed[id] ?? null,
    portraitId: (unit) => unit.character ?? unit.class,
  };
  return ask;
}
