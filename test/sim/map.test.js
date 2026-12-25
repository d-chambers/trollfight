import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { setOwner } from '../../src/sim/mapstate.js';
import { findPath } from '../../src/sim/path.js';
import { foe, march, world } from './fixture.js';

const at = (x, y) => ({ x: x + 0.5, y: y + 0.5 });
const near = (squad, point, gap = 0.05) => Math.sqrt((squad.x - point.x) ** 2 + (squad.y - point.y) ** 2) <= gap;
const gapOf = (play, a, b) => Math.sqrt((play.squad(a).x - play.squad(b).x) ** 2 + (play.squad(a).y - play.squad(b).y) ** 2);
const deployed = (change) => {
  const play = march(change);
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  return play;
};
const strong = { members: [{ class: 'thug', level: 9, row: 0, col: 1, leader: true }, { class: 'thug', level: 9, row: 0, col: 0 }, { class: 'thug', level: 9, row: 0, col: 2 }] };

test('walkers go round the lake, fliers over it, and nobody walks into it', () => {
  const content = world();
  const walk = findPath(content, 'field', 'foot', at(8, 3), at(13, 3));
  const fly = findPath(content, 'field', 'air', at(8, 3), at(13, 3));
  assert.equal(fly.cost, 5);
  assert.ok(walk.cost > 6.5 && walk.cost < 9);
  assert.equal(findPath(content, 'field', 'foot', at(8, 3), at(11, 3)), null);
});

test('a route avoids the slow wood when going round is quicker', () => {
  const { path } = findPath(world(), 'field', 'foot', at(3, 3), at(9, 3));
  assert.ok(path.some(({ y }) => y < 2 || y > 5));
  assert.ok(findPath(world(), 'field', 'forest', at(3, 3), at(9, 3)).cost === 6);
});

test('the previewed time is the time the march takes', () => {
  const play = deployed();
  const { hours } = sim.previewPath(play.content, play.game, play.own, at(8, 0));
  play.do({ type: 'move', squadId: play.own, to: at(8, 0) });
  assert.ok(play.until(() => play.squad(play.own).state === 'idle'));
  assert.ok(near(play.squad(play.own), at(8, 0)));
  assert.ok(Math.abs(play.game.map.tick / 200 - hours) < 0.05, `${play.game.map.tick / 200} hours, not ${hours}`);
  assert.equal(play.seen('arrived').length, 1);
});

test('orders are refused where they cannot be carried out', () => {
  const play = deployed();
  const move = (to, squadId = play.own) => play.why({ type: 'move', squadId, to });
  assert.equal(move(at(11, 3)), 'unreachable');
  assert.equal(move(at(40, 3)), 'unreachable');
  assert.equal(move({ x: NaN, y: 1 }), 'bad_value');
  assert.equal(move(undefined), 'bad_value');
  assert.equal(move(at(3, 3), 'boss'), 'not_yours');
  assert.equal(move(at(3, 3), 'nobody'), 'not_found');
  assert.equal(move(at(3, 3), play.second), 'squad_not_deployed');
  assert.equal(play.why({ type: 'stop', squadId: play.own }), 'no_effect');
  assert.equal(play.why({ type: 'deploy', squadId: play.own, siteId: 'home' }), 'squad_deployed');
  assert.equal(play.why({ type: 'deploy', squadId: play.second, siteId: 'keep' }), 'not_at_site');
});

test('waypoints are walked in order, and stop clears them', () => {
  const play = deployed();
  play.do({ type: 'move', squadId: play.own, to: at(3, 1) });
  play.do({ type: 'move', squadId: play.own, to: at(1, 1), append: true });
  assert.ok(play.until(() => near(play.squad(play.own), at(3, 1))));
  assert.ok(play.until(() => near(play.squad(play.own), at(1, 1))));
  play.do({ type: 'move', squadId: play.own, to: at(8, 1) });
  play.do({ type: 'stop', squadId: play.own });
  assert.deepEqual([play.squad(play.own).path, play.squad(play.own).state], [[], 'idle']);
});

test('deploying costs gold except for the leader, and is limited', () => {
  const play = march((content) => void (content.rules.maxDeployed = 1));
  const { cost } = sim.squadInfo(play.content, play.game, play.second);
  assert.ok(cost > 0);
  assert.equal(sim.squadInfo(play.content, play.game, play.own).cost, 0);
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  assert.equal(play.game.gold, 1000 - cost);
  assert.equal(play.why({ type: 'deploy', squadId: play.own, siteId: 'home' }), 'too_many_deployed');
  play.do({ type: 'recall', squadId: play.second });
  assert.equal(play.game.gold, 1000 - cost, 'no refund');
  play.game.gold = cost - 1;
  assert.equal(play.why({ type: 'deploy', squadId: play.second, siteId: 'home' }), 'not_enough_gold');
});

test('recall works only on an owned base', () => {
  const play = deployed();
  play.drop(play.own, 6.5, 6.5);
  assert.equal(play.why({ type: 'recall', squadId: play.own }), 'not_at_site');
});

test('at noon towns pay and squads are paid', () => {
  const play = march();
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  const { gold } = play.game;
  const { income, upkeep } = sim.upkeep(play.content, play.game);
  assert.deepEqual([income, upkeep], [100, Math.ceil(sim.squadInfo(play.content, play.game, play.second).cost / 2)]);
  play.hours(3.9);
  assert.equal(play.game.gold, gold);
  play.hours(0.2);
  assert.equal(play.game.gold, gold + income - upkeep);
});

test('unpaid squads lose heart and hit points, but nobody dies of it', () => {
  const play = march((content) => void (content.maps.field.sites[0].income = 0));
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  play.drop(play.second, 3.5, 3.5);
  play.game.gold = 0;
  const pal = play.unit('pal');
  const monk = play.unit('monk');
  monk.hp = 1;
  play.hours(4.1);
  assert.deepEqual([play.game.gold, play.game.reputation, monk.hp], [0, 49, 1]);
  assert.deepEqual(play.seen('reputation'), [{ type: 'reputation', amount: -1, value: 49, cause: 'unpaid' }]);
  assert.equal(pal.hp, pal.stats.hp - Math.round(sim.unitStats(play.content, play.game, pal.id).hp / 10));
});

test('taking a town pays its effect once, and its shop opens to whoever stands there', () => {
  const play = deployed();
  play.game.deck = ['fire', 'turn']; // cards that do nothing on being drawn
  play.drop(play.own, 5.5, 6.5);
  assert.equal(play.why({ type: 'buy', itemId: 'blade', count: 1, siteId: 'town' }), 'not_at_site');
  play.do({ type: 'move', squadId: play.own, to: at(4, 6) });
  assert.ok(play.until(() => play.game.map.sites.town.owner === 'player'));
  assert.equal(play.game.gold, 1007);
  assert.ok(play.game.reputation > 50, 'a fair leader is welcome');
  play.do({ type: 'buy', itemId: 'blade', count: 1, siteId: 'town' });
  assert.equal(play.why({ type: 'buy', itemId: 'soup', count: 1, siteId: 'town' }), 'not_sold_here');
  assert.equal(play.why({ type: 'buy', itemId: 'soup', count: 1, siteId: 'home' }), null);
  assert.equal(play.why({ type: 'buy', itemId: 'soup', count: 1 }), 'not_at_site');
  play.game.map.sites.town.owner = 'enemy';
  const { gold } = play.game;
  assert.ok(play.until(() => play.game.map.sites.town.owner === 'player'));
  assert.equal(play.game.gold, gold, 'a second freeing pays nothing');
});

test('a hidden site shows itself to a squad that passes, once', () => {
  const play = deployed();
  play.drop(play.own, 6.5, 7.5);
  assert.equal(play.game.map.sites.grave.found, false);
  play.do({ type: 'move', squadId: play.own, to: at(10, 7) });
  play.until(() => play.squad(play.own).state === 'idle');
  play.do({ type: 'move', squadId: play.own, to: at(6, 7) });
  play.until(() => play.squad(play.own).state === 'idle');
  assert.equal(play.game.items.charm, 1);
  assert.equal(play.seen('siteFound').length, 1);
  assert.equal(play.game.map.sites.grave.owner, 'neutral');
});

test('squads heal by site, and not while standing in a field', () => {
  const healed = (x, y) => {
    const play = deployed();
    play.drop(play.own, x, y);
    const unit = play.game.units[play.game.leaderId];
    unit.hp = 10;
    play.hours(2);
    return (unit.hp - 10) / sim.unitStats(play.content, play.game, unit.id).hp;
  };
  assert.ok(Math.abs(healed(1.5, 3.5) - 0.16) < 0.02);
  assert.ok(Math.abs(healed(4.5, 0.5) - 0.2) < 0.02);
  assert.equal(healed(7.5, 1.5), 0);
});

test('a temple raises the fallen for gold; the leader rises alone at six', () => {
  const play = march();
  const thug = play.game.units[play.game.squads[play.own].members[1].unitId];
  const leader = play.game.units[play.game.leaderId];
  thug.hp = 0;
  assert.equal(play.why({ type: 'revive', unitId: thug.id, siteId: 'home' }), 'not_at_site');
  assert.equal(play.why({ type: 'revive', unitId: thug.id, siteId: 'shrine' }), 'not_at_site');
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  play.drop(play.second, 4.5, 0.5);
  play.step();
  const { gold } = play.game;
  play.do({ type: 'revive', unitId: thug.id, siteId: 'shrine' });
  assert.equal(gold - play.game.gold, 25);
  assert.equal(thug.hp, 50);
  assert.equal(play.why({ type: 'revive', unitId: thug.id, siteId: 'shrine' }), 'unit_alive');
  leader.hp = 0;
  play.hours(21.9);
  assert.equal(leader.hp, 0);
  play.hours(0.2);
  assert.ok(leader.hp >= leader.stats.hp / 2);
});

test('a battle pushes the loser off; it recovers a moment after it stops, and rests away from the fight', () => {
  const play = deployed((content) => void content.maps.field.enemies.push(foe('weak', 7, 1, { members: [{ class: 'giant', level: 1, row: 0, col: 1, leader: true }] })));
  play.drop(play.own, 5.5, 1.5);
  play.do({ type: 'move', squadId: play.own, to: at(7, 1) });
  assert.ok(play.until(() => play.game.map.battle));
  assert.equal(play.seen('battleStarted')[0].input.attacker, 'left');
  assert.ok(play.until(() => !play.game.map.battle));
  const { result } = play.seen('battleEnded')[0];
  assert.equal(result.winner, 'left');
  const { tick } = play.game.map;
  assert.equal(play.squad('weak').state, 'pushed');
  assert.equal(play.squad(play.own).readyTick, tick + 50);
  assert.ok(play.until(() => play.squad('weak').state !== 'pushed'));
  assert.ok(play.squad('weak').x > 9, 'three tiles away from the winner');
  assert.equal(play.squad('weak').readyTick, play.game.map.tick + 50);
  play.hours(2);
  assert.ok(gapOf(play, play.own, 'weak') > 3, 'it does not hang about');
});

test('a player squad left without anybody who can lead walks home, and the base finds it a leader', () => {
  const play = march((content) => void content.maps.field.enemies.push(foe('ogre', 7, 1, strong)));
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  play.unit('pal').hp = 1;
  play.game.squads[play.second].members.push({ unitId: play.unit('mage').id, row: 1, col: 2 });
  play.drop(play.second, 7, 1.5);
  play.unit('mage').stats.vit = 900;
  play.unit('monk').stats.vit = 900;
  play.content.classes.mage.canLead = play.content.classes.monk.canLead = false;
  assert.ok(play.until(() => play.squad(play.second)?.routed));
  play.content.classes.mage.canLead = true;
  assert.equal(play.why({ type: 'move', squadId: play.second, to: at(3, 3) }), 'squad_busy');
  assert.ok(play.until(() => !play.squad(play.second)));
  assert.notEqual(play.game.squads[play.second].leaderId, play.unit('pal').id);
  assert.equal(play.why({ type: 'deploy', squadId: play.second, siteId: 'home' }), null);
});

test('beating the boss wins the map: gold, spoils, the next map, and rest in camp', () => {
  const play = deployed();
  play.game.units[play.game.leaderId].stats.str = 400;
  play.unit('pal').hp = 0;
  play.drop(play.own, 14, 3.5);
  assert.ok(play.until(() => sim.activity(play.game) === 'victory'));
  assert.equal(play.game.gold, 1000 + 50 + 500);
  assert.equal(play.game.items.charm, 1);
  assert.equal(play.game.map.reason, 'boss_defeated');
  assert.deepEqual(sim.goals(play.content, play.game), [{ text: 'Beat the boss', done: true }]);
  assert.deepEqual([play.game.mapsWon, play.game.mapsOpen], [['field'], ['last']]);
  assert.equal(play.step(), false, 'time stands still');
  play.do({ type: 'leaveMap' });
  assert.equal(sim.activity(play.game), 'camp');
  assert.equal(play.unit('pal').hp, sim.unitStats(play.content, play.game, play.unit('pal').id).hp, 'companions are looked after');
});

const raid = (content) => void content.maps.field.enemies.push(foe('raid', 5, 3, { order: { type: 'capture', sites: ['home'] } }));

test('a siege of the home base takes its hours, then loses the map', () => {
  const play = march(raid);
  assert.ok(play.until(() => play.seen('siege').length > 0));
  assert.deepEqual(play.seen('siege'), [{ type: 'siege', siteId: 'home', squadId: 'raid', losesMap: true }]);
  const { tick } = play.game.map;
  assert.ok(play.until(() => sim.activity(play.game) === 'defeat'));
  assert.equal(play.game.map.tick - tick, 400);
  assert.equal(play.game.map.reason, 'base_lost');
  assert.equal(play.seen('mapLost').length, 1);
  assert.equal(play.why({ type: 'leaveMap' }), 'wrong_activity');
});

test('a siege of any other base says that the map does not hang on it', () => {
  const play = march((content) => {
    content.maps.field.enemies.push(foe('raid', 14, 5, { order: { type: 'capture', sites: ['keep'] } }));
    content.maps.field.win = { type: 'battlesFought', min: 9 };
  });
  play.game.map.sites.keep.owner = 'player';
  play.drop('boss', 9.5, 1.5);
  assert.ok(play.until(() => play.seen('siege').length > 0));
  assert.deepEqual([play.seen('siege')[0].siteId, play.seen('siege')[0].losesMap], ['keep', false]);
});

test('a siege is broken when nobody stands there unopposed, and starts again from nothing', () => {
  const play = march(raid);
  play.until(() => play.seen('siege').length > 0);
  play.hours(1.5);
  play.drop('raid', 4.5, 3.5);
  play.squad('raid').order = { type: 'hold' };
  play.squad('raid').home = at(4, 3);
  play.hours(0.1);
  assert.equal(play.game.map.sites.home.siegeTick, null);
  play.drop('raid', 1.5, 3.5);
  play.hours(1.5);
  assert.equal(play.game.map.status, 'running');
  assert.equal(play.seen('siege').length, 2);
});

test('retaking a town gives back exactly the reputation its loss took', () => {
  const play = deployed();
  play.game.map.sites.town = { ...play.game.map.sites.town, owner: 'player', liberated: true };
  play.game.reputation = 1;
  setOwner(play.content, play.game, 'town', 'enemy', 'boss');
  assert.equal(play.game.reputation, 0);
  setOwner(play.content, play.game, 'town', 'player', play.own);
  assert.equal(play.game.reputation, 1);
  assert.deepEqual(sim.drainEvents(play.game).filter((event) => event.type === 'reputation').map(({ cause, siteId }) => [cause, siteId]),
    [['site_lost', 'town'], ['site_retaken', 'town']]);
});

test('misfortune costs only so much reputation on one map', () => {
  const play = march((content) => void (content.maps.field.deadlines = [2, 3, 4, 5].map((day) => ({ day, reputation: -2 }))));
  play.hours(24 * 5);
  assert.equal(play.game.reputation, 47);
  assert.ok(play.seen('reputation').every((event) => event.cause === 'deadline'));
});

test('experience for winning shrinks when the enemy is beneath the unit', () => {
  const gained = (level) => {
    const play = march();
    play.game.units[play.game.leaderId].level = level;
    play.game.units[play.game.leaderId].stats.str = 400;
    play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
    play.drop(play.own, 14, 3.5);
    play.until(() => play.seen('battleEnded').length > 0);
    return play.seen('battleEnded')[0].exp[play.game.leaderId];
  };
  // Alone against one enemy he fells: 30 for winning and 60 for the kill, both on the same scale.
  assert.deepEqual([gained(1), gained(3), gained(6)], [90, 54, 18]);
});

test('the last map leads to the ending its flags earn', () => {
  const play = deployed((content) => void (content.maps.field = { ...content.maps.last, id: 'field' }));
  play.game.units[play.game.leaderId].stats.str = 400;
  play.drop(play.own, 14, 3.5);
  assert.ok(play.until(() => sim.activity(play.game) === 'victory'));
  play.do({ type: 'leaveMap' });
  assert.deepEqual([play.game.ending, play.game.dialogue.sceneId], ['good', 'good_end']);
  play.do({ type: 'dialogueNext' });
  assert.equal(sim.activity(play.game), 'ending');
});

test('a card is spent in battle, once, and a retreat waits for the second round', () => {
  const play = deployed();
  play.drop(play.own, 14, 3.5);
  play.game.cards.push('turn');
  play.game.deck = play.game.deck.filter((id) => id !== 'turn');
  assert.ok(play.until(() => play.game.map.battle));
  assert.equal(play.why({ type: 'retreat' }), 'cannot_retreat');
  assert.equal(play.why({ type: 'playCard', cardId: 'stop' }), 'not_enough_items');
  play.do({ type: 'playCard', cardId: 'turn' });
  assert.deepEqual(play.game.cards, ['fire']);
  assert.equal(play.why({ type: 'playCard', cardId: 'fire' }), 'card_already_played');
  if (!play.until(() => !play.game.map.battle || play.game.map.battle.round > 1) || !play.game.map.battle) return;
  play.do({ type: 'retreat' });
  assert.equal(play.seen('battleEnded')[0].result.reason, 'retreat');
  assert.equal(play.squad(play.own).state, 'pushed');
});
