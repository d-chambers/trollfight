// The real content under the real rules.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { findPath, isPassable } from '../../src/sim/path.js';
import { playRandomly } from './random.js';

test('the content has no broken references', () => {
  assert.deepEqual(sim.validateContent(content), []);
});

test('random play on the real maps breaks nothing', () => {
  for (let seed = 1; seed <= 12; seed++) playRandomly(content, seed, 300);
});

test('a flier\'s route is good enough on foot only if it keeps to the walkers\' rule about corners', () => {
  const at = (x, y) => ({ x: x + 0.5, y: y + 0.5 });
  assert.deepEqual(findPath(content, 'map1', 'air', at(24, 0), at(25, 1)).path, [at(25, 1)]);
  assert.equal(isPassable(content, 'map1', 'foot', at(24, 0), [at(25, 1)]), false);
  // Tile to tile, the two must always agree: a straight step is a route exactly when the pathfinder would take it.
  let corners = 0;
  for (const map of Object.values(content.maps)) {
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        if (!isPassable(content, map.id, 'foot', at(x, y), [at(x, y)])) continue;
        for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [0, 1]]) {
          const to = at(x + dx, y + dy);
          if (to.x < 0 || to.y < 0 || to.x > map.width || to.y > map.height) continue;
          const allowed = isPassable(content, map.id, 'foot', at(x, y), [to]);
          const found = findPath(content, map.id, 'foot', at(x, y), to);
          if (dx !== 0 && dy !== 0 && found && !allowed) corners++;
          if (allowed) assert.ok(found);
          if (!allowed) assert.ok(!found || found.path.length > 1, `${map.id} ${x},${y} to ${to.x},${to.y}`);
        }
      }
    }
  }
  assert.ok(corners > 50);
});
