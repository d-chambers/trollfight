import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sim from '../../src/sim/index.js';
import { changeTactic, playCard, retreatFrom } from '../../src/sim/battle.js';
import { duel, side, world } from './fixture.js';

const content = world();
const { base } = content.classes.thug;
const of = (battle, type) => battle.log.filter((event) => event.type === type);
const rowOf = (action, count = 2) => [0, 1].map(() => ({ action, count }));
const stats = (changes) => ({ stats: { ...base, ...changes } });
/** Plays one battle for each seed and returns them all. */
const many = (count, make) => Array.from({ length: count }, (_, index) => sim.resolveBattle(content, { ...make(), seed: index + 1 }));
const totalDamage = (battles) => battles.reduce((sum, battle) => sum + battle.result.damage.left, 0);
const pair = (left = {}, right = {}) => duel(side(content, 'l', [['thug', 0, 1, left]]), side(content, 'r', [['thug', 0, 1, right]]));
const firstStep = (left, right) => {
  const battle = sim.createBattle(content, duel(left, right));
  sim.stepBattle(content, battle);
  return battle;
};

test('each unit acts as often as its row allows, over three rounds at most', () => {
  const battle = sim.resolveBattle(content, duel(side(content, 'l', [['thug', 0, 0], ['thug', 1, 1]]), side(content, 'r', [['giant', 0, 1]])));
  const turns = (id) => of(battle, 'turn').filter((event) => event.unitId === id).length;
  assert.deepEqual([turns('l0'), turns('l1')], [2, 1]);
  assert.ok(battle.result.rounds <= 3);
  assert.equal(of(battle, 'end').length, 1);
});

test('more damage wins, and equal damage is a draw', () => {
  assert.equal(sim.resolveBattle(content, pair(stats({ str: 60 }))).result.winner, 'left');
  assert.equal(sim.resolveBattle(content, pair({}, stats({ str: 60 }))).result.winner, 'right');
  const proof = { resist: { physical: 100 } };
  const { result } = sim.resolveBattle(content, pair(proof, proof));
  assert.deepEqual([result.winner, result.damage], ['draw', { left: 0, right: 0 }]);
});

test('killing everyone ends the battle at once and credits the killer', () => {
  const battle = sim.resolveBattle(content, pair(stats({ str: 300, dex: 99 }), { hp: 5 }));
  assert.equal(battle.result.reason, 'wiped_out');
  assert.deepEqual(battle.result.dead, ['r0']);
  assert.deepEqual(battle.result.kills, { l0: ['r0'] });
  assert.equal(battle.result.damage.left, 5, 'damage counts only hit points that were there');
});

test('defence, resistance and a lost leader change damage by the rules\' share', () => {
  const plain = totalDamage(many(200, () => pair()));
  const about = (make, share, what) => {
    const actual = totalDamage(many(200, make)) / plain;
    assert.ok(Math.abs(actual - share) < 0.08, `${what}: ${actual.toFixed(2)}, not ${share}`);
  };
  about(() => ({ ...pair(), defence: 20 }), 0.8, 'defended ground');
  about(() => ({ ...pair(), defence: 20, attacker: 'right' }), 1, 'only the defender gains');
  about(() => pair({}, { resist: { physical: 50 } }), 0.5, 'resistance');
  about(() => ({ ...pair(), left: side(content, 'l', [['thug', 0, 1], ['thug', 0, 2, { hp: 0 }]], { leaderId: 'l1' }) }), 0.85, 'no leader');
});

test('melee reaches the back row only when nobody in front is left standing; everything else always does', () => {
  // The one at the back is the leader and nearly down, so every tactic but `strong` would rather have him.
  const line = (tactic, action) => duel(
    side(content, 'l', [['thug', 0, 0, { rows: rowOf(action), ...stats({ str: 45 }) }], ['thug', 0, 1, { rows: rowOf(action), ...stats({ str: 45 }) }], ['thug', 0, 2, { rows: rowOf(action), ...stats({ str: 45 }) }]], { tactic }),
    side(content, 'r', [['thug', 1, 1, { hp: 60 }], ['thug', 0, 0]]),
  );
  for (const tactic of ['best', 'weak', 'strong', 'leader']) {
    let reached = 0;
    for (const battle of many(40, () => line(tactic, 'hit'))) {
      let front = true;
      for (const event of battle.log) {
        if (event.type === 'turn' && event.unitId.startsWith('l')) {
          assert.deepEqual(event.targets, [front ? 'r1' : 'r0'], tactic);
          if (!front) reached++;
        }
        if (event.type === 'death' && event.unitId === 'r1') front = false;
      }
    }
    assert.ok(reached > 10, `${tactic}: the back row is open once the front has fallen`);
  }
  for (const action of ['throw', 'spark']) {
    const first = of(many(1, () => line('leader', action))[0], 'turn').find((event) => event.unitId.startsWith('l'));
    assert.deepEqual(first.targets, ['r0'], action);
  }
});

test('a sweeping blow stays in the front row too, and an empty front row shelters nobody', () => {
  const sweeper = side(content, 'l', [['thug', 0, 1, { rows: rowOf('charge'), ...stats({ agi: 99 }) }]], { tactic: 'leader' });
  const targets = (line) => of(firstStep(sweeper, side(content, 'r', line)), 'turn')[0].targets.toSorted();
  assert.deepEqual(targets([['thug', 1, 1], ['thug', 0, 1]]), ['r1'], 'down the file, but no further than the front');
  assert.deepEqual(targets([['thug', 1, 1], ['thug', 0, 0, { hp: 0 }]]), ['r0'], 'the fallen are in nobody\'s way');
});

test('each tactic picks the target it promises', () => {
  const foes = side(content, 'r', [['thug', 0, 0], ['thug', 0, 1, { hp: 70 }], ['thug', 0, 2, stats({ str: 60 })]]);
  const first = (tactic) => of(firstStep(side(content, 'l', [['thug', 0, 1, stats({ agi: 99 })]], { tactic }), foes), 'turn')[0].targets[0];
  assert.deepEqual(['leader', 'weak', 'strong'].map(first), ['r0', 'r1', 'r2']);
});

test('a row attack reaches the whole row and nobody else', () => {
  const battle = firstStep(
    side(content, 'l', [['thug', 0, 1, { rows: rowOf('sweep'), ...stats({ agi: 99 }) }]]),
    side(content, 'r', [['thug', 0, 0], ['thug', 0, 2], ['thug', 1, 1]]),
  );
  assert.deepEqual(of(battle, 'turn')[0].targets.toSorted(), ['r0', 'r1']);
});

test('a stunned unit loses its next action', () => {
  let seen = 0;
  for (const battle of many(30, () => pair({ rows: rowOf('trip'), ...stats({ agi: 99, dex: 99 }) }))) {
    const at = battle.log.findIndex((event) => event.type === 'status' && event.target === 'r0' && event.on);
    const next = battle.log.slice(at).find((event) => event.unitId === 'r0');
    if (at === -1 || !next) continue;
    seen++;
    assert.deepEqual([next.type, next.reason], ['skip', 'stun']);
  }
  assert.ok(seen > 10);
});

test('healers mend the worst hurt first, never past full, and attack when nobody is hurt', () => {
  const healer = ['monk', 1, 1, stats({ agi: 99 })];
  const foe = side(content, 'r', [['thug', 0, 1]]);
  const hurt = side(content, 'l', [['thug', 0, 0, { hp: 10 }], ['thug', 0, 1, { hp: 60 }], healer]);
  assert.equal(of(firstStep(hurt, foe), 'heal')[0].target, 'l0');
  assert.equal(of(firstStep(side(content, 'l', [['thug', 0, 0], healer]), foe), 'turn')[0].actionId, 'spark');
  for (const battle of many(50, () => duel(hurt, foe))) for (const event of of(battle, 'heal')) assert.ok(event.hpAfter <= 100);
});

test('the dead are raised, but not after fire', () => {
  const raised = (action) => many(20, () => duel(
    side(content, 'l', [['thug', 0, 1, { rows: rowOf(action, 1), ...stats({ str: 500, int: 500, agi: 99, dex: 99 }) }]], { tactic: 'leader' }),
    side(content, 'r', [['mage', 1, 1, { rows: rowOf('call'), ...stats({ agi: 0 }) }], ['ghoul', 0, 1, { hp: 1 }]], { leaderId: 'r1' }),
  )).filter((battle) => of(battle, 'raise').some((event) => event.source === 'r0')).length;
  assert.ok(raised('hit') > 10);
  assert.equal(raised('spark'), 0);
});

test('the unquiet stand up after a battle their side survives', () => {
  const battle = sim.resolveBattle(content, duel(
    side(content, 'l', [['thug', 0, 1, stats({ str: 60, agi: 99, dex: 99 })]], { tactic: 'weak' }),
    side(content, 'r', [['giant', 0, 1], ['ghoul', 0, 0, { hp: 1 }]]),
  ));
  assert.equal(of(battle, 'death')[0].unitId, 'r1');
  assert.equal(battle.result.hp.r1, 25);
  assert.deepEqual(battle.result.dead, []);
});

test('retreat gives up the field; a stop card settles it on damage so far', () => {
  const lost = sim.createBattle(content, pair());
  retreatFrom(content, lost, 'left');
  assert.deepEqual([lost.result.winner, lost.result.reason], ['right', 'retreat']);
  const stopped = sim.createBattle(content, pair(stats({ agi: 99, dex: 99 })));
  while (stopped.damage.left === 0) sim.stepBattle(content, stopped);
  playCard(content, stopped, 'left', 'stop');
  assert.deepEqual([stopped.result.winner, stopped.result.reason], ['left', 'card']);
});

test('a damage card hurts every enemy and nobody else, and its kills have no killer', () => {
  const battle = sim.createBattle(content, duel(side(content, 'l', [['thug', 0, 1]]), side(content, 'r', [['thug', 0, 0], ['thug', 0, 2, { hp: 1 }]])));
  playCard(content, battle, 'left', 'fire');
  assert.deepEqual(of(battle, 'hit').map((event) => event.target), ['r0', 'r1']);
  assert.equal(of(battle, 'death')[0].killer, null);
});

test('a swap card turns the enemy round for one round, and they keep their actions', () => {
  const battle = sim.createBattle(content, duel(side(content, 'l', [['thug', 0, 1]]), side(content, 'r', [['thug', 0, 1], ['thug', 1, 0]])));
  playCard(content, battle, 'left', 'turn');
  assert.deepEqual(['r0', 'r1'].map((id) => battle.fighters[id].row), [1, 0]);
  assert.equal(battle.fighters.r0.actionsLeft, 2);
  while (battle.round < 2) assert.ok(sim.stepBattle(content, battle));
  assert.deepEqual(['r0', 'r1'].map((id) => battle.fighters[id].row), [0, 1]);
});

test('a new tactic applies from then on', () => {
  const battle = sim.createBattle(content, pair());
  changeTactic(battle, 'left', 'weak');
  assert.equal(battle.tactics.left, 'weak');
  assert.deepEqual(of(battle, 'tactic'), [{ type: 'tactic', side: 'left', tactic: 'weak' }]);
});

test('the log alone gives the final hit points, seeds repeat, and the input never changes', () => {
  const kinds = ['thug', 'mage', 'monk', 'ghoul', 'bird'];
  const cells = [[0, 1], [0, 0], [1, 0], [1, 2], [1, 1]];
  const line = (shift) => cells.map(([row, col], index) => [kinds[(index + shift) % 5], row, col]);
  for (let seed = 0; seed < 60; seed++) {
    const input = duel(side(content, 'l', line(seed)), side(content, 'r', line(seed * 3 + 1)), { seed });
    const copy = structuredClone(input);
    const battle = sim.resolveBattle(content, input);
    assert.deepEqual(input, copy);
    const hp = Object.fromEntries([...input.left.units, ...input.right.units].map((unit) => [unit.id, unit.hp]));
    for (const event of battle.log) if (event.hpAfter !== undefined) hp[event.target] = event.hpAfter;
    assert.deepEqual(hp, battle.result.hp);
    assert.deepEqual(sim.resolveBattle(content, copy), battle);
  }
});

test('a leader who fell and was raised does not lead again in that battle', () => {
  // The leader falls in the first blow; the raiser behind brings it back; nobody on that side ever hits as hard as before.
  const line = (leaderId) => duel(
    side(content, 'l', [['thug', 0, 0, stats({ str: 60, agi: 99 })]], { tactic: 'weak' }),
    side(content, 'r', [['ghoul', 0, 0, { hp: 5, resist: {} }], ['thug', 0, 1, stats({ str: 40, agi: 1 })],
      ['thug', 1, 2, { rows: rowOf('call'), stats: { ...base, agi: 50 } }]], { leaderId }),
  );
  const dealt = (leaderId) => many(60, () => line(leaderId)).filter((battle) => of(battle, 'raise').some((event) => event.target === 'r0'))
    .flatMap((battle) => of(battle, 'hit').filter((event) => event.source === 'r1' && !event.critical).map((event) => event.amount));
  const average = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
  const [led, leaderless] = [dealt('r1'), dealt('r0')];
  assert.ok(leaderless.length > 20);
  assert.ok(Math.abs(average(leaderless) / average(led) - 0.9) < 0.04, `${average(leaderless)} against ${average(led)}`);
});

test('who takes a blow for a mate, and everything else, does not depend on the order of the squad list', () => {
  const guards = structuredClone(content);
  guards.classes.captain.abilities = ['shield_allies'];
  guards.rules.battle.guardChance = 100;
  const right = side(guards, 'r', [['thug', 0, 1, { hp: 500, stats: { ...base, hp: 500 } }], ['captain', 0, 0], ['captain', 0, 2]]);
  const play = (units) => sim.resolveBattle(guards, duel(side(guards, 'l', [['thug', 0, 1]], { tactic: 'leader' }), { ...right, units }));
  const [first, second] = [play(right.units), play([right.units[2], right.units[0], right.units[1]])];
  assert.deepEqual([...new Set(of(first, 'guard').map((event) => event.unitId))], ['r1']);
  assert.deepEqual(second.log, first.log);
});

test('the result says why anyone did nothing useful, on either side', () => {
  const idle = (battle) => battle.result.idle;
  const proof = { resist: { physical: 100 } };
  assert.deepEqual(idle(sim.resolveBattle(content, pair({}, proof))).l0, { reason: 'immune', times: 2 });
  assert.equal(idle(sim.resolveBattle(content, pair(proof, stats({ str: 60 })))).r0?.reason, 'immune');
  assert.deepEqual(idle(sim.resolveBattle(content, pair({ hp: 1 }, stats({ str: 300, dex: 99, agi: 99 })))).l0, { reason: 'fell', times: 2 });

  // Whatever the dice say, the reason agrees with what the log shows.
  const seen = {};
  for (const battle of many(300, () => pair({ ...stats({ dex: 0 }), hp: 200 }, { ...stats({ agi: 90, vit: 90 }), rows: rowOf('trip') }))) {
    const { l0 } = idle(battle);
    const hits = of(battle, 'hit').filter((event) => event.source === 'l0').length;
    assert.equal(Boolean(l0), hits === 0);
    if (!l0) continue;
    seen[l0.reason] = (seen[l0.reason] ?? 0) + 1;
    const event = { missed: 'miss', stunned: 'skip' }[l0.reason];
    if (event) assert.equal(l0.times, of(battle, event).filter((entry) => (entry.source ?? entry.unitId) === 'l0').length);
  }
  assert.ok(seen.missed > 2 && seen.stunned > 5, JSON.stringify(seen));

  const stopped = sim.createBattle(content, pair());
  retreatFrom(content, stopped, 'left');
  assert.deepEqual(stopped.result.idle.l0, { reason: 'cut_short', times: 2 });
  const nurse = duel(side(content, 'l', [['monk', 1, 1], ['thug', 0, 1, { hp: 20 }]]), side(content, 'r', [['thug', 0, 1, proof]]));
  assert.ok(!('l0' in sim.resolveBattle(content, nurse).result.idle), 'healing is useful');
});

test('whoever had fallen before the battle needs no excuse', () => {
  const { idle } = sim.resolveBattle(content, duel(side(content, 'l', [['thug', 0, 1], ['thug', 0, 2, { hp: 0 }]]), side(content, 'r', [['thug', 0, 1]]))).result;
  assert.ok(!('l1' in idle));
});
