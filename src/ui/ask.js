// The rules' read-only questions, bound to the running game. Enemies the player cannot see are never told of here.
import * as sim from '../sim/index.js';
import { lookId } from './figure.js';

/** @param {any} app needs `content` and `session` */
export function createAsk(app) {
  const bind = (name) => (...args) => sim[name](app.content, app.session.game, ...args);
  const game = () => app.session.game;
  let rising = { at: -1, ids: new Set() };
  const ask = {
    clock: bind('clockOf'),
    stats: bind('unitStats'),
    actions: bind('unitActions'),
    squad: bind('squadInfo'),
    promotions: bind('promotions'),
    path: bind('previewPath'),
    dialogue: bind('dialogueView'),
    question: bind('questionView'),
    goods: bind('goodsAt'),
    hires: bind('hiringOffers'),
    upkeep: bind('upkeep'),
    goals: bind('goals'),
    income: bind('siteIncome'),
    siteText: bind('siteText'),
    ending: bind('endingView'),
    freeing: bind('freeingEffect'),
    sees: bind('isVisible'),
    persuasion: bind('persuasionNow'),
    sellPrice: (itemId) => sim.sellPrice(app.content, itemId),
    reviveCost: (unit) => sim.reviveCost(app.content, unit),
    terrain: (point) => sim.terrainAt(app.content, game().map, point).id,
    /** What a fight looks like: a base and a temple are fought over within their walls, whatever the rules count the ground as. */
    battleground(siteId, terrain) {
      const { type } = siteId ? ask.siteDef(siteId) : {};
      if (type === 'temple') return 'sanctum';
      if (type !== 'base') return terrain;
      return game().map.sites[siteId].owner === 'player' ? 'court' : 'hall';
    },
    speed: (move, point) => sim.speedAt(app.content, game().map, move, point),

    unit: (id) => game().units[id] ?? game().map?.units[id],
    squadData: (id) => game().squads[id] ?? game().map?.squads[id],
    on: (squadId) => game().map?.deployed[squadId] ?? null,
    classOf: (unit) => app.content.classes[unit.class],
    /** The class a unit is in at this hour. */
    formOf: (unit) => app.content.classes[game().units[unit.id] ? ask.stats(unit.id).form : unit.class],
    /** What a fighter does in each row. @param {{class: string, character?: string|null}} unit */
    rows: (unit) => app.content.characters[unit.character]?.rows ?? app.content.classes[unit.class].rows,
    look: (unit) => lookId(unit, ask.formOf(unit).id),
    /** Whose colours a speaker wears: ours once they are in the army. */
    sideOf: (speaker) => (speaker === 'leader' || Object.values(game().units).some(({ character }) => character === speaker) ? 'player' : app.content.characters[speaker]?.side ?? 'enemy'),
    leaderOf: (squadId) => ask.unit(ask.squadData(squadId).leaderId),
    squadOf: (unitId) => Object.values(game().squads).find((squad) => squad.members.some((m) => m.unitId === unitId)) ?? null,
    reserve() {
      const placed = new Set(Object.values(game().squads).flatMap((squad) => squad.members.map((m) => m.unitId)));
      return Object.values(game().units).filter(({ id }) => !placed.has(id));
    },
    /** Those a temple can bring back: the fallen of the squads that stand in it. */
    fallenAt: (siteId) => sim.fallenAt(game(), siteId),
    fallen: () => Object.values(game().units).filter(({ dead }) => dead),
    /** Units that could take up another class now, not counting a step back. */
    rising() {
      if (rising.at !== app.session.changes) {
        rising = { at: app.session.changes, ids: new Set(Object.values(game().units).filter((unit) => !unit.dead && ask.promotions(unit.id).some(({ ok, back }) => ok && !back)).map(({ id }) => id)) };
      }
      return rising.ids;
    },

    mapDef: () => (game().map ? app.content.maps[game().map.id] : null),
    /** The music of the stage. */
    tune: () => (game().map?.id === 'wyrmrock' ? 'bonus' : ask.mapDef()?.music ?? 'camp'),
    siteDef: (id) => ask.mapDef().sites.find((site) => site.id === id),
    /** Places the player knows of. */
    sites: () => ask.mapDef().sites.filter(({ id }) => game().map.sites[id].found).map((site) => ({ ...site, x: site.x + 0.5, y: site.y + 0.5, now: game().map.sites[site.id] })),
    /** Every squad a stage can send out, with those that follow a fallen commander. */
    foes: () => sim.enemyDefs(app.content, game().map.id),
    ours: () => Object.values(game().map?.deployed ?? {}).filter(({ side }) => side === 'player'),
    /** Squads of others that can be seen now. */
    others: () => Object.values(game().map?.deployed ?? {}).filter(({ id, side }) => side !== 'player' && ask.sees(id)),
    isBoss: (on) => Boolean(on.enemyId && sim.enemyDefs(app.content, game().map.id).find(({ id }) => id === on.enemyId)?.boss),
    isMain: (squadId) => game().squads[squadId]?.leaderId === game().leaderId,
    /** Whether the player knows whom a squad is made of. */
    isKnown: (squadId) => Boolean(game().squads[squadId]) || game().map.met.includes(squadId),
  };
  return ask;
}
