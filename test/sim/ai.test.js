import assert from 'node:assert/strict';
import { test } from 'node:test';
import { foe, march } from './fixture.js';

const gap = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const post = { x: 7.5, y: 1.5 };
/** A map with one more enemy squad, `band`, and the player's own squad in the field. */
const withBand = (extra, x, y) => {
  const play = march((content) => void content.maps.field.enemies.push(foe('band', 7, 1, extra)));
  if (x === undefined) return play;
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.drop(play.own, x, y);
  return play;
};

test('a holding squad stays, whoever walks by', () => {
  const play = withBand({ order: { type: 'hold' } }, 7.5, 3.5);
  play.hours(5);
  assert.deepEqual([play.squad('band').x, play.squad('band').y], [7.5, 1.5]);
});

test('a guard goes for whoever comes near, and returns when they leave', () => {
  const play = withBand({ order: { type: 'guard', radius: 3 } }, 7.5, 6.5);
  play.hours(3);
  assert.equal(gap(play.squad('band'), post), 0, 'too far away to bother');
  play.drop(play.own, 5.5, 1.5);
  play.hours(1);
  assert.ok(play.events.some((event) => event.type === 'battleStarted') || gap(play.squad('band'), post) > 0);
  play.game.map.deployed[play.own].readyTick = 1e9;
  play.drop(play.own, 1.5, 6.5);
  play.hours(8);
  assert.ok(gap(play.squad('band'), post) < 0.05);
});

test('a patrol walks its round again and again', () => {
  const play = withBand({ order: { type: 'patrol', points: [{ x: 7, y: 1 }, { x: 2, y: 1 }] } });
  let visits = 0;
  let away = false;
  play.until(() => {
    const { x } = play.squad('band');
    if (x < 3) away = true;
    if (away && x > 7) {
      away = false;
      visits++;
    }
    return visits === 2;
  }, 8000);
  assert.equal(visits, 2);
});

test('a capturing squad takes its sites in order', () => {
  const play = withBand({ order: { type: 'capture', sites: ['shrine', 'home'] } });
  play.until(() => play.game.map.status === 'lost');
  assert.deepEqual(play.seen('siteTaken').map((event) => event.siteId), ['shrine', 'home']);
});

test('a hunter comes from afar and prefers the wounded', () => {
  const play = withBand({ order: { type: 'hunt', target: 'nearest' } }, 3.5, 1.5);
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  play.drop(play.second, 12.5, 1.5);
  for (const { unitId } of play.game.squads[play.second].members) play.game.units[unitId].hp = 20;
  play.hours(1.2);
  assert.ok(play.squad('band').x > 7.5, 'the hurt squad is further, but worth more');
});

test('a hunter after the leader finds him anywhere', () => {
  const play = withBand({ order: { type: 'hunt', target: 'leader' } }, 1.5, 7.5);
  assert.ok(play.until(() => play.game.map.battle, 8000));
  assert.equal(play.game.map.contact.left, play.own);
});

test('a battered squad falls back to a site of its own, heals, and goes out again', () => {
  const play = withBand({ order: { type: 'patrol', points: [{ x: 7, y: 1 }, { x: 5, y: 1 }] } });
  const { unitId } = play.game.map.squads.band.members[0];
  const unit = play.game.map.units[unitId];
  unit.hp = 30;
  assert.ok(play.until(() => play.squad('band').siteId === 'town', 4000));
  assert.ok(play.until(() => unit.hp >= 80, 8000));
  assert.ok(play.until(() => play.squad('band').y < 2.5, 4000));
});

test('an enemy squad without its leader runs to its base, reforms once, and stands guard there', () => {
  const extra = { members: [
    { class: 'thug', level: 1, row: 0, col: 1, leader: true }, { class: 'giant', level: 1, row: 1, col: 1 },
  ] };
  const play = withBand(extra, 7.3, 1.5);
  play.game.squads[play.own].tactic = 'leader';
  const [first] = play.game.map.squads.band.members;
  play.game.map.units[first.unitId].hp = 1;
  assert.ok(play.until(() => play.squad('band').routed));
  play.squad(play.own).readyTick = 1e9;
  assert.ok(play.until(() => !play.squad('band').routed, 8000));
  assert.equal(play.squad('band').siteId, 'keep');
  assert.notEqual(play.game.map.squads.band.leaderId, first.unitId);
  assert.equal(play.squad('band').order.type, 'guard');
});

test('wherever a squad stands, even in the lake, it gets out and nothing stalls', () => {
  for (const type of ['patrol', 'guard', 'hunt', 'capture']) {
    const order = { type, points: [{ x: 2, y: 1 }], radius: 20, target: 'nearest', sites: ['shrine'] };
    const play = withBand({ order }, 2.5, 1.5);
    play.game.squads[play.own].members = play.game.squads[play.own].members.slice(0, 1);
    play.squad(play.own).readyTick = 1e9;
    play.drop('band', 11.5, 3.5);
    assert.ok(play.until(() => play.squad('band').x < 5, 8000), type);
  }
});

test('with nothing left to take, a capture squad holds what it has, or else goes back and guards its post', () => {
  const play = withBand({ order: { type: 'capture', sites: ['town'] } }, 1.5, 3.5);
  play.squad(play.own).readyTick = 1e9;
  play.content.rules.map.retakeLimit = 1;
  const { town } = play.game.map.sites;
  Object.assign(town, { owner: 'player', liberated: true, retaken: 1 });
  play.drop('band', 4.5, 6.5);
  play.squad('band').home = { x: 12.5, y: 7.5 };
  assert.ok(play.until(() => play.squad('band').state === 'idle' && play.squad('band').x > 12, 6000), 'it leaves the town alone');
  play.drop(play.own, 9.5, 7.5);
  play.hours(1.5);
  assert.ok(play.squad('band').x < 12, 'and drives off whoever comes near');
  play.drop(play.own, 1.5, 3.5);
  town.owner = 'enemy';
  assert.ok(play.until(() => play.squad('band').siteId === 'town', 6000), 'a town of its own is worth holding');
});
