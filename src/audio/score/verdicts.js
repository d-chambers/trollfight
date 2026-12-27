// Short pieces and verdicts: a card, a freed town, sorrow, victory and defeat. The notation is described at the top of ../theory.js.

import { FOUR, THREE, bass, crash, double, harp, lines, lowBass, lowStrings, marchSnare, pad, section, softTimpani, step, violas } from './parts.js';

export const card = {
  mood: 'A card turns over.', loop: false,
  form: ['turn'],
  sections: {
    turn: {
      key: 'D minor', meter: FOUR, bpm: 96, chords: 'Dm:4 Bb:4 | A5:8',
      parts: [
        { i: 'harp', n: 'D3:.5 F3:.5 A3:.5 D4:.5 F4:.5 A4:.5 D5:.5 F5:.5 Bb3:.5 D4:.5 F4:.5 Bb4:.5 D5:.5 F5:.5 Bb5:.5 D6:.5 | E6:8', v: 0.7 },
        { i: 'celesta', n: 'A5:3 D5:1 F5:4 | E5:8', v: 0.8 }, { i: 'choir', pat: '[012]:4 [012]:4 | [012]:6 -:2', lo: 'A3', led: true, v: 0.6, cresc: [0.6, 1.2] },
        { i: 'basses', pat: 'r:4 r:4 | r:6 -:2', lo: 'E1', oct: 1, v: 0.5 }, { i: 'tubular', n: '-:8 | A4:8', v: 0.45 }, { i: 'swell', d: '..x.....|........', v: 0.4 },
      ],
    },
  },
};

export const liberation = {
  mood: 'A town opens its gates.', loop: false,
  form: ['gates'],
  sections: {
    gates: {
      key: 'F major', meter: FOUR, bpm: 104, chords: 'F:8 | Bb:4 C:4 | F:8',
      parts: [
        { i: 'trumpets', n: 'C5:3 F4:1 A4:2 C5:2 | D5:3 Bb4:1 E5:3 G5:1 | F5:7 -:1', v: 0.9 },
        { i: 'horns', n: 'F4:4 C4:4 | F4:4 G4:4 | A4:7 -:1', v: 0.7 }, { i: 'trombones', pat: '[012]:4 [012]:4 | [012]:4 [012]:4 | [012]:7 -:1', lo: 'A2', led: true, v: 0.5 },
        { i: 'violins', n: '-:8 | -:4 G5 E5 G5 Bb5 | A5:7 -:1', v: 0.6 }, { i: 'basses', pat: 'r:4 r:4 | r:4 r:4 | r:7 -:1', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:4 r:4 | r:2 r:2 r r r r | r:8', lo: 'E2', v: 0.55 }, { i: 'snare', d: 'X..xx.x.x..xx.x.|x.x.x.x.xxxxxxxx|X...............', v: 0.4 },
        { i: 'crash', d: '........|........|x.......', v: 0.6 }, { i: 'tubular', n: '-:8 | -:8 | F4:8', v: 0.4 },
      ],
    },
  },
};

const LAURELS_A = 'D5:4 F5:3 Eb5:1 | D5:2 Bb4:2 G4:4 | G4:2 Bb4:2 Eb5:4 | C5:6 A4:2 | D5:4 F5:4 | G5:3 F5:1 D5:4 | Eb5:3 C5:1 A4:4 | Bb4:6 -:2';
const LAURELS_A_CHORDS = 'Bb:8 | Gm:8 | Eb:8 | F:8 | Dm:8 | Gm:8 | Cm:4 F7:4 | Bb:8';
export const victory = {
  mood: 'The keep has fallen: a fanfare, then quiet pride.',
  form: ['fanfare', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    fanfare: {
      key: 'Bb major', meter: FOUR, bpm: 96, chords: 'Bb:8 | Eb:4 Bb/D:4 | Gm:4 Eb:4 | F:8',
      parts: [
        { i: 'trumpets', n: 'F5:3 Bb4:1 D5:2 C5:2 | Eb5:3 D5:1 F5:4 | D5:3 Bb4:1 G5:4 | F5:8', v: 0.9 },
        { i: 'horns', n: 'D4:4 F4:4 | G4:4 F4:4 | Bb4:4 G4:4 | A4:8', v: 0.7 }, { i: 'trombones', pat: '[012]:4 [012]:4', lo: 'Bb2', led: true, v: 0.55 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.55 },
        violas(0.5), { i: 'timpani', pat: 'r:3 r r:2 r:2 | r:3 r r:2 r:2 | r:3 r r:2 r:2 | r:4 r:4', lo: 'E2', v: 0.55 }, { i: 'snare', d: 'X..xx.x.x..xx.x.|X..xx.x.x..xx.x.|X..xx.x.x.x.xxxx|X...............', v: 0.4 },
        crash(0.6), { i: 'crash', d: '........|........|........|x.......', v: 0.55 },
      ],
    },
    A: {
      key: 'Bb major', meter: FOUR, bpm: 96, chords: LAURELS_A_CHORDS,
      parts: [double('violins', LAURELS_A, 0.9), violas(0.5), harp(0.5, 'F3'), ...lowStrings(0.55), { i: 'horn', n: 'F4:8 | D4:8 | Eb4:8 | F4:4 C4:4 | F4:8 | D4:8 | G4:4 Eb4:4 | D4:6 -:2', v: 0.5 }],
    },
    B: {
      key: 'Bb major', meter: FOUR, bpm: 96, chords: 'Eb:8 | Bb/D:8 | Cm:8 | F:8 | Eb:8 | D7:8 | Gm:4 C7:4 | F7:8',
      parts: [
        { i: 'horns', n: 'G4:4 Bb4:4 | F4:4 Bb4:4 | Eb4:2 G4:2 C5:4 | A4:4 F4:4 | Bb4:3 C5:1 Bb4:4 | A4:4 F#4:4 | G4:4 E4:2 Bb4:2 | A4:4 C5:4', v: 0.85 },
        { i: 'flute', n: '-:8 | -:4 D5:2 F5:2 | -:8 | -:4 C5:2 F5:2 | -:8 | -:4 D5:2 A5:2 | -:8 | Eb5:4 F5:4', v: 0.55 },
        violas(0.5), harp(0.45, 'F3'), ...lowStrings(0.55), { i: 'timpani', pat: 'r:8 | -:8', lo: 'E2', v: 0.28 },
      ],
    },
    A2: {
      key: 'Bb major', meter: FOUR, bpm: 96, chords: LAURELS_A_CHORDS,
      parts: [
        double('trumpets', LAURELS_A, 0.6), double('violins', LAURELS_A, 0.7, 1), { i: 'horns', n: 'F4:8 | D4:8 | Eb4:8 | F4:4 C4:4 | F4:8 | D4:8 | G4:4 Eb4:4 | D4:6 -:2', v: 0.5 },
        { i: 'trombones', pat: '[012]:8', lo: 'Bb2', led: true, v: 0.36 }, violas(0.5), ...step(0.5), marchSnare(0.24), { ...softTimpani, v: 0.36 }, crash(0.4),
      ],
    },
  },
};

export const defeat = {
  mood: 'A slow procession. Nobody speaks.',
  form: ['open', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'C minor', meter: FOUR, bpm: 60, chords: 'Cm:8',
      parts: [{ i: 'bassdrum', d: 'X.......', v: 0.6 }, { i: 'tubular', n: 'C4:8', v: 0.6 }, ...lowStrings(0.6), { i: 'snare', d: '............x...', v: 0.2 }],
    },
    A: {
      key: 'C minor', meter: FOUR, bpm: 60, chords: 'Cm:8 | Ab:8 | Fm:8 | G:8 | Cm:8 | Ab:8 | Db:4 G:4 | Cm:8',
      parts: [
        { i: 'celli', n: 'G3:3 C3:1 Eb3:4 | Eb3:3 D3:1 C3:4 | Ab3:4 F3:4 | D3:4 G3:4 | C4:3 G3:1 Eb3:4 | Ab3:3 G3:1 Eb3:4 | F3:4 D3:2 B2:2 | C3:8', v: 1.15 },
        violas(0.5, 'G3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.6 }, { i: 'bassdrum', d: 'x.......|x.....x.', v: 0.42 }, { i: 'snare', d: '........x..x....|............x.x.', v: 0.16 },
      ],
    },
    B: {
      key: 'C minor', meter: FOUR, bpm: 60, chords: 'Eb:8 | Bb:8 | Fm:8 | Cm:8 | Ab:8 | G7:8',
      parts: [
        { i: 'oboe', n: 'Bb4:4 G4:4 | F4:4 D5:4 | C5:3 Bb4:1 Ab4:4 | G4:8 | C5:4 Eb5:4 | D5:4 B4:4', v: 1 },
        violas(0.5, 'G3'), harp(0.42, 'G3'), ...lowStrings(0.5), { i: 'bassdrum', d: 'x.......|........', v: 0.36 },
      ],
    },
    A2: {
      key: 'C minor', meter: FOUR, bpm: 60, bpmEnd: 54, chords: 'Cm:8 | Ab:8 | Db:4 G:4 | Cm:8',
      parts: [
        { i: 'horn', n: 'G4:3 C4:1 Eb4:4 | Eb4:3 D4:1 C4:4 | F4:4 D4:2 B3:2 | C4:8', v: 1.15 }, { i: 'choir', pat: '[012]:8', lo: 'G3', led: true, v: 0.4 },
        violas(0.45, 'G3'), ...lowStrings(0.6), { i: 'bassdrum', d: 'x.......|x.....x.', v: 0.45 }, { i: 'tubular', n: 'C4:8 | -:8 | -:8 | C4:8', v: 0.4 },
      ],
    },
  },
};

// ---- Sorrow -----------------------------------------------------------------------------
// F minor, a slow three for a cello, then an oboe.

const GRIEF_A = 'C5:4 Ab4:2 | F4:4 Ab4:2 | Db5:3 C5:1 Bb4:2 | G4:6 | Ab4:2 C5:2 F5:2 | Eb5:4 C5:2 | Db5:3 C5:1 Ab4:2 | G4:4 E4:2';
const GRIEF_A_CHORDS = 'Fm:6 | Db:6 | Bbm:6 | C7:6 | Fm:6 | Ab/Eb:6 | Db:6 | C:6';
const GRIEF_B = 'F5:4 Db5:2 | Eb5:4 Ab4:2 | Db5:2 F5:2 Bb5:2 | Ab5:4 F5:2 | Gb5:3 F5:1 Db5:2 | F5:4 Db5:2 | Bb4:3 C5:1 Db5:2 | E5:4 C5:2';
const GRIEF_B_CHORDS = 'Db:6 | Ab/C:6 | Bbm:6 | Fm/Ab:6 | Gb:6 | Db/F:6 | Gm7b5:6 | C7:6';
const G = [THREE, 63];
export const sorrow = {
  mood: 'Someone will not be coming back.',
  form: ['open', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('F minor', ...G, 'Fm:6 | Bbm/F:6', [pad('violas', 6, 'F3', 0.5, { cresc: [0.5, 1] }), { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.45 }, { i: 'harp', pat: '0 1 2 3 2 1', lo: 'F3', v: 0.4 }]),
    A: section('F minor', ...G, GRIEF_A_CHORDS, [lines(GRIEF_A, ['celli', 1.05, -1]), pad('violas', 6, 'F3', 0.38), { i: 'harp', pat: '0 1 2 3 2 1', lo: 'F3', v: 0.36 }, { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.42 }]),
    B: section('Db major', ...G, GRIEF_B_CHORDS, [lines(GRIEF_B, ['violins', 0.9]), lines('Ab3:4 F3:2 | C4:4 Eb4:2 | F4:4 Db4:2 | C4:4 Ab3:2 | Bb3:4 Gb3:2 | Ab3:4 F3:2 | Bb3:4 G3:2 | G3:4 Bb3:2', ['celli', 0.6]), pad('violas', 6, 'F3', 0.46), { i: 'basses', pat: 'r:4 w:2', lo: 'E1', v: 0.48 }, { i: 'horn', n: '-:6 | -:6 | -:6 | -:2 C4:4 | Db4:6 | -:6 | -:6 | C4:6', v: 0.4 }]),
    A2: section('F minor', ...G, GRIEF_A_CHORDS, [lines(GRIEF_A, ['oboe', 1]), lines('Ab3:4 C4:2 | Db4:6 | Bb3:4 F3:2 | E3:4 G3:2 | F3:4 Ab3:2 | C4:6 | F3:4 Ab3:2 | G3:4 C4:2', ['celli', 0.5]), pad('violas', 6, 'F3', 0.38), { i: 'harp', pat: '0 1 2 3 2 1', lo: 'F3', v: 0.36 }, { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.42 }]),
  },
};
