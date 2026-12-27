// Stages 1 to 9: the numbers that must not drift, and what happens at the places that matter, played through the real rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyEffects } from '../../src/sim/script.js';
import { content, mainSquad, sim } from '../sim/helpers.js';

const STAGES = Object.keys(content.maps).filter((id) => /^stage0[1-9]$/.test(id));

/** A stage begun, or gone back to after it was won. `at` puts the leader's squad down on a place and answers whoever speaks. */
class Visit {
  constructor(mapId, { won = false, flags = {}, items = {}, reputation = 50, gold = 30000 } = {}) {
    this.game = sim.createGame(content, { seed: 3, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    this.heard = [];
    this.talk();
    Object.assign(this.game, { mapsOpen: STAGES, mapsWon: won ? [mapId] : [], reputation, gold });
    Object.assign(this.game.flags, flags);
    Object.assign(this.game.items, items);
    const started = sim.issue(content, this.game, { type: 'startMap', mapId });
    assert.ok(started.ok, `${mapId}: ${started.reason}`);
    this.talk();
    this.heard = [];
  }

  talk(answers = []) {
    while (sim.activity(this.game) === 'dialogue') {
      const { sceneId } = this.game.dialogue;
      if (this.heard.at(-1) !== sceneId) this.heard.push(sceneId);
      const { choices } = sim.dialogueView(content, this.game);
      const wanted = choices.find(({ id }) => id === answers[0]);
      if (wanted) answers.shift();
      const done = sim.issue(content, this.game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: (wanted ?? choices.at(-1)).id } : { type: 'dialogueNext' });
      assert.ok(done.ok, `${sceneId}: ${done.reason}`);
    }
  }

  at(siteId, ...answers) {
    const { x, y } = content.maps[this.game.map.id].sites.find(({ id }) => id === siteId);
    const squad = this.game.map.deployed[mainSquad(this.game).id];
    // The last few steps are walked, so that this is an arrival.
    Object.assign(squad, { siteId: null, visited: null, x: x + 0.9, y: y + 0.5, path: [], state: 'idle' });
    this.game.map.sites[siteId].found = true;
    const sent = sim.issue(content, this.game, { type: 'move', squadId: squad.id, to: { x: x + 0.5, y: y + 0.5 } });
    assert.ok(sent.ok, `${siteId}: ${sent.reason}`);
    for (let i = 0; i < 60 && this.game.map?.status === 'running'; i++) { sim.step(content, this.game); this.talk(answers); }
    return this;
  }

  has(itemId) { return (this.game.items[itemId] ?? 0) > 0; }
  joined(characterId) { return Object.values(this.game.units).some(({ character }) => character === characterId); }
}

test('each stage has its deadline, its crowd of enemies and its treasures', () => {
  const numbers = STAGES.map((id) => {
    const { deadline, enemyLimit, buried, enemies } = content.maps[id];
    return [deadline, enemyLimit, buried.length, enemies.reduce((sum, { times }) => sum + times, 0)];
  });
  assert.deepEqual(numbers, [[3, 1, 2, 1], [3, 6, 1, 15], [3, 6, 3, 22], [4, 7, 2, 33], [3, 7, 1, 19], [3, 7, 2, 25], [4, 8, 6, 38], [4, 8, 3, 36], [4, 9, 0, 41]]);
});

test('every place speaks before and after the victory, and in other words', () => {
  for (const id of STAGES) for (const { id: siteId, text, textAfter } of content.maps[id].sites) assert.ok(text && textAfter && text !== textAfter, `${id}.${siteId}`);
});

test('a boss of each stage waits at home, and the way on is open', () => {
  for (const id of STAGES) {
    const { enemies, unlocks } = content.maps[id];
    assert.deepEqual(enemies.filter(({ boss }) => boss).map(({ order, times }) => [order, times]), [['hold', 1]], id);
    assert.ok(unlocks.length > 0, id);
  }
});

test('every place of every stage can be freed, whoever speaks there', () => {
  for (const id of STAGES) {
    for (const { id: siteId, owner } of content.maps[id].sites) {
      if (owner !== 'enemy' || content.maps[id].sites.find((site) => site.id === siteId).type === 'base') continue;
      const visit = new Visit(id).at(siteId);
      assert.equal(visit.game.map.sites[siteId].owner, 'player', `${id}.${siteId}`);
    }
  }
});

test('every place can be gone back to after the victory', () => {
  for (const id of STAGES) for (const { id: siteId } of content.maps[id].sites) assert.equal(new Visit(id, { won: true, gold: 100000 }).at(siteId).game.map.id, id);
});

test('Garrick Stroud asks once, and the answer is remembered', () => {
  const yes = new Visit('stage07').at('the_hold', 'yes');
  assert.ok(yes.joined('garrick_stroud'));
  const no = new Visit('stage07').at('the_hold', 'no');
  assert.ok(!no.joined('garrick_stroud'));
  assert.ok(yes.game.reputation - no.game.reputation === 6);
});

test('Baruk costs four times as much before the victory as after it', () => {
  const before = new Visit('stage07', { gold: 25000 }).at('drovers_keep', 'yes');
  assert.ok(before.joined('baruk'));
  assert.equal(before.game.gold, 5000);
  assert.ok(!new Visit('stage07', { gold: 19999 }).at('drovers_keep', 'yes').joined('baruk'), 'nobody pays what he does not have');
  const after = new Visit('stage07', { won: true, gold: 5000 }).at('drovers_keep', 'yes');
  assert.ok(after.joined('baruk'));
  assert.equal(after.game.gold, 0);
});

test('the old nurse gives the key to whoever still hopes', () => {
  assert.ok(new Visit('stage07', { won: true }).at('nettlebed', 'no').has('glory_key'));
  assert.ok(!new Visit('stage07', { won: true }).at('nettlebed', 'yes').has('glory_key'));
  assert.ok(!new Visit('stage07').at('nettlebed', 'no').has('glory_key'), 'not while the city is held');
});

test('the seals wait for the tablet, and come once', () => {
  for (const [id, siteId, seal] of [['stage07', 'kings_chapel', 'seal_agate'], ['stage08', 'orras_cave', 'seal_cross']]) {
    assert.ok(!new Visit(id, { won: true }).at(siteId).has(seal), id);
    const visit = new Visit(id, { won: true, items: { tablet: 1 } }).at(siteId).at(content.maps[id].sites[0].id).at(siteId);
    assert.equal(visit.game.items[seal], 1, id);
  }
});

test('Ilse Faraday joins, or stays with her sisters', () => {
  const yes = new Visit('stage08').at('orras_cave', 'yes');
  const no = new Visit('stage08').at('orras_cave', 'no');
  assert.ok(yes.joined('ilse_faraday') && !no.joined('ilse_faraday'));
  assert.equal(yes.game.reputation - no.game.reputation, 8);
});

test('Dawnbringer is given to a good name, and waits for one', () => {
  assert.ok(new Visit('stage09', { reputation: 60 }).at('sword_house').has('dawnbringer'));
  const visit = new Visit('stage09', { reputation: 5 }).at('sword_house');
  assert.ok(!visit.has('dawnbringer'));
  visit.game.reputation = 60;
  visit.at('saint_elm').at('sword_house').at('saint_elm').at('sword_house');
  assert.equal(visit.game.items.dawnbringer, 1);
});

test('Morwen Thistle, spared, trades a golden bough for a glass pumpkin, and joins only somebody people speak ill of', () => {
  const back = (more) => new Visit('stage06', { won: true, flags: { morwen_spared: true }, items: { golden_bough: 1 }, ...more }).at('briar_house', 'yes');
  const ill = back({ reputation: 30 });
  assert.ok(ill.has('glass_squash') && !ill.has('golden_bough') && ill.joined('morwen_thistle'));
  const well = back({ reputation: 70 });
  assert.ok(well.has('glass_squash') && !well.joined('morwen_thistle'));
  const asked = new Visit('stage06', { won: true, flags: { morwen_spared: true } }).at('briar_house', 'yes');
  assert.ok(asked.has('black_pearl'));
  assert.deepEqual(new Visit('stage06', { won: true, flags: { morwen_dead: true } }).at('briar_house').heard, []);
  assert.ok(new Visit('stage06', { won: true, flags: { morwen_dead: true } }).at('tanners_rise').has('rotten_squash'));
});

test('Kestrin: a rumour, a first refusal, a second rumour, and the plume', () => {
  const quest = new Visit('stage03').at('midwick').at('crowstairs', 'yes').at('midwick').at('cliff_chapel', 'yes').at('crowstairs', 'yes');
  assert.ok(quest.joined('kestrin'));
  const refused = new Visit('stage03').at('midwick').at('crowstairs', 'yes').at('midwick').at('cliff_chapel', 'yes').at('crowstairs', 'no');
  assert.ok(!refused.joined('kestrin'));
  refused.heard = [];
  assert.deepEqual(refused.at('midwick').at('crowstairs').heard, [], 'she does not ask again');
});

test('the gifts of the hidden places are where the rumours put them', () => {
  assert.ok(new Visit('stage02').at('sunken_chapel').has('pole_star'));
  assert.ok(new Visit('stage04').at('last_lantern').has('vigil_staff'));
  assert.ok(new Visit('stage05').at('hushed_chapel').has('rune_axe'));
});

test('the wicked censer is offered to a doubtful name, and Tobit takes it for the horse', () => {
  const held = content.maps.stage04.sites.find(({ onFree }) => JSON.stringify(onFree ?? '').includes('stage04_censer_asked')).id;
  const tobit = content.maps.stage04.sites.find(({ onFree }) => JSON.stringify(onFree ?? '').includes('stage04_tobit')).id;
  const visit = new Visit('stage04', { reputation: 40 }).at(held, 'yes');
  assert.ok(visit.has('wicked_censer'));
  visit.at(tobit, 'yes');
  assert.ok(visit.has('horse_idol') && !visit.has('wicked_censer') && visit.game.flags.censer_given);
  assert.ok(!new Visit('stage04', { reputation: 80 }).at(held, 'yes').has('wicked_censer'));
});

test('people speak sense whatever the order in which places are freed', () => {
  assert.deepEqual(new Visit('stage05').at('fernlea').at('merehithe', 'no').heard, ['stage05_lorcan_fernlea', 'stage05_lorcan_merehithe']);
  assert.deepEqual(new Visit('stage05').at('merehithe', 'no').at('fernlea').heard, ['stage05_lorcan_stranger', 'stage05_lorcan_again']);
  assert.deepEqual(new Visit('stage09', { reputation: 20 }).at('sword_house').heard, ['stage09_not_worthy']);
  assert.deepEqual(new Visit('stage09').at('sword_house').heard, ['stage09_dawnbringer']);
});

test('Halvard says why he will not follow a bad name, and only speaks of Kestrin as absent when he is', () => {
  const { onBeaten } = content.maps.stage03.enemies.find(({ id }) => id === 'halvard');
  const said = (reputation, withKestrin) => {
    const { game } = new Visit('stage03', { reputation });
    if (withKestrin) applyEffects(content, game, content.story.scenes.stage03_kestrin_plume.nodes.a.choices.find(({ id }) => id === 'yes').effects);
    Object.assign(game, { reputation, dialogueQueue: [] });
    applyEffects(content, game, onBeaten);
    return game.dialogueQueue.map(({ sceneId }) => sceneId);
  };
  assert.deepEqual([said(50, true), said(49, true), said(80, false)], [['stage03_halvard_yields'], ['stage03_halvard_refuses'], ['stage03_halvard_falls']]);
});

test('a victory foretells only what is still to come', () => {
  const told = (id, mapsWon) => {
    const { game } = new Visit('stage05');
    Object.assign(game, { mapsWon, dialogueQueue: [{ sceneId: id, squadId: null }] });
    const texts = [];
    sim.step(content, game);
    while (sim.activity(game) === 'dialogue') { texts.push(sim.dialogueView(content, game).line?.text); sim.issue(content, game, { type: 'dialogueNext' }); }
    return texts.length;
  };
  for (const [scene, later] of [['stage14_won', 'stage17'], ['cloudmoor_won', 'stormrest']]) assert.equal(told(scene, []) - told(scene, [later]), 1, scene);
});
