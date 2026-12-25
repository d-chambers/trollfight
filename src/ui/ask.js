// The simulation's read-only questions, bound to the running game.
import { lookOf } from '../art/index.js';
import * as sim from '../sim/index.js';

/** @param {any} app needs `content` and `session` */
export function createAsk(app) {
  let risen = { at: -1, ids: [] };
  let gains = { at: '', list: null };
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
    /** Whether the map being played has a place of this type to be found on it. */
    hasPlace: (type) => Boolean(game().map) && app.content.maps[game().map.id].sites.some((site) => site.type === type),
    /** Whether the fallen can be brought back at a place, when it is ours. */
    revives: (site) => site.type === 'temple' || site.revives === true,
    /** What can be done for the fallen here and now, in a sentence, or nothing. */
    wayBack() {
      const held = Object.keys(game().items).map((id) => app.content.items[id]).find((item) => item.use?.some((effect) => effect.change?.revive));
      if (held) return `${held.name}, in your supplies, can bring one troll back.`;
      if (!game().map) return 'They can be revived in camp, for gold.';
      const place = app.content.maps[game().map.id].sites.find(ask.revives);
      return !place ? '' : place.type === 'temple' ? 'A temple can bring them back.' : `They can be brought back at ${place.name}.`;
    },
    /** Where a squad gets better by standing still, and how fast an hour, as the rules have it: "towns 8%, bases 12%". */
    healing: () => ['town', 'temple', 'base'].filter(ask.hasPlace).map((type) => `${type}s ${app.content.rules.map.healPerHour[type]}%`).join(', '),
    /** A squad with nobody standing. */
    isWipedOut: (squad) => squad.members.every(({ unitId }) => ask.unit(unitId).hp <= 0),
    /** The leader of a squad in which everyone else has fallen, or null. */
    lastOneStanding(squad) {
      const up = squad.members.filter(({ unitId }) => ask.unit(unitId).hp > 0);
      return squad.members.length > 1 && up.length === 1 && up[0].unitId === squad.leaderId ? up[0].unitId : null;
    },
    /** Whether a squad stands in a place we hold. */
    isHome(squadId) {
      const { map } = game();
      const { x, y } = map.deployed[squadId];
      return app.content.maps[map.id].sites.some((site) => map.sites[site.id].owner === 'player' && Math.hypot(site.x + 0.5 - x, site.y + 0.5 - y) <= 0.6);
    },
    /** The nearest place of ours this squad can march to, and the order that sends it there. Null when there is none, or it is home already. */
    refuge(squadId) {
      if (ask.isHome(squadId)) return null;
      const { map } = game();
      return app.content.maps[map.id].sites.filter((site) => map.sites[site.id].owner === 'player' && site.type !== 'hidden').map((site) => {
        const command = { type: 'move', squadId, to: { x: site.x + 0.5, y: site.y + 0.5 } };
        return { site, command, ...app.session.check(command) };
      }).filter(({ ok }) => ok).sort((a, b) => a.hours - b.hours)[0] ?? null;
    },
    /** How many cards must be given up before any can be played. */
    tooManyCards: () => Math.max(0, game().cards.length - app.content.rules.handLimit),
    /** Hours until a beaten squad can take a town again; 0 when it can. */
    beatenFor: (squad) => Math.max(0, (squad.captureTick - game().map.tick) / app.content.rules.ticksPerHour),
    /** Places the player holds with enemies at the gate, and how long each has; bases first. */
    sieges() {
      const { map } = game();
      if (map?.status !== 'running') return []; // what is over threatens nobody
      const { ticksPerHour, map: { siegeHours, holdHours } } = app.content.rules;
      return Object.entries(map.sites).filter(([, site]) => typeof site.siegeTick === 'number')
        .map(([siteId, site]) => {
          const isBase = ask.siteDef(siteId).type === 'base';
          return { siteId, isBase, hours: Math.max(0, (isBase ? siegeHours : holdHours) - (map.tick - site.siegeTick) / ticksPerHour) };
        })
        .sort((a, b) => b.isBase - a.isBase || a.hours - b.hours);
    },
    /** What is left of a squad's health. */
    health(squadId) {
      let now = 0;
      let max = 0;
      for (const { unitId } of ask.squadData(squadId).members) {
        now += ask.unit(unitId).hp;
        max += ask.stats(unitId).hp;
      }
      return { now, max };
    },
    /** The squad that stays at a place to hold it, not one about to leave. */
    guard: (siteId) => Object.values(game().map.deployed).find((squad) => squad.side === 'player' && squad.siteId === siteId && squad.state === 'idle' && !squad.path.length && !squad.pursuing && !squad.routed) ?? null,
    /** Whether a unit has met everything a better trade asks for. */
    canRise(unitId) {
      const unit = game().units[unitId];
      return Boolean(unit) && ask.promotions(unitId).some(({ classId, ok }) => ok && app.content.classes[unit.class].promotions.some(({ to }) => to === classId));
    },
    /** Everybody who can take up a better trade now, which nobody can in a squad on the map. */
    rising() {
      if (risen.at !== app.session.changes) risen = { at: app.session.changes, ids: Object.keys(game().units).filter((id) => ask.canRise(id) && !ask.isOut(id)) };
      return risen.ids;
    },
    /** Whether a unit is with a squad on the map. */
    isOut: (unitId) => Boolean(game().map?.deployed[ask.squadOfUnit(unitId)?.id]),
    /** What an item would change for everybody who can wear it, most useful first. */
    gains(itemId) {
      const at = `${app.session.changes}:${itemId}`;
      if (gains.at !== at) {
        const list = Object.values(game().units).map((unit) => ({ unit, effect: sim.equipEffect(app.content, game(), unit.id, itemId) })).filter(({ effect }) => effect);
        gains = { at, list: list.sort((a, b) => b.effect.useful - a.effect.useful) };
      }
      return gains.list;
    },
    /** What the player might want to look at in Army, most useful first. */
    suggestions() {
      const { units, squads, map } = game();
      const out = [];
      const rising = ask.rising();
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
    /** The music of the map as things stand: the first of `musicWhen` whose flag is set, or else the map's own. */
    mapMusic() {
      const { music, musicWhen = [] } = ask.mapDef();
      return musicWhen.find(({ when }) => (game().flags[when.flag] ?? false) === (when.is ?? true))?.music ?? music;
    },
    mapDef: () => (game().map ? app.content.maps[game().map.id] : null),
    siteDef: (id) => app.content.maps[game().map.id].sites.find((site) => site.id === id),
    deployed: (id) => game().map?.deployed[id] ?? null,
    portraitId: (unit) => unit.character ?? lookOf(unit),
  };
  return ask;
}
