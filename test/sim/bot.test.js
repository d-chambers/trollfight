// The batch runner that difficulty is tuned with: a wrong number here misleads silently.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const bot = fileURLToPath(new URL('../../tools/bot.mjs', import.meta.url));
const run = (...options) => JSON.parse(execFileSync(process.execPath, [bot, '--seeds', '1', '--styles', 'aggressive', '--maps', 'map1', '--jobs', '1', '--json', ...options]));

/** JSON turns NaN into null, so a record with a hole in it was calculated wrongly. */
function findHoles(value, where) {
  if (value === null || typeof value !== 'object') return value === null ? [where] : [];
  return Object.entries(value).flatMap(([key, inner]) => findHoles(inner, `${where}.${key}`));
}

test('a batch gives whole records, with and without values on trial, and a trial changes the outcome', () => {
  const plain = run();
  assert.deepEqual(findHoles(plain, 'record'), []);
  assert.deepEqual(run('--set', 'exp.won=40'), run('--set', 'exp.won=40'));
  const harder = run('--enemies', '3', '--set', 'exp.bench=0');
  assert.deepEqual(findHoles(harder, 'record'), []);
  assert.notDeepEqual(harder, plain);
});
