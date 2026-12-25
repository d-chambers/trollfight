// A player who starts a game, saves, closes the browser altogether, and comes back later.
// In a file of its own because it needs a browser with a profile kept on disk.
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { serve } from '../../tools/serve.js';
import { startPlayer } from './player.mjs';

test('a game saved by hand and the autosave are both there after closing the browser', async () => {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'trollfight-'));
  // Saves belong to an address, so both visits must use the same one.
  const own = process.env.GAME_URL ? null : await serve();
  if (own) process.env.GAME_URL = own.url;
  let p;
  try {
    p = await startPlayer({ profile });
    await p.newGame({ name: 'Fern' });
    await p.click('menu');
    await p.save('2');
    const before = await p.state();
    assert.deepEqual(await p.trouble(), []);
    await p.close();

    p = await startPlayer({ profile });
    assert.equal((await p.look()).scene, 'title');
    for (const slot of ['2', 'auto']) {
      await p.load(slot);
      assert.equal((await p.look()).scene, 'camp', slot);
      assert.equal((await p.state()).leaderName, 'Fern');
      if (slot === '2') {
        assert.deepEqual(await p.state(), before);
        await p.shot('restart');
        await p.reload();
      }
    }
    assert.deepEqual(await p.trouble(), []);
  } finally {
    await p?.close();
    if (own) {
      delete process.env.GAME_URL;
      await own.close();
    }
    await rm(profile, { recursive: true, force: true });
  }
});
