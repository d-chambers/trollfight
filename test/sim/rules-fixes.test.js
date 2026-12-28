import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRng } from '../../src/core/rng.js';
import { createBattle, damageOf, playCard, resolveBattle, stepBattle } from '../../src/sim/battle.js';
import { concludeBattle, startBattle } from '../../src/sim/contact.js';
import { freeSite, noteSite, place } from '../../src/sim/mapstate.js';
import { checkEvents } from '../../src/sim/march.js';
import { joinStartingSquads, readAnswers } from '../../src/sim/newgame.js';
import { applyEffects } from '../../src/sim/script.js';
import { enlist, statsAt } from '../../src/sim/units.js';
import { battleInput, content, fighter, mainSquad, onTheMarch, sim, skipTalk } from './helpers.js';
import { inTheWay } from '../../src/sim/squads.js';

const events = (battle, type) => battle.log.filter((event) => event.type === type);
const issue = (game, command) => sim.issue(content, game, command);
const use = (game, itemId, fields = {}) => issue(game, { type: 'useItem', itemId, ...fields });
const army = () => sim.createGame(content, { seed: 1, leaderName: 'Wren', mode: 'trial' });
const examples = (game, type = 'useItem') => sim.legalCommands(content, game, 1000).find((entry) => entry.type === type)?.examples ?? [];

function refused(game, command, reason) {
  const before = JSON.stringify(game);
  assert.deepEqual(sim.check(content, game, command), { ok: false, reason });
  assert.deepEqual(issue(game, command), { ok: false, reason });
  assert.equal(JSON.stringify(game), before, 'a refusal consumes neither item nor RNG nor ids');
  assert.ok(sim.REASONS[reason]);
  assert.ok(!examples(game, command.type).some((example) => JSON.stringify(example) === JSON.stringify(command)));
}

function firstAction(classId, row, foes, stats = {}, options = {}) {
  const battle = createBattle(content, battleInput([
    fighter('a', row, 1, { class: classId, stats: { agi: 255, ...stats } }),
  ], foes, options));
  stepBattle(content, battle);
  return battle;
}

test('1: rear sword cut hits one foe; beast lightning uses INT against all three', () => {
  const foes = ['b', 'c', 'd'].map((id, col) => fighter(id, 0, col, { stats: { agi: 1 }, actions: [0, 0] }));
  const sword = firstAction('lord_sword', 1, foes);
  assert.deepEqual(events(sword, 'turn')[0].targets, ['b']);
  assert.deepEqual(events(sword, 'hit').map(({ amount }) => amount), [20]);
  // Seed 1: attack rolls 6/2/2, guard rolls 6/6/8. INT 52, move 5, time 0:
  // floor(42-41/2)=21; floor(38-41/2)=17; floor(38-43/2)=16.
  const beast = firstAction('lord_beast', 1, foes, { str: 50, int: 52 });
  assert.deepEqual(events(beast, 'turn')[0].targets, ['b', 'c', 'd']);
  assert.deepEqual(events(beast, 'hit').map(({ amount, element }) => [amount, element]), [[21, 'lightning'], [17, 'lightning'], [16, 'lightning']]);
  // The separate single-target battle-maiden action is still STR-based.
  const maiden = firstAction('battle_maiden', 1, foes, { str: 50, int: 200 });
  assert.deepEqual(events(maiden, 'hit').map(({ amount }) => amount), [20]);
});

test('2: armour preserves a holy blow; a weapon gives its element to an arrow', () => {
  const bones = fighter('bones', 0, 1, { class: 'skeleton', stats: { hp: 0, agi: 1 }, actions: [0, 0] });
  const game = army();
  const cleric = enlist(content, game, { class: 'cleric', level: 1 });
  cleric.equip = 'boiled_leather';
  const stats = statsAt(content, cleric, false);
  assert.equal(stats.arms, null);
  assert.equal(stats.resist.physical, 24 + 3);
  const holy = firstAction('cleric', 0, [bones], {}, { leftTactic: 'strong' });
  assert.equal(holy.fighters.bones.dead, true); // One holy hit destroys a 0-HP undead.
  const amazon = enlist(content, game, { class: 'amazon', level: 1 });
  amazon.equip = 'dawn_blade';
  const arms = statsAt(content, amazon, false).arms;
  assert.equal(arms, 'holy');
  const input = battleInput([fighter('a', 1, 1, { class: 'amazon', arms, stats: { agi: 255 } })], [bones]);
  const arrow = resolveBattle(content, input);
  assert.equal(arrow.fighters.bones.dead, true);
  assert.deepEqual(events(arrow, 'hit').map(({ amount, element }) => [amount, element]), [[1, 'holy']]);
  // Defensive equipment of every category retains its resistance, never its attack element.
  for (const equip of ['salamander_coat', 'padded_cap', 'iron_grip', 'storm_shield']) {
    amazon.equip = equip;
    assert.equal(statsAt(content, amazon, false).arms, null, equip);
  }
});

test('3: Lich front blows destroy undead; rear magic picks among all five elements', () => {
  const bones = fighter('bones', 0, 1, { class: 'skeleton', stats: { hp: 0, agi: 1 }, actions: [0, 0] });
  const front = firstAction('lich', 0, [bones]);
  assert.deepEqual(events(front, 'hit').map(({ amount, element }) => [amount, element]), [[1, 'holy']]);
  const attack = { power: 60, move: 5, time: 0, tactic: 'best', roll: 4, bonus: 0 };
  const guard = { power: 50, move: 5, time: 0, tactic: 'best', roll: 6, resist: 0, defence: 100 };
  // Raw 30+10+4=44; guard 25+10+6=41. Dark 100 absorbs 41, fire 0 absorbs 0.
  assert.deepEqual(damageOf(attack, guard), { raw: 44, amount: 44 });
  assert.equal(damageOf(attack, { ...guard, resist: 100 }).amount, 3);
  for (const element of ['physical', 'fire', 'ice', 'lightning', 'dark']) {
    const resist = Object.fromEntries(['physical', 'fire', 'ice', 'lightning', 'dark', 'holy'].map((id) => [id, id === element ? 0 : 100]));
    const rear = firstAction('lich', 1, [fighter('b', 0, 1, { stats: { int: 1 }, resist, actions: [0, 0] })], { int: 60 });
    assert.equal(events(rear, 'hit')[0].element, element);
    // Seed 1 with two units: raw 30+10+3=43, no absorption.
    assert.equal(events(rear, 'hit')[0].amount, 43);
  }
});

test('4: an unarmed Princess front blow is physical and cannot destroy undead', () => {
  const bones = fighter('bones', 0, 1, { class: 'skeleton', stats: { hp: 0, agi: 1 }, actions: [0, 0] });
  const battle = firstAction('princess', 0, [bones]);
  assert.deepEqual(events(battle, 'miss'), [{ type: 'miss', source: 'a', target: 'bones', reason: 'undead' }]);
  assert.equal(battle.fighters.bones.dead, false);
  const living = firstAction('princess', 0, [fighter('b', 0, 1, { stats: { agi: 1 }, actions: [0, 0] })]);
  assert.equal(events(living, 'hit')[0].element, 'physical');
});

test('5: equal fifteen-point totals award three sword, two ice and one dark squads', () => {
  const questions = ['fool', 'tower', 'magician', 'hierophant', 'devil', 'sun'];
  const answers = ['b', 'b', 'b', 'a', 'a', 'a'];
  // Sword 2+2+3+5+1+2=15; dark 5+3+2+2+2+1=15;
  // ice 2+1+1+5+5+1=15; beast 1+3+5+3+2+1=15.
  const { scores, order } = readAnswers(content, questions, answers);
  assert.deepEqual(scores, { sword: 15, dark: 15, ice: 15, beast: 15 });
  assert.deepEqual(order, ['sword', 'ice', 'dark', 'beast']);
  const paired = (points) => readAnswers({ ...content, story: { questions: { one: { answers: [{ id: 'a', points }] } } } }, ['one'], ['a']);
  assert.deepEqual(paired({ sword: 15, dark: 15, ice: 15, beast: 15 }).order, ['sword', 'ice', 'dark', 'beast']);
  // Equal dark/ice finalists favour the first pair; a fixed sword/ice/dark/beast sort fails here.
  assert.deepEqual(paired({ sword: 10, dark: 20, ice: 20, beast: 9 }).order, ['dark', 'ice', 'sword', 'beast']);
  assert.deepEqual(paired({ sword: 30, dark: 29, ice: 10, beast: 9 }).order, ['sword', 'dark', 'ice', 'beast']);
  const game = sim.createGame(content, { seed: 1, leaderName: 'Wren' });
  skipTalk(game);
  game.questions = questions;
  for (const answerId of answers) assert.ok(issue(game, { type: 'answer', answerId }).ok);
  skipTalk(game);
  joinStartingSquads(content, game);
  const names = Object.values(game.squads).map(({ name }) => name);
  const count = (type) => content.leaders[type].squads.filter((id) => names.includes(content.squads[id].name)).length;
  assert.deepEqual(['sword', 'ice', 'dark', 'beast'].map(count), [3, 2, 1, 0]);
});

test('6: recruitment items require squad space and place recruits; large guests fall back to Fairy', () => {
  for (const itemId of ['tiger_claw', 'hiring_fair']) {
    const game = army();
    const squad = mainSquad(game);
    assert.equal(sim.squadInfo(content, game, squad.id).slots, 5);
    game.items[itemId] = 1;
    refused(game, { type: 'useItem', itemId, squadId: squad.id }, 'squad_full');
    refused(game, { type: 'useItem', itemId }, 'not_found');
    squad.members.pop(); // 5-1=4: one small place, insufficient for an L creature.
    game.units[game.leaderId].level = 7;
    game.rng = createRng(7); // First roll is 1 of 20: Golem, which needs two places.
    const command = { type: 'useItem', itemId, squadId: squad.id };
    assert.ok(examples(game).some((example) => JSON.stringify(example) === JSON.stringify(command)));
    const twin = JSON.parse(JSON.stringify(game));
    for (const copy of [game, twin]) assert.ok(issue(copy, command).ok);
    assert.deepEqual(game, twin);
    const recruit = game.units[squad.members.at(-1).unitId];
    assert.equal(recruit.class, itemId === 'tiger_claw' ? 'weretiger' : 'fairy');
    assert.equal(recruit.level, 7 - 2);
    assert.equal(sim.squadInfo(content, game, squad.id).slots, 5);
    assert.equal(sim.playerView(content, game).units.find(({ id }) => id === recruit.id).squadId, squad.id);
    assert.deepEqual(sim.validateGame(content, game), []);
  }
  const game = army();
  const squad = mainSquad(game);
  squad.members.splice(1, 2); // 5-2=3 leaves adjacent front columns 0 and 1 free.
  game.items.hiring_fair = 1;
  game.rng = createRng(7);
  assert.ok(use(game, 'hiring_fair', { squadId: squad.id }).ok);
  assert.equal(game.units[squad.members.at(-1).unitId].class, 'golem');
  assert.equal(sim.squadInfo(content, game, squad.id).slots, 5);
});

test('7: Fortune pushes only the enemy after an untouched zero-damage fight', () => {
  const game = onTheMarch();
  const own = game.map.deployed[mainSquad(game).id];
  game.map.tick = game.map.nextSpawn - 5;
  const seen = () => Object.values(game.map.deployed).find(({ enemyId }) => enemyId === 'hounds');
  for (let i = 0; i < 40 && !seen(); i++) sim.step(content, game);
  const foe = seen();
  Object.assign(own, { x: 10, y: 13, siteId: null });
  Object.assign(foe, { x: 11, y: 13, siteId: null });
  startBattle(content, game, own, foe);
  game.cards = ['fortune'];
  assert.ok(issue(game, { type: 'playCard', cardId: 'fortune' }).ok);
  assert.equal(own.state, 'idle');
  assert.deepEqual([own.x, own.y, own.path], [10, 13, []]);
  assert.equal(foe.state, 'pushed');
  assert.deepEqual(foe.path, [{ x: 11 + content.rules.map.push, y: 13 }]); // Straight away from the unchanged player.
  const ended = sim.drainEvents(game).find(({ type }) => type === 'battleEnded');
  assert.deepEqual([ended.result.winner, ended.result.damage], ['left', { left: 0, right: 0 }]);
});

test('8: Best heals a 30/100 ally while Strong attacks enemy undead', () => {
  const input = (tactic) => battleInput([
    fighter('a', 1, 1, { class: 'cleric', stats: { agi: 255, int: 60, ali: 60 } }),
    fighter('friend', 0, 1, { hp: 30, actions: [0, 0] }),
  ], [fighter('bones', 0, 1, { class: 'skeleton', stats: { hp: 0 }, actions: [0, 0] })], { leftTactic: tactic });
  const best = createBattle(content, input('best'));
  stepBattle(content, best);
  // time=|60-50|=10; seed 1 roll 7: floor((60+30-10/4+7)/4)=23.
  assert.deepEqual(events(best, 'heal').map(({ amount, hpAfter }) => [amount, hpAfter]), [[23, 53]]);
  assert.equal(best.fighters.bones.dead, false);
  for (const tactic of ['strong', 'weak', 'leader']) {
    const battle = createBattle(content, input(tactic));
    stepBattle(content, battle);
    assert.equal(battle.fighters.bones.dead, true, tactic);
    assert.equal(battle.fighters.friend.hp, 30);
  }
});

test('9: Glass Squash hiring stops after leaving Witch and resumes on returning', () => {
  const game = onTheMarch();
  const squad = Object.values(game.squads).find(({ leaderId, members }) => leaderId !== game.leaderId && members.some(({ unitId }) => game.units[unitId].class === 'cleric'));
  const witch = game.units[squad.leaderId];
  const deputy = squad.members.find(({ unitId }) => game.units[unitId].class === 'cleric').unitId;
  witch.class = 'witch';
  game.items.glass_squash = 1;
  assert.ok(use(game, 'glass_squash', { unitId: witch.id }).ok);
  freeSite(content, game, 'millbank', mainSquad(game).id);
  place(content, game, squad.id, 'player', { x: 9.5, y: 13.5 });
  const offers = () => sim.hiringOffers(content, game, squad.id).map(({ classId }) => classId);
  assert.deepEqual(offers(), ['hellhound', 'squash_head']);
  delete game.map.deployed[squad.id]; // Rearrange only while the squad is off the field.
  assert.ok(issue(game, { type: 'setLeader', squadId: squad.id, unitId: deputy }).ok);
  assert.ok(issue(game, { type: 'promote', unitId: witch.id, classId: 'amazon' }).ok);
  Object.assign(witch, { level: 10 });
  witch.stats.ali = 60;
  witch.stats.cha = 60;
  assert.ok(issue(game, { type: 'promote', unitId: witch.id, classId: 'cleric' }).ok);
  assert.ok(issue(game, { type: 'setLeader', squadId: squad.id, unitId: witch.id }).ok);
  place(content, game, squad.id, 'player', { x: 9.5, y: 13.5 });
  assert.deepEqual(offers(), ['amazon']);
  assert.equal(sim.check(content, game, { type: 'hire', squadId: squad.id, classId: 'squash_head' }).reason, 'cannot_hire');
  delete game.map.deployed[squad.id];
  assert.ok(issue(game, { type: 'setLeader', squadId: squad.id, unitId: deputy }).ok);
  assert.ok(issue(game, { type: 'promote', unitId: witch.id, classId: 'amazon' }).ok);
  witch.stats.ali = 30;
  assert.ok(issue(game, { type: 'promote', unitId: witch.id, classId: 'witch' }).ok);
  assert.ok(issue(game, { type: 'setLeader', squadId: squad.id, unitId: witch.id }).ok);
  place(content, game, squad.id, 'player', { x: 9.5, y: 13.5 });
  assert.deepEqual(offers(), ['hellhound', 'squash_head']);
});

test('Dragon Master keeps the inclusive 40–60 promotion range', () => {
  const game = army();
  const unit = enlist(content, game, { class: 'dragon_tamer', level: 20 });
  unit.stats.cha = 65;
  const allowed = [];
  for (const ali of [39, 40, 60, 61]) {
    unit.stats.ali = ali;
    allowed.push(sim.promotions(content, game, unit.id).find(({ classId }) => classId === 'dragon_master').ok);
  }
  assert.deepEqual(allowed, [false, true, true, false]);
});

test('18: dismissal deliberately returns an equipped Iron Sword to the bag', () => {
  const game = army();
  const unit = enlist(content, game, { class: 'fighter', level: 1 });
  game.items.iron_sword = 1;
  assert.ok(issue(game, { type: 'equip', unitId: unit.id, itemId: 'iron_sword' }).ok);
  assert.equal(game.items.iron_sword ?? 0, 0); // One in bag minus one equipped = zero.
  assert.ok(issue(game, { type: 'dismiss', unitId: unit.id }).ok);
  assert.equal(game.items.iron_sword, 1); // One returned, retained by owner decision.
  assert.ok(!game.units[unit.id]);
});

test('12: lethal recoil is saved even when the same blow fells the boss', () => {
  for (const vital of [null, 'a']) {
    const input = battleInput([
      fighter('a', 1, 1, { class: 'swordsman', stats: { agi: 255, str: 50, hp: 100 }, hp: 10 }),
      fighter('friend', 0, 1, { actions: [0, 0] }),
    ], [fighter('boss', 0, 1, { hp: 1, stats: { agi: 1 }, actions: [0, 0] })], { boss: true });
    input.left.vital = vital;
    const battle = createBattle(content, input);
    stepBattle(content, battle);
    // Raw attack at least 36: at least 18 recoil > 10, and at least one damage > boss's 1 HP.
    assert.equal(battle.result.hp.a, 0);
    assert.deepEqual(battle.result.dead.sort(), ['a', 'boss']);
    assert.equal(battle.result.winner, vital ? 'right' : 'left');
    assert.equal(events(battle, 'end').length, 1);
  }
});

test('10: Bridge Whistle refuses the main squad, returns another to 4.5,24.5', () => {
  const game = onTheMarch();
  const main = mainSquad(game);
  Object.assign(game.map.deployed[main.id], { x: 10, y: 13, siteId: null });
  game.items.bridge_whistle = 1;
  refused(game, { type: 'useItem', itemId: 'bridge_whistle', squadId: main.id }, 'main_squad');
  const other = Object.values(game.squads).find(({ id }) => id !== main.id);
  place(content, game, other.id, 'player', { x: 9.5, y: 13.5 });
  assert.ok(use(game, 'bridge_whistle', { squadId: other.id }).ok);
  const on = game.map.deployed[other.id];
  assert.deepEqual([on.x, on.y, on.siteId], [4.5, 24.5, 'west_camp']);
});

test('11: Rally Drum always gathers at the main leader, independent of selected squad', () => {
  const game = onTheMarch();
  const main = mainSquad(game);
  const other = Object.values(game.squads).find(({ id }) => id !== main.id);
  place(content, game, other.id, 'player', { x: 9.5, y: 13.5 });
  game.items.rally_drum = 1;
  assert.ok(examples(game).some((command) => command.itemId === 'rally_drum' && !command.squadId));
  const twin = JSON.parse(JSON.stringify(game));
  assert.ok(use(game, 'rally_drum', { squadId: other.id }).ok);
  assert.ok(use(twin, 'rally_drum').ok);
  assert.deepEqual(game, twin);
  for (const squadId of [main.id, other.id]) {
    const on = game.map.deployed[squadId];
    assert.deepEqual([on.x, on.y], [4.5, 24.5]);
  }
  // The formerly selected destination 9.5,13.5 has no bearing on the result.
});

test('14: a wiped boss squad gets the same 10% spoils roll as other enemies', () => {
  for (const seed of [7, 9]) {
    const game = sim.createGame(content, { seed: 1, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    assert.ok(issue(game, { type: 'startMap', mapId: 'stage01' }).ok);
    skipTalk(game);
    const own = game.map.deployed[mainSquad(game).id];
    const foe = Object.values(game.map.deployed).find(({ enemyId }) => enemyId === 'osmer_guard');
    startBattle(content, game, own, foe);
    const battle = game.map.battle;
    const boss = battle.input.right.leaderId;
    battle.fighters[boss].dead = true;
    battle.fighters[boss].hp = 0;
    battle.result = { winner: 'left', reason: 'leader_fallen', dead: [boss], hp: Object.fromEntries(Object.entries(battle.fighters).map(([id, fighter]) => [id, fighter.hp])), damage: { left: 0, right: 0 } };
    game.rng = createRng(seed);
    sim.drainEvents(game);
    concludeBattle(content, game);
    const spoils = sim.drainEvents(game).filter(({ type }) => type === 'spoils');
    // Seed 7 rolls 1.1704% <10; next roll .061958*32 selects item index 1.
    // Seed 9 rolls 19.8729% >=10, hence no item.
    assert.deepEqual(spoils, seed === 7 ? [{ type: 'spoils', itemId: 'strong_poultice' }] : []);
    assert.equal(game.map.bossFallen, true);
  }
});

test('15: Ferry Token accepts liberated towns and rejects temples, bases and hidden towns', () => {
  const game = onTheMarch();
  const squadId = mainSquad(game).id;
  game.items.ferry_token = 1;
  for (const siteId of ['quiet_well', 'reedham']) freeSite(content, game, siteId, squadId);
  for (const [siteId, reason] of [['quiet_well', 'not_at_site'], ['west_camp', 'not_at_site'], ['stonebow', 'not_found']]) {
    refused(game, { type: 'useItem', itemId: 'ferry_token', squadId, siteId }, reason);
  }
  assert.deepEqual(examples(game).filter(({ itemId }) => itemId === 'ferry_token').map(({ siteId }) => siteId), ['reedham']);
  assert.ok(use(game, 'ferry_token', { squadId, siteId: 'reedham' }).ok);
  const on = game.map.deployed[squadId];
  assert.deepEqual([on.x, on.y, on.siteId], [18.5, 27.5, 'reedham']);
});

test('16: Greywatch Bait Bell calls each level-eight creature without walking encounters', () => {
  assert.deepEqual(content.maps.stage01.wild, [
    { class: 'dragon', level: 8, terrain: null },
    { class: 'wyrm', level: 8, terrain: null },
    { class: 'cockatrice', level: 8, terrain: null },
  ]);
  // First seeded rolls .0117, .6271, .7343 select floor(roll*3) = 0,1,2.
  for (const [seed, classId] of [[7, 'dragon'], [1, 'wyrm'], [2, 'cockatrice']]) {
    const game = sim.createGame(content, { seed: 1, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    assert.ok(issue(game, { type: 'startMap', mapId: 'stage01' }).ok);
    skipTalk(game);
    game.items.bait_bell = 1;
    game.rng = createRng(seed);
    assert.ok(use(game, 'bait_bell', { squadId: mainSquad(game).id }).ok);
    assert.deepEqual(game.map.battle.input.right.units.map(({ class: id, level }) => [id, level]), [[classId, 8]]);
  }
  const game = sim.createGame(content, { seed: 1, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
  issue(game, { type: 'startMap', mapId: 'stage01' });
  skipTalk(game);
  issue(game, { type: 'move', squadId: mainSquad(game).id, to: { x: 16.5, y: 17.5 } });
  for (let i = 0; i < 900; i++) {
    sim.step(content, game);
    skipTalk(game);
    assert.equal(game.map.battle, null);
  }
});

test('17: Stonebow is hidden until searched, with one short hint outside discovery radius', () => {
  const game = onTheMarch();
  assert.equal(game.map.sites.stonebow.found, false);
  assert.ok(!JSON.stringify(sim.playerView(content, game)).includes('stonebow'));
  assert.ok(!examples(game, 'move').some(({ to }) => to.x === 34.5 && to.y === 16.5));
  const own = game.map.deployed[mainSquad(game).id];
  Object.assign(own, { x: 30.5, y: 16.5, siteId: null }); // Four tiles away: inside hint 5, outside search 1.2.
  noteSite(content, game, own);
  checkEvents(content, game);
  const hint = sim.drainEvents(game).filter(({ type, text }) => type === 'message' && text.includes('Stonebow'));
  assert.equal(hint.length, 1);
  assert.equal(game.map.sites.stonebow.found, false);
  checkEvents(content, game);
  assert.equal(sim.drainEvents(game).filter(({ type }) => type === 'message').length, 0);
  own.x = 33.5; // One tile away: found.
  noteSite(content, game, own);
  const town = sim.playerView(content, game).map.sites.find(({ id }) => id === 'stonebow');
  assert.deepEqual([town.population, town.morale, town.favour], [10810, 51, 69]);
  assert.ok(examples(game, 'move').some(({ to }) => to.x === 34.5 && to.y === 16.5));
});

test('13: two large creatures stand side by side in one row, with a small one between them', () => {
  const beast = (row, col) => ({ size: 2, row, col });
  const man = (row, col) => ({ size: 1, row, col });
  assert.equal(inTheWay(beast(0, 0), beast(0, 1)), false);
  assert.equal(inTheWay(beast(0, 1), beast(0, 1)), true);
  assert.deepEqual([0, 1, 2].map((col) => inTheWay(beast(0, 0), man(0, col))), [true, false, false]);
  assert.deepEqual([0, 1, 2].map((col) => inTheWay(man(0, col), beast(0, 1))), [false, false, true]);
  assert.equal(inTheWay(beast(0, 0), man(1, 0)), false);
});

test('wild creatures do come out, whatever the length of an hour', () => {
  const game = onTheMarch({ seed: 1 });
  const { id } = mainSquad(game);
  const ends = [{ x: 12.5, y: 19.5 }, { x: 15.5, y: 21.5 }];
  game.map.nextSpawn = Infinity;
  Object.assign(game.map.deployed[id], ends[0]);
  for (let i = 0; i < 480 * content.rules.ticksPerHour && sim.activity(game) === 'march'; i++) {
    if (game.map.deployed[id].state === 'idle') issue(game, { type: 'move', squadId: id, to: ends[i % 2] });
    sim.step(content, game);
  }
  assert.equal(sim.activity(game), 'battle');
});

test('squads that touch again after a battle fight, and do not stand about', () => {
  const game = onTheMarch();
  const own = game.map.deployed[mainSquad(game).id];
  own.readyTick = 0;
  let longest = 0;
  let beside = 0;
  let battles = 0;
  for (let i = 0; i < 40000 && battles < 6 && !['victory', 'defeat'].includes(sim.activity(game)); i++) {
    const before = sim.activity(game);
    if (before === 'dialogue') { issue(game, { type: 'dialogueNext' }); continue; }
    sim.step(content, game);
    if (before === 'battle' && sim.activity(game) !== 'battle') battles++;
    if (sim.activity(game) !== 'march') continue;
    const at = game.map.deployed[own.id];
    const touching = at && Object.values(game.map.deployed).some((foe) => foe.side === 'enemy' && Math.hypot(foe.x - at.x, foe.y - at.y) <= content.rules.map.contactRadius);
    beside = touching ? beside + 1 : 0;
    longest = Math.max(longest, beside);
  }
  assert.ok(battles > 0, 'there was a battle');
  assert.ok(longest <= 0.5 * content.rules.ticksPerHour, `stood beside an enemy for ${longest} ticks`);
});

test('a small unit put on a large one of a full squad takes its place, on either side', () => {
  for (const col of [0, 1]) {
    const game = sim.createGame(content, { seed: 1, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    const [chief, beast, one, two, spare] = [['knight', 1], ['griffin', 1], ['fighter', 1], ['fighter', 1], ['fighter', 1]].map(([id, level]) => enlist(content, game, { class: id, level }).id);
    game.squads.full = { id: 'full', name: 'Full', tactic: 'best', leaderId: chief, members: [
      { unitId: beast, row: 0, col }, { unitId: chief, row: 1, col: 1 }, { unitId: one, row: 1, col: 0 }, { unitId: two, row: 1, col: 2 }] };
    assert.ok(issue(game, { type: 'placeUnit', unitId: spare, squadId: 'full', row: 0, col }).ok, `large one in column ${col}`);
    assert.deepEqual(game.squads.full.members.map(({ unitId }) => unitId).sort(), [chief, one, two, spare].sort());
  }
  // With a small one in the gap beside it, only the small one goes.
  const game = sim.createGame(content, { seed: 1, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
  const [chief, beast, one, two, spare] = ['knight', 'griffin', 'fighter', 'fighter', 'fighter'].map((id) => enlist(content, game, { class: id, level: 1 }).id);
  game.squads.full = { id: 'full', name: 'Full', tactic: 'best', leaderId: chief, members: [
    { unitId: beast, row: 0, col: 1 }, { unitId: one, row: 0, col: 1 }, { unitId: chief, row: 1, col: 1 }, { unitId: two, row: 1, col: 2 }] };
  assert.ok(issue(game, { type: 'placeUnit', unitId: spare, squadId: 'full', row: 0, col: 1 }).ok);
  assert.deepEqual(game.squads.full.members.map(({ unitId }) => unitId).sort(), [chief, beast, two, spare].sort());
});

test('when a squad lays down its arms, the two whom the story needs get away', () => {
  const game = onTheMarch();
  const [osmer, other] = [enlist(content, game, { character: 'osmer' }), enlist(content, game, { class: 'fighter', level: 1 })];
  game.squads.lost = { id: 'lost', name: 'Lost', tactic: 'best', leaderId: osmer.id, members: [{ unitId: osmer.id, row: 1, col: 1 }, { unitId: other.id, row: 0, col: 1 }] };
  applyEffects(content, game, [{ type: 'squadSurrenders' }], { squadId: 'lost' });
  assert.equal(game.squads.lost, undefined);
  assert.ok(game.units[osmer.id]);
  assert.equal(game.units[other.id], undefined);
});

test('a visit to a won land still hints at hidden places, and nothing else', () => {
  const game = onTheMarch();
  game.map.revisit = true;
  const own = game.map.deployed[mainSquad(game).id];
  Object.assign(own, { x: 30.5, y: 16.5, siteId: null });
  sim.drainEvents(game);
  checkEvents(content, game);
  assert.equal(sim.drainEvents(game).filter(({ type }) => type === 'message').length, 1);
  assert.deepEqual(Object.keys(game.map.events).filter((id) => game.map.events[id]), ['stonebow_hint']);
});
