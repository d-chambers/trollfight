// Stages 10 to 17, Skyholm, Cloudmoor and the Underhall: the numbers that must not drift, and who gives, asks, joins and betrays,
// played through the real rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyEffects } from '../../src/sim/script.js';
import { content, mainSquad, sim } from '../sim/helpers.js';

const STAGES = ['stage10', 'stage11', 'stage12', 'stage13', 'stage14', 'stage15', 'stage16', 'stage17', 'skyholm', 'cloudmoor', 'underhall'];
const SEALS = ['agate', 'amber', 'amethyst', 'beryl', 'cross', 'garnet', 'jade', 'lapis', 'malachite', 'onyx', 'sardonyx', 'turquoise'].map((stone) => `seal_${stone}`);

/** A stage begun, or gone back to after it was won. `at` puts the leader's squad down on a place and answers whoever speaks. */
class Visit {
  constructor(mapId, { won = false, flags = {}, items = {}, reputation = 50, gold = 30000, alignment, sex, friends = [], mapsWon = [] } = {}) {
    const game = this.game = sim.createGame(content, { seed: 3, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
    this.heard = [];
    this.talk();
    Object.assign(game, { mapsOpen: STAGES, mapsWon: won ? [mapId, ...mapsWon] : mapsWon, reputation, gold });
    if (sex) game.sex = sex;
    Object.assign(game.flags, flags);
    Object.assign(game.items, items);
    if (alignment !== undefined) game.units[game.leaderId].stats.ali = alignment;
    applyEffects(content, game, friends.map((characterId) => ({ type: 'recruit', characterId })));
    const started = sim.issue(content, game, { type: 'startMap', mapId });
    assert.ok(started.ok, `${mapId}: ${started.reason}`);
    this.talk();
    this.heard = [];
  }

  talk(answers = []) {
    while (sim.activity(this.game) === 'dialogue') {
      const { sceneId } = this.game.dialogue, { choices } = sim.dialogueView(content, this.game);
      if (this.heard.at(-1) !== sceneId) this.heard.push(sceneId);
      const wanted = choices.find(({ id }) => id === answers[0]);
      if (wanted) answers.shift();
      const done = sim.issue(content, this.game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: (wanted ?? choices[0]).id } : { type: 'dialogueNext' });
      assert.ok(done.ok, `${sceneId}: ${done.reason}`);
    }
  }

  at(siteId, ...answers) {
    const { map } = this.game, { x, y } = content.maps[map.id].sites.find(({ id }) => id === siteId);
    const squad = map.deployed[mainSquad(this.game).id];
    Object.assign(squad, { siteId: null, visited: null, x: x + 0.9, y: y + 0.5, path: [], state: 'idle' });
    map.sites[siteId].found = true;
    const sent = sim.issue(content, this.game, { type: 'move', squadId: squad.id, to: { x: x + 0.5, y: y + 0.5 } });
    assert.ok(sent.ok, `${siteId}: ${sent.reason}`);
    for (let i = 0; i < 60 && this.game.map?.status === 'running'; i++) { sim.step(content, this.game); this.talk(answers); }
    return this;
  }

  /** What happens as the boss is met (`onMeet`) or has fallen (`onBeaten`). */
  boss(when, ...answers) {
    const { [when]: effects } = content.maps[this.game.map.id].enemies.find(({ boss }) => boss);
    applyEffects(content, this.game, effects, { squadId: mainSquad(this.game).id });
    // A scene that waits begins with the next step.
    for (let i = 0; i < 3; i++) { sim.step(content, this.game); this.talk(answers); }
    return this;
  }

  has(itemId) { return (this.game.items[itemId] ?? 0) > 0; }

  army(characterId) { return Object.values(this.game.units).some(({ character }) => character === characterId); }

  /** Who stands with somebody: classes and levels. */
  company(characterId) {
    const squad = Object.values(this.game.squads).find(({ leaderId }) => this.game.units[leaderId].character === characterId);
    return squad?.members.map(({ unitId }) => this.game.units[unitId]).map((unit) => `${unit.character ?? unit.class} ${unit.level}`).sort().join(', ');
  }
}

test('each stage has its deadline, its crowd of enemies, its treasures and its people', () => {
  const numbers = STAGES.map((id) => {
    const { deadline, enemyLimit, buried, enemies, sites } = content.maps[id];
    return [id, deadline, enemyLimit, buried.length, sites.filter(({ population }) => population).length, sites.filter(({ hidden, type }) => hidden && type === 'town').length, enemies.length, enemies[1].times];
  });
  assert.deepEqual(numbers, [
    ['stage10', 4, 9, 2, 11, 2, 9, 5], ['stage11', 5, 10, 4, 12, 1, 10, 5], ['stage12', 4, 8, 2, 9, 0, 9, 5], ['stage13', 5, 9, 4, 13, 1, 10, 5],
    ['stage14', 5, 10, 10, 16, 2, 10, 6], ['stage15', 5, 10, 7, 15, 0, 10, 6], ['stage16', 4, 8, 4, 10, 0, 8, 5], ['stage17', 4, 9, 6, 10, 0, 9, 5],
    ['skyholm', 3, 7, 4, 8, 0, 8, 5], ['cloudmoor', 3, 7, 3, 11, 3, 8, 5], ['underhall', 3, 8, 2, 11, 8, 8, 5],
  ]);
});

test('the bosses are who they were, at the level they had', () => {
  const led = STAGES.map((id) => content.maps[id].enemies[0].members.find(({ leader }) => leader)).map(({ character, level }) => `${character ?? 'nobody'} ${level}`);
  assert.deepEqual(led, ['vesna 12', 'osric_hale 15', 'skarn 16', 'silvane 17', 'baron_loach 18', 'azhira 19', 'malachar 20', 'corvane 21', 'ser_ignace 17', 'dame_halla 17', 'azgarth 18']);
});

test('every place speaks before and after the victory, and can be freed and gone back to', () => {
  for (const id of STAGES) {
    for (const { id: siteId, type, owner, text, textAfter } of content.maps[id].sites) {
      assert.ok(text && textAfter, `${id}.${siteId}`);
      if (owner === 'enemy' && type !== 'base') assert.equal(new Visit(id).at(siteId).game.map.sites[siteId].owner, 'player', `${id}.${siteId}`);
      assert.equal(new Visit(id, { won: true, gold: 500000 }).at(siteId).game.map.id, id);
    }
  }
});

test('the seals wait for the tablet, and come once', () => {
  for (const [id, siteId, seal] of [
    ['stage10', 'hollin_gard', 'seal_lapis'], ['stage14', 'cloister_end', 'seal_turquoise'], ['stage15', 'north_temple', 'seal_jade'],
    ['stage17', 'mid_temple', 'seal_sardonyx'], ['skyholm', 'coal_temple', 'seal_malachite'], ['cloudmoor', 'lark_temple', 'sugar_house'],
  ]) {
    assert.ok(!new Visit(id, { won: true }).at(siteId).has(seal), id);
    assert.ok(!new Visit(id, { items: { tablet: 1 } }).at(siteId).has(seal), `${id}: not before the victory`);
    assert.equal(new Visit(id, { won: true, items: { tablet: 1 } }).at(siteId).at(siteId).game.items[seal], 1, id);
  }
});

test('Pim gets her honey, and gives a horse for it', () => {
  const kind = (options) => new Visit('stage10', { reputation: 60, alignment: 60, ...options });
  const promised = kind().at('lowmarket', 'yes');
  assert.ok(!promised.has('golden_comb'));
  promised.at('bee_chapel').at('bee_chapel');
  assert.equal(promised.game.items.golden_comb, 1);
  promised.at('lowmarket').at('bee_chapel');
  assert.ok(promised.has('horse_idol') && !promised.has('golden_comb'));
  const refused = kind().at('lowmarket', 'no').at('bee_chapel');
  assert.ok(!refused.has('golden_comb'));
  assert.equal(kind().at('lowmarket', 'yes').game.reputation - refused.game.reputation, 13);
  assert.deepEqual(kind({ alignment: 40 }).at('lowmarket').heard, []);
  assert.deepEqual(kind({ reputation: 30 }).at('lowmarket').heard, []);
  const treat = new Visit('stage10', { won: true, flags: { stage10_pim_promised: true }, items: { sugar_house: 1 } }).at('lowmarket', 'yes');
  assert.ok(treat.has('seal_onyx') && !treat.has('sugar_house'));
});

test('the collector swaps the silver horse for one of three things', () => {
  const swap = (answer) => new Visit('stage10', { won: true, gold: 0, items: { horse_idol: 1 } }).at('umberlow', answer);
  assert.equal(swap('gold').game.gold, 10000);
  assert.ok(swap('staff').has('grave_staff') && swap('stone').has('drake_stone'));
  assert.ok(swap('no').has('horse_idol') && swap('no').game.reputation === 45);
});

test('Vesna can be spared by somebody well spoken of, while Highwing stands', () => {
  const beaten = (options, ...answers) => new Visit('stage10', options).boss('onBeaten', ...answers);
  const joined = beaten({ reputation: 60, sex: 'm' }, 'spare', 'join');
  assert.equal(joined.company('vesna'), 'titan 11, titan 11, vesna 12');
  assert.equal(joined.game.reputation, 63);
  assert.equal(beaten({ reputation: 60, sex: 'm' }, 'kill').game.reputation, 50);
  assert.equal(beaten({ reputation: 60, sex: 'm' }, 'spare', 'refuse').game.reputation, 50);
  assert.deepEqual(beaten({ reputation: 57, sex: 'm' }).heard, []);
  assert.deepEqual(beaten({ reputation: 57, sex: 'f' }).heard, ['stage10_vesna_beaten']);
  assert.deepEqual(beaten({ reputation: 90, mapsWon: ['stage17'] }).heard, []);
});

test('Hearthmoot gives what people deserve', () => {
  const got = (reputation) => ['plague_idol', 'rat_harp', 'forest_pendant'].filter((itemId) => new Visit('stage11', { reputation }).at('hearthmoot').has(itemId));
  assert.deepEqual([15, 50, 85].map(got), [['plague_idol'], ['rat_harp'], ['forest_pendant']]);
});

test('a middling name earns the goblet, the medal asks for a fair one', () => {
  for (const [id, siteId, itemId, good, bad] of [
    ['stage11', 'far_end', 'gold_goblet', 40, 60], ['stage11', 'far_end', 'gold_goblet', 25, 24], ['stage13', 'sunk_bells', 'silver_medal', 40, 39], ['stage15', 'white_throne', 'seal_cloak', 36, 35],
  ]) {
    assert.ok(new Visit(id, { won: true, reputation: good }).at(siteId).has(itemId), `${itemId} at ${good}`);
    assert.ok(!new Visit(id, { won: true, reputation: bad }).at(siteId).has(itemId), `${itemId} at ${bad}`);
  }
  const thief = (answer) => new Visit('stage15', { won: true, reputation: 35 }).at('white_throne', answer);
  assert.ok(thief('yes').has('lost_medallion') && thief('yes').game.reputation === 32 && !thief('no').has('lost_medallion'));
});

test('the moon rose has two buyers', () => {
  for (const [id, siteId, price, sold, kept] of [['stage11', 'rimewell', 50000, 3, 6], ['cloudmoor', 'dew_school', 100000, 2, 5]]) {
    const sale = (answer) => new Visit(id, { won: true, gold: 0, items: { moon_rose: 1 } }).at(siteId, answer);
    assert.deepEqual([sale('sell').game.gold, sale('sell').game.reputation, sale('sell').has('moon_rose')], [price, 50 - sold, false]);
    assert.deepEqual([sale('no').game.gold, sale('no').game.reputation, sale('no').has('moon_rose')], [0, 50 - kept, true]);
    assert.equal(sale('less').game.reputation, 50);
  }
});

test('those who wait in temples and towns join with their people, and can be asked again', () => {
  for (const [id, siteId, who, company, options] of [
    ['stage12', 'vale_temple', 'rosalind_hask', 'hellhound 12, hellhound 12, rosalind_hask 14', { reputation: 70 }],
    ['stage13', 'statue_temple', 'selwyn_marsh', 'rock_golem 14, rock_golem 14, selwyn_marsh 15', { items: { light_bell: 1 } }],
    ['stage14', 'almsbury', 'tristam', 'cleric 14, cleric 14, tristam 16, wizard 14, wizard 14', { reputation: 80 }],
    ['stage16', 'lost_temple', 'liriel', 'angel 17, angel 17, iron_golem 16, liriel 18', { reputation: 70 }],
  ]) {
    const yes = new Visit(id, options).at(siteId, 'yes'), no = new Visit(id, options).at(siteId, 'no');
    assert.equal(yes.company(who), company);
    assert.equal(yes.game.reputation - no.game.reputation, 10, id);
    assert.ok(!no.army(who));
    assert.ok(yes.at(siteId).heard.length === 1, `${who} does not ask twice`);
    if (who !== 'selwyn_marsh') assert.ok(no.at(siteId, 'yes').army(who), `${who} waits`);
  }
  assert.ok(!new Visit('stage12', { reputation: 50 }).at('vale_temple').army('rosalind_hask'));
  assert.ok(!new Visit('stage16', { reputation: 50 }).at('lost_temple').army('liriel'));
});

test('the bell that wakes the stone man is given to the Pole Star, once somebody has told us of it', () => {
  const visit = new Visit('stage13', { reputation: 60, items: { pole_star: 1 } }).at('drowned_ward');
  assert.ok(!visit.has('light_bell'));
  visit.at('potters_reach').at('drowned_ward');
  assert.ok(visit.has('light_bell') && visit.at('statue_temple', 'yes').army('selwyn_marsh'));
  assert.ok(!new Visit('stage13', { reputation: 60 }).at('potters_reach').at('drowned_ward').has('light_bell'));
  assert.ok(!new Visit('stage13', { reputation: 40, items: { pole_star: 1 } }).at('potters_reach').at('drowned_ward').has('light_bell'));
});

test('Almsbury hides a prince from most, and a thief comes for the rest', () => {
  assert.deepEqual(new Visit('stage14', { reputation: 30, items: { glory_key: 1 } }).at('almsbury', 'yes').heard, ['stage14_tristam']);
  const thief = (answer) => new Visit('stage14', { reputation: 40 }).at('almsbury', answer);
  assert.ok(thief('yes').has('moor_jewel') && !thief('no').has('moor_jewel'));
  assert.equal(thief('no').game.reputation - thief('yes').game.reputation, 5);
  assert.deepEqual(new Visit('stage14', { won: true, reputation: 40 }).at('almsbury').heard, []);
});

test('the house with the mark, the sappers and the book that temples burn', () => {
  // The main leader is never asked in; another squad is, and it may cost them all.
  assert.deepEqual(new Visit('stage14').at('pinfold').heard, []);
  const ask = (answer) => { const visit = new Visit('stage14'); applyEffects(content, visit.game, content.maps.stage14.sites.find(({ id }) => id === 'pinfold').onFree, {}); sim.step(content, visit.game); visit.talk([answer]); return visit; };
  assert.ok(ask('yes').has('oat_loaf') && ask('yes').game.reputation === 52);
  assert.ok(new Visit('stage14', { won: true }).at('pinfold', 'yes').has('old_diary'));
  assert.ok(new Visit('stage14').at('paper_lane', 'yes').has('miners_powder') && !new Visit('stage14').at('paper_lane', 'no').has('miners_powder'));
  assert.ok(!new Visit('stage14').at('cloister_end', 'yes').has('black_psalter'), 'Tobit only knows whoever gave him the censer');
  const book = new Visit('stage14', { flags: { censer_given: true } }).at('cloister_end', 'yes');
  assert.ok(book.has('black_psalter') && book.at('almsbury').has('black_psalter') && !book.at('field_temple').has('black_psalter'));
});

test('the black psalter sells in the fen, to a bad name only', () => {
  const sale = (answer, reputation = 40) => new Visit('stage16', { reputation, gold: 0, items: { black_psalter: 1 } }).at('bogmoot', answer).game;
  assert.deepEqual([sale('low').gold, sale('high').gold, sale('no').items.black_psalter, sale('high', 60).items.black_psalter], [100000, 200000, 1, 1]);
});

test('gifts that need no asking', () => {
  assert.ok(new Visit('stage15').at('freehold_nor').has('ember_blade') && new Visit('stage15').at('kelda_moot').has('hiring_fair'));
  for (const [id, siteId, itemId] of [['stage14', 'marrowick', 'undying_law'], ['stage16', 'black_sluice', 'grave_staff'], ['skyholm', 'ember_gard', 'undying_law'], ['skyholm', 'skyholm', 'harbour_light'], ['cloudmoor', 'curlew_fair', 'mercy_ark'], ['underhall', 'ash_cloister', 'demon_ark']]) {
    assert.equal(new Visit(id, { won: true }).at(siteId).at(siteId).game.items[itemId], 1, `${id}.${itemId}`);
    if (siteId !== id && siteId !== 'marrowick' && siteId !== 'black_sluice') assert.ok(!new Visit(id).at(siteId).has(itemId), `${id}.${itemId} before the victory`);
  }
  assert.ok(new Visit('stage17', { friends: ['kestrin'] }).at('wing_chapel').has('oat_loaf') && !new Visit('stage17').at('wing_chapel').has('oat_loaf'));
});

test('three stones make the tablet, and the goddess says so to a good name', () => {
  assert.deepEqual(new Visit('stage17', { won: true, reputation: 80 }).at('highwing').at('highwing').heard, ['stage17_stones']);
  assert.deepEqual(new Visit('stage17', { won: true, reputation: 60 }).at('highwing').heard, []);
  const stones = { old_orb: 1, dawn_gem: 1, sage_stone: 1 };
  const visit = new Visit('stage17', { won: true, reputation: 80, items: stones }).at('highwing').at('highwing');
  assert.equal(visit.game.items.tablet, 1);
  assert.ok(Object.keys(stones).every((itemId) => !visit.has(itemId)));
});

test('Vesna finds Casimir Dray under the palace, and he remembers Hale', () => {
  const found = (answer) => new Visit('stage17', { friends: ['vesna'] }).boss('onBeaten', answer);
  assert.equal(found('yes').company('casimir_dray'), 'casimir_dray 18');
  assert.ok(found('no').has('whisper_edge') && !found('no').army('casimir_dray'));
  assert.deepEqual(new Visit('stage17').boss('onBeaten').heard, ['stage17_shut_door'], 'without her somebody says what was missed');
  assert.deepEqual(found('yes').heard, ['stage17_dray']);
  assert.ok(JSON.stringify(content.maps.stage11.onWin).includes('long_regret'));
});

test('bosses know whom they have before them', () => {
  for (const [id, who, scene] of [
    ['stage11', 'casimir_dray', 'stage11_hale_and_dray'], ['stage12', 'rosalind_hask', 'stage12_skarn_and_rosalind'], ['stage13', 'selwyn_marsh', 'stage13_silvane_and_selwyn'],
    ['stage14', 'rosalind_hask', 'stage14_loach_and_rosalind'], ['stage14', 'tristam', 'stage14_loach_and_tristam'], ['stage15', 'liriel', 'stage15_azhira_and_liriel'],
    ['stage17', 'rosalind_hask', 'stage17_corvane_and_rosalind'], ['stage17', 'tristam', 'stage17_corvane_and_tristam'], ['cloudmoor', 'ser_ignace', 'cloudmoor_halla_and_ignace'],
  ]) {
    const visit = new Visit(id, { friends: [who] }), squad = mainSquad(visit.game), unit = Object.values(visit.game.units).find(({ character }) => character === who);
    // Somebody makes room for them beside the leader.
    squad.members.find(({ unitId }) => unitId !== squad.leaderId).unitId = unit.id;
    assert.deepEqual(visit.boss('onMeet').heard, [scene], `${id} ${who}`);
  }
  for (const id of STAGES) assert.equal(new Visit(id).boss('onMeet').boss('onMeet').heard.length, 1, `${id}: the leader is spoken to once`);
  const sisters = new Visit('stage15', { friends: ['liriel'] }).boss('onBeaten');
  assert.deepEqual([sisters.heard, sisters.game.reputation], [['stage15_sisters'], 55]);
});

test('the holy knights follow the Pole Star, a good name and a clean heart', () => {
  for (const [id, who, company] of [['skyholm', 'ser_ignace', 'fire_drake 16, ser_ignace 17'], ['cloudmoor', 'dame_halla', 'dame_halla 17, ice_drake 16']]) {
    const good = { reputation: 60, alignment: 70, items: { pole_star: 1 } };
    assert.equal(new Visit(id, good).boss('onBeaten').company(who), company);
    for (const lacking of [{ reputation: 59 }, { alignment: 69 }, { items: {} }]) assert.ok(!new Visit(id, { ...good, ...lacking }).boss('onBeaten').army(who), JSON.stringify(lacking));
  }
  assert.ok(!new Visit('skyholm', { won: true, friends: ['ser_ignace'] }).at('skyholm').has('harbour_light'));
});

test('the smiths of Skyholm give one circlet, or ninety-nine for all the seals', () => {
  assert.ok(new Visit('skyholm', { won: true, items: { pole_star: 1 } }).at('wyvern_gard', 'no').has('dream_circlet'));
  const all = { pole_star: 1, ...Object.fromEntries(SEALS.map((seal) => [seal, 1])) };
  const kept = new Visit('skyholm', { won: true, items: all }).at('wyvern_gard', 'no', 'no');
  assert.ok(SEALS.every((seal) => kept.has(seal)));
  kept.at('wyvern_gard', 'yes');
  assert.ok(SEALS.every((seal) => !kept.has(seal)) && kept.game.items.dream_circlet >= 99);
});

test('Azgarth bargains with the hated and the hard, and everybody knows it afterwards', () => {
  const dark = { reputation: 40, alignment: 30, items: { dawnbringer: 1 } };
  const pact = new Visit('underhall', dark).boss('onBeaten', 'yes');
  assert.equal(pact.company('azgarth'), 'azgarth 18, phantom 17, phantom 17, werewolf 17, werewolf 17');
  assert.ok(pact.game.flags.azgarth_pact && !pact.has('dawnbringer') && pact.game.reputation === 25);
  const no = new Visit('underhall', dark).boss('onBeaten', 'no');
  assert.ok(!no.army('azgarth') && no.has('dawnbringer') && no.game.reputation === 45);
  for (const lacking of [{ reputation: 41 }, { alignment: 31 }, { items: {} }]) assert.deepEqual(new Visit('underhall', { ...dark, ...lacking }).boss('onBeaten').heard, []);

  const cursed = (options) => new Visit('underhall', { won: true, flags: { azgarth_pact: true }, ...options });
  assert.equal(cursed().at('pitch_fair').at('pitch_fair').game.reputation, 48);
  assert.equal(cursed().at('blind_school').game.reputation, 50);
  const shrine = cursed().at('pale_shrine');
  assert.ok(['grave_staff', 'grave_ring', 'blood_charter'].every((itemId) => shrine.has(itemId)) && shrine.game.reputation === 44);
  assert.ok(cursed({ reputation: 35 }).at('slag_town').has('blood_charter') && !cursed().at('slag_town').has('blood_charter') && !cursed().at('ash_cloister').has('demon_ark'));
  const thief = (answer) => new Visit('underhall', { won: true, reputation: 35 }).at('slag_town', answer);
  assert.ok(thief('yes').has('forbidden_book') && thief('yes').game.reputation === 30 && thief('no').game.reputation === 38);
});

test('the gates open for the sword, and lead where they should', () => {
  for (const [id, to] of [['stage11', 'cloudmoor'], ['stage12', 'skyholm'], ['stage13', 'cloudmoor'], ['stage16', 'underhall'], ['skyholm', 'cloudmoor'], ['cloudmoor', 'skyholm']]) {
    const gate = content.maps[id].sites.find(({ type }) => type === 'gate');
    assert.ok(gate.hidden && gate.opens === to, id);
  }
});
