// Headless players for measuring balance. They play through the same commands as the real interface.
//
//   tools/limited.sh node tools/bot.mjs --seeds 40 --maps map1 --styles cautious,aggressive,naive
//   --maps finale    play a campaign up to this map; every map on the way is reported
//   --from 100       first seed
//   --tries 3        attempts per map before the campaign is given up
//   --json           print the raw records instead of tables
//   node tools/bot.mjs a.json b.json    report on saved records, from batches run side by side
//
// Every seed gets a different answer sheet, so all leader types appear.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chance, createRng, pick } from '../src/core/rng.js';
import * as sim from '../src/sim/index.js';

const TICKS_PER_MINUTE = 20 * 60;
const SECONDS_PER_ACTION = 0.7;

/**
 * rest, resume: health percent at which a squad goes to heal, and at which it sets out again.
 * home: squads kept near the base. group: squads sent at one target. nerve: enemy strength accepted, as a share of ours.
 * towns: share of towns wanted before going for the commander. spend: share of gold spent in camp. hours: between decisions.
 */
export const STYLES = {
  cautious: { rest: 60, resume: 90, home: 1, group: 2, nerve: 1.1, towns: 0.8, spend: 0.8, hours: 1, promote: true, cards: 'losing', retreat: true, revive: true, tactic: 'weak', choice: 'first', whim: 0 },
  aggressive: { rest: 35, resume: 70, home: 0, group: 2, nerve: 2, towns: 0.35, spend: 0.8, hours: 1, promote: true, cards: 'always', retreat: false, revive: false, tactic: 'strong', choice: 'random', whim: 0 },
  naive: { rest: 30, resume: 60, home: 1, group: 1, nerve: 9, towns: 0.5, spend: 0.25, hours: 3, promote: false, cards: 'sometimes', retreat: false, revive: true, tactic: 'best', choice: 'random', whim: 30 },
};

const centre = ({ x, y }) => ({ x: x + 0.5, y: y + 0.5 });
const gapBetween = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const nearestFirst = (point, of = (entry) => entry) => (a, b) => gapBetween(of(a), point) - gapBetween(of(b), point);

/** One player at one game. */
function createPlayer(content, game, style, rng) {
  const resting = new Set();
  let lastMorning = 1;
  const tally = { actions: 0, refused: 0 };

  const attempt = (command) => sim.issue(content, game, command).ok;
  const must = (command) => {
    const result = sim.issue(content, game, command);
    if (!result.ok) throw new Error(`${JSON.stringify(command)} refused: ${result.reason}`);
  };
  const unitsOf = (squadId) => (game.squads[squadId] ?? game.map.squads[squadId]).members
    .map(({ unitId }) => game.units[unitId] ?? game.map.units[unitId]);
  const share = (unit) => Math.min(1, unit.hp / unit.stats.hp);
  const healthOf = (squadId) => (100 * unitsOf(squadId).reduce((sum, unit) => sum + share(unit), 0)) / unitsOf(squadId).length;
  /** Health of the living alone: the dead do not improve with waiting. */
  const fitness = (squadId) => {
    const living = unitsOf(squadId).filter((unit) => unit.hp > 0);
    return living.length < 2 ? 0 : (100 * living.reduce((sum, unit) => sum + share(unit), 0)) / living.length;
  };
  const strengthOf = (squadId) => unitsOf(squadId)
    .reduce((sum, unit) => sum + (unit.level + 6) * content.classes[unit.class].size * share(unit), 0);

  function talk() {
    const { choices } = sim.dialogueView(content, game);
    if (choices.length === 0) return must({ type: 'dialogueNext' });
    must({ type: 'dialogueChoose', choiceId: (style.choice === 'first' ? choices[0] : pick(rng, choices)).id });
  }

  // ---- camp

  const isOut = (squadId) => Boolean(game.map?.deployed[squadId]);

  /** Camp, or the base in the morning: only squads that are not on the map can change. */
  function prepare(siteId) {
    let purse = Math.floor((game.gold - 200) * style.spend);
    const afford = (cost) => {
      if (purse < cost) return false;
      purse -= cost;
      return true;
    };
    if (style.promote) promoteAll();
    formSquads(siteId, afford);
    for (const squad of Object.values(game.squads)) {
      attempt({ type: 'setTactic', squadId: squad.id, tactic: style.tactic });
      if (!isOut(squad.id)) for (const unit of unitsOf(squad.id)) dress(unit, siteId, afford);
    }
  }

  /** Buys the dearest better thing it can afford for each slot; price is a fair guess at quality. */
  function dress(unit, siteId, afford) {
    const { slots, equipKinds, size } = content.classes[unit.class];
    const { items } = sim.trade(content, game, siteId);
    for (const slot of slots) {
      if (slot === 'accessory' && size === 1) continue;
      const worn = unit.equip[slot] ? content.items[unit.equip[slot]].price : 0;
      const best = items
        .filter(({ itemId }) => content.items[itemId].slot === slot && equipKinds[slot]?.includes(content.items[itemId].kind))
        .filter(({ itemId, buy }) => content.items[itemId].price > worn && buy <= game.gold)
        .sort((a, b) => b.buy - a.buy)
        .find(({ buy }) => afford(buy));
      if (best && attempt({ type: 'buy', itemId: best.itemId, count: 1, siteId })) {
        attempt({ type: 'equip', unitId: unit.id, slot, itemId: best.itemId });
      }
    }
  }

  function promoteAll() {
    const counts = {};
    const forward = (unit, classId) => content.classes[unit.class].promotions.some(({ to }) => to === classId);
    for (const unit of Object.values(game.units)) {
      const [option] = sim.promotions(content, game, unit.id)
        .filter(({ classId, ok }) => ok && forward(unit, classId))
        .sort((a, b) => (counts[a.classId] ?? 0) - (counts[b.classId] ?? 0));
      if (option && attempt({ type: 'promote', unitId: unit.id, classId: option.classId })) {
        counts[option.classId] = (counts[option.classId] ?? 0) + 1;
      }
    }
  }

  /** Shooters and casters go behind; everyone else in front. */
  function rowFor(unit) {
    const rows = sim.unitActions(content, game, unit.id);
    const worth = ({ action, count }) => count * (content.actions[action].kind === 'melee' ? 1 : 1.3);
    return worth(rows[2]) >= worth(rows[0]) ? 2 : 0;
  }

  /** Clears the fallen out of a squad, and lets go of the ordinary ones when the army is nearly full. */
  function buryDead(squad) {
    const isDead = ({ unitId }) => game.units[unitId].hp <= 0;
    if (isDead({ unitId: squad.leaderId })) {
      squad.members.filter((member) => !isDead(member)).some(({ unitId }) => attempt({ type: 'setLeader', squadId: squad.id, unitId }));
    }
    const dead = squad.members.filter(isDead).map(({ unitId }) => unitId);
    // The leader goes last: a squad cannot lose one while it has others.
    for (const unitId of [...dead.filter((id) => id !== squad.leaderId), ...dead]) attempt({ type: 'removeUnit', unitId });
    if (Object.keys(game.units).length < content.rules.maxUnits - 5) return;
    for (const unitId of dead) if (!game.units[unitId].character) attempt({ type: 'dismiss', unitId });
  }

  /** Fills gaps in squads from the reserve, hiring when it is empty, then makes new squads of what is left. */
  function formSquads(siteId, afford) {
    const { hires } = sim.trade(content, game, siteId);
    const reserve = () => {
      const placed = new Set(Object.values(game.squads).flatMap((squad) => squad.members.map(({ unitId }) => unitId)));
      return Object.values(game.units).filter((unit) => !placed.has(unit.id) && unit.hp > 0);
    };
    const slots = (squadId) => sim.squadInfo(content, game, squadId).slots;
    const seat = (squadId, unit) => {
      const first = rowFor(unit);
      // Placing on someone would swap them out, and a large unit covers the next column too.
      const size = (unitId) => content.classes[game.units[unitId].class].size;
      const isFree = (row, col) => !game.squads[squadId].members.some((member) => member.row === row
        && member.col < col + size(unit.id) && col < member.col + size(member.unitId));
      return [first, first === 0 ? 1 : 0, 2 - first].some((row) => [1, 0, 2].some((col) =>
        isFree(row, col) && attempt({ type: 'placeUnit', unitId: unit.id, squadId, row, col })));
    };
    const hire = () => {
      const offers = hires.filter(({ classId }) => content.classes[classId].size === 1);
      const offer = offers[Object.keys(game.units).length % offers.length];
      if (!offer || !afford(offer.cost) || !attempt({ type: 'hire', classId: offer.classId, siteId })) return null;
      return Object.values(game.units).at(-1);
    };
    for (const squad of Object.values(game.squads).filter(({ id }) => !isOut(id))) {
      buryDead(squad);
      while (game.squads[squad.id] && slots(squad.id) < 5) {
        const unit = reserve()[0] ?? hire();
        if (!unit || !seat(squad.id, unit)) break;
      }
    }
    while (Object.keys(game.squads).length < content.rules.maxDeployed) {
      while (reserve().length < 4 && hire());
      if (reserve().length < 3) return;
      const captain = reserve().sort((a, b) => b.level - a.level)
        .find((unit) => attempt({ type: 'createSquad', unitId: unit.id, row: rowFor(unit), col: 1 }));
      if (!captain) return;
      const squadId = Object.keys(game.squads).at(-1);
      for (const unit of reserve()) if (slots(squadId) < 5) seat(squadId, unit);
    }
  }

  // ---- the map

  function think() {
    const { map } = game;
    const def = content.maps[map.id];
    const owned = (site) => map.sites[site.id].owner === 'player';
    const base = def.sites.find((site) => site.type === 'base' && owned(site));
    if (!base) return;
    lookAfterWounded(def);
    const { day, hour } = sim.clockOf(content, game);
    if (day > lastMorning && hour >= 6) {
      lastMorning = day;
      prepare(base.id);
    }
    for (const squadId of Object.keys(game.squads)) {
      if (!isOut(squadId) && fitness(squadId) >= style.resume) attempt({ type: 'deploy', squadId, siteId: base.id });
    }
    const all = Object.values(map.deployed);
    const foes = all.filter((squad) => squad.side !== 'player');
    let idle = all.filter((squad) => squad.side === 'player' && !squad.routed && squad.state !== 'pushed');
    for (const squad of idle) {
      if (healthOf(squad.id) < style.rest) resting.add(squad.id);
      if (fitness(squad.id) >= style.resume) resting.delete(squad.id);
    }
    const goRest = (squad) => {
      const refuge = def.sites.filter((site) => owned(site) && site.type !== 'hidden').sort(nearestFirst(squad, centre))[0];
      go(squad, centre(refuge));
    };
    // A squad with many dead goes all the way home to be made up again.
    const goHome = (squad) => {
      if (squad.siteId !== base.id || !attempt({ type: 'recall', squadId: squad.id })) go(squad, centre(base));
    };
    idle.filter((squad) => resting.has(squad.id)).forEach((squad) => (healthOf(squad.id) < 50 ? goHome(squad) : goRest(squad)));
    idle = idle.filter((squad) => !resting.has(squad.id));
    const send = (point, count) => {
      idle.sort(nearestFirst(point));
      for (const squad of idle.splice(0, count)) go(squad, point);
    };
    // Whoever threatens the base is dealt with first.
    for (const foe of foes) if (foe.side === 'enemy' && gapBetween(foe, centre(base)) < 8) send(foe, 1);
    if (idle.length > style.home) send(centre(base), style.home);

    const wanted = def.sites.filter((site) => ['town', 'temple'].includes(site.type));
    const targets = wanted.filter((site) => !owned(site)).map((site) => ({ point: centre(site) }));
    const boss = foes.find((foe) => def.enemies.find(({ id }) => id === foe.id)?.boss);
    if (boss && (targets.length <= wanted.length * (1 - style.towns))) targets.push({ point: { x: boss.x, y: boss.y }, boss: true });
    while (idle.length > 0 && targets.length > 0) {
      const target = nextTarget(idle, targets, foes);
      targets.splice(targets.indexOf(target), 1);
      send(target.point, target.boss ? 4 : style.group);
    }
    idle.forEach(goRest);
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
    for (const unit of Object.values(game.units)) {
      if (!style.revive || unit.hp > 0 || game.gold < sim.reviveCost(content, game, unit.id) + 300) continue;
      temples.some((site) => attempt({ type: 'revive', unitId: unit.id, siteId: site.id }));
    }
    const hurt = Object.keys(game.map.deployed).filter((id) => game.squads[id]).flatMap(unitsOf)
      .find((unit) => unit.hp > 0 && share(unit) < 0.3);
    if (hurt) attempt({ type: 'useItem', itemId: 'soup_flask', unitId: hurt.id });
  }

  // ---- battle

  function fight() {
    const { battle } = game.map;
    const { left, right } = battle.damage;
    if (battle.cardsPlayed.length === 0 && game.cards.length > 0 && battle.turns >= 4) {
      const wants = { always: true, losing: left < right, sometimes: chance(rng, 3) }[style.cards];
      if (wants) attempt({ type: 'playCard', cardId: bestCard(left < right) });
    }
    if (style.retreat && right > left * 3 + 60 && sim.activity(game) === 'battle') attempt({ type: 'retreat' });
    if (sim.activity(game) !== 'battle') return;
    tally.actions++;
    sim.step(content, game);
  }

  function bestCard(losing) {
    const value = (id) => {
      const { type, target, power = 0 } = content.cards[id].battle;
      if (type === 'end') return losing ? -1 : 5;
      return { damage: 20 + power - (target === 'all' ? 15 : 0), stats: 12, status: 15, heal: 14, swap: 10 }[type];
    };
    return [...game.cards].sort((a, b) => value(b) - value(a))[0];
  }

  /** Plays until the map is won or lost, or `maxDays` have gone by. */
  function run(maxDays) {
    const { ticksPerHour } = content.rules;
    let nextThought = 0;
    for (;;) {
      const now = sim.activity(game);
      sim.drainEvents(game);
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

/** Plays a campaign up to `lastMap`. Returns one record per attempt at a map, and the final state. */
export function playCampaign(content, { seed, styleName, lastMap, tries = 3, maxDays = 40 }) {
  const style = STYLES[styleName];
  let rng = createRng(seed * 7919 + 13);
  const answers = content.story.questionnaire.map((question) => pick(rng, question.answers).id);
  let game = sim.createGame(content, { seed, leaderName: 'Bot', answers });
  const records = [];
  for (;;) {
    let player = createPlayer(content, game, style, rng);
    while (sim.activity(game) === 'dialogue') player.talk();
    if (sim.activity(game) !== 'camp') return { records, game };
    player.prepare();
    const [mapId] = game.mapsOpen;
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
      const { tick, reason, defeated } = game.map;
      records.push({
        seed, style: styleName, leader: game.leaderType, map: mapId, attempt, outcome, reason, defeated: defeated.length,
        days: tick / content.rules.ticksPerHour / 24,
        minutes: tick / TICKS_PER_MINUTE + (player.tally.actions * SECONDS_PER_ACTION) / 60,
        fightMinutes: (player.tally.actions * SECONDS_PER_ACTION) / 60,
        battles: game.stats.battles - battles, battlesWon: game.stats.won - won, losses: game.stats.losses - losses,
        refused: player.tally.refused, gold: game.gold, reputation: game.reputation, levelStart, levelEnd: averageLevel(game),
        leaderLevel: game.units[game.leaderId].level, army: Object.keys(game.units).length,
      });
    }
    if (outcome !== 'victory' || mapId === lastMap) return { records, game };
    player.must({ type: 'leaveMap' });
  }
}

// ---------------------------------------------------------------- the report

const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const show = (value, digits = 1) => (Number.isFinite(value) ? value.toFixed(digits) : '-');
const isWin = ({ outcome }) => outcome === 'victory';

/** `minutes` counts the map at 2x, which most players settle on, and battles at 1x. */
function report(records) {
  const groups = Object.groupBy(records, ({ map, style }) => `${map} ${style}`);
  console.table(Object.entries(groups).map(([key, all]) => {
    const [map, style] = key.split(' ');
    const first = all.filter(({ attempt }) => attempt === 1);
    const won = all.filter(isWin);
    const of = (field) => mean(won.map((record) => record[field]));
    return {
      map, style,
      runs: first.length,
      'win 1st %': show((100 * first.filter(isWin).length) / first.length, 0),
      'win any %': show((100 * won.length) / first.length, 0),
      stalled: all.filter(({ outcome }) => outcome === 'stalled').length,
      days: show(median(won.map(({ days }) => days))),
      minutes: show((of('minutes') + of('fightMinutes')) / 2),
      battles: show(of('battles'), 0),
      'battles won %': show((100 * of('battlesWon')) / of('battles'), 0),
      fallen: show(of('losses')),
      gold: show(of('gold'), 0),
      rep: show(of('reputation'), 0),
      levels: `${show(of('levelStart'))}-${show(of('levelEnd'))}`,
      leader: show(of('leaderLevel')),
      army: show(of('army'), 0),
    };
  }));
  const leaders = Object.groupBy(records.filter(({ attempt }) => attempt === 1), ({ leader }) => leader);
  console.log('First attempts won, by leader type:', Object.entries(leaders)
    .map(([id, list]) => `${id} ${show((100 * list.filter(isWin).length) / list.length, 0)}% of ${list.length}`).join(', '));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    seeds: { type: 'string', default: '20' },
    from: { type: 'string', default: '1' },
    maps: { type: 'string', default: 'map1' },
    styles: { type: 'string', default: Object.keys(STYLES).join(',') },
    tries: { type: 'string', default: '3' },
    json: { type: 'boolean', default: false },
  } });
  const { content } = await import('../src/data/index.js');
  const lastMap = values.maps.split(',').at(-1);
  const play = () => values.styles.split(',').flatMap((styleName) =>
    Array.from({ length: Number(values.seeds) }, (_, index) =>
      playCampaign(content, { seed: Number(values.from) + index, styleName, lastMap, tries: Number(values.tries) }).records).flat());
  const records = positionals.length > 0 ? positionals.flatMap((file) => JSON.parse(readFileSync(file, 'utf8'))) : play();
  if (values.json) console.log(JSON.stringify(records));
  else report(records);
}
