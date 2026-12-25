// Content names sounds by id. An unknown id only warns in the game, so catch it here.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MUSIC_IDS, SFX_IDS } from '../../src/audio/index.js';
import { content } from '../../src/data/index.js';

const unknown = (used, known) => [...new Set(used)].filter((id) => id && ![...known].includes(id));

test('every action uses a sound effect that exists', () => {
  assert.deepEqual(unknown(Object.values(content.actions).map((action) => action.sfx), SFX_IDS), []);
});

test('every map and story scene uses music that exists', () => {
  const used = [...Object.values(content.maps), ...Object.values(content.story.scenes)].map((entry) => entry.music);
  assert.deepEqual(unknown(used, MUSIC_IDS), []);
});
