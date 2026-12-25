// The Bridge That Walked and the Quiet Quarry, played in the camp before the finale, with the real content.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { pumpDialogue } from '../../src/sim/dialogue.js';
import { finishMap } from '../../src/sim/mapstate.js';

/** Hears every scene out. Takes the choice of the two that is named, or else the first. */
function talkOn(game, wanted) {
  while (sim.activity(game) === 'dialogue') {
    const { choices } = sim.dialogueView(content, game);
    const choice = choices.find(({ id }) => id === wanted) ?? choices[0];
    assert.ok(sim.issue(content, game, choice ? { type: 'dialogueChoose', choiceId: choice.id } : { type: 'dialogueNext' }).ok);
  }
}

function win(game, mapId, wanted) {
  assert.ok(sim.issue(content, game, { type: 'startMap', mapId }).ok, mapId);
  talkOn(game);
  finishMap(content, game, 'won');
  pumpDialogue(content, game); // as the step that wins the map does
  talkOn(game, wanted);
  assert.ok(sim.issue(content, game, { type: 'leaveMap' }).ok);
  talkOn(game);
}

/** The camp after map3, with an army of `size`. */
function beforeFinale(size = 0) {
  const game = sim.createGame(content, { seed: 4, leaderName: 'Bo', answers: content.story.questionnaire.map((question) => question.answers[0].id) });
  talkOn(game);
  for (const mapId of ['map1', 'map2', 'map3']) win(game, mapId);
  assert.deepEqual(game.mapsOpen, ['finale', 'side3', 'side4']);
  game.gold = 1e6;
  while (Object.keys(game.units).length < size) {
    const { hires } = sim.trade(content, game);
    assert.ok(sim.issue(content, game, { type: 'hire', classId: hires[0].classId }).ok);
  }
  return game;
}

const patience = (game) => Object.values(game.units).find((unit) => unit.character === 'patience');
/** The last choice of the outro: what each option leaves behind. */
const options = Object.values(content.story.scenes.side4_outro.nodes).flatMap(({ choices = [] }) => choices);
const setting = (flag) => {
  const { nodes } = content.story.scenes.side4_outro;
  const sets = (effects = []) => effects.some((effect) => effect.flag === flag);
  return options.find((choice) => sets(choice.effects) || sets(nodes[choice.next]?.effects)).id;
};

for (const size of [0, content.rules.maxUnits]) {
  const army = size ? `a full army of ${size}` : 'a small army';
  test(`Patience joins ${army} when asked, and camp goes on`, () => {
    const game = beforeFinale(size);
    const before = Object.keys(game.units).length;
    win(game, 'side4', setting('side4_joined'));
    assert.equal(sim.activity(game), 'camp');
    assert.equal(game.ending, null);
    assert.equal(patience(game).class, 'bridgewyrm');
    assert.equal(Object.keys(game.units).length, before + 1);
    assert.deepEqual(sim.validateGame(content, game), []);
    assert.deepEqual(game.mapsOpen, ['finale', 'side3']);
  });

  test(`Patience goes home from ${army} when let, and camp goes on`, () => {
    const game = beforeFinale(size);
    const before = Object.keys(game.units).length;
    win(game, 'side4', setting('side4_home'));
    assert.equal(sim.activity(game), 'camp');
    assert.equal(game.ending, null);
    assert.ok(!patience(game));
    assert.ok(game.flags.side4_home && !game.flags.side4_joined);
    assert.equal(Object.keys(game.units).length, before);
    assert.deepEqual(sim.validateGame(content, game), []);
  });
}

for (const order of [['side3', 'side4'], ['side4', 'side3'], ['side3'], ['side4'], []]) {
  test(`the finale follows ${order.join(' and then ') || 'neither side road'}`, () => {
    const game = beforeFinale();
    for (const mapId of order) win(game, mapId);
    assert.equal(sim.activity(game), 'camp');
    assert.deepEqual(game.mapsOpen, ['finale', ...['side3', 'side4'].filter((id) => !order.includes(id))]);
    assert.ok(sim.issue(content, game, { type: 'startMap', mapId: 'finale' }).ok);
    assert.deepEqual(game.mapsOpen, ['finale']);
    talkOn(game);
    finishMap(content, game, 'won');
    pumpDialogue(content, game); // as the step that wins the map does
    talkOn(game);
    assert.ok(sim.issue(content, game, { type: 'leaveMap' }).ok);
    assert.ok(game.ending);
  });
}
