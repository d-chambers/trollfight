// Saves of every build players have had still load and play. saves/make.mjs adds the saves of a new build.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { place } from '../../src/sim/mapstate.js';
import { applyEffects } from '../../src/sim/script.js';
import { checkState } from './random.js';

const folder = new URL('./saves/', import.meta.url);
const load = ({ version, data: saved }) => {
  let data = structuredClone(saved);
  for (let v = version; v < sim.SAVE_VERSION; v++) data = sim.migrations[v](data);
  sim.repairSave(content, data); // as the game does with every save it opens
  return data;
};

/** Sends everybody at the enemy and lets time pass. */
function playOn(game, steps) {
  for (let i = 0; i < steps; i++) {
    const now = sim.activity(game);
    if (now === 'dialogue') {
      const { choices } = sim.dialogueView(content, game);
      sim.issue(content, game, choices.length ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
    } else if (now === 'camp') {
      sim.issue(content, game, { type: 'startMap', mapId: game.mapsOpen[0] });
    } else if (now === 'march' && game.map.tick % 200 === 0) {
      const base = content.maps[game.map.id].sites.find((site) => site.type === 'base');
      const foes = Object.values(game.map.deployed).filter((squad) => squad.side === 'enemy');
      for (const squadId of Object.keys(game.squads)) {
        sim.issue(content, game, { type: 'deploy', squadId, siteId: base.id });
        if (foes.length > 0) sim.issue(content, game, { type: 'pursue', squadId, targetId: foes[0].id });
      }
    }
    sim.step(content, game);
    sim.drainEvents(game);
  }
}

for (const file of readdirSync(folder).filter((name) => name.endsWith('.json'))) {
  const { version, saves } = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  for (const { when, data } of saves) {
    test(`a save of ${file.replace('.json', '')}, made at ${when}, loads and plays on`, () => {
      const game = load({ version, data });
      assert.deepEqual(sim.validateGame(content, game), []);
      const { battles } = game.stats;
      playOn(game, 6000);
      checkState(content, game);
      assert.ok(game.stats.battles > battles, 'nothing happened');
    });
  }
}

test('squads of three rows stand in two, each in a place of their own, and a fight in progress starts again', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('daa708c.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'battle');
  const own = data.squads[data.map.contact.left];
  const [a, b, c, d] = own.members;
  Object.assign(a, { row: 0, col: 1 });
  Object.assign(b, { row: 1, col: 1 });
  Object.assign(c, { row: 2, col: 1 });
  Object.assign(d, { row: 2, col: 2 });
  const [held, spent] = data.deck.splice(0, 2);
  data.cards = [held];
  data.map.battle.cardsPlayed = [spent];
  const game = load({ version, data });
  assert.deepEqual(sim.validateGame(content, game), []);
  const { members } = game.squads[own.id];
  assert.deepEqual(members.map((member) => member.row), [0, 1, 1, 1]);
  assert.equal(new Set(members.map((member) => `${member.row}${member.col}`)).size, members.length);
  const { battle } = game.map;
  assert.deepEqual([battle.turns, battle.result, battle.cardsPlayed], [0, null, []]);
  assert.deepEqual(game.cards, [held, spent], 'a card spent on the fight comes back with it');
  for (const unit of [...battle.input.left.units, ...battle.input.right.units]) assert.equal(unit.rows.length, 2);

  // With nobody in front, the middle row was the front.
  own.members.forEach((member, i) => Object.assign(member, { row: i ? 2 : 1, col: i % 3 }));
  const rows = () => load({ version, data }).squads[own.id].members.map((member) => member.row);
  assert.deepEqual(rows(), [0, 1, 1, 1]);
  // Archers with nobody before them stay archers.
  own.members.splice(3);
  own.members.forEach((member, col) => Object.assign(member, { row: 2, col }));
  assert.deepEqual(rows(), [1, 1, 1]);
});

test('a migrated save has every field a new game has', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('daa708c.json', folder), 'utf8'));
  const old = load({ version, data: saves.find((save) => save.when === 'march').data });
  const fresh = sim.createGame(content, { seed: 1, leaderName: 'Bo', answers: content.story.questionnaire.map((question) => question.answers[0].id) });
  while (sim.activity(fresh) === 'dialogue') {
    const { choices } = sim.dialogueView(content, fresh);
    sim.issue(content, fresh, choices.length ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
  }
  sim.issue(content, fresh, { type: 'startMap', mapId: fresh.mapsOpen[0] });
  place(content, fresh, Object.keys(fresh.squads)[0], 'player', { x: 1.5, y: 1.5 }, null);
  const shape = (value) => Object.keys(value).sort();
  assert.deepEqual(shape(old), shape(fresh));
  assert.deepEqual(shape(old.map), shape(fresh.map));
  for (const table of ['sites', 'deployed', 'squads', 'units']) {
    assert.deepEqual(shape(Object.values(old.map[table])[0]), shape(Object.values(fresh.map[table])[0]), table);
  }
  assert.deepEqual(shape(Object.values(old.units)[0]), shape(Object.values(fresh.units)[0]));
});

test('a squad that had reformed under the old rules counts as beaten once', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('daa708c.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'march');
  const foe = Object.values(data.map.deployed).find((squad) => squad.side === 'enemy');
  foe.reformed = true;
  const squad = load({ version, data }).map.deployed[foe.id];
  assert.equal(squad.losses, 1);
  assert.ok(!('reformed' in squad));
});

test('a leader renamed under the old rules is known by the new name, in camp and before there is a leader', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('daa708c.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'camp');
  data.units[data.leaderId].name = 'Hob';
  assert.equal(load({ version, data }).leaderName, 'Hob');
  const early = load({ version, data: { ...data, leaderId: null, units: {} } });
  assert.equal(early.leaderName, 'Bo');
});

test('the army of a map in progress counts the living only, so an old save gets no help it has not earned', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('d572441.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'march');
  const units = Object.values(data.units);
  for (const unit of units.slice(3)) unit.hp = 0;
  const game = load({ version, data });
  assert.equal(game.map.army, 3);
  for (const unit of units) unit.hp = 0;
  const lost = load({ version, data });
  assert.deepEqual(sim.validateGame(content, lost), [], 'with nobody standing the save is still good');
});

test('an old campaign is past its first cards, and none of its towns has been retaken', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('b5cfa3b.json', folder), 'utf8'));
  const game = load({ version, data: saves.find((save) => save.when === 'march').data });
  assert.ok(game.stats.drawn >= content.rules.firstCards.count);
  assert.ok(Object.values(game.map.sites).every((site) => site.retaken === 0));
});

test('a leader renamed in the second build is known by the new name', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('d572441.json', folder), 'utf8'));
  for (const { data } of saves) {
    data.units[data.leaderId].name = 'Hob';
    assert.equal(load({ version, data }).leaderName, 'Hob');
  }
});

/** A save from camp, but in the middle of a scene. */
const talking = (dialogue, dialogueQueue = []) => {
  const { version, saves } = JSON.parse(readFileSync(new URL('b5cfa3b.json', folder), 'utf8'));
  const game = load({ version, data: saves.find((save) => save.when === 'camp').data });
  return Object.assign(game, { dialogue: { line: 1, background: null, music: null, squadId: null, ...dialogue }, dialogueQueue });
};

test('a save made in a part of a scene that has since been rewritten plays the scene again', () => {
  const game = talking({ sceneId: 'ending_hearth', nodeId: 'rush2' });
  assert.notDeepEqual(sim.validateGame(content, game), []);
  sim.repairSave(content, game);
  assert.deepEqual(sim.validateGame(content, game), []);
  assert.deepEqual([game.dialogue.sceneId, game.dialogue.nodeId], ['ending_hearth', content.story.scenes.ending_hearth.start]);
  playOn(game, 200);
  assert.notEqual(game.dialogue?.sceneId, 'ending_hearth');
});

test('scenes that are gone are passed over, and a sound save is left as it is', () => {
  const [{ id: next, start }] = Object.values(content.story.scenes);
  const game = talking({ sceneId: 'cut', nodeId: 'a' }, [{ sceneId: 'cut_too', squadId: null }, { sceneId: next, squadId: null }]);
  sim.repairSave(content, game);
  assert.deepEqual(sim.validateGame(content, game), []);
  assert.deepEqual([game.dialogue.sceneId, game.dialogueQueue], [next, []]);
  const alone = talking({ sceneId: 'cut', nodeId: 'a' });
  sim.repairSave(content, alone);
  assert.equal(sim.activity(alone), 'camp');
  const sound = talking({ sceneId: next, nodeId: start });
  const before = JSON.stringify(sound);
  sim.repairSave(content, sound);
  assert.equal(JSON.stringify(sound), before);
});

test('a finale saved after its hall had marched, before builds kept a flag for that, goes on as one where it has', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('4b58c08.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'camp');
  // As that build left it: half an hour before the first page, the hall fallen at the door.
  const { ticksPerHour } = content.rules;
  const old = load({ version, data: { ...data, mapsOpen: ['finale'] } });
  sim.issue(content, old, { type: 'startMap', mapId: 'finale' });
  Object.assign(old, { dialogue: null, dialogueQueue: [] });
  old.map.tick = (9 * 24 + 11.5 - content.maps.finale.startHour) * ticksPerHour;
  old.map.events = Object.fromEntries(['hall_empties', 'glass', 'drums_dusk'].map((id) => [id, true]));
  for (const id of Object.keys(old.map.deployed)) if (!['king_first', 'prim_guard'].includes(id)) delete old.map.deployed[id];

  const game = load({ version, data: old });
  assert.deepEqual(sim.validateGame(content, game), []);
  for (let i = 0; i < ticksPerHour; i++) sim.step(content, game);
  assert.ok(game.map.spawned.includes('page_0_steady'), 'the King reads on');
  applyEffects(content, game, [{ type: 'removeSquad', squadId: 'prim_guard' }]);
  for (let i = 0; i < ticksPerHour; i++) sim.step(content, game);
  assert.ok(!game.map.events.king_alone, 'nobody says that the hall stayed put');

  const before = load({ version, data: { ...old, map: { ...old.map, events: {} } } });
  assert.ok(!('finale_struck' in before.flags), 'only where the hall has marched');
  assert.ok(!('finale_king_out' in game.flags), 'the King has not set out');
  const out = load({ version, data: { ...old, map: { ...old.map, events: { ...old.map.events, king_walks: true } } } });
  assert.equal(out.flags.finale_king_out, true);
});

test('a King who had risen in his hall before builds kept a flag for the road does not rise again', () => {
  const { version, saves } = JSON.parse(readFileSync(new URL('4b58c08.json', folder), 'utf8'));
  const { data } = saves.find((save) => save.when === 'camp');
  const old = load({ version, data: { ...data, mapsOpen: ['finale'] } });
  sim.issue(content, old, { type: 'startMap', mapId: 'finale' });
  Object.assign(old, { dialogue: null, dialogueQueue: [] });
  old.map.events = { king_walks: true, king_walks_seen: true, king_rises: true };
  old.map.defeated.push('king_first');
  delete old.map.deployed.king_first;
  const scenes = (saved) => {
    const game = load(saved);
    sim.repairSave(content, game);
    assert.deepEqual(sim.validateGame(content, game), []);
    sim.drainEvents(game);
    playOnQuietly(game);
    return game.events.filter((event) => event.type === 'dialogueStarted').map((event) => event.sceneId);
  };
  const playOnQuietly = (game) => {
    for (let i = 0; i < 20; i++) if (!sim.step(content, game)) sim.issue(content, game, { type: 'dialogueNext' });
  };
  assert.ok(!scenes({ version, data: old }).includes('finale_rises_far'), 'from before version 5');
  const five = sim.migrations[4](old);
  assert.ok(!scenes({ version: 5, data: five }).includes('finale_rises_far'), 'and saved again by the build that first wrote version 5');
  const unrisen = { ...five, map: { ...five.map, events: { king_walks: true, king_walks_seen: true } } };
  assert.ok(scenes({ version: 5, data: unrisen }).includes('finale_rises_far'), 'one who has not risen yet does');
});
