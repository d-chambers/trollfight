// The numbers must stay those of docs/REFERENCE_FORMULAS.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { content } from '../../src/data/index.js';

const doc = readFileSync(new URL('../../docs/REFERENCE_FORMULAS.md', import.meta.url), 'utf8');
const id = (words) => words.trim().replaceAll(' ', '_');

test('terrain follows the table in the reference', () => {
  const rows = doc.split('\n').filter((line) => line.startsWith('|')).map((line) => line.split('|').slice(1, -1).map(id));
  const top = rows.findIndex(([first]) => first === 'Move');
  const [, ...ids] = rows[top];
  for (const [move, ...speeds] of rows.slice(top + 2, top + 12)) {
    ids.forEach((terrain, index) => assert.equal(content.terrain[terrain].speed[move], Number(speeds[index]), `${move} on ${terrain}`));
  }
});

test('classes keep their reference numbers', () => {
  const samples = {
    fighter: [[77, 45, 47, 40, 46, 50, 45], [5, 2, 2, 1], [44, 36, 40, 34, 40, 40], 50, 100, 20],
    knight: [[76, 49, 52, 44, 55, 62, 50], [5, 3, 2, 1], [47, 39, 43, 37, 34, 46], 55, 600, 90],
    ninja: [[76, 46, 50, 50, 47, 38, 48], [4, 3, 3, 2], [45, 50, 44, 43, 43, 37], 54, 500, 110],
    wizard: [[86, 37, 51, 45, 50, 45, 50], [2, 1, 1, 4], [20, 32, 32, 37, 45, 35], 39, 400, 70],
    amazon: [[83, 42, 50, 52, 46, 50, 48], [4, 2, 3, 2], [38, 32, 36, 43, 38, 42], 53, 100, 30],
    cleric: [[87, 41, 54, 52, 57, 65, 49], [4, 2, 1, 3], [24, 23, 21, 25, 25, 55], 52, 200, 60],
    griffin: [[80, 50, 58, 37, 30, 45, 53], [7, 2, 4, 1], [43, 33, 48, 53, 55, 35], 56, 200, 50],
    dragon: [[93, 60, 37, 42, 40, 50, 50], [8, 4, 1, 1], [52, 50, 46, 47, 44, 44], 76, 850, 100],
    octopus: [[78, 51, 38, 47, 20, 50, 50], [9, 3, 2, 1], [64, 54, 53, 20, 50, 50], 38, 300, 50],
    lich: [[88, 35, 46, 59, 62, 9, 42], [2, 1, 2, 4], [100, 100, 100, 68, 100, 10], 20, 1900, 250],
  };
  for (const [classId, [base, growth, resist, affinity, first, perLevel]] of Object.entries(samples)) {
    const def = content.classes[classId];
    assert.deepEqual([Object.values(def.base), Object.values(def.growth), Object.values(def.resist), def.affinity, def.cost], [base, growth, resist, affinity, { first, perLevel }], classId);
  }
});
