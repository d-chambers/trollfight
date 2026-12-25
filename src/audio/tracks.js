// The score, as data. See docs/AUDIO.md for the notation and the leitmotif plan.
// Every section is written with its own metre, tempo and chord line; `tr` transposes a section.
// Layers: `lay: 'day' | 'night'` on map tracks, `i1` to `i3` for intensity.

import { HEARTH_A, HEARTH_B, tune, harmony, broadTune, broadHarmony, broken, late } from './motifs.js';

const FOUR = [4, 4];
const SEVEN = [2, 2, 3];
const SIX = [3, 3];
const THREE = [2, 2, 2];

/** Same line, different player after dark. */
const dayNight = (day, night, shared) => [
  { ...shared, ...day, lay: 'day' },
  { ...shared, ...night, lay: 'night' },
];

// Accompaniment for the 7/8 dance, reused wherever the Hearthfolk are at home.
const lopLute = { i: 'lute', pat: '0:2 [12] 0 [12] 0 [12]', lo: 'A3', v: 0.62 };
const lopBass = { i: 'bass', pat: 'r:2 f:2 r:3 | r:2 f:2 r:2 f', lo: 'E2', v: 0.8 };
const lopFeet = [
  { i: 'stomp', d: 'X...x..', v: 0.7 },
  { i: 'clap', d: '..x...x', v: 0.5 },
  { i: 'tambourine', d: 'o.x.o.x', v: 0.55 },
];

const lop = (key, extra) => ({
  key: 'D major', meter: SEVEN, bpm: 128, chords: harmony(key, 'lop', 'major'), ...extra,
});
const hearthLopA = tune(HEARTH_A, 'lop', 'major');
const hearthLopB = tune(HEARTH_B, 'lop', 'major');
const marchA = tune(HEARTH_A, 'straight', 'minor');
const marchB = tune(HEARTH_B, 'straight', 'minor');
const crash = { i: 'crash', d: 'x.......|........|........|........', v: 0.5 };

// The Parade's second strain: the only phrase that is the King's own, broad and consoling.
const PARADE_TRIO = {
  n: 'C5:4 A4:4 | Bb4:2 D5:2 F5:4 | E5:4 C5:4 | D5:2 C5:2 A4:4 | Bb4:4 G4:4 | A4:2 Bb4:2 C5:4 | D5:2 Bb4:2 G4:2 E4:2 | A4:8',
  chords: 'F:8 | Bb:8 | C:8 | Dm:8 | Gm:8 | F:8 | Gm:4 C:4 | A:8',
};

const title = {
  mood: 'The whole story in ninety seconds: the march, then the tune it was made from.',
  form: ['toll', 'march', 'thaw', 'danceA', 'danceB', 'danceA2', 'dusk'],
  loopFrom: 1,
  sections: {
    toll: {
      key: 'D minor', meter: FOUR, bpm: 72, chords: 'Dm:8 | Bb:8 | Gm:8 | A:8',
      parts: [
        { i: 'bell', n: 'D4:8 | D4:8 | D4:8 | A3:8', v: 0.7 },
        { i: 'strings', pat: '[012]:8', lo: 'D3', v: 0.7, cresc: [0.4, 1] },
        { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'A3', v: 0.6, from: 1 },
        { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.7 },
        { i: 'wind', d: 'x.......|........', v: 0.5 },
      ],
    },
    march: {
      key: 'D minor', meter: FOUR, bpm: 72, chords: harmony('A', 'straight', 'minor'),
      parts: [
        { i: 'horn', n: marchA },
        { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.75, cresc: [0.7, 1.1] },
        { i: 'tuba', pat: 'r:4 r:4', lo: 'F1', v: 0.6 },
        { i: 'timpani', pat: 'r:4 -:3 r', lo: 'D2', v: 0.6, cresc: [0.6, 1.1] },
        { i: 'drag', d: 'x..ox.oo|x..ox.x.', v: 0.5, cresc: [0.4, 1.1] },
        { i: 'choir', pat: '[12]:8', lo: 'D4', v: 0.5, from: 4 },
      ],
    },
    thaw: {
      key: 'D major', meter: FOUR, bpm: 84, bpmEnd: 116, chords: 'Gm:8 | G:4 A7:4',
      parts: [
        { i: 'harp', pat: '0 1 2 3 4 5 4 3 | 0 1 2 3 2 3 4 5', lo: 'G3', v: 0.8 },
        { i: 'strings', pat: '[012]:8 | [012]:4 [0123]:4', lo: 'G3', v: 0.7, cresc: [1, 0.6] },
        { i: 'fiddle', n: '-:8 | -:4 E4 F#4 G4 -', v: 0.7 },
      ],
    },
    danceA: lop('A', {
      parts: [
        { i: 'fiddle', n: hearthLopA }, lopLute, lopBass,
        { i: 'stomp', d: 'X...x..', v: 0.5 }, { i: 'tambourine', d: 'o.x.o.x', v: 0.4, from: 4 },
      ],
    }),
    danceB: lop('B', {
      parts: [
        { i: 'whistle', n: hearthLopB, v: 0.95 },
        { i: 'concertina', pat: '[012]:4 [012]:3', lo: 'A3', v: 0.4 },
        lopLute, lopBass, ...lopFeet,
      ],
    }),
    danceA2: lop('A', {
      parts: [
        { i: 'fiddle', n: hearthLopA }, { i: 'whistle', n: hearthLopA, oct: 1, v: 0.45 },
        { i: 'horn', pat: '2:4 1:3', lo: 'D4', v: 0.4 },
        { i: 'concertina', pat: '[012]:2 [012]:2 [012]:3', lo: 'A3', v: 0.35, gate: 0.8 },
        lopLute, lopBass, ...lopFeet,
      ],
    }),
    dusk: {
      key: 'D minor', meter: FOUR, bpm: 92, bpmEnd: 70, chords: 'Bb:8 | C:8 | Gm:8 | A:8',
      parts: [
        { i: 'fiddle', n: 'D5:6 C5:2 | E5:4 C5:4 | D5:2 Bb4:2 G4:4 | A4:8', v: 1.1, cresc: [1, 0.7] },
        { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.8 },
        { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F3', v: 0.6 },
        { i: 'drone', pat: 'r:8', lo: 'F2', v: 0.6 },
        { i: 'drag', d: '........|........|x...x...|x..ox.oo', v: 0.4 },
        { i: 'timpani', pat: '-:8 | -:8 | -:8 | r:4 r:4', lo: 'D2', v: 0.5 },
      ],
    },
  },
};

const cardsBed = [
  { i: 'harp', pat: '0 1 2 3 2 1', lo: 'A3', v: 0.55 },
  { i: 'choir', pat: '[012]:6', lo: 'E3', v: 0.32 },
  { i: 'bass', pat: 'r:6', lo: 'E2', v: 0.5 },
  // The drums come closer as the questions go on (setIntensity 1 to 3).
  { i: 'wardrum', d: 'x.....', v: 0.4, lay: 'i1' },
  { i: 'drag', d: 'x.oo..', v: 0.4, lay: 'i2' },
  { i: 'bodhran', d: 'x.x.x.', v: 0.5, lay: 'i3' },
];
const cards = { key: 'A minor', meter: THREE, bpm: 84 };
const questionnaire = {
  mood: 'Cards on a kitchen table. Drums a long way off.',
  form: ['open', 'A', 'A2', 'B', 'A3'],
  loopFrom: 1,
  sections: {
    open: { ...cards, chords: 'Am:6 | F:6 | Am:6 | E:6', parts: cardsBed },
    A: {
      ...cards, chords: 'Am:6 | F:6 | C:6 | G:6 | Am:6 | F:6 | Dm:6 | E:6',
      parts: [{ i: 'celesta', n: 'E5:2 A5:4 | C6:2 A5:4 | G5:3 E5 C5:2 | D5:6 | E5:2 A5:4 | C6:2 F5:4 | D5:2 F5:2 A5:2 | G#5:6', v: 0.9 }, ...cardsBed],
    },
    A2: {
      ...cards, chords: 'Am:6 | F:6 | C:6 | G:6 | Am:6 | F:6 | E:6 | Am:6',
      parts: [
        { i: 'celesta', n: 'E5:2 A5:4 | C6:2 A5:4 | G5:3 E5 C5:2 | D5:6 | E5:2 A5:4 | C6:2 F5:4 | E5:2 G#5:2 B5:2 | A5:6', v: 0.9 },
        { i: 'flute', n: 'C5:6 | A4:4 C5:2 | E5:6 | B4:4 D5:2 | C5:6 | A4:4 F4:2 | B4:4 G#4:2 | A4:6', v: 0.5 },
        ...cardsBed,
      ],
    },
    B: {
      ...cards, chords: 'F:6 | G:6 | Em:6 | Am:6 | F:6 | G:6 | E:6 | E7:6',
      parts: [
        { i: 'flute', n: 'A5:4 G5 F5 | B5:3 A5 G5:2 | G5:4 E5:2 | C5:4 E5:2 | A5:3 C6 A5:2 | B5:3 D6 B5:2 | G#5:6 | B5:3 G#5 E5:2', v: 0.8 },
        { i: 'celesta', pat: '-:2 2 3 4 3', lo: 'E5', v: 0.35 }, ...cardsBed,
      ],
    },
    A3: {
      ...cards, chords: 'Am:6 | F:6 | C:6 | G:6 | Dm:6 | Am:6 | E:6 | Am:6',
      parts: [
        { i: 'musicbox', n: 'E5:2 A5:4 | C6:2 A5:4 | G5:3 E5 C5:2 | D5:4 B4:2 | F5:2 A5:4 | E5:2 C5:4 | B4:3 C5 D5:2 | A4:6' },
        { i: 'clarinet', pat: '0:6', lo: 'A3', v: 0.4 }, ...cardsBed,
      ],
    },
  },
};

const briefingBed = [
  { i: 'pizz', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'D3', v: 0.7 },
  { i: 'bass', pat: 'r:4 f:4', lo: 'E2', v: 0.7 },
  { i: 'bodhran', d: 'x..ox.o.', v: 0.6 },
  { i: 'wood', d: '..o...o.', v: 0.5 },
];
const plan = { key: 'G minor', meter: FOUR, bpm: 100, chords: 'Gm:8 | Gm:8 | Eb:8 | D:8 | Gm:8 | Cm:8 | D7:8 | Gm:8' };
const briefing = {
  mood: 'A plan drawn in spilled soup.',
  form: ['open', 'A', 'A2', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    open: { ...plan, chords: 'Gm:8 | Gm:8 | Eb:8 | D:8', parts: briefingBed },
    A: {
      ...plan,
      parts: [{ i: 'bassoon', n: 'G3:3 A3 Bb3:2 D4:2 | D4:2 C4:2 Bb3:3 A3 | G3:3 F3 Eb3:2 G3:2 | F#3:3 G3 A3:4 | Bb3:3 C4 D4:2 G4:2 | Eb4:3 D4 C4:4 | A3:3 Bb3 C4:2 A3:2 | G3:6 -:2' }, ...briefingBed],
    },
    A2: {
      ...plan,
      parts: [
        { i: 'clarinet', n: 'G4:3 A4 Bb4:2 D5:2 | D5:2 C5:2 Bb4:3 A4 | G4:3 F4 Eb4:2 G4:2 | F#4:3 G4 A4:4 | Bb4:3 C5 D5:2 G5:2 | Eb5:3 D5 C5:4 | A4:3 Bb4 C5:2 A4:2 | G4:6 -:2' },
        { i: 'bassoon', n: 'G3:8 | Bb3:4 D4:4 | Eb4:4 Bb3:4 | A3:8 | G3:4 D4:4 | C4:4 Eb4:4 | D4:4 F#3:4 | G3:6 -:2', v: 0.6 },
        { i: 'drag', d: 'o...o.oo', v: 0.4 }, ...briefingBed,
      ],
    },
    B: {
      ...plan, chords: 'Bb:8 | F:8 | Cm:8 | Gm:8 | Eb:8 | Bb:8 | Cm:8 | D:8',
      parts: [
        { i: 'horn', n: 'D5:4 F5:3 Eb5 | C5:4 A4:4 | Eb5:3 D5 C5:4 | Bb4:4 D5:4 | G5:3 F5 Eb5:4 | D5:4 Bb4:4 | C5:2 D5:2 Eb5:2 C5:2 | D5:6 -:2', v: 0.9 },
        { i: 'strings', pat: '[012]:8', lo: 'D3', v: 0.55 }, ...briefingBed,
      ],
    },
  },
};

const campBed = [
  { ...lopLute, v: 0.6 }, { ...lopBass, lo: 'C3', v: 0.7 },
  { i: 'stomp', d: 'x...o..', v: 0.4 }, { i: 'shaker', d: 'o.x.o.x', v: 0.6 },
];
const TALE = {
  chords: 'G:4 D:3 | G:4 D:3 | Em:4 D:3 | A:7 | G:4 D:3 | G:4 D:3 | Em:4 A:3 | D:7',
  n: 'B4:2 D5:2 A4 F#4:2 | G4:2 B4:2 A4:3 | G4:2 E4:2 F#4 D4:2 | E4:7 | B4:2 D5:2 F#5 D5:2 | D5:2 B4:2 A4:3 | G4:2 B4:2 A4 C#5:2 | D5:7',
};
// Down a fifth into G; melodies marked oct 1 come back up into their own range.
const campSection = (key, extra) => lop(key, { bpm: 106, tr: -7, ...extra });
const camp = {
  mood: 'Soup, boots drying, somebody playing badly on purpose.',
  form: ['open', 'A', 'B', 'tale', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    open: campSection('A', { chords: 'D:4 G:3 | D:4 A:3 | D:4 G:3 | D:4 A:3', parts: campBed }),
    A: campSection('A', { parts: [{ i: 'concertina', n: hearthLopA, oct: 1, v: 0.8 }, ...campBed] }),
    B: campSection('B', { parts: [{ i: 'flute', n: hearthLopB, v: 0.9 }, { i: 'dulcimer', pat: '-:4 2 3 4', lo: 'A4', v: 0.45 }, ...campBed] }),
    tale: campSection('A', {
      chords: TALE.chords,
      parts: [{ i: 'fiddle', n: TALE.n, v: 0.85 }, { i: 'strings', pat: '[012]:4 [012]:3', lo: 'G4', v: 0.35 }, ...campBed],
    }),
    A2: campSection('A', { parts: [{ i: 'clarinet', n: hearthLopA, oct: 1, v: 0.85 }, { i: 'concertina', pat: '[012]:4 [012]:3', lo: 'A4', v: 0.3 }, ...campBed] }),
    B2: campSection('B', { parts: [{ i: 'fiddle', n: hearthLopB, v: 0.75 }, { i: 'flute', n: hearthLopB, oct: 1, v: 0.35 }, { i: 'concertina', pat: '[012]:4 [012]:3', lo: 'A4', v: 0.3 }, ...campBed] }),
  },
};

const bridgesBed = [
  { i: 'lute', pat: 'r [12] 0 2 r [13] 0 2', lo: 'G3', v: 0.5 },
  { i: 'bass', pat: 'r:3 r f:4 | r:3 r f:2 r:2', lo: 'E2', v: 0.75 },
  { i: 'bodhran', d: 'x..ox.o.|x..ox.oo', v: 0.55, lay: 'day' },
  { i: 'shaker', d: 'o.x.o.x.', v: 0.6, lay: 'day' },
  { i: 'strings', pat: '[012]:8', lo: 'G3', v: 0.4, lay: 'night' },
  { i: 'wood', d: '......o.|...o....', v: 0.4, lay: 'night' },
];
const bridges = { key: 'G mixolydian', meter: FOUR, bpm: 108, swing: 0.56 };
const bridgesA = { ...bridges, chords: 'G:4 C:4 | D:4 G:4 | Am:8 | G:4 D:4 | G:4 C:4 | F:4 G:4 | C:4 D:4 | G:8' };
const map1 = {
  mood: 'Low Bridges: wet feet, long planks, a tune to walk to. Opens on the Hearthfolk hook, then wanders off.',
  form: ['open', 'A', 'A2', 'B', 'C', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    open: { ...bridges, chords: 'G:8 | F:8 | G:8 | D:8', parts: bridgesBed },
    A: {
      ...bridgesA,
      parts: [
        ...dayNight({ i: 'whistle' }, { i: 'celesta', v: 0.8 }, { n: 'D5:3 B4 C5:2 E5:2 | D5:3 A4 B4:4 | C5:3 B4 A4:2 C5:2 | B4:2 G4:2 A4:4 | D5:3 B4 C5:2 E5:2 | F5:3 E5 D5:4 | E5:2 C5:2 A4:2 D5:2 | G4:6 -:2' }),
        ...bridgesBed,
      ],
    },
    A2: {
      ...bridgesA,
      parts: [
        ...dayNight({ i: 'fiddle', v: 0.9 }, { i: 'flute', v: 0.75 }, { n: 'D5:3 B4 C5:2 E5:2 | D5:2 F#5:2 G5:4 | E5:3 D5 C5:2 A4:2 | B4:2 D5:2 A4:4 | D5:3 B4 C5:2 E5:2 | F5:3 E5 D5:2 G5:2 | E5:2 G5:2 F#5:2 A5:2 | G5:6 -:2' }),
        { i: 'concertina', pat: '-:2 [12]:2 -:2 [12]:2', lo: 'G4', v: 0.35, lay: 'day', gate: 0.7 }, ...bridgesBed,
      ],
    },
    B: {
      ...bridges, key: 'G major', chords: 'Em:8 | C:8 | G:8 | D:8 | Em:8 | C:8 | Am:8 | D:8',
      parts: [
        ...dayNight({ i: 'horn', v: 0.95 }, { i: 'clarinet', v: 1.05 }, { n: 'G4:6 F#4:2 | E4:4 C4:4 | D4:3 E4 B3:4 | A3:8 | G4:6 A4:2 | G4:3 E4 C4:4 | C4:2 E4:2 A4:3 G4 | F#4:8' }),
        { i: 'strings', pat: '[012]:8', lo: 'G3', v: 0.45, lay: 'day' }, { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'G4', v: 0.35 }, ...bridgesBed,
      ],
    },
    C: {
      ...bridges, chords: 'G:8 | F:8 | G:8 | F:8 | Em:8 | F:8 | C:8 | D:8',
      parts: [
        ...dayNight({ i: 'clarinet', v: 0.85 }, { i: 'flute', v: 0.7 }, { n: 'B4:6 D5:2 | C5:4 A4:4 | B4:2 G4:2 D5:4 | C5:8 | G4:3 A4 B4:4 | A4:3 B4 C5:4 | E5:3 D5 C5:4 | D5:6 -:2' }),
        { i: 'marimba', pat: '0 2 1 2 3 2 1 2', lo: 'G3', v: 0.5 },
        { i: 'bass', pat: 'r:8', lo: 'E2', v: 0.7 },
        { i: 'shaker', d: 'o...o.o.', v: 0.5 },
      ],
    },
    B2: {
      ...bridges, key: 'G major', chords: 'Em:8 | C:8 | G:8 | D:8 | Em:8 | C:8 | D:8 | G:4 D:4',
      parts: [
        ...dayNight({ i: 'fiddle', v: 0.85 }, { i: 'celesta', v: 0.8 }, { n: 'G5:6 F#5:2 | E5:4 C5:4 | D5:3 E5 B4:4 | A4:8 | G5:6 A5:2 | G5:3 E5 C5:4 | D5:2 F#5:2 A5:3 F#5 | G5:4 D5:4' }),
        ...dayNight({ i: 'horn', v: 0.55 }, { i: 'choir', v: 0.35 }, { n: 'B3:8 | C4:4 E4:4 | D4:8 | F#4:8 | E4:4 G4:4 | E4:8 | F#4:4 D4:4 | B3:4 A3:4' }),
        ...bridgesBed,
      ],
    },
  },
};

const turnipBed = [
  { i: 'dulcimer', pat: '0 2 1 2 0 3 1 2', lo: 'A3', v: 0.45 },
  { i: 'bass', pat: 'r:2 f:2 r:2 f:2', lo: 'E2', v: 0.75 },
  { i: 'bodhran', d: 'X.oxo.x.|X.oxo.xo', v: 0.6, lay: 'day' },
  { i: 'tambourine', d: '..x...x.', v: 0.5, lay: 'day' },
  { i: 'shaker', d: 'o...o...', v: 0.6, lay: 'night' },
  { i: 'choir', pat: '[012]:8', lo: 'E3', v: 0.25, lay: 'night' },
];
const reelA = { key: 'A dorian', meter: FOUR, bpm: 124, chords: 'Am:8 | G:8 | Am:8 | Em:8 | Am:8 | G:8 | Am:4 Em:4 | Am:8' };
const map2 = {
  mood: 'Turnip Hills: a farm reel that keeps getting marched through.',
  form: ['open', 'A', 'B', 'A2', 'march', 'B2', 'A2'],
  loopFrom: 1,
  sections: {
    open: { ...reelA, chords: 'Am:8 | G:8 | Am:8 | Em:8', parts: turnipBed },
    A: {
      ...reelA,
      parts: [
        ...dayNight({ i: 'fiddle' }, { i: 'clarinet', v: 0.8 }, { n: 'A4:2 C5 D5 E5:2 C5:2 | D5:2 B4 C5 D5:2 G4:2 | A4:2 C5 D5 E5:2 A5:2 | G5:2 F#5 E5 B4:4 | C5:2 E5 D5 C5:2 A4:2 | B4:2 D5 C5 B4:2 G4:2 | A4 B4 C5 D5 B4:2 G4:2 | A4:6 -:2' }),
        ...turnipBed,
      ],
    },
    A2: {
      ...reelA,
      parts: [
        ...dayNight({ i: 'whistle', v: 0.9 }, { i: 'flute', v: 0.75 }, { n: 'A5 G5 E5 D5 C5:2 E5:2 | D5 E5 G5 E5 D5:2 B4:2 | A4 C5 D5 E5 A5:2 E5:2 | G5:2 F#5 E5 B4:2 E5:2 | A5 G5 E5 D5 C5:2 A4:2 | B4 C5 D5 E5 G5:2 D5:2 | E5 D5 C5 A4 B4:2 G4:2 | A4:6 -:2' }),
        { i: 'fiddle', n: 'E4:4 A4:4 | G4:4 B4:4 | A4:4 C5:4 | B4:4 G4:4 | E4:4 A4:4 | G4:4 B4:4 | C5:4 B4:4 | A4:6 -:2', v: 0.5, lay: 'day' },
        { i: 'concertina', pat: '-:2 [12]:2 -:2 [12]:2', lo: 'E4', v: 0.35, lay: 'day', gate: 0.6 }, ...turnipBed,
      ],
    },
    B: {
      ...reelA, chords: 'C:8 | G:8 | D:8 | Am:8 | C:8 | G:8 | Em:8 | Am:8',
      parts: [
        ...dayNight({ i: 'concertina', v: 0.95 }, { i: 'celesta', v: 0.7 }, { n: 'E5:3 D5 C5:2 G5:2 | D5:3 C5 B4:4 | F#5:3 E5 D5:2 A5:2 | E5:4 C5:4 | E5:3 F#5 G5:2 E5:2 | D5:2 G5:2 B5:4 | G5:2 E5:2 B4:2 D5:2 | A4:6 -:2' }),
        { i: 'horn', pat: '0:4 2:4', lo: 'G3', v: 0.4 }, ...turnipBed,
      ],
    },
    march: {
      key: 'D minor', meter: FOUR, bpm: 124, tr: -5, chords: broadHarmony('A', 'minor'),
      parts: [
        ...dayNight({ i: 'brass', v: 1 }, { i: 'horn', v: 0.8 }, { n: broadTune(HEARTH_A, 'minor') }),
        { i: 'tuba', pat: 'r:4 r:4', lo: 'G2', v: 0.6 },
        { i: 'strings', pat: '[012]:8', lo: 'C4', v: 0.5 },
        { i: 'drag', d: 'x..ox.oo|x.x.xooo', v: 0.6 },
        { i: 'wardrum', d: 'x...o...', v: 0.55 },
        // The farm keeps playing underneath and will not stop.
        { i: 'dulcimer', pat: '0 2 1 2 0 3 1 2', lo: 'D4', v: 0.35 },
      ],
    },
    B2: {
      ...reelA, chords: 'C:8 | G:8 | D:8 | Am:8 | C:8 | G:8 | D:4 Em:4 | Am:4 Em:4',
      parts: [
        ...dayNight({ i: 'fiddle', v: 1 }, { i: 'flute', v: 0.8 }, { n: 'E5:3 D5 C5:2 G5:2 | D5:3 C5 B4:4 | F#5:3 E5 D5:2 A5:2 | E5:4 C5:4 | E5:3 F#5 G5:2 E5:2 | D5:2 G5:2 B5:4 | A5:2 F#5:2 G5:2 E5:2 | A5:4 -:4' }),
        { i: 'concertina', pat: '[012]:3 [012]:3 [012]:2', lo: 'E4', v: 0.35, lay: 'day', gate: 0.7 },
        { i: 'horn', pat: '0:4 2:4', lo: 'G3', v: 0.45 }, ...turnipBed,
      ],
    },
  },
};

const roadBed = (lo = 'E3') => [
  { i: 'strings', pat: '[012]:8', lo, v: 0.6 },
  { i: 'bass', pat: 'r:6 r:2', lo: lo.replace('3', '2'), v: 0.6 },
  { i: 'wind', d: 'x.......|........|........|........', v: 0.55 },
  { i: 'drag', d: 'o...o.oo', v: 0.32, lay: 'day' },
];
const road = { key: 'E minor', meter: FOUR, bpm: 88 };
const map3 = {
  mood: 'The Long White Road: beautiful, straight, and nobody on it is cold any more.',
  form: ['open', 'A', 'B', 'ember', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    open: { ...road, chords: 'Em:8 | C:8', parts: [{ i: 'bell', n: 'E4:8 | E4:8', v: 0.5 }, ...roadBed()] },
    A: {
      ...road, chords: 'Em:8 | C:8 | G:8 | D:8 | Em:8 | C:8 | Am:8 | B:8',
      parts: [
        ...dayNight({ i: 'horn' }, { i: 'flute', v: 0.8 }, { n: 'B4:6 E5:2 | E5:3 D5 C5:4 | D5:4 B4:4 | A4:8 | B4:6 E5:2 | G5:4 E5:4 | E5:3 D5 C5:4 | B4:4 D#5:4' }),
        { i: 'celesta', pat: '-:2 3:2 4:2 5:2', lo: 'E4', v: 0.4 }, ...roadBed(),
      ],
    },
    B: {
      ...road, key: 'D minor', tr: 2, chords: harmony('A', 'straight', 'minor'),
      parts: [
        ...dayNight({ i: 'choir', v: 1 }, { i: 'musicbox', v: 0.8, oct: 1 }, { n: marchA }),
        { i: 'bell', pat: 'R:8', lo: 'D3', v: 0.35 },
        { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.35, lay: 'day' }, ...roadBed('D3'),
      ],
    },
    ember: {
      ...road, key: 'D major', tr: 5, chords: harmony('A', 'reel', 'major'),
      parts: [
        { i: 'fiddle', n: tune(HEARTH_A, 'reel', 'major'), v: 0.65 },
        { i: 'lute', pat: 'r 1 2 3 r 1 2 3', lo: 'D3', v: 0.6 },
        { i: 'bass', pat: 'r:8', lo: 'B1', v: 0.6 },
        { i: 'wind', d: 'o.......|........|........|........', v: 0.5 },
      ],
    },
    A2: {
      ...road, chords: 'Em:8 | C:8 | G:8 | D:8 | Em:8 | C:8 | Am:4 B:4 | Em:8',
      parts: [
        ...dayNight({ i: 'strings', v: 1.7 }, { i: 'clarinet', v: 0.8 }, { n: 'B4:6 E5:2 | E5:3 D5 C5:4 | D5:4 B4:4 | A4:4 F#5:4 | G5:6 E5:2 | G5:4 E5:4 | C5:4 D#5:4 | E5:8' }),
        { i: 'horn', n: 'E4:8 | G4:4 E4:4 | B3:8 | D4:8 | E4:4 G4:4 | E4:8 | E4:4 F#4:4 | G4:8', v: 0.6 },
        { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'E3', v: 0.5 }, ...roadBed(),
      ],
    },
    B2: {
      ...road, key: 'D minor', tr: 2, chords: harmony('B', 'straight', 'minor'),
      parts: [
        ...dayNight({ i: 'horn', v: 0.95 }, { i: 'flute', v: 0.75 }, { n: marchB }),
        { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.4 },
        { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.35, lay: 'day' }, ...roadBed('D3'),
      ],
    },
  },
};

const fightKit = [
  { i: 'kick', d: 'X..xx...|X..xx.x.', v: 0.85 },
  { i: 'snare', d: '..x...x.|..x...xo', v: 0.75 },
  { i: 'hat', d: 'x.o.x.o.x.o.x.o.', v: 0.5 },
];
const fightBed = [
  { i: 'spiccato', pat: '0 0 2 0 1 0 2 0', lo: 'D3', v: 0.75 },
  { i: 'bass', pat: 'r r R r r r f r', lo: 'E2', v: 0.8 },
  ...fightKit,
];
const reelBacking = [
  { i: 'lute', pat: 'r [12] r [13] r [12] r [13]', lo: 'A3', v: 0.62 },
  { i: 'bass', pat: 'r:2 f:2 r:2 f:2', lo: 'E2', v: 0.8 },
];
const fight = { key: 'D minor', meter: FOUR, bpm: 150 };
const battle = {
  mood: 'A squabble with blades in it: quick, bright-eyed, slightly out of breath.',
  form: ['open', 'A', 'A2', 'B', 'hearth', 'A2', 'drop', 'B2'],
  loopFrom: 1,
  sections: {
    open: {
      ...fight, chords: 'Dm:8 | Dm:8 | Bb:8 | A:8',
      parts: [{ i: 'brass', pat: '-:8 | -:8 | [012]:3 [012]:3 [012]:2 | [012]:3 [012]:3 [012]:2', lo: 'F3', v: 0.8, gate: 0.6 }, crash, ...fightBed],
    },
    A: {
      ...fight, chords: 'Dm:8 | Dm:8 | Bb:8 | C:8 | Dm:8 | F:8 | Gm:8 | A7:8',
      parts: [
        { i: 'trumpet', n: 'D5:3 A4:3 D5:2 | F5:2 E5 D5 A4:4 | F5:3 D5:3 Bb4:2 | E5:2 G5 F5 E5:2 C5:2 | D5:3 A4:3 D5:2 | F5:2 G5 F5 C5:4 | Bb5:3 A5 G5:2 D5:2 | A5:3 G5 E5:2 C#5:2' },
        crash, ...fightBed,
      ],
    },
    A2: {
      ...fight, chords: 'Dm:8 | Dm:8 | Bb:8 | C:8 | Dm:8 | F:8 | Gm:4 A:4 | Dm:8',
      parts: [
        { i: 'fiddle', n: 'D5:3 A4:3 D5:2 | F5 E5 D5 E5 F5:2 A5:2 | F5:3 D5:3 Bb4:2 | E5 F5 G5 F5 E5:2 C5:2 | D5:3 A4:3 D5:2 | F5 G5 A5 G5 F5:2 C5:2 | D5:2 Bb4:2 C#5:2 E5:2 | D5:6 -:2', v: 1.1 },
        { i: 'trumpet', n: 'F4:6 A4:2 | A4:8 | Bb4:6 F4:2 | G4:8 | A4:6 F4:2 | A4:8 | G4:4 A4:4 | F4:6 -:2', v: 0.5 },
        crash, ...fightBed,
      ],
    },
    B: {
      ...fight, chords: 'Bb:8 | C:8 | Dm:8 | Am:8 | Bb:8 | C:8 | A7:8 | A7:8',
      parts: [
        { i: 'horn', n: 'F4:4 D4:3 F4 | G4:4 E4:3 G4 | A4:4 F4:2 D4:2 | C4:3 D4 E4:4 | F4:3 G4 F4:2 D4:2 | G4:3 A4 G4:2 E4:2 | A4:6 G4:2 | E4:2 C#4:2 A3:4', v: 1.15 },
        { i: 'strings', pat: '[012]:8', lo: 'F4', v: 0.55 },
        { i: 'chip', pat: '0 1 2 3 2 1 0 1', lo: 'F5', v: 0.35 }, ...fightBed,
      ],
    },
    hearth: {
      ...fight, key: 'D major', chords: harmony('A', 'reel', 'major'),
      parts: [
        { i: 'whistle', n: tune(HEARTH_A, 'reel', 'major'), oct: 1, v: 0.75 },
        { i: 'fiddle', n: tune(HEARTH_A, 'reel', 'major'), v: 0.8 }, ...reelBacking,
        { i: 'stomp', d: 'X...X...', v: 0.8 }, { i: 'clap', d: '..x...x.', v: 0.6 }, { i: 'tambourine', d: 'o.x.o.x.', v: 0.6 },
      ],
    },
    drop: {
      ...fight, chords: 'Gm:8 | Gm:8 | Dm:8 | Dm:8 | Bb:8 | Bb:8 | A:8 | A7:8',
      parts: [
        { i: 'bassoon', n: 'G3:3 Bb3:3 D4:2 | C4*:2 Bb3 A3 G3:4 | A3:3 D4:3 F4:2 | E4*:2 D4 C4 A3:4 | Bb3:3 D4:3 F4:2 | G4*:2 F4 E4 D4:4 | C#4:3 E4:3 A4:2 | G4:2 E4:2 C#4:4' },
        { i: 'spiccato', pat: '0 0 2 0 1 0 2 0', lo: 'D3', v: 0.65, cresc: [0.6, 1.2] },
        { i: 'bass', pat: 'r:3 r:3 r:2', lo: 'E2', v: 0.8 },
        { i: 'tom', d: 'x..x..x.|x..x..xx', v: 0.7, cresc: [0.6, 1.2] }, { i: 'hat', d: 'o.o.o.o.', v: 0.5 },
        { i: 'snare', d: 'x.x.xxxx', v: 0.6, from: 7 },
      ],
    },
    B2: {
      ...fight, chords: 'Bb:8 | C:8 | Dm:8 | Am:8 | Bb:8 | C:8 | A7:8 | A7:8',
      parts: [
        { i: 'trumpet', n: 'F5:4 D5:3 F5 | G5:4 E5:3 G5 | A5:4 F5:2 D5:2 | C5:3 D5 E5:4 | F5:3 G5 F5:2 D5:2 | G5:3 A5 G5:2 E5:2 | A5:6 G5:2 | E5:2 C#5:2 A4:4', v: 0.95 },
        { i: 'horn', n: 'D4:8 | E4:8 | F4:8 | E4:8 | D4:8 | E4:8 | C#4:8 | E4:4 A4:4', v: 0.7 },
        { i: 'strings', pat: '[012]:8', lo: 'F4', v: 0.5 }, crash, ...fightBed,
      ],
    },
  },
};

const bossBed = [
  { i: 'spiccato', pat: '0 0 1 0 2 0 1 0', lo: 'D3', v: 0.8 },
  { i: 'bass', pat: 'r r:2 r r r:2 r', lo: 'D2', v: 0.75 },
  { i: 'wardrum', d: 'X.....x.|X...x...', v: 0.5 },
  { i: 'snare', d: 'x.oxx.oxx.oxxxxx|x.oxx.oxx.x.xoxo', v: 0.42 },
  { i: 'hat', d: '..x...x.', v: 0.5 },
];
const boss = { key: 'D phrygian', meter: FOUR, bpm: 160, chords: 'Dm:8 | Dm:8 | Eb:8 | Dm:8 | Dm:8 | Gm:8 | Eb:8 | A:8' };
const bossLine = 'D4:2 -:1 D4 F4:2 D4:2 | A3:6 -:2 | Bb3:2 G3 Bb3 Eb4:4 | D4:6 -:2 | D4:2 -:1 D4 F4:2 A4:2 | Bb4:3 A4 G4:4 | G4:3 F4 Eb4:4 | E4:4 C#4:4';
const battle_boss = {
  mood: 'A marshal who believes every word of it. The march, at a run.',
  form: ['open', 'riff', 'riff2', 'march', 'scrap', 'marchB', 'riff2'],
  loopFrom: 1,
  sections: {
    open: { ...boss, chords: 'Dm:8 | Dm:8 | Eb:8 | A:8', parts: [{ i: 'bell', n: 'D4:8 | -:8 | Eb4:8 | -:8', v: 0.8 }, { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.6 }, ...bossBed] },
    riff: { ...boss, parts: [{ i: 'brass', n: bossLine, v: 1.4 }, crash, ...bossBed] },
    riff2: {
      ...boss,
      parts: [
        { i: 'brass', n: bossLine, v: 1.3 }, { i: 'trumpet', n: bossLine, oct: 1, v: 0.7 },
        { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.5 }, crash, ...bossBed,
      ],
    },
    march: {
      ...boss, key: 'D minor', chords: broadHarmony('A', 'minor'),
      parts: [
        { i: 'horn', n: broadTune(HEARTH_A, 'minor'), v: 1 }, { i: 'choir', n: broadTune(HEARTH_A, 'minor'), v: 0.6 },
        { i: 'chip', pat: '0 1 2 3 2 1 2 1', lo: 'D5', v: 0.3 }, { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.5 }, ...bossBed,
      ],
    },
    scrap: {
      ...boss, key: 'D minor', chords: harmony('B', 'reel', 'minor'),
      parts: [
        { i: 'fiddle', n: tune(HEARTH_B, 'reel', 'minor'), v: 1.15 }, { i: 'chip', n: tune(HEARTH_B, 'reel', 'minor'), v: 0.5 },
        { i: 'strings', pat: '[012]:4 [012]:4', lo: 'A3', v: 0.45 }, ...bossBed,
      ],
    },
    marchB: {
      ...boss, key: 'D minor', chords: broadHarmony('B', 'minor'),
      parts: [
        { i: 'trumpet', n: broadTune(HEARTH_B, 'minor') }, { i: 'horn', n: broadTune(HEARTH_B, 'minor'), oct: -1, v: 0.8 },
        { i: 'strings', pat: '[012]:8', lo: 'A3', v: 0.55 }, ...bossBed,
      ],
    },
  },
};

const court = { key: 'D minor', meter: FOUR, bpm: 146 };
const finale = {
  mood: 'The Standing Court. Both tunes, one key, no room for the two of them.',
  form: ['open', 'court', 'march', 'reel', 'reelB', 'gather', 'tutti'],
  loopFrom: 1,
  sections: {
    open: {
      ...court, chords: 'Dm:8 | Bb:8 | Gm:8 | A:8',
      parts: [{ i: 'organ', pat: '[012]:8', lo: 'D3', v: 0.9 }, { i: 'bell', n: 'D4:8 | D4:8 | D4:8 | A3:8', v: 0.7 }, { i: 'timpani', pat: 'r:2 r r r:2 r:2', lo: 'D2', v: 0.7, cresc: [0.5, 1.1] }],
    },
    court: {
      ...court, chords: 'Dm:8 | C:8 | Bb:8 | F:8 | Gm:8 | Dm:8 | Bb:8 | A:8',
      parts: [
        { i: 'trumpet', n: 'A4:3 D5:3 F5:2 | E5:3 G5:3 C5:2 | D5:3 F5:3 Bb5:2 | A5:6 C5:2 | Bb4:3 D5:3 G5:2 | F5:3 E5 D5:4 | D5:3 Bb4:3 F5:2 | E5:4 C#5:4', v: 1.15 },
        { i: 'organ', pat: '[012]:8', lo: 'D3', v: 0.3 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.32 }, crash, ...fightBed,
      ],
    },
    march: {
      ...court, chords: broadHarmony('A', 'minor'),
      parts: [
        { i: 'brass', n: broadTune(HEARTH_A, 'minor'), v: 1.3 }, { i: 'organ', n: broadTune(HEARTH_A, 'minor'), v: 0.6 },
        { i: 'strings', pat: '0 1 2 1 3 1 2 1', lo: 'A4', v: 0.4 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.4 }, ...bossBed,
      ],
    },
    reel: {
      ...court, key: 'D major', chords: harmony('A', 'reel', 'major'),
      parts: [
        { i: 'fiddle', n: tune(HEARTH_A, 'reel', 'major'), v: 1.1 }, { i: 'whistle', n: tune(HEARTH_A, 'reel', 'major'), oct: 1, v: 0.6 },
        { i: 'horn', pat: '[02]:4 [02]:4', lo: 'A3', v: 0.35 }, ...reelBacking, ...fightKit, { i: 'tambourine', d: 'o.x.o.x.', v: 0.6 },
      ],
    },
    reelB: {
      ...court, key: 'D major', chords: harmony('B', 'reel', 'major'),
      parts: [
        { i: 'trumpet', n: tune(HEARTH_B, 'reel', 'major'), v: 0.95 }, { i: 'fiddle', n: tune(HEARTH_B, 'reel', 'major'), v: 0.7 },
        { i: 'strings', pat: '[012]:4 [012]:4', lo: 'A3', v: 0.5 }, ...reelBacking, ...fightKit, { i: 'tambourine', d: 'o.x.o.x.', v: 0.6 },
      ],
    },
    gather: {
      ...court, chords: 'Bb:8 | C:8 | Bb:8 | A7:8',
      parts: [
        { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.8, cresc: [0.7, 1.2] }, { i: 'horn', n: 'D4:4 F4:4 | E4:4 G4:4 | F4:4 Bb4:4 | A4:4 C#5:4' },
        { i: 'timpani', pat: 'r r r r r r r r', lo: 'D2', v: 0.6, cresc: [0.4, 1.1] }, { i: 'snare', d: 'xoxoxoxoxoxoxoxo', v: 0.5, cresc: [0.4, 1.1] },
      ],
    },
    tutti: {
      // The march's own breadth, with the dance's major key and feet under it.
      ...court, key: 'D major', chords: broadHarmony('A', 'major'),
      parts: [
        { i: 'trumpet', n: broadTune(HEARTH_A, 'major'), v: 0.9 }, { i: 'horn', n: broadTune(HEARTH_A, 'major'), v: 0.9 },
        { i: 'fiddle', pat: '0 1 2 3 4 3 2 1', lo: 'A4', v: 0.45 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.45 },
        ...reelBacking, ...fightKit, crash,
      ],
    },
  },
};

const walk = { key: 'D minor', meter: FOUR, bpm: 66 };
const king = {
  mood: 'His march; then the children\'s tune it came from, on a music box; then his march again, and now you hear it.',
  form: ['toll', 'march', 'trio', 'slow', 'box', 'straighten', 'return'],
  loopFrom: 1,
  sections: {
    toll: { ...walk, chords: 'Dm:8 | Dm:8', parts: [{ i: 'bell', n: 'D3:8 | D3:8' }, { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.7 }, { i: 'wardrum', d: 'x...x...', v: 0.5 }] },
    march: {
      ...walk, chords: harmony('A', 'straight', 'minor'),
      parts: [
        { i: 'organ', n: marchA, v: 1.2 }, { i: 'organ', pat: '[012]:8', lo: 'A2', v: 0.35 }, { i: 'choir', pat: '[012]:8', lo: 'F3', v: 0.55 },
        { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.6 }, { i: 'wardrum', d: 'x...x...', v: 0.55 }, { i: 'drag', d: 'o..oo.oo', v: 0.35 },
      ],
    },
    trio: {
      ...walk, chords: PARADE_TRIO.chords,
      parts: [
        { i: 'strings', n: PARADE_TRIO.n, v: 2.4 }, { i: 'horn', pat: '[01]:8', lo: 'F3', v: 0.5 }, { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F3', v: 0.6 },
        { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.4 }, { i: 'bass', pat: 'r:4 r:4', lo: 'E2', v: 0.6 }, { i: 'wardrum', d: 'o...o...', v: 0.5 },
      ],
    },
    // First warm the key: same notes, same pace, major.
    slow: {
      ...walk, key: 'D major', bpmEnd: 88, chords: harmony('A', 'straight', 'major', [0, 4]),
      parts: [{ i: 'musicbox', n: tune(HEARTH_A, 'straight', 'major', [0, 4]), oct: 1 }, { i: 'strings', pat: '[012]:8', lo: 'A3', v: 0.35 }],
    },
    // Then let it limp: the Hearthfolk tune as every child knows it.
    box: lop('A', {
      bpm: 112, chords: `${harmony('A', 'lop', 'major')} | ${harmony('A', 'lop', 'major', [4, 8])}`,
      parts: [
        { i: 'musicbox', n: `${hearthLopA} | ${tune(HEARTH_A, 'lop', 'major', [4, 8])}`, oct: 1 },
        { i: 'lute', pat: 'r:2 2:2 1 2:2', lo: 'A3', v: 0.75 }, { i: 'whistle', n: tune(HEARTH_A, 'lop', 'major', [4, 8]), from: 8, v: 0.45 },
      ],
    }),
    // And iron it flat again.
    straighten: {
      ...walk, bpm: 88, bpmEnd: 66, chords: harmony('A', 'straight', 'minor', [0, 4]),
      parts: [
        { i: 'musicbox', n: tune(HEARTH_A, 'straight', 'minor', [0, 4]), oct: 1, cresc: [1, 0.6] }, { i: 'choir', pat: '[012]:8', lo: 'F3', v: 0.5, cresc: [0.4, 1.1] },
        { i: 'wardrum', d: 'x...x...', v: 0.6, cresc: [0.3, 1.1] }, { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.6 },
      ],
    },
    return: {
      ...walk, chords: harmony('A', 'straight', 'crown'),
      parts: [
        { i: 'organ', n: marchA, v: 0.9 }, { i: 'brass', n: marchA, v: 0.9 }, { i: 'choir', pat: '[012]:8', lo: 'F3', v: 0.55 },
        { i: 'strings', pat: '0 1 2 3 4 3 2 1', lo: 'D4', v: 0.5 }, { i: 'organ', pat: 'r:8', lo: 'D2', v: 0.5 }, { i: 'bell', pat: 'R:8', lo: 'D3', v: 0.4 },
        { i: 'timpani', pat: 'r:4 r:3 r', lo: 'D2', v: 0.6 }, { i: 'drag', d: 'x..ox.oo', v: 0.45 }, { i: 'wardrum', d: 'x...x...', v: 0.6 },
      ],
    },
  },
};

const jig = { key: 'D major', meter: SIX, bpm: 132 };
const jigA = { ...jig, chords: harmony('A', 'waltz', 'major') };
const jigB = { ...jig, chords: harmony('B', 'waltz', 'major') };
const jigBed = [
  { i: 'lute', pat: '0 [12]:2 0 [12]:2', lo: 'A3', v: 0.55 }, { i: 'bass', pat: 'r:3 f:3', lo: 'E2', v: 0.8 },
  { i: 'stomp', d: 'X..x..', v: 0.7 }, { i: 'clap', d: '..x..x', v: 0.5 }, { i: 'tambourine', d: 'o.xo.x', v: 0.5 },
];
const victory = {
  mood: 'You won. Someone has already started on the soup.',
  form: ['fanfare', 'A', 'B', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    fanfare: {
      key: 'D major', meter: FOUR, bpm: 132, chords: 'D:8 | G:4 A:4 | D:8',
      parts: [
        { i: 'trumpet', n: 'A4:2 F#4 G4 A4:2 F#4 A4 | D5:3 B4 C#5:2 E5:2 | F#5:6 -:2', v: 1.1 }, { i: 'horn', n: 'D4:4 D4:4 | G4:4 A4:4 | A4:6 -:2', v: 0.9 },
        { i: 'brass', pat: '[012]:4 [012]:4 | [012]:4 [012]:4 | [012]:6 -:2', lo: 'D3', v: 0.8 }, { i: 'timpani', pat: 'r:2 r r r:4 | r:4 r:4 | r:6 -:2', lo: 'D2', v: 0.8 },
        { i: 'crash', d: 'x.......|........|X.......', v: 0.6 }, { i: 'snare', d: 'x.xxx.x.|x.xxxxxx|x.......', v: 0.5 },
      ],
    },
    A: { ...jigA, parts: [{ i: 'fiddle', n: tune(HEARTH_A, 'waltz', 'major') }, ...jigBed] },
    B: { ...jigB, parts: [{ i: 'whistle', n: tune(HEARTH_B, 'waltz', 'major') }, { i: 'concertina', pat: '[012]:3 [012]:3', lo: 'A3', v: 0.4 }, ...jigBed] },
    A2: { ...jigA, parts: [{ i: 'concertina', n: tune(HEARTH_A, 'waltz', 'major') }, { i: 'whistle', pat: '2:3 3:3', lo: 'A4', v: 0.4 }, ...jigBed] },
    B2: { ...jigB, parts: [{ i: 'fiddle', n: tune(HEARTH_B, 'waltz', 'major') }, { i: 'trumpet', pat: '0:3 1:3', lo: 'A4', v: 0.35 }, ...jigBed] },
  },
};

const lost = { key: 'D minor', meter: FOUR, bpm: 64 };
const defeat = {
  mood: 'The drums go past. You are still here, which is not nothing.',
  form: ['fall', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    fall: {
      ...lost, bpm: 72, bpmEnd: 60, chords: 'Gm:8 | A:8',
      parts: [{ i: 'horn', n: 'D5:2 Bb4:2 G4:4 | E4:4 C#4:4', v: 0.9 }, { i: 'strings', pat: '[012]:8', lo: 'G3', v: 0.9, cresc: [1, 0.7] }, { i: 'timpani', pat: 'r:8', lo: 'D2', v: 0.7 }],
    },
    A: {
      ...lost, chords: harmony('A', 'straight', 'minor'),
      parts: [{ i: 'clarinet', n: marchA, v: 0.9 }, { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.6 }, { i: 'bass', pat: 'r:8', lo: 'E2', v: 0.5 }, { i: 'wardrum', d: 'o...o...', v: 0.45 }],
    },
    B: {
      ...lost, chords: 'Bb:8 | F:8 | Gm:8 | Dm:8 | Bb:8 | C:8 | A:8 | A7:8',
      parts: [
        { i: 'fiddle', n: 'F4:2 G4:2 D5:4 | C5:4 A4:4 | Bb4:2 A4:2 G4:4 | F4:8 | F4:2 G4:2 D5:4 | E5:4 C5:4 | C#5:8 | -:4 E4:4', v: 0.95 },
        { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.6 }, { i: 'harp', pat: 'r:2 1:2 2:2 3:2', lo: 'F3', v: 0.6 },
      ],
    },
    A2: {
      ...lost, chords: harmony('A', 'straight', 'crown'),
      parts: [{ i: 'flute', n: marchA, v: 0.8 }, { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.55 }, { i: 'harp', pat: 'r:2 1:2 2:2 1:2', lo: 'F3', v: 0.5 }, { i: 'bass', pat: 'r:8', lo: 'E2', v: 0.5 }],
    },
  },
};

const freed = (chords, parts) => lop('A', { tr: 5, bpm: 138, chords, parts });
const liberation = {
  mood: 'Shutters opening. Plays once; the map music waits for it.',
  loop: false,
  form: ['ring', 'tune', 'last'],
  sections: {
    ring: freed('D:7', [{ i: 'dulcimer', pat: '0 1 2 3 4 5 6', lo: 'A3', v: 0.9 }, { i: 'bell', n: 'D4:7', v: 0.6 }]),
    tune: freed(harmony('A', 'lop', 'major', [4, 8]), [
      { i: 'fiddle', n: tune(HEARTH_A, 'lop', 'major', [4, 8]) }, { i: 'trumpet', n: tune(HEARTH_A, 'lop', 'major', [4, 8]), v: 0.6 },
      { ...lopLute, lo: 'D3' }, { ...lopBass, lo: 'B1' }, ...lopFeet,
    ]),
    last: freed('D:7', [{ i: 'lute', pat: '[0123]:7', lo: 'D3', v: 0.9 }, { i: 'bell', n: 'D5:7', v: 0.4 }, { i: 'stomp', d: 'X......' }]),
  },
};

const quiet = { key: 'F major', meter: THREE, bpm: 80 };
const quietBed = [{ i: 'harp', pat: 'r 1 2 3 2 1', lo: 'F3', v: 0.55 }, { i: 'strings', pat: '[012]:6', lo: 'F3', v: 0.4 }];
const story_quiet = {
  mood: 'Talk by the pot. Leaves room for words.',
  form: ['A', 'A2', 'hearth', 'B', 'A2'],
  sections: {
    A: { ...quiet, chords: 'F:6 | Dm:6 | Bb:6 | C:6 | F:6 | Dm:6 | Gm:6 | C:6', parts: [{ i: 'flute', n: 'C5:4 F5:2 | F5:2 E5:2 D5:2 | Bb4:4 D5:2 | C5:6 | C5:4 A4:2 | F4:4 A4:2 | Bb4:2 A4:2 G4:2 | G4:6', v: 0.8 }, ...quietBed] },
    A2: { ...quiet, chords: 'F:6 | Dm:6 | Bb:6 | C:6 | F:6 | Bb:6 | C:6 | F:6', parts: [{ i: 'clarinet', n: 'C5:4 F5:2 | F5:2 E5:2 D5:2 | Bb4:4 D5:2 | C5:6 | A4:4 C5:2 | D5:4 Bb4:2 | G4:2 A4:2 E4:2 | F4:6', v: 0.75 }, ...quietBed] },
    hearth: { ...quiet, key: 'D major', tr: 3, chords: harmony('A', 'waltz', 'major'), parts: [{ i: 'concertina', n: tune(HEARTH_A, 'waltz', 'major'), v: 0.7 }, { i: 'lute', pat: 'r 1 2 r 2 1', lo: 'D3', v: 0.55 }, { i: 'bass', pat: 'r:6', lo: 'D2', v: 0.5 }] },
    B: { ...quiet, chords: 'Dm:6 | Am:6 | Bb:6 | F:6 | Gm:6 | Dm:6 | Gm:6 | C:6', parts: [{ i: 'strings', n: 'D5:4 F5:2 | E5:4 C5:2 | D5:3 C5 Bb4:2 | A4:6 | Bb4:4 D5:2 | F5:3 E5 D5:2 | D5:2 C5:2 Bb4:2 | C5:6', v: 1.4 }, ...quietBed] },
  },
};

const tense = { key: 'D phrygian', meter: FOUR, bpm: 88 };
const tenseBed = [
  { i: 'tremolo', pat: '[012]:8', lo: 'D3', v: 0.55 }, { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.6 },
  { i: 'wardrum', d: 'x.....o.|........', v: 0.5 }, { i: 'pizz', pat: 'r -:3 r -:3', lo: 'D3', v: 0.5 },
];
const story_tense = {
  mood: 'Something at the far end of the bridge.',
  form: ['A', 'drums', 'A2'],
  sections: {
    A: { ...tense, chords: 'Dm:8 | Eb:8 | Dm:8 | Bb:8 | Gm:8 | Dm:8 | Eb:8 | A:8', parts: [{ i: 'bassoon', n: 'A3:6 Bb3:2 | G3:8 | F3:3 Eb3 D3:4 | F3:8 | G3:3 A3 Bb3:4 | A3:8 | Bb3:4 G3:4 | A3:4 C#4:4', v: 0.9 }, ...tenseBed] },
    drums: { ...tense, key: 'D minor', chords: harmony('A', 'straight', 'minor'), parts: [{ i: 'horn', n: marchA, v: 0.65 }, { i: 'drag', d: 'x..ox.oo', v: 0.4, cresc: [0.4, 1.1] }, ...tenseBed] },
    A2: { ...tense, chords: 'Dm:8 | Eb:8 | Dm:8 | Bb:8 | Gm:8 | Bb:8 | Eb:8 | A:8', parts: [{ i: 'clarinet', n: 'D5:6 Eb5:2 | Bb4:8 | A4:3 G4 F4:4 | D4:8 | Bb4:3 C5 D5:4 | F5:8 | Eb5:4 Bb4:4 | A4:4 E4:4', v: 0.7 }, { i: 'celesta', pat: '-:6 4:2', lo: 'D5', v: 0.4 }, ...tenseBed] },
  },
};

const pass = { key: 'D minor', meter: FOUR, bpm: 76 };
const passDrums = [{ i: 'drag', d: 'x..ox.oo', v: 0.5 }, { i: 'wardrum', d: 'x...x...', v: 0.55 }];
const story_march = {
  mood: 'The Parade going by, close enough to count.',
  form: ['drums', 'A', 'trio'],
  loopFrom: 1,
  sections: {
    drums: { ...pass, chords: 'Dm:8 | Dm:8', parts: [...passDrums, { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.5 }] },
    A: { ...pass, chords: harmony('A', 'straight', 'minor'), parts: [{ i: 'choir', n: marchA }, { i: 'horn', pat: '[01]:8', lo: 'F3', v: 0.4 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'F1', v: 0.5 }, ...passDrums] },
    trio: { ...pass, chords: PARADE_TRIO.chords, parts: [{ i: 'horn', n: PARADE_TRIO.n, v: 0.9 }, { i: 'choir', pat: '[012]:8', lo: 'F3', v: 0.5 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'F1', v: 0.5 }, ...passDrums] },
  },
};

const alone = { key: 'D minor', meter: THREE, bpm: 63 };
const held = { i: 'drone', pat: 'r:6', lo: 'D2', v: 0.45 };
const story_grief = {
  mood: 'One voice.',
  form: ['A', 'B', 'A2'],
  sections: {
    A: { ...alone, chords: 'Dm:6 | Gm:6 | Dm:6 | A:6 | Dm:6 | Bb:6 | Gm:6 | A:6', parts: [{ i: 'fiddle', n: 'D4:4 F4:2 | Bb4:4 A4 G4 | A4:6 | E4:6 | A4:4 F4:2 | D5:4 C5 Bb4 | G4:3 A4 Bb4:2 | A4:6' }, held] },
    B: { ...alone, chords: harmony('A', 'waltz', 'minor', [4, 8]), parts: [{ i: 'fiddle', n: tune(HEARTH_A, 'waltz', 'minor', [4, 8]) }, held] },
    A2: { ...alone, chords: 'Dm:6 | Gm:6 | Dm:6 | F:6 | Bb:6 | Gm:6 | A:6 | Dm:6', parts: [{ i: 'fiddle', n: 'D5:4 C5 Bb4 | Bb4:4 G4:2 | A4:6 | C5:6 | D5:4 Bb4:2 | G4:4 Bb4:2 | A4:3 G4 E4:2 | D4:6' }, { i: 'harp', pat: 'r:2 1:2 2:2', lo: 'D3', v: 0.4 }, held] },
  },
};

const ending_hearth = {
  mood: 'Everyone gets a goodbye, and then everyone gets soup.',
  form: ['dawn', 'A', 'B', 'tale', 'A2', 'B2', 'A3'],
  loopFrom: 1,
  sections: {
    dawn: {
      // The King's pace, with the grief let out of it.
      key: 'D major', meter: FOUR, bpm: 72, bpmEnd: 96, chords: harmony('A', 'straight', 'major'),
      parts: [{ i: 'flute', n: tune(HEARTH_A, 'straight', 'major'), v: 0.85 }, { i: 'harp', pat: 'r 1 2 3 4 3 2 1', lo: 'D3', v: 0.6 }, { i: 'strings', pat: '[012]:8', lo: 'A3', v: 0.5, cresc: [0.6, 1.1] }],
    },
    A: lop('A', { parts: [{ i: 'fiddle', n: hearthLopA }, lopLute, lopBass, { i: 'stomp', d: 'X...x..', v: 0.6 }] }),
    B: lop('B', { parts: [{ i: 'concertina', n: hearthLopB, v: 1 }, { i: 'strings', pat: '[012]:4 [012]:3', lo: 'A3', v: 0.25 }, lopLute, lopBass, ...lopFeet] }),
    tale: lop('A', {
      chords: TALE.chords,
      parts: [{ i: 'horn', n: TALE.n }, { i: 'choir', pat: '[012]:4 [012]:3', lo: 'A3', v: 0.4 }, { i: 'harp', pat: '0 1 2 3 4 3 2', lo: 'A3', v: 0.5 }, lopBass, { i: 'shaker', d: 'o.x.o.x', v: 0.6 }],
    }),
    A2: lop('A', { parts: [{ i: 'whistle', n: hearthLopA, oct: 1, v: 0.75 }, { i: 'clarinet', pat: '1:4 2:3', lo: 'D4', v: 0.5 }, lopLute, lopBass, ...lopFeet] }),
    B2: lop('B', { parts: [{ i: 'fiddle', n: hearthLopB }, { i: 'trumpet', n: hearthLopB, v: 0.5 }, { i: 'concertina', pat: '[012]:4 [012]:3', lo: 'A3', v: 0.35 }, lopLute, lopBass, ...lopFeet] }),
    A3: lop('A', { parts: [{ i: 'fiddle', n: hearthLopA }, { i: 'horn', n: hearthLopA, v: 0.6 }, { i: 'whistle', n: hearthLopA, oct: 1, v: 0.45 }, { i: 'strings', pat: '[012]:4 [012]:3', lo: 'A3', v: 0.4 }, lopLute, lopBass, ...lopFeet, { i: 'crash', d: 'x......|.......|.......|.......', v: 0.4 }] }),
  },
};

const steadyDrag = { i: 'drag', d: 'o..oo.oo', v: 0.4 };
const ending_crown = {
  mood: 'You kept everyone. It is the most beautiful version of the march, and the worst.',
  form: ['toll', 'march', 'trio', 'bright', 'march2'],
  loopFrom: 1,
  sections: {
    toll: { ...walk, chords: 'Dm:8 | Dm:8', parts: [{ i: 'bell', n: 'D3:8 | D3:8' }, steadyDrag, { i: 'wardrum', d: 'x...x...', v: 0.5 }] },
    march: { ...walk, chords: harmony('A', 'straight', 'minor'), parts: [{ i: 'choir', n: marchA, v: 1.1 }, { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.6 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'F1', v: 0.5 }, steadyDrag, { i: 'wardrum', d: 'x...x...', v: 0.5 }] },
    trio: { ...walk, chords: PARADE_TRIO.chords, parts: [{ i: 'strings', n: PARADE_TRIO.n, v: 2.4 }, { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F3', v: 0.6 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.4 }, { i: 'bass', pat: 'r:4 r:4', lo: 'E2', v: 0.6 }, steadyDrag] },
    // The dance tune in its own key, at his tempo, with nobody dancing.
    bright: { ...walk, key: 'D major', chords: harmony('A', 'straight', 'major'), parts: [{ i: 'celesta', n: tune(HEARTH_A, 'straight', 'major'), oct: 1, v: 0.9 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.6 }, { i: 'organ', pat: 'r:8', lo: 'D2', v: 0.4 }, { i: 'bell', pat: 'R:8', lo: 'D3', v: 0.4 }, steadyDrag] },
    march2: {
      ...walk, chords: harmony('B', 'straight', 'minor'),
      parts: [{ i: 'brass', n: marchB, v: 1.1 }, { i: 'trumpet', n: marchB, v: 0.5 }, { i: 'organ', pat: '[012]:8', lo: 'A3', v: 0.35 }, { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.35 }, { i: 'timpani', pat: 'r:4 r:3 r', lo: 'D2', v: 0.6 }, { i: 'drag', d: 'x..ox.oo', v: 0.5 }, { i: 'bell', pat: 'R:8', lo: 'D3', v: 0.35 }],
    },
  },
};

const embers = { key: 'D minor', meter: THREE, bpm: 69 };
const thinWind = { i: 'wind', d: 'o.....|......|......|......', v: 0.6 };
const ending_ashes = {
  mood: 'The drums stop in the second bar and never come back. Somebody remembers most of the tune.',
  form: ['stop', 'A', 'B', 'A2', 'B2'],
  loopFrom: 1,
  sections: {
    stop: { ...embers, meter: FOUR, chords: 'Dm:8 | Dm:8 | Dm:8', parts: [{ i: 'drag', d: 'x..ox.oo|x.......|........', v: 0.7 }, { i: 'wardrum', d: 'x...x...|x.......|........', v: 0.7 }, { i: 'wind', d: '........|x.......|........', v: 0.7 }] },
    A: { ...embers, chords: harmony('A', 'waltz', 'minor'), parts: [{ i: 'lute', n: tune(HEARTH_A, 'waltz', 'minor'), v: 0.9 }, { i: 'lute', pat: 'r:3 2:3', lo: 'D3', v: 0.45 }, thinWind] },
    B: { ...embers, chords: 'Bb:6 | F:6 | Gm:6 | Dm:6 | Bb:6 | F:6 | A:6 | A:6', parts: [{ i: 'fiddle', n: 'D5:4 Bb4:2 | C5:4 A4:2 | Bb4:2 A4:2 G4:2 | A4:6 | F4:4 D4:2 | A4:4 C5:2 | C#5:4 E5:2 | A4:6', v: 0.75 }, { i: 'strings', pat: '[012]:6', lo: 'F3', v: 0.5 }, { i: 'harp', pat: 'r:2 1:2 2:2', lo: 'F3', v: 0.5 }] },
    // Phrases with the ends missing.
    A2: { ...embers, key: 'D major', bpmEnd: 60, chords: harmony('A', 'waltz', 'major'), parts: [{ i: 'flute', n: 'A4:2 F#4 G4:2 B4 | A4:2 E4 F#4:3 | G4:2 E4 D4:2 -:1 | -:6 | A4:2 F#4 G4:2 B4 | D5:2 C5 A4:3 | -:6 | -:6', v: 0.75 }, { i: 'harp', pat: 'r:3 2:3', lo: 'D3', v: 0.5 }, { i: 'strings', pat: '[012]:6', lo: 'A3', v: 0.35 }] },
    B2: { ...embers, bpm: 63, chords: 'Gm:6 | Dm:6 | Bb:6 | F:6 | Gm:6 | A:6 | Dm:6 | Dm:6', parts: [{ i: 'fiddle', n: 'Bb4:4 D5:2 | A4:6 | F4:2 Bb4:2 D5:2 | C5:6 | Bb4:4 G4:2 | E4:3 F4 C#4:2 | D4:6 | -:6', v: 0.7 }, { i: 'strings', pat: '[012]:6', lo: 'F3', v: 0.45 }, thinWind] },
  },
};

// ---- Side maps ----------------------------------------------------------------------------

const ferry = { key: 'G minor', meter: SIX, bpm: 96 };
const ferryA = { ...ferry, chords: 'Gm:3 Cm:3 | Dm:3 Gm:3 | Cm:6 | Gm:3 D:3 | Gm:3 Cm:3 | Eb:3 Bb:3 | Cm:3 D:3 | Gm:6' };
const ferryB = { ...ferry, chords: 'Eb:6 | Bb:6 | Cm:6 | Gm:6 | Eb:6 | F:6 | D:6 | D7:6' };
// The toll is two pennies. The bell rings once, and waits; only over the hidden march is it paid.
const oneToll = { i: 'bell', pat: 'R:6 | -:6 | -:6 | -:6', lo: 'G3', v: 0.4 };
const twoTolls = { i: 'bell', pat: 'R:3 R:3 | -:6 | -:6 | -:6', lo: 'D3', v: 0.4 };
const ferryBed = [
  { i: 'harp', pat: 'r 1 2 3 2 1', lo: 'G3', v: 0.5 },
  { i: 'bass', pat: 'r:5 f', lo: 'E2', v: 0.65 },
  { i: 'shaker', d: 'o.....|o..o..', v: 0.55 },
  { i: 'bodhran', d: 'x....o', v: 0.4, lay: 'day' },
  { i: 'drone', pat: 'r:6', lo: 'E2', v: 0.35, lay: 'night' },
  { i: 'choir', pat: '[012]:6', lo: 'G3', v: 0.25, lay: 'night' },
];
const side1 = {
  mood: 'The drowned toll: the Low Bridges tune with water over it, and one penny short.',
  form: ['open', 'A', 'B', 'A2', 'owed', 'B2', 'A3'],
  loopFrom: 1,
  sections: {
    open: { ...ferry, chords: 'Gm:6 | Eb:6 | Cm:6 | D:6', parts: [oneToll, ...ferryBed] },
    A: {
      ...ferryA,
      parts: [
        ...dayNight({ i: 'clarinet', v: 0.95 }, { i: 'flute', v: 0.8 }, { n: 'D5:2 Bb4 C5:2 Eb5 | D5:2 A4 Bb4:3 | C5:2 Bb4 G4:2 C5 | Bb4:2 G4 A4:3 | D5:2 Bb4 C5:2 Eb5 | G5:2 Eb5 D5:3 | Eb5:2 C5 A4:2 F#4 | G4:5 -' }),
        oneToll, ...ferryBed,
      ],
    },
    B: {
      ...ferryB,
      parts: [
        ...dayNight({ i: 'horn', v: 0.95 }, { i: 'clarinet', v: 0.9 }, { n: 'G4:3 Bb4:3 | F4:2 G4 F4:3 | Eb4:3 G4:3 | D4:5 - | G4:3 Eb5:3 | C5:2 D5 C5:3 | A4:3 F#4:3 | A4:2 C5 D5:3' }),
        { i: 'strings', pat: '[012]:6', lo: 'G3', v: 0.4, lay: 'day' }, oneToll, ...ferryBed,
      ],
    },
    A2: {
      ...ferryA,
      parts: [
        ...dayNight({ i: 'concertina', v: 0.8 }, { i: 'celesta', v: 0.9 }, { n: 'G5:2 D5 Eb5:2 C5 | D5:2 F5 G5:3 | Eb5:2 D5 C5:2 G4 | Bb4:2 D5 F#5:3 | G5:2 D5 Eb5:2 G5 | Bb5:2 G5 F5:3 | Eb5:2 G5 F#5:2 A5 | G5:5 -' }),
        { i: 'clarinet', n: 'Bb4:3 G4:3 | A4:3 Bb4:3 | G4:6 | G4:3 F#4:3 | Bb4:3 C5:3 | G4:3 Bb4:3 | C5:3 A4:3 | Bb4:5 -', v: 0.45, lay: 'day' },
        oneToll, ...ferryBed,
      ],
    },
    // Her bargain: the Parade's march, rocking in the bottom of the boat.
    owed: {
      ...ferry, key: 'D minor', tr: 5, chords: harmony('A', 'waltz', 'minor'),
      parts: [
        ...dayNight({ i: 'bassoon', v: 1.15 }, { i: 'horn', v: 0.9 }, { n: tune(HEARTH_A, 'waltz', 'minor'), oct: -1 }),
        { i: 'tremolo', pat: '[012]:6', lo: 'A3', v: 0.35 }, { i: 'harp', pat: '- 1 2 3 2 1', lo: 'A3', v: 0.4 },
        { i: 'drone', pat: 'r:6', lo: 'D2', v: 0.35 }, twoTolls, { i: 'shaker', d: 'o.....|o..o..', v: 0.55 },
      ],
    },
    B2: {
      ...ferryB,
      parts: [
        ...dayNight({ i: 'fiddle', v: 0.85 }, { i: 'flute', v: 0.8 }, { n: 'G4:2 Bb4 Eb5:3 | D5:2 Eb5 F5:3 | Eb5:2 D5 C5:3 | Bb4:5 - | Eb5:2 G5 Bb5:3 | A5:2 G5 F5:3 | F#5:3 A5:3 | C5:2 D5 F#5:3' }),
        { i: 'strings', pat: '[012]:6', lo: 'G3', v: 0.4, lay: 'day' }, oneToll, ...ferryBed,
      ],
    },
    A3: {
      ...ferryA,
      parts: [
        ...dayNight({ i: 'whistle', v: 0.8 }, { i: 'musicbox', v: 0.9 }, { n: 'D5:2 Bb4 C5:2 Eb5 | D5:2 A4 Bb4:3 | C5:2 Eb5 G5:2 Eb5 | D5:2 Bb4 A4:3 | D5:2 Bb4 C5:2 Eb5 | G5:2 Eb5 F5:3 | Eb5:2 C5 A4:2 C5 | Bb4:5 -' }),
        oneToll, ...ferryBed,
      ],
    },
  },
};

const LIMP = [3, 3, 2];
const fair = { key: 'D harmonic', meter: LIMP, bpm: 132 };
// The Hearthfolk tune again, squeezed into three uneven steps and the wrong sort of minor.
const FAIR_A = {
  n: 'A4:3 F4:3 G4 Bb4 | A4:2 E4 F4:5 | G4:2 E4 D4:3 F4:2 | E4:3 C#4:3 A3:2 | A4:3 F4:3 G4 Bb4 | D5:2 C5 A4:5 | Bb4:2 G4 E4:3 C#4:2 | D4:6 -:2',
  chords: 'Dm:6 Gm:2 | A:3 Dm:5 | Gm:3 Dm:5 | A:8 | Dm:6 Gm:2 | Bb:2 F:6 | Gm:3 A:5 | Dm:8',
};
const FAIR_B = {
  n: 'Bb4:3 D5:3 G5:2 | F5:2 E5 D5:3 A4:2 | G4:2 Bb4 Eb5:3 Bb4:2 | C#5:3 E5:3 A4:2 | Bb4:3 D5:3 G5:2 | A5:2 G5 F5:3 D5:2 | Eb5:2 G4 A4:3 C#5:2 | D5:6 -:2',
  chords: 'Gm:8 | Dm:8 | Eb:8 | A:8 | Gm:8 | Dm:8 | Eb:3 A:5 | Dm:8',
};
const fairBed = [
  { i: 'dulcimer', pat: '0 2 1 0 2 1 3 1', lo: 'A3', v: 0.45 },
  { i: 'bass', pat: 'r:3 f:3 r:2', lo: 'E2', v: 0.75 },
  // By day the stalls are shut. The band only turns up after dark.
  { i: 'wood', d: 'o.....o.', v: 0.5, lay: 'day' },
  { i: 'bodhran', d: 'X.ox.ox.|X.ox.oxo', v: 0.55, lay: 'night' },
  { i: 'tambourine', d: 'x..x..xo', v: 0.5, lay: 'night' },
  { i: 'concertina', pat: '-:1 [12]:2 -:1 [12]:2 [12]:2', lo: 'A3', v: 0.25, lay: 'night', gate: 0.6 },
];
const side2 = {
  mood: 'The night fair: everybody knows this dance, and nobody has it quite right.',
  form: ['open', 'A', 'B', 'A2', 'stalls', 'turn', 'B2'],
  loopFrom: 1,
  sections: {
    open: { ...fair, chords: 'Dm:8 | A:8 | Dm:8 | Eb:3 A:5', parts: fairBed },
    A: { ...fair, chords: FAIR_A.chords, parts: [...dayNight({ i: 'musicbox', oct: 1, v: 0.8 }, { i: 'concertina', v: 1 }, { n: FAIR_A.n }), ...fairBed] },
    B: { ...fair, chords: FAIR_B.chords, parts: [...dayNight({ i: 'clarinet', v: 0.8 }, { i: 'fiddle', v: 1 }, { n: FAIR_B.n }), ...fairBed] },
    A2: {
      ...fair, chords: FAIR_A.chords,
      parts: [
        ...dayNight({ i: 'flute', v: 0.8 }, { i: 'fiddle', v: 1 }, { n: FAIR_A.n }),
        { i: 'musicbox', n: late(FAIR_A.n, 8), oct: 1, v: 0.35 }, ...fairBed,
      ],
    },
    stalls: {
      ...fair, key: 'D major', chords: 'D:8 | G:8 | D:8 | A:8 | Bm:8 | G:8 | Eb:3 A:5 | D:8',
      parts: [
        ...dayNight({ i: 'celesta', v: 0.8 }, { i: 'whistle', v: 0.95 }, { n: 'F#5:2 E5 D5:3 A4:2 | B4:2 D5 G5:5 | F#5:2 G5 A5:3 F#5:2 | E5:3 C#5:3 A4:2 | D5:2 C#5 B4:3 F#5:2 | G5:2 F#5 D5:3 B4:2 | Bb4:2 G4 A4:3 C#5:2 | D5:6 -:2' }),
        ...fairBed,
      ],
    },
    // The other customers join in. They keep better time.
    turn: {
      key: 'D minor', meter: FOUR, bpm: 132, chords: harmony('A', 'straight', 'minor'),
      parts: [
        ...dayNight({ i: 'horn', v: 0.8 }, { i: 'brass', v: 1 }, { n: marchA }),
        { i: 'dulcimer', pat: '0 2 1 0 2 1 3 1', lo: 'A3', v: 0.45 }, { i: 'bass', pat: 'r:4 r:4', lo: 'E2', v: 0.75 },
        { i: 'drag', d: 'x..ox.oo', v: 0.5 }, { i: 'wardrum', d: 'x...x...', v: 0.4, lay: 'night' },
      ],
    },
    B2: {
      ...fair, chords: FAIR_B.chords,
      parts: [
        ...dayNight({ i: 'celesta', v: 0.8 }, { i: 'fiddle', v: 1 }, { n: FAIR_B.n }),
        ...dayNight({ i: 'clarinet', v: 0.45 }, { i: 'horn', v: 0.6 }, { n: 'G4:6 Bb4:2 | A4:8 | G4:6 Bb4:2 | A4:8 | G4:6 Bb4:2 | A4:8 | Bb4:3 A4:5 | F4:6 -:2' }),
        ...fairBed,
      ],
    },
  },
};

const brawl = { ...fair, bpm: 148 };
const brawlBed = [
  { i: 'spiccato', pat: '0 0 1 2 0 1 3 1', lo: 'D3', v: 0.7 }, { i: 'bass', pat: 'r r:2 r r:2 r r', lo: 'E2', v: 0.8 },
  { i: 'wardrum', d: 'X..x..x.', v: 0.5 }, { i: 'snare', d: 'x.ox.oxo', v: 0.45 }, { i: 'tambourine', d: 'x..x..xo', v: 0.5 },
];
const side2_broken = {
  mood: 'The truce is off: the same dance with the tables going over.',
  form: ['crack', 'march', 'B', 'A', 'B'],
  loopFrom: 1,
  sections: {
    crack: { ...brawl, chords: 'Eb:8 | Eb:8 | A:8 | A7:8', parts: [{ i: 'brass', pat: '[012]:3 [012]:3 [012]:2', lo: 'G3', v: 0.9, gate: 0.6 }, crash, { i: 'bell', n: 'Eb4:8 | -:8 | A3:8 | -:8', v: 0.6 }, ...brawlBed] },
    march: {
      key: 'D minor', meter: FOUR, bpm: 148, chords: broadHarmony('A', 'minor'),
      parts: [
        { i: 'brass', n: broadTune(HEARTH_A, 'minor'), v: 1.2 }, { i: 'trumpet', n: broadTune(HEARTH_A, 'minor'), v: 0.5 },
        { i: 'dulcimer', pat: '0 2 1 0 2 1 3 1', lo: 'A3', v: 0.5 }, { i: 'strings', pat: '[012]:8', lo: 'A3', v: 0.4 }, ...bossBed,
      ],
    },
    B: {
      ...brawl, chords: FAIR_B.chords,
      parts: [{ i: 'fiddle', n: FAIR_B.n, v: 1.15 }, { i: 'trumpet', n: FAIR_B.n, v: 0.55 }, { i: 'strings', pat: '[012]:8', lo: 'A3', v: 0.35 }, crash, ...brawlBed],
    },
    A: {
      ...brawl, chords: FAIR_A.chords,
      parts: [{ i: 'concertina', n: FAIR_A.n, oct: 1, v: 0.9 }, { i: 'horn', n: FAIR_A.n, v: 0.9 }, { i: 'chip', n: late(FAIR_A.n, 8), oct: 1, v: 0.35 }, crash, ...brawlBed],
    },
  },
};

const quarry = { key: 'D minor', meter: FOUR, bpm: 66 };
// 1: played the first time. 0: missing, and played on its own the second time. x: never played at all.
export const QUARRY_MASK = '1110 100 0011 10 1100 110 0110 x';
const strokes = [
  { i: 'chisel', d: 'x...x.x.|........|x..x....|........', v: 0.8, lay: 'day' },
  { i: 'chisel', d: 'o.......|........|........|........', v: 0.8, lay: 'night' },
  { i: 'wind', d: 'x.......|........', v: 0.6 },
  { i: 'drone', pat: 'r:8', lo: 'D2', v: 0.4 },
];
const side3 = {
  mood: 'The quiet quarry: a tune with pieces cut out of it. The pieces turn up later, without the tune.',
  form: ['open', 'cut', 'face', 'chips'],
  loopFrom: 1,
  sections: {
    open: { ...quarry, chords: 'Dm:8 | Dm:8', parts: strokes },
    cut: {
      ...quarry, chords: harmony('A', 'straight', 'minor'),
      parts: [
        ...dayNight({ i: 'dulcimer', v: 1.3 }, { i: 'celesta', v: 1.1, oct: 1 }, { n: broken(HEARTH_A, 'straight', 'minor', QUARRY_MASK) }),
        { i: 'strings', pat: '[02]:8', lo: 'F3', v: 0.3 }, ...strokes,
      ],
    },
    face: {
      ...quarry, chords: 'Bb:8 | F:8 | Gm:8 | Dm:8 | Bb:8 | C:8 | A:8 | A:8',
      parts: [
        ...dayNight({ i: 'horn', v: 0.85 }, { i: 'choir', v: 0.8 }, { n: 'D5:6 -:2 | C5:4 A4:4 | -:8 | F4:6 -:2 | D5:4 F5:4 | E5:4 -:4 | -:4 C#5:4 | A4:8' }),
        { i: 'strings', pat: '[012]:8', lo: 'F3', v: 0.4 }, { i: 'harp', pat: 'r:2 1:2 2:4', lo: 'F3', v: 0.4 }, ...strokes,
      ],
    },
    chips: {
      ...quarry, chords: harmony('A', 'straight', 'minor'),
      parts: [
        ...dayNight({ i: 'fiddle', v: 0.8 }, { i: 'flute', v: 0.8 }, { n: broken(HEARTH_A, 'straight', 'minor', QUARRY_MASK, true) }),
        { i: 'strings', pat: '[02]:8', lo: 'F3', v: 0.3 }, ...strokes,
      ],
    },
  },
};

const revelation = {
  mood: 'You had the tune the wrong way round. Plays once, then the scene goes on.',
  loop: false,
  form: ['turn'],
  sections: {
    turn: {
      // One bar as you remember it, the same bar as it was, and no answer. Quiet: nobody explains.
      key: 'D minor', meter: FOUR, bpm: 74, bpmEnd: 62, chords: 'D:4 G:4 | Dm:4 Gm:4 | A:8',
      parts: [
        { i: 'musicbox', n: `${tune(HEARTH_A, 'straight', 'major', [0, 1])} | -:8 | -:8`, oct: 1 },
        { i: 'horn', n: `-:8 | ${tune(HEARTH_A, 'straight', 'minor', [0, 1])} | A4:6 -:2` },
        { i: 'bell', n: 'D4:8 | D3:8 | A3:8', v: 0.8 }, { i: 'wardrum', d: '........|o.......|........', v: 0.6 },
        { i: 'tremolo', pat: '-:8 | [012]:4 [012]:4 | [012]:6 -:2', lo: 'D3', v: 0.45 }, { i: 'choir', pat: '-:8 | [12]:4 [12]:4 | [12]:6 -:2', lo: 'A3', v: 0.4 },
        { i: 'drone', pat: '-:8 | r:8 | r:6 -:2', lo: 'D2', v: 0.7 },
      ],
    },
  },
};

export const TRACKS = {
  title, questionnaire, briefing, camp, map1, map2, map3, battle, battle_boss, finale, king,
  victory, defeat, liberation, story_quiet, story_tense, story_march, story_grief,
  ending_hearth, ending_crown, ending_ashes,
  side1, side2, side2_broken, side3, revelation,
};

/** Other names other departments use for the same music. */
export const ALIASES = {
  boss: 'battle_boss', dialogue: 'story_quiet',
  hearth: 'story_quiet', dread: 'story_tense', march: 'story_march', grief: 'story_grief', resolve: 'briefing',
};
