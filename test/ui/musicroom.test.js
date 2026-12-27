import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRACKS } from '../../src/audio/tracks.js';
import { isMusicRoom, PIECES } from '../../src/scenes/musicroom.js';

test('the music room holds every piece once, and opens by its name', () => {
  assert.deepEqual(PIECES.map(([id]) => id).sort(), Object.keys(TRACKS).sort());
  assert.ok(isMusicRoom(' MusicRoom '));
  assert.ok(!isMusicRoom('Corin'));
});
