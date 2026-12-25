// Keeps an eye on what the player holds: enemies about to walk into a town, and squads that stand about in danger.
// Only the second stops the clock. An enemy who gets into an empty town does so by himself: that is a siege.

const NEAR_TOWN = 2.5; // tiles
const NEAR_SQUAD = 3;
export const NEAR_BASE = 10; // a little beyond where the maps give their own warning
const FORGET = 5; // how far away a danger must go before it can be news again
const WEAK = 0.4; // share of health

/** @param {any} app needs `ask`, `flow` and `session` */
export function createWatch(app) {
  const { ask, flow, session } = app;
  /** Dangers already told, until they pass. */
  const told = new Set();
  /** Which enemies each squad at rest has been told of, and its health then. */
  const resting = new Map();

  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const centre = (site) => ({ x: site.x + 0.5, y: site.y + 0.5 });
  /** The share of a squad's health that is left. */
  function fitness(squadId) {
    const { now, max } = ask.health(squadId);
    return now / max;
  }

  return {
    clear() {
      told.clear();
      resting.clear();
    },
    /** Call now and then while time runs. */
    look() {
      const { map } = session.game;
      const out = Object.values(map.deployed);
      const own = out.filter((squad) => squad.side === 'player');
      const foes = out.filter((squad) => squad.side !== 'player' && !squad.routed && squad.state !== 'pushed');
      const still = new Set();
      const news = (key, near, tell) => {
        if (near) still.add(key);
        if (near !== 'close' || told.has(key)) return;
        told.add(key);
        tell();
      };
      for (const site of ask.mapDef().sites) {
        // The base has a warning of its own.
        if (!['town', 'temple'].includes(site.type) || map.sites[site.id].owner !== 'player') continue;
        const at = centre(site);
        for (const foe of foes) {
          if (foe.side !== 'enemy') continue; // wild ones take no towns
          const goal = foe.path.at(-1);
          const comes = goal && gap(goal, at) < 0.6;
          const far = gap(foe, at);
          news(`${foe.id}>${site.id}`, comes && far <= NEAR_TOWN ? 'close' : far <= FORGET, () => {
            const guard = ask.guard(site.id);
            const who = ask.squadData(foe.id).name;
            flow.whisper(`${who} is coming for ${site.name}. ${guard ? `${ask.squadData(guard.id).name} is there.` : 'Nobody stands there.'}`, 'bad', at, { siteId: site.id });
          });
        }
      }
      // A base was well guarded when its warning came. If it no longer is, that changes everything.
      for (const siteId of flow.hushed) {
        const site = ask.siteDef(siteId);
        const foe = foes.find((other) => other.side === 'enemy' && gap(other, centre(site)) <= NEAR_BASE);
        if (!foe) flow.hushed.delete(siteId);
        else if (!ask.guard(siteId)) {
          flow.hushed.delete(siteId);
          flow.alert(`Nobody stays at ${site.name} now, and ${ask.squadData(foe.id).name} is close.`, centre(site), { siteId });
        }
      }
      for (const squad of own) {
        const idle = squad.state === 'idle' && !squad.path.length && !squad.routed && !squad.pursuing;
        const foe = foes.filter((other) => other.path.length > 0).sort((a, b) => gap(a, squad) - gap(b, squad))[0];
        const far = foe ? gap(foe, squad) : Infinity;
        const health = fitness(squad.id);
        // Told once of each enemy, until the squad moves or a fight costs it health.
        if (!idle || health < (resting.get(squad.id)?.health ?? 0)) resting.delete(squad.id);
        if (!idle) continue;
        const rest = resting.get(squad.id) ?? { foes: new Set() };
        rest.health = health;
        resting.set(squad.id, rest);
        if (far > NEAR_SQUAD || health >= WEAK || rest.foes.has(foe.id)) continue;
        rest.foes.add(foe.id);
        flow.alert(`${ask.squadData(squad.id).name} is standing still with ${Math.round(health * 100)}% of its health, and ${ask.squadData(foe.id).name} is close.`, { x: squad.x, y: squad.y }, { squadId: squad.id, refuge: true });
      }
      for (const key of told) if (!still.has(key)) told.delete(key);
    },
  };
}
