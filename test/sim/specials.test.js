import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRng } from '../../src/core/rng.js';
import { battleUnit, makeUnit } from '../../src/sim/units.js';
import { changeTactic, createBattle, playCard, stepBattle } from '../../src/sim/battle.js';
import { battleInput, content, fighter } from './helpers.js';

const of = (battle, type) => battle.log.filter((event) => event.type === type);
const did = (battle, id) => of(battle, 'turn').filter(({ unitId }) => unitId === id).map(({ actionId }) => actionId);
/** A person as he comes to the field, slowed or hurried by `over`. */
function boss(character, row, col, level, over = {}) {
  const unit = makeUnit(content, { id: character, character, level, rng: createRng(1) });
  const ready = battleUnit(content, unit, { row, col }, { night: true, terrain: 'plain', bonus: 0 });
  return { ...ready, ...over, stats: { ...ready.stats, ...over.stats } };
}
const wall = (id, col = 1, row = 0, rest = {}) => fighter(id, row, col, { stats: { hp: 999, agi: 1, int: 1, luk: 0 }, actions: [0, 0], ...rest });
/** Fights to the end against people who only stand there. */
function fight(left, foes = [wall('a', 0), wall('b', 1), wall('c', 2)], options = {}, before = () => {}) {
  const battle = createBattle(content, battleInput(left, foes, options));
  before(battle);
  while (stepBattle(content, battle));
  return battle;
}

test('bosses who keep an order keep it, from either row', () => {
  const order = {
    corvane: ['evil_tide', 'slash', 'slash'], osric_hale: ['slash', 'slash', 'falcon_stoop'], general_sabran: ['slash', 'slash', 'meteor'],
    general_thorold: ['slash', 'slash', 'last_toll'], edmund_hask: ['wind_shot', 'slash', 'slash', 'slash', 'sonic_cut'],
  };
  for (const [id, actions] of Object.entries(order)) for (const row of [0, 1]) assert.deepEqual(did(fight([boss(id, row, 1)]), id), actions, id);
  assert.deepEqual([0, 1].map((row) => did(fight([boss('casimir_dray', row, 1)]), 'casimir_dray')), [['slash', 'slash'], ['sonic_blade']]);
  assert.deepEqual([0, 1].map((row) => did(fight([boss('tristam', row, 1)]), 'tristam')), [['slash', 'slash'], ['sonic_cut']]);
});

test('an added turn begins the order again', () => {
  const battle = fight([boss('corvane', 0, 1)], undefined, {}, (one) => playCard(content, one, 'left', 'emperor'));
  assert.deepEqual(did(battle, 'corvane'), ['evil_tide', 'slash', 'slash', 'evil_tide']);
});

test('others do one of several things at random, as often as they should', () => {
  const seen = (id, count) => {
    const all = new Set();
    for (let seed = 1; seed < 40; seed++) {
      const battle = fight([boss(id, 1, 1)], undefined, { seed });
      assert.equal(did(battle, id).length, count, id);
      did(battle, id).forEach((one) => all.add(one));
    }
    return [...all].sort();
  };
  assert.deepEqual(seen('baron_loach', 3), ['dark_storm', 'meteor', 'nightmare']);
  assert.deepEqual(seen('malvern', 6), ['acid_cloud', 'evil_tide', 'holy_storm', 'ice_storm', 'life_drain', 'storm_call', 'supernova', 'wind_storm']);
  assert.deepEqual(seen('ysolde', 5), ['dread_storm']);
  assert.deepEqual(seen('baalgrim_right', 2), ['earthquake', 'ember_breath']);
  assert.deepEqual(seen('baalgrim_left', 2), ['ice_breath', 'stone_breath']);
});

test('the World stops all that Malvern and the Empress can do', () => {
  for (const id of ['malvern', 'ysolde', 'baron_loach']) {
    const battle = fight([boss(id, 1, 1)], undefined, {}, (one) => { one.ward.right = true; });
    assert.equal(battle.damage.left, 0, id);
    assert.ok(of(battle, 'miss').every(({ reason }) => reason === 'warded'));
  }
});

test('breath is no magic: it goes through the World, and the card says so', () => {
  const drake = { ...boss('casimir_dray', 1, 1), id: 'drake', character: null, class: 'fire_drake', actions: [2, 2] };
  const battle = fight([drake], undefined, {}, (one) => { one.ward.right = true; });
  assert.deepEqual(did(battle, 'drake'), ['fire_breath', 'fire_breath']);
  assert.ok(battle.damage.left > 0);
  assert.match(content.cards.world.battleText, /[Bb]reath/);
});

test('the twins: the third blow of the one in the back is struck by both', () => {
  const battle = fight([boss('bram', 1, 1), boss('bors', 0, 1)]);
  assert.equal(did(battle, 'bram')[2], 'twin_blow');
  assert.equal(did(battle, 'bors').length, 2);
  const from = battle.log.findIndex(({ actionId }) => actionId === 'twin_blow');
  const after = battle.log.slice(from + 1).filter(({ type }) => type === 'hit' || type === 'miss').slice(0, 2);
  assert.deepEqual(after.map(({ source }) => source), ['bram', 'bors']);
  assert.equal(after[0].target, after[1].target);
});

test('the terrace falls with Bram, who leads, and the last words are his, not his brother\'s', () => {
  const { members } = content.maps.stage18.enemies.find(({ boss: isBoss }) => isBoss);
  assert.deepEqual(members.filter(({ leader }) => leader).map(({ character }) => character), ['bram']);
  const words = content.story.scenes.stage18_won.nodes;
  assert.ok(Object.values(words).every(({ lines }) => lines.every(({ speaker }) => speaker !== 'bors')));
  assert.doesNotMatch(JSON.stringify(words), /Nobody answers|beside his brother|He was the younger/);
});

test('alone, or with his brother asleep, a twin has only the ordinary three', () => {
  const alone = fight([boss('bram', 1, 1)]);
  const asleep = fight([boss('bram', 1, 1), boss('bors', 0, 1)], undefined, {}, (one) => one.fighters.bors.statuses.push('petrify'));
  for (const battle of [alone, asleep]) {
    assert.equal(did(battle, 'bram').length, 3);
    assert.ok(did(battle, 'bram').every((one) => ['kick', 'wind_storm', 'supernova'].includes(one)));
  }
});

test('Death takes whoever is at half his strength or less, and is not wasted on anybody else', () => {
  let deaths = 0;
  for (let seed = 1; seed < 30; seed++) {
    const god = boss('baalgrim', 1, 1, 30, { stats: { str: 1 } });
    assert.ok(!did(fight([god], [wall('hale')], { seed }), 'baalgrim').includes('death'));
    const battle = fight([god], [wall('hale'), wall('weak', 0, 1, { hp: 499 })], { seed });
    const died = battle.kills.map(({ victim }) => victim);
    if (died.length) deaths++;
    assert.ok(died.every((id) => id === 'weak'));
    assert.equal(died.length > 0, did(battle, 'baalgrim').includes('death'));
  }
  assert.ok(deaths > 5);
});

test('the body of the god is all that has to fall', () => {
  const god = [boss('baalgrim', 1, 1), boss('baalgrim_right', 0, 0), boss('baalgrim_left', 0, 2)];
  god.forEach((part) => { part.actions = [0, 0]; part.hp = 1; });
  const hero = fighter('hero', 0, 1, { class: 'lord_sword', stats: { hp: 999, str: 255, agi: 255, luk: 100 }, actions: [9, 9] });
  const input = battleInput([hero], god, { boss: true });
  const battle = createBattle(content, input);
  battle.fighters.baalgrim_right.dead = battle.fighters.baalgrim_left.dead = true;
  assert.equal(battle.result, null);
  while (stepBattle(content, battle));
  assert.deepEqual([battle.result.winner, battle.result.reason], ['left', 'leader_fallen']);

  // A far cut from the back reaches the body past both heads.
  const archer = { ...hero, row: 1 };
  const past = createBattle(content, battleInput([archer], god, { boss: true }));
  changeTactic(past, 'left', 'leader');
  while (stepBattle(content, past));
  assert.deepEqual([past.result.winner, past.result.dead], ['left', ['baalgrim']]);
});

test('breath of stone hurts and holds its victim; the ground shakes under all', () => {
  /** What followed the first time a head did this and hit somebody with it. */
  const after = (id, action) => {
    for (let seed = 1; seed < 60; seed++) {
      const { log } = fight([boss(id, 0, 1, 30)], undefined, { seed });
      const at = log.findIndex(({ actionId }) => actionId === action);
      if (at >= 0 && log[at + 1].type === 'hit') return log.slice(at);
    }
    throw new Error(`${action} was never seen to hit`);
  };
  const [turn, hit, status] = after('baalgrim_left', 'stone_breath');
  assert.ok(hit.amount > 1);
  assert.deepEqual([status.type, status.target, status.status, status.on], ['status', turn.targets[0], 'petrify', true]);
  assert.equal(after('baalgrim_right', 'earthquake')[0].targets.length, 3);
});
