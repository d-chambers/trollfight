// Music outside the battlefield: title, questions, camp, chart, temple. The notation is described at the top of ../theory.js.

import { FOUR, THREE, bass, crash, double, harp, lines, lowBass, lowStrings, pad, section, violas } from './parts.js';

// ---- Title ------------------------------------------------------------------------------

export const RAVEN = {
  n: 'A4:3 D4:1 F4:2 E4:2 | G4:3 F4:1 C5:4 | Bb4:3 A4:1 G4:2 D4:2 | E4:3 C#4:1 A4:4 | D5:3 A4:1 C5:2 Bb4:2 | A4:3 G4:1 F4:4 | G4:3 Bb4:1 A4:2 E4:2 | D4:8',
  chords: 'Dm:8 | C/E:8 | Gm:8 | A:8 | Dm:4 F:4 | F/A:8 | Gm:4 A:4 | Dm:8',
};
export const DAWN = {
  n: 'A4:3 D4:1 F#4:2 E4:2 | G4:3 F#4:1 B4:4 | B4:3 A4:1 G4:2 E4:2 | E4:4 A4:4 | D5:3 A4:1 B4:2 D5:2 | D5:3 C#5:1 B4:4 | E5:3 B4:1 C#5:2 A4:2 | D5:8',
  chords: 'D:8 | G:8 | Em:8 | A:8 | D:4 Bm:4 | G:8 | Em:4 A7:4 | D:8',
};
export const DAWN_CELLI = 'D3:4 F#3:4 | G3:4 D3:4 | E3:4 G3:4 | A3:4 C#4:4 | A3:4 B3:4 | G3:4 D3:4 | E3:4 G3:4 | F#3:8';
const ravenCounter = 'D3:4 A3:4 | G3:4 E3:4 | D3:4 G3:4 | A3:4 E3:4 | F3:4 A3:4 | A3:4 C4:4 | Bb3:4 C#4:4 | D4:8';

export const title = {
  mood: 'A chronicle opens: solo horn, full strings, a broad major close.',
  form: ['open', 'A', 'A2', 'B', 'dawn', 'close'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'D minor', meter: FOUR, bpm: 84, chords: 'Dm:8 | Bb/D:8 | Gm/D:8 | A:8',
      parts: [
        { i: 'tubular', n: 'D4:8 | -:8 | D4:8 | -:8', v: 0.5 },
        { i: 'tremolo', pat: '[012]:8', lo: 'D3', led: true, v: 0.7, cresc: [0.3, 1.1] },
        { i: 'timpani', pat: 'r:8 | -:8 | r:8 | r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5 r:.5', lo: 'D2', v: 0.42, cresc: [0.7, 1] },
        ...lowStrings(0.7, { cresc: [0.6, 1] }),
        { i: 'horn', n: '-:4 A4:3 D4:1 | F4:8 | -:4 G4:3 D4:1 | E4:8', v: 0.7 },
      ],
    },
    A: {
      key: 'D minor', meter: FOUR, bpm: 84, chords: RAVEN.chords,
      parts: [
        double('horn', RAVEN.n, 1.25), violas(0.5), ...lowStrings(0.55), harp(0.5, 'D4'),
        { i: 'clarinet', n: '-:8 | -:8 | -:8 | -:4 E5:2 C#5:2 | -:8 | -:4 A4:2 C5:2 | -:8 | -:4 A4:2 F4:2', v: 0.5 },
        { i: 'timpani', pat: 'r:8 | -:8 | r:8 | -:6 r r', lo: 'D2', v: 0.4 },
      ],
    },
    A2: {
      key: 'D minor', meter: FOUR, bpm: 84, chords: RAVEN.chords,
      parts: [
        double('violins', RAVEN.n, 0.95, 1), double('horns', RAVEN.n, 0.7),
        { i: 'celli', n: ravenCounter, v: 0.75 }, violas(0.55), { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.7 },
        { i: 'trombones', pat: '[012]:8', lo: 'A2', led: true, v: 0.35, cresc: [0.6, 1.2] },
        { i: 'timpani', pat: 'r:4 r:4 | r:4 r:2 r r', lo: 'D2', v: 0.5 },
        { i: 'snare', d: 'x..xd...x.....d.|x..xd...x.x.xxxx', v: 0.3, cresc: [0.5, 1.2] }, crash(0.45),
      ],
    },
    B: {
      key: 'D minor', meter: FOUR, bpm: 84, chords: 'Bb:8 | F/A:8 | Gm:8 | Dm:8 | Bb:8 | C:8 | Em7b5:8 | A7:8',
      parts: [
        { i: 'violins', n: 'D5:4 F5:4 | C5:3 D5:1 F5:4 | Bb4:2 D5:2 G5:4 | F5:3 E5:1 D5:4 | D5:2 F5:2 Bb5:4 | G5:3 F5:1 E5:4 | Bb5:3 A5:1 G5:4 | A5:4 C#5:4', v: 0.95, cresc: [0.85, 1.15] },
        { i: 'oboe', n: '-:8 | -:4 A4:2 C5:2 | -:8 | -:4 F4:2 A4:2 | -:8 | -:4 G4:2 C5:2 | -:8 | -:8', v: 0.6 },
        { i: 'horns', pat: '[12]:8', lo: 'D3', v: 0.4, cresc: [0.8, 1.3] },
        violas(0.55), ...lowStrings(0.6), harp(0.5),
        { i: 'timpani', pat: '-:8 | -:8 | -:8 | -:8 | -:8 | -:8 | r:4 r:4 | r:2 r:2 r r r r', lo: 'D2', v: 0.5 },
        { i: 'swell', d: '........|........|........|........|........|........|........|...x....', v: 0.7 },
      ],
    },
    dawn: {
      key: 'D major', meter: FOUR, bpm: 84, chords: DAWN.chords,
      parts: [
        double('trumpets', DAWN.n, 0.8), double('violins', DAWN.n, 0.8, 1), double('horns', DAWN.n, 0.5),
        { i: 'celli', n: DAWN_CELLI, v: 0.7 },
        violas(0.6), { i: 'trombones', pat: '[012]:4 [012]:4', lo: 'A2', led: true, v: 0.42 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
        { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:4 r:4 | r:4 r:2 r r', lo: 'D2', v: 0.55 },
        { i: 'snare', d: 'X..xd.x.x..xd.x.|X..xd.x.x.d.xxxx', v: 0.36 }, crash(0.55),
      ],
    },
    close: {
      key: 'D minor', meter: FOUR, bpm: 84, bpmEnd: 74, chords: 'Bb:8 | C:8 | Gm:8 | A:8',
      parts: [
        { i: 'horn', n: 'F4:4 D4:4 | E4:4 G4:4 | Bb4:3 A4:1 G4:4 | A4:8', v: 1.1 },
        violas(0.55, 'F3', { cresc: [1, 0.7] }), ...lowStrings(0.55), harp(0.55, 'F3'),
        { i: 'flute', n: '-:4 F5:2 Bb5:2 | G5:8 | -:4 D5:2 G5:2 | E5:8', v: 0.5 },
        { i: 'timpani', pat: '-:8 | -:8 | -:8 | r:4 r:2 r r', lo: 'D2', v: 0.4 },
      ],
    },
  },
};

// ---- Opening questions ------------------------------------------------------------------

const cardsBed = [
  { i: 'harp', pat: '0 1 2 3 2 1', lo: 'A3', v: 0.5 },
  { i: 'basses', pat: 'r:6', lo: 'E1', oct: 1, v: 0.35 },
  // The answers add weight as the questions go on (setIntensity 1 to 3).
  { i: 'timpani', pat: 'r:6', lo: 'E2', v: 0.32, lay: 'i1' },
  { i: 'tremolo', pat: '[01]:6', lo: 'A3', v: 0.24, lay: 'i2' },
  { i: 'bassdrum', d: 'x...o.', v: 0.35, lay: 'i3' },
];
const softChoir = { i: 'choir', pat: '[012]:6', lo: 'E3', led: true, v: 0.36 };
const cards = { key: 'A minor', meter: THREE, bpm: 72 };
const CARDS_A = 'E5:4 C5:2 | A4:3 B4:1 C5:2 | F5:4 D5:2 | B4:6 | E5:4 A5:2 | F5:3 D5:1 Bb4:2 | C5:4 A4:2 | G#4:6';
const CARDS_A_CHORDS = 'Am:6 | Fmaj7:6 | Dm:6 | E:6 | Am:6 | Bb:6 | F/A:6 | E7:6';
export const questionnaire = {
  mood: 'Harp, celesta and distant voices: fate being weighed.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: { ...cards, chords: 'Am:6 | F/A:6 | Am:6 | Esus4:6', parts: [...cardsBed, { ...softChoir, cresc: [0.3, 1] }] },
    A: { ...cards, chords: CARDS_A_CHORDS, parts: [{ i: 'celesta', n: CARDS_A, v: 0.95 }, softChoir, ...cardsBed] },
    B: {
      ...cards, chords: 'C:6 | G/B:6 | Am:6 | Em:6 | F:6 | C/E:6 | Dm:6 | E7:6',
      parts: [
        { i: 'flute', n: 'G5:4 E5:2 | D5:4 G4:2 | C5:3 D5:1 E5:2 | B4:6 | A4:2 C5:2 F5:2 | E5:4 C5:2 | D5:2 F5:2 A5:2 | G#5:4 E5:2', v: 0.95 },
        { i: 'violas', pat: '[012]:6', lo: 'G3', led: true, v: 0.42 }, ...cardsBed,
      ],
    },
    C: {
      ...cards, chords: 'Am:6 | Fm/Ab:6 | C/G:6 | F#m7b5:6 | F:6 | Bb:6 | Esus4:6 | E7:6',
      parts: [
        { i: 'clarinet', n: 'A4:6 | Ab4:4 C5:2 | G4:4 C5:2 | A4:6 | A4:2 C5:2 F5:2 | D5:4 Bb4:2 | A4:3 B4:1 A4:2 | G#4:6', v: 1.05 },
        { ...softChoir, v: 0.42 }, ...cardsBed,
        { i: 'tubular', n: 'A4:6 | -:6 | -:6 | -:6 | A4:6 | -:6 | -:6 | -:6', v: 0.28 },
      ],
    },
    A2: {
      ...cards, chords: CARDS_A_CHORDS,
      parts: [
        { i: 'violins', n: CARDS_A, v: 0.62 }, { i: 'celesta', n: CARDS_A, oct: 1, v: 0.4 },
        { i: 'horn', n: 'A3:6 | C4:6 | A3:4 D4:2 | E4:6 | C4:6 | D4:6 | C4:4 F4:2 | E4:6', v: 0.6 },
        softChoir, ...cardsBed,
      ],
    },
  },
};

// ---- World and army screen --------------------------------------------------------------

export const CAMP_A = 'B4:3 A4:1 G4:2 D5:2 | B4:3 C5:1 B4:4 | E5:3 D5:1 B4:2 G4:2 | A4:6 D4:2 | G4:2 B4:2 E5:3 D5:1 | C5:2 E5:2 G5:4 | E5:2 C5:2 A4:2 F#4:2 | G4:6 -:2';
export const CAMP_A_CHORDS = 'G:8 | Em:8 | C:4 G/B:4 | D:8 | Em:8 | C:8 | Am:4 D7:4 | G:8';
const campWalk = [
  { i: 'pizz', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'G2', v: 0.6 },
  { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.45, gate: 0.7 },
];
export const camp = {
  resume: true,
  mood: 'Maps on the table, banners outside. Calm and noble.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'G major', meter: FOUR, bpm: 92, chords: 'G:8 | C/G:8',
      parts: [harp(0.55, 'G3'), violas(0.5, 'G3', { cresc: [0.5, 1] }), ...campWalk],
    },
    A: {
      key: 'G major', meter: FOUR, bpm: 92, chords: CAMP_A_CHORDS,
      parts: [double('oboe', CAMP_A, 1), violas(0.4), ...campWalk, { i: 'horn', pat: '-:4 1:4', lo: 'D4', v: 0.35 }],
    },
    B: {
      key: 'G major', meter: FOUR, bpm: 92, chords: 'Em:8 | Bm:8 | C:8 | G/B:8 | Am:8 | Em:8 | F:8 | D7:8',
      parts: [
        { i: 'violins', n: 'E5:4 G5:4 | F#5:3 E5:1 D5:4 | E5:2 D5:2 C5:2 G4:2 | D5:4 B4:4 | C5:2 E5:2 A5:4 | G5:3 F#5:1 E5:4 | F5:4 A5:4 | F#5:4 D5:4', v: 0.85 },
        { i: 'celli', n: 'E3:8 | F#3:4 D3:4 | E3:4 C3:4 | D3:8 | C3:4 E3:4 | G3:8 | F3:4 C3:4 | D3:4 F#3:4', v: 0.6 },
        violas(0.45), harp(0.45, 'G3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.5 },
        { i: 'clarinet', n: '-:8 | -:4 F#4:2 B4:2 | -:8 | -:4 G4:2 B4:2 | -:8 | -:4 B4:2 G4:2 | -:8 | A4:4 C5:4', v: 0.5 },
      ],
    },
    C: {
      key: 'C major', meter: FOUR, bpm: 92, chords: 'C:8 | Am:8 | F:8 | G:8 | Em:8 | Am:8 | D7:8 | D:8',
      parts: [
        { i: 'horns', n: 'E4:4 G4:4 | A4:3 G4:1 E4:4 | F4:2 A4:2 C5:4 | B4:6 G4:2 | G4:2 B4:2 E5:4 | C5:3 B4:1 A4:4 | A4:4 C5:2 D5:2 | D5:4 A4:4', v: 0.75 },
        { i: 'flute', n: '-:8 | -:4 C5:2 E5:2 | -:8 | -:4 D5:2 G5:2 | -:8 | -:4 E5:2 A5:2 | F#5:8 | -:8', v: 0.55 },
        violas(0.5), harp(0.5, 'G3'), ...lowStrings(0.5),
        { i: 'snare', d: '........|........|........|....x.xx', v: 0.14 },
        { i: 'timpani', pat: 'r:8 | -:8', lo: 'E2', v: 0.28 },
      ],
    },
    A2: {
      key: 'G major', meter: FOUR, bpm: 92, chords: CAMP_A_CHORDS,
      parts: [
        double('violins', CAMP_A, 0.75), double('flute', CAMP_A, 0.6, 1),
        { i: 'horns', n: 'D4:8 | E4:4 G4:4 | G4:8 | F#4:6 -:2 | E4:8 | G4:4 E4:4 | C4:4 D4:4 | D4:6 -:2', v: 0.42 },
        violas(0.45), harp(0.4, 'G3'), ...campWalk,
        { i: 'timpani', pat: 'r:8 | -:8 | r:8 | -:6 r r', lo: 'D2', v: 0.28 },
      ],
    },
  },
};


// ---- The chart: choosing the next stage -------------------------------------------------
// F major in a walking three, with a long look towards D flat.

const ROADS_A = 'C5:3 D5:1 F5:2 | A4:4 D5:2 | F5:3 D5:1 Bb4:2 | G4:4 C5:2 | E5:3 D5:1 C5:2 | A4:2 D5:2 F5:2 | B4:4 D5:2 | C5:6';
const ROADS_A_CHORDS = 'F:6 | Dm:6 | Bb:6 | C:6 | Am:6 | Dm:6 | G7:6 | C7:6';
const ROADS_A2 = 'C5:3 D5:1 F5:2 | A4:4 D5:2 | F5:3 D5:1 Bb4:2 | F5:3 Db5:1 Bb4:2 | A4:2 C5:2 F5:2 | A5:3 G5:1 F5:2 | E5:3 D5:1 Bb4:2 | F5:6';
const ROADS_A2_CHORDS = 'F:6 | Dm:6 | Bb:6 | Bbm:6 | F/C:6 | Dm:6 | C7:6 | F:6';
const ROADS_B = 'F5:4 Ab5:2 | Eb5:4 C5:2 | Db5:3 Eb5:1 F5:2 | C5:4 Ab4:2 | Bb4:2 Db5:2 Gb5:2 | F5:4 Db5:2 | E5:4 G5:2 | Bb5:3 G5:1 E5:2';
const ROADS_B_CHORDS = 'Db:6 | Ab/C:6 | Bbm:6 | Fm:6 | Gb:6 | Db/F:6 | C:6 | C7:6';
const ROADS_B_TENOR = 'Ab3:4 F3:2 | C4:4 Eb4:2 | F4:4 Db4:2 | C4:4 F3:2 | Gb3:4 Bb3:2 | Ab3:4 F3:2 | G3:4 C4:2 | E4:4 Bb3:2';
const roads = [{ i: 'pizz', pat: 'r:2 [12]:2 [12]:2', lo: 'F2', v: 0.55 }, { i: 'basses', pat: 'r:4 w:2', lo: 'E1', v: 0.45, gate: 0.8 }];
const R = [THREE, 96];
export const chart = {
  resume: true,
  mood: 'The whole land on one table. Where next?',
  form: ['open', 'A', 'A2', 'B', 'A3', 'A4'],
  loopFrom: 1,
  sections: {
    open: section('F major', ...R, 'F:6 | Bb/F:6', [roads, pad('violas', 6, 'F3', 0.42, { cresc: [0.5, 1] }), { i: 'harp', pat: '0 1 2 3 2 1', lo: 'A3', v: 0.45 }]),
    A: section('F major', ...R, ROADS_A_CHORDS, [lines(ROADS_A, ['clarinet', 1]), roads, pad('violas', 6, 'F3', 0.4)]),
    A2: section('F major', ...R, ROADS_A2_CHORDS, [lines(ROADS_A2, ['oboe', 1]), lines('-:6 | F4:4 A4:2 | D4:6 | Db4:4 F4:2 | C4:6 | F4:4 D4:2 | E4:4 G4:2 | A4:6', ['horn', 0.5]), roads, pad('violas', 6, 'F3', 0.4)]),
    B: section('Db major', ...R, ROADS_B_CHORDS, [lines(ROADS_B, ['violins', 0.9]), lines(ROADS_B_TENOR, ['celli', 0.6]), pad('violas', 6, 'F3', 0.46), { i: 'harp', pat: '0 1 2 3 2 1', lo: 'Ab3', v: 0.45 }, { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.5 }, { i: 'horns', pat: '-:2 [01]:4', lo: 'Ab3', v: 0.3, led: true }]),
    A3: section('F major', ...R, ROADS_A_CHORDS, [lines(ROADS_A, ['violins', 0.75], ['flute', 0.6, 1]), lines('A3:4 C4:2 | D4:4 F4:2 | D4:4 F4:2 | E4:4 G4:2 | C4:4 E4:2 | F4:4 A4:2 | G4:4 F4:2 | E4:6', ['horns', 0.5]), roads, pad('violas', 6, 'F3', 0.42), { i: 'harp', pat: '0 1 2 3 2 1', lo: 'A3', v: 0.4 }, { i: 'snare', d: 'o...o.|o...oo', v: 0.12 }]),
    A4: section('F major', ...R, ROADS_A2_CHORDS, [lines(ROADS_A2, ['violins', 0.75], ['clarinet', 0.6]), lines('A3:4 C4:2 | F4:4 A4:2 | D4:4 F4:2 | Db4:4 F4:2 | C4:4 A3:2 | F4:4 D4:2 | E4:4 G4:2 | A4:6', ['horns', 0.5]), roads, pad('violas', 6, 'F3', 0.42), { i: 'timpani', pat: 'r:6 | -:6', lo: 'E2', v: 0.26 }]),
  },
};

// ---- Temple -----------------------------------------------------------------------------
// An old mode on G, sung slowly.

const PRAYER_A = 'D5:4 B4:2 C5:2 | C5:4 A4:3 B4:1 | C5:2 D5:2 E5:4 | D5:8 | C5:4 B4:3 A4:1 | A4:4 G4:2 A4:2 | A4:2 G4:2 F4:2 A4:2 | G4:8';
const PRAYER_A_CHORDS = 'G:8 | F:8 | C:8 | G:8 | Am:4 Em:4 | F:4 C:4 | Dm:4 F:4 | G:8';
const PRAYER_A_ALTO = 'G4:8 | F4:8 | G4:4 G4:4 | G4:4 B4:4 | A4:4 G4:4 | F4:4 E4:4 | F4:4 D4*:4 | D4:8';
const PRAYER_B = 'G5:4 E5:2 F5:2 | E5:3 D5:1 C5:4 | D5:2 E5:2 F5:4 | D5:6 C5:2 | E5:2 F5:2 G5:4 | A5:3 G5:1 F5:4 | E5:2 D5:2 C5:2 E5:2 | D5:8';
const PRAYER_B_CHORDS = 'Em:8 | C:8 | Dm:8 | G:8 | C:8 | F:8 | Am:8 | D:8';
const T = [FOUR, 63];
export const temple = {
  mood: 'Candles, stone, voices.',
  form: ['open', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('G mixolydian', ...T, 'G:8 | C/G:8', [pad('organ', 8, 'G3', 0.42, { cresc: [0.6, 1] }), { i: 'tubular', n: 'G4:8 | -:8', v: 0.4 }, { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.4 }]),
    A: section('G mixolydian', ...T, PRAYER_A_CHORDS, [lines(PRAYER_A, ['choir', 1]), lines(PRAYER_A_ALTO, ['choir', 0.55]), pad('organ', 8, 'G3', 0.26), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.4 }]),
    B: section('G mixolydian', ...T, PRAYER_B_CHORDS, [lines(PRAYER_B, ['flute', 0.95]), lines('B3:4 G3:4 | G3:4 E4:4 | D4:4 F4:4 | D4:4 G3:4 | G3:4 C4:4 | A3:4 C4:4 | E4:4 C4:4 | F#4:4 D4:4', ['horn', 0.5]), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'G3', v: 0.45 }, pad('violas', 8, 'G3', 0.42), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.4 }]),
    A2: section('G mixolydian', ...T, PRAYER_A_CHORDS, [lines(PRAYER_A, ['choir', 0.9], ['violins', 0.4]), lines(PRAYER_A_ALTO, ['choir', 0.5]), lines('-:8 | -:4 F5:2 C5:2 | -:8 | -:4 G5:2 D5:2 | -:4 G5:4 | -:4 E5:2 G5:2 | F5:4 C5:4 | B4:8', ['flute', 0.4]), pad('organ', 8, 'G3', 0.26), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'G3', v: 0.36 }, bass('G2:8 | F2:8 | C3:8 | G2:8 | A2:4 E2:4 | F2:4 C3:4 | D3:4 F2:4 | G2:8', 0.42), { i: 'tubular', n: '-:8 | -:8 | -:8 | G4:8 | -:8 | -:8 | -:8 | G4:8', v: 0.32 }]),
  },
};
