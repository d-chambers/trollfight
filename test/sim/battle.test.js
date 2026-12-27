import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBattle, damageOf, healingOf, hitChance, isCardUseless, playCard, resolveBattle, retreatFrom, stepBattle, sunlight, wakeChance, withinReach } from '../../src/sim/battle.js';
import { battleInput, content, fighter } from './helpers.js';

const of = (battle, type) => battle.log.filter((event) => event.type === type);
const start = (...args) => createBattle(content, battleInput(...args));

test('damage: a worked example', () => {
  // raw 50/2 + 2*5 - 0/5 + 0 + 4 = 39; absorbed (50/2 + 2*5 - 0 + 6) * 50% = 20.5
  const attack = { power: 50, move: 5, time: 0, tactic: 'best', roll: 4, bonus: 0 };
  const guard = { power: 50, move: 5, time: 0, tactic: 'best', roll: 6, resist: 50, defence: 100 };
  assert.deepEqual(damageOf(attack, guard), { raw: 39, amount: 18 });
  // At the wrong hour, 50 away: 10 less attack.
  assert.equal(damageOf({ ...attack, time: 50 }, guard).raw, 29);
  // Going for the weak: 4 more attack. A target that does the same takes in 4 less.
  assert.equal(damageOf({ ...attack, tactic: 'weak' }, guard).amount, 22);
  assert.equal(damageOf(attack, { ...guard, tactic: 'weak' }).amount, 22);
  assert.equal(damageOf(attack, { ...guard, tactic: 'strong' }).amount, 14);
  // Resistance below zero makes it worse, and there is always one point.
  assert.equal(damageOf(attack, { ...guard, resist: -50 }).amount, 59);
  assert.equal(damageOf(attack, { ...guard, resist: 200 }).amount, 1);
  assert.equal(damageOf(attack, { ...guard, defence: 130 }).amount, 12); // absorbed 26.65
});

test('the chance to hit goes in steps', () => {
  for (const [difference, percent] of [[-60, 40], [-49, 40], [-48, 50], [-33, 50], [-17, 60], [-16, 70], [-1, 70], [-0.5, 70], [0, 80], [15, 80], [16, 90], [32, 100], [90, 100]]) assert.equal(hitChance(difference, 'blow'), percent, `${difference}`);
  assert.deepEqual([hitChance(0, 'halve'), hitChance(0, 'petrify'), hitChance(0, 'stun'), hitChance(0, 'charm'), hitChance(60, 'stun')], [70, 50, 40, 40, 60]);
  // d=60: base caps at 100 first, then subtract 10/30/40/40.
  assert.deepEqual(['halve', 'petrify', 'stun', 'charm'].map((type) => hitChance(60, type)), [90, 70, 60, 60]);
});

test('healing, waking and sunlight', () => {
  assert.equal(healingOf(60, 60, 40, 4), 21); // (60 + 30 - 10 + 4) / 4
  assert.deepEqual([-48, -32, 0, 48, 49].map(wakeChance), [10, 20, 30, 40, 50]);
  assert.deepEqual([sunlight(100, 7), sunlight(50, 0), sunlight(0, 0)], [0, 30, 180]);
});

test('blows land on the front row, and behind a lone fighter on the far side', () => {
  const battle = start([fighter('a', 0, 0)], [fighter('f', 0, 0), fighter('b', 1, 2), fighter('c', 1, 1)]);
  // From column 0 the one straight ahead is in column 2.
  assert.deepEqual(withinReach(content, battle, 'a', ['f', 'b', 'c']), ['f', 'b']);
  battle.fighters.f.col = 1;
  assert.deepEqual(withinReach(content, battle, 'a', ['f', 'b', 'c']), ['f']);
  battle.fighters.f.dead = true;
  assert.deepEqual(withinReach(content, battle, 'a', ['b', 'c']), ['b', 'c']);
});

test('tactics choose the target', () => {
  const foes = () => [fighter('lead', 0, 0, { stats: { hp: 100, str: 10, int: 10 } }), fighter('big', 0, 1, { stats: { hp: 200, str: 10, int: 10 } }), fighter('small', 0, 2, { stats: { hp: 40, str: 90 } })];
  for (const [tactic, target] of [['strong', 'big'], ['weak', 'small'], ['leader', 'lead'], ['best', 'small']]) {
    const battle = start([fighter('a', 0, 1, { stats: { agi: 200 } })], foes(), { leftTactic: tactic });
    stepBattle(content, battle);
    assert.deepEqual(of(battle, 'turn')[0].targets, [target], tactic);
  }
});

test('the undead fall to holy power and healing, and to nothing else', () => {
  const bones = fighter('z', 0, 1, { class: 'skeleton', stats: { hp: 0, agi: 1 }, actions: [0, 0] });
  const sword = resolveBattle(content, battleInput([fighter('a', 0, 1, { stats: { agi: 200 } })], [bones]));
  assert.equal(sword.fighters.z.dead, false);
  assert.ok(of(sword, 'miss').every(({ reason }) => reason === 'undead'));
  assert.equal(sword.result.winner, 'draw');
  for (const row of [0, 1]) {
    const holy = resolveBattle(content, battleInput([fighter('a', row, 1, { class: 'cleric', stats: { agi: 200 } })], [bones], { leftTactic: 'strong' }));
    assert.equal(holy.fighters.z.dead, true, `row ${row}`);
    assert.equal(holy.result.damage.left, 1);
    assert.equal(holy.result.reason, 'wiped_out');
  }
});

test('12: reckless cut can kill its user without crediting enemy damage', () => {
  // Seed 1: raw = 50/2 + 2*5 + 3 = 38; recoil floor(38/2)=19 exceeds 10 HP.
  for (const [hp, paid, after] of [[10, 10, 0], [19, 19, 0], [20, 19, 1]]) {
    const battle = start([fighter('a', 1, 1, { class: 'swordsman', stats: { agi: 200, hp: 100 }, hp })], [fighter('b', 0, 1, { stats: { hp: 500, agi: 1 } })]);
    stepBattle(content, battle);
    assert.deepEqual(of(battle, 'recoil'), [{ type: 'recoil', unitId: 'a', amount: paid, hpAfter: after }]);
    assert.equal(battle.fighters.a.dead, after === 0);
    assert.equal(battle.damage.right, 0);
    if (after === 0) {
      assert.deepEqual(battle.kills, [{ victim: 'a', killer: 'a', card: false }]);
      assert.deepEqual([battle.result.winner, battle.result.reason], ['right', 'wiped_out']);
    }
  }
});

test('a boss who stands wins, and one who falls ends it at once', () => {
  const strong = () => fighter('a', 0, 1, { stats: { agi: 200, str: 200 } });
  const stands = resolveBattle(content, battleInput([strong()], [fighter('b', 0, 1, { stats: { hp: 900 } })], { boss: true }));
  assert.deepEqual([stands.result.winner, stands.result.reason], ['right', 'boss_stands']);
  const falls = resolveBattle(content, battleInput([strong()], [fighter('b', 0, 1, { stats: { hp: 20 } }), fighter('c', 1, 1)], { boss: true }));
  assert.deepEqual([falls.result.winner, falls.result.reason, falls.fighters.c.dead], ['left', 'leader_fallen', false]);
});

test('more damage wins, equal damage is a draw, and running away loses', () => {
  const none = () => battleInput([fighter('a', 0, 1, { class: 'vampire_day' })], [fighter('b', 0, 1, { class: 'vampire_day' })]);
  assert.equal(resolveBattle(content, none()).result.winner, 'draw');
  const away = createBattle(content, none());
  retreatFrom(away, 'left');
  assert.deepEqual([away.result.winner, away.result.reason], ['right', 'retreat']);
});

test('a battle lasts as many rounds as anybody has actions, and nobody has more than his own', () => {
  const battle = resolveBattle(content, battleInput([fighter('a', 0, 1, { stats: { hp: 900 } })], [fighter('b', 1, 1, { stats: { hp: 900 } })]));
  assert.equal(battle.round, 2);
  assert.equal(of(battle, 'turn').filter(({ unitId }) => unitId === 'b').length, 1);
});

test('every card does what it says', () => {
  const setUp = (options) => start([fighter('a', 0, 1, { hp: 30 }), fighter('a2', 1, 1, { hp: 60, stats: { hp: 100, ali: 100 } })],
    [fighter('b', 0, 0, { stats: { hp: 300 } }), fighter('c', 1, 0, { stats: { hp: 300, ali: 0 } }), fighter('fly', 0, 2, { class: 'hawkman', stats: { hp: 300 } }), fighter('z', 1, 2, { class: 'skeleton', stats: { hp: 0 } })], options);
  const after = (card, change = () => {}, options) => { const battle = setUp(options); change(battle); playCard(content, battle, 'left', card); return battle; };
  const hit = (battle) => of(battle, 'hit').map(({ target }) => target).sort();
  for (const card of ['magician', 'hermit', 'justice', 'devil', 'chariot']) assert.deepEqual(hit(after(card)), ['b', 'c', 'fly'], card);
  assert.deepEqual(hit(after('tower')), ['b', 'c']);
  assert.deepEqual(hit(after('judgement')), ['b', 'c', 'fly', 'z']);
  // 0.75 * 60 = 45, plus 1 to 8; less half of 25 plus 3 to 10
  for (const { amount } of of(after('magician'), 'hit')) assert.ok(amount >= 28 && amount <= 39, `${amount}`);
  assert.deepEqual([after('priestess').fighters.a.hp, after('empress').fighters.a.hp], [80, 100]);
  assert.equal(after('emperor').fighters.a.actionsLeft, 3);
  assert.ok(after('hierophant').fighters.b.statuses.includes('sleep') && after('lovers').fighters.b.statuses.includes('charm'));
  assert.deepEqual([after('strength').defence, after('hanged_man').defence], [{ left: 130, right: 100 }, { left: 100, right: 70 }]);
  assert.deepEqual(after('fool').fighters.b.away, false);
  assert.ok(['c', 'fly', 'z'].every((id) => after('fool').fighters[id].away));
  assert.deepEqual([after('fortune').result.winner, after('fortune').result.reason], ['left', 'card']);
  const death = after('death', (battle) => { battle.fighters.c.hp = 150; });
  assert.deepEqual([death.fighters.c.dead, death.fighters.b.dead, death.fighters.z.dead], [true, false, false]);
  assert.deepEqual(after('temperance', (battle) => battle.fighters.a.statuses.push('sleep')).fighters.a.statuses, []);
  assert.equal(after('star').agility.left, 50);
  const moon = after('moon');
  assert.deepEqual([moon.fighters.b.row, moon.fighters.c.row, moon.fighters.c.actionsLeft], [1, 0, 2]);
  const sun = after('sun');
  assert.ok(sun.fighters.z.dead && sun.fighters.c.hp < 130 && sun.fighters.a2.hp === 60);
  const world = after('world');
  assert.equal(world.ward.left, true);
  assert.equal(isCardUseless(content, world, 'left', 'world'), true);
  assert.equal(after('magician').damage.left, 0, 'cards win no battle');
});

test('bosses and named people shrug off sleep, charm, death and the sun', () => {
  const battle = start([fighter('a', 0, 1)], [fighter('b', 0, 1, { unique: true, hp: 10 })], { boss: true });
  for (const card of ['hierophant', 'lovers', 'death', 'fortune', 'moon']) assert.equal(isCardUseless(content, battle, 'left', card), true, card);
});

test('sleep ends on a hit, and charm turns blows round', () => {
  const battle = start([fighter('a', 0, 1, { stats: { agi: 255, luk: 100 } })], [fighter('b', 0, 1, { stats: { hp: 900, agi: 1 } })]);
  playCard(content, battle, 'left', 'hierophant');
  stepBattle(content, battle);
  assert.deepEqual(battle.fighters.b.statuses, []);
  const charmed = start([fighter('a', 0, 1, { actions: [0, 0] })], [fighter('b', 0, 1, { stats: { agi: 255 } }), fighter('c', 0, 0, { stats: { hp: 900 }, actions: [0, 0] })]);
  playCard(content, charmed, 'left', 'lovers');
  stepBattle(content, charmed);
  assert.deepEqual(of(charmed, 'turn')[0].targets, ['c']);
});
