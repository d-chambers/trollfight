import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { camp, march, world, wrap } from './fixture.js';

/** Squad, row and column of a unit, or undefined for the reserve. */
function cellOf({ game }, unitId) {
  for (const squad of Object.values(game.squads)) {
    const member = squad.members.find((entry) => entry.unitId === unitId);
    if (member) return [squad.id, member.row, member.col];
  }
}
const recruitOf = (play) => play.game.units[play.game.squads[play.own].members[1].unitId];

test('a new game opens with its scene, the reading, and the departure, then camp', () => {
  const content = world();
  const play = wrap(content, sim.createGame(content, { seed: 3, leaderName: 'Bo' }));
  assert.equal(sim.activity(play.game), 'dialogue');
  assert.equal(sim.dialogueView(content, play.game).line.text, 'opening Bo');
  play.do({ type: 'dialogueNext' });
  assert.equal(sim.activity(play.game), 'questionnaire');
  assert.deepEqual([play.game.leaderType, play.game.leaderId, play.game.units], [null, null, {}]);
  assert.equal(play.why({ type: 'answer', answerId: 'two_calm' }), 'not_found');
  play.do({ type: 'answer', answerId: 'one_calm' });
  play.do({ type: 'answer', answerId: 'two_calm' });
  assert.equal(play.game.leaderType, 'calm');
  assert.deepEqual(play.seen('leaderChosen')[0].scores, { bold: 2, calm: 4 });
  assert.equal(play.game.dialogue.sceneId, 'departure');
  play.do({ type: 'dialogueNext' });
  assert.equal(sim.activity(play.game), 'camp');
});

test('a tied reading goes to the type chosen last', () => {
  assert.deepEqual(sim.startingLeader(world(), ['one_bold', 'two_calm']), { leaderId: 'calm' });
  assert.deepEqual(sim.startingLeader(world(), ['one_calm', 'two_bold']), { leaderId: 'bold' });
});

test('the first army has its leader, unique names, and its card taken from the deck', () => {
  const { game } = camp();
  const leader = game.units[game.leaderId];
  assert.deepEqual([leader.name, leader.alignment, leader.stats.str], ['Bo', 60, 30 + 2 + 5]);
  const names = Object.values(game.units).map((unit) => unit.name);
  assert.equal(new Set(names).size, names.length);
  assert.ok(!names.includes('mage'));
  assert.deepEqual([game.cards, game.deck.toSorted()], [['fire'], ['stop', 'turn']]);
});

test('units past the end of the name list keep the name of their class', () => {
  const names = Object.values(camp((content) => void (content.story.names = ['Ash Ann'])).game.units).map((unit) => unit.name);
  assert.equal(names.filter((name) => name === 'Ash Ann').length, 1);
  assert.ok(names.includes('mage'));
});

test('placing a unit on another swaps them', () => {
  const play = camp();
  const [thug, monk] = [recruitOf(play).id, play.unit('monk').id];
  const [from, to] = [cellOf(play, thug), cellOf(play, monk)];
  play.do({ type: 'placeUnit', unitId: thug, squadId: to[0], row: to[1], col: to[2] });
  assert.deepEqual([cellOf(play, thug), cellOf(play, monk)], [to, from]);
});

test('squads keep to the grid, five slots and a leader', () => {
  const play = camp((content) => void content.rules.campHire[0].push('giant'));
  play.game.gold = 10000;
  const mage = play.unit('mage').id;
  const place = (unitId, row, col) => ({ type: 'placeUnit', unitId, squadId: play.own, row, col });
  assert.equal(play.why(place(mage, 2, 0)), 'bad_cell');
  assert.equal(play.why(place(mage, 0, 1)), 'leader_in_the_way', 'the leader cannot be pushed out');
  assert.equal(play.why({ type: 'removeUnit', unitId: play.game.leaderId }), 'needs_leader');
  assert.equal(play.why({ type: 'removeUnit', unitId: mage }), 'no_effect');
  const giants = [0, 1].map(() => {
    play.do({ type: 'hire', classId: 'giant' });
    return Object.values(play.game.units).at(-1).id;
  });
  play.do(place(giants[0], 1, 1));
  play.do(place(mage, 0, 2));
  assert.equal(play.why(place(play.unit('monk').id, 1, 0)), 'squad_full');
  assert.equal(play.why(place(giants[1], 1, 2)), 'bad_cell');
  assert.equal(play.why({ type: 'createSquad', unitId: giants[1], row: 0, col: 0 }), 'cannot_lead');
});

test('a squad is made, renamed, given a leader, and broken up', () => {
  const play = camp();
  const mage = play.unit('mage').id;
  play.do({ type: 'createSquad', unitId: mage, row: 1, col: 1 });
  const { id } = Object.values(play.game.squads).at(-1);
  for (const name of ['   ', 'x'.repeat(21), 5]) assert.equal(play.why({ type: 'renameSquad', squadId: id, name }), 'bad_value');
  play.do({ type: 'renameSquad', squadId: id, name: ' Mudlarks ' });
  assert.equal(play.game.squads[id].name, 'Mudlarks');
  const thug = recruitOf(play).id;
  play.do({ type: 'placeUnit', unitId: thug, squadId: id, row: 0, col: 0 });
  play.do({ type: 'setLeader', squadId: id, unitId: thug });
  assert.equal(play.game.squads[id].leaderId, thug);
  play.do({ type: 'disbandSquad', squadId: id });
  assert.equal(cellOf(play, mage), undefined);
  assert.ok(play.game.units[mage]);
});

test('equipment moves between unit and store, and only where it fits', () => {
  const play = camp();
  const { leaderId } = play.game;
  const strength = () => sim.unitStats(play.content, play.game, leaderId).str;
  const before = strength();
  assert.equal(play.why({ type: 'equip', unitId: leaderId, slot: 'weapon', itemId: 'blade' }), 'not_enough_items');
  play.do({ type: 'buy', itemId: 'blade', count: 1 });
  assert.equal(play.why({ type: 'equip', unitId: leaderId, slot: 'accessory', itemId: 'blade' }), 'cannot_equip');
  assert.equal(play.why({ type: 'equip', unitId: play.unit('mage').id, slot: 'weapon', itemId: 'blade' }), 'cannot_equip');
  play.do({ type: 'equip', unitId: leaderId, slot: 'weapon', itemId: 'blade' });
  assert.equal(play.game.items.blade, undefined);
  assert.equal(strength(), before + 5);
  play.do({ type: 'equip', unitId: leaderId, slot: 'weapon', itemId: null });
  assert.deepEqual([play.game.items.blade, strength()], [1, before]);
});

test('taking off a charm never leaves a unit above its maximum', () => {
  const play = camp();
  const { leaderId } = play.game;
  const full = () => sim.unitStats(play.content, play.game, leaderId).hp;
  play.game.items.charm = 1;
  play.do({ type: 'equip', unitId: leaderId, slot: 'accessory', itemId: 'charm' });
  play.game.units[leaderId].hp = full();
  play.do({ type: 'equip', unitId: leaderId, slot: 'accessory', itemId: null });
  assert.equal(play.game.units[leaderId].hp, full());
});

test('promotion needs its level and item, uses the item, and can be undone', () => {
  const play = camp();
  const unit = recruitOf(play);
  const captain = { type: 'promote', unitId: unit.id, classId: 'captain' };
  play.game.items.charm = 1;
  assert.equal(play.why(captain), 'requirements_not_met');
  unit.level = 3;
  play.game.items = {};
  assert.equal(play.why(captain), 'requirements_not_met');
  play.game.items.charm = 1;
  const before = { ...unit.stats };
  play.do(captain);
  assert.deepEqual([unit.class, unit.stats.str - before.str, unit.stats.hp - before.hp], ['captain', 10, 20]);
  assert.equal(unit.hp, unit.stats.hp, 'an unhurt unit stays unhurt');
  assert.equal(play.game.items.charm, undefined);
  play.do({ type: 'promote', unitId: unit.id, classId: 'thug' });
  assert.deepEqual(unit.stats, before);
  assert.equal(play.why({ type: 'promote', unitId: unit.id, classId: 'ghoul' }), 'not_found');
});

test('some companions cannot be sent away; others leave their equipment', () => {
  const play = camp();
  for (const id of [play.game.leaderId, play.unit('pal').id]) assert.equal(play.why({ type: 'dismiss', unitId: id }), 'leader_required');
  const { id } = recruitOf(play);
  play.game.items.blade = 1;
  play.do({ type: 'equip', unitId: id, slot: 'weapon', itemId: 'blade' });
  play.do({ type: 'dismiss', unitId: id });
  assert.equal(play.game.items.blade, 1);
  assert.equal(play.game.squads[play.own].members.length, 1);
});

test('quoted prices are what is charged, and reputation moves them', () => {
  for (const [reputation, price] of [[50, 100], [20, 120], [80, 90]]) {
    const play = camp();
    play.game.reputation = reputation;
    assert.equal(sim.trade(play.content, play.game).items.find((entry) => entry.itemId === 'blade').buy, price);
    play.do({ type: 'buy', itemId: 'blade', count: 2 });
    assert.equal(play.game.gold, 1000 - price * 2);
    assert.equal(sim.sellPrice(play.content, play.game, 'blade'), 50);
    play.do({ type: 'sell', itemId: 'blade', count: 1 });
    assert.equal(play.game.gold, 1000 - price * 2 + 50);
  }
});

test('shops refuse bad counts, unsold goods and empty purses', () => {
  const play = camp();
  for (const count of [0, -1, 1.5, NaN, 100]) assert.equal(play.why({ type: 'buy', itemId: 'blade', count }), 'bad_value');
  assert.equal(play.why({ type: 'buy', itemId: 'charm', count: 1 }), 'not_sold_here');
  assert.equal(play.why({ type: 'buy', itemId: 'blade', count: 99 }), 'not_enough_gold');
  assert.equal(play.why({ type: 'sell', itemId: 'blade', count: 1 }), 'not_enough_items');
  play.game.items.letter = 1;
  assert.equal(play.why({ type: 'sell', itemId: 'letter', count: 1 }), 'not_sold_here');
});

test('hiring charges by level, one below the army, and stops at a full army', () => {
  const play = camp();
  for (const unit of Object.values(play.game.units)) unit.level = 3;
  assert.deepEqual(sim.trade(play.content, play.game).hires, [{ classId: 'thug', level: 2, cost: 120 }]);
  play.do({ type: 'hire', classId: 'thug' });
  assert.equal(play.game.gold, 880);
  assert.equal(Object.values(play.game.units).at(-1).level, 2);
  play.game.gold = 10000;
  while (Object.keys(play.game.units).length < play.content.rules.maxUnits) play.do({ type: 'hire', classId: 'thug' });
  assert.equal(play.why({ type: 'hire', classId: 'thug' }), 'army_full');
});

test('items heal and revive only where they help', () => {
  const play = camp();
  const unitId = play.game.leaderId;
  const unit = play.game.units[unitId];
  play.game.items = { soup: 1, feast: 1 };
  assert.equal(play.why({ type: 'useItem', itemId: 'soup', unitId }), 'no_effect');
  assert.equal(play.why({ type: 'useItem', itemId: 'feast', unitId }), 'unit_alive');
  unit.hp = 1;
  play.do({ type: 'useItem', itemId: 'soup', unitId });
  assert.equal(unit.hp, 1 + unit.stats.hp / 2);
  unit.hp = 0;
  play.do({ type: 'useItem', itemId: 'feast', unitId });
  assert.equal(unit.hp, unit.stats.hp / 2);
  assert.deepEqual(play.game.items, {});
});

test('commands out of place are refused, and unknown ones throw', () => {
  const play = camp();
  assert.equal(play.why({ type: 'retreat' }), 'wrong_activity');
  assert.equal(play.why({ type: 'deploy', squadId: play.own, siteId: 'home' }), 'wrong_activity');
  assert.equal(play.why({ type: 'startMap', mapId: 'last' }), 'map_locked');
  assert.equal(play.why({ type: 'startMap', mapId: 'nowhere' }), 'not_found');
  assert.throws(() => sim.issue(play.content, play.game, { type: 'dance' }), /Unknown command/);
});

test('a squad on the map cannot be rearranged', () => {
  const play = march();
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.game.items.blade = 1;
  for (const command of [
    { type: 'removeUnit', unitId: recruitOf(play).id },
    { type: 'disbandSquad', squadId: play.own },
    { type: 'placeUnit', unitId: play.unit('mage').id, squadId: play.own, row: 1, col: 2 },
    { type: 'equip', unitId: play.game.leaderId, slot: 'weapon', itemId: 'blade' },
    { type: 'promote', unitId: recruitOf(play).id, classId: 'captain' },
  ]) assert.equal(play.why(command), 'squad_deployed', command.type);
});

test('renaming the leader changes what people call them; renaming anyone else does not', () => {
  const play = camp();
  const { leaderId, leaderName } = play.game;
  const other = Object.keys(play.game.units).find((id) => id !== leaderId);
  play.do({ type: 'renameUnit', unitId: other, name: 'Nettle' });
  assert.equal(play.game.leaderName, leaderName);
  play.do({ type: 'renameUnit', unitId: leaderId, name: ' Hob ' });
  assert.deepEqual([play.game.units[leaderId].name, play.game.leaderName], ['Hob', 'Hob']);
});
