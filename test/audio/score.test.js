import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkScore } from '../../tools/audio/score-check.js';
import { HEARTH_A, broken, tune } from '../../src/audio/motifs.js';
import { INSTRUMENTS } from '../../src/audio/instruments.js';
import { SFX } from '../../src/audio/sfx.js';
import { SFX_LEVELS, TRACK_LEVELS } from '../../src/audio/levels.js';
import { flatten, noteToMidi, parseBars, voice, parseChord } from '../../src/audio/theory.js';
import { ALIASES, QUARRY_MASK, TRACKS } from '../../src/audio/tracks.js';
import * as audio from '../../src/audio/index.js';

const MUSIC = ['title', 'questionnaire', 'briefing', 'camp', 'map1', 'map2', 'map3', 'battle', 'battle_boss', 'finale', 'king', 'victory', 'defeat', 'liberation', 'story_quiet', 'story_tense', 'ending_hearth', 'ending_crown', 'ending_ashes',
  'side1', 'side2', 'side2_broken', 'side3', 'revelation', 'boss', 'dialogue', 'hearth', 'dread', 'march', 'resolve', 'grief'];
const EFFECTS = ['ui_move', 'ui_confirm', 'ui_cancel', 'ui_error', 'squad_select', 'squad_deploy', 'march_order', 'town_captured', 'town_lost', 'card_draw', 'card_play', 'melee_light', 'melee_heavy', 'arrow',
  'hit_physical', 'hit_fire', 'hit_frost', 'hit_storm', 'hit_earth', 'hit_light', 'hit_dark', 'heal', 'buff', 'debuff', 'raise_dead', 'miss', 'critical', 'death', 'level_up', 'promotion', 'item_found', 'coin',
  'day_break', 'night_fall', 'battle_start', 'pushback', 'blip_gruff', 'blip_warm', 'blip_small', 'blip_old', 'blip_huge', 'blip_pale'];
const MAIN = ['title', 'camp', 'map1', 'map2', 'map3', 'battle', 'battle_boss', 'finale', 'king', 'ending_hearth', 'ending_crown', 'ending_ashes', 'side1', 'side2', 'side2_broken', 'side3'];

test('every expected id exists and has a measured level', () => {
  for (const id of MUSIC) assert.ok(audio.MUSIC_IDS.includes(id), id);
  for (const id of EFFECTS) assert.ok(audio.SFX_IDS.includes(id), id);
  for (const target of Object.values(ALIASES)) assert.ok(TRACKS[target], target);
  for (const id of Object.keys(TRACKS)) assert.ok(Number.isFinite(TRACK_LEVELS[id]), `no level for ${id}`);
  for (const id of Object.keys(SFX)) assert.ok(Number.isFinite(SFX_LEVELS[id]), `no level for ${id}`);
});

for (const [id, track] of Object.entries(TRACKS)) {
  test(`score: ${id} is in key, with no unintended clash on a strong beat`, () => {
    const flat = flatten(track, id);
    assert.deepEqual(checkScore(flat).problems, []);
    for (const e of flat.events) {
      assert.ok(INSTRUMENTS[e.i], `unknown instrument ${e.i}`);
      assert.ok(Number.isFinite(e.t) && e.d > 0 && e.v > 0 && e.v < 3);
    }
    const seconds = flat.loopEnd - flat.loopStart;
    if (MAIN.includes(id)) assert.ok(seconds >= 60 && seconds <= 140, `${seconds} s`);
    if (flat.loop) assert.ok(new Set(track.form).size >= 3, 'needs at least three different sections');
  });
}

test('the march is the Hearthfolk tune with the rhythm straightened', () => {
  const read = (text) => parseBars(text).map((bar) => bar.map((n) => ({ letter: n.sym[0] + n.sym.at(-1), len: n.len })));
  const dance = read(tune(HEARTH_A, 'lop', 'major'));
  const march = read(tune(HEARTH_A, 'straight', 'minor'));
  assert.deepEqual(march.map((b) => b.map((n) => n.letter)), dance.map((b) => b.map((n) => n.letter)));
  assert.ok(march.every((b) => new Set(b.slice(0, -1).map((n) => n.len)).size <= 1), 'even steps');
  assert.ok(dance.some((b) => b[0].len !== b[2]?.len));
});

test('every map track changes players after dark, and only one line leads at a time', () => {
  for (const id of ['map1', 'map2', 'map3', 'side1', 'side2', 'side3']) {
    const { events } = flatten(TRACKS[id], id);
    const heard = (lay) => events.filter((e) => e.role === 'melody' && e.lay === lay);
    assert.ok(heard('day').length > 20 && heard('night').length > 20, id);
    assert.notDeepEqual(new Set(heard('day').map((e) => e.i)), new Set(heard('night').map((e) => e.i)), id);
  }
});

test('the quarry plays the march in two halves that never meet, and never its last note', () => {
  const notes = (text) => text.split(' ').map((n) => n.split(':')[0]).filter((n) => n !== '|');
  const whole = notes(tune(HEARTH_A, 'straight', 'minor'));
  const cut = notes(broken(HEARTH_A, 'straight', 'minor', QUARRY_MASK));
  const chips = notes(broken(HEARTH_A, 'straight', 'minor', QUARRY_MASK, true));
  assert.equal(cut.length, whole.length);
  whole.forEach((note, i) => {
    const played = [cut[i], chips[i]].filter((n) => n !== '-');
    assert.deepEqual(played, i === whole.length - 1 ? [] : [note]);
  });
});

test('revelation is a sting that hands the music back', () => {
  const flat = flatten(TRACKS.revelation, 'revelation');
  assert.equal(flat.loop, false);
  assert.ok(flat.loopEnd > 5 && flat.loopEnd < 12);
});

test('notation helpers', () => {
  assert.equal(noteToMidi('A4'), 69);
  assert.equal(noteToMidi('Bb3'), 58);
  assert.throws(() => noteToMidi('H2'));
  assert.throws(() => parseChord('Dwhat'));
  assert.deepEqual(voice(parseChord('Dm'), 57, 3), [57, 62, 65]);
  const bad = { form: ['a'], sections: { a: { key: 'D minor', meter: [4, 4], bpm: 100, chords: 'Dm:8', parts: [{ i: 'flute', n: 'D4:7' }] } } };
  assert.throws(() => flatten(bad), /bar 1 has 7/);
});

test('without Web Audio every call is harmless', async () => {
  const warnings = [];
  const original = console.warn;
  console.warn = (m) => warnings.push(m);
  try {
    audio.playMusic('title');
    audio.playMusic('no_such_track');
    audio.playMusic('toString');
    audio.playSfx('coin');
    audio.playSfx('no_such_effect');
    audio.playSfx('no_such_effect');
    audio.setVolumes({ music: 0.2, sfx: 'loud' });
    audio.setVolumes();
    audio.setNight(true);
    audio.setIntensity(2);
    audio.setPaused(true);
    audio.setPaused(false);
    audio.setMuted(true);
    await audio.initAudio();
    await audio.initAudio();
    audio.playMusic('battle');
    audio.playSfx('coin');
    audio.stopMusic();
  } finally {
    console.warn = original;
  }
  assert.equal(audio.audioStatus().state, 'unavailable');
  assert.equal(warnings.filter((w) => w.includes('no_such_effect')).length, 1);
});
