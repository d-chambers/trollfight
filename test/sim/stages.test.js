// What a stage of the campaign may use, on a small field made here: gates, visits, talks before battles, followers of a boss, endings.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joinSquad } from '../../src/sim/newgame.js';
import { applyEffects } from '../../src/sim/script.js';
import { content as real, mainSquad, sim, skipTalk } from './helpers.js';

const ROW = '.'.repeat(24);
const flag = (name, value = true) => ({ type: 'flag', flag: name, value });
const say = (id, more = {}) => ({ [id]: { id, start: 'a', nodes: { a: { lines: [{ speaker: null, text: 'Words.' }], ...more } } } });
const boss = (more = {}) => ({ id: 'chief', name: 'The Chief', tactic: 'best', times: 1, order: 'hold', boss: true, members: [{ class: 'knight', level: 1, row: 0, col: 1, leader: true }], ...more });
const town = (id, x, y, more = {}) => ({ id, name: id, type: 'town', x, y, owner: 'enemy', population: 5000, morale: 50, favour: 50, text: `${id} before`, ...more });

/** The real content with two small maps of our own: `field`, won over its boss, and `isle` behind it. */
function world({ field = {}, isle = {}, scenes = {}, endings } = {}) {
  const map = (id, more) => ({
    id, name: id, briefing: 'A small place.', width: 24, height: 10, terrain: Array(10).fill(ROW), overlay: Array(10).fill(ROW), music: 'march', startHour: 6, deadline: 3,
    enemyLimit: 3, spawnHours: 1, buried: [], wild: [], events: [], goals: [{ text: 'Win', when: { type: 'bossFallen' } }], unlocks: [], enemies: [boss()], ...more,
    sites: [town('home', 2, 5, { type: 'base', owner: 'player' }), town('hold', 21, 5, { type: 'base' }), ...(more.sites ?? [])],
  });
  return {
    ...real, rules: { ...real.rules, firstMap: 'field' }, ...(endings && { endings }),
    maps: { trial: real.maps.trial, field: map('field', { unlocks: ['isle'], ...field }), isle: map('isle', isle) },
    story: { ...real.story, scenes: { ...real.story.scenes, ...scenes } },
  };
}

class Table {
  constructor(content, options = {}) {
    this.content = content;
    this.game = sim.createGame(content, { seed: 5, leaderName: 'Wren', answers: ['a', 'b', 'c', 'a', 'b', 'c'], ...options });
    this.talkOver();
    this.told = [];
    this.start('field');
  }

  do(type, fields = {}) {
    const result = sim.issue(this.content, this.game, { type, ...fields });
    this.listen();
    return result;
  }

  listen() { this.told.push(...sim.drainEvents(this.game)); }
  events(type) { return this.told.filter((event) => event.type === type); }
  /** Ends all talk with `answer` where it can be given, else with the first there is. */
  talkOver() {
    while (sim.activity(this.game) === 'dialogue') {
      const { choices } = sim.dialogueView(this.content, this.game);
      sim.issue(this.content, this.game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: (choices.find(({ id }) => id === this.answer) ?? choices[0]).id } : { type: 'dialogueNext' });
    }
  }

  start(mapId) {
    const result = this.do('startMap', { mapId });
    assert.ok(result.ok, result.reason);
    this.own = this.game.map.deployed[mainSquad(this.game).id];
  }

  site(id) { return this.game.map.sites[id]; }
  strengthen() { for (const unit of Object.values(this.game.units)) Object.assign(unit, { hp: 900, stats: { ...unit.stats, hp: 900, str: 250, agi: 250, int: 250 } }); }
  go(x, y, squad = this.own) { return this.do('move', { squadId: squad.id, to: { x: x + 0.5, y: y + 0.5 } }); }

  /** Lets time run until something is true, or for a while. */
  run(until = () => this.own.state === 'idle', steps = 4000) {
    for (let i = 0; i < steps && !until(); i++) {
      sim.step(this.content, this.game);
      this.listen();
      if (sim.activity(this.game) === 'dialogue') skip(this);
    }
    assert.ok(until(), 'it never happened');
  }

  visit(x, y) { const { ok, reason } = this.go(x, y); assert.ok(ok, reason); this.run(() => !this.game.map || this.game.map.status !== 'running' || (this.own.state === 'idle' && !this.game.map.battle)); }
  win() { this.strengthen(); this.go(21, 5); this.run(() => this.game.map?.status === 'won'); }
}

test('the made field is sound itself', () => {
  assert.deepEqual(sim.validateContent(world()).filter((problem) => /field|isle/.test(problem)), []);
});

test('a place gives its gift once in a game, and speaks to visitors each time they come', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { textAfter: 'mill after', onFree: [{ type: 'gold', amount: 1 }, flag('field_free')], onVisit: [{ type: 'reputation', amount: 0 }, flag('field_seen')] })] } }));
  const { game } = table;
  table.visit(8, 5);
  assert.equal(game.flags.field_free, true);
  assert.equal(game.flags.field_seen, true, 'whoever takes it is a visitor too');
  assert.equal(table.events('visited').length, 0);
  table.visit(5, 5);
  table.visit(8, 5);
  assert.equal(game.flags.field_seen, true);
  assert.equal(table.events('visited').length, 1);
  assert.equal(sim.siteText(table.content, game, 'mill'), 'mill before');
  table.win();
  assert.equal(sim.siteText(table.content, game, 'mill'), 'mill after');
});

test('what a place has given is not given again after the stage was lost with the base', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onFree: [{ type: 'item', itemId: 'worn_card', count: 1 }] })] } }));
  const { game } = table;
  table.visit(8, 5);
  assert.equal(game.items.worn_card, 1);
  const foe = Object.values(game.map.deployed).find(({ side }) => side === 'enemy');
  Object.assign(foe, { x: 2.5, y: 5.5, siteId: 'home' });
  table.run(() => game.map.status !== 'running');
  assert.equal(game.map.reason, 'base_lost');
  assert.equal(sim.activity(game), 'defeat');
  assert.deepEqual(sim.legalCommands(table.content, game).map(({ type }) => type), ['leaveMap']);
  assert.ok(table.do('leaveMap').ok);
  assert.deepEqual([game.mapsWon, game.mapsOpen], [[], ['field']]);
  table.start('field');
  assert.equal(table.site('mill').owner, 'enemy');
  table.visit(8, 5);
  assert.equal(game.items.worn_card, 1);
});

test('the death of the main leader ends everything', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onFree: [{ type: 'squadDies' }] })] } }));
  table.go(8, 5);
  table.run(() => table.game.map.status !== 'running');
  assert.equal(table.game.map.reason, 'leader_fallen');
  assert.equal(table.events('squadLost')[0].reason, 'killed');
  assert.deepEqual(sim.legalCommands(table.content, table.game), []);
  assert.equal(table.do('leaveMap').reason, 'leader_fallen');
});

test('a won stage can be entered again: no army, wild creatures, and what was missed can still be freed', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5), town('nook', 12, 8, { hidden: true, onFree: [flag('field_nook')] })], enemies: [boss(), { ...boss(), id: 'more', boss: false, order: 'capture', times: 255 }],
    wild: [{ class: 'hawkman', level: 1, terrain: 'plain' }], events: [{ id: 'hello', once: true, when: { type: 'always' }, effects: [{ type: 'item', itemId: 'worn_card', count: 1 }] }] } }));
  const { game } = table;
  table.win();
  const days = game.stats.days;
  assert.ok(table.do('leaveMap').ok);
  assert.deepEqual(game.places.field.sites.nook, { owner: 'enemy', found: false, freed: false });
  assert.equal(game.places.field.sites.hold.owner, 'player');
  const cards = game.cards.length;
  table.start('field');
  assert.equal(game.map.revisit, true);
  assert.equal(game.stats.days, days + 1, 'a visit costs a day');
  assert.equal(Object.values(game.map.deployed).filter(({ side }) => side === 'enemy').length, 0);
  table.own.wildLuck = 0;
  table.go(12, 8);
  table.run(() => table.site('nook').owner === 'player');
  assert.equal(game.flags.field_nook, true);
  assert.ok(game.cards.length + table.events('cardDrawn').length > cards);
  assert.equal(game.items.worn_card, 1, 'the events of the stage are over');
  assert.equal(game.map.status, 'running', 'a visit is never won');
  assert.ok(table.do('leaveMap').ok);
  assert.equal(game.places.field.sites.nook.owner, 'player');
});

test('a Raven Gate belongs to nobody, and opens only with the sword in the bag', () => {
  const table = new Table(world({ field: { unlocks: [], sites: [{ id: 'gate', name: 'Gate', type: 'gate', x: 8, y: 5, text: 'Stones.', opens: 'isle' }] } }));
  const { game } = table;
  table.visit(8, 5);
  assert.deepEqual(table.site('gate'), { owner: 'neutral', found: true, freed: false });
  assert.deepEqual(game.mapsOpen, ['field']);
  const main = game.units[game.leaderId];
  main.equip = 'dawnbringer';
  table.visit(5, 5);
  table.visit(8, 5);
  assert.deepEqual(game.mapsOpen, ['field'], 'worn is not enough');
  main.equip = null;
  game.items.dawnbringer = 1;
  table.visit(5, 5);
  table.visit(8, 5);
  assert.deepEqual(game.mapsOpen, ['field', 'isle']);
  assert.equal(table.events('gateOpened').length, 1);
  assert.equal(sim.playerView(table.content, game).map.sites.find(({ id }) => id === 'gate').opens, 'isle');
});

test('somebody may talk before the first blow, once if a flag says so; the battle follows', () => {
  const once = { type: 'when', if: { type: 'all', of: [{ type: 'inSquad', characterId: 'leader' }, { type: 'not', of: { type: 'flag', flag: 'field_met', is: true } }] }, then: [{ type: 'dialogue', sceneId: 'field_talk' }, flag('field_met')] };
  const table = new Table(world({ field: { enemies: [boss({ onMeet: [once], onBeaten: [flag('field_beaten')] })] }, scenes: say('field_talk') }));
  const { game } = table;
  table.strengthen();
  table.go(21, 5);
  for (let i = 0; i < 4000 && sim.activity(game) === 'march'; i++) sim.step(table.content, game);
  assert.equal(sim.activity(game), 'dialogue');
  assert.equal(game.map.battle, null);
  assert.deepEqual(sim.validateGame(table.content, JSON.parse(JSON.stringify(game))), []);
  skip(table);
  assert.equal(sim.activity(game), 'battle', 'nobody walks away while they talk');
  table.run(() => game.map.status === 'won');
  assert.equal(game.flags.field_beaten, true);
});

const skip = (table) => { table.talkOver(); table.listen(); };

test('a squad may surrender before a battle, and is gone for good; the main leader never does', () => {
  const give = { type: 'dialogue', sceneId: 'field_offer' };
  const content = world({ field: { enemies: [boss({ onMeet: [give] })] }, scenes: say('field_offer', { choices: [{ id: 'yes', text: 'Yes.', effects: [{ type: 'squadSurrenders' }] }] }) });
  const table = new Table(content);
  const { game } = table;
  table.go(21, 5);
  table.run(() => game.map.battle !== null);
  assert.ok(game.squads[table.own.id], 'the main squad fights on');
  const second = new Table(content);
  const other = Object.values(second.game.squads).find(({ leaderId }) => leaderId !== second.game.leaderId) ?? newSquad(second);
  assert.ok(second.do('deploy', { squadId: other.id }).ok);
  second.go(21, 5, other);
  second.run(() => !second.game.squads[other.id]);
  assert.equal(second.game.map.battle, null);
  assert.equal(second.events('squadLost')[0].reason, 'surrendered');
  for (const { unitId } of other.members) assert.equal(second.game.units[unitId], undefined);
});

function newSquad(table) {
  const { game, content } = table;
  const unit = Object.values(game.units).find(({ id, class: classId }) => content.classes[classId].canLead && !Object.values(game.squads).some(({ members }) => members.some(({ unitId }) => unitId === id)))
    ?? Object.values(game.units).find(({ id, class: classId }) => content.classes[classId].canLead && id !== game.leaderId);
  if (Object.values(game.squads).some(({ members }) => members.some(({ unitId }) => unitId === unit.id))) assert.ok(table.do('recall', { squadId: table.own.id }).ok && table.do('removeUnit', { unitId: unit.id }).ok);
  assert.ok(table.do('createSquad', { unitId: unit.id, row: 0, col: 1 }).ok);
  return Object.values(game.squads).find(({ leaderId }) => leaderId === unit.id);
}

test('whoever takes the place of a boss must fall too, and all have their say before the victory', () => {
  const next = { ...boss({ id: 'heir', name: 'The Heir', onBeaten: [{ type: 'dialogue', sceneId: 'field_last' }] }), boss: undefined };
  const table = new Table(world({ field: { enemies: [boss({ onBeaten: [flag('field_first')], next })] }, scenes: say('field_last') }));
  const { game } = table;
  table.strengthen();
  table.go(21, 5);
  table.run(() => game.flags.field_first);
  assert.equal(game.map.status, 'running');
  const heir = Object.values(game.map.deployed).find(({ side }) => side === 'enemy');
  assert.equal(heir.enemyId, 'heir');
  assert.equal(sim.playerView(table.content, game).map.others.find(({ id }) => id === heir.id)?.boss ?? true, true);
  assert.equal(game.map.sites.hold.owner, 'enemy');
  for (let i = 0; i < 6000 && sim.activity(game) !== 'dialogue'; i++) {
    if (table.own.state === 'idle' && !game.map.battle) table.go(21, 5);
    sim.step(table.content, game);
  }
  assert.equal(game.map.status, 'running', 'not won while they talk');
  skip(table);
  assert.equal(game.map.status, 'won');
});

test('an endless enemy never runs out', () => {
  const table = new Table(world({ field: { spawnHours: 0.1, enemies: [boss(), { ...boss({ id: 'more', times: 255, order: 'hold' }), boss: undefined }] } }));
  const { game } = table;
  game.map.waves.more = 400;
  table.run(() => Object.values(game.map.deployed).some(({ enemyId }) => enemyId === 'more'));
  assert.equal(game.map.waves.more, 401);
});

test('over the edge of an island whoever cannot fly is lost, and fliers are not', () => {
  const terrain = Array(10).fill(`${'.'.repeat(12)}${'o'.repeat(6)}${'.'.repeat(6)}`);
  const content = world({ field: { terrain, sites: [town('far', 20, 8, { needsFlight: true })] } });
  for (const flies of [false, true]) {
    const table = new Table(content);
    const { game } = table;
    const squad = newSquad(table);
    if (flies) for (const { unitId } of squad.members) game.units[unitId].class = 'eagleman';
    assert.ok(table.do('deploy', { squadId: squad.id }).ok);
    const on = game.map.deployed[squad.id];
    Object.assign(on, { x: 12.2, y: 5.5, state: 'pushed', path: [{ x: 13, y: 5.5 }] });
    if (!flies) {
      table.run(() => !game.map.deployed[squad.id]);
      assert.equal(table.events('squadLost').at(-1).reason, 'fell');
      assert.ok(squad.members.every(({ unitId }) => game.units[unitId].dead));
    } else {
      table.run(() => on.state !== 'pushed');
      assert.ok(game.map.deployed[squad.id]);
    }
  }
});

test('effects and conditions of the campaign', () => {
  const when = (condition, name) => ({ type: 'when', if: condition, then: [flag(name)], else: [flag(name, false)] });
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onVisit: [
    when({ type: 'night' }, 'f_night'), when({ type: 'sex', is: 'm' }, 'f_sex'), when({ type: 'cleared' }, 'f_cleared'), when({ type: 'assets', min: 100 }, 'f_assets'),
    when({ type: 'leaderCharisma', min: 101 }, 'f_cha'), when({ type: 'armyFull' }, 'f_full'), when({ type: 'hasItem', itemId: 'worn_card', stock: true }, 'f_stock'),
    when({ type: 'endingPoints', min: 1 }, 'f_points'),
    { type: 'takeItem', itemId: 'worn_card' }, { type: 'takeItem', itemId: 'iron_sword' }, { type: 'leaderAlignment', amount: -3 }, { type: 'openMap', mapId: 'isle' }, { type: 'breakWalls' }, { type: 'loseAllGold' }, { type: 'randomGear' },
    { type: 'recruit', characterId: 'osmer' }, { type: 'recruit', characterId: 'osmer' }, { ...flag('f_soon'), until: 'mapWon' },
  ] })] } }));
  const { game } = table;
  table.visit(8, 5);
  table.visit(5, 5);
  Object.assign(game.items, { worn_card: 1 });
  const main = game.units[game.leaderId];
  main.equip = 'iron_sword';
  const before = main.stats.ali;
  const gear = Object.values(game.items).reduce((sum, count) => sum + count, 0);
  table.visit(8, 5);
  const { f_night, f_sex, f_cleared, f_assets, f_cha, f_full, f_stock, f_points, f_soon } = game.flags;
  assert.deepEqual({ f_night, f_sex, f_cleared, f_assets, f_cha, f_full, f_stock, f_points, f_soon },
    { f_night: false, f_sex: true, f_cleared: false, f_assets: true, f_cha: false, f_full: false, f_stock: true, f_points: true, f_soon: true });
  assert.equal(main.equip, null);
  assert.equal(game.items.worn_card, undefined);
  assert.equal(Object.values(game.items).reduce((sum, count) => sum + count, 0), gear, 'one given away, one found');
  assert.equal(main.stats.ali, before - 3);
  assert.equal(game.gold, 0);
  assert.equal(game.map.wallsBroken, true);
  assert.ok(game.mapsOpen.includes('isle'));
  assert.equal(Object.values(game.units).filter(({ character }) => character === 'osmer').length, 1);
  table.win();
  assert.equal(game.flags.f_soon, undefined, 'forgotten with the next victory');
  assert.equal(game.flags.f_sex, true);
});

// ---------------------------------------------------------------- endings

/** Wins the field as its last battle, with an army and a name of our making. */
function ending({ reputation, ali, cha = 40, sex = 'm', characters = [], items = [], dead = [] }) {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onFree: characters.map((characterId) => ({ type: 'recruit', characterId })) })] }, endings: { ...real.endings, maps: ['field'] } }), { sex });
  const { game } = table;
  table.visit(8, 5);
  table.strengthen();
  for (const itemId of items) game.items[itemId] = 1;
  for (const unit of Object.values(game.units)) if (dead.includes(unit.character)) unit.dead = true;
  table.go(21, 5);
  table.run(() => {
    Object.assign(game, { reputation });
    Object.assign(game.units[game.leaderId].stats, { ali, cha });
    return game.ended !== null;
  });
  assert.equal(sim.activity(game), 'ended');
  assert.deepEqual(sim.legalCommands(table.content, game), []);
  assert.deepEqual(sim.validateGame(table.content, JSON.parse(JSON.stringify(game))), []);
  return sim.playerView(table.content, game).ended;
}
const treasures = ['dawnbringer', 'kings_cup', 'queens_bracelet'];
const good = { reputation: 90, ali: 90 };
const fair = { reputation: 40, ali: 30 };
const bad = { reputation: 5, ali: 10 };

test('every ending comes to whom it belongs', () => {
  const seals = real.endings.points.filter((id) => !treasures.includes(id));
  const cases = [
    ['world', { ...good, items: [...treasures, ...seals], characters: ['tristam', 'rosalind_hask'] }],
    ['emperor', { ...good, items: [...treasures, ...seals], characters: ['tristam', 'rosalind_hask', 'azgarth'] }],
    ['emperor', { ...good, items: treasures }], ['empress', { ...good, items: treasures, sex: 'f' }],
    ['hierophant', { ...good, characters: ['rosalind_hask'] }], ['priestess', { ...good, sex: 'f', characters: ['tristam'] }],
    ['sun', { ...good, characters: ['tristam'] }], ['moon', { ...good, sex: 'f', characters: ['rosalind_hask'] }],
    ['chariot', { ...fair, characters: ['tristam'] }], ['hanged_man', fair],
    ['devil', { ...bad, characters: ['azgarth'] }], ['death', { ...bad, cha: 80 }], ['tower', bad],
  ];
  for (const [id, setting] of cases) assert.equal(ending(setting).id, id, id);
});

test('an ending tells of the recruits who are there and alive, and of who rides along', () => {
  const { text, companion, partings, reputation, days, kind } = ending({ ...good, characters: ['garrick_stroud', 'kestrin', 'vesna'], dead: ['vesna'] });
  assert.deepEqual(partings.map(({ characterId }) => characterId), ['garrick_stroud', 'kestrin'], 'Vesna has fallen');
  assert.equal(companion, 'garrick_stroud');
  assert.ok(text.some((words) => words.includes('Garrick Stroud')) && !/[{}]/.test(text.join('')));
  assert.deepEqual([reputation > 0, days, kind], [true, 1, 'good']);
  const alone = ending(good);
  assert.ok(!/[{}]/.test(alone.text.join('')));
  assert.deepEqual(ending(bad).partings, []);
});

// ---------------------------------------------------------------- the game of its own, and old saves

test('the right name brings a ready army to a stage of its own', async () => {
  const { wyrmrockArmy } = await import('../../src/data/maps/wyrmrock_army.js');
  const content = world({ isle: { army: wyrmrockArmy } });
  assert.deepEqual(sim.validateContent(content).filter((problem) => /isle/.test(problem)), []);
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const game = sim.createGame(content, { seed, leaderName: ' Wyrmrock ', answers: ['a', 'b', 'c', 'c', 'b', 'a'].map((id, index) => (seed + index) % 3 ? id : 'b') });
    skipTalk(game);
    assert.equal(game.mode, 'bonus');
    assert.deepEqual([game.leaderName, game.gold, game.mapsOpen], ['Hadrec', 300000, ['isle']]);
    assert.equal(game.units[game.leaderId].level, 15);
    assert.equal(Object.keys(game.squads).length, 7);
    seen.add(Object.values(game.squads).map(({ name }) => name).join());
    assert.deepEqual(sim.validateGame(content, JSON.parse(JSON.stringify(game))), []);
    assert.ok(sim.issue(content, game, { type: 'startMap', mapId: 'isle' }).ok);
  }
  assert.ok(seen.size > 6, 'the last three squads are picked at random');
  assert.equal(sim.createGame(content, { seed: 1, leaderName: 'Wren' }).mode, 'campaign');
});

test('a game of the first part is brought up to date', () => {
  const table = new Table(world());
  const old = JSON.parse(JSON.stringify(table.game));
  for (const key of ['places', 'passing', 'owed', 'ended']) delete old[key];
  delete old.map.meeting;
  for (const squad of Object.values(old.map.deployed)) delete squad.visited;
  const fresh = sim.migrations[2](sim.migrations[1](old));
  assert.deepEqual(sim.validateGame(table.content, fresh), []);
  sim.step(table.content, fresh);
  assert.equal(sim.SAVE_VERSION, 3);
});

test('nobody joins an army that is full, and a second squad under the same character stays away', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onVisit: [{ type: 'recruit', characterId: 'osmer' }] })] } }));
  const { game } = table;
  const [model] = Object.values(game.units);
  for (let i = Object.keys(game.units).length; i < real.rules.maxUnits; i++) game.units[`u9${i}`] = { ...structuredClone(model), id: `u9${i}`, character: null };
  table.visit(8, 5);
  assert.equal(table.events('armyFull')[0].name, 'Osmer');
  table.visit(5, 5);
  table.visit(8, 5);
  assert.deepEqual(game.owed, [{ characterId: 'osmer' }], 'he waits once, however often he is asked');

  // Saved and loaded, he still waits, and he comes when somebody goes.
  const loaded = JSON.parse(JSON.stringify(game));
  assert.deepEqual(sim.validateGame(table.content, loaded), []);
  const osmers = () => Object.values(loaded.units).filter(({ character }) => character === 'osmer').length;
  const reserve = Object.keys(loaded.units).find((id) => id.startsWith('u9'));
  assert.equal(osmers(), 0);
  assert.ok(sim.issue(table.content, loaded, { type: 'dismiss', unitId: reserve }).ok);
  assert.equal(osmers(), 1);
  assert.deepEqual(loaded.owed, []);
});

test('whoever is paid at an army of 98 comes with his squad when there is room for all three', () => {
  const yes = real.story.scenes.stage07_baruk.nodes;
  const id = Object.keys(yes).find((key) => yes[key].choices?.some((choice) => choice.id === 'yes'));
  const { effects, when } = yes[id].choices.find((choice) => choice.id === 'yes');
  const table = new Table(world({ field: { sites: [town('stable', 8, 5, { onFree: [{ type: 'when', if: when, then: effects }] })] } }));
  const { game } = table;
  const [model] = Object.values(game.units);
  while (Object.keys(game.units).length < real.rules.maxUnits - 2) { const spare = `u9${Object.keys(game.units).length}`; game.units[spare] = { ...structuredClone(model), id: spare, character: null }; }
  game.gold = 90000;
  table.visit(8, 5);
  assert.equal(game.owed.length, 1);
  assert.equal(game.gold, 70000, 'he has his money');
  assert.ok(table.do('dismiss', { unitId: Object.keys(game.units).at(-1) }).ok);
  assert.equal(Object.keys(game.units).length, real.rules.maxUnits);
  assert.equal(Object.values(game.squads).filter(({ name }) => name === 'Baruk\'s Team').length, 1);
  assert.deepEqual(game.owed, []);
});

test('a named person leads in the class they are known in, and nobody else does', () => {
  const content = world({ field: { enemies: [boss({ members: [{ character: 'lorcan_vale', row: 0, col: 1, leader: true }] })] } });
  assert.deepEqual(sim.validateContent(content).filter((problem) => /field/.test(problem)), []);
  const table = new Table(content);
  assert.equal(Object.values(table.game.map.deployed).filter(({ side, leaderless }) => side === 'enemy' && !leaderless).length, 1);
  const plain = world({ field: { enemies: [boss({ members: [{ class: 'werewolf', level: 3, row: 0, col: 1, leader: true }] })] } });
  assert.ok(sim.validateContent(plain).some((problem) => /field.*'werewolf' cannot lead/.test(problem)));
});

test('a temple with a gift of its own gives nothing else, but a gift that waits for later keeps nothing back', () => {
  const gift = { type: 'item', itemId: 'dawnbringer', count: 1 };
  const finds = (onFree) => {
    const content = world({ field: { sites: [town('chapel', 6, 5, { type: 'temple', onFree })] } });
    const table = new Table({ ...content, rules: { ...content.rules, templeFind: [{ upTo: 100, percent: 100 }] } });
    table.visit(6, 5);
    assert.equal(table.site('chapel').owner, 'player');
    return table.events('templeFind').length;
  };
  assert.equal(finds([]), 1);
  assert.equal(finds([gift]), 0);
  assert.equal(finds([{ type: 'when', if: { type: 'flag', flag: 'promised' }, then: [gift] }]), 1);
  assert.equal(finds([{ type: 'when', if: { type: 'flag', flag: 'promised' }, then: [], else: [gift] }]), 0);
});

test('winning a stage pays a part of a day\'s income of the places held, once', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 2), town('ford', 8, 8)] } }));
  table.visit(8, 2);
  const day = ['home', 'mill'].reduce((sum, id) => sum + sim.siteIncome(table.content, table.game, id), 0);
  const expected = Math.floor(day * real.rules.victoryPercent / 100);
  const before = table.game.gold;
  table.strengthen();
  table.go(21, 5);
  table.run(() => table.game.map.status === 'won');
  const noons = table.events('noon').reduce((sum, { income, upkeep }) => sum + income - upkeep, 0);
  assert.ok(expected > 0);
  assert.equal(table.events('mapWon')[0].bonus, expected);
  assert.equal(table.game.gold, before + noons + expected);
  table.do('leaveMap');
  table.talkOver();
  const later = table.game.gold;
  table.start('field');
  table.visit(8, 8);
  table.do('leaveMap');
  assert.equal(table.game.gold, later);
});

test('a map on which no way on foot joins the bases must say so', () => {
  const wall = Array(10).fill(`${'.'.repeat(15)}W${'.'.repeat(8)}`);
  const problems = (more) => sim.validateContent(world({ field: { terrain: wall, ...more } })).filter((problem) => /joins the two bases/.test(problem));
  assert.equal(problems().length, 1);
  assert.match(problems()[0], /field/);
  assert.deepEqual(problems({ noGroundRoute: true }), []);
});

test('a gift for which the bag has no room waits until there is some', () => {
  const table = new Table(world({ field: { sites: [town('giver', 6, 5, { onFree: [{ type: 'item', itemId: 'seal_amber', count: 1 }] })] } }));
  const { game } = table;
  for (const id of Object.keys(real.items)) if (id !== 'seal_amber' && Object.keys(game.items).length < real.rules.maxItems) game.items[id] = 1;
  table.visit(6, 5);
  assert.equal(game.items.seal_amber, undefined);
  assert.match(table.events('message').at(-1).text, /no room/);
  assert.deepEqual(sim.validateGame(table.content, JSON.parse(JSON.stringify(game))), []);
  const unitId = game.leaderId;
  const itemId = Object.keys(game.items).find((id) => real.items[id].type === 'equipment');
  assert.ok(table.do('equip', { unitId, itemId }).ok);
  assert.equal(game.items.seal_amber, 1);
  assert.deepEqual(game.owed, []);
});

test('a squad that yields when it meets somebody leaves a sound state behind, at every line', () => {
  const scenes = { offer: { id: 'offer', start: 'a', nodes: {
    a: { lines: [{ speaker: null, text: 'Yield?' }], choices: [{ id: 'yield', text: 'We do.', lines: [{ speaker: null, text: 'Wise.' }, { speaker: null, text: 'Take them.' }], effects: [{ type: 'squadSurrenders' }] }] } } } };
  const table = new Table(world({ scenes, field: { enemies: [boss({ onMeet: [{ type: 'dialogue', sceneId: 'offer' }] })] } }));
  const { game } = table;
  joinSquad(table.content, game, { id: 'late', name: 'Late', tactic: 'best', members: [{ class: 'knight', level: 1, row: 0, col: 1, leader: true }] });
  const other = Object.values(game.squads).find(({ leaderId }) => leaderId !== game.leaderId);
  game.gold = 90000;
  assert.ok(table.do('deploy', { squadId: other.id }).ok);
  assert.ok(table.go(21, 5, { id: other.id }).ok);
  for (let i = 0; i < 9000 && sim.activity(game) !== 'dialogue'; i++) sim.step(table.content, game);
  while (sim.activity(game) === 'dialogue') {
    const { choices } = sim.dialogueView(table.content, game);
    assert.ok(table.do(...(choices.length > 0 ? ['dialogueChoose', { choiceId: 'yield' }] : ['dialogueNext'])).ok);
    assert.deepEqual(sim.validateGame(table.content, game), []);
  }
  assert.equal(game.squads[other.id], undefined);
  assert.equal(game.map.meeting, null);
  assert.equal(game.map.battle, null);
});

test('taking a place is a visit too, once all is said there, unless there was something to decide', () => {
  const visitors = [{ type: 'when', if: { type: 'flag', flag: 'told', value: true }, then: [{ type: 'dialogue', sceneId: 'thanks' }] }];
  const scenes = {
    ...say('tale', { effects: [flag('told')] }), ...say('thanks'),
    ask: { id: 'ask', start: 'a', nodes: { a: { lines: [{ speaker: null, text: 'Well?' }], effects: [flag('told')], choices: [{ id: 'no', text: 'No.' }] } } },
  };
  const heard = (sceneId) => {
    const table = new Table(world({ scenes, field: { sites: [town('mill', 8, 5, { onFree: [{ type: 'dialogue', sceneId }], onVisit: visitors })] } }));
    const all = () => table.events('dialogueStarted').map((event) => event.sceneId);
    table.visit(8, 5);
    const first = all();
    table.visit(5, 5);
    table.visit(8, 5);
    return [first, all()];
  };
  assert.deepEqual(heard('tale'), [['tale', 'thanks'], ['tale', 'thanks', 'thanks']]);
  assert.deepEqual(heard('ask'), [['ask'], ['ask', 'thanks']]);
});

test('a temple wakes only the fallen of squads that stand in it', () => {
  const table = new Table(world({ field: { sites: [town('chapel', 8, 5, { type: 'temple' })] } }));
  const { game } = table;
  game.gold = 90000;
  joinSquad(table.content, game, { id: 'late', name: 'Late', tactic: 'best', members: [{ class: 'knight', level: 1, row: 0, col: 1, leader: true }, { class: 'fighter', level: 1, row: 0, col: 0 }] });
  const late = Object.values(game.squads).find(({ name }) => name === 'Late');
  assert.ok(table.do('deploy', { squadId: late.id }).ok);
  const fallen = late.members[1].unitId;
  Object.assign(game.units[fallen], { dead: true, hp: 0 });
  table.visit(8, 5);
  assert.equal(table.do('revive', { unitId: fallen, siteId: 'chapel' }).reason, 'not_in_temple');
  const on = game.map.deployed[late.id];
  table.go(8, 5, on);
  table.run(() => on.state === 'idle');
  assert.deepEqual(sim.fallenAt(game, 'chapel').map(({ id }) => id), [fallen]);
  assert.ok(table.do('revive', { unitId: fallen, siteId: 'chapel' }).ok);
});

/** The field, with what a real place of the campaign says and gives in a town of its own. */
const borrowed = (mapId, siteId) => {
  const { onFree = [], onVisit = [] } = real.maps[mapId].sites.find(({ id }) => id === siteId);
  return new Table(world({ field: { sites: [town('inn', 8, 5, { onFree, onVisit })] } }));
};
/** Puts an enemy into the base, which falls at the next look at the places. */
const loseBase = ({ game }) => Object.assign(Object.values(game.map.deployed).find(({ side }) => side === 'enemy'), { x: 2.5, y: 5.5, siteId: 'home' });

test('what a place says as it is freed is heard to the end, even if the base falls in the same moment', () => {
  const scenes = { asks: { id: 'asks', start: 'a', nodes: { a: { lines: [{ speaker: null, text: 'Take me with you?' }], choices: [{ id: 'yes', text: 'Come.', effects: [{ type: 'recruit', characterId: 'osmer' }] }] } } } };
  const table = new Table(world({ scenes, field: { sites: [town('mill', 8, 5, { onFree: [flag('asked'), { type: 'dialogue', sceneId: 'asks' }] })] } }));
  const { game, content } = table;
  Object.assign(table.own, { x: 8.5, y: 5.5, siteId: 'mill' });
  loseBase(table);
  for (let i = 0; i < 10 && sim.activity(game) === 'march'; i++) sim.step(content, game);
  assert.equal(game.map.sites.home.owner, 'enemy');
  assert.deepEqual([game.map.status, sim.activity(game), game.dialogue.sceneId], ['running', 'dialogue', 'asks']);
  assert.deepEqual(sim.validateGame(content, JSON.parse(JSON.stringify(game))), []);
  assert.ok(sim.playerView(content, game));
  assert.ok(sim.legalCommands(content, game).every(({ type }) => type.startsWith('dialogue')));
  table.talkOver();
  assert.deepEqual([game.map.status, game.map.reason, game.dialogue], ['lost', 'base_lost', null]);
  assert.ok(Object.values(game.units).some(({ character }) => character === 'osmer'));
});

test('a stage begun again after a defeat gives no second card, find or count for a place freed before', () => {
  const content = world({ field: { sites: [town('chapel', 8, 5, { type: 'temple' }), town('mill', 8, 2)] } });
  const table = new Table({ ...content, rules: { ...content.rules, templeFind: [{ upTo: 100, percent: 100 }] } });
  const { game } = table;
  const got = () => ['cardDrawn', 'templeFind'].map((type) => table.events(type).length);
  table.visit(8, 5);
  assert.deepEqual([...got(), game.stats.freed], [1, 1, 1]);
  loseBase(table);
  table.run(() => game.map.status !== 'running');
  table.do('leaveMap');
  table.start('field');
  table.visit(8, 5);
  assert.equal(table.site('chapel').owner, 'player');
  assert.equal(table.events('siteFreed').at(-1).first, false);
  assert.deepEqual([...got(), game.stats.freed], [1, 1, 1]);
  table.visit(8, 2);
  assert.deepEqual([...got(), game.stats.freed], [2, 1, 2], 'a place that was not freed before gives as ever');
});

for (const [who, mapId] of [['rosalind_hask', 'stage12'], ['liriel', 'stage16']]) {
  test(`${who} asks no more while waiting for room in the army`, () => {
    const place = real.maps[mapId].sites.find(({ onVisit }) => JSON.stringify(onVisit ?? []).includes(`${mapId}_${who.split('_')[0]}"`));
    const table = borrowed(mapId, place.id);
    const { game } = table;
    const [model] = Object.values(game.units);
    for (let i = Object.keys(game.units).length; i < real.rules.maxUnits; i++) game.units[`u9${i}`] = { ...structuredClone(model), id: `u9${i}`, character: null };
    game.reputation = 80;
    const gifts = () => table.events('change').filter(({ change }) => change.what === 'reputation' && change.cause === 'story').length;
    table.visit(8, 5);
    assert.equal(game.owed.length, 1);
    assert.equal(gifts(), 1);
    for (let i = 0; i < 2; i++) { table.visit(5, 5); table.visit(8, 5); }
    assert.deepEqual([game.owed.length, gifts()], [1, 1]);
  });
}

test('a thing that waits for room in the bag counts as had: it is sold once, and can be taken away again', () => {
  const table = borrowed('stage18', 'veilwick');
  const { game, content } = table;
  table.answer = 'buy';
  game.gold = 500000;
  game.flags.stage18_gave_up = true;
  for (const id of Object.keys(real.items)) if (id !== 'black_psalter' && Object.keys(game.items).length < real.rules.maxItems) game.items[id] = 1;
  const paid = () => table.events('change').filter(({ change }) => change.what === 'gold' && change.amount === -100000).length;
  table.visit(8, 5);
  assert.deepEqual(game.owed, [{ itemId: 'black_psalter', count: 1 }]);
  table.visit(5, 5);
  table.visit(8, 5);
  assert.deepEqual([paid(), game.owed.length], [1, 1]);

  const [unit] = Object.values(game.units);
  unit.equip = 'black_psalter';
  game.owed[0].count = 2;
  applyEffects(content, game, [{ type: 'takeItem', itemId: 'black_psalter' }]);
  assert.deepEqual([game.owed[0].count, unit.equip], [1, 'black_psalter']);
  applyEffects(content, game, [{ type: 'takeItem', itemId: 'black_psalter', count: 2 }]);
  assert.deepEqual([game.owed, unit.equip], [[], null]);
});
