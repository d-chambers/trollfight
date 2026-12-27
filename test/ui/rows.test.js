import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freePlaces, seatOf, standsAt } from '../../src/ui/rows.js';

const small = (col, row = 0) => ({ row, col });
const large = (col, row = 0) => ({ row, col, large: true });
const seats = (members) => members.map((member) => seatOf(member, members));

test('a small unit has one place and a large one two', () => {
  assert.deepEqual(seats([small(2)]), [{ from: 2, size: 1 }]);
  assert.deepEqual(seats([large(1), small(0)]), [{ from: 1, size: 2 }, { from: 0, size: 1 }]);
  assert.deepEqual(freePlaces(0, [large(1)]), [0]);
  assert.deepEqual(freePlaces(1, [large(1)]), [0, 1, 2]);
});

test('two large ones share a row', () => {
  const pair = [large(0), large(1)];
  assert.deepEqual(seats(pair), [{ from: 0, size: 1.5 }, { from: 1.5, size: 1.5 }]);
  assert.ok(standsAt(pair[1], pair) - standsAt(pair[0], pair) >= 1.5);
  assert.deepEqual(freePlaces(0, pair), []);
});

test('large ones move out to the ends when somebody small stands in the middle', () => {
  const crowd = [large(0), small(1), large(1)];
  assert.deepEqual(seats(crowd), [{ from: 0, size: 1 }, { from: 1, size: 1 }, { from: 2, size: 1 }]);
  const [left, middle, right] = crowd.map((member) => standsAt(member, crowd));
  assert.equal(middle, 1);
  assert.ok(left < 0.1 && right > 1.9);
  // The same with only one large unit, whichever side of the middle it belongs to; the place left over is free.
  assert.deepEqual(freePlaces(0, [large(0), small(1)]), [2]);
  assert.deepEqual(freePlaces(0, [small(1), large(1)]), [0]);
});

test('the other row does not matter', () => {
  const members = [large(0), small(1, 1)];
  assert.equal(standsAt(members[0], members), 0.5);
});
