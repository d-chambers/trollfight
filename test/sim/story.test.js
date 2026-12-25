import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { applyEffects, test as holds } from '../../src/sim/script.js';
import { camp, foe, march, world } from './fixture.js';

const line = (text) => [{ speaker: null, text }];
const effects = (play, list, cause) => applyEffects(play.content, play.game, list, cause);
/** A map that starts a scene, `talk`, as soon as it begins. */
const scene = (nodes) => march((content) => {
  content.story.scenes.talk = { id: 'talk', start: 'a', nodes };
  content.maps.field.intro = 'talk';
});

test('a scene walks lines, choices and branches, with effects on the way', () => {
  const play = scene({
    a: { lines: [...line('one'), ...line('two')], effects: [{ type: 'gold', amount: 5 }], choices: [
      { id: 'pay', text: 'Pay {leader}', effects: [{ type: 'gold', amount: -100 }], next: 'b' },
      { id: 'hidden', text: 'No', when: { type: 'gold', min: 99999 } },
    ] },
    b: { lines: line('three'), branches: [{ when: { type: 'gold', min: 5000 }, next: 'a' }, { when: { type: 'always' }, next: 'c' }], next: 'a' },
    c: { lines: line('four') },
  });
  const view = () => sim.dialogueView(play.content, play.game);
  assert.deepEqual([view().line.text, view().choices, play.game.gold], ['one', [], 1005]);
  assert.equal(play.why({ type: 'dialogueChoose', choiceId: 'pay' }), 'bad_value');
  play.do({ type: 'dialogueNext' });
  play.do({ type: 'dialogueNext' });
  assert.deepEqual([view().line.text, view().choices], ['two', [{ id: 'pay', text: 'Pay Bo' }]]);
  assert.equal(play.why({ type: 'dialogueNext' }), 'bad_value');
  assert.equal(play.why({ type: 'dialogueChoose', choiceId: 'hidden' }), 'not_found');
  play.do({ type: 'dialogueChoose', choiceId: 'pay' });
  assert.deepEqual([view().line.text, play.game.gold], ['three', 905]);
  play.do({ type: 'dialogueNext' });
  assert.equal(view().line.text, 'four');
  play.do({ type: 'dialogueNext' });
  assert.equal(view(), null);
  assert.equal(sim.activity(play.game), 'march');
});

test('time stands still while people talk', () => {
  const play = scene({ a: { lines: line('hush') } });
  assert.equal(play.step(), false);
  assert.equal(play.game.map.tick, 0);
});

test('events fire when their condition becomes true: once, or each time', () => {
  const near = { type: 'squadNear', siteId: 'town', radius: 1 };
  const play = march((content) => void (content.maps.field.events = [
    { id: 'single', when: near, once: true, effects: [{ type: 'addFlag', flag: 'single', amount: 1 }] },
    { id: 'each', when: near, effects: [{ type: 'addFlag', flag: 'each', amount: 1 }] },
  ]));
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  for (let i = 0; i < 2; i++) {
    play.drop(play.own, 4.5, 6.5);
    play.step();
    play.step();
    play.drop(play.own, 1.5, 6.5);
    play.step();
  }
  assert.deepEqual(play.game.flags, { single: 1, each: 2 });
});

test('reinforcements come when called, never twice, and wait for the player to step aside', () => {
  const play = march((content) => void content.maps.field.enemies.push(foe('late', 7, 1, { when: { type: 'time', hour: 9 } })));
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.drop(play.own, 7.5, 1.5);
  play.hours(1.5);
  assert.equal(play.squad('late'), undefined);
  play.drop(play.own, 1.5, 3.5);
  play.step();
  assert.ok(play.squad('late'));
  effects(play, [{ type: 'removeSquad', squadId: 'late' }]);
  play.hours(0.1);
  assert.equal(play.squad('late'), undefined);
  assert.ok(holds(play.content, play.game, { type: 'squadDefeated', squadId: 'late' }));
});

test('a new order reaches a squad that is being pushed, and does not strand it', () => {
  const play = march((content) => void content.maps.field.enemies.push(foe('band', 7, 1)));
  Object.assign(play.squad('band'), { state: 'pushed', path: [{ x: 9.5, y: 1.5 }] });
  effects(play, [{ type: 'order', squadId: 'band', order: { type: 'patrol', points: [{ x: 7, y: 6 }] } }]);
  assert.ok(play.until(() => Math.abs(play.squad('band').y - 6.5) < 0.05, 3000));
});

test('effects change the army and the war chest', () => {
  const play = camp();
  effects(play, [
    { type: 'recruit', characterId: 'friend' }, { type: 'recruit', characterId: 'friend' }, { type: 'recruitClass', class: 'giant', level: 4 },
    { type: 'gold', amount: -99999 }, { type: 'reputation', amount: 500 }, { type: 'item', itemId: 'soup', count: -50 },
    { type: 'card', cardId: 'stop' }, { type: 'flag', flag: 'x', value: 3 },
    { type: 'unit', scope: 'leader', change: { stats: { str: 4 }, exp: 250, alignment: 900 } },
  ]);
  const { game } = play;
  assert.equal(Object.values(game.units).filter((unit) => unit.character === 'friend').length, 1);
  assert.equal(play.unit('giant').level, 4);
  assert.deepEqual([game.gold, game.reputation, game.items.soup], [0, 100, undefined]);
  assert.deepEqual([game.cards, game.deck], [['fire', 'stop'], ['turn']]);
  const leader = game.units[game.leaderId];
  assert.deepEqual([leader.level, leader.exp, leader.alignment], [5, 50, 100]);
  effects(play, [{ type: 'leave', characterId: 'friend' }]);
  assert.equal(play.unit('friend'), undefined);
  assert.ok(holds(play.content, game, { type: 'flag', flag: 'x', is: 3 }));
});

test('drawing past the hand limit sends the card back under the deck', () => {
  const play = camp();
  for (let i = 0; i < 6; i++) effects(play, [{ type: 'drawCard' }]);
  const { cards, deck } = play.game;
  assert.equal(cards.length, 2);
  assert.deepEqual([...cards, ...deck].toSorted(), ['fire', 'stop', 'turn']);
});

test('conditions combine, and those about a map are false in camp', () => {
  const play = camp();
  const is = (condition) => holds(play.content, play.game, condition);
  const yes = { type: 'always' };
  const no = { type: 'not', of: yes };
  assert.deepEqual([is({ type: 'all', of: [yes, no] }), is({ type: 'any', of: [yes, no] }), is({ type: 'all', of: [] })], [false, true, true]);
  assert.ok(is({ type: 'reputation', min: 50, max: 50 }));
  assert.ok(is({ type: 'hasCharacter', characterId: 'pal', alive: true }));
  for (const condition of [
    { type: 'time', hour: 0 }, { type: 'sitesOwned', side: 'player', min: 0 }, { type: 'squadNear', siteId: 'home', radius: 99 },
    { type: 'playerDeployed', min: 0 }, { type: 'leaderDead' }, { type: 'inBattle' },
  ]) assert.equal(is(condition), false, condition.type);
});

test('the validator accepts the test world and names each broken reference', () => {
  assert.deepEqual(sim.validateContent(world()), []);
  const broken = [
    [(content) => void (content.classes.thug.rows[0].action = 'nope'), /classes\.thug\.rows\[0\]: unknown actions entry 'nope'/],
    [(content) => void (content.maps.field.terrain[0] = '...'), /field\.terrain: row 0 has 3 tiles/],
    [(content) => void (content.maps.field.win.siteId = content.maps.field.win.squadId = 'x'), /unknown enemy squad 'x'/],
    [(content) => void content.maps.field.enemies.push(foe('lost', 7, 1, { order: { type: 'patrol', points: [{ x: 11, y: 3 }] } })), /cannot reach/],
    [(content) => void content.maps.field.enemies.push(foe('wet', 11, 3)), /cannot stand/],
    [(content) => void (content.story.scenes.opening.nodes.a.next = 'z'), /unknown node 'z'/],
    [(content) => void (content.story.scenes.opening.nodes.b = { lines: line('x') }), /opening\.b: cannot be reached/],
    [(content) => void content.maps.field.onWin.push({ type: 'flag', flag: 'x' }), /flag has no value/],
    [(content) => void content.maps.field.onWin.push({ type: 'explode' }), /unknown effect 'explode'/],
    [(content) => void content.rules.endings.pop(), /last must always match/],
    [(content) => void (content.squads.own.members[1].col = 1), /share a cell/],
    [(content) => void delete content.cards, /content\.cards is missing/],
  ];
  for (const [change, message] of broken) {
    const content = world();
    change(content);
    assert.match(sim.validateContent(content).join('\n'), message);
  }
});
