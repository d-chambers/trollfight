// What happens when squads meet, and after: docs/GDD.md section 6.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { applyEffects } from '../../src/sim/script.js';
import { foe, march } from './fixture.js';
import { checkState } from './random.js';

const at = (x, y) => ({ x: x + 0.5, y: y + 0.5 });
const gap = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** Slow walkers, so that a chase can catch them. */
const mud = (content) => void (content.terrain.plain.speed.heavy = 40);
const giants = { members: [{ class: 'giant', level: 1, row: 0, col: 1, leader: true }] };
const ogres = { members: [0, 1, 2].map((col) => ({ class: 'thug', level: 9, row: 0, col, leader: col === 1 })) };
/** The player's own squad facing one more enemy squad, `band`, on the map. */
function facing(extra, own, change = () => {}) {
  const play = march((content) => {
    content.maps.field.enemies.push(foe('band', 7, 1, extra));
    change(content);
  });
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.drop(play.own, own.x, own.y);
  return play;
}
const fights = (play) => play.seen('battleStarted').length;
/** Plays on until the battle now due, or running, is over. */
function finish(play) {
  const before = play.seen('battleEnded').length;
  assert.ok(play.until(() => play.seen('battleEnded').length > before));
  return play.seen('battleEnded').at(-1).result.winner;
}

test('squads never pass through each other, whatever they are doing', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const play = facing({ order: { type: 'hunt', target: 'nearest' } }, at(2, 1));
    play.game.rng.s = seed;
    play.do({ type: 'move', squadId: play.own, to: at(14, 1) });
    let ahead = play.squad(play.own).x < play.squad('band').x;
    play.until(() => {
      const [own, band] = [play.squad(play.own), play.squad('band')];
      if (!own || !band || own.routed || own.state === 'pushed') return true;
      assert.ok(gap(own, band) > 0.5, 'on top of each other');
      if (Math.abs(own.y - band.y) < 0.5) assert.equal(own.x < band.x, ahead, 'they changed places');
      else ahead = own.x < band.x;
      return false;
    }, 6000);
    assert.ok(fights(play) > 0);
  }
});

test('chasing a squad just beaten brings on another fight as soon as it stops sliding', () => {
  const play = facing(giants, at(5, 1), mud);
  play.do({ type: 'pursue', squadId: play.own, targetId: 'band' });
  assert.equal(finish(play), 'left');
  assert.equal(play.squad(play.own).pursuing, 'band');
  assert.ok(play.until(() => fights(play) === 2, 600), 'the pursuit goes on');
  assert.notEqual(play.squad('band').state, 'pushed');
});

test('two squads that stand still in reach wait a moment, then fight', () => {
  const play = facing({ order: { type: 'hold' } }, at(5, 5));
  play.squad('band').readyTick = 100;
  play.drop(play.own, 7.5, 2.2);
  play.hours(0.45);
  assert.equal(fights(play), 0);
  play.until(() => fights(play) > 0, 50);
  assert.equal(fights(play), 1);
});

test('a stranger must wait for a squad to recover, and stands in front of it meanwhile', () => {
  const play = facing({ order: { type: 'hold' } }, at(5, 1));
  Object.assign(play.squad('band'), { readyTick: 1e6, lastFoe: 'somebody' });
  play.do({ type: 'move', squadId: play.own, to: at(9, 1) });
  play.hours(3);
  assert.equal(fights(play), 0);
  assert.ok(play.squad(play.own).x < 7, 'not through it');
  assert.equal(play.squad(play.own).state, 'moving');
  play.squad('band').readyTick = 0;
  assert.ok(play.until(() => fights(play) > 0, 10));
});

test('a slide stops short of another opponent', () => {
  const play = facing(ogres, at(5, 5), (content) => void content.maps.field.enemies.push(foe('wall', 5, 1)));
  play.drop(play.own, 7, 1.5);
  assert.equal(finish(play), 'right');
  play.until(() => play.squad(play.own)?.state !== 'pushed');
  if (play.squad(play.own)) assert.ok(gap(play.squad(play.own), play.squad('wall')) >= 0.6);
});

test('the player hears when a squad pushed back takes orders again', () => {
  const play = facing(ogres, { x: 7, y: 1.5 });
  play.game.units[play.game.leaderId].stats.hp = play.game.units[play.game.leaderId].hp = 5000;
  assert.equal(finish(play), 'right');
  assert.equal(play.why({ type: 'move', squadId: play.own, to: at(1, 1) }), 'squad_busy');
  assert.ok(play.until(() => play.seen('ready').length > 0));
  assert.deepEqual(play.seen('ready'), [{ type: 'ready', squadId: play.own }]);
  assert.equal(play.why({ type: 'move', squadId: play.own, to: at(1, 1) }), null);
});

test('a beaten squad cannot take a town for three hours', () => {
  const play = facing({ order: { type: 'capture', sites: ['shrine'] } }, at(8, 6), (content) => void (content.rules.map.holdHours = 0));
  play.squad('band').captureTick = play.game.map.tick + 600;
  play.drop('band', 4.5, 0.5);
  play.squad('band').order = { type: 'hold' };
  play.squad('band').home = at(4, 0);
  play.hours(1);
  assert.equal(play.game.map.sites.shrine.owner, 'player');
  play.drop('band', 4.5, 0.5);
  play.squad('band').captureTick = 0;
  play.step();
  play.hours(0.1);
  assert.equal(play.game.map.sites.shrine.owner, 'enemy');
});

test('a beaten squad goes to a site of its own to rest, an empty one if it can', () => {
  const play = facing({ ...giants, order: { type: 'hold' } }, { x: 7, y: 1.5 }, (content) => {
    content.maps.field.sites.push({ id: 'fort', name: 'Fort', type: 'town', x: 12, y: 0, owner: 'enemy', alignment: 50 });
  });
  assert.equal(finish(play), 'left');
  play.drop(play.own, 1.5, 3.5);
  play.hours(2.8);
  assert.equal(play.squad('band').siteId, 'fort');
  play.hours(16);
  assert.ok(gap(play.squad('band'), at(7, 1)) < 3, 'rested, it goes back to its post');
});

test('the second lost battle breaks a squad for good, and pays its spoils', () => {
  const play = facing({ ...giants, gold: 33 }, at(5, 1), mud);
  play.do({ type: 'pursue', squadId: play.own, targetId: 'band' });
  assert.equal(finish(play), 'left');
  assert.equal(play.squad('band').losses, 1);
  const { gold } = play.game;
  play.game.units[play.game.leaderId].stats.str = 60;
  assert.equal(finish(play), 'left');
  assert.equal(play.squad('band'), undefined);
  assert.ok(play.game.map.defeated.includes('band'));
  assert.equal(play.game.gold, gold + 33);
  play.step();
  assert.deepEqual(play.seen('pursuitEnded'), [{ type: 'pursuitEnded', squadId: play.own, targetId: 'band', reason: 'gone' }]);
});

test('pursuit follows a moving squad, and is refused or ended when it makes no sense', () => {
  const play = facing({ order: { type: 'patrol', points: [{ x: 7, y: 7 }, { x: 14, y: 7 }] } }, at(5, 1));
  const chase = (targetId) => play.why({ type: 'pursue', squadId: play.own, targetId });
  assert.deepEqual([chase('nobody'), chase(play.own), chase('band')], ['not_found', 'bad_value', null]);
  assert.ok(sim.previewPath(play.content, play.game, play.own, 'band').hours > 0);
  play.do({ type: 'pursue', squadId: play.own, targetId: 'band' });
  assert.ok(play.until(() => fights(play) === 1, 6000));
  assert.equal(play.seen('arrived').filter((event) => event.squadId === play.own).length, 0);
  const lake = facing({ order: { type: 'hold' } }, at(5, 1));
  lake.do({ type: 'pursue', squadId: lake.own, targetId: 'band' });
  lake.drop('band', 11.5, 3.5);
  lake.squad('band').home = at(11, 3);
  lake.hours(0.2);
  assert.equal(lake.seen('pursuitEnded')[0].reason, 'unreachable');
  assert.deepEqual([lake.squad(lake.own).pursuing, lake.squad(lake.own).state], [null, 'idle']);
});

test('a new order ends a pursuit', () => {
  for (const command of [{ type: 'stop' }, { type: 'move', to: at(2, 2) }]) {
    const play = facing({}, at(4, 1));
    play.do({ type: 'pursue', squadId: play.own, targetId: 'band' });
    play.do({ ...command, squadId: play.own });
    assert.equal(play.squad(play.own).pursuing, null);
  }
});

test('a site does not change hands twice within two hours, and a brief loss costs no reputation', () => {
  const play = facing({ order: { type: 'hold' } }, at(4, 6));
  play.hours(0.1);
  assert.equal(play.game.map.sites.town.owner, 'player');
  const { reputation } = play.game;
  play.drop(play.own, 1.5, 3.5);
  play.squad('band').home = at(4, 6);
  play.drop('band', 4.5, 6.5);
  play.hours(1.5);
  assert.equal(play.game.map.sites.town.owner, 'player');
  play.hours(0.6);
  assert.equal(play.game.map.sites.town.owner, 'enemy');
  assert.equal(play.game.reputation, reputation);
});

test('with its base taken, the enemy gets no reinforcements and does not heal; a commander never does', () => {
  const play = facing({ order: { type: 'hold' } }, at(5, 5), (content) => void content.maps.field.enemies.push(
    foe('late', 7, 6, { when: { type: 'time', hour: 9 } }),
  ));
  const hurt = (squadId) => {
    const unit = play.game.map.units[play.game.map.squads[squadId].members[0].unitId];
    unit.hp = 50;
    return unit;
  };
  const [band, boss] = [hurt('band'), hurt('boss')];
  play.hours(0.5);
  assert.ok(band.hp > 50);
  assert.equal(boss.hp, 50);
  play.drop('boss', 14.5, 6.5);
  play.squad('boss').home = at(14, 6);
  play.drop(play.own, 14.5, 3.5);
  play.hours(0.1);
  assert.deepEqual(play.seen('stronghold'), [{ type: 'stronghold', siteId: 'keep' }]);
  const { hp } = band;
  play.hours(2);
  assert.equal(band.hp, hp);
  assert.equal(play.squad('late'), undefined);
  play.game.map.sites.keep.owner = 'enemy';
  play.drop(play.own, 1.5, 3.5);
  play.hours(0.1);
  assert.ok(play.squad('late'), 'those held up come when the enemy has it back');
});

test('a commander speaks before the first blow, and the fight follows, also after a save and load', () => {
  const talking = () => {
    const play = facing({ order: { type: 'hold' } }, { x: 14, y: 3.5 }, (content) => {
      content.story.scenes.speech = { id: 'speech', start: 'a', nodes: { a: { lines: [{ speaker: null, text: 'So.' }, { speaker: null, text: 'You came.' }] } } };
      content.maps.field.events = [
        { id: 'speech', once: true, when: { type: 'inBattle', squadId: 'boss' }, effects: [{ type: 'dialogue', sceneId: 'speech' }] },
        { id: 'other', once: true, when: { type: 'inBattle', squadId: 'band' }, effects: [{ type: 'flag', flag: 'wrong', value: true }] },
      ];
    });
    assert.ok(play.until(() => sim.activity(play.game) === 'dialogue'));
    return play;
  };
  const play = talking();
  assert.deepEqual([play.game.map.battle.turns, play.game.map.contact.right, play.game.flags], [0, 'boss', {}]);
  assert.equal(play.step(), false, 'nobody strikes while he speaks');
  play.do({ type: 'dialogueNext' });
  const loaded = JSON.parse(JSON.stringify(play.game));
  assert.deepEqual(sim.validateGame(play.content, loaded), []);
  sim.issue(play.content, loaded, { type: 'dialogueNext' });
  assert.equal(sim.activity(loaded), 'battle');
  sim.step(play.content, loaded);
  assert.equal(loaded.map.battle.turns, 1);
});

/** Has the battle just begun end at once, with these units felled and these raised again. */
function settle(play, winner, felled, raised = []) {
  const { battle } = play.game.map;
  for (const id of felled) {
    battle.log.push({ type: 'death', unitId: id, killer: null });
    battle.fighters[id].hp = raised.includes(id) ? 10 : 0;
  }
  battle.damage = { left: winner === 'left' ? 9 : 0, right: winner === 'left' ? 0 : 9 };
  for (const fighter of Object.values(battle.fighters)) fighter.actionsLeft = 0;
  battle.round = 99;
  battle.order = [Object.keys(battle.fighters).find((id) => battle.fighters[id].hp > 0)];
  battle.fighters[battle.order[0]].statuses = [{ status: 'stun', rounds: 1 }];
  play.step();
}
const three = { members: [0, 1, 2].map((col) => ({ class: 'thug', level: 1, row: 0, col, leader: col === 0 })) };

const newLeader = (play) => play.seen('leaderChanged').map(({ unitId, formerId }) => [unitId, formerId]);
/** The player's squad of three, with three points of charisma between one and the next, fighting `band`. */
function trio(extra = three) {
  const play = facing(extra, { x: 7, y: 1.5 });
  const members = play.game.squads[play.own].members;
  members.splice(0, 3, ...members.filter(({ unitId }) => unitId === play.game.squads[play.own].leaderId));
  for (const [index, kind] of ['pal', 'mage'].entries()) {
    const { id } = play.unit(kind);
    for (const squad of Object.values(play.game.squads)) if (squad.id !== play.own) delete play.game.squads[squad.id];
    members.push({ unitId: id, row: 1, col: index });
    play.unit(kind).charisma = 40 + index * 30;
  }
  assert.ok(play.until(() => play.game.map.battle));
  return { play, chief: members[0].unitId, pal: members[1].unitId, mage: members[2].unitId };
}

test('after a win with a fallen leader the best of the others takes over, and the squad keeps its orders', () => {
  const { play, chief, mage } = trio();
  Object.assign(play.squad(play.own), { state: 'moving', path: [at(2, 1)] });
  settle(play, 'left', [chief]);
  const squad = play.squad(play.own);
  assert.deepEqual([squad.routed, squad.state, squad.losses], [false, 'moving', 0]);
  assert.equal(play.game.squads[play.own].leaderId, mage);
  assert.deepEqual(play.seen('leaderChanged'), [{ type: 'leaderChanged', squadId: play.own, side: 'player', unitId: mage, formerId: chief }]);
  play.do({ type: 'move', squadId: play.own, to: at(3, 3) });
  checkState(play.content, play.game);
});

test('after a defeat with a fallen leader the squad falls back like any other', () => {
  const { play, chief } = trio();
  settle(play, 'right', [chief]);
  assert.deepEqual([play.squad(play.own).routed, play.squad(play.own).state], [false, 'pushed']);
  assert.ok(play.until(() => play.squad(play.own).state === 'idle'));
  assert.equal(play.why({ type: 'move', squadId: play.own, to: at(3, 3) }), null);
});

test('a leader raised in the same battle still leads', () => {
  const { play, chief } = trio();
  settle(play, 'left', [chief], [chief]);
  assert.equal(play.game.squads[play.own].leaderId, chief);
  assert.deepEqual([play.squad(play.own).routed, newLeader(play)], [false, []]);
});

function raise(play, unitId) {
  play.game.items.feast = 1;
  play.do({ type: 'useItem', itemId: 'feast', unitId });
}

test('a revived leader takes the lead back, unless the player has chosen another', () => {
  const { play, chief, pal, mage } = trio();
  settle(play, 'left', [chief]);
  raise(play, chief);
  assert.equal(play.game.squads[play.own].leaderId, chief);
  assert.deepEqual(newLeader(play), [[mage, chief], [chief, mage]]);

  const other = trio();
  settle(other.play, 'left', [other.chief]);
  other.play.drop(other.play.own, 1.5, 3.5);
  other.play.do({ type: 'recall', squadId: other.play.own });
  assert.equal(other.play.seen('recalled')[0].reason, 'ordered');
  other.play.do({ type: 'setLeader', squadId: other.play.own, unitId: other.pal });
  raise(other.play, other.chief);
  assert.equal(other.play.game.squads[other.play.own].leaderId, other.pal);
});

test('only a squad with nobody left who can lead goes home, and reviving anyone who can ends that', () => {
  const { play, chief, pal, mage } = trio();
  play.content.classes.mage.canLead = false;
  settle(play, 'left', [chief, pal]);
  assert.deepEqual([play.squad(play.own).routed, newLeader(play)], [true, []]);
  assert.equal(play.why({ type: 'move', squadId: play.own, to: at(3, 3) }), 'squad_busy');
  assert.ok(play.game.units[mage].hp > 0);
  play.step();
  assert.equal(play.squad(play.own).state, 'moving');
  raise(play, pal);
  assert.deepEqual([play.squad(play.own).routed, play.squad(play.own).state], [false, 'idle']);
  assert.deepEqual(play.seen('rallied'), [{ type: 'rallied', squadId: play.own }]);
  assert.equal(play.game.squads[play.own].leaderId, pal);
  play.do({ type: 'move', squadId: play.own, to: at(3, 3) });
  raise(play, chief);
  assert.equal(play.game.squads[play.own].leaderId, chief, 'the first leader is back');

  const alone = trio();
  alone.play.content.classes.mage.canLead = false;
  settle(alone.play, 'left', [alone.chief, alone.pal]);
  assert.ok(alone.play.until(() => !alone.play.squad(alone.play.own)));
  assert.deepEqual(alone.play.seen('recalled'), [{ type: 'recalled', squadId: alone.play.own, reason: 'no_leader' }]);
});

test('an enemy squad follows nobody but its leader: without him it goes home and counts one defeat, even after a win', () => {
  for (const winner of ['left', 'right']) {
    const { play } = trio();
    const { leaderId } = play.game.map.squads.band;
    settle(play, winner, [leaderId]);
    assert.deepEqual([play.squad('band').routed, play.squad('band').losses], [true, 1]);
    assert.deepEqual([play.game.map.squads.band.leaderId, newLeader(play)], [leaderId, []]);
  }
  const { play } = trio();
  const { leaderId } = play.game.map.squads.band;
  settle(play, 'right', [leaderId], [leaderId]);
  assert.deepEqual([play.squad('band').routed, play.squad('band').losses], [false, 0], 'raised in time');
});

test('whoever leaves the map says why, and so does the battle that did it', () => {
  const end = (extra, winner, felled, change = () => {}) => {
    const { play } = trio(extra);
    change(play);
    settle(play, winner, felled(play));
    const lost = play.seen('squadLost').map(({ squadId, side, name, reason }) => [squadId, side, name, reason]);
    return { play, lost, gone: play.seen('battleEnded')[0].gone };
  };
  const everyone = (play) => play.game.map.squads.band.members.map(({ unitId }) => unitId);
  const wiped = end(three, 'left', everyone);
  assert.deepEqual([wiped.lost, wiped.gone], [[['band', 'enemy', 'band', 'wiped_out']], { left: null, right: 'wiped_out' }]);
  const broke = end(three, 'left', () => [], (play) => void (play.squad('band').losses = 1));
  assert.deepEqual([broke.lost, broke.gone], [[['band', 'enemy', 'band', 'broke']], { left: null, right: 'broke' }]);
  const boss = end(three, 'right', (play) => [play.game.map.squads.band.leaderId], (play) => {
    play.content.maps.field.enemies.find((enemy) => enemy.id === 'band').boss = true;
  });
  assert.deepEqual([boss.lost, boss.gone], [[['band', 'enemy', 'band', 'commander_fell']], { left: null, right: 'commander_fell' }]);
  const stays = end(three, 'left', () => []);
  assert.deepEqual([stays.lost, stays.gone], [[], { left: null, right: null }]);
  const ours = end(three, 'right', (play) => play.game.squads[play.own].members.map(({ unitId }) => unitId));
  assert.deepEqual(ours.gone, { left: 'wiped_out', right: null });
  assert.deepEqual(ours.lost, [[ours.play.own, 'player', ours.play.game.squads[ours.play.own].name, 'wiped_out']]);
});

test('a squad whose flier fell takes the way round, or stops and says so', () => {
  /** After a won battle beside the lake, on the way to `to`, in which the squad lost what carried it. */
  const strand = (to) => {
    const play = facing({ order: { type: 'hold' } }, { x: 8.6, y: 3.5 }, (content) => void (content.classes.hearthlord.move = 'air'));
    Object.assign(play.squad('band'), { x: 9.3, y: 3.5 });
    play.do({ type: 'move', squadId: play.own, to });
    assert.ok(play.until(() => play.game.map.battle, 100));
    play.content.classes.hearthlord.move = 'foot';
    settle(play, 'left', []);
    return play;
  };
  const stuck = strand({ x: 11.5, y: 3.5 });
  assert.deepEqual([stuck.squad(stuck.own).state, stuck.squad(stuck.own).path], ['idle', []]);
  assert.deepEqual(stuck.seen('routeLost'), [{ type: 'routeLost', squadId: stuck.own }]);

  const to = { x: 14.5, y: 5.5 };
  const play = strand(to);
  const squad = play.squad(play.own);
  assert.equal(play.seen('routeLost').length, 0);
  play.drop('band', 1.5, 7.5);
  play.until(() => {
    assert.ok(!(squad.x >= 10 && squad.x < 13 && squad.y >= 2 && squad.y < 5), 'in the lake');
    return squad.state === 'idle';
  });
  assert.ok(gap(squad, to) < 0.1);
});

/** One of the player's squads in battle with `band`, and another beside `next`, about to fight as well. */
function between(change = () => {}) {
  const play = facing(three, { x: 7, y: 1.5 }, (content) => {
    content.maps.field.enemies.push(foe('next', 7, 6, three));
    change(content);
  });
  play.do({ type: 'deploy', squadId: play.second, siteId: 'home' });
  assert.ok(play.until(() => play.game.map.battle));
  play.drop(play.second, 7, 6.5);
  return play;
}

test('a second battle on the same tick starts after the first one is over', () => {
  const play = between();
  settle(play, 'left', []);
  assert.deepEqual([play.game.map.contact.left, play.game.map.contact.right], [play.second, 'next']);
  const events = play.events.map((event) => event.type);
  assert.ok(events.lastIndexOf('battleStarted') > events.lastIndexOf('battleEnded'), 'the first is over before the second begins');
  checkState(play.content, play.game);
  assert.equal(finish(play) !== undefined, true);
});

test('no second battle starts with a squad that is gone, or on a map that is over', () => {
  const won = between((content) => void (content.maps.field.win = { type: 'battlesFought', min: 1 }));
  settle(won, 'left', []);
  assert.deepEqual([won.game.map.battle, won.game.map.status], [null, 'won']);
  const removed = between((content) => void (content.maps.field.events = [
    { id: 'gone', once: true, when: { type: 'battlesFought', min: 1 }, effects: [{ type: 'removeSquad', squadId: 'next' }] },
  ]));
  settle(removed, 'left', []);
  assert.deepEqual([removed.game.map.battle, removed.squad('next')], [null, undefined]);
  assert.deepEqual(removed.seen('squadLost'), [{ type: 'squadLost', squadId: 'next', side: 'enemy', name: 'next', reason: 'story' }]);
});

test('a squad that has just fought gets its time for orders, even on the move; then whoever still touches it fights', () => {
  const play = facing(three, { x: 7, y: 1.5 }, (content) => void content.maps.field.enemies.push(foe('next', 6, 1, three)));
  play.squad('next').readyTick = 1e6;
  assert.ok(play.until(() => play.game.map.battle));
  play.squad('next').readyTick = 0;
  play.squad(play.own).pursuing = 'next';
  settle(play, 'left', []);
  const { tick } = play.game.map;
  assert.equal(play.squad(play.own).pursuing, 'next', 'its orders stand');
  assert.ok(play.until(() => play.game.map.battle, 1000));
  assert.equal(play.game.map.contact.right, 'next');
  const waited = play.game.map.tick - tick;
  assert.ok(waited >= 50 && waited <= 55, `${waited} ticks`);
});

test('a squad with its rest still ahead holds a town, and cannot take one from under the enemy', () => {
  for (const side of ['player', 'enemy']) {
    const play = facing({ order: { type: 'hold' } }, at(2, 1));
    const [holder, taker] = side === 'player' ? [play.own, 'band'] : ['band', play.own];
    play.game.map.sites.town.owner = side;
    play.drop(holder, 4.5, 6.5);
    play.drop(taker, 4.8, 6.5);
    play.squad(holder).readyTick = 1e6;
    play.hours(1);
    assert.equal(play.game.map.sites.town.owner, side);
    play.squad(holder).readyTick = 0;
    assert.ok(play.until(() => play.game.map.battle, 10), 'the fight comes');
  }
});

test('checking a move or a pursuit tells the way and the hours, as the preview does', () => {
  const play = facing({ order: { type: 'hold' } }, at(2, 1));
  const look = (command) => sim.check(play.content, play.game, { squadId: play.own, ...command });
  const preview = (to) => sim.previewPath(play.content, play.game, play.own, to);
  assert.deepEqual(look({ type: 'move', to: at(6, 6) }), { ok: true, ...preview(at(6, 6)) });
  assert.deepEqual(look({ type: 'pursue', targetId: 'band' }), { ok: true, ...preview('band') });
  assert.deepEqual(look({ type: 'move', to: at(11, 3) }), { ok: false, reason: 'unreachable' });
  play.do({ type: 'move', squadId: play.own, to: at(2, 5) });
  const longer = look({ type: 'move', to: at(6, 5), append: true });
  assert.deepEqual(longer.path, [at(2, 5), at(6, 5)]);
  const start = play.game.map.tick;
  play.do({ type: 'move', squadId: play.own, to: at(6, 5), append: true });
  assert.ok(play.until(() => play.squad(play.own).state === 'idle'));
  assert.ok(Math.abs((play.game.map.tick - start) / 200 - longer.hours) < 0.1);
});

/** `band` alone in the player's town, which it wants. */
function raided(change = () => {}) {
  const play = facing({ order: { type: 'capture', sites: ['town'] } }, at(1, 3), change);
  play.squad(play.own).readyTick = 1e9;
  Object.assign(play.game.map.sites.town, { owner: 'player', liberated: true });
  play.drop('band', 4.5, 6.5);
  return play;
}

test('a freed town holds out for some hours, and one that was lost and freed again stays free', () => {
  const play = raided((content) => Object.assign(content.rules.map, { holdHours: 3, retakeLimit: 1 }));
  const { town } = play.game.map.sites;
  play.hours(2.5);
  assert.deepEqual(play.seen('siege'), [{ type: 'siege', siteId: 'town', squadId: 'band', losesMap: false }]);
  assert.equal(town.owner, 'player');
  play.hours(0.6);
  assert.deepEqual([town.owner, town.retaken], ['enemy', 1]);
  Object.assign(town, { owner: 'player' });
  play.hours(10);
  assert.deepEqual([town.owner, town.retaken, play.seen('siege').length], ['player', 1, 1]);
});

test('somebody who comes in time saves a town, and the hours start again', () => {
  const play = raided((content) => Object.assign(content.rules.map, { holdHours: 3, retakeLimit: 1 }));
  play.hours(2);
  play.drop(play.own, 4.8, 6.5);
  play.hours(0.1);
  assert.equal(play.game.map.sites.town.siegeTick, null);
  play.drop(play.own, 1.5, 3.5);
  play.hours(2.5);
  assert.equal(play.game.map.sites.town.owner, 'player');
});

test('a beaten enemy squad does not heal', () => {
  const play = facing({ order: { type: 'hold' } }, at(1, 3));
  const [{ unitId }] = play.game.map.squads.band.members;
  const unit = play.game.map.units[unitId];
  unit.hp = 40;
  play.hours(2);
  assert.ok(unit.hp > 40);
  const { hp } = unit;
  play.squad('band').losses = 1;
  play.hours(2);
  assert.equal(unit.hp, hp);
});

/** The player's squad sent after `band`, which stands in the enemy's town. */
function storming(change) {
  const play = facing({ order: { type: 'hold' } }, at(1, 6), change);
  play.drop('band', 4.5, 6.5);
  play.squad('band').home = at(4, 6);
  play.do({ type: 'pursue', squadId: play.own, targetId: 'band' });
  return play;
}
const remove = (play, ...ids) => applyEffects(play.content, play.game, ids.map((squadId) => ({ type: 'removeSquad', squadId })));
const holds = (play) => play.squad(play.own).siteId === 'town' && play.squad(play.own).state === 'idle' && play.game.map.sites.town.owner === 'player';

test('a squad sent after the garrison of a town takes the town once they are beaten, also after a save and load', () => {
  const play = storming();
  assert.equal(play.squad(play.own).takes, 'town');
  Object.assign(play.game, JSON.parse(JSON.stringify(play.game)));
  assert.deepEqual(sim.validateGame(play.content, play.game), []);
  assert.ok(play.until(() => play.game.map.battle));
  settle(play, 'left', play.game.map.squads.band.members.map(({ unitId }) => unitId));
  assert.ok(play.until(() => holds(play), 1000));
  assert.deepEqual(play.seen('pursuitEnded'), [{ type: 'pursuitEnded', squadId: play.own, targetId: 'band', reason: 'gone', takes: 'town' }]);
  assert.equal(play.seen('arrived').at(-1).siteId, 'town');
  assert.ok(!('takes' in play.squad(play.own)));
});

test('it goes on into the town too when somebody else finishes the garrison, and stops there if the town is ours by then', () => {
  for (const owner of ['enemy', 'player']) {
    const play = storming();
    play.hours(0.2);
    remove(play, 'band');
    play.game.map.sites.town.owner = owner;
    assert.ok(play.until(() => holds(play), 1000), owner);
    play.hours(1);
    assert.ok(holds(play));
  }
});

test('it goes back for a town the enemy has retaken meanwhile', () => {
  const play = storming();
  play.game.map.sites.town.owner = 'player';
  play.hours(0.2);
  Object.assign(play.game.map.sites.town, { owner: 'enemy', retaken: 1 });
  remove(play, 'band');
  assert.ok(play.until(() => holds(play), 1000));
});

test('a garrison that leaves its town is followed first, and the town comes after', () => {
  const play = storming();
  play.squad(play.own).readyTick = play.squad('band').readyTick = 1e9;
  play.squad('band').home = at(9, 6);
  assert.ok(play.until(() => play.squad('band').x > 9 && play.squad(play.own).x > 7, 3000), 'on its heels, past the town');
  assert.equal(play.squad(play.own).pursuing, 'band');
  remove(play, 'band');
  assert.ok(play.until(() => holds(play), 3000));
});

test('a new order, or a defeat, ends the errand to the town', () => {
  for (const order of [{ type: 'move', to: at(1, 1) }, { type: 'stop' }, { type: 'pursue', targetId: 'far' }]) {
    const play = storming((content) => void content.maps.field.enemies.push(foe('far', 7, 1)));
    play.do({ ...order, squadId: play.own });
    assert.ok(!('takes' in play.squad(play.own)), order.type);
    remove(play, 'band', 'far');
    play.hours(4);
    assert.equal(play.game.map.sites.town.owner, 'enemy', order.type);
  }
  const beaten = storming();
  assert.ok(beaten.until(() => beaten.game.map.battle));
  settle(beaten, 'right', []);
  assert.ok(!('takes' in beaten.squad(beaten.own)));
});

test('only an enemy at rest in a place that is not ours brings the place along', () => {
  const takes = (change) => {
    const play = facing({ order: { type: 'hold' } }, at(1, 6));
    play.drop('band', 4.5, 6.5);
    change(play);
    return sim.check(play.content, play.game, { type: 'pursue', squadId: play.own, targetId: 'band' }).takes;
  };
  assert.equal(takes(() => {}), 'town');
  assert.equal(takes((play) => void (play.game.map.sites.town.owner = 'neutral')), 'town');
  assert.equal(takes((play) => void (play.game.map.sites.town.owner = 'player')), undefined);
  assert.equal(takes((play) => Object.assign(play.squad('band'), { state: 'moving', path: [at(7, 6)] })), undefined);
  assert.equal(takes((play) => play.drop('band', 7.5, 6.5)), undefined);
});
