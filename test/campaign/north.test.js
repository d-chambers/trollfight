// Stages 18 to 25, Stormrest and Wyrmrock: the numbers that must not drift, and the bargains, gifts and bosses, played through the real rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { endings } from '../../src/data/endings.js';
import { partings, tales } from '../../src/data/story/endings.js';
import { applyEffects } from '../../src/sim/script.js';
import { content, mainSquad, sim } from '../sim/helpers.js';

const STAGES = ['stage18', 'stage19', 'stage20', 'stage21', 'stage22', 'stage23', 'stage24', 'stage25', 'stormrest', 'wyrmrock'];

/** A stage begun, or gone back to after it was won. `at` puts the leader's squad down on a place and answers whoever speaks. */
class Visit {
  constructor(mapId, { won = false, flags = {}, items = {}, reputation = 50, gold = 30000 } = {}) {
    this.game = sim.createGame(content, { seed: 3, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    this.talk();
    Object.assign(this.game, { mapsOpen: STAGES, mapsWon: won ? [mapId] : [], reputation, gold });
    Object.assign(this.game.flags, flags);
    Object.assign(this.game.items, items);
    const started = sim.issue(content, this.game, { type: 'startMap', mapId });
    assert.ok(started.ok, `${mapId}: ${started.reason}`);
    this.talk();
  }

  talk(answers = []) {
    while (sim.activity(this.game) === 'dialogue') {
      const { sceneId } = this.game.dialogue;
      const { choices } = sim.dialogueView(content, this.game);
      const wanted = choices.find(({ id }) => id === answers[0]);
      if (wanted) answers.shift();
      const done = sim.issue(content, this.game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: (wanted ?? choices[0]).id } : { type: 'dialogueNext' });
      assert.ok(done.ok, `${sceneId}: ${done.reason}`);
    }
  }

  at(siteId, ...answers) {
    const { map } = this.game;
    const { x, y } = content.maps[map.id].sites.find(({ id }) => id === siteId);
    const squad = map.deployed[mainSquad(this.game).id];
    Object.assign(squad, { siteId: null, visited: null, x: x + 0.9, y: y + 0.5, path: [], state: 'idle' });
    map.sites[siteId].found = true;
    const sent = sim.issue(content, this.game, { type: 'move', squadId: squad.id, to: { x: x + 0.5, y: y + 0.5 } });
    assert.ok(sent.ok, `${siteId}: ${sent.reason}`);
    for (let i = 0; i < 60 && this.game.map?.status === 'running'; i++) { sim.step(content, this.game); this.talk(answers); }
    return this;
  }

  has(itemId) { return (this.game.items[itemId] ?? 0) > 0; }
}

test('each stage has its deadline, its crowd of enemies, its treasures and its people', () => {
  const numbers = STAGES.map((id) => {
    const { deadline, enemyLimit, buried, enemies, sites } = content.maps[id];
    const towns = sites.filter(({ population }) => population);
    return [id, deadline, enemyLimit, buried.length, towns.length, sites.filter(({ type }) => type === 'temple').length, enemies.length, enemies[1].times];
  });
  assert.deepEqual(numbers, [
    ['stage18', 5, 10, 5, 17, 3, 10, 6], ['stage19', 4, 8, 4, 10, 1, 10, 6], ['stage20', 5, 10, 6, 14, 3, 10, 6], ['stage21', 4, 10, 2, 11, 2, 10, 6],
    ['stage22', 4, 10, 4, 11, 3, 10, 6], ['stage23', 6, 10, 10, 17, 3, 10, 7], ['stage24', 6, 10, 2, 18, 3, 10, 10], ['stage25', 7, 10, 2, 17, 3, 10, 255],
    ['stormrest', 4, 10, 3, 11, 3, 10, 6], ['wyrmrock', 3, 10, 2, 5, 0, 10, 10],
  ]);
});

test('every place speaks before and, where one can come back, after the victory', () => {
  for (const id of STAGES) {
    for (const { id: siteId, type, text, textAfter } of content.maps[id].sites) {
      if (type === 'gate') continue;
      assert.ok(text, `${id}.${siteId}`);
      if (id !== 'stage25') assert.ok(textAfter && text !== textAfter, `${id}.${siteId}`);
    }
  }
});

test('every place can be freed and gone back to, whoever speaks there', () => {
  for (const id of STAGES) {
    for (const { id: siteId, owner, type } of content.maps[id].sites) {
      if (owner === 'enemy' && type !== 'base') assert.equal(new Visit(id).at(siteId).game.map.sites[siteId].owner, 'player', `${id}.${siteId}`);
      if (id !== 'stage25' && id !== 'wyrmrock') assert.equal(new Visit(id, { won: true, gold: 500000 }).at(siteId).game.map.id, id);
    }
  }
});

test('the seals wait for the tablet, and come once', () => {
  for (const [id, siteId, seal] of [['stage19', 'dry_font', 'seal_beryl'], ['stage20', 'south_lamp', 'seal_garnet'], ['stormrest', 'north_chapel', 'seal_amber']]) {
    assert.ok(!new Visit(id, { won: true }).at(siteId).has(seal), id);
    assert.ok(!new Visit(id, { items: { tablet: 1 } }).at(siteId).has(seal), `${id}: not before the victory`);
    assert.equal(new Visit(id, { won: true, items: { tablet: 1 } }).at(siteId).at(siteId).game.items[seal], 1, id);
  }
});

test('the garrison of the Iron Terrace sends us round the whole country for a map', () => {
  const chain = (...priest) => new Visit('stage18', { reputation: 45, gold: 150000 }).at('highgarrison', 'accept').at('bellfounders').at('owlstone').at('cinderwall', 'refuse').at('packbridge').at('locked_book', ...priest);
  const back = (visit) => visit.at('packbridge').at('cinderwall').at('owlstone').at('bellfounders').at('highgarrison');
  const sword = chain('kill');
  assert.ok(sword.has('black_psalter') && sword.game.reputation < 25);
  assert.ok(back(sword).has('book_of_crowns') && !sword.has('pirate_map'));
  const patient = chain('leave').at('veilwick', 'buy');
  assert.ok(patient.has('black_psalter') && patient.game.gold < 100000);
  assert.ok(back(patient).has('book_of_crowns'));
  assert.ok(!new Visit('stage18', { reputation: 90 }).at('highgarrison').game.flags.stage18_errand, 'nobody asks this of a good name');
  assert.ok(!new Visit('stage18', { reputation: 45 }).at('highgarrison', 'refuse').at('bellfounders').game.flags.stage18_pelt);
});

test('the zebra pelt can be had at once for all our gold', () => {
  const visit = new Visit('stage18', { reputation: 45, gold: 12345 }).at('highgarrison', 'accept').at('bellfounders').at('owlstone').at('cinderwall', 'pay');
  assert.ok(visit.game.gold < 12345 && visit.has('zebra_pelt'));
});

test('the star shard sells for ten thousand, or for twenty times that', () => {
  const sale = (...answers) => new Visit('stage18', { won: true, gold: 0, items: { star_shard: 1 } }).at('veilwick', ...answers).game;
  assert.equal(sale('ten').gold, 10000);
  assert.equal(sale('more', 'more', 'two').gold, 200000);
  assert.equal(sale('more', 'more', 'keep').items.star_shard, 1);
});

test('the three wise ones pass us on: badge, gem, orb and stone', () => {
  assert.ok(new Visit('stage19', { won: true, items: { fallen_badge: 1 } }).at('lost_ashmere').has('dawn_gem'));
  assert.ok(!new Visit('stage19', { won: true }).at('lost_ashmere').has('dawn_gem'));
  assert.ok(!new Visit('stage19', { items: { fallen_badge: 1 } }).at('lost_ashmere').has('dawn_gem'));
  assert.ok(new Visit('stage20', { won: true, items: { dawn_gem: 1, old_orb: 1 } }).at('herons_moot').has('sage_stone'));
  assert.ok(!new Visit('stage20', { won: true, items: { dawn_gem: 1 } }).at('herons_moot').has('sage_stone'));
});

test('some gifts wait for a good name, some for a bad one', () => {
  for (const [id, siteId, itemId, good, bad] of [
    ['stage19', 'sunbreak', 'black_lion_pelt', 30, 60], ['stage20', 'harrowmere', 'oathkeeper', 60, 75], ['stage20', 'harrowmere', 'beast_coin', 30, 60], ['stage22', 'isle_of_bells', 'kings_cup', 85, 50],
  ]) {
    assert.ok(new Visit(id, { won: true, reputation: good }).at(siteId).has(itemId), `${itemId} at ${good}`);
    assert.ok(!new Visit(id, { won: true, reputation: bad }).at(siteId).has(itemId), `${itemId} at ${bad}`);
  }
  assert.ok(new Visit('stage21', { reputation: 80 }).at('quarrel_green').has('ivory_lady'));
  assert.ok(new Visit('stage21', { reputation: 30 }).at('quarrel_green').has('sable_fur'));
  const north = { pearlwater: ['dream_circlet', 95], graylag_moot: ['blood_charter', 8], farrow_forge: ['old_diary', 30], sealers_moot: ['oat_loaf', 60], ne_chapel: ['bait_bell', 50] };
  for (const [siteId, [itemId, reputation]] of Object.entries(north)) {
    const visit = new Visit('stage25', { reputation });
    // Freeing itself moves reputation first; what counts is where it stands then.
    assert.ok(visit.at(siteId).has(itemId), `${itemId} at ${reputation}, ${visit.game.reputation} after`);
    assert.ok(!new Visit('stage25', { reputation: 69 }).at(siteId).has(itemId), `${itemId} at 69`);
  }
});

test('the thief and the spy leave the choice to us', () => {
  const [take, refuse] = ['take', 'refuse'].map((answer) => new Visit('stage22').at('penitents_rock', answer));
  assert.ok(take.has('empress_cameo') && !refuse.has('empress_cameo'));
  assert.equal(refuse.game.reputation - take.game.reputation, 10);
  const rich = new Visit('stage22', { gold: 200000 }).at('glass_wick', 'pay');
  assert.ok(rich.has('north_wind'));
  assert.equal(rich.game.gold, 50000);
  assert.ok(!new Visit('stage22', { gold: 149999 }).at('glass_wick', 'pay').has('north_wind'));
});

test('the faithful think the worse of whoever frees them, but not in hidden places and temples', () => {
  const { sites } = content.maps.stage23;
  const costs = sites.filter(({ onFree }) => JSON.stringify(onFree ?? '').includes('"amount":-2'));
  assert.deepEqual(costs.map(({ id }) => id), sites.filter(({ type, owner, hidden }) => type === 'town' && owner === 'enemy' && !hidden).map(({ id }) => id));
});

test('the pearl goes to a pedlar or a dead man, and can be bought back', () => {
  const pearl = { dragon_pearl: 1 };
  assert.equal(new Visit('stormrest', { items: pearl, gold: 0 }).at('fairweather', 'more', 'more', 'third').game.gold, 80000);
  const given = new Visit('stormrest', { won: true, items: pearl }).at('rainprayer', 'give');
  assert.ok(given.has('grave_ring') && !given.has('dragon_pearl'));
  const [give, refuse] = ['give', 'refuse'].map((answer) => new Visit('stormrest', { won: true, items: pearl }).at('rainprayer', answer).game.reputation);
  assert.equal(give - refuse, 3);
  const regret = new Visit('stormrest', { won: true, gold: 200000, flags: { stormrest_pearl_sold: true } });
  assert.ok(!regret.at('fairweather', 'buy').has('dragon_pearl'), 'he does not say that he has it');
  regret.at('rainprayer').at('fairweather', 'buy');
  assert.ok(regret.has('dragon_pearl'));
  assert.equal(regret.game.gold, 50000);
  assert.ok(regret.at('rainprayer', 'give').has('grave_ring'));
});

test('four winds make a flame', () => {
  const items = { north_wind: 1, east_wind: 1, south_wind: 1, west_wind: 1 };
  const visit = new Visit('stormrest', { won: true, items }).at('west_chapel');
  assert.ok(visit.has('fire_crest') && Object.keys(items).every((id) => visit.has(id)));
  assert.ok(!new Visit('stormrest', { won: true, items: { ...items, east_wind: 0 } }).at('west_chapel').has('fire_crest'));
});

test('nobody stands at a lower level than the land asks', () => {
  for (const id of STAGES) for (const { id: squad, members } of content.maps[id].enemies) for (const { level, character } of members) assert.ok(level === undefined ? character : level >= 11 && level <= 29, `${id}.${squad}`);
});

test('beneath the temple one boss follows another', () => {
  const [prince] = content.maps.stage25.enemies;
  const led = ({ members }) => members.find(({ leader }) => leader).character;
  assert.deepEqual([led(prince), led(prince.next), led(prince.next.next), prince.next.next.next], ['corvane', 'malvern', 'baalgrim', undefined]);
  assert.deepEqual([prince, prince.next, prince.next.next].map(({ members }) => Math.max(...members.map(({ level, character }) => level ?? content.characters[character].level))), [26, 29, 30]);
  // His heads and he are drawn as one monster, so they must stand just so.
  assert.deepEqual(prince.next.next.members.map(({ character, row, col }) => [character, row, col]), [['baalgrim_left', 0, 0], ['baalgrim_right', 0, 2], ['baalgrim', 1, 1]]);
});

test('the Empress and the mage take the swords of whoever lays them down', () => {
  for (const [mapId, sceneId, amount] of [['stage24', 'stage24_offer', -2], ['stage25', 'stage25_malvern_asks', -5]]) {
    for (const id of [sceneId, `${sceneId}_again`]) {
      const { choices } = Object.values(content.story.scenes[id].nodes).find((node) => node.choices);
      assert.deepEqual(choices.find((choice) => choice.id === 'yield').effects, [{ type: 'squadSurrenders' }, { type: 'reputation', amount }], mapId);
    }
  }
});

test('an offer is made at length once, and in one line after that', () => {
  const bosses = (enemies) => enemies.filter(({ boss }) => boss).flatMap((one) => { const all = []; for (; one; one = one.next) all.push(one); return all; });
  for (const [mapId, sceneId] of [['stage07', 'stage07_casimir_offers'], ['stage24', 'stage24_offer'], ['stage25', 'stage25_malvern_asks']]) {
    const game = sim.createGame(content, { seed: 3, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    const { onMeet } = bosses(content.maps[mapId].enemies).find((one) => JSON.stringify(one.onMeet).includes(`"${sceneId}"`));
    game.dialogueQueue = [];
    for (let i = 0; i < 3; i++) applyEffects(content, game, onMeet, { squadId: null });
    assert.deepEqual(game.dialogueQueue.map((one) => one.sceneId), [sceneId, `${sceneId}_again`, `${sceneId}_again`]);
  }
});

test('each ending is told at length, and everybody has a parting', () => {
  assert.deepEqual(Object.keys(tales).sort(), endings.list.map(({ id }) => id).sort());
  for (const [id, lines] of Object.entries(tales)) assert.ok(lines.length >= 8 && lines.length <= 20 && lines.every((line) => line.length < 170), id);
  assert.deepEqual(Object.keys(partings).sort(), Object.keys(endings.partings).sort());
});
