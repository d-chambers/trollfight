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
    income: bind('siteIncome'),
    /** What freeing a place with this squad would bring, or null where that no longer matters. */
    fit(squadId, siteId) {
      const def = ask.siteDef(siteId);
      if (!game().squads[squadId] || game().map.sites[siteId].liberated || !['town', 'temple'].includes(def.type)) return null;
      const grade = sim.fitFor(app.content, game(), squadId, siteId);
      const { economy, reputation } = app.content.rules;
      return { grade, income: Math.round((def.income * economy.fitIncome[grade]) / 100), cards: def.type === 'town' ? reputation.fitCards[grade] : null };
    },
    /** How many cards must be given up before any can be played. */
    tooManyCards: () => Math.max(0, game().cards.length - app.content.rules.handLimit),
    /** Hours until a beaten squad can take a town again; 0 when it can. */
    beatenFor: (squad) => Math.max(0, (squad.captureTick - game().map.tick) / app.content.rules.ticksPerHour),
    /** The player's bases with enemies at the gate, and how long each has. */
    sieges() {
      const { map } = game();
      if (!map) return [];
      const { ticksPerHour, map: { siegeHours } } = app.content.rules;
      return Object.entries(map.sites).filter(([, site]) => typeof site.siegeTick === 'number')
        .map(([siteId, site]) => ({ siteId, hours: Math.max(0, siegeHours - (map.tick - site.siegeTick) / ticksPerHour) }));
    },
    /** Whether a unit has met everything a better trade asks for. */
    canRise(unitId) {
      const unit = game().units[unitId];
      return Boolean(unit) && ask.promotions(unitId).some(({ classId, ok }) => ok && app.content.classes[unit.class].promotions.some(({ to }) => to === classId));
    },
    /** What the player might want to look at in Army, most useful first. */
    suggestions() {
      const { units, squads, map } = game();
      const out = [];
      const rising = Object.keys(units).filter(ask.canRise);
      if (rising.length) out.push(`${units[rising[0]].name}${rising.length > 1 ? ` and ${rising.length - 1} more` : ''} can be promoted`);
      const spare = ask.reserve().filter((unit) => unit.hp > 0 && app.content.classes[unit.class].size === 1);
      const roomy = Object.values(squads).find((squad) => !map?.deployed[squad.id] && ask.squad(squad.id).slots < 5);
      if (roomy && spare.length) out.push(`${roomy.name} has a free slot, and ${spare.length > 1 ? `${spare.length} trolls are` : `${spare[0].name} is`} in reserve`);
      return out;
    },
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
