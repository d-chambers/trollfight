import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkScore, figures, parallels, repetition, tuneShape, tunes } from '../../tools/audio/score-check.js';
import { INSTRUMENTS } from '../../src/audio/instruments.js';
import { SFX, SFX_ALIASES } from '../../src/audio/sfx.js';
import { SFX_LEVELS, TRACK_LEVELS } from '../../src/audio/levels.js';
import { DRAG_LEAD, flatten, leadVoices, noteToMidi, voice, parseChord } from '../../src/audio/theory.js';
import { ALIASES, STAGE_TRACKS, TRACKS } from '../../src/audio/tracks.js';
import { content } from '../../src/data/index.js';
import * as audio from '../../src/audio/index.js';

const MUSIC = ['title', 'questionnaire', 'camp', 'map1', 'map2', 'battle', 'battle_boss', 'card', 'liberation', 'victory', 'defeat', 'ending',
  'siege', 'sea', 'sands', 'frost', 'sky', 'chart', 'temple', 'sorrow', 'villain', 'last_boss', 'battle_winning', 'battle_losing', 'ending_middle', 'ending_bad', 'credits', 'bonus',
  'advance', 'battle_even', 'ending_good', 'world', 'army', 'march', 'march_pressing', 'boss', 'card_drawn', 'town_freed', 'stage_won', 'stage_lost'];
const EFFECTS = ['ui_move', 'ui_confirm', 'ui_cancel', 'ui_error', 'save', 'squad_select', 'order', 'march_order', 'squad_depart', 'squad_deploy', 'contact', 'battle_start', 'town_freed', 'town_captured', 'town_lost', 'day_break', 'night_fall', 'item_found', 'coin',
  'marching', 'enemy_sighted', 'cheer', 'page', 'special', 'blade', 'blow', 'card_draw', 'card_play', 'sword', 'blunt', 'arrow', 'claw', 'bite', 'guard', 'miss', 'critical', 'physical', 'fire', 'ice', 'lightning', 'dark', 'holy', 'heal', 'stun', 'charm', 'buff', 'debuff',
  'level_up', 'class_change', 'promotion', 'death', 'squad_beaten', 'knockback', 'text_low', 'text_mid', 'text_high'];
const ONCE = ['card', 'liberation'];
/** Stage music, and whatever else a map asks for. */
const MARCHES = [...new Set([...STAGE_TRACKS, ...Object.values(content.maps).map(({ music }) => ALIASES[music] ?? music)])];

test('every expected id exists and has a measured level', () => {
  for (const id of MUSIC) assert.ok(audio.MUSIC_IDS.includes(id), id);
  for (const id of EFFECTS) assert.ok(audio.SFX_IDS.includes(id), id);
  for (const target of Object.values(ALIASES)) assert.ok(TRACKS[target], target);
  for (const target of Object.values(SFX_ALIASES)) assert.ok(SFX[target], target);
  for (const id of Object.keys(TRACKS)) assert.ok(Number.isFinite(TRACK_LEVELS[id]), `no level for ${id}`);
  for (const id of Object.keys(SFX)) assert.ok(Number.isFinite(SFX_LEVELS[id]), `no level for ${id}`);
});

for (const [id, track] of Object.entries(TRACKS)) {
  test(`score: ${id} is in key and in range, with no unintended clash on a strong beat`, () => {
    const flat = flatten(track, id);
    assert.deepEqual(checkScore(flat).problems, []);
    for (const e of flat.events) {
      assert.ok(INSTRUMENTS[e.i], `unknown instrument ${e.i}`);
      assert.ok(Number.isFinite(e.t) && e.d > 0 && e.v > 0 && e.v < 3);
    }
    const seconds = flat.loopEnd - flat.loopStart;
    assert.equal(flat.loop, !ONCE.includes(id));
    if (flat.loop) {
      const [least, most] = STAGE_TRACKS.includes(id) ? [90, 150] : [60, 150];
      assert.ok(seconds >= least && seconds <= most, `${seconds} s`);
      assert.ok(repetition(track) < 0.2, 'too much of the loop is repeated unchanged');
      assert.ok(new Set(track.form).size >= 3, 'needs at least three different sections');
    } else assert.ok(seconds < 10, `${seconds} s`);
  });
}

test('tunes can be sung: small steps, leaps that turn back, a clear high point', () => {
  for (const [id, track] of Object.entries(TRACKS)) {
    if (track.loop === false) continue;
    const shapes = tunes(flatten(track, id)).map(({ section, notes }) => ({ at: section.name, ...tuneShape(notes) }));
    const mean = (key) => shapes.reduce((sum, s) => sum + s[key], 0) / shapes.length;
    assert.ok(mean('small') >= 0.68, `${id}: only ${mean('small').toFixed(2)} of the moves are a third or less`);
    for (const s of shapes) {
      assert.ok(s.largest <= 12, `${s.at}: a leap of ${s.largest} half steps`);
      assert.ok(s.recovered >= 0.6, `${s.at}: leaps run on`);
      assert.ok(s.peaks <= 3, `${s.at}: ${s.peaks} equal high points`);
      assert.ok(s.range <= 20, `${s.at}: covers ${s.range} half steps`);
    }
  }
});

test('the bass seldom walks in step with the tune', () => {
  for (const [id, track] of Object.entries(TRACKS)) {
    const { found, moves } = parallels(flatten(track, id));
    assert.ok(found <= Math.max(3, moves * 0.36), `${id}: ${found} parallel fifths or octaves in ${moves} moves`);
  }
});

test('every kind of stage has music of its own', () => {
  const pieces = STAGE_TRACKS.map((id) => ({ id, flat: flatten(TRACKS[id], id), main: TRACKS[id].sections.A }));
  for (const [i, a] of pieces.entries()) {
    for (const b of pieces.slice(i + 1)) {
      const differs = ['key', 'bpm', 'meter'].filter((k) => String(a.main[k]) !== String(b.main[k]));
      assert.ok(differs.length >= 2, `${a.id} and ${b.id} differ only in ${differs}`);
      const [fa, fb] = [figures(a.flat), figures(b.flat)];
      const shared = [...fa].filter((f) => fb.has(f)).length / Math.min(fa.size, fb.size);
      assert.ok(shared < 0.1, `${a.id} and ${b.id} share ${shared.toFixed(2)} of their figures`);
    }
  }
});

test('every map track changes players after dark, and goes on after a battle', () => {
  for (const id of MARCHES) {
    assert.equal(TRACKS[id].resume, true, `${id} needs resume: true`);
    const { events } = flatten(TRACKS[id], id);
    const heard = (lay) => events.filter((e) => e.role === 'melody' && e.lay === lay);
    assert.ok(heard('day').length > 20 && heard('night').length > 20, id);
    assert.notDeepEqual(new Set(heard('day').map((e) => e.i)), new Set(heard('night').map((e) => e.i)), id);
  }
});

test('no drums march at night', () => {
  for (const id of MARCHES) {
    const { events } = flatten(TRACKS[id], id);
    assert.ok(events.every((e) => e.lay === 'day' || e.lay === 'night'), id);
    assert.ok(!events.some((e) => e.lay === 'night' && ['snare', 'crash', 'trumpets', 'trombones'].includes(e.i)), id);
  }
});

test('the players\' looseness never moves a note ahead of the beat or across the loop start', () => {
  const flat = flatten(TRACKS.battle, 'battle');
  const again = flatten(TRACKS.battle, 'battle');
  assert.deepEqual(again.events, flat.events);
  const first = flat.events.filter((e) => e.t >= flat.loopStart - 1e-6 && e.t < flat.loopStart + 0.01);
  assert.ok(first.length > 3 && first.every((e) => e.u === 0 && e.t >= flat.loopStart));
});

test('notation helpers', () => {
  assert.equal(noteToMidi('A4'), 69);
  assert.equal(noteToMidi('Bb3'), 58);
  assert.throws(() => noteToMidi('H2'));
  assert.throws(() => parseChord('Dwhat'));
  assert.deepEqual(voice(parseChord('Dm'), 57, 3), [57, 62, 65]);
  const one = (parts, meter = [4, 4], chords = 'Dm:8') => flatten({ form: ['a'], sections: { a: { key: 'D minor', meter, bpm: 60, chords, parts } } }).events;
  assert.deepEqual(one([{ i: 'flute', n: "D5:2/3 E5:2/3 F5:2/3 A5':2 G5*:4" }]).map((e) => [e.m, Number(e.u.toFixed(2)), e.free]), [[74, 0, false], [76, 0.67, false], [77, 1.33, false], [81, 2, false], [79, 4, true]]);
  const drums = one([{ i: 'snare', d: 'x...d...r-------' }]);
  assert.deepEqual(drums.map((e) => [e.i, e.len]), [['snare', 0.5], ['drag', 0.5], ['snareroll', 4]]);
  assert.ok(Math.abs(drums[1].t - (1 - DRAG_LEAD)) < 0.01, 'the drag leads into its beat');
  assert.equal(one([{ i: 'basses', pat: 'r:2 f:2 r:2 w:2', lo: 'E1' }], [4, 4], 'Dm:8 | G:8').filter((e) => e.bar === 0).at(-1).m, noteToMidi('A1'));
  const led = leadVoices(['Dm', 'Gm', 'A7', 'Dm'].map(parseChord), 57, 3);
  for (const [i, chord] of led.slice(1).entries()) for (const [k, m] of chord.entries()) assert.ok(Math.abs(m - led[i][k]) <= 5, `voice ${k} jumps`);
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
