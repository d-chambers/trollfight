// Players without a screen. In a stage they see only `playerView`, and every order goes through the session like a click would.
// Between stages of a campaign they also know where people wait, as if they had asked in every town.
import { createRng, pick, randomInt } from '../src/core/rng.js';
import { createSession, playReplay } from '../src/core/session.js';
import { content } from '../src/data/index.js';
import * as sim from '../src/sim/index.js';
import { joinSquad } from '../src/sim/newgame.js';
import { costOf } from '../src/sim/squads.js';
import { test } from '../src/sim/script.js';
import { enlist, levelUp } from '../src/sim/units.js';

export { content, playReplay, sim };

/** Starts a game in a session. */
export function begin(options) {
  const session = createSession(sim, content);
  session.start(sim.createGame(content, { leaderName: 'Wren', ...options }));
  return session;
}

const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Clicks through whatever waits: scenes, questions, camp. False when nothing did. */
export function clickThrough(session, rng) {
  const { game } = session;
  switch (sim.activity(game)) {
    case 'dialogue': {
      const { choices } = sim.dialogueView(content, game);
      session.issue(choices.length > 0 ? { type: 'dialogueChoose', choiceId: kindest(game, choices, rng).id } : { type: 'dialogueNext' });
      return true;
    }
    case 'questionnaire':
      session.issue({ type: 'answer', answerId: pick(rng, sim.questionView(content, game).answers).id });
      return true;
    default: return false;
  }
}

const WORTH = { recruit: 20, squadJoins: 20, openMap: 10, item: 4, takeItem: -3, squadDies: -60, squadSurrenders: -60 };

/** How good it is for us that something happens, by what comes of it. */
function worthOf(game, effects = []) {
  return effects.reduce((sum, effect) => {
    if (effect.type === 'reputation') return sum + effect.amount;
    if (effect.type === 'gold') return sum + effect.amount / 10000;
    if (effect.type === 'when') return sum + worthOf(game, test(content, game, effect.if, { squadId: game.dialogue?.squadId }) ? effect.then : effect.else);
    if (effect.type === 'dialogue') return sum + sceneWorth(game, effect.sceneId, content.story.scenes[effect.sceneId].start);
    return sum + (WORTH[effect.type] ?? 0);
  }, 0);
}

/** The best that can come of a scene from one of its nodes on. */
function sceneWorth(game, sceneId, nodeId, seen = []) {
  const node = content.story.scenes[sceneId].nodes[nodeId];
  if (!node || seen.includes(nodeId)) return 0;
  const on = (id) => (id ? sceneWorth(game, sceneId, id, [...seen, nodeId]) : 0);
  const cause = { squadId: game.dialogue?.squadId };
  const after = node.choices ? Math.max(...node.choices.filter(({ when }) => !when || test(content, game, when, cause)).map(({ effects, next }) => worthOf(game, effects) + on(next)))
    : on((node.branches ?? []).find(({ when }) => test(content, game, when, cause))?.next ?? node.next);
  return worthOf(game, node.effects) + after;
}

/** Spares, recruits and helps where it can, and keeps its people. */
function kindest(game, choices, rng) {
  const { sceneId, nodeId } = game.dialogue;
  const all = content.story.scenes[sceneId].nodes[nodeId].choices;
  const worth = choices.map(({ id }) => {
    const { effects, next } = all.find((choice) => choice.id === id);
    return worthOf(game, effects) + (next ? sceneWorth(game, sceneId, next) : 0);
  });
  const best = Math.max(...worth);
  return pick(rng, choices.filter((_, index) => worth[index] === best));
}

/**
 * A sensible beginner: a few squads go for the nearest places and enemies, one guards the base, the strongest go for the boss last.
 * `informed`: like somebody who has read about the stage: knows where hidden places are, and sorts the army first.
 * `rush`: goes past the towns, straight for the boss, as one does where the enemy's squads never end.
 * `hold`: for so many noons it stays near the base while the enemy's army comes.
 */
export function playMap(session, mapId, { rng, maxDays = 20, informed = false, hold = 0, rush = false }) {
  const { game } = session;
  while (clickThrough(session, rng));
  if (informed) rebuild(session);
  prepare(session);
  const started = session.issue({ type: 'startMap', mapId });
  if (!started.ok) throw new Error(`Cannot start ${mapId}: ${started.reason}`);
  let next = 0;
  // When the last of the enemy's army was seen: some hours of quiet mean that no more will come.
  let seen = 0;
  for (;;) {
    if (clickThrough(session, rng)) continue;
    const now = sim.activity(game);
    if (['victory', 'defeat', 'ended'].includes(now)) return { result: now === 'ended' ? 'victory' : now, days: sim.clockOf(content, game).day, noons: game.map.noons };
    if (now === 'camp') throw new Error('the map ended without a result');
    if (sim.clockOf(content, game).day > maxDays) return { result: 'too long', days: maxDays, noons: game.map.noons };
    if (now === 'battle') fight(session);
    else if (game.map.tick >= next) {
      const { map } = sim.playerView(content, game);
      if (map.others.some(({ side, boss }) => side === 'enemy' && !boss)) seen = game.map.tick;
      command(session, informed, rush, map.noons < hold && game.map.tick - seen < QUIET * content.rules.ticksPerHour);
      next = game.map.tick + 60;
    }
    session.step();
    session.takeEvents();
  }
}

const QUIET = 9;

const isHealer = (unit) => content.actions[content.classes[unit.class].rows[1].action].type === 'heal';
/** Casters, healers and archers do more from the back. */
const rowFor = (unit) => {
  const [front, back] = sim.rowsOf(content, unit);
  const isFar = ({ action }) => ['magic', 'heal', 'special', 'drain', 'stun', 'charm'].includes(content.actions[action].type);
  return isFar(back) && back.count >= front.count - 1 ? 1 : 0;
};

/** Makes new squads of the whole army, the best together with the best, each with a healer while there are any, since the weak only fall. */
function rebuild(session) {
  const { game } = session;
  const main = Object.values(game.squads).find(({ leaderId }) => leaderId === game.leaderId);
  for (const { id } of Object.values(game.squads)) if (id !== main.id) session.issue({ type: 'disbandSquad', squadId: id });
  for (const { unitId } of [...main.members]) if (unitId !== game.leaderId) session.issue({ type: 'removeUnit', unitId });
  const pool = Object.values(game.units).filter(({ id }) => id !== game.leaderId).sort((a, b) => b.level - a.level);
  const take = (fits) => { const index = pool.findIndex(fits); return index < 0 ? undefined : pool.splice(index, 1)[0]; };
  const add = (squadId, unit) => unit && [rowFor(unit), 1 - rowFor(unit)].some((row) => [1, 0, 2].some((col) => session.issue({ type: 'placeUnit', unitId: unit.id, squadId, row, col }).ok));
  const count = Math.min(9, Math.floor(pool.length / 4.5));
  const squads = [];
  for (let i = 0; i < count; i++) {
    const leader = take((unit) => content.classes[unit.class].canLead && !isHealer(unit) && content.classes[unit.class].move !== 'deep_sea' && content.classes[unit.class].move !== 'shallows') ?? take((unit) => content.classes[unit.class].canLead);
    if (!leader || !session.issue({ type: 'createSquad', unitId: leader.id, row: rowFor(leader), col: 1 }).ok) break;
    squads.push(Object.values(game.squads).find(({ leaderId }) => leaderId === leader.id).id);
  }
  squads.splice(1, 0, main.id);
  for (const squadId of squads) add(squadId, take(isHealer));
  for (const squadId of squads) {
    for (let tries = 0; tries < 6 && pool.length > 0 && game.squads[squadId].members.length < 5; tries++) {
      const isFrontFull = game.squads[squadId].members.filter(({ row }) => row === 0).length >= 3;
      const unit = take((one) => !content.classes[one.class].move.match(/sea|shallows/) && (isFrontFull ? rowFor(one) === 1 : rowFor(one) === 0)) ?? take(() => true);
      if (!add(squadId, unit)) pool.push(unit);
    }
  }
}

/** Puts on what is in the bag, takes promotions and fills squads from the reserve. */
function prepare(session) {
  let view = sim.playerView(content, session.game);
  for (const itemId of Object.keys(session.game.items)) {
    if (content.items[itemId].type !== 'equipment' || itemId === 'dawnbringer') continue;
    for (const { id, equip } of [...view.units].sort((a, b) => b.level - a.level)) if (!equip && !session.game.units[id].equip && session.issue({ type: 'equip', unitId: id, itemId }).ok) break;
  }
  // Whoever could lead and has no squad gets one, to be filled from the reserve.
  let spare = view.units.filter(({ squadId, dead }) => !squadId && !dead).length;
  for (const unit of view.units) if (!unit.squadId && unit.now.canLead && spare >= 3 && unit.now.move !== 'deep_sea' && Object.keys(session.game.squads).length < 10
    && session.issue({ type: 'createSquad', unitId: unit.id, row: rowFor(unit), col: 1 }).ok) spare -= 4;
  view = sim.playerView(content, session.game);
  for (const unit of view.units) {
    const up = sim.promotions(content, session.game, unit.id).find(({ ok, back }) => ok && !back);
    if (up) session.issue({ type: 'promote', unitId: unit.id, classId: up.classId });
    if (unit.squadId) continue;
    for (const squad of view.squads) {
      const { row } = unit.now.str >= unit.now.int ? { row: 0 } : { row: 1 };
      if ([0, 1, 2].some((col) => session.game.squads[squad.id].members.every((m) => m.row !== row || m.col !== col)
        && session.issue({ type: 'placeUnit', unitId: unit.id, squadId: squad.id, row, col }).ok)) break;
    }
  }
}

/** How whole a squad is, the fallen counted as wounds; `living`: only those who still stand, since the fallen do not heal by waiting. */
const healthOf = (view, squad, living = false) => {
  const units = squad.members.map(({ unitId }) => view.units.find(({ id }) => id === unitId));
  const standing = units.filter(({ dead, stats }) => !dead && stats.hp > 0);
  return standing.reduce((sum, { hp }) => sum + hp, 0) / Math.max(1, (living ? standing : units).reduce((sum, { stats }) => sum + stats.hp, 0));
};

/** Levels of all who still stand, and how whole they are. */
const strengthOf = (view, squad) => squad.members.reduce((sum, { unitId }) => { const { level, dead } = view.units.find(({ id }) => id === unitId); return sum + (dead ? 0 : level + 1); }, 0) * healthOf(view, squad);

const standing = (view, squad) => squad.members.filter(({ unitId }) => !view.units.find(({ id }) => id === unitId).dead).length;

function command(session, informed, rush, isHolding) {
  tendWounds(session);
  regroup(session);
  const view = sim.playerView(content, session.game);
  const { map } = view;
  const own = map.sites.filter(({ owner }) => owner === 'player');
  const base = own.find(({ type }) => type === 'base');
  const foes = map.others.filter(({ side }) => side === 'enemy');
  const boss = foes.find((foe) => foe.boss) ?? map.sites.find(({ type, owner }) => type === 'base' && owner === 'enemy');
  const wanted = map.sites.filter(({ owner, type }) => !rush && owner !== 'player' && !['base', 'gate'].includes(type));
  if (informed && base && !rush) {
    const found = map.sites.map(({ id }) => id);
    for (const { id, type, x, y } of content.maps[map.id].sites) if (type !== 'gate' && !found.includes(id)) wanted.push({ id, x: x + 0.5, y: y + 0.5 });
  }
  if (base && isHolding) return guardHome(session, view, base);
  const out = view.squads.filter(({ on }) => on);
  if (view.gold > 1500 && base) {
    const ready = view.squads.filter((squad) => !squad.on && squad.info.valid && standing(view, squad) > 2 && healthOf(view, squad) > 0.75);
    if (ready.length > 0 && out.length < 7 && (!informed || map.nextNoon.income + view.gold > map.nextNoon.upkeep + 2 * ready[0].info.cost)) session.issue({ type: 'deploy', squadId: ready[0].id });
  }
  // Whoever stands in a temple or a shop makes use of it.
  for (const { type, examples } of sim.legalCommands(content, session.game, 3)) {
    if (type === 'revive' && view.gold > 2500) session.issue(examples[0]);
    if (type === 'promote') for (const example of examples) if (sim.promotions(content, session.game, example.unitId).some(({ classId, back }) => classId === example.classId && !back)) session.issue(example);
  }
  const fallen = view.units.find(({ dead, squadId }) => dead && squadId);
  if (fallen && view.items.phoenix_ash) session.issue({ type: 'useItem', itemId: 'phoenix_ash', unitId: fallen.id });
  for (const { id, goods } of map.sites) if (goods?.includes('phoenix_ash') && !view.items.phoenix_ash && view.gold > 4000) session.issue({ type: 'buy', itemId: 'phoenix_ash', count: 2, siteId: id });
  // Money comes from towns at noon: with an empty purse the end waits, as long as it costs nothing.
  const purse = view.squads.reduce((sum, { info }) => sum + info.cost, 0);
  const isSaving = informed && !rush && view.gold < 2 * purse && map.noons < map.deadline && map.nextNoon.income > map.nextNoon.upkeep;
  // Walls that keep everybody from the boss are blown up, if there is something to do it with.
  if (view.items.miners_powder && boss && !out.some(({ id }) => sim.check(content, session.game, { type: 'move', squadId: id, to: { x: boss.x, y: boss.y } }).ok)) session.issue({ type: 'useItem', itemId: 'miners_powder' });
  // Towns think less of an army whose hard men open the gates: the squads they like best do that.
  const thanks = ({ id }, site) => sim.freeingEffect(content, session.game, id, site.id).amount;
  const free = out.filter(({ on }) => !on.leaderless);
  const isWelcome = (squad, site) => !informed || thanks(squad, site) >= Math.max(...free.map((other) => thanks(other, site))) - 1;
  const taken = new Set();
  // The leader stays at the base while others can do the work, and comes along when few are left, or at the end.
  const mainHome = base && out.some(({ leaderId, on }) => leaderId === view.leaderId && on.siteId === base.id);
  const others = out.filter(({ leaderId, on }) => leaderId !== view.leaderId && !on.leaderless);
  // A bold march is for the four strongest that fly; all others keep the base.
  const might = (squad) => (squad.info.move.endsWith('sky') ? 1000 : 0) + strengthOf(view, squad);
  const bold = [...others].sort((a, b) => might(b) - might(a)).slice(0, 4);
  const guards = rush && out.length > 4 ? others.filter((squad) => !bold.includes(squad)) : others.slice(0, out.length > 4 && foes.some((foe) => !foe.boss) ? 2 : 1);
  const isNeeded = (wanted.length === 0 && !rush) || out.length < 4 || map.noons >= map.deadline - 1;
  for (const squad of out) {
    const { on } = squad;
    if (on.leaderless || on.state === 'pushed') continue;
    const isMain = squad.leaderId === view.leaderId;
    const main = view.units.find(({ id }) => id === view.leaderId);
    const health = Math.min(healthOf(view, squad), isMain ? main.hp / main.stats.hp : 1);
    const inPlace = own.some(({ id }) => id === on.siteId);
    const go = (to) => near(on, to) > 0.4 && session.issue({ type: 'move', squadId: squad.id, to: { x: to.x, y: to.y } });
    if (rush && boss && !guards.includes(squad) && !isMain && health > 0.3) {
      // Straight on, and at him again after every push. The last of his kind may only show himself later.
      if (on.pursuing) session.issue({ type: 'stop', squadId: squad.id });
      if (on.state !== 'moving') go(boss);
      continue;
    }
    // The fallen wake only in a temple.
    const temple = view.gold > 20000 && standing(view, squad) < squad.members.length && own.filter(({ type }) => type === 'temple').sort((a, b) => near(a, on) - near(b, on)).find((site) => near(site, on) <= 0.4 || sim.check(content, session.game, { type: 'move', squadId: squad.id, to: { x: site.x, y: site.y } }).ok);
    if (temple && !guards.includes(squad)) { go(temple); continue; }
    if (health < 0.45 || (inPlace && on.state === 'idle' && healthOf(view, squad, true) < 0.85)) {
      if (!inPlace && own.length > 0) go(own.reduce((best, site) => (near(site, on) < near(best, on) ? site : best)));
      continue;
    }
    const isGuard = base && guards.includes(squad);
    const threat = foes.filter((foe) => !foe.boss && near(foe, isGuard ? base : on) < (isGuard && !(mainHome || guards.some((other) => other !== squad && other.on.siteId === base.id)) ? 1 : isGuard ? 3 : 5)).sort((a, b) => near(a, on) - near(b, on))[0];
    if (threat && !(isMain && health < 0.7)) { session.issue({ type: 'pursue', squadId: squad.id, targetId: threat.id }); continue; }
    // The base is the one place that must not fall.
    if (isGuard) { if (on.siteId !== base.id) go(base); continue; }
    if (on.state === 'moving' && !on.pursuing) { taken.add(`${on.path.at(-1).x} ${on.path.at(-1).y}`); continue; }
    if (isMain && !isNeeded) { if (base && on.siteId !== base.id) go(base); continue; }
    const canGo = ({ x, y }) => sim.check(content, session.game, { type: 'move', squadId: squad.id, to: { x, y } }).ok;
    const place = wanted.filter((site) => !taken.has(`${site.x} ${site.y}`) && isWelcome(squad, site)).sort((a, b) => near(a, on) - near(b, on)).find(canGo);
    // Nobody goes for the boss with wounds.
    const target = place ?? (healthOf(view, squad, true) >= 0.8 && standing(view, squad) > 2 && !isSaving ? boss : own.find(({ type }) => type !== 'base') ?? base);
    if (target) { taken.add(`${target.x} ${target.y}`); go(target); }
  }
}

/**
 * While the enemy's army still comes: the strongest squads stay round the base, where wounds heal and nobody is caught alone. Places
 * freed now would only be lost again. A wounded main leader leaves the map.
 */
function guardHome(session, view, base) {
  const { map } = view;
  const foes = map.others.filter(({ side, boss }) => side === 'enemy' && !boss).sort((a, b) => near(a, base) - near(b, base));
  const strength = (squad) => strengthOf(view, squad);
  const dread = (foe) => (foe.members ? foe.members.reduce((sum, { level, dead }) => sum + (dead ? 0 : level + 1), 0) : (foe.leader.level + 1) * 3.5) * 0.9;
  const main = view.units.find(({ id }) => id === view.leaderId);
  const out = view.squads.filter(({ on }) => on);
  const home = view.squads.filter((squad) => !squad.on && squad.info.valid && standing(view, squad) > 2 && healthOf(view, squad) > 0.6 && (squad.leaderId !== view.leaderId || main.hp > main.stats.hp * 0.7)).sort((a, b) => strength(b) - strength(a));
  const canPay = home[0] && view.gold > home[0].info.cost && view.gold + map.nextNoon.income > map.nextNoon.upkeep + 2 * home[0].info.cost;
  if (canPay && out.length < (view.gold > 40000 ? 9 : 6)) session.issue({ type: 'deploy', squadId: home[0].id });
  const chased = {};
  const might = new Map(out.map((squad) => [squad.id, strength(squad)]));
  const keeper = out.filter(({ leaderId, on }) => leaderId !== view.leaderId && !on.leaderless).sort((a, b) => healthOf(view, b) - healthOf(view, a))[0];
  // Whoever is still strong enough and has least behind them goes first, so that all of them learn.
  for (const squad of out.sort((a, b) => might.get(a.id) - might.get(b.id))) {
    const { on } = squad;
    if (on.leaderless || on.state === 'pushed') continue;
    const isMain = squad.leaderId === view.leaderId;
    const health = isMain ? Math.min(healthOf(view, squad), main.hp / main.stats.hp) : healthOf(view, squad);
    const isHome = on.siteId === base.id;
    const go = ({ x, y }) => near(on, { x, y }) > 0.4 && session.issue({ type: 'move', squadId: squad.id, to: { x, y } }).ok;
    if (isMain && isHome && health < 0.5 && out.length > 3) { session.issue({ type: 'recall', squadId: squad.id }); continue; }
    if (health < 0.5) { go(base); continue; }
    const foe = foes.find((one) => near(one, base) < 4 && (chased[one.id] ?? 0) < 2 && (might.get(squad.id) > dread(one) || near(one, on) < 1.5));
    if (foe && (!isHome || health > 0.75) && !isMain && squad !== keeper) {
      chased[foe.id] = (chased[foe.id] ?? 0) + 1;
      if (on.pursuing !== foe.id) session.issue({ type: 'pursue', squadId: squad.id, targetId: foe.id });
      continue;
    }
    if (!isHome) go(base);
  }
}

/** Squads that came home without their leader get another, if need be the best of the reserve who can lead. */
function regroup(session) {
  const view = sim.playerView(content, session.game);
  const spare = view.units.filter(({ squadId, dead, now }) => !squadId && !dead && now.canLead).sort((a, b) => b.level - a.level);
  for (const squad of view.squads.filter(({ on, info }) => !on && !info.valid)) {
    const units = squad.members.map(({ unitId }) => view.units.find(({ id }) => id === unitId)).sort((a, b) => b.level - a.level);
    if (units.some(({ id }) => session.issue({ type: 'setLeader', squadId: squad.id, unitId: id }).ok) || spare.length === 0) continue;
    const { row, col } = squad.members.find(({ unitId }) => unitId === squad.leaderId);
    const { id } = spare.shift();
    if (session.issue({ type: 'placeUnit', unitId: id, squadId: squad.id, row, col }).ok) session.issue({ type: 'setLeader', squadId: squad.id, unitId: id });
  }
}

/** Use supplies before sending a wounded squad walking home; keep a modest stock when a shop is within reach. */
function tendWounds(session) {
  const view = sim.playerView(content, session.game);
  const shops = view.map.sites.filter(({ goods }) => goods?.includes('strong_poultice'));
  if ((view.items.strong_poultice ?? 0) < 3 && view.gold > 5000 && shops.length > 0) {
    session.issue({ type: 'buy', itemId: 'strong_poultice', count: 3 - (view.items.strong_poultice ?? 0), siteId: shops[0].id });
  }
  // Whoever is short of money sells what is dear and not in use.
  if (shops.length > 0 && view.gold < 20000) {
    const dear = Object.keys(view.items).filter((id) => content.items[id].type !== 'story' && content.items[id].price >= 4000 && id !== 'phoenix_ash').sort((a, b) => content.items[b].price - content.items[a].price)[0];
    if (dear) session.issue({ type: 'sell', itemId: dear, count: 1, siteId: shops[0].id });
  }
  for (const squad of view.squads.filter(({ on }) => on)) {
    const wounded = squad.members.map(({ unitId }) => view.units.find(({ id }) => id === unitId))
      .filter(({ dead, hp, stats }) => !dead && stats.hp > 0 && hp < stats.hp * 0.6);
    if (wounded.length >= 2 && session.issue({ type: 'useItem', itemId: 'field_kit', squadId: squad.id }).ok) continue;
    for (const unit of wounded) {
      const itemId = unit.stats.hp - unit.hp >= 50 ? 'strong_poultice' : 'herb_poultice';
      session.issue({ type: 'useItem', itemId, unitId: unit.id });
    }
  }
}

function fight(session) {
  const { game } = session;
  const { battle } = sim.playerView(content, game);
  if (battle.persuade > 30) session.issue({ type: 'persuade' });
  if (!game.map?.battle) return;
  const main = battle.fighters.find(({ id }) => id === game.leaderId);
  if (main && main.hp < main.maxHp * 0.4) {
    // Nothing is worth the leader's life: a card that heals, or away.
    const cure = game.cards.find((cardId) => content.cards[cardId].battle.type === 'heal');
    if (!cure || !session.issue({ type: 'playCard', cardId: cure }).ok) session.issue({ type: 'retreat' });
    return;
  }
  const boss = battle.fighters.some(({ side, leader, id }) => side === 'right' && leader && game.map.battle.input.right.vital === id);
  const { left } = game.map.contact;
  // Only the boss's fall counts, so go for him; otherwise for the biggest threat.
  session.issue({ type: 'setTactic', squadId: left, tactic: boss ? 'leader' : 'best' });
  if (!boss || battle.round > 1) return;
  for (const cardId of [...game.cards]) {
    if (sim.activity(game) !== 'battle') return;
    if (['attack', 'defence', 'action'].includes(content.cards[cardId].battle.type)) session.issue({ type: 'playCard', cardId });
  }
}

// ---------------------------------------------------------------- a whole campaign

const S = (classId, row, col, leader) => ({ class: classId, row, col, ...(leader && { leader }) });
/** Squads a player of the original would have by then, from the level given. */
const USUAL = [
  { from: 1, squads: [
    [S('knight', 0, 1, true), S('fighter', 0, 0), S('fighter', 0, 2), S('wizard', 1, 0), S('cleric', 1, 2)],
    [S('eagleman', 0, 0, true), S('griffin', 0, 1), S('amazon', 1, 0), S('cleric', 1, 2)],
    [S('valkyrie', 1, 1, true), S('griffin', 0, 0), S('fighter', 0, 2), S('cleric', 1, 0)],
  ] },
  { from: 9, squads: [
    [S('paladin', 0, 1, true), S('swordsman', 0, 0), S('swordsman', 0, 2), S('mage', 1, 0), S('priestess', 1, 2)],
    [S('eagleman', 0, 0, true), S('wyrm', 0, 1), S('valkyrie', 1, 0), S('priestess', 1, 2)],
    [S('priestess', 1, 1, true), S('griffin', 0, 0), S('ninja', 0, 2), S('valkyrie', 1, 0)],
    [S('eagleman', 0, 1, true), S('eagleman', 0, 0), S('mage', 1, 0), S('priestess', 1, 2), S('ninja', 1, 1)],
  ] },
  { from: 16, squads: [
    [S('paladin', 0, 1, true), S('swordmaster', 0, 0), S('swordmaster', 0, 2), S('mage', 1, 0), S('high_priestess', 1, 2)],
    [S('eagleman', 0, 0, true), S('wyvern', 0, 1), S('high_priestess', 1, 0), S('cherub', 1, 2)],
    [S('princess', 1, 1, true), S('wyvern', 0, 0), S('ninja_master', 0, 2), S('high_priestess', 1, 0)],
    [S('eagleman', 0, 1, true), S('eagleman', 0, 0), S('sorcerer', 1, 0), S('high_priestess', 1, 2), S('ninja_master', 1, 1)],
  ] },
  { from: 22, squads: [
    [S('princess', 1, 1, true), S('swordmaster', 0, 0), S('swordmaster', 0, 1), S('swordmaster', 0, 2), S('high_priestess', 1, 0)],
    [S('seraph', 1, 1, true), S('great_silver', 0, 0), S('great_silver', 0, 1)],
    [S('princess', 1, 1, true), S('wyvern', 0, 0), S('seraph', 0, 2), S('seraph', 1, 2)],
    [S('seraph', 0, 1, true), S('devil', 0, 0), S('devil', 0, 2), S('high_priestess', 1, 0), S('sorcerer', 1, 2)],
  ] },
];
const SUPPLIES = { herb_poultice: 6, strong_poultice: 6, field_kit: 4, phoenix_ash: 3 };

/** A game that stands before a map with the army that is usual at that point: a level less than the boss, more squads later on. */
export function suited(mapId, options) {
  const { game } = begin({ answers: ['a', 'b', 'c', 'a', 'c', 'b'], ...options });
  // Where one follows another, the last is the one to be ready for.
  let boss = content.maps[mapId].enemies.find((enemy) => enemy.boss);
  while (boss.next) boss = boss.next;
  const { character, level: given } = boss.members.find(({ leader }) => leader);
  const level = Math.max(1, (given ?? content.characters[character].level) - 1);
  for (const unit of Object.values(game.units)) while (unit.level < level) levelUp(content, game, unit);
  const order = Object.keys(content.maps);
  game.mapsWon = order.slice(0, order.indexOf(mapId)).filter((id) => id.startsWith('stage'));
  game.mapsOpen = [...game.mapsWon, mapId];
  const { squads } = USUAL.findLast(({ from }) => level >= from);
  // Out on the isles nobody walks.
  const fitting = content.maps[mapId].terrain.some((row) => row.includes('o')) ? squads.slice(1) : squads;
  const count = level < 6 ? 5 : level < 12 ? 7 : 9;
  for (let i = 0; Object.keys(game.squads).length < count; i++) {
    const members = fitting[i % fitting.length].map((member) => ({ ...member, level }));
    joinSquad(content, game, { id: `usual_${i}`, name: `Squad ${i + 1}`, tactic: 'best', members });
  }
  for (let i = 0; i < 3; i++) enlist(content, game, { class: 'cleric', level });
  // Enough to send everybody out and to feed them for a day, which is all that the bots need.
  const cost = Object.values(game.squads).reduce((sum, squad) => sum + costOf(content, game, squad), 0);
  Object.assign(game, { gold: Math.max(20000 + 5000 * level, 2 * cost), reputation: 65, items: { ...SUPPLIES }, cards: ['sun', 'empress', 'emperor'], events: [], dialogueQueue: [], dialogue: null });
  // By the middle of the war two in each squad wear something found on the way.
  if (level >= 9) {
    const kinds = Object.values(content.items).filter(({ type, price }) => type === 'equipment' && price > 0 && price <= 600 * level);
    const best = (stat) => kinds.filter(({ stats }) => stats?.[stat] > 0 && Object.values(stats).every((value) => value >= 0)).sort((a, b) => b.stats[stat] - a.stats[stat]).slice(0, 4);
    const gear = { str: best('str'), int: best('int') };
    Object.values(game.squads).forEach(({ leaderId, members }, index) => {
      for (const unitId of [leaderId, members.find((member) => member.unitId !== leaderId)?.unitId]) {
        const unit = game.units[unitId];
        const items = unit && gear[rowFor(unit) === 0 ? 'str' : 'int'];
        if (items?.length > 0 && !unit.equip) unit.equip = items[index % items.length].id;
      }
    });
  }
  const session = createSession(sim, content);
  session.start(JSON.parse(JSON.stringify(game)));
  return session;
}

/** Places on won maps where somebody would join, or something is given, if we came by now. */
function* callers(game) {
  for (const mapId of game.mapsWon) {
    const there = { ...game, map: { id: mapId, deployed: {} } };
    for (const site of content.maps[mapId].sites) {
      if (site.needsFlight || (site.hidden && !game.places[mapId]?.sites?.[site.id].found)) continue;
      const worth = site.type === 'gate' ? (game.items.dawnbringer && !game.mapsOpen.includes(site.opens) ? 10 : 0) : worthOf(there, site.onVisit);
      if (worth >= 4) yield { mapId, site };
    }
  }
}

function pay(session, { mapId, site }, rng) {
  const { game } = session;
  if (!session.issue({ type: 'startMap', mapId }).ok) return;
  while (clickThrough(session, rng));
  const { id: squadId } = Object.values(game.squads).find(({ leaderId }) => leaderId === game.leaderId);
  session.issue({ type: 'move', squadId, to: { x: site.x + 0.5, y: site.y + 0.5 } });
  const { ticksPerHour } = content.rules;
  while (sim.activity(game) !== 'defeat' && game.map.tick < 40 * ticksPerHour && (!game.map.deployed[squadId] || game.map.deployed[squadId].state !== 'idle' || game.map.battle || game.dialogue)) {
    if (sim.activity(game) === 'battle') fight(session);
    if (!clickThrough(session, rng)) session.step();
    if (!game.map.deployed[squadId]) break;
    if (game.map.deployed[squadId].state === 'idle' && !game.map.battle && !game.dialogue && game.map.deployed[squadId].siteId !== site.id) session.issue({ type: 'move', squadId, to: { x: site.x + 0.5, y: site.y + 0.5 } });
  }
  while (clickThrough(session, rng));
  session.issue({ type: 'leaveMap' });
}

/**
 * Plays stage after stage with one army, sparing and recruiting where it can. After a stage lost with the leader it goes back to
 * the camp before it, as a player with a save would. `tell` gets a line for each stage.
 */
export function campaign({ seed, difficulty = 'normal', leaderType, tries = 8, until, tell = () => {} }) {
  const rng = createRng(seed);
  const session = begin({ seed, difficulty, leaderType });
  while (clickThrough(session, rng));
  let { game } = session;
  const called = new Set();
  // Stages lost too often wait until the army has grown somewhere else.
  const stuck = new Set();
  const order = Object.keys(content.maps);
  for (;;) {
    for (const caller of [...callers(game)]) {
      const key = `${caller.mapId}.${caller.site.id}`;
      if (called.has(key)) continue;
      called.add(key);
      const before = armyOf(game);
      pay(session, caller, rng);
      tell({ visit: key, joined: armyOf(game).filter((id) => !before.includes(id)), reputation: game.reputation });
      if (sim.activity(game) !== 'camp') return session;
    }
    const mapId = order.find((id) => game.mapsOpen.includes(id) && !game.mapsWon.includes(id) && !stuck.has(id));
    if (!mapId || mapId === until) return session;
    earn(session, rng);
    const camp = JSON.stringify(game);
    let went;
    for (let attempt = 1; ; attempt++) {
      const before = armyOf(game);
      const liked = game.reputation;
      went = playMap(session, mapId, { rng, maxDays: 25, informed: true, ...WAYS[(attempt - 1) % WAYS.length] });
      const { stats, gold, reputation } = game;
      tell({ mapId, attempt, ...went, reason: game.map.reason, battles: stats.battles, losses: stats.losses, gold, reputation, squads: Object.keys(game.squads).length,
        level: game.units[game.leaderId].level, middle: Object.values(game.units).map(({ level }) => level).sort((a, b) => b - a)[Math.floor(Object.keys(game.units).length / 2)], top: Math.max(...Object.values(game.units).map(({ level }) => level)), joined: armyOf(game).filter((id) => !before.includes(id)) });
      // A victory that leaves the land in ruins is worth another try, too.
      if (went.result === 'victory' && (attempt > 3 || game.reputation > liked - 20)) { stuck.clear(); break; }
      session.start({ ...JSON.parse(camp), rng: createRng(seed * 100 + attempt) });
      ({ game } = session);
      if (attempt === tries) { stuck.add(mapId); break; }
    }
    if (stuck.has(mapId)) continue;
    if (game.ended) return session;
    session.issue({ type: 'leaveMap' });
    while (clickThrough(session, rng));
  }
}

/** With an empty purse one spends some noons on a won stage with the leader's squad alone: each costs a point of reputation. */
function earn(session, rng) {
  const { game } = session;
  const purse = 2 * Object.values(game.squads).reduce((sum, squad) => sum + costOf(content, game, squad), 0);
  if (game.gold >= purse || game.mapsWon.length === 0) return;
  const size = (id) => content.maps[id].sites.reduce((sum, { population = 0, morale = 0 }) => sum + population * (morale + 60), 0);
  const mapId = [...game.mapsWon].sort((a, b) => size(b) - size(a))[0];
  if (!session.issue({ type: 'startMap', mapId }).ok) return;
  while (game.map?.status === 'running' && game.gold < purse && game.map.noons < 5) {
    if (sim.activity(game) === 'battle') fight(session);
    if (!clickThrough(session, rng)) session.step();
    session.takeEvents();
  }
  while (clickThrough(session, rng));
  session.issue({ type: 'leaveMap' });
}

/** Another way at each attempt, as people do. */
const WAYS = [{ hold: 6 }, { hold: 4 }, { hold: 8 }, { rush: true }, { hold: 3 }, { hold: 6 }, { rush: true }, { hold: 1 }];

const armyOf = (game) => Object.values(game.units).flatMap(({ character }) => (character && character !== 'leader' ? [character] : []));

/** Gives any legal order now and then, and sometimes a senseless one. Returns problems found. */
export function fuzz(seed, steps = 2500) {
  const rng = createRng(seed);
  const session = begin({ seed, mode: seed % 3 === 0 ? 'campaign' : 'trial', difficulty: pick(rng, ['easy', 'normal', 'hard']), leaderType: pick(rng, Object.keys(content.leaders)), sex: pick(rng, ['m', 'f']) });
  const { game } = session;
  for (const id of Object.keys(content.items)) if (seed % 2 === 0 && randomInt(rng, 0, 2) === 0) game.items[id] = randomInt(rng, 1, 3);
  session.start(structuredClone(game));
  const live = session.game;
  for (let i = 0; i < steps; i++) {
    const now = sim.activity(live);
    if (now === 'defeat') {
      const { reason } = live.map;
      if (sim.legalCommands(content, live).length !== (reason === 'leader_fallen' ? 0 : 1)) throw new Error(`the wrong things can be done after a defeat: ${reason}`);
      if (reason === 'leader_fallen') break;
    }
    if (now !== 'march' && now !== 'battle' || randomInt(rng, 0, 30) === 0) {
      const legal = sim.legalCommands(content, live, 40);
      if (now === 'ended') break;
      if (legal.length === 0 && now !== 'march') throw new Error(`dead end in ${now}`);
      for (const { type, examples } of legal) for (const example of examples) if (!sim.check(content, live, example).ok) throw new Error(`${type} example refused`);
      if (legal.length > 0) {
        const { type, examples } = pick(rng, legal);
        const command = pick(rng, examples);
        const { ok, reason } = session.issue(command);
        if (!ok) throw new Error(`${type} was legal but gave ${reason}`);
      }
    }
    if (randomInt(rng, 0, 40) === 0) {
      const command = nonsense(rng, live);
      const listed = sim.legalCommands(content, live, 1).some(({ type }) => type === command.type);
      const result = session.issue(command);
      if (result.ok && !listed) throw new Error(`${command.type} was accepted but not listed as legal in ${now}: ${JSON.stringify(command)}`);
      if (!result.ok && !sim.REASONS[result.reason]) throw new Error(`unknown reason ${result.reason}`);
    }
    session.step();
    session.takeEvents();
    if (i % 250 === 0) {
      const problems = sim.validateGame(content, JSON.parse(JSON.stringify(live)));
      if (problems.length > 0) throw new Error(problems.join('; '));
    }
  }
  return session;
}

const TYPES = ['startMap', 'leaveMap', 'deploy', 'move', 'pursue', 'stop', 'recall', 'hire', 'revive', 'buy', 'sell', 'useItem', 'setTactic', 'playCard', 'retreat', 'persuade', 'discardCard', 'createSquad', 'disbandSquad', 'placeUnit', 'removeUnit', 'setLeader', 'renameSquad', 'renameUnit', 'equip', 'promote', 'dismiss', 'dialogueNext', 'dialogueChoose', 'answer'];

/** A random command with fields of the right kind, most of which make no sense. */
function nonsense(rng, game) {
  const some = (list) => (list.length > 0 && randomInt(rng, 0, 9) > 0 ? pick(rng, list) : pick(rng, ['nobody', null, undefined, 7]));
  const units = [...Object.keys(game.units), ...Object.keys(game.map?.units ?? {})];
  const items = [...Object.keys(game.items), ...Object.keys(content.items)];
  return {
    type: pick(rng, TYPES), unitId: some(units), squadId: some(Object.keys(game.squads)), targetId: some(Object.keys(game.map?.deployed ?? {})),
    siteId: some([...Object.keys(game.map?.sites ?? {}), undefined]), itemId: some(items), cardId: some(Object.keys(content.cards)), classId: some(Object.keys(content.classes)),
    mapId: some(Object.keys(content.maps)), tactic: some(['best', 'strong', 'weak', 'leader']), name: some(['Robin', '', 'x'.repeat(40)]),
    row: randomInt(rng, -1, 2), col: randomInt(rng, -1, 3), count: randomInt(rng, 0, 3), answerId: some(['a', 'b', 'c']), choiceId: some(['sorry', 'why']),
    to: pick(rng, [{ x: randomInt(rng, -2, 50), y: randomInt(rng, -2, 36) }, null, { x: 'a', y: 2 }]),
  };
}
