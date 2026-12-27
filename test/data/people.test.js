import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRng } from '../../src/core/rng.js';
import { content } from '../../src/data/index.js';
import { createGame, validateContent } from '../../src/sim/index.js';
import { statsAt, STATS, ELEMENTS, makeUnit, battleUnit, enlist } from '../../src/sim/units.js';

const { characters, classes, actions, items, squads, story } = content;
const person = (character, level) => makeUnit(content, { id: 'u1', character, level, rng: createRng(1) });
const numbers = (unit) => STATS.map((stat) => unit.stats[stat]).join();
const guard = (unit, night = false) => ELEMENTS.map((element) => statsAt(content, unit, night).resist[element]).join();

/** Level, class, the seven numbers, the six resistances, affinity: from the saved pages, for everybody who fights. */
const TABLE = `
osmer 4 wizard 102,49,65,75,51,42,54
aldous_fenn 4 knight 98,67,66,57,60,65,53
rusk_tolland 5 brawler 120,76,72,57,57,43,59
kestrin 5 eagleman 105,72,87,81,71,62,68
halvard_brock 6 beast_tamer 120,79,70,56,53,54,46
mordane 8 mage 116,63,81,103,57,32,48
morwen_thistle 10 witch 125,74,94,121,59,47,68
garrick_stroud 9 knight 132,96,89,76,55,65,50
baruk 9 beast_tamer 141,98,86,69,53,43,41
casimir_dray 11 general 148,116,122,104,62,82,56 55,39,45,41,31,74 55
casimir_dray 18 general 216,158,164,139,62,82,56 55,39,45,41,31,74 55
corvane 12 dark_prince 162,124,111,104,59,46,57 54,46,40,39,55,36 45
corvane 21 dark_prince 211,178,156,149,63,36,57 56,48,42,41,65,26 40
corvane 26 dark_prince 242,208,181,174,67,26,57 58,50,44,43,75,16 35
ilse_faraday 10 priestess 137,87,110,120,59,72,61
nerissa 13 nixie 169,123,127,141,59,63,51
vesna 12 priestess 149,97,123,134,63,53,53
osric_hale 15 general 167,140,146,124,61,53,59 58,45,41,49,55,37 42
rosalind_hask 14 battle_maiden 159,110,129,132,58,60,59 46,38,52,60,15,65 65
skarn 16 crowman 215,142,167,145,56,38,62
selwyn_marsh 15 mage 157,98,124,158,50,50,48
silvane 17 puppet_master 158,102,153,153,62,70,48
tristam 16 general 200,145,151,128,63,65,61 58,41,37,43,25,55 60
baron_loach 18 noble 221,123,159,159,51,31,49 29,46,42,29,69,21 35
cardinal_voss 24 noble 282,153,195,195,59,39,45 28,47,41,30,51,29 64
azhira 19 fallen_seraph 184,139,157,186,70,67,50 35,45,48,45,17,77 52
liriel 18 cherub 173,129,130,173,65,75,56 31,42,44,41,24,66 50
malachar 20 sorcerer 168,115,142,189,60,21,45
bram 22 gemini 275,200,154,120,54,40,45 48,27,35,39,50,30 60
bors 22 gemini 275,210,147,132,58,60,55 32,53,45,41,30,50 40
iwaro 23 ninja_master 231,183,216,187,56,22,56
general_sabran 25 general 258,200,206,174,60,34,54 51,54,43,27,72,52 82
general_thorold 26 general 276,206,212,179,65,62,51 68,24,67,73,63,61 40
edmund_hask 27 highlander 275,212,185,181,64,72,50 53,41,46,40,26,54 60
ysolde 28 black_queen 287,146,184,247,69,45,63 35,40,38,41,58,40 67
malvern 29 wise_man 328,168,203,255,70,37,65 30,44,47,39,70,27 26
baalgrim 30 dark_god 410,255,195,145,80,0,63 52,58,57,75,84,23 0
baalgrim_right 30 dark_god_right 412,253,169,176,80,0,56 61,85,15,56,52,52 0
baalgrim_left 30 dark_god_left 415,250,167,178,80,0,53 60,5,85,58,18,77 0
ser_ignace 17 dragoon 198,149,131,128,62,78,60 70,56,58,62,50,50 94
dame_halla 17 dragoon 176,137,139,140,62,75,64 70,56,58,62,50,50 94
ser_anselm 21 dragoon 230,177,155,148,58,50,63 70,56,58,62,50,50 94
azgarth 18 archfiend 206,164,153,177,72,0,53 53,42,52,48,86,4 20`.trim().split('\n').map((line) => line.split(' '));

test('everybody of the campaign has the exact numbers of the reference', () => {
  for (const [id, level, classId, stats, resist, affinity] of TABLE) {
    const unit = person(id, Number(level));
    assert.deepEqual([unit.class, numbers(unit)], [classId, stats], `${id} at ${level}`);
    if (resist) assert.deepEqual([guard(unit), statsAt(content, unit, false).affinity], [resist, Number(affinity)], `${id} at ${level}`);
  }
  const listed = new Set(TABLE.map(([id]) => id));
  assert.deepEqual(Object.values(characters).filter((one) => one.class && !listed.has(one.id)).map(({ id }) => id).sort(), ['lorcan_vale', 'ysolt_marr']);
});

test('who joins comes at the level the reference gives, and the hour may be easier or harder', () => {
  assert.equal(numbers(person('tristam')), '200,145,151,128,63,65,61');
  assert.equal(person('corvane').level, 12);
  // One level less on easy and two more on hard still mean the same man, not the next one.
  assert.equal(guard(person('corvane', 11)), '54,46,40,39,55,36');
  assert.equal(guard(person('corvane', 14)), '54,46,40,39,55,36');
  assert.equal(guard(person('corvane', 20)), '56,48,42,41,65,26');
  assert.equal(guard(person('corvane', 28)), '58,50,44,43,75,16');
});

test('the werewolf of Moonmere is as strong by day as by night, but easier to hurt', () => {
  const wolf = person('lorcan_vale');
  const [day, night] = [false, true].map((isNight) => statsAt(content, wolf, isNight));
  assert.deepEqual(['hp', 'str', 'agi', 'int'].map((stat) => day[stat]), [112, 91, 92, 70]);
  assert.deepEqual(['hp', 'str', 'agi', 'int'].map((stat) => night[stat]), [112, 91, 92, 70]);
  assert.deepEqual([day.form, guard(wolf, false)], ['werewolf_day', '44,36,40,34,40,40']);
  assert.deepEqual([night.form, guard(wolf, true)], ['werewolf', '71,72,77,78,92,11']);
  const blows = (isNight) => battleUnit(content, wolf, { row: 0, col: 0 }, { night: isNight, terrain: 'plain', bonus: 0 }).actions;
  assert.deepEqual([blows(false), blows(true)], [[1, 1], [3, 3]]);
});

test('nobody can change into the class of a single person, and all of it exists', () => {
  const single = ['dark_prince', 'general', 'highlander', 'noble', 'fallen_seraph', 'gemini', 'black_queen', 'wise_man',
    'dark_god', 'dark_god_right', 'dark_god_left', 'dragoon', 'archfiend'];
  for (const id of single) assert.ok(classes[id] && !classes[id].from && classes[id].canLead, id);
  for (const { id, rows = [], hires = [] } of [...Object.values(classes), ...Object.values(characters)]) {
    for (const { action, turns = [] } of rows) for (const one of [action, ...turns.flat()]) assert.ok(actions[one], `${id}: ${one}`);
    for (const one of hires) assert.ok(classes[one], `${id} hires ${one}`);
  }
});

test('recruits get no name that belongs to somebody in the story', () => {
  const known = new Set(Object.values(characters).flatMap(({ name }) => name.split(' ')).concat(['Maud', 'Edric']));
  for (const list of Object.values(story.names)) {
    assert.equal(new Set(list).size, list.length);
    assert.deepEqual(list.filter((name) => known.has(name)), []);
  }
});

test('everybody hired in a long campaign has a name of his own, never that of the class', () => {
  const classNames = new Set(Object.values(classes).map(({ name }) => name));
  const game = createGame(content, { seed: 3, leaderName: 'Abel', answers: ['a', 'b', 'c', 'a', 'b', 'c'] });
  for (const classId of ['knight', 'priestess', 'dragon']) {
    for (let i = 0; i < 400; i++) {
      // The army is always full: whoever came first goes.
      const ids = Object.keys(game.units).filter((id) => id !== game.leaderId);
      if (ids.length + 1 >= content.rules.maxUnits) delete game.units[ids[0]];
      assert.ok(!classNames.has(enlist(content, game, { class: classId, level: 1 }).name));
      const names = Object.values(game.units).map(({ name }) => name);
      assert.equal(new Set(names).size, names.length);
    }
  }
  const few = { ...content, story: { ...story, names: { ...story.names, beast: story.names.beast.slice(0, 100) } } };
  assert.deepEqual(validateContent(few), ['names.beast: are fewer than an army may have people']);
});

test('the squads of a new game have two large creatures in front where the reference has them', () => {
  for (const id of ['back_door', 'high_road']) {
    assert.deepEqual(squads[id].members.filter(({ row }) => row === 0).map((one) => one.class), ['giant', 'hellhound']);
  }
});

test('story items cost what they cost, and none can be used', () => {
  const price = {
    pole_star: 10, kings_cup: 10, queens_bracelet: 10, moon_rose: 200, beast_plume: 21000, wicked_censer: 29300, horse_idol: 460,
    black_psalter: 158000, fallen_badge: 21300, dawn_gem: 42000, old_orb: 9900, sage_stone: 2100, tablet: 3000, golden_bough: 50000,
    black_pearl: 82000, glory_key: 240, moor_jewel: 36200, book_of_manners: 42000, golden_comb: 70000, sugar_house: 8400, light_bell: 10,
    undying_law: 175000, gnome_gold: 80000, forest_pendant: 54000, rat_harp: 123900, plague_idol: 156000, gold_goblet: 163000,
    silver_medal: 135000, lost_medallion: 168200, pirate_map: 195000, book_of_crowns: 417900, heaven_idol: 187000, zebra_pelt: 144000,
    rainbow_shell: 131350, star_shard: 132800, black_lotus: 89000, time_scales: 189000, greedy_mill: 219600, silver_cloak: 124000,
    silent_statue: 13300, black_lion_pelt: 133000, beast_coin: 133600, empress_cameo: 135400, ivory_lady: 168700, sable_fur: 149300,
    sky_book: 100000, mercy_ark: 171300, demon_ark: 178000, forbidden_book: 198000, big_trophy: 241000, dragon_pearl: 100, fire_crest: 655350,
  };
  for (const seal of ['agate', 'beryl', 'lapis', 'amber', 'cross', 'onyx', 'turquoise', 'malachite', 'sardonyx', 'amethyst', 'garnet', 'jade']) price[`seal_${seal}`] = 10;
  const story = Object.values(items).filter(({ type }) => type === 'story');
  assert.deepEqual(Object.fromEntries(story.map(({ id, price: own }) => [id, own])), price);
  assert.ok(story.every((one) => !one.use && !one.target && one.text.length <= 90));
  const { type, kind, element, stats, price: worth, rare } = items.dawnbringer;
  assert.deepEqual([type, kind, element, stats, worth, rare], ['equipment', 'sword', 'holy', { str: 20 }, 351900, true]);
});
