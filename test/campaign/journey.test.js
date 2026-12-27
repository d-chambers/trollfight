// One campaign from end to end: every recruit, treasure and seal can be had in the same game, each gate is found with the
// sword, and each ending is reached from there. Battles are left out: a boss falls when it is his turn, with all he has to say.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyEffects } from '../../src/sim/script.js';
import { content, mainSquad, sim } from '../sim/helpers.js';

const RECRUITS = ['osmer', 'aldous_fenn', 'kestrin', 'halvard_brock', 'morwen_thistle', 'garrick_stroud', 'baruk', 'ilse_faraday', 'vesna', 'rosalind_hask',
  'selwyn_marsh', 'tristam', 'liriel', 'casimir_dray', 'ser_ignace', 'dame_halla', 'ser_anselm', 'azgarth'];
const TREASURES = ['dawnbringer', 'kings_cup', 'queens_bracelet'];
const SEALS = content.endings.points.filter((itemId) => itemId.startsWith('seal_'));

/** What we say where the first answer is not the one we want. */
const ANSWERS = {
  stage06_morwen_pleads: ['yes', 'yes'], stage07_casimir_offers: ['no'], stage07_casimir_offers_again: ['no'], stage07_moon_rose: ['no'], stage10_vesna_beaten: ['spare', 'join'], stage10_penhallow: ['no'],
  stage11_moon_rose: ['no'], cloudmoor_moon_rose: ['no'], stage14_thief: ['no'], stage18_request: ['refuse'], stage18_star_sale: ['more', 'more', 'keep'],
  stage03_damson: ['none'], stage09_medlar: ['none'], stage22_thief: ['refuse'], skyholm_seals: ['no'], underhall_thief: ['no'], stormrest_tobit: ['keep'], stormrest_robed: ['refuse'],
};

class Journey {
  constructor(sex, leaderName = 'Wren') {
    this.game = sim.createGame(content, { seed: 7, leaderName, sex, answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    this.heard = new Set();
    this.talk();
  }

  talk() {
    let left = null;
    while (sim.activity(this.game) === 'dialogue') {
      const { sceneId } = this.game.dialogue, { choices } = sim.dialogueView(content, this.game);
      if (left?.sceneId !== sceneId) left = { sceneId, answers: [...ANSWERS[sceneId] ?? []] };
      this.heard.add(sceneId);
      const wanted = choices.length > 0 && (choices.find(({ id }) => id === left.answers[0]) ?? choices[0]);
      if (wanted) left.answers.shift();
      this.do(wanted ? { type: 'dialogueChoose', choiceId: wanted.id } : { type: 'dialogueNext' });
    }
  }

  do(command) {
    const done = sim.issue(content, this.game, command);
    assert.ok(done.ok, `${JSON.stringify(command)}: ${done.reason}`);
    // Anybody may save at any moment.
    if (this.game.map?.status !== 'running' || Object.keys(this.game.map.deployed).length > 0) assert.deepEqual(sim.validateGame(content, this.game), [], JSON.stringify(command));
  }

  /** What people say of the commander, and what he is like. Good and bad deeds move both during a real game. */
  known(reputation, alignment) {
    this.game.reputation = reputation;
    this.game.units[this.game.leaderId].stats.ali = alignment;
  }

  at({ id, x, y }) {
    const { map } = this.game, squad = map.deployed[mainSquad(this.game).id];
    Object.assign(squad, { siteId: null, visited: null, x: x + 0.9, y: y + 0.5, path: [], state: 'idle', readyTick: 0 });
    map.sites[id].found = true;
    this.do({ type: 'move', squadId: squad.id, to: { x: x + 0.5, y: y + 0.5 } });
    for (let i = 0; i < 40 && (squad.siteId !== id || squad.state !== 'idle'); i++) { sim.step(content, this.game); this.talk(); }
    sim.step(content, this.game);
    this.talk();
  }

  /** Goes round a stage, more than once, for one thing leads to another; then beats whoever holds it if that is still to do. */
  round(mapId, { reputation = 80, alignment = 75, times = 3 } = {}) {
    const { game } = this, def = content.maps[mapId];
    assert.ok(game.mapsOpen.includes(mapId), `${mapId} is open`);
    this.do({ type: 'startMap', mapId });
    this.talk();
    const { map } = game, places = def.sites.filter(({ type, owner }) => map.revisit || type !== 'base' || owner === 'player');
    map.nextSpawn = 1e9;
    for (let i = 0; i < times; i++) for (const site of places) { this.known(reputation, alignment); this.at(site); }
    if (!map.revisit) {
      const boss = Object.values(map.deployed).find(({ side }) => side === 'enemy');
      const cause = { squadId: mainSquad(game).id };
      this.known(reputation, alignment);
      for (let one = def.enemies.find((enemy) => enemy.boss); one; one = one.next) {
        for (const effects of [one.onMeet, one.onBeaten]) { applyEffects(content, game, effects, cause); this.talkOut(); }
      }
      delete map.deployed[boss.id];
      map.bossFallen = true;
      while (map.status === 'running') { sim.step(content, game); this.talk(); }
      assert.equal(map.status, 'won', mapId);
      this.talk();
    }
    if (!game.ended) { this.do({ type: 'leaveMap' }); this.talk(); }
    // There is room for 63 kinds of things, and what finds no room is lost: gear that nobody needs is sold.
    for (const itemId of Object.keys(game.items)) if (content.items[itemId].type !== 'story' && !content.endings.points.includes(itemId)) delete game.items[itemId];
  }

  /** Lets what waits be said, without the stage going on. */
  talkOut() {
    const { game } = this;
    for (let i = 0; i < 3; i++) { sim.step(content, game); this.talk(); }
  }

  sendAway(characterId) {
    const { id } = Object.values(this.game.units).find(({ character }) => character === characterId);
    const squad = Object.values(this.game.squads).find(({ leaderId }) => leaderId === id);
    if (squad) this.do({ type: 'disbandSquad', squadId: squad.id });
    this.do({ type: 'dismiss', unitId: id });
  }

  army() { return Object.values(this.game.units).map(({ character }) => character).filter(Boolean); }
}

const lacks = (journey, itemIds) => itemIds.filter((itemId) => !(journey.game.items[itemId] > 0));
const first = (upTo) => Array.from({ length: upTo }, (_, i) => `stage${String(i + 1).padStart(2, '0')}`);

/** The whole country once, then back for what was promised: the islands, the three stones, and the tablet that calls the seals. */
function travel(sex) {
  const journey = new Journey(sex);
  for (const id of first(24)) journey.round(id);
  journey.game.items.golden_bough = 1; // The shop of stage 10 sells it.
  journey.round('stage06', { reputation: 40 });
  for (const id of ['stage04', 'stage19', 'stage04', 'stage20', 'skyholm', 'cloudmoor', 'stormrest', 'stage17']) journey.round(id);
  for (const id of [...first(22), 'skyholm', 'cloudmoor', 'stormrest', 'stage10']) journey.round(id, { times: 1 });
  return journey;
}

const journeys = { m: travel('m'), f: travel('f') };

/** The same journey up to here, to go on in another way. */
const copy = (journey) => Object.assign(Object.create(Journey.prototype), { game: structuredClone(journey.game), heard: new Set() });

test('seventeen recruits, three treasures and twelve seals in one campaign', () => {
  for (const journey of Object.values(journeys)) {
    assert.deepEqual(RECRUITS.filter((who) => !journey.army().includes(who)), ['azgarth']);
    assert.deepEqual(lacks(journey, [...TREASURES, ...SEALS]), []);
  }
});

test('the eighteenth comes to a bad name and a hard heart, and takes the sword', () => {
  const journey = copy(journeys.m);
  journey.round('underhall', { reputation: 40, alignment: 30 });
  assert.deepEqual(RECRUITS.filter((who) => !journey.army().includes(who)), []);
  assert.deepEqual(lacks(journey, [...TREASURES, ...SEALS]), ['dawnbringer']);
});

test('without the sword the gates stay shut', () => {
  const journey = new Journey('m');
  for (const id of first(24)) { delete journey.game.items.dawnbringer; journey.round(id); }
  assert.deepEqual(['skyholm', 'cloudmoor', 'stormrest', 'underhall'].filter((id) => journey.game.mapsOpen.includes(id)), []);
});

test('each of the thirteen endings can be reached', () => {
  const both = ['tristam', 'rosalind_hask'], good = { reputation: 80, alignment: 75 }, fair = { reputation: 30, alignment: 30 }, bad = { reputation: 5, alignment: 5 };
  const reached = (journey, { sentAway = [], ...plan }, { without = [], charisma } = {}) => {
    const end = copy(journey);
    for (const itemId of without) delete end.game.items[itemId];
    if (charisma) end.game.units[end.game.leaderId].stats.cha = charisma;
    for (const who of sentAway) end.sendAway(who);
    end.round('stage25', { times: 1, ...plan });
    return end.game.ended.id;
  };
  const cursed = copy(journeys.m);
  cursed.round('underhall', { reputation: 40, alignment: 30 });
  const { m, f } = journeys, noSword = { without: ['dawnbringer'] };
  const alone = new Journey('m', 'Wyrmrock');
  alone.round('wyrmrock');
  assert.deepEqual([
    alone.game.ended.id,
    reached(m, good), reached(m, { ...good, sentAway: both }), reached(f, { ...good, sentAway: both }),
    reached(m, good, noSword), reached(f, good, noSword), reached(m, { ...good, sentAway: both }, noSword), reached(f, { ...good, sentAway: both }, noSword),
    reached(m, fair), reached(m, { ...fair, sentAway: both }),
    reached(cursed, bad), reached(m, bad, { charisma: 60 }), reached(m, bad, { charisma: 40 }),
  ], content.endings.list.map(({ id }) => id));
});
