// Headless players for measuring balance. They see and do only what a person could, through the public commands.
// Frozen: results are compared across versions of the game, so raise VERSION on any change to how they play.

import { chance, createRng, pick } from '../src/core/rng.js';
import * as sim from '../src/sim/index.js';

export const VERSION = 1;

const TICKS_PER_MINUTE = 20 * 60;
const SECONDS_PER_ACTION = 0.7;
const TACTICS = ['best', 'strong', 'weak', 'leader'];

/**
 * hours: between decisions. rest, resume: health percent at which a squad goes to heal, and sets out again.
 * guard: squads always at the base; rotate: they take turns, day by day, or the same one stays all map. watch: distance at which an approaching enemy counts as a threat to it.
 * group: squads sent at one target. nerve: strength of defenders accepted, as a share of ours. towns: share wanted before
 * the commander. spend: share of gold spent in camp. purse: gold kept back on the map. whim: percent chance of an odd choice.
 */
export const STYLES = {
  // Knows the game: scouts strength, guards the base, rotates, promotes, revives.
  cautious: { hours: 1, rest: 60, resume: 90, guard: 1, rotate: true, watch: 14, group: 2, nerve: 1.1, towns: 0.8, spend: 0.8, purse: 300, whim: 5, cards: 'losing', retreat: true, revive: true, tactic: 'best' },
  // Knows the game and is in a hurry.
  aggressive: { hours: 1, rest: 40, resume: 75, guard: 0, rotate: true, watch: 10, group: 2, nerve: 1.8, towns: 0.35, spend: 0.8, purse: 100, whim: 10, cards: 'always', retreat: false, revive: false, tactic: 'strong' },
  // First time: does what the tutorial says, looks up now and then, and never compares strength.
  naive: { hours: 3, rest: 40, resume: 70, guard: 1, rotate: false, watch: 7, group: 1, nerve: 99, towns: 0.6, spend: 0.5, purse: 200, whim: 25, cards: 'sometimes', retreat: false, revive: true, tactic: 'best' },
};

/** Sends every squad out on the first day and never leaves the base: shows whether waiting is a winning plan. See `sitsOn`. */
const SITTER = { ...STYLES.cautious, guard: Infinity, retreat: false, resume: 60 };

const centre = ({ x, y }) => ({ x: x + 0.5, y: y + 0.5 });
const gapBetween = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const nearestFirst = (point, of = (entry) => entry) => (a, b) => gapBetween(of(a), point) - gapBetween(of(b), point);

/** One player at one game. */
function createPlayer(content, game, style, rng) {
  const resting = new Set();
  const asked = new Set();
  const tally = { actions: 0, refused: 0, use: {} };
  let lastMorning = 1;
  // Whose turn it is to stand at the base.
  let duty = pick(rng, [0, 1, 2, 3]);

  const attempt = (command) => sim.issue(content, game, command).ok;
  const must = (command) => {
    const result = sim.issue(content, game, command);
    if (!result.ok) throw new Error(`${JSON.stringify(command)} refused: ${result.reason}`);
  };
  const isOut = (squadId) => Boolean(game.map?.deployed[squadId]);
  const unitsOf = (squadId) => (game.squads[squadId] ?? game.map.squads[squadId]).members
    .map(({ unitId }) => game.units[unitId] ?? game.map.units[unitId]);
  const share = (unit) => Math.min(1, unit.hp / unit.stats.hp);
  const average = (units) => (units.length === 0 ? 0 : (100 * units.reduce((sum, unit) => sum + share(unit), 0)) / units.length);
  const healthOf = (squadId) => average(unitsOf(squadId));
  /** Health of the living alone: the dead do not improve with waiting. Fewer than three slots are not a squad. */
  const fitness = (squadId) => {
    const living = unitsOf(squadId).filter((unit) => unit.hp > 0);
    return living.reduce((sum, unit) => sum + content.classes[unit.class].size, 0) < 3 ? 0 : average(living);
  };
  const strengthOf = (squadId) => unitsOf(squadId)
    .reduce((sum, unit) => sum + (unit.level + 6) * content.classes[unit.class].size * share(unit), 0);

  /** Asks everything once in the hubs, then moves on. */
  function talk() {
    const { sceneId, choices } = sim.dialogueView(content, game);
    if (choices.length === 0) return must({ type: 'dialogueNext' });
    const fresh = choices.filter(({ id }) => !asked.has(`${sceneId} ${id}`));
    const { id } = pick(rng, fresh.length > 0 ? fresh : choices);
    asked.add(`${sceneId} ${id}`);
    must({ type: 'dialogueChoose', choiceId: id });
  }

  // ---- the army: in camp, and at the base each morning for squads that are not out

  function prepare(siteId) {
    let purse = Math.floor((game.gold - style.purse) * style.spend);
    const afford = (cost) => {
      if (purse < cost) return false;
      purse -= cost;
      return true;
    };
    promoteAll();
    formSquads(siteId, afford);
    for (const { id, members } of Object.values(game.squads)) {
      if (isOut(id)) continue;
      attempt({ type: 'setTactic', squadId: id, tactic: chance(rng, 50) ? style.tactic : pick(rng, TACTICS) });
      for (const { unitId } of members) dress(game.units[unitId], siteId, afford);
    }
    for (const [itemId, count] of [['soup_flask', 3], ['second_helping', 1]]) {
      const offer = sim.trade(content, game, siteId).items.find((entry) => entry.itemId === itemId);
      if (offer && (game.items[itemId] ?? 0) < count && afford(offer.buy)) attempt({ type: 'buy', itemId, count: 1, siteId });
    }
  }

  function promoteAll() {
    const counts = {};
    for (const { class: id } of Object.values(game.units)) counts[id] = (counts[id] ?? 0) + 1;
    for (const unit of Object.values(game.units)) {
      const onward = content.classes[unit.class].promotions.map(({ to }) => to);
      // The class we have fewest of, so that every branch gets played.
      const [option] = sim.promotions(content, game, unit.id)
        .filter(({ classId, ok }) => ok && onward.includes(classId))
        .sort((a, b) => (counts[a.classId] ?? 0) - (counts[b.classId] ?? 0));
      if (option && attempt({ type: 'promote', unitId: unit.id, classId: option.classId })) {
        counts[option.classId] = (counts[option.classId] ?? 0) + 1;
      }
    }
  }

  /** Puts the best thing we own or can afford in each slot. Price is a fair guess at quality. */
  function dress(unit, siteId, afford) {
    const { slots, equipKinds } = content.classes[unit.class];
    const { items } = sim.trade(content, game, siteId);
    const worth = (itemId) => (itemId ? content.items[itemId].price : 0);
    for (const slot of slots) {
      const suits = (itemId) => content.items[itemId].slot === slot && equipKinds[slot]?.includes(content.items[itemId].kind)
        && worth(itemId) > worth(unit.equip[slot]);
      const [owned] = Object.keys(game.items).filter(suits).sort((a, b) => worth(b) - worth(a));
      if (owned && attempt({ type: 'equip', unitId: unit.id, slot, itemId: owned })) continue;
      if (slot === 'accessory') continue;
      const offer = items.filter(({ itemId }) => suits(itemId)).sort((a, b) => b.buy - a.buy).find(({ buy }) => afford(buy));
      if (offer && attempt({ type: 'buy', itemId: offer.itemId, count: 1, siteId })) attempt({ type: 'equip', unitId: unit.id, slot, itemId: offer.itemId });
    }
  }

  /** Shooters and casters go behind; everyone else in front. */
  function rowFor(unit) {
    if (chance(rng, style.whim)) return pick(rng, [0, 1, 2]);
    const rows = sim.unitActions(content, game, unit.id);
    const worth = ({ action, count }) => count * (content.actions[action].kind === 'melee' ? 1 : 1.3);
    return worth(rows[2]) >= worth(rows[0]) ? 2 : 0;
  }

  /** Clears the fallen out of a squad, and finds it a new leader if it needs one. */
  function buryDead(squad) {
    const isDead = ({ unitId }) => game.units[unitId].hp <= 0;
    if (isDead({ unitId: squad.leaderId })) {
      squad.members.filter((member) => !isDead(member)).some(({ unitId }) => attempt({ type: 'setLeader', squadId: squad.id, unitId }));
    }
    const dead = squad.members.filter(isDead).map(({ unitId }) => unitId);
    // The leader goes last: a squad cannot lose one while it has others.
    for (const unitId of [...dead.filter((id) => id !== squad.leaderId), ...dead]) attempt({ type: 'removeUnit', unitId });
  }

  /** The dead fill places in the army, so ordinary ones are let go when it is nearly full. */
  function dismissDead() {
    const placed = new Set(Object.values(game.squads).flatMap((squad) => squad.members.map(({ unitId }) => unitId)));
    for (const unit of Object.values(game.units)) {
      if (Object.keys(game.units).length < content.rules.maxUnits - 8) return;
      if (unit.hp <= 0 && !unit.character && !placed.has(unit.id)) attempt({ type: 'dismiss', unitId: unit.id });
    }
  }

  /** Fills gaps in squads from the reserve, hiring when it is empty, then makes new squads of what is left. */
  function formSquads(siteId, afford) {
    const offers = sim.trade(content, game, siteId).hires;
    const sizeOf = (unitId) => content.classes[game.units[unitId].class].size;
    const slots = (squadId) => sim.squadInfo(content, game, squadId).slots;
    const reserve = () => {
      const placed = new Set(Object.values(game.squads).flatMap((squad) => squad.members.map(({ unitId }) => unitId)));
      return Object.values(game.units).filter((unit) => !placed.has(unit.id) && unit.hp > 0).sort((a, b) => b.level - a.level);
    };
    const seat = (squadId, unit) => {
      const first = rowFor(unit);
      // Placing on someone would swap them out, and a large unit covers the next column too.
      const isFree = (row, col) => !game.squads[squadId].members.some((member) => member.row === row
        && member.col < col + sizeOf(unit.id) && col < member.col + sizeOf(member.unitId));
      return [first, first === 0 ? 1 : 0, 2 - first].some((row) => [1, 0, 2].some((col) =>
        isFree(row, col) && attempt({ type: 'placeUnit', unitId: unit.id, squadId, row, col })));
    };
    const hire = () => {
      const offer = offers.length > 0 && pick(rng, offers);
      return Boolean(offer) && afford(offer.cost) && attempt({ type: 'hire', classId: offer.classId, siteId });
    };
    const fill = (squadId) => {
      while (slots(squadId) < 5) {
        if (reserve().length === 0 && !hire()) return;
        if (!reserve().some((unit) => seat(squadId, unit))) return;
      }
    };
    const atHome = Object.values(game.squads).filter(({ id }) => !isOut(id));
    atHome.forEach(buryDead);
    dismissDead();
    for (const squad of atHome) {
      if (!game.squads[squad.id]) continue;
      fill(squad.id);
      // Too few to go out: they are more use filling gaps elsewhere.
      if (slots(squad.id) < 3 && !squad.members.some(({ unitId }) => unitId === game.leaderId)) attempt({ type: 'disbandSquad', squadId: squad.id });
    }
    while (Object.keys(game.squads).length < content.rules.maxDeployed) {
      while (reserve().length < 4 && hire());
      if (reserve().length < 3) return;
      if (!reserve().some((unit) => attempt({ type: 'createSquad', unitId: unit.id, row: rowFor(unit), col: 1 }))) return;
      fill(Object.keys(game.squads).at(-1));
    }
  }

  // ---- the map

  function think() {
    const { map } = game;
    const def = content.maps[map.id];
    const owned = (site) => map.sites[site.id].owner === 'player';
    const base = def.sites.find((site) => site.type === 'base' && owned(site));
    if (!base) return;
    const door = centre(base);
    lookAfterWounded(def);
    const { day, hour } = sim.clockOf(content, game);
    if (day > lastMorning && hour >= 6) {
      lastMorning = day;
      if (style.rotate) duty++;
      prepare(base.id);
    }
    callOut(base.id);

    const all = Object.values(map.deployed);
    const foes = all.filter((squad) => squad.side !== 'player');
    let idle = all.filter((squad) => squad.side === 'player' && !squad.routed && squad.state !== 'pushed');
    for (const { id } of idle) {
      if (healthOf(id) < style.rest) resting.add(id);
      if (fitness(id) >= style.resume) resting.delete(id);
    }
    const take = (point, count) => {
      idle.sort(nearestFirst(point));
      return idle.splice(0, count);
    };

    // The base comes first: somebody stands there, and more come while the enemy is on its way.
    const threat = foes.filter((foe) => foe.side === 'enemy' && foe.state === 'moving' && gapBetween(foe, door) < style.watch)
      .reduce((sum, foe) => sum + strengthOf(foe.id), 0);
    const roster = Object.keys(game.squads);
    const guards = [];
    if (style.guard === Infinity) for (const { id } of idle.filter((squad) => fitness(squad.id) === 0)) attempt({ type: 'recall', squadId: id });
    for (let i = 0; i < style.guard && idle.length > 0; i++) {
      const wanted = idle.findIndex(({ id }) => id === roster[(duty + i) % roster.length]);
      guards.push(...(wanted === -1 ? take(door, 1) : idle.splice(wanted, 1)));
    }
    while (idle.length > 0 && guards.reduce((sum, { id }) => sum + strengthOf(id), 0) < threat) guards.push(...take(door, 1));
    for (const squad of guards) go(squad, door);

    for (const squad of idle) if (resting.has(squad.id)) rest(squad, def, base);
    idle = idle.filter((squad) => !resting.has(squad.id));

    const wanted = def.sites.filter((site) => ['town', 'temple'].includes(site.type));
    const targets = wanted.filter((site) => !owned(site)).map((site) => ({ point: centre(site) }));
    const boss = foes.find((foe) => def.enemies.find(({ id }) => id === foe.id)?.boss);
    if (boss && targets.length <= wanted.length * (1 - style.towns)) targets.push({ point: { x: boss.x, y: boss.y }, boss: true });
    while (idle.length > 0 && targets.length > 0) {
      const target = nextTarget(idle, targets, foes);
      targets.splice(targets.indexOf(target), 1);
      for (const squad of take(target.point, target.boss ? 4 : style.group)) go(squad, target.point);
    }
    for (const squad of idle) rest(squad, def, base);
  }

  /** Sends squads out while tolls and savings can carry their wages. */
  function callOut(siteId) {
    for (const squadId of Object.keys(game.squads)) {
      if (isOut(squadId) || fitness(squadId) < style.resume) continue;
      const { income, upkeep } = sim.upkeep(content, game);
      const { cost } = sim.squadInfo(content, game, squadId);
      const few = Object.keys(game.squads).filter(isOut).length <= style.guard;
      if (few || game.gold - cost - Math.max(0, upkeep + cost / 2 - income) * 2 >= style.purse) attempt({ type: 'deploy', squadId, siteId });
    }
  }

  /** To the nearest site of ours; a squad with many dead goes all the way home to be made up again. */
  function rest(squad, def, base) {
    const ready = fitness(squad.id);
    if (ready === 0 || (healthOf(squad.id) < 50 && ready >= healthOf(squad.id) + 15)) {
      if (squad.siteId === base.id) attempt({ type: 'recall', squadId: squad.id });
      else go(squad, centre(base));
      return;
    }
    const [refuge] = def.sites.filter((site) => game.map.sites[site.id].owner === 'player' && site.type !== 'hidden').sort(nearestFirst(squad, centre));
    go(squad, centre(refuge));
  }

  /** The nearest target whose defenders are not too strong; failing that, the nearest. */
  function nextTarget(idle, targets, foes) {
    if (chance(rng, style.whim)) return pick(rng, targets);
    targets.sort(nearestFirst(idle[0], ({ point }) => point));
    const best = Math.max(...idle.map((squad) => strengthOf(squad.id)));
    const isFair = ({ point }) => foes.filter((foe) => gapBetween(foe, point) < 1.5)
      .every((foe) => strengthOf(foe.id) <= best * style.nerve);
    return targets.find(isFair) ?? targets[0];
  }

  function go(squad, { x, y }) {
    if (gapBetween(squad.path.at(-1) ?? squad, { x, y }) < 0.1) return;
    if (!attempt({ type: 'move', squadId: squad.id, to: { x, y } })) tally.refused++;
  }

  function lookAfterWounded(def) {
    const temples = def.sites.filter((site) => site.type === 'temple');
    const leader = game.units[game.leaderId];
    if (leader.hp <= 0) attempt({ type: 'useItem', itemId: 'second_helping', unitId: leader.id });
    for (const unit of Object.values(game.units)) {
      if (!style.revive || unit.hp > 0 || game.gold < sim.reviveCost(content, game, unit.id) + style.purse) continue;
      temples.some((site) => attempt({ type: 'revive', unitId: unit.id, siteId: site.id }));
    }
    const hurt = Object.keys(game.squads).filter(isOut).flatMap(unitsOf).find((unit) => unit.hp > 0 && share(unit) < 0.3);
    if (hurt) attempt({ type: 'useItem', itemId: 'soup_flask', unitId: hurt.id });
  }

  // ---- battle

  function fight() {
    const { battle } = game.map;
    const { left, right } = battle.damage;
    if (battle.cardsPlayed.length === 0 && game.cards.length > 0 && battle.turns >= 4) {
      const wants = { always: true, losing: left < right, sometimes: chance(rng, 5) }[style.cards];
      if (wants) playCard(left < right);
    }
    if (style.retreat && right > left * 3 + 60 && sim.activity(game) === 'battle') attempt({ type: 'retreat' });
    if (sim.activity(game) !== 'battle') return;
    tally.actions++;
    sim.step(content, game);
  }

  /** Any card will do, but one that stops the fight only when ahead. */
  function playCard(losing) {
    const useful = game.cards.filter((id) => !losing || content.cards[id].battle.type !== 'end');
    if (useful.length > 0) attempt({ type: 'playCard', cardId: pick(rng, useful) });
  }

  // ---- counting what gets used, and how it does

  let input;
  let dealt;

  function note(event) {
    if (event.type === 'battleStarted') {
      input = event.input;
      dealt = {};
    } else if (event.type === 'battle') {
      const { type, source, amount, side } = event.event;
      if ((type === 'hit' || type === 'heal') && source) dealt[source] = (dealt[source] ?? 0) + amount;
      if (type === 'tactic') input = { ...input, [side]: { ...input[side], tactic: event.event.tactic } };
      if (type === 'card') input = { ...input, card: event.event.cardId };
    } else if (event.type === 'battleEnded') {
      noteBattle(event.result);
    }
  }

  function noteBattle(result) {
    const { use } = tally;
    const won = result.winner === 'left' ? 1 : 0;
    const add = (group, id, more = {}) => {
      const entry = ((use[group] ??= {})[id] ??= { n: 0, won: 0 });
      entry.n++;
      entry.won += won;
      for (const [key, value] of Object.entries(more)) entry[key] = (entry[key] ?? 0) + value;
    };
    const { units, tactic } = input.left;
    for (const unit of units) add('class', unit.class, { dealt: dealt[unit.id] ?? 0, fell: result.hp[unit.id] > 0 ? 0 : 1, level: unit.level });
    add('tactic', tactic);
    if (input.card) add('card', input.card);
    const large = units.filter((unit) => content.classes[unit.class].size === 2).length;
    add('shape', `${[0, 1, 2].map((row) => units.filter((unit) => unit.row === row).length).join('-')}${large ? ` (${large} large)` : ''}`);
  }

  /** Plays until the map is won or lost, or `maxDays` have gone by. */
  function run(maxDays) {
    const { ticksPerHour } = content.rules;
    let nextThought = 0;
    for (;;) {
      const now = sim.activity(game);
      // Nobody here is attached to a card: what no longer fits goes back.
      const extra = game.cards[content.rules.handLimit];
      if (extra && now !== 'dialogue' && attempt({ type: 'giveUpCard', cardId: extra })) continue;
      sim.drainEvents(game).forEach(note);
      if (now === 'dialogue') talk();
      else if (now === 'battle') fight();
      else if (now !== 'march') return now;
      else {
        if (game.map.tick > maxDays * 24 * ticksPerHour) return 'stalled';
        if (game.map.tick >= nextThought) {
          nextThought = game.map.tick + style.hours * ticksPerHour;
          think();
        }
        sim.step(content, game);
      }
    }
  }

  return { run, prepare, talk, must, tally };
}

const averageLevel = (game) => {
  const units = Object.values(game.units);
  return units.reduce((sum, unit) => sum + unit.level, 0) / units.length;
};

/**
 * Plays a campaign up to `lastMap`. Returns one record per attempt at a map, and the final state.
 * With `side`, every optional map is played too when it opens. One that is not won in `tries` attempts is passed over.
 * On the map `sitsOn` the player only waits at the base, with `gift` more gold to prepare with.
 */
export function playCampaign(content, { seed, styleName, lastMap, sitsOn, gift = 0, tries = 3, maxDays = 30, side = false }) {
  let rng = createRng(seed * 7919 + 13);
  const answers = content.story.questionnaire.map((question) => pick(rng, question.answers).id);
  let game = sim.createGame(content, { seed, leaderName: 'Bot', answers });
  const records = [];
  const passed = new Set();
  for (;;) {
    const mapId = (side && game.mapsOpen.find((id) => content.maps[id].opens && !passed.has(id))) || game.mapsOpen[0];
    const sits = mapId === sitsOn;
    const style = sits ? SITTER : STYLES[styleName];
    let player = createPlayer(content, game, style, rng);
    while (sim.activity(game) === 'dialogue') player.talk();
    if (sim.activity(game) !== 'camp') return { records, game };
    if (sits) game.gold += gift;
    player.prepare();
    const saved = structuredClone(game);
    let outcome;
    for (let attempt = 1; attempt <= tries && outcome !== 'victory'; attempt++) {
      if (attempt > 1) {
        // Someone who loads the save plays differently, and gets different luck.
        game = structuredClone(saved);
        game.rng = createRng(seed + attempt * 1000003);
        rng = createRng(seed * 7919 + 13 + attempt);
        player = createPlayer(content, game, style, rng);
      }
      const { losses, won, battles } = game.stats;
      const levelStart = averageLevel(game);
      player.must({ type: 'startMap', mapId });
      outcome = player.run(maxDays);
      while (sim.activity(game) === 'dialogue') player.talk();
      const { tick, reason } = game.map;
      const fightMinutes = (player.tally.actions * SECONDS_PER_ACTION) / 60;
      records.push({
        seed, style: sits ? 'sitter' : styleName, leader: game.leaderType, map: mapId, attempt, outcome, reason,
        days: tick / content.rules.ticksPerHour / 24,
        // The map at 2x, which most players settle on, and battles at 1x.
        minutes: tick / TICKS_PER_MINUTE / 2 + fightMinutes,
        battles: game.stats.battles - battles, battlesWon: game.stats.won - won, losses: game.stats.losses - losses,
        refused: player.tally.refused, gold: game.gold, reputation: game.reputation, levelStart, levelEnd: averageLevel(game),
        leaderLevel: game.units[game.leaderId].level, army: Object.keys(game.units).length, use: player.tally.use,
      });
    }
    if (mapId === lastMap || (outcome !== 'victory' && !content.maps[mapId].opens)) return { records, game };
    if (outcome !== 'victory') {
      game = saved;
      passed.add(mapId);
      continue;
    }
    player.must({ type: 'leaveMap' });
  }
}
