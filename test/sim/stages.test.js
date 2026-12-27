// What a stage of the campaign may use, on a small field made here: gates, visits, talks before battles, followers of a boss, endings.
import assert from 'node:assert/strict';
import { test } from 'node:test';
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
  talkOver() {
    while (sim.activity(this.game) === 'dialogue') {
      const { choices } = sim.dialogueView(this.content, this.game);
      sim.issue(this.content, this.game, choices.length > 0 ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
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
  assert.equal(game.flags.field_seen, undefined, 'freeing is no visit');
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
  assert.deepEqual(partings.map(({ characterId }) => characterId), ['kestrin'], 'Garrick is in the story already, Vesna has fallen');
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
  for (const key of ['places', 'passing', 'ended']) delete old[key];
  delete old.map.meeting;
  for (const squad of Object.values(old.map.deployed)) delete squad.visited;
  const fresh = sim.migrations[1](old);
  assert.deepEqual(sim.validateGame(table.content, fresh), []);
  sim.step(table.content, fresh);
  assert.equal(sim.SAVE_VERSION, 2);
});

test('nobody joins an army that is full, and a second squad under the same character stays away', () => {
  const table = new Table(world({ field: { sites: [town('mill', 8, 5, { onVisit: [{ type: 'recruit', characterId: 'osmer' }] })] } }));
  const { game } = table;
  table.visit(8, 5);
  table.visit(5, 5);
  const [model] = Object.values(game.units);
  for (let i = Object.keys(game.units).length; i < real.rules.maxUnits; i++) game.units[`u9${i}`] = { ...structuredClone(model), id: `u9${i}`, character: null };
  table.visit(8, 5);
  assert.equal(table.events('armyFull')[0].name, 'Osmer');
});

test('a named person leads in the class they are known in, and nobody else does', () => {
  const content = world({ field: { enemies: [boss({ members: [{ character: 'lorcan_vale', row: 0, col: 1, leader: true }] })] } });
  assert.deepEqual(sim.validateContent(content).filter((problem) => /field/.test(problem)), []);
  const table = new Table(content);
  assert.equal(Object.values(table.game.map.deployed).filter(({ side, leaderless }) => side === 'enemy' && !leaderless).length, 1);
  const plain = world({ field: { enemies: [boss({ members: [{ class: 'werewolf', level: 3, row: 0, col: 1, leader: true }] })] } });
  assert.ok(sim.validateContent(plain).some((problem) => /field.*'werewolf' cannot lead/.test(problem)));
});
