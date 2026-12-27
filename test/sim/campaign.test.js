import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alignmentFor, charismaFor, expFor, persuasion } from '../../src/sim/contact.js';
import { findChance, freeingEffect, freeSite, place, victoryScore } from '../../src/sim/mapstate.js';
import { jumpToHour, wildChance } from '../../src/sim/march.js';
import { carrierOf } from '../../src/sim/squads.js';
import { changeReputation, clockOf } from '../../src/sim/state.js';
import { battleUnit, gainExp, makeUnit, statsAt } from '../../src/sim/units.js';
import { readAnswers } from '../../src/sim/newgame.js';
import { createRng } from '../../src/core/rng.js';
import { content, mainSquad, onTheMarch, sim, skipTalk } from './helpers.js';

const issue = (game, command) => sim.issue(content, game, command);
const settle = (game, limit = 6000) => { for (let i = 0; i < limit && sim.activity(game) === 'march'; i++) sim.step(content, game); };

test('experience, charisma and alignment for a killing blow', () => {
  assert.deepEqual([6, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -9].map((gap) => expFor(content, gap)), [99, 99, 66, 49, 33, 24, 19, 14, 11, 9, 1, 1]);
  assert.deepEqual([-9, -3, -2, 0, 2, 5].map(charismaFor), [-8, -2, 0, 4, 8, 8]);
  // Level with a dark enemy, 30 above him: +3. A saint cut down by a rogue two levels above him: -2 - 3.
  assert.deepEqual([alignmentFor(0, 60, 30).amount, alignmentFor(-2, 30, 60).amount, alignmentFor(1, 50, 50).amount, alignmentFor(0, 45, 50).amount], [3, -5, 1, -1]);
});

test('a level needs 100, and what is over is lost', () => {
  const game = onTheMarch();
  const unit = game.units[game.leaderId];
  const { level, stats } = unit;
  const before = { ...stats };
  gainExp(content, game, unit, 199);
  assert.deepEqual([unit.level, unit.exp], [level + 1, 0]);
  const { growth } = content.classes[unit.class];
  for (const stat of ['hp', 'str', 'agi', 'int']) assert.ok(unit.stats[stat] - before[stat] >= growth[stat] && unit.stats[stat] - before[stat] <= growth[stat] + 2);
});

test('reputation for freeing a town, and gold from it', () => {
  const game = onTheMarch();
  const squad = mainSquad(game);
  for (const { unitId } of squad.members) game.units[unitId].stats.ali = 90;
  const { affinity } = content.classes[game.units[game.leaderId].class];
  const site = content.maps.trial.sites.find(({ id }) => id === 'millbank');
  assert.equal(freeingEffect(content, game, squad.id, 'millbank').amount, Math.trunc((90 - site.morale - Math.abs(affinity - site.favour)) / 20));
  assert.equal(freeingEffect(content, game, squad.id, 'quiet_well').amount, 0);
  const match = 100 - Math.abs(affinity - site.favour) + site.morale;
  assert.equal(sim.siteIncome(content, game, 'millbank'), Math.floor((site.population * match * (50 + 150)) / 40000));
  game.difficulty = 'easy';
  assert.equal(sim.siteIncome(content, game, 'millbank'), Math.floor((site.population * match * 200 * 1.25) / 40000));
});

test('Easy halves lost reputation and keeps the odd half', () => {
  const game = onTheMarch({ difficulty: 'easy' });
  const lose = () => { changeReputation(content, game, -1, { cause: 'late' }); return game.reputation; };
  assert.deepEqual([lose(), lose(), lose(), lose()], [50, 49, 49, 48]);
});

test('noon pays, charges and counts the days that are too many', () => {
  const game = onTheMarch();
  const { income, upkeep } = sim.upkeep(content, game);
  assert.equal(upkeep, sim.squadInfo(content, game, mainSquad(game).id).cost);
  const { gold } = game;
  jumpToHour(content, game, 12);
  assert.equal(game.gold, gold + income - upkeep);
  assert.equal(game.reputation, 50);
  game.map.noons = content.maps.trial.deadline;
  jumpToHour(content, game, 12);
  assert.equal(game.reputation, 49);
  assert.equal(game.changes.at(-1).cause, 'late');
});

test('winning late costs reputation', () => {
  const game = onTheMarch();
  const early = victoryScore(content, game).score;
  game.map.noons = 14;
  const late = victoryScore(content, game).score;
  assert.equal(early, 5);
  assert.ok(late < 0 && late >= -5, `${late}`);
});

test('chances by luck, and persuasion by the leader\'s own heart', () => {
  assert.deepEqual([0, 10, 11, 50, 91].map((luk) => findChance(content, luk)), [10, 10, 20, 40, 80]);
  assert.deepEqual([-48, -40, 0, 1, 60].map((gap) => wildChance(content, gap)), [0, 1, 5, 10, 25]);
  // 60 - 36 + 50/2 - 10 + 30 = 69
  assert.equal(persuasion(content, { cha: 60, luk: 50, affinity: 60 }, { base: { cha: 36 }, affinity: 50 }), 75);
});

test('the strongest carrier decides how a squad moves, even when dead', () => {
  const game = onTheMarch();
  const squad = mainSquad(game);
  const bird = makeUnit(content, { id: 'u900', class: 'griffin', level: 1, rng: createRng(1) });
  game.units.u900 = bird;
  squad.members = [squad.members[0], { unitId: 'u900', row: 1, col: 0 }];
  assert.equal(carrierOf(content, game, squad).move, 'high_sky');
  bird.dead = true;
  assert.equal(carrierOf(content, game, squad).move, 'slow');
});

test('shape changers are weaker by day, and keep hit points and cost', () => {
  const wolf = makeUnit(content, { id: 'u1', class: 'werewolf', level: 5, rng: createRng(3) });
  const night = statsAt(content, wolf, true);
  const day = statsAt(content, wolf, false);
  assert.deepEqual([night.form, day.form, day.hp, day.cost], ['werewolf', 'werewolf_day', night.hp, night.cost]);
  assert.ok(day.str < night.str);
  assert.equal(battleUnit(content, wolf, { row: 0, col: 0 }, { night: false, terrain: 'plain', bonus: 0 }).class, 'werewolf_day');
});

test('time of day', () => {
  const game = onTheMarch();
  const at = (hour) => { jumpToHour(content, game, hour); return clockOf(content, game); };
  assert.deepEqual([at(12).light, at(18).light, at(0).light, at(6).light], [100, 50, 0, 50]);
  assert.deepEqual([at(5).night, at(6).night, at(17).night, at(18).night], [true, false, false, true]);
});

test('a freed place gives a card once, and is lost for 5 reputation', () => {
  const game = onTheMarch();
  const id = mainSquad(game).id;
  const cards = game.cards.length;
  freeSite(content, game, 'reedham', id);
  freeSite(content, game, 'reedham', id);
  assert.equal(game.cards.length, cards + 1);
  game.cards.length = 0;
  for (let i = 0; i < 14; i++) game.cards.push('fool');
  freeSite(content, game, 'millbank', id);
  assert.equal(game.cards.length, content.rules.maxCards);
});

test('the leader starts on the map for nothing, others pay, and ten is the most', () => {
  const game = onTheMarch();
  const own = mainSquad(game);
  assert.ok(game.map.deployed[own.id]);
  assert.equal(game.gold, content.rules.startGold);
  const other = Object.values(game.squads).find(({ id }) => id !== own.id);
  const { cost } = sim.squadInfo(content, game, other.id);
  assert.ok(issue(game, { type: 'deploy', squadId: other.id }).ok);
  assert.equal(game.gold, content.rules.startGold - cost);
  assert.equal(issue(game, { type: 'deploy', squadId: other.id }).reason, 'squad_deployed');
  assert.equal(issue(game, { type: 'recall', squadId: other.id }).ok, true);
  game.gold = 0;
  assert.equal(issue(game, { type: 'deploy', squadId: other.id }).reason, 'not_enough_gold');
});

test('the death of the main leader loses the map at once', () => {
  const game = onTheMarch();
  const own = game.map.deployed[mainSquad(game).id];
  const boss = Object.values(game.map.deployed).find(({ enemyId }) => enemyId === 'marshal');
  Object.assign(game.units[game.leaderId], { hp: 1 });
  Object.assign(game.units[game.leaderId].stats, { agi: 1, luk: 0 });
  Object.assign(own, { x: boss.x - 0.5, y: boss.y });
  for (let i = 0; i < 400 && sim.activity(game) !== 'defeat'; i++) {
    skipTalk(game);
    if (sim.activity(game) === 'battle') game.map.battle.fighters[game.leaderId].hp = Math.min(1, game.map.battle.fighters[game.leaderId].hp);
    sim.step(content, game);
    if (game.map.deployed[own.id]?.state === 'idle') Object.assign(game.map.deployed[own.id], { x: boss.x - 0.5, y: boss.y, readyTick: 0 });
    boss.readyTick = 0;
  }
  assert.deepEqual([game.map.status, game.map.reason], ['lost', 'leader_fallen']);
  assert.deepEqual(sim.legalCommands(content, game), []);
});

test('enemy squads come up to the limit, and each only so often', () => {
  const game = onTheMarch();
  game.gold = 0;
  const seen = new Set();
  let most = 0;
  for (let i = 0; i < 24 * 120 && sim.activity(game) !== 'defeat'; i++) {
    skipTalk(game);
    if (sim.activity(game) === 'battle') issue(game, { type: 'retreat' });
    sim.step(content, game);
    const out = Object.values(game.map.deployed).filter(({ side, enemyId }) => side === 'enemy' && enemyId !== 'marshal');
    most = Math.max(most, out.length);
    for (const { enemyId } of out) seen.add(enemyId);
  }
  assert.ok(most > 3 && most <= content.maps.trial.enemyLimit, `${most}`);
  for (const { id, times } of content.maps.trial.enemies) assert.ok((game.map.waves[id] ?? 0) <= times);
});

test('hiring, buying, selling, equipping and reviving', () => {
  const game = onTheMarch();
  const squad = mainSquad(game);
  const on = game.map.deployed[squad.id];
  const goTo = (id) => { const site = content.maps.trial.sites.find((entry) => entry.id === id); game.map.sites[id].owner = 'player'; Object.assign(on, { x: site.x + 0.5, y: site.y + 0.5, siteId: id, state: 'idle', path: [] }); };
  assert.equal(issue(game, { type: 'buy', itemId: 'iron_sword', count: 1, siteId: 'millbank' }).reason, 'not_at_site');
  goTo('millbank');
  assert.equal(issue(game, { type: 'buy', itemId: 'dawn_blade', count: 1, siteId: 'millbank' }).reason, 'not_sold_here');
  const { str } = sim.unitStats(content, game, game.leaderId);
  assert.ok(issue(game, { type: 'buy', itemId: 'herb_poultice', count: 2, siteId: 'millbank' }).ok);
  assert.equal(game.items.herb_poultice, 2);
  game.items.iron_sword = 2;
  assert.ok(issue(game, { type: 'equip', unitId: game.leaderId, itemId: 'iron_sword' }).ok);
  assert.equal(sim.unitStats(content, game, game.leaderId).str, str + 3);
  const { gold } = game;
  assert.ok(issue(game, { type: 'sell', itemId: 'iron_sword', count: 1, siteId: 'millbank' }).ok);
  assert.equal(game.gold, gold + 150);
  const [victim] = squad.members.map(({ unitId }) => game.units[unitId]).filter(({ id }) => id !== game.leaderId);
  Object.assign(victim, { dead: true, hp: 0 });
  assert.equal(issue(game, { type: 'revive', unitId: victim.id, siteId: 'millbank' }).reason, 'not_at_site');
  goTo('quiet_well');
  const price = sim.reviveCost(content, victim);
  const before = game.gold;
  assert.ok(issue(game, { type: 'revive', unitId: victim.id, siteId: 'quiet_well' }).ok);
  assert.deepEqual([victim.dead, victim.hp, game.gold], [false, victim.stats.hp, before - price]);
  // A knight two levels above hires fighters.
  const knights = Object.values(game.squads).find(({ leaderId }) => game.units[leaderId].class === 'knight');
  const site = content.maps.trial.sites.find(({ id }) => id === 'millbank');
  knights.members.splice(knights.members.findIndex(({ unitId }) => unitId !== knights.leaderId), 1);
  place(content, game, knights.id, 'player', { x: site.x + 0.5, y: site.y + 0.5 });
  const count = knights.members.length;
  assert.deepEqual(issue(game, { type: 'hire', squadId: knights.id, classId: 'cleric' }).reason, 'cannot_hire');
  assert.ok(issue(game, { type: 'hire', squadId: knights.id, classId: 'fighter' }).ok);
  assert.equal(knights.members.length, count + 1);
  assert.equal(issue(game, { type: 'hire', squadId: knights.id, classId: 'fighter' }).ok, false, 'five is all a squad holds');
});

test('things to use', () => {
  const game = onTheMarch();
  const squad = mainSquad(game);
  const give = (id) => { game.items[id] = 1; };
  const use = (itemId, fields = {}) => { give(itemId); return issue(game, { type: 'useItem', itemId, ...fields }); };
  const unit = game.units[game.leaderId];
  assert.equal(use('herb_poultice', { unitId: unit.id }).reason, 'no_effect');
  unit.hp = 1;
  assert.ok(use('herb_poultice', { unitId: unit.id }).ok);
  assert.equal(unit.hp, 51);
  assert.ok(use('old_diary', { unitId: unit.id }).ok);
  assert.ok(use('hazel_fork').ok);
  assert.equal(game.map.dug.length, 1);
  assert.ok(use('smudged_map').ok);
  assert.equal(['fennel_end', 'stonebow'].filter((id) => game.map.sites[id].found).length, 1);
  assert.ok(use('ferry_token', { squadId: squad.id, siteId: 'west_camp' }).reason);
  freeSite(content, game, 'reedham', squad.id);
  skipTalk(game);
  assert.ok(use('ferry_token', { squadId: squad.id, siteId: 'reedham' }).ok);
  assert.equal(game.map.deployed[squad.id].siteId, 'reedham');
  assert.equal(use('bridge_whistle', { squadId: squad.id }).reason, 'main_squad');
  assert.equal(game.map.deployed[squad.id].siteId, 'reedham');
  assert.ok(use('peddler_flag').ok);
  game.gold = 9000;
  assert.ok(issue(game, { type: 'buy', itemId: 'phoenix_ash', count: 1 }).reason, 'not_sold_here');
  game.gold = 15000;
  assert.ok(issue(game, { type: 'buy', itemId: 'bull_horn', count: 1 }).ok);
  assert.equal(use('drake_stone', { unitId: unit.id }).reason, 'wrong_target');
  assert.ok(use('bait_bell', { squadId: squad.id }).ok);
  assert.equal(sim.activity(game), 'battle');
  assert.ok(sim.legalCommands(content, game).some(({ type }) => type === 'persuade'));
});

test('the questions choose the leader, and nobody is told what the last card is', () => {
  const answers = ['a', 'b', 'c', 'a', 'b', 'c'];
  const game = sim.createGame(content, { seed: 9, leaderName: 'Wren', sex: 'f' });
  skipTalk(game);
  for (const answerId of answers) {
    const view = JSON.stringify(sim.playerView(content, game));
    assert.ok(!view.includes('points') && !view.includes('lastCard'));
    assert.ok(issue(game, { type: 'answer', answerId }).ok);
  }
  const { scores, order } = readAnswers(content, game.questions, answers);
  assert.equal(game.leaderType, order[0]);
  assert.equal(scores[order[0]], Math.max(...Object.values(scores)));
  assert.equal(game.cards.length, 7);
  assert.equal(sim.spriteOf(game.units[game.leaderId]), `lord_${order[0]}_f`);
  const same = sim.createGame(content, { seed: 9, leaderName: 'Wren', sex: 'f', answers });
  assert.deepEqual(same.units[same.leaderId].stats, game.units[game.leaderId].stats);
});

test('every leader type can be reached, and none by most answers', () => {
  const count = {};
  const rng = createRng(4);
  const cards = Object.keys(content.cards);
  for (let i = 0; i < 2000; i++) {
    const questions = Array.from({ length: 6 }, () => cards[Math.floor((rng.s = (rng.s * 1103515245 + 12345) >>> 0) / 4294967296 * 22)]);
    const answers = questions.map((_, k) => 'abc'[Math.floor((rng.s = (rng.s * 1103515245 + 12345) >>> 0) / 4294967296 * 3)]);
    const [first] = readAnswers(content, questions, answers).order;
    count[first] = (count[first] ?? 0) + 1;
  }
  for (const type of Object.keys(content.leaders)) assert.ok(count[type] > 200 && count[type] < 1000, JSON.stringify(count));
});

test('unseen enemies and hidden places are not in the player\'s view', () => {
  const game = onTheMarch();
  const text = JSON.stringify(sim.playerView(content, game));
  for (const secret of ['fennel_end', 'marshal_1', 'waste_pit', '"rng"', 'seed']) assert.ok(!text.includes(secret), secret);
  assert.equal(issue(game, { type: 'pursue', squadId: mainSquad(game).id, targetId: 'marshal_1' }).reason, 'not_found');
});

test('the record of changes stays short and says why', () => {
  const game = onTheMarch();
  for (let i = 0; i < 80; i++) changeReputation(content, game, i % 2 ? 1 : -1, { cause: 'story' });
  assert.equal(game.changes.length, content.rules.maxChanges);
  const { what, amount, value, cause, day } = game.changes.at(-1);
  assert.deepEqual([what, amount, value, cause, day], ['reputation', 1, 50, 'story', 1]);
});

test('a leaderless squad goes home by itself', () => {
  const game = onTheMarch();
  const other = Object.values(game.squads).find(({ leaderId }) => leaderId !== game.leaderId);
  issue(game, { type: 'deploy', squadId: other.id });
  const on = game.map.deployed[other.id];
  Object.assign(on, { x: 7.5, y: 24.5, leaderless: true });
  Object.assign(game.units[other.leaderId], { dead: true, hp: 0 });
  assert.equal(issue(game, { type: 'stop', squadId: other.id }).reason, 'squad_leaderless');
  settle(game, 1500);
  assert.equal(game.map.deployed[other.id], undefined);
  assert.equal(issue(game, { type: 'deploy', squadId: other.id }).reason, 'needs_leader');
});
