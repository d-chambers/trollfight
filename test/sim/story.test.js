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
    play.hours(0.1);
    play.drop(play.own, 1.5, 6.5);
    play.hours(0.1);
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
  play.hours(0.1);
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

test('a card too many stays until the player gives one up, and no card is played before', () => {
  const play = march((content) => void content.maps.field.enemies.push(foe('band', 7, 1)));
  play.game.cards = ['fire', 'turn'];
  play.game.deck = ['stop'];
  assert.equal(play.why({ type: 'giveUpCard', cardId: 'fire' }), 'no_effect');
  effects(play, [{ type: 'drawCard' }, { type: 'drawCard' }]); // The second finds no card left anywhere.
  assert.deepEqual([play.game.cards, play.game.deck], [['fire', 'turn', 'stop'], []]);
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.drop(play.own, 7, 1.5);
  assert.ok(play.until(() => play.game.map.battle), 'the game goes on');
  assert.equal(play.why({ type: 'playCard', cardId: 'fire' }), 'hand_full');
  const loaded = JSON.parse(JSON.stringify(play.game));
  assert.deepEqual(sim.validateGame(play.content, loaded), []);
  assert.deepEqual(loaded.cards, ['fire', 'turn', 'stop']);
  assert.equal(play.why({ type: 'giveUpCard', cardId: 'other' }), 'not_found');
  play.do({ type: 'giveUpCard', cardId: 'turn' });
  assert.deepEqual([play.game.cards, play.game.deck], [['fire', 'stop'], ['turn']]);
  assert.equal(play.why({ type: 'giveUpCard', cardId: 'turn' }), 'not_enough_items');
  play.do({ type: 'playCard', cardId: 'fire' });
});

test('a squad whose carrier leaves in a scene goes round, or stops and says so; one left without the living goes home', () => {
  const flying = (to) => {
    const play = march((content) => {
      content.classes.mage.move = 'air';
      content.squads.own.members = [{ character: 'friend', row: 0, col: 1, leader: true }, { class: 'thug', level: 1, row: 0, col: 0 }];
      content.squads.second.members[0] = { character: 'leader', row: 0, col: 1, leader: true };
    });
    play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
    play.drop(play.own, 8.5, 3.5);
    play.do({ type: 'move', squadId: play.own, to });
    return play;
  };
  const gone = [{ type: 'leave', characterId: 'friend' }];
  const round = flying({ x: 14.5, y: 5.5 });
  assert.equal(round.squad(round.own).path.length > 0, true);
  effects(round, gone);
  assert.ok(round.until(() => round.squad(round.own).state === 'idle'));
  assert.ok(Math.abs(round.squad(round.own).x - 14.5) < 0.1);
  assert.equal(round.seen('routeLost').length, 0);
  const stuck = flying({ x: 11.5, y: 3.5 });
  effects(stuck, gone);
  stuck.step();
  assert.equal(stuck.squad(stuck.own).state, 'idle');
  assert.deepEqual(stuck.seen('routeLost'), [{ type: 'routeLost', squadId: stuck.own }]);
  const empty = flying({ x: 14.5, y: 5.5 });
  empty.unit('thug').hp = 0;
  const other = empty.game.squads[empty.own].members.map(({ unitId }) => empty.game.units[unitId]);
  for (const unit of other) if (unit.character !== 'friend') unit.hp = 0;
  effects(empty, gone);
  assert.equal(empty.squad(empty.own), undefined);
});

test('armyFallen is the share of the army that lies dead, on a map or in camp', () => {
  for (const play of [march(), camp()]) {
    const units = Object.values(play.game.units);
    const fallen = (min) => holds(play.content, play.game, { type: 'armyFallen', min });
    assert.equal(fallen(1), false);
    units.at(-1).hp = 0;
    const share = 100 / units.length;
    assert.deepEqual([fallen(share - 0.1), fallen(share + 0.1)], [true, false]);
  }
});

test('armyLeft compares the living with those who set out on this map', () => {
  const play = march();
  const units = Object.values(play.game.units);
  const left = (max) => holds(play.content, play.game, { type: 'armyLeft', max });
  assert.equal(play.game.map.army, units.length);
  assert.deepEqual([left(99), left(100)], [false, true]);
  units.at(-1).hp = 0;
  const share = (100 * (units.length - 1)) / units.length;
  assert.deepEqual([left(share - 0.1), left(share + 0.1)], [false, true]);
  const home = camp();
  assert.equal(holds(home.content, home.game, { type: 'armyLeft', max: 100 }), false);
});

test('sending trolls home is no loss, however many, and does not make up for one', () => {
  const play = march();
  const left = (max) => holds(play.content, play.game, { type: 'armyLeft', max });
  play.game.gold = 1e5;
  const plain = () => Object.values(play.game.units).filter((unit) => !unit.character && unit.hp > 0);
  const dismiss = (unit) => {
    if (Object.values(play.game.squads).some((squad) => squad.members.some((member) => member.unitId === unit.id))) play.do({ type: 'removeUnit', unitId: unit.id });
    play.do({ type: 'dismiss', unitId: unit.id });
  };
  const before = play.game.map.army;
  play.do({ type: 'hire', classId: 'thug', siteId: 'home' });
  dismiss(plain().at(-1));
  assert.equal(play.game.map.army, before, 'hired and sent home again');
  dismiss(plain()[0]);
  assert.ok(!left(99));
  assert.equal(play.game.map.army, before - 1);
  plain()[0].hp = 0;
  const share = (100 * (before - 2)) / (before - 1);
  assert.ok(left(share + 0.1) && !left(share - 0.1));
  dismiss(plain()[0]);
  assert.ok(left(share + 0.1) && !left(share - 0.1), 'as many as before are lost');
  dismiss(Object.values(play.game.units).find((unit) => unit.hp <= 0));
  assert.ok(left(share + 0.1) && !left(share - 0.1), 'also when the fallen are let go');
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
    [(content) => {
      content.maps.field.enemies.push(foe('walkers', 7, 1));
      content.maps.field.events.push({ id: 'news', once: true, when: { type: 'time', day: 2 },
        effects: [{ type: 'order', squadId: 'walkers', order: { type: 'hold' } }, { type: 'message', text: 'They have left.' }] });
    }, /events\.news: may tell of a squad that is gone/],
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

const says = (speaker, text, or) => ({ speaker, text, ...(or === undefined ? {} : { or }) });
/** The texts a player reads from here to the end of the scene, or to its first choice. */
function read(play) {
  const texts = [];
  for (let view; (view = sim.dialogueView(play.content, play.game)); play.do({ type: 'dialogueNext' })) {
    texts.push(view.line.text);
    if (view.choices.length > 0) break;
  }
  return texts;
}
/** The test scene, reached with some of the characters fallen. `friend` was never recruited. */
const withFallen = (nodes, ...fallen) => {
  const play = camp((content) => void (content.story.scenes.talk = { id: 'talk', start: 'a', nodes }));
  for (const id of fallen) play.unit(id).hp = 0;
  effects(play, [{ type: 'dialogue', sceneId: 'talk' }]);
  play.do({ type: 'renameSquad', squadId: play.own, name: 'Own' });
  return play;
};

test('others speak for those who have fallen or never came, and a line with nobody to say it is skipped', () => {
  const chain = { a: { lines: [
    says('pal', 'pal', says('friend', 'friend', says(null, 'nobody'))),
    says('pal', 'only pal', null), says('friend', 'only friend', null), says('friend', 'plain'),
  ] } };
  assert.deepEqual(read(withFallen(chain)), ['pal', 'only pal', 'plain']);
  assert.deepEqual(read(withFallen(chain, 'pal')), ['nobody', 'plain']);
  const both = withFallen(chain, 'pal');
  assert.ok(!('or' in sim.dialogueView(both.content, both.game).line));
});

test('a node with nothing to say goes straight to its choices, or on; a scene with nothing to say gives way to the next', () => {
  const choices = [{ id: 'yes', text: 'Yes', next: 'c' }];
  const nodes = {
    a: { lines: [says(null, 'before')], next: 'b' },
    b: { lines: [says('pal', 'pal', null)], choices },
    c: { lines: [says('pal', 'pal', null)], effects: [{ type: 'gold', amount: 9 }], branches: [{ when: { type: 'always' }, next: 'd' }] },
    d: { lines: [says(null, 'after'), says('pal', 'pal', null)] },
  };
  const play = withFallen(nodes, 'pal');
  assert.deepEqual(read(play), ['before', 'before'], 'the last line spoken stays up for the choice');
  const loaded = JSON.parse(JSON.stringify(play.game));
  assert.deepEqual(sim.validateGame(play.content, loaded), []);
  assert.equal(sim.dialogueView(play.content, loaded).line.text, 'before');
  const { gold } = play.game;
  play.do({ type: 'dialogueChoose', choiceId: 'yes' });
  assert.equal(play.game.gold, gold + 9);
  assert.deepEqual(read(play), ['after']);
  assert.equal(play.game.dialogue, null);

  const silent = withFallen({ a: { lines: [says('friend', 'x', null)] } });
  assert.equal(silent.game.dialogue, null);
  effects(silent, [{ type: 'dialogue', sceneId: 'talk' }, { type: 'dialogue', sceneId: 'opening' }]);
  silent.do({ type: 'renameSquad', squadId: silent.own, name: 'Own' });
  assert.equal(silent.game.dialogue.sceneId, 'opening');
});

test('a save made in the middle of a scene before lines had stand-ins still opens and goes on', () => {
  const play = withFallen({ a: { lines: [says(null, 'one'), says('pal', 'two', null), says(null, 'three')] } });
  play.do({ type: 'dialogueNext' });
  delete play.game.dialogue.shown;
  play.unit('pal').hp = 0;
  assert.deepEqual(sim.validateGame(play.content, play.game), []);
  assert.equal(typeof sim.dialogueView(play.content, play.game).line.text, 'string');
  play.do({ type: 'dialogueNext' });
  assert.equal(sim.dialogueView(play.content, play.game).line.text, 'three');

  // At a choice, where the last line belonged to somebody who has fallen since.
  const choosing = withFallen({ a: { lines: [says(null, 'one'), says('pal', 'two', null)], choices: [{ id: 'yes', text: 'Yes' }] } });
  choosing.do({ type: 'dialogueNext' });
  choosing.do({ type: 'dialogueNext' });
  delete choosing.game.dialogue.shown;
  assert.equal(sim.dialogueView(choosing.content, choosing.game).line.text, 'two');
  choosing.unit('pal').hp = 0;
  const { line, choices } = sim.dialogueView(choosing.content, choosing.game);
  assert.deepEqual([line.text, choices.length], ['one', 1]);
});

test('the validator follows stand-ins, and finds scenes that could go wrong when all are gone', () => {
  const problems = (nodes) => {
    const content = world();
    content.maps.field.intro = 'talk';
    content.story.scenes.talk = { id: 'talk', start: 'a', nodes };
    return sim.validateContent(content).filter((text) => text.includes('talk'));
  };
  assert.deepEqual(problems({ a: { lines: [says('pal', 'x', says('friend', 'y', null))] } }), []);
  const choices = [{ id: 'yes', text: 'Yes' }];
  for (const [nodes, wrong] of [
    [{ a: { lines: [says('pal', 'x', says('ghost', 'y'))] } }, 'ghost'],
    [{ a: { lines: [says('pal', 'x', says('friend', ''))] } }, 'empty line'],
    [{ a: { lines: [says(null, 'x', null)] } }, 'narration'],
    [{ a: { lines: [says('pal', 'x', null)], choices } }, 'no line to show'],
    [{ a: { lines: [says('pal', 'x', null)], next: 'b' }, b: { lines: [says('pal', 'x', null)], next: 'a' } }, 'for ever'],
  ]) assert.ok(problems(nodes).some((text) => text.includes(wrong)), `${wrong}: ${problems(nodes)}`);
});

test('reputation says what changed it: a talk, a card, a won map, or the story', () => {
  const play = march((content) => {
    const change = [{ type: 'reputation', amount: 1 }];
    content.maps.field.events = [{ id: 'news', once: true, when: { type: 'always' }, effects: change }];
    content.maps.field.onWin = change;
    content.story.scenes.chat = { id: 'chat', start: 'a', nodes: { a: { lines: [{ speaker: null, text: 'Well?' }], choices: [{ id: 'yes', text: 'Yes.', effects: change }] } } };
    for (const card of Object.values(content.cards)) card.onDraw = change;
  });
  play.hours(0.1);
  effects(play, [{ type: 'drawCard' }, { type: 'dialogue', sceneId: 'chat' }]);
  assert.ok(play.until(() => sim.activity(play.game) === 'dialogue'));
  while (!sim.dialogueView(play.content, play.game).choices.length) play.do({ type: 'dialogueNext' });
  play.do({ type: 'dialogueChoose', choiceId: 'yes' });
  effects(play, [{ type: 'win' }]);
  play.events.push(...sim.drainEvents(play.game));
  const { cardId } = play.seen('cardDrawn')[0];
  assert.deepEqual(play.seen('reputation').map(({ type, amount, value, ...why }) => why),
    [{ cause: 'story' }, { cause: 'card', cardId }, { cause: 'talk' }, { cause: 'map_won' }]);
});
