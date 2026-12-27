// Music for battles. The notation is described at the top of ../theory.js.

import { FOUR, bass, crash, double, lines, lowBass, lowStrings, pad, section, tuba, violas } from './parts.js';
import { DAWN, DAWN_CELLI } from './scenes.js';

const CLASH_A = 'B4:2 E5:3 D5:1 B4:2 | G4:3 A4:1 B4:4 | C5:2 E5:2 G5:3 E5:1 | D5:4 A4:2 F#4:2 | B4:2 E5:3 F#5:1 G5:2 | D5:3 C5:1 B4:4 | C5:2 E5:2 F5:3 E5:1 | D#5:4 B4:4';
const CLASH_A_CHORDS = 'Em:8 | Em:8 | C:8 | D:8 | Em:8 | G:8 | Am:4 F:4 | B7:8';
const CLASH_B = 'A4 C5 E5 G5 A5:2 E5:2 | G5 F#5 E5 B4 G4:4 | A4 C5 F5 G5 A5:2 F5:2 | G5 E5 D5 C5 G4:4 | A4 C5 E5 G5 A5:2 C6:2 | B5 G5 F#5 E5 B4:4 | C5 E5 F#5 A5 C6:3 B5 | A5:2 F#5:2 D#5:4';
const rush = (v = 0.55) => [
  { i: 'spiccato', pat: '0 0 2 0 1 0 2 1', lo: 'E3', v },
  { i: 'celli', pat: 'r r R r r r R f', lo: 'E2', v: v * 0.75, gate: 0.6 },
  { i: 'basses', pat: 'r:2 r:2 r:2 r:2', lo: 'E1', v: v * 1.1, gate: 0.6 },
];
const battleDrums = (v = 0.4) => [
  { i: 'snare', d: 'x.x.X.x.x.xxX.d.|x.x.X.d.x.xxXxxx', v: v * 0.85 },
  { i: 'timpani', pat: 'r:3 r r:2 f r', lo: 'E2', v: v * 1.2 },
  { i: 'bassdrum', d: 'x...x...', v: v * 0.8 },
];
export const battle = {
  mood: 'Quick strings and short brass. No time to think.',
  form: ['open', 'A', 'B', 'A2', 'C', 'D', 'build', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Em:8 | Em:8 | C:8 | B7:8',
      parts: [...rush(0.55), ...battleDrums(0.36), { i: 'trombones', pat: '[012]:1 -:2 [012]:1 -:4', lo: 'G2', led: true, v: 0.7 }, { i: 'trumpets', n: '-:8 | -:4 B4:3 E5:1 | G4:8 | A4:4 D#5:4', v: 0.6 }, crash(0.5)],
    },
    A: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [double('horns', CLASH_A, 0.95, -1), double('violins', CLASH_A, 0.6), { i: 'violas', pat: '[012]:8', lo: 'G3', led: true, v: 0.36 }, ...rush(0.5), ...battleDrums(0.34)],
    },
    B: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Am:8 | Em:8 | F:8 | C:8 | Am:8 | Em/B:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'violins', n: CLASH_B, v: 1 }, { i: 'horns', pat: '[012]:1 -:2 [012]:1 -:4', lo: 'E3', led: true, v: 0.55 }, { i: 'violas', pat: '[012]:8', lo: 'G3', led: true, v: 0.4 },
        ...rush(0.42), ...battleDrums(0.32), crash(0.4),
      ],
    },
    A2: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [
        double('trumpets', CLASH_A, 0.8), double('violins', CLASH_A, 0.55, 1),
        { i: 'trombones', n: 'E3:4 G3:4 | B3:4 G3:4 | E3:4 G3:4 | F#3:4 A3:4 | G3:4 E3:4 | D3:4 G3:4 | A3:4 F3:4 | F#3:4 B3:4', v: 0.62 },
        { i: 'violas', pat: '[012]:8', lo: 'G3', led: true, v: 0.36 }, ...rush(0.5), ...battleDrums(0.4), crash(0.5),
      ],
    },
    C: {
      key: 'C minor', meter: FOUR, bpm: 144, chords: 'Cm:8 | Ab:8 | Fm:8 | G:8 | Cm:8 | Ab:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'trombones', n: 'C4:3 G3:1 Eb4:4 | Eb4:3 C4:1 Ab3:4 | F3:2 Ab3:2 C4:2 F4:2 | G4:3 F4:1 D4:4 | C4:3 G3:1 Eb4:2 G4:2 | Ab4:3 G4:1 Eb4:4 | E4:2 F#4:2 A4:2 C5:2 | B4:4 D#4:4', v: 1 },
        { i: 'tremolo', pat: '[012]:8', lo: 'G3', led: true, v: 0.55, cresc: [0.7, 1.3] }, { i: 'spiccato', pat: 'r r 1 r r 1 r 2', lo: 'C3', v: 0.55 },
        { i: 'basses', pat: 'r:3 r:3 r:2', lo: 'E1', v: 0.65, gate: 0.6 }, { i: 'tenordrum', d: 'X..x..x.', v: 0.5 },
        { i: 'timpani', pat: 'r:3 r:3 r:2', lo: 'E2', v: 0.45 }, { i: 'snare', d: '................|............x.xx', v: 0.3 },
      ],
    },
    D: {
      key: 'G major', meter: FOUR, bpm: 144, chords: 'G:8 | D/F#:8 | Em:8 | C:8 | G:4 D:4 | Em:8 | C:4 Am:4 | B7:8',
      parts: [
        { i: 'violins', n: 'D5:4 G5:4 | A5:3 G5:1 F#5:4 | G5:2 F#5:2 E5:2 B4:2 | C5:4 E5:4 | D5:2 G5:2 A5:4 | B5:3 A5:1 G5:4 | E5:2 G5:2 C6:3 A5:1 | B5:4 F#5:4', v: 0.9 },
        { i: 'horns', n: 'B3:4 D4:4 | F#4:4 D4:4 | E4:4 G4:4 | G4:4 E4:4 | D4:4 F#4:4 | G4:4 B4:4 | G4:4 E4:4 | D#4:4 F#4:4', v: 0.65 },
        { i: 'violas', pat: '[012]:8', lo: 'G3', led: true, v: 0.45 }, ...rush(0.4), ...battleDrums(0.3), crash(0.45),
      ],
    },
    build: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Am:8 | C:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'trumpets', n: '-:4 E4:3 A4:1 | -:4 G4:3 C5:1 | -:4 A4:3 C5:1 | B4:2 D#5:2 F#5:4', v: 1.15 },
        { i: 'trombones', pat: '[012]:3 [012]:1 -:4', lo: 'G2', led: true, v: 0.5 }, { i: 'tremolo', pat: '[012]:8', lo: 'G3', led: true, v: 0.42, cresc: [0.6, 1.3] },
        ...rush(0.4), { i: 'snare', d: '........|........|........|r-------', v: 0.6 }, { i: 'timpani', pat: 'r r r r r r r r', lo: 'E2', v: 0.42, cresc: [0.6, 1.2] },
      ],
    },
    A3: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [
        double('trumpets', CLASH_A, 0.85), double('horns', CLASH_A, 0.7, -1), double('violins', CLASH_A, 0.75, 1),
        { i: 'trombones', pat: '[012]:1 -:2 [012]:1 [012]:2 -:2', lo: 'G2', led: true, v: 0.55 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
        ...rush(0.5), ...battleDrums(0.44), crash(0.55),
      ],
    },
  },
};

const DREAD_A = 'D4:3 A4:1 F4:2 E4:2 | D4:3 F4:1 A4:4 | Bb4:3 A4:1 G4:2 Eb4:2 | F4:4 D4:4 | D4:3 Bb4:1 F4:2 D4:2 | G4:3 A4:1 Bb4:4 | Bb4:3 G4:1 A4:2 C#4:2 | D4:8';
const DREAD_A_CHORDS = 'Dm:8 | Dm:8 | Eb:8 | Dm:8 | Bb:8 | Gm:8 | Eb:4 A:4 | Dm:8';
const DREAD_CHOIR = 'A4:8 | F4:4 A4:4 | G4:4 Bb4:4 | A4:8 | Bb4:4 D5:4 | D5:4 Bb4:4 | G4:4 E4:4 | F4:8';
const DREAD_C = 'A4:3 D5:1 F5:4 | F5:3 Db5:1 Bb4:4 | C#5:3 F#5:1 A5:4 | G5:3 E5:1 C#5:4 | A5:3 F5:1 D5:4 | Db5:3 F5:1 Bb5:4 | A5:3 F#5:1 C#5:4 | E5:2 G5:2 A5:4';
const grind = (v = 0.6) => [
  { i: 'spiccato', pat: 'r r:.5 r:.5 1 r r:.5 r:.5 2 r 1', lo: 'D3', v: v * 0.8 },
  { i: 'celli', pat: 'r:3 r:3 r:2', lo: 'D2', v: v * 0.8, gate: 0.7 },
  { i: 'basses', pat: 'r:3 r:3 r:2', lo: 'D1', v, gate: 0.7 },
];
const bossDrums = (v = 0.45) => [
  { i: 'timpani', pat: 'r:3 r:3 r r', lo: 'D2', v: v * 1.1 },
  { i: 'bassdrum', d: 'X..x..x.', v },
  { i: 'snare', d: 'x..xd.x.x.d.x.xx', v: v * 0.6 },
];
export const battle_boss = {
  mood: 'Low brass, organ and voices: the one who holds the keep.',
  form: ['open', 'A', 'A2', 'B', 'C', 'D', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'D harmonic', meter: FOUR, bpm: 126, chords: 'Dm:8 | Eb:8 | Dm:8 | A:8',
      parts: [
        ...grind(0.6), ...bossDrums(0.42), { i: 'gong', d: 'x.......|........|........|........', v: 0.7 },
        { i: 'organ', pat: '[012]:8', lo: 'D3', led: true, v: 0.4, cresc: [0.5, 1.1] }, { i: 'trombones', n: 'D3:8 | Eb3:8 | D3:3 A3:1 F3:4 | E3:4 C#3:4', v: 0.75 },
      ],
    },
    A: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [double('horns', DREAD_A, 0.9), double('trombones', DREAD_A, 0.7, -1), { i: 'tremolo', pat: '[012]:8', lo: 'A3', led: true, v: 0.4 }, ...grind(0.55), ...bossDrums(0.4)],
    },
    A2: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [
        double('trombones', DREAD_A, 1, -1), double('trumpets', DREAD_A, 0.72), double('choir', DREAD_CHOIR, 0.8),
        { i: 'organ', pat: '[012]:8', lo: 'D3', led: true, v: 0.3 }, ...grind(0.55), ...bossDrums(0.45), crash(0.45),
      ],
    },
    B: {
      key: 'G minor', meter: FOUR, bpm: 126, chords: 'Gm:8 | Dm/F:8 | Eb:8 | Bb/D:8 | Cm:8 | Gm:8 | A7:8 | A7:8',
      parts: [
        { i: 'choir', n: 'D5:4 Bb4:4 | A4:4 D5:4 | Eb5:3 D5:1 Bb4:4 | D5:8 | Eb5:4 C5:4 | D5:3 C5:1 Bb4:4 | A4:2 C#5:2 E5:4 | G5:4 E5:2 C#5:2', v: 1.2 },
        { i: 'violins', pat: '0 1 2 1 0 1 2 1', lo: 'G4', v: 0.42, gate: 0.8 }, { i: 'horns', pat: '[01]:4 [01]:4', lo: 'G3', v: 0.18 },
        { i: 'organ', pat: '[012]:8', lo: 'G3', led: true, v: 0.3 }, ...lowStrings(0.7), { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.45 }, { i: 'snare', d: '........|........|........|x.x.x.xx', v: 0.28 },
      ],
    },
    C: {
      key: 'D harmonic', meter: FOUR, bpm: 126, chords: 'Dm:8 | Bbm:8 | F#m:8 | A7:8 | Dm:8 | Bbm:8 | F#m:8 | A7:8',
      parts: [
        { i: 'trumpets', n: DREAD_C, v: 0.85 }, { i: 'violins', n: DREAD_C, v: 0.55 }, { i: 'trombones', pat: '[012]:3 [012]:3 [012]:2', lo: 'A2', led: true, v: 0.5, gate: 0.8 },
        { i: 'tremolo', pat: '[012]:8', lo: 'A3', led: true, v: 0.42 }, ...grind(0.52), ...bossDrums(0.42), crash(0.45),
      ],
    },
    D: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: 'Dm:8 | Eb:8 | Dm:8 | Eb:8 | Gm:8 | Eb:8 | Em7b5:8 | A7:8',
      parts: [
        { i: 'bassoon', n: 'A3:4 D4:4 | Bb3:4 G3:4 | A3:4 F4:4 | Eb4:4 Bb3:4 | D4:4 G4:4 | Bb4:4 G4:4 | Bb4:3 A4:1 G4:4 | A4:4 C#5:4', v: 1.5 },
        { i: 'clarinet', n: 'F3:4 A3:4 | G3:4 Eb3:4 | F3:4 A3:4 | G3:8 | Bb3:4 D4:4 | G4:4 Eb4:4 | E4:4 Bb3:4 | C#4:4 E4:4', v: 0.7 },
        { i: 'tremolo', pat: '[012]:8', lo: 'A3', led: true, v: 0.26, cresc: [0.6, 1.5] }, ...lowStrings(0.7),
        { i: 'tubular', n: 'D4:8 | -:8 | D4:8 | -:8 | D4:8 | -:8 | -:8 | -:8', v: 0.4 },
        { i: 'timpani', pat: 'r:8 | -:6 r r | r:8 | -:6 r r | r:4 r:4 | r:4 r:4 | r:2 r:2 r:2 r:2 | r r r r r r r r', lo: 'D2', v: 0.45, cresc: [0.7, 1.2] },
        { i: 'swell', d: '........|........|........|........|........|........|........|..x.....', v: 0.8 },
      ],
    },
    A3: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [
        double('trumpets', DREAD_A, 0.8), double('horns', DREAD_A, 0.6), double('trombones', DREAD_A, 0.8, -1), double('choir', DREAD_CHOIR, 0.85), double('violins', DREAD_CHOIR, 0.5, 1),
        { i: 'organ', pat: '[012]:8', lo: 'D3', led: true, v: 0.32 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'D1', v: 0.45 }, ...grind(0.55), ...bossDrums(0.5), crash(0.55),
      ],
    },
  },
};


// ---- Battle, when our side has the upper hand -------------------------------------------
// A major with an eye on F major: the same quick strings, but the trumpets have the word.

const EDGE_A = 'E5:3 A4:1 C#5:2 E5:2 | F#5:3 E5:1 D5:2 A4:2 | B4:3 C#5:1 A4:2 C#5:2 | D5:3 F#5:1 E5:2 B4:2 | C#5:2 E5:2 G#5:4 | A5:3 G#5:1 F#5:2 D5:2 | D5:2 F#5:2 E5:2 G#4:2 | A4:6 -:2';
const EDGE_A_CHORDS = 'A:8 | D/A:8 | E:4 F#m:4 | D:4 E:4 | A:4 C#7:4 | F#m:4 D:4 | Bm:4 E7:4 | A:8';
const EDGE_A_TENOR = 'C#4:4 A3:4 | A3:4 F#3:4 | G#3:4 F#3:4 | F#3:2 A3:2 B3:4 | A3:4 C#4:2 B3:2 | C#4:4 A3:4 | B3:2 D4:2 B3:4 | C#4:3 B3:1 A3:4';
const EDGE_B = 'C5:4 F5:4 | G5:3 F5:1 E5:4 | F5:2 A5:2 D5:4 | D5:3 C5:1 Bb4:4 | A4:2 C5:2 F5:4 | D5:3 Bb4:1 G4:4 | B4:2 E5:2 G#5:4 | B5:4 G#5:2 E5:2';
const EDGE_B_CHORDS = 'F:8 | C/E:8 | Dm:8 | Bb:8 | F/A:8 | Gm:8 | E:8 | E7:8';
const EDGE_B_TENOR = 'A3:4 C4:4 | C4:4 G3:4 | A3:4 F3:4 | F3:4 D4:4 | C4:4 A3:4 | Bb3:4 D4:4 | B3:4 E4:4 | D4:4 B3:4';
const EDGE_C = 'F#5 G#5 A5 F#5 C#5:4 | D5 E5 F#5 D5 A4:4 | E5 F#5 E5 C#5 A4:4 | B4:2 E5:2 G#5:4 | A5:3 G#5:1 F#5:4 | F#5:3 E5:1 D5:4 | D5:2 F#5:2 B5:4 | G#5:4 E5:4';
const EDGE_C_CHORDS = 'F#m:8 | D:8 | A/C#:8 | E:8 | F#m:8 | D:8 | Bm:8 | E:8';
const E = [FOUR, 148];
export const battle_winning = {
  mood: 'The enemy line bends: trumpets over quick strings.',
  form: ['open', 'A', 'A2', 'B', 'C', 'B2', 'A3'],
  loopFrom: 1,
  sections: {
    open: section('A major', ...E, 'A:8 | A:8 | F:8 | E:8', [rush(0.52), battleDrums(0.36), lines('-:4 A4:2/3 A4:2/3 A4:2/3 C#5:2 | -:4 A4:2/3 C#5:2/3 E5:2/3 A5:2 | F5:4 C5:4 | B4:4 E5:4', ['trumpets', 0.8]), pad('trombones', 8, 'A2', 0.5), crash(0.45)]),
    A: section('A major', ...E, EDGE_A_CHORDS, [lines(EDGE_A, ['trumpets', 0.95], ['violins', 0.7]), pad('violas', 4, 'A3', 0.42), rush(0.46), battleDrums(0.32)]),
    A2: section('A major', ...E, EDGE_A_CHORDS, [lines(EDGE_A, ['violins', 0.8, 1], ['horns', 0.6, -1]), lines(EDGE_A_TENOR, ['trombones', 0.6]), pad('violas', 4, 'A3', 0.4), rush(0.46), battleDrums(0.36), crash(0.42)]),
    B: section('F major', ...E, EDGE_B_CHORDS, [lines(EDGE_B, ['violins', 0.95]), lines(EDGE_B_TENOR, ['horns', 0.6]), pad('violas', 8, 'F3', 0.46), rush(0.4), { i: 'timpani', pat: 'r:4 r:4', lo: 'E2', v: 0.42 }, { i: 'snare', d: 'o.o.x.o.o.oox.d.', v: 0.26 }]),
    C: section('F# minor', ...E, EDGE_C_CHORDS, [lines(EDGE_C, ['violins', 0.9], ['flute', 0.5, 1]), { i: 'horns', pat: '[012]:3 [012]:1 [012]:4', lo: 'A3', v: 0.42, led: true }, pad('violas', 8, 'A3', 0.42), rush(0.44), battleDrums(0.32)]),
    B2: section('F major', ...E, EDGE_B_CHORDS, [lines(EDGE_B, ['trumpets', 0.8], ['violins', 0.7, 0], ['horns', 0.5, -1]), lines(EDGE_B_TENOR, ['trombones', 0.65]), pad('violas', 8, 'F3', 0.44), rush(0.44), battleDrums(0.38), crash(0.45), { i: 'timproll', n: 'E3:8', from: 7, v: 0.6 }]),
    A3: section('A major', ...E, EDGE_A_CHORDS, [lines(EDGE_A, ['trumpets', 0.85], ['violins', 0.75, 1]), lines(EDGE_A_TENOR, ['trombones', 0.68], ['horns', 0.55]), pad('violas', 4, 'A3', 0.42), rush(0.46), { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.45 }, battleDrums(0.4), crash(0.5)]),
  },
};

// ---- Battle, when it goes against us ----------------------------------------------------
// F minor. The harmony has no floor: in the middle it climbs by half steps and finds no way out.

const PRESS_A = 'C5:3 Ab4:1 F4:4 | F4:2 G4:2 Ab4:2 C5:2 | Db5:3 C5:1 Ab4:4 | Bb4:4 G4:2 E4:2 | F4:2 Ab4:2 Db5:4 | Db5:3 Bb4:1 Gb4:4 | F4:2 Bb4:2 Db5:4 | C5:4 E4:4';
const PRESS_A_CHORDS = 'Fm:8 | Fm:8 | Db:8 | C7:8 | Fm:4 Bbm:4 | Gb:8 | Gm7b5:8 | C7:8';
const PRESS_A_HIGH = 'Ab5:8 | F5:4 C5:4 | F5:4 Ab5:4 | G5:4 E5:4 | C5:4 F5:4 | Gb5:4 Bb5:4 | G5:4 F5:4 | E5:4 G5:4';
const PRESS_B = 'Db5:2 F5:2 Bb5:4 | Ab5:3 F5:1 C5:4 | Db5:2 Gb5:2 Bb5:4 | Ab5:6 F5:2 | Gb5:3 F5:1 Eb5:4 | Db5:4 F5:4 | D5:2 F5:2 B5:4 | Bb5:4 G5:2 E5:2';
const PRESS_B_CHORDS = 'Bbm:8 | Fm/Ab:8 | Gb:8 | Db/F:8 | Ebm:8 | Bbm:8 | G7:8 | C7:8';
const PRESS_B_TENOR = 'F3:4 Bb3:4 | C4:4 F3:4 | Gb3:4 Db4:4 | Db4:4 Ab3:4 | Bb3:4 Gb3:4 | F3:4 Bb3:4 | B3:4 F3:4 | G3:4 C4:4';
const PRESS_C = 'F4:2 Ab4:2 C5:4 | Db5:3 Bb4:1 Gb4:4 | Ab4:2 B4:2 Eb5:4 | E5:3 C#5:1 A4:4 | Bb4:2 Db5:2 F5:4 | F#5:3 D#5:1 B4:4 | G5:4 E5:4 | Bb5:4 G5:2 E5:2';
const PRESS_C_CHORDS = 'Fm:8 | Gb:8 | Abm:8 | A:8 | Bbm:8 | B:8 | C7:8 | C7:8';
const heave = (v = 0.55) => [
  { i: 'spiccato', pat: 'r r 1 r r 1 r 2', lo: 'E3', v: v * 0.95 },
  { i: 'celli', pat: 'r r R r r r R f', lo: 'E2', v: v * 0.75, gate: 0.6 },
  { i: 'basses', pat: 'r:3 r:3 w:2', lo: 'E1', v: v * 1.1, gate: 0.7 },
];
const heaveDrums = (v = 0.4) => [
  { i: 'snare', d: 'X..xx.X..xd.X.x.|X..xx.X..xd.Xxxx', v: v * 0.8 },
  { i: 'timpani', pat: 'r:3 r:3 r r', lo: 'E2', v: v * 1.2 },
  { i: 'bassdrum', d: 'x..x..x.', v: v * 0.9 },
];
const L = [FOUR, 138];
export const battle_losing = {
  mood: 'The line is breaking: low brass, uneven blows, no firm ground.',
  form: ['open', 'A', 'B', 'C', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    open: section('F minor', ...L, 'Fm:8 | Bbm/F:8 | Fm:8 | C7:8', [heave(0.55), heaveDrums(0.38), lines('F3:3 C3:1 Ab3:4 | F3:3 Db3:1 Bb3:4 | Ab3:3 F3:1 C4:4 | Bb3:4 E3:4', ['trombones', 0.85]), pad('tremolo', 8, 'Ab3', 0.42, { cresc: [0.5, 1.2] })]),
    A: section('F minor', ...L, PRESS_A_CHORDS, [lines(PRESS_A, ['horns', 0.85], ['trombones', 0.6, -1]), pad('tremolo', 8, 'Ab3', 0.42), heave(0.5), heaveDrums(0.36)]),
    B: section('F minor', ...L, PRESS_B_CHORDS, [lines(PRESS_B, ['violins', 1]), lines(PRESS_B_TENOR, ['horns', 0.6]), pad('violas', 4, 'F3', 0.46), heave(0.44), heaveDrums(0.32), crash(0.4)]),
    C: section('F minor', ...L, PRESS_C_CHORDS, [lines(PRESS_C, ['trumpets', 0.95, 0], ['bassoon', 0.5, -1]), pad('trombones', 8, 'Ab2', 0.4, { cresc: [0.6, 1.2] }), pad('tremolo', 8, 'Ab3', 0.42, { cresc: [0.6, 1.3] }), heave(0.5), { ...heaveDrums(0.4)[1] }, { i: 'snare', d: 'x..xx.x..xx.x...|x..xx.x..xx.x...|x..xx.x..xx.x...|x..xx.x..xx.x...|X..xx.X..xx.X...|X..xx.X..xx.X...|XxxxxxxxXxxxxxxx|r---------------', v: 0.34, cresc: [0.7, 1.2] }]),
    A2: section('F minor', ...L, PRESS_A_CHORDS, [lines(PRESS_A, ['trumpets', 0.8], ['trombones', 0.8, -1]), lines(PRESS_A_HIGH, ['violins', 0.7]), pad('violas', 4, 'Ab3', 0.44), heave(0.5), heaveDrums(0.42), { i: 'gong', d: 'x.......|........|........|........|........|........|........|........', v: 0.45 }, crash(0.45)]),
    B2: section('F minor', ...L, PRESS_B_CHORDS, [lines(PRESS_B, ['violins', 0.85], ['trumpets', 0.6]), lines(PRESS_B_TENOR, ['trombones', 0.65], ['horns', 0.45]), pad('violas', 4, 'F3', 0.46), heave(0.46), heaveDrums(0.38), crash(0.45)]),
  },
};

// ---- The Black Prince -------------------------------------------------------------------
// B minor, a march with double dots; G minor when he draws; an oboe for the man inside the armour.

const PRINCE_A = 'B4:3/2 B4:1/2 F#4:2 D5:3 C#5:1 | B4:3 A4:1 G4:4 | G4:3/2 G4:1/2 E4:2 B4:3 A4:1 | F#4:4 A#4:4 | B4:3/2 B4:1/2 F#4:2 D5:3 E5:1 | E5:3 D5:1 C5:4 | B4:2 G4:2 F#4:2 A#4:2 | B4:6 -:2';
const PRINCE_A_CHORDS = 'Bm:8 | G:8 | Em:8 | F#:8 | Bm:4 D:4 | C:8 | Em:4 F#7:4 | Bm:8';
const PRINCE_A_BASS = 'B2:4 A2:4 | G2:4 B2:4 | E3:4 D3:4 | C#3:4 F#2:4 | B2:4 D3:4 | C3:4 E3:4 | G2:4 F#2:4 | B2:4 F#2:2 A2:2';
const PRINCE_A_HIGH = 'F#5:6 D5:2 | D5:4 B4:4 | E5:4 G5:4 | C#5:4 F#5:4 | D5:4 A5:4 | G5:6 E5:2 | G5:4 E5:4 | D5:6 -:2';
const PRINCE_B = 'D5:4 Bb4:2 G4:2 | G4:2 Bb4:2 Eb5:4 | Eb5:3 D5:1 C5:4 | A4:4 F#4:4 | Bb4:2 D5:2 G5:4 | F5:3 D5:1 Bb4:4 | E5:3 C#5:1 Bb4:4 | A#4:4 C#5:4';
const PRINCE_B_CHORDS = 'Gm:8 | Eb:8 | Cm:8 | D:8 | Gm:8 | Bb:8 | C#dim7:8 | F#7:8';
const PRINCE_C = 'D5:4 B4:4 | A4:3 B4:1 D5:4 | G5:4 E5:4 | F#5:3 E5:1 D5:4 | E5:2 G5:2 C5:4 | D5:4 B4:4 | C5:3 B4:1 A4:4 | A#4:4 C#5:4';
const PRINCE_C_CHORDS = 'G:8 | D/F#:8 | Em:8 | Bm/D:8 | C:8 | G/B:8 | Am:8 | F#7:8';
const P = [FOUR, 88];
export const villain = {
  mood: 'The Black Prince: an iron march, and once, quietly, the man inside it.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('B minor', ...P, 'Bm:8 | F#:8', [{ i: 'gong', d: 'x.......|........', v: 0.7 }, { i: 'bassdrum', d: 'X...x...', v: 0.55 }, { i: 'snare', d: 'X..xd.x.X..xd.x.|X..xd.x.r-------', v: 0.32 }, bass('B2:8 | F#2:8', 0.7), lines('B3:3/2 B3:1/2 F#3:2 D4:4 | C#4:3 A#3:1 F#3:4', ['trombones', 0.9])]),
    A: section('B minor', ...P, PRINCE_A_CHORDS, [lines(PRINCE_A, ['trombones', 0.95, -1], ['horns', 0.8]), bass(PRINCE_A_BASS, 0.65), tuba(PRINCE_A_BASS, 0.5), pad('tremolo', 8, 'B3', 0.4), { i: 'snare', d: 'X..xd.x.X..xd.x.|X..xd.x.X.d.xxxx', v: 0.32 }, { i: 'timpani', pat: 'r:3/2 r:1/2 r:2 r:4', lo: 'D2', v: 0.48 }, { i: 'bassdrum', d: 'X...x...', v: 0.42 }]),
    B: section('G minor', ...P, PRINCE_B_CHORDS, [lines(PRINCE_B, ['violins', 0.95], ['clarinet', 0.5]), { i: 'horns', pat: '-:2 [012]:2 -:2 [012]:2', lo: 'G3', v: 0.48, led: true }, { i: 'spiccato', pat: '0:.5 1:.5 2:.5 1:.5', lo: 'D4', v: 0.45 }, { i: 'basses', pat: 'r:4 f:2 w:2', lo: 'E1', v: 0.65 }, { i: 'celli', pat: 'r:4 f:2 w:2', lo: 'E2', v: 0.5 }, { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.42 }, { i: 'snare', d: 'x...d...x.x.x...|x...d...x.x.xxxx', v: 0.28 }, crash(0.4)]),
    C: section('E minor', ...P, PRINCE_C_CHORDS, [lines(PRINCE_C, ['oboe', 1.3]), pad('violas', 8, 'G3', 0.42), pad('tremolo', 8, 'D4', 0.24, { cresc: [0.5, 0.6, 1.5] }), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'G3', v: 0.42 }, { i: 'celli', n: 'G3:4 B3:4 | A3:4 F#3:4 | E3:4 G3:4 | F#3:4 B3:4 | G3:4 E3:4 | G3:4 D3:4 | C3:4 E3:4 | F#3:4 E3:4', v: 0.55 }, { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.5 }, { i: 'timproll', n: 'F#2:8', from: 7, v: 0.65 }, { i: 'snare', d: '........|........|........|........|........|........|........|r-------', v: 0.4 }]),
    A2: section('B minor', ...P, PRINCE_A_CHORDS, [lines(PRINCE_A, ['trumpets', 0.85], ['trombones', 0.9, -1], ['horns', 0.6]), lines(PRINCE_A_HIGH, ['violins', 0.65, 0], ['choir', 0.5]), pad('organ', 8, 'B3', 0.24), bass(PRINCE_A_BASS, 0.65), tuba(PRINCE_A_BASS, 0.55), { i: 'snare', d: 'X..xd.x.X..xd.x.|X..xd.x.X.d.xxxx', v: 0.38 }, { i: 'timpani', pat: 'r:3/2 r:1/2 r:2 r:4', lo: 'D2', v: 0.55 }, { i: 'bassdrum', d: 'X...x...', v: 0.5 }, crash(0.5)]),
  },
};

// ---- The last battle --------------------------------------------------------------------
// G minor. The choir walks through keys a major third apart that share no ground, and before the end
// the title's major theme answers it.

const ABYSS_A = 'D5:3 G4:1 Bb4:2 A4:2 | G4:3 Bb4:1 Eb5:4 | E5:3 C#5:1 Bb4:4 | A4:4 D5:4 | D5:3 G4:1 Bb4:2 D5:2 | Eb5:3 C5:1 Ab4:4 | C5:2 Eb5:2 D5:2 F#4:2 | G4:8';
const ABYSS_A_CHORDS = 'Gm:8 | Eb:8 | C#dim7:8 | D:8 | Gm:8 | Ab:8 | Cm:4 D7:4 | Gm:8';
const ABYSS_A_CHOIR = 'G4:8 | Bb4:4 G4:4 | G4:4 E4:4 | F#4:8 | Bb4:4 G4:4 | C5:4 Ab4:4 | G4:4 A4:4 | Bb4:8';
const ABYSS_A_BASS = 'G2:4 Bb2:4 | Eb3:4 G2:4 | C#3:4 E3:4 | D3:4 F#2:4 | G2:4 Bb2:4 | Ab2:4 C3:4 | C3:4 D3:4 | G2:4 D2:4';
const ABYSS_B = 'G4:4 Bb4:4 | B4:4 F#4:4 | G4:4 B4:4 | Bb4:4 Gb4:4 | F#4:4 D#5:4 | D5:4 Bb4:4 | C#5:4 E5:4 | D5:4 C5:4';
const ABYSS_B_CHORDS = 'Eb:8 | Bm:8 | G:8 | Ebm:8 | B:8 | Gm:8 | A7:8 | D7:8';
const ABYSS_C = 'Eb5:3 D5:1 C5:4 | D5:3 C5:1 Bb4:4 | C5:2 Eb5:2 Ab5:4 | G5:3 F5:1 Eb5:4 | F5:3 Eb5:1 C5:4 | Eb5:2 G5:2 C5:4 | E5:3 C#5:1 A4:4 | D5:4 F#5:4';
const ABYSS_C_CHORDS = 'Cm:8 | Gm/Bb:8 | Ab:8 | Eb/G:8 | Fm:8 | Cm:8 | A7:8 | D7:8';
const abyss = (v = 0.5) => [
  { i: 'spiccato', pat: 'r:.5 r:.5 1:.5 r:.5 2:.5 r:.5 r:.5 1:.5 r:.5 r:.5 2:.5 r:.5 r:.5 1:.5 r:.5 2:.5', lo: 'D3', v },
  { i: 'timpani', pat: 'r:3 r:3 r r', lo: 'D2', v },
  { i: 'bassdrum', d: 'X..X..X.', v },
];
const abyssSnare = (v) => ({ i: 'snare', d: 'X.xx..X.xx..Xxd.|X.xx..X.xx..Xxxx', v });
const Z = [FOUR, 116];
export const last_boss = {
  mood: 'What lay under the temple: organ, voices, every drum. Then, for a moment, daylight.',
  form: ['open', 'A', 'B', 'C', 'A2', 'day', 'A3'],
  loopFrom: 1,
  sections: {
    open: section('G minor', ...Z, 'Gm:8 | Ebm:8 | Gm:8 | D7:8', [abyss(0.45), pad('organ', 8, 'G3', 0.42, { cresc: [0.5, 1.2] }), pad('choir', 8, 'G3', 0.6, { cresc: [0.4, 1.2] }), bass('G2:8 | Eb2:8 | G2:8 | D2:8', 0.7), { i: 'gong', d: 'x.......|........|x.......|........', v: 0.6 }, { i: 'snare', d: '........|........|........|r-------', v: 0.5 }]),
    A: section('G minor', ...Z, ABYSS_A_CHORDS, [lines(ABYSS_A, ['horns', 0.9], ['trombones', 0.75, -1]), lines(ABYSS_A_CHOIR, ['choir', 0.6]), abyss(0.45), abyssSnare(0.28), bass(ABYSS_A_BASS, 0.68)]),
    B: section('G minor', ...Z, ABYSS_B_CHORDS, [lines(ABYSS_B, ['choir', 1.25], ['violins', 0.4]), pad('organ', 8, 'G3', 0.3, { cresc: [0.7, 1.2] }), pad('violas', 8, 'F#3', 0.4), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F#3', v: 0.4 }, { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.65 }, { i: 'celli', pat: 'r:8', lo: 'E2', v: 0.5 }, { i: 'tubular', n: 'G4:8 | F#4:8 | G4:8 | Gb4:8 | F#4:8 | G4:8 | A4:8 | D5:8', v: 0.38 }, { i: 'timpani', pat: 'r:8 | r:8 | r:8 | r:8 | r:4 r:4 | r:4 r:4 | r:2 r:2 r:2 r:2 | r r r r r r r r', lo: 'D2', v: 0.45, cresc: [0.7, 1.2] }, { i: 'crash', d: '........|........|........|........|........|........|........|r-------', v: 0.6 }]),
    C: section('C minor', ...Z, ABYSS_C_CHORDS, [lines(ABYSS_C, ['trumpets', 0.85], ['violins', 0.75]), pad('trombones', 4, 'Ab2', 0.5, { pat: '[012]:3 [012]:3 [012]:2', gate: 0.8 }), pad('tremolo', 8, 'G3', 0.42), abyss(0.45), abyssSnare(0.34), { i: 'basses', pat: 'r:3 r:3 w:2', lo: 'E1', v: 0.68 }, crash(0.45)]),
    A2: section('G minor', ...Z, ABYSS_A_CHORDS, [lines(ABYSS_A, ['trumpets', 0.8], ['trombones', 0.9, -1]), lines(ABYSS_A_CHOIR, ['choir', 0.8], ['horns', 0.5]), pad('organ', 8, 'G3', 0.28), abyss(0.46), abyssSnare(0.36), bass(ABYSS_A_BASS, 0.68), tuba(ABYSS_A_BASS, 0.45), crash(0.5)]),
    // The theme is written in D; it sounds a fourth higher here.
    day: section('D major', ...Z, DAWN.chords, [lines(DAWN.n, ['violins', 0.9], ['horns', 0.75, -1]), pad('violas', 8, 'D3', 0.5), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'D3', v: 0.45 }, { i: 'celli', n: DAWN_CELLI, v: 0.6 }, { i: 'basses', pat: 'r:4 f:2 w:2', lo: 'E1', v: 0.6 }, { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.4 }, { i: 'snare', d: 'o..od.o.o..od.o.|o..od.o.o..od.o.|o..od.o.o..od.o.|o..od.o.o.d.oooo', v: 0.3 }, { i: 'crash', d: '........|........|........|........|........|........|........|r-------', v: 0.5 }], { tr: 5 }),
    A3: section('G minor', ...Z, ABYSS_A_CHORDS, [lines(ABYSS_A, ['trumpets', 0.85], ['violins', 0.75, 1], ['trombones', 0.85, -1]), lines(ABYSS_A_CHOIR, ['choir', 0.9], ['horns', 0.6]), pad('organ', 8, 'G3', 0.32), abyss(0.5), abyssSnare(0.4), bass(ABYSS_A_BASS, 0.7), tuba(ABYSS_A_BASS, 0.55), crash(0.55), { i: 'gong', d: 'x.......|........|........|........|........|........|........|........', v: 0.5 }]),
  },
};
