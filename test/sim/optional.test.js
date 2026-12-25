// Optional maps: when they open and close, how they are left, and what loading an older save does about them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { finishMap } from '../../src/sim/mapstate.js';
import { camp, world } from './fixture.js';

/** Field, then last, with a detour between the two and one more map after. */
function detour(content) {
  const { field, last } = content.maps;
  const talk = (id) => ({ id, start: 'a', nodes: { a: { lines: [{ speaker: null, text: id }] } } });
  for (const id of ['detour_intro', 'detour_camp']) content.story.scenes[id] = talk(id);
  // Before the main maps, to show that the order in the content does not matter.
  content.maps = {
    detour: { ...structuredClone(field), id: 'detour', name: 'Detour', unlocks: [], opens: { after: 'field', before: 'last' }, intro: 'detour_intro', camp: 'detour_camp' },
    field, last: { ...last, unlocks: ['end'] }, end: { ...structuredClone(last), id: 'end' },
  };
}

const talkOn = (play) => {
  while (sim.activity(play.game) === 'dialogue') play.do({ type: 'dialogueNext' });
};
const start = (play, mapId) => {
  play.do({ type: 'startMap', mapId });
  talkOn(play);
};
function win(play, mapId) {
  start(play, mapId);
  finishMap(play.content, play.game, 'won');
  talkOn(play);
  play.do({ type: 'leaveMap' });
}

test('an optional map opens behind the main one, and winning it leads back to camp', () => {
  const play = camp(detour);
  assert.deepEqual(sim.validateContent(play.content), []);
  assert.deepEqual(play.game.mapsOpen, ['field']);
  assert.equal(play.why({ type: 'startMap', mapId: 'detour' }), 'map_locked');
  win(play, 'field');
  assert.deepEqual(play.game.mapsOpen, ['last', 'detour']);
  const stock = JSON.stringify(sim.trade(play.content, play.game));
  win(play, 'detour');
  assert.equal(play.game.dialogue.sceneId, 'detour_camp');
  talkOn(play);
  assert.equal(sim.activity(play.game), 'camp');
  assert.equal(play.game.ending, null);
  assert.deepEqual([play.game.mapsWon, play.game.mapsOpen], [['field', 'detour'], ['last']]);
  assert.equal(JSON.stringify(sim.trade(play.content, play.game)), stock, 'the camp offers what it did: only main maps count');
  win(play, 'last');
  assert.deepEqual(play.game.mapsOpen, ['end']);
});

test('the camp of an optional map needs no scene', () => {
  const play = camp((content) => {
    detour(content);
    delete content.maps.detour.camp;
  });
  win(play, 'field');
  win(play, 'detour');
  assert.equal(sim.activity(play.game), 'camp');
});

test('starting the next main map closes an optional one for good', () => {
  const play = camp(detour);
  win(play, 'field');
  start(play, 'last');
  assert.deepEqual(play.game.mapsOpen, ['last']);
  sim.repairSave(play.content, play.game);
  assert.deepEqual(play.game.mapsOpen, ['last'], 'also when a save is loaded');
  finishMap(play.content, play.game, 'won');
  sim.repairSave(play.content, play.game);
  assert.deepEqual(play.game.mapsOpen, ['end']);
});

test('the start of an optional map leads back to the camp it was started from', () => {
  const play = camp(detour);
  win(play, 'field');
  const before = structuredClone(play.game);
  play.do({ type: 'startMap', mapId: 'detour' });
  const mapStart = structuredClone(play.game);
  talkOn(play);
  play.game.gold = 0;
  play.unit('pal').hp = 0;
  finishMap(play.content, play.game, 'lost');
  assert.equal(sim.activity(play.game), 'defeat');
  assert.equal(play.why({ type: 'leaveMap' }), 'wrong_activity');
  sim.backToCamp(play.content, mapStart);
  assert.equal(sim.activity(mapStart), 'camp');
  assert.deepEqual({ ...mapStart, nextId: before.nextId, rng: before.rng }, before, 'nothing but the next id and the luck has moved on');
  assert.deepEqual(mapStart.mapsOpen, ['last', 'detour'], 'to be tried again, or not');
});

test('only the start of an optional map leads back to camp', () => {
  const play = camp(detour);
  start(play, 'field');
  assert.throws(() => sim.backToCamp(play.content, play.game), /optional/);
  finishMap(play.content, play.game, 'won');
  play.do({ type: 'leaveMap' });
  start(play, 'detour');
  play.hours(1);
  assert.throws(() => sim.backToCamp(play.content, play.game), /optional/);
});

test('a save from before there were optional maps gets the one that is due, in camp and on the map just won', () => {
  const play = camp((content) => {
    detour(content);
    delete content.maps.detour;
  });
  const { game } = play;
  const now = world();
  detour(now);
  const loaded = () => {
    const copy = structuredClone(game);
    sim.repairSave(now, copy);
    assert.deepEqual(sim.validateGame(now, copy), []);
    return copy.mapsOpen;
  };
  assert.deepEqual(loaded(), ['field'], 'not yet');
  start(play, 'field');
  assert.deepEqual(loaded(), ['field']);
  finishMap(play.content, game, 'won');
  assert.deepEqual(loaded(), ['last', 'detour']);
  play.do({ type: 'leaveMap' });
  assert.deepEqual(loaded(), ['last', 'detour']);
  start(play, 'last');
  assert.deepEqual(loaded(), ['last'], 'too late');
});

test('content is checked for optional maps that could not be played', () => {
  const problems = (change) => {
    const content = world();
    detour(content);
    change(content);
    return sim.validateContent(content).join('\n');
  };
  const maps = (change) => problems((content) => change(content.maps));
  assert.match(maps(({ detour: side }) => void (side.opens.after = 'nowhere')), /opens\.after/);
  assert.match(maps(({ detour: side }) => void delete side.opens.before), /opens\.before/);
  assert.match(maps(({ detour: side }) => void (side.opens.before = 'end')), /field does not unlock end/);
  assert.match(maps(({ detour: side }) => void (side.unlocks = ['last'])), /must be empty/);
  assert.match(maps(({ field }) => void field.unlocks.push('detour')), /no map may unlock it/);
  assert.match(problems((content) => void (content.rules.firstMap = 'detour')), /cannot be the first/);
  const relief = { id: 'relief_early', once: true, when: { type: 'always' }, effects: [] };
  assert.match(maps(({ field, detour: side }) => [field, side].forEach((map) => void (map.events = [relief]))), /repeats relief_early/);
  const { a } = world().story.scenes.opening.nodes;
  for (const node of [{ ...a, effects: [{ type: 'gold', amount: 1 }] }, { lines: [], next: undefined }]) {
    assert.match(problems((content) => void (content.story.scenes.detour_intro.nodes.a = node)), /must begin with a line/);
  }
});
