// The sheets that `npm run export:art` writes hold what art.json says.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const run = (...words) => execFileSync(process.execPath, ['tools/art/export.mjs', ...words], { encoding: 'utf8', stdio: 'pipe' });

test('sheets of every kind, with rectangles, anchors and timing', () => {
  const folder = mkdtempSync(join(tmpdir(), 'raven-art-'));
  try {
    run(folder, 'figures,portraits,icons,cards', 'knight,iron_sword,moon');
    const { density, sheets } = JSON.parse(readFileSync(join(folder, 'art.json'), 'utf8'));
    assert.equal(density, 2);
    assert.deepEqual(Object.keys(sheets).sort(), ['cards.png', 'figures/knight_enemy.png', 'figures/knight_player.png', 'icons.png', 'portraits/knight_enemy.png', 'portraits/knight_player.png']);
    for (const [file, { frames, anims }] of Object.entries(sheets)) {
      const png = readFileSync(join(folder, file));
      const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
      for (const [name, { x, y, w, h, ax, ay }] of Object.entries(frames)) {
        assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, `${file} ${name}`);
        assert.ok(ax >= 0 && ay >= 0 && ax <= w && ay <= h, `${file} ${name} has its anchor outside`);
      }
      for (const anim of Object.values(anims ?? {})) assert.ok(anim.fps > 0 && anim.frames.length && anim.frames.every((name) => frames[name]), file);
    }
    assert.equal(Object.keys(sheets['figures/knight_player.png'].anims).length, 12);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('a wrong kind or an id nobody has is refused', () => {
  assert.throws(() => run('unused', 'songs'), /Usage/);
  assert.throws(() => run('unused', 'figures', 'nobody'), /Nothing has these ids/);
});
