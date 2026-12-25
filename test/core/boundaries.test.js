// Enforces the import table in docs/ARCHITECTURE.md section 2 on every file in src/.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const INDEXES = ['art', 'audio', 'sim'].map((name) => `src/${name}/index.js`);
// An entry ending in a slash allows the whole folder.
const ALLOWED = {
  core: ['src/core/'],
  data: ['src/data/'],
  sim: ['src/sim/', 'src/core/rng.js'],
  art: ['src/art/', 'src/core/rng.js', 'src/core/draw.js'],
  audio: ['src/audio/', 'src/core/rng.js'],
  ui: ['src/ui/', 'src/core/', ...INDEXES],
  scenes: ['src/scenes/', 'src/ui/', 'src/core/', 'src/data/index.js', ...INDEXES],
  'main.js': ['src/core/', 'src/scenes/index.js'],
};
// Sources of nondeterminism, or of a browser dependency, in the simulation.
const SIM_FORBIDDEN = /\b(?:document|window|localStorage|performance|crypto)\.|\bDate\b|\bset(?:Timeout|Interval)\b|\bMath\.(?!(?:sqrt|abs|min|max|floor|ceil|round|sign|trunc)\b)\w+/g;

const files = globSync('src/**/*.js', { cwd: ROOT }).map((file) => {
  const text = readFileSync(path.join(ROOT, file), 'utf8');
  return { file, code: text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1') };
});

test('modules import only what the architecture allows', () => {
  const broken = [];
  for (const { file, code } of files) {
    const allowed = ALLOWED[file.split('/')[1]];
    assert.ok(allowed, `${file} is not in a known module`);
    for (const [, target] of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)) {
      const resolved = path.posix.join(path.posix.dirname(file), target);
      const local = target.startsWith('.') && target.endsWith('.js');
      if (!local || !allowed.some((entry) => (entry.endsWith('/') ? resolved.startsWith(entry) : resolved === entry))) broken.push(`${file} imports ${target}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('the simulation uses nothing nondeterministic', () => {
  const broken = files
    .filter(({ file }) => file.startsWith('src/sim/'))
    .flatMap(({ file, code }) => [...code.matchAll(SIM_FORBIDDEN)].map(([found]) => `${file} uses ${found}`));
  assert.deepEqual(broken, []);
});
