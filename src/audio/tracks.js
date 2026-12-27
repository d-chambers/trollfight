// The score, as data: original music for a small orchestra. The notation is described at the top of
// theory.js, the pieces in docs/AUDIO.md. One motif runs through it, a held note, a drop of a fifth
// and a step back up (`A4:3 D4:1 F4:2`), in minor for the war and in major for our own land.
// Layers: `lay: 'day' | 'night'` on map tracks, `i1` to `i3` for intensity.

const FOUR = [4, 4];
const THREE = [2, 2, 2];

const day = (...parts) => parts.map((p) => ({ ...p, lay: 'day' }));
const night = (...parts) => parts.map((p) => ({ ...p, lay: 'night' }));

// ---- Accompaniment shared between pieces ------------------------------------------------

const violas = (v = 0.5, lo = 'F3', extra) => ({ i: 'violas', pat: '[012]:8', lo, v, ...extra });
const lowStrings = (v = 0.6, extra) => [
  { i: 'celli', pat: 'r:8', lo: 'C2', oct: 1, v: v * 0.7, ...extra },
  { i: 'basses', pat: 'r:8', lo: 'E1', v, ...extra },
];
const harp = (v = 0.5, lo = 'A3', extra) => ({ i: 'harp', pat: '0 1 2 3 4 3 2 1', lo, v, ...extra });
const crash = (v = 0.5, extra) => ({ i: 'crash', d: 'x.......|........|........|........|........|........|........|........', v, ...extra });
const double = (i, n, v, oct = 0, extra) => ({ i, n, v, oct, ...extra });

// ---- Title ------------------------------------------------------------------------------

const RAVEN = {
  n: 'A4:3 D4:1 F4:2 E4:2 | G4:3 F4:1 C5:4 | Bb4:3 A4:1 G4:2 D4:2 | E4:3 C#4:1 A4:4 | D5:3 A4:1 C5:2 Bb4:2 | A4:3 G4:1 F4:4 | G4:3 Bb4:1 A4:2 E4:2 | D4:8',
  chords: 'Dm:8 | C/E:8 | Gm:8 | A:8 | Dm:4 F:4 | F/A:8 | Gm:4 A:4 | Dm:8',
};
const DAWN = {
  n: 'A4:3 D4:1 F#4:2 E4:2 | G4:3 F#4:1 B4:4 | B4:3 A4:1 G4:2 E4:2 | E4:4 A4:4 | D5:3 A4:1 B4:2 D5:2 | D5:3 C#5:1 B4:4 | E5:3 B4:1 C#5:2 A4:2 | D5:8',
  chords: 'D:8 | G:8 | Em:8 | A:8 | D:4 Bm:4 | G:8 | Em:4 A7:4 | D:8',
};
const ravenCounter = 'D3:4 A3:4 | G3:4 E3:4 | D3:4 G3:4 | A3:4 E3:4 | F3:4 A3:4 | A3:4 C4:4 | Bb3:4 C#4:4 | D4:8';

const title = {
  mood: 'A chronicle opens: solo horn, full strings, a broad major close.',
  form: ['open', 'A', 'A2', 'B', 'dawn', 'close'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'D minor', meter: FOUR, bpm: 84, chords: 'Dm:8 | Bb/D:8 | Gm/D:8 | A:8',
      parts: [
        { i: 'tubular', n: 'D4:8 | -:8 | D4:8 | -:8', v: 0.5 },
        { i: 'tremolo', pat: '[012]:8', lo: 'D3', v: 0.7, cresc: [0.3, 1.1] },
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
        { i: 'trombones', pat: '[012]:8', lo: 'A2', v: 0.35, cresc: [0.6, 1.2] },
        { i: 'timpani', pat: 'r:4 r:4 | r:4 r:2 r r', lo: 'D2', v: 0.5 },
        { i: 'snare', d: 'x..xx...x.......|x..xx...x.x.xxxx', v: 0.3, cresc: [0.5, 1.2] }, crash(0.45),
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
        { i: 'celli', n: 'D3:4 F#3:4 | G3:4 D3:4 | E3:4 G3:4 | A3:4 C#4:4 | A3:4 B3:4 | G3:4 D3:4 | E3:4 G3:4 | F#3:8', v: 0.7 },
        violas(0.6), { i: 'trombones', pat: '[012]:4 [012]:4', lo: 'A2', v: 0.42 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
        { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:4 r:4 | r:4 r:2 r r', lo: 'D2', v: 0.55 },
        { i: 'snare', d: 'X..xx.x.x..xx.x.|X..xx.x.x.x.xxxx', v: 0.36 }, crash(0.55),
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
const softChoir = { i: 'choir', pat: '[012]:6', lo: 'E3', v: 0.36 };
const cards = { key: 'A minor', meter: THREE, bpm: 72 };
const CARDS_A = 'E5:4 C5:2 | A4:3 B4:1 C5:2 | F5:4 D5:2 | B4:6 | E5:4 A5:2 | F5:3 D5:1 Bb4:2 | C5:4 A4:2 | G#4:6';
const CARDS_A_CHORDS = 'Am:6 | Fmaj7:6 | Dm:6 | E:6 | Am:6 | Bb:6 | F/A:6 | E7:6';
const questionnaire = {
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
        { i: 'violas', pat: '[012]:6', lo: 'G3', v: 0.42 }, ...cardsBed,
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

const CAMP_A = 'B4:3 A4:1 G4:2 D5:2 | B4:3 C5:1 B4:4 | E5:3 D5:1 B4:2 G4:2 | A4:6 D4:2 | G4:2 B4:2 E5:3 D5:1 | C5:2 E5:2 G5:4 | E5:2 C5:2 A4:2 F#4:2 | G4:6 -:2';
const CAMP_A_CHORDS = 'G:8 | Em:8 | C:4 G/B:4 | D:8 | Em:8 | C:8 | Am:4 D7:4 | G:8';
const campWalk = [
  { i: 'pizz', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'G2', v: 0.6 },
  { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.45, gate: 0.7 },
];
const camp = {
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

// ---- March for our own land -------------------------------------------------------------

const MARCH_A = 'C5:3 F4:1 A4:2 G4:2 | Bb4:3 A4:1 D5:4 | C5:3 Bb4:1 A4:2 F4:2 | G4:6 C4:2 | C5:3 F4:1 A4:2 C5:2 | D5:3 C5:1 Bb4:2 G4:2 | A4:3 F4:1 G4:2 E4:2 | F4:6 -:2';
const MARCH_A_CHORDS = 'F:8 | Bb:8 | F/A:8 | C:8 | F:4 Dm:4 | Bb:4 Gm:4 | F/C:4 C7:4 | F:8';
const MARCH_COUNTER = 'A3:4 C4:4 | D4:4 F4:4 | F4:4 C4:2 D4:2 | E4:4 G4:4 | F4:4 F4:4 | F4:2 E4:2 D4:4 | C4:4 Bb3:4 | A3:6 -:2';
const MARCH_B = 'D5:4 F5:3 E5:1 | D5:2 Bb4:2 G4:4 | E5:4 G5:3 F5:1 | F5:2 C5:2 A4:4 | D5:3 C5:1 Bb4:2 D5:2 | G4:4 Bb4:4 | A4:2 C#5:2 E5:2 G5:2 | G5:4 E5:2 C5:2';
const MARCH_C = 'D5:6 F5:2 | Eb5:3 D5:1 Bb4:4 | C5:4 Eb5:2 G5:2 | F5:8 | D5:6 G5:2 | G5:3 F5:1 D5:4 | Eb5:2 C5:2 A4:2 F4:2 | Bb4:6 -:2';
const MARCH_CALL = 'D5:3 G4:1 Bb4:2 A4:2 | E5:3 A4:1 C5:2 D5:2 | F5:3 Bb4:1 D5:2 C5:2 | E5:3 D5:1 C5:4';
const step = (v = 0.65) => [
  { i: 'basses', pat: 'r:2 -:2 f:2 -:2', lo: 'E1', v, gate: 0.8 },
  { i: 'celli', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'F2', v: v * 0.62, gate: 0.6 },
];
const marchSnare = (v = 0.36, extra) => ({ i: 'snare', d: 'X..xx.x.x..xx.x.|X..xx.x.x.x.xxxx', v, ...extra });
const softTimpani = { i: 'timpani', pat: 'r:4 f:4', lo: 'E2', v: 0.42 };
const nightBed = (lo = 'F3') => night(
  { i: 'violas', pat: '[012]:8', lo, v: 0.42 }, { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo, v: 0.42 },
  { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.42 }, { i: 'timpani', pat: 'r:8 | -:8', lo: 'E2', v: 0.22 },
);
const map1 = {
  mood: 'Our banners on the road: horns, then trumpets, a hymn in the middle.',
  form: ['open', 'A', 'A2', 'B', 'call', 'hymn', 'call2', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'F major', meter: FOUR, bpm: 100, chords: 'F:8 | F:8 | Bb/F:8 | C:8',
      parts: [
        ...day(marchSnare(0.36, { cresc: [0.5, 1.1] }), { i: 'timpani', pat: 'r:4 f:4', lo: 'E2', v: 0.5 },
          { i: 'horns', n: '-:8 | C4:3 F4:1 A4:4 | -:4 Bb4:3 F4:1 | G4:8', v: 0.7 }),
        ...night({ i: 'horn', n: '-:8 | C4:3 F4:1 A4:4 | -:4 Bb4:3 F4:1 | G4:8', v: 0.8 }), ...nightBed(),
      ],
    },
    A: {
      key: 'F major', meter: FOUR, bpm: 100, chords: MARCH_A_CHORDS,
      parts: [
        ...day(double('horns', MARCH_A, 0.95), violas(0.42), ...step(0.6), marchSnare(0.3), softTimpani),
        ...night(double('clarinet', MARCH_A, 1.05)), ...nightBed(),
      ],
    },
    A2: {
      key: 'F major', meter: FOUR, bpm: 100, chords: MARCH_A_CHORDS,
      parts: [
        ...day(double('trumpets', MARCH_A, 0.8), double('violins', MARCH_A, 0.55, 1), double('trombones', MARCH_COUNTER, 0.6), violas(0.5), ...step(0.65), marchSnare(0.36), softTimpani, crash(0.45)),
        ...night(double('flute', MARCH_A, 0.9, 1), double('horn', MARCH_COUNTER, 0.6)), ...nightBed(),
      ],
    },
    B: {
      key: 'F major', meter: FOUR, bpm: 100, chords: 'Dm:8 | Gm:8 | C:8 | F:8 | Bb:8 | Gm:4 Edim:4 | A7:8 | C7:8',
      parts: [
        ...day(double('violins', MARCH_B, 1.1), { i: 'horns', pat: '[12]:3 [12]:1 [12]:4', lo: 'F3', v: 0.36 }, violas(0.5), ...step(0.6), { i: 'snare', d: '........|....x.xx', v: 0.28 },
          { i: 'timpani', pat: 'r:8 | -:8 | r:8 | -:8 | r:8 | -:8 | r:4 r:4 | r:2 r:2 r r r r', lo: 'E2', v: 0.42 }),
        ...night(double('oboe', MARCH_B, 0.95)), ...nightBed(),
      ],
    },
    call: {
      key: 'F major', meter: FOUR, bpm: 100, chords: 'Gm:8 | Am:8 | Bb:8 | C7:8',
      parts: [
        ...day(double('trumpets', MARCH_CALL, 1.05), double('horns', MARCH_CALL, 0.6, -1), { i: 'trombones', pat: '[012]:3 [012]:1 [012]:4', lo: 'G2', v: 0.4 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 }, violas(0.5), marchSnare(0.36, { cresc: [0.7, 1.2] }), softTimpani),
        ...night(double('horn', MARCH_CALL, 0.9)), ...nightBed(),
      ],
    },
    hymn: {
      key: 'Bb major', meter: FOUR, bpm: 100, chords: 'Bb:8 | Eb:4 Bb/D:4 | Cm:8 | F:8 | Gm:8 | Eb:4 Bb/D:4 | Cm7:4 F7:4 | Bb:8',
      parts: [
        ...day(double('violins', MARCH_C, 0.9), double('horns', MARCH_C, 0.5, -1),
          { i: 'celli', n: 'Bb2:8 | G3:4 F3:4 | Eb3:4 G3:4 | A3:4 C4:4 | Bb3:8 | Bb3:4 F3:4 | G3:4 Eb3:4 | D3:6 -:2', v: 0.62 },
          violas(0.55), { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.6 }, harp(0.42, 'F3'), { i: 'snare', d: '........|........|........|....xxxx', v: 0.18 }),
        ...night(double('violins', MARCH_C, 0.62), double('clarinet', MARCH_C, 0.4, -1)), ...nightBed(),
      ],
    },
    call2: {
      key: 'F major', meter: FOUR, bpm: 100, chords: 'Gm:8 | Am:8 | Bb:8 | C7:8',
      parts: [
        ...day(double('trumpets', MARCH_CALL, 1), double('violins', MARCH_CALL, 0.7, 1), { i: 'trombones', pat: '[012]:3 [012]:1 [012]:4', lo: 'G2', v: 0.52 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
          marchSnare(0.4, { cresc: [0.7, 1.2] }), { i: 'timpani', pat: 'r:4 r:4 | r:4 r:4 | r:4 r:4 | r:2 r:2 r r r r', lo: 'E2', v: 0.5 }, { i: 'swell', d: '........|........|........|...x....', v: 0.7 }),
        ...night(double('horn', MARCH_CALL, 0.9)), ...nightBed(),
      ],
    },
    A3: {
      key: 'F major', meter: FOUR, bpm: 100, chords: MARCH_A_CHORDS,
      parts: [
        ...day(double('trumpets', MARCH_A, 0.85), double('violins', MARCH_A, 0.8, 1), double('horns', MARCH_COUNTER, 0.75), double('celli', MARCH_COUNTER, 0.6), { i: 'trombones', pat: '[012]:4 [012]:4', lo: 'A2', v: 0.42 }, { i: 'tuba', pat: 'r:2 -:2 f:2 -:2', lo: 'E1', v: 0.55 },
          violas(0.5), ...step(0.6), marchSnare(0.42), { ...softTimpani, v: 0.55 }, crash(0.55)),
        ...night(double('oboe', MARCH_A, 0.85), double('horn', MARCH_COUNTER, 0.6)), ...nightBed(),
      ],
    },
  },
};

// ---- The second, more pressing march ----------------------------------------------------

const DRIVE_A = 'G4:3 C4:1 Eb4:2 D4:2 | G4:3 Ab4:1 G4:4 | C5:3 Bb4:1 Ab4:2 Eb4:2 | D4:4 G4:4 | G4:3 C4:1 Eb4:2 G4:2 | Ab4:3 G4:1 F4:2 C5:2 | Db5:3 C5:1 B4:2 G4:2 | C5:6 -:2';
const DRIVE_A_CHORDS = 'Cm:8 | Cm:8 | Ab:8 | G:8 | Cm:8 | Fm:8 | Db:4 G7:4 | Cm:8';
const DRIVE_HIGH = 'Eb5:6 D5:2 | Eb5:4 G5:4 | Eb5:4 C5:4 | B4:4 D5:4 | C5:4 Eb5:4 | F5:4 Ab5:4 | F5:4 D5:4 | Eb5:6 -:2';
const DRIVE_B = 'Bb4:2 Eb5:3 D5:1 Bb4:2 | F5:3 Eb5:1 D5:4 | Eb5:2 C5:2 G5:4 | D5:3 C5:1 Bb4:4 | C5:2 Ab4:2 Eb5:4 | Eb5:3 D5:1 Bb4:4 | Ab4:2 C5:2 F5:2 Eb5:2 | D5:4 B4:2 G4:2';
const DRIVE_C = 'F5 Ab5 G5 F5 C5:4 | F5 Ab5 G5 F5 Db5:4 | G5 Bb5 Ab5 G5 Eb5:4 | G5 Eb5 D5 C5 G4:4 | F5:2 Db5:2 Ab4:4 | F5:2 Db5:2 Bb4:4 | B4:2 D5:2 F5:2 G5:2 | G5:2 Ab5:2 F5:2 D5:2';
const DRIVE_D = 'C5:6 D5:2 | Eb5:4 C5:4 | F5:3 Eb5:1 C5:4 | B4:8 | G4:6 C5:2 | Eb5:4 Ab5:4 | F5:3 Eb5:1 Db5:4 | D5:4 B4:4';
const gallop = (v = 0.6) => [
  { i: 'spiccato', pat: 'r r:.5 r:.5 1 r r r:.5 r:.5 2 1', lo: 'C3', v: v * 0.8 },
  { i: 'basses', pat: 'r:2 r:2 r:2 f:2', lo: 'E1', v, gate: 0.7 },
];
const driveSnare = (v = 0.36, extra) => ({ i: 'snare', d: 'X.xxx.x.X.xxx.x.|X.xxx.x.X.x.xxxx', v, ...extra });
const driveTimpani = { i: 'timpani', pat: 'r:3 r r:2 f:2', lo: 'E2', v: 0.46 };
const map2 = {
  mood: 'A forced march under a bad sky.',
  form: ['open', 'A', 'A2', 'B', 'C', 'D', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: 'Cm:8 | Cm:8 | Ab/C:8 | G:8',
      parts: [
        ...day(...gallop(0.6), driveSnare(0.32, { cresc: [0.4, 1.1] }), driveTimpani, { i: 'trombones', n: '-:8 | G3:3 C3:1 Eb3:4 | -:8 | D3:3 G3:1 B3:4', v: 0.7 }),
        ...night({ i: 'spiccato', pat: 'r:2 1 r:2 r 2 1', lo: 'C3', v: 0.4 }), ...nightBed(),
      ],
    },
    A: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: DRIVE_A_CHORDS,
      parts: [
        ...day(double('horns', DRIVE_A, 0.95), violas(0.42, 'G3'), ...gallop(0.55), driveSnare(0.28), driveTimpani),
        ...night(double('bassoon', DRIVE_A, 1), { i: 'spiccato', pat: 'r:2 1 r:2 r 2 1', lo: 'C3', v: 0.34 }), ...nightBed('G3'),
      ],
    },
    A2: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: DRIVE_A_CHORDS,
      parts: [
        ...day(double('trumpets', DRIVE_A, 0.75), double('trombones', DRIVE_A, 0.6, -1), double('violins', DRIVE_HIGH, 0.7), violas(0.45, 'G3'), ...gallop(0.6), driveSnare(0.36), driveTimpani, crash(0.45)),
        ...night(double('horn', DRIVE_A, 0.95), double('flute', DRIVE_HIGH, 0.45), { i: 'spiccato', pat: 'r:2 1 r:2 r 2 1', lo: 'C3', v: 0.34 }), ...nightBed('G3'),
      ],
    },
    B: {
      key: 'Eb major', meter: FOUR, bpm: 120, chords: 'Eb:8 | Bb/D:8 | Cm:8 | Gm:8 | Ab:8 | Eb/G:8 | Fm:8 | G:8',
      parts: [
        ...day(double('trumpets', DRIVE_B, 0.92), double('violins', DRIVE_B, 0.65), { i: 'horns', pat: '[012]:4 [012]:4', lo: 'G3', v: 0.34 }, violas(0.5), ...gallop(0.55), driveSnare(0.32), driveTimpani, crash(0.4)),
        ...night(double('oboe', DRIVE_B, 0.9)), ...nightBed(),
      ],
    },
    C: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: 'Fm:8 | Db:8 | Eb:8 | Cm:8 | Db:8 | Bbm:8 | G7:8 | G7:8',
      parts: [
        ...day(double('violins', DRIVE_C, 0.95), { i: 'horns', pat: '[12]:8', lo: 'F3', v: 0.45, cresc: [0.7, 1.3] }, { i: 'trombones', pat: '-:4 [012] [012]:3', lo: 'A2', v: 0.42 }, { i: 'tremolo', pat: '[012]:8', lo: 'F3', v: 0.5 },
          { i: 'basses', pat: 'r:2 r:2 r:2 f:2', lo: 'E1', v: 0.6, gate: 0.7 }, { i: 'snare', d: 'x.......x.......|x.......x.x.xxxx', v: 0.32 },
          { i: 'timpani', pat: 'r:8 | r:8 | r:8 | r:8 | r:8 | r:8 | r:4 r:4 | r:2 r:2 r r r r', lo: 'E2', v: 0.46 }),
        ...night(double('flute', DRIVE_C, 0.75), double('clarinet', DRIVE_C, 0.6, -1)), ...nightBed(),
      ],
    },
    D: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: 'Cm:8 | Ab:8 | Fm:8 | G:8 | Cm:8 | Ab:8 | Db:8 | G7:8',
      parts: [
        ...day(double('oboe', DRIVE_D, 1.1), { i: 'tremolo', pat: '[012]:8', lo: 'G3', v: 0.4, cresc: [0.7, 1.4] }, ...lowStrings(0.55), harp(0.4, 'G3'),
          { i: 'horns', n: '-:8 | -:8 | -:8 | -:4 G3:3 D4:1 | -:8 | -:8 | -:8 | G4:4 F4:4', v: 0.55 },
          { i: 'snare', d: '................|................|................|........x...x.x.|................|................|x...x...x...x...|x.x.x.x.xxxxxxxx', v: 0.24, cresc: [0.6, 1.3] },
          { i: 'swell', d: '........|........|........|........|........|........|........|..x.....', v: 0.7 }),
        ...night(double('clarinet', DRIVE_D, 0.95)), ...nightBed('G3'),
      ],
    },
    A3: {
      key: 'C minor', meter: FOUR, bpm: 120, chords: DRIVE_A_CHORDS,
      parts: [
        ...day(double('trumpets', DRIVE_A, 0.85), double('horns', DRIVE_A, 0.6), double('violins', DRIVE_HIGH, 0.85), { i: 'trombones', pat: '[012]:3 [012] [012]:4', lo: 'G2', v: 0.46 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
          violas(0.45, 'G3'), ...gallop(0.6), driveSnare(0.42), { ...driveTimpani, v: 0.56 }, crash(0.55)),
        ...night(double('horn', DRIVE_A, 0.95), double('violins', DRIVE_HIGH, 0.45), { i: 'spiccato', pat: 'r:2 1 r:2 r 2 1', lo: 'C3', v: 0.36 }), ...nightBed('G3'),
      ],
    },
  },
};

// ---- Battles ----------------------------------------------------------------------------

const CLASH_A = 'B4:2 E5:3 D5:1 B4:2 | G4:3 A4:1 B4:4 | C5:2 E5:2 G5:3 E5:1 | D5:4 A4:2 F#4:2 | B4:2 E5:3 F#5:1 G5:2 | D5:3 C5:1 B4:4 | C5:2 E5:2 F5:3 E5:1 | D#5:4 B4:4';
const CLASH_A_CHORDS = 'Em:8 | Em:8 | C:8 | D:8 | Em:8 | G:8 | Am:4 F:4 | B7:8';
const CLASH_B = 'A4 C5 E5 G5 A5:2 E5:2 | G5 F#5 E5 B4 G4:4 | A4 C5 F5 G5 A5:2 F5:2 | G5 E5 D5 C5 G4:4 | A4 C5 E5 G5 A5:2 C6:2 | B5 G5 F#5 E5 B4:4 | C5 E5 F#5 A5 C6:3 B5 | A5:2 F#5:2 D#5:4';
const rush = (v = 0.55) => [
  { i: 'spiccato', pat: '0 0 2 0 1 0 2 1', lo: 'E3', v },
  { i: 'celli', pat: 'r r R r r r R f', lo: 'E2', v: v * 0.75, gate: 0.6 },
  { i: 'basses', pat: 'r:2 r:2 r:2 r:2', lo: 'E1', v: v * 1.1, gate: 0.6 },
];
const battleDrums = (v = 0.4) => [
  { i: 'snare', d: 'x.x.X.x.x.xxX.x.|x.x.X.x.x.xxXxxx', v: v * 0.85 },
  { i: 'timpani', pat: 'r:3 r r:2 f r', lo: 'E2', v: v * 1.2 },
  { i: 'bassdrum', d: 'x...x...', v: v * 0.8 },
];
const battle = {
  mood: 'Quick strings and short brass. No time to think.',
  form: ['open', 'A', 'B', 'A2', 'C', 'D', 'build', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Em:8 | Em:8 | C:8 | B7:8',
      parts: [...rush(0.55), ...battleDrums(0.36), { i: 'trombones', pat: '[012]:1 -:2 [012]:1 -:4', lo: 'G2', v: 0.7 }, { i: 'trumpets', n: '-:8 | -:4 B4:3 E5:1 | G4:8 | A4:4 D#5:4', v: 0.6 }, crash(0.5)],
    },
    A: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [double('horns', CLASH_A, 0.95, -1), double('violins', CLASH_A, 0.6), { i: 'violas', pat: '[012]:8', lo: 'G3', v: 0.36 }, ...rush(0.5), ...battleDrums(0.34)],
    },
    B: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Am:8 | Em:8 | F:8 | C:8 | Am:8 | Em/B:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'violins', n: CLASH_B, v: 1 }, { i: 'horns', pat: '[012]:1 -:2 [012]:1 -:4', lo: 'E3', v: 0.55 }, { i: 'violas', pat: '[012]:8', lo: 'G3', v: 0.4 },
        ...rush(0.42), ...battleDrums(0.32), crash(0.4),
      ],
    },
    A2: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [
        double('trumpets', CLASH_A, 0.8), double('violins', CLASH_A, 0.55, 1),
        { i: 'trombones', n: 'E3:4 G3:4 | B3:4 G3:4 | E3:4 G3:4 | F#3:4 A3:4 | G3:4 E3:4 | D3:4 G3:4 | A3:4 F3:4 | F#3:4 B3:4', v: 0.62 },
        { i: 'violas', pat: '[012]:8', lo: 'G3', v: 0.36 }, ...rush(0.5), ...battleDrums(0.4), crash(0.5),
      ],
    },
    C: {
      key: 'C minor', meter: FOUR, bpm: 144, chords: 'Cm:8 | Ab:8 | Fm:8 | G:8 | Cm:8 | Ab:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'trombones', n: 'C4:3 G3:1 Eb4:4 | Eb4:3 C4:1 Ab3:4 | F3:2 Ab3:2 C4:2 F4:2 | G4:3 F4:1 D4:4 | C4:3 G3:1 Eb4:2 G4:2 | Ab4:3 G4:1 Eb4:4 | E4:2 F#4:2 A4:2 C5:2 | B4:4 D#4:4', v: 1 },
        { i: 'tremolo', pat: '[012]:8', lo: 'G3', v: 0.55, cresc: [0.7, 1.3] }, { i: 'spiccato', pat: 'r r 1 r r 1 r 2', lo: 'C3', v: 0.55 },
        { i: 'basses', pat: 'r:3 r:3 r:2', lo: 'E1', v: 0.65, gate: 0.6 }, { i: 'tenordrum', d: 'X..x..x.', v: 0.5 },
        { i: 'timpani', pat: 'r:3 r:3 r:2', lo: 'E2', v: 0.45 }, { i: 'snare', d: '................|............x.xx', v: 0.3 },
      ],
    },
    D: {
      key: 'G major', meter: FOUR, bpm: 144, chords: 'G:8 | D/F#:8 | Em:8 | C:8 | G:4 D:4 | Em:8 | C:4 Am:4 | B7:8',
      parts: [
        { i: 'violins', n: 'D5:4 G5:4 | A5:3 G5:1 F#5:4 | G5:2 F#5:2 E5:2 B4:2 | C5:4 E5:4 | D5:2 G5:2 A5:4 | B5:3 A5:1 G5:4 | E5:2 G5:2 C6:3 A5:1 | B5:4 F#5:4', v: 0.9 },
        { i: 'horns', n: 'B3:4 D4:4 | F#4:4 D4:4 | E4:4 G4:4 | G4:4 E4:4 | D4:4 F#4:4 | G4:4 B4:4 | G4:4 E4:4 | D#4:4 F#4:4', v: 0.65 },
        { i: 'violas', pat: '[012]:8', lo: 'G3', v: 0.45 }, ...rush(0.4), ...battleDrums(0.3), crash(0.45),
      ],
    },
    build: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: 'Am:8 | C:8 | F#m7b5:8 | B7:8',
      parts: [
        { i: 'trumpets', n: '-:4 E4:3 A4:1 | -:4 G4:3 C5:1 | -:4 A4:3 C5:1 | B4:2 D#5:2 F#5:4', v: 1.15 },
        { i: 'trombones', pat: '[012]:3 [012]:1 -:4', lo: 'G2', v: 0.5 }, { i: 'tremolo', pat: '[012]:8', lo: 'G3', v: 0.42, cresc: [0.6, 1.3] },
        ...rush(0.4), { i: 'snareroll', d: '........|........|........|x.....x.', v: 0.6 }, { i: 'timpani', pat: 'r r r r r r r r', lo: 'E2', v: 0.42, cresc: [0.6, 1.2] },
      ],
    },
    A3: {
      key: 'E minor', meter: FOUR, bpm: 144, chords: CLASH_A_CHORDS,
      parts: [
        double('trumpets', CLASH_A, 0.85), double('horns', CLASH_A, 0.7, -1), double('violins', CLASH_A, 0.75, 1),
        { i: 'trombones', pat: '[012]:1 -:2 [012]:1 [012]:2 -:2', lo: 'G2', v: 0.55 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 },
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
  { i: 'snare', d: 'x..xx.x.x.x.x.xx', v: v * 0.6 },
];
const battle_boss = {
  mood: 'Low brass, organ and voices: the one who holds the keep.',
  form: ['open', 'A', 'A2', 'B', 'C', 'D', 'A3'],
  loopFrom: 1,
  sections: {
    open: {
      key: 'D harmonic', meter: FOUR, bpm: 126, chords: 'Dm:8 | Eb:8 | Dm:8 | A:8',
      parts: [
        ...grind(0.6), ...bossDrums(0.42), { i: 'gong', d: 'x.......|........|........|........', v: 0.7 },
        { i: 'organ', pat: '[012]:8', lo: 'D3', v: 0.4, cresc: [0.5, 1.1] }, { i: 'trombones', n: 'D3:8 | Eb3:8 | D3:3 A3:1 F3:4 | E3:4 C#3:4', v: 0.75 },
      ],
    },
    A: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [double('horns', DREAD_A, 0.9), double('trombones', DREAD_A, 0.7, -1), { i: 'tremolo', pat: '[012]:8', lo: 'A3', v: 0.4 }, ...grind(0.55), ...bossDrums(0.4)],
    },
    A2: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [
        double('trombones', DREAD_A, 1, -1), double('trumpets', DREAD_A, 0.72), double('choir', DREAD_CHOIR, 0.8),
        { i: 'organ', pat: '[012]:8', lo: 'D3', v: 0.3 }, ...grind(0.55), ...bossDrums(0.45), crash(0.45),
      ],
    },
    B: {
      key: 'G minor', meter: FOUR, bpm: 126, chords: 'Gm:8 | Dm/F:8 | Eb:8 | Bb/D:8 | Cm:8 | Gm:8 | A7:8 | A7:8',
      parts: [
        { i: 'choir', n: 'D5:4 Bb4:4 | A4:4 D5:4 | Eb5:3 D5:1 Bb4:4 | D5:8 | Eb5:4 C5:4 | D5:3 C5:1 Bb4:4 | A4:2 C#5:2 E5:4 | G5:4 E5:2 C#5:2', v: 1 },
        { i: 'violins', pat: '0 1 2 1 0 1 2 1', lo: 'G4', v: 0.42, gate: 0.8 }, { i: 'horns', pat: '[01]:4 [01]:4', lo: 'G3', v: 0.4 },
        { i: 'organ', pat: '[012]:8', lo: 'G3', v: 0.3 }, ...lowStrings(0.7), { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v: 0.45 }, { i: 'snare', d: '........|........|........|x.x.x.xx', v: 0.28 },
      ],
    },
    C: {
      key: 'D harmonic', meter: FOUR, bpm: 126, chords: 'Dm:8 | Bbm:8 | F#m:8 | A7:8 | Dm:8 | Bbm:8 | F#m:8 | A7:8',
      parts: [
        { i: 'trumpets', n: DREAD_C, v: 0.85 }, { i: 'violins', n: DREAD_C, v: 0.55 }, { i: 'trombones', pat: '[012]:3 [012]:3 [012]:2', lo: 'A2', v: 0.5, gate: 0.8 },
        { i: 'tremolo', pat: '[012]:8', lo: 'A3', v: 0.42 }, ...grind(0.52), ...bossDrums(0.42), crash(0.45),
      ],
    },
    D: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: 'Dm:8 | Eb:8 | Dm:8 | Eb:8 | Gm:8 | Eb:8 | Em7b5:8 | A7:8',
      parts: [
        { i: 'bassoon', n: 'A3:4 D4:4 | Bb3:4 G3:4 | A3:4 F4:4 | Eb4:4 Bb3:4 | D4:4 G4:4 | Bb4:4 G4:4 | Bb4:3 A4:1 G4:4 | A4:4 C#5:4', v: 1.15 },
        { i: 'clarinet', n: 'F3:4 A3:4 | G3:4 Eb3:4 | F3:4 A3:4 | G3:8 | Bb3:4 D4:4 | G4:4 Eb4:4 | E4:4 Bb3:4 | C#4:4 E4:4', v: 0.7 },
        { i: 'tremolo', pat: '[012]:8', lo: 'A3', v: 0.36, cresc: [0.6, 1.5] }, ...lowStrings(0.7),
        { i: 'tubular', n: 'D4:8 | -:8 | D4:8 | -:8 | D4:8 | -:8 | -:8 | -:8', v: 0.4 },
        { i: 'timpani', pat: 'r:8 | -:6 r r | r:8 | -:6 r r | r:4 r:4 | r:4 r:4 | r:2 r:2 r:2 r:2 | r r r r r r r r', lo: 'D2', v: 0.45, cresc: [0.7, 1.2] },
        { i: 'swell', d: '........|........|........|........|........|........|........|..x.....', v: 0.8 },
      ],
    },
    A3: {
      key: 'D minor', meter: FOUR, bpm: 126, chords: DREAD_A_CHORDS,
      parts: [
        double('trumpets', DREAD_A, 0.8), double('horns', DREAD_A, 0.6), double('trombones', DREAD_A, 0.8, -1), double('choir', DREAD_CHOIR, 0.85), double('violins', DREAD_CHOIR, 0.5, 1),
        { i: 'organ', pat: '[012]:8', lo: 'D3', v: 0.32 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'D1', v: 0.45 }, ...grind(0.55), ...bossDrums(0.5), crash(0.55),
      ],
    },
  },
};

// ---- Short pieces: a card, a town, a verdict --------------------------------------------

const card = {
  mood: 'A card turns over.', loop: false,
  form: ['turn'],
  sections: {
    turn: {
      key: 'D minor', meter: FOUR, bpm: 96, chords: 'Dm:4 Bb:4 | A5:8',
      parts: [
        { i: 'harp', n: 'D3:.5 F3:.5 A3:.5 D4:.5 F4:.5 A4:.5 D5:.5 F5:.5 Bb3:.5 D4:.5 F4:.5 Bb4:.5 D5:.5 F5:.5 Bb5:.5 D6:.5 | E6:8', v: 0.7 },
        { i: 'celesta', n: 'A5:3 D5:1 F5:4 | E5:8', v: 0.8 }, { i: 'choir', pat: '[012]:4 [012]:4 | [012]:6 -:2', lo: 'A3', v: 0.6, cresc: [0.6, 1.2] },
        { i: 'basses', pat: 'r:4 r:4 | r:6 -:2', lo: 'E1', oct: 1, v: 0.5 }, { i: 'tubular', n: '-:8 | A4:8', v: 0.45 }, { i: 'swell', d: '..x.....|........', v: 0.4 },
      ],
    },
  },
};

const liberation = {
  mood: 'A town opens its gates.', loop: false,
  form: ['gates'],
  sections: {
    gates: {
      key: 'F major', meter: FOUR, bpm: 104, chords: 'F:8 | Bb:4 C:4 | F:8',
      parts: [
        { i: 'trumpets', n: 'C5:3 F4:1 A4:2 C5:2 | D5:3 Bb4:1 E5:3 G5:1 | F5:7 -:1', v: 0.9 },
        { i: 'horns', n: 'F4:4 C4:4 | F4:4 G4:4 | A4:7 -:1', v: 0.7 }, { i: 'trombones', pat: '[012]:4 [012]:4 | [012]:4 [012]:4 | [012]:7 -:1', lo: 'A2', v: 0.5 },
        { i: 'violins', n: '-:8 | -:4 G5 E5 G5 Bb5 | A5:7 -:1', v: 0.6 }, { i: 'basses', pat: 'r:4 r:4 | r:4 r:4 | r:7 -:1', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:4 r:4 | r:2 r:2 r r r r | r:8', lo: 'E2', v: 0.55 }, { i: 'snare', d: 'X..xx.x.x..xx.x.|x.x.x.x.xxxxxxxx|X...............', v: 0.4 },
        { i: 'crash', d: '........|........|x.......', v: 0.6 }, { i: 'tubular', n: '-:8 | -:8 | F4:8', v: 0.4 },
      ],
    },
  },
};

const LAURELS_A = 'D5:4 F5:3 Eb5:1 | D5:2 Bb4:2 G4:4 | G4:2 Bb4:2 Eb5:4 | C5:6 A4:2 | D5:4 F5:4 | G5:3 F5:1 D5:4 | Eb5:3 C5:1 A4:4 | Bb4:6 -:2';
const LAURELS_A_CHORDS = 'Bb:8 | Gm:8 | Eb:8 | F:8 | Dm:8 | Gm:8 | Cm:4 F7:4 | Bb:8';
const victory = {
  mood: 'The keep has fallen: a fanfare, then quiet pride.',
  form: ['fanfare', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    fanfare: {
      key: 'Bb major', meter: FOUR, bpm: 96, chords: 'Bb:8 | Eb:4 Bb/D:4 | Gm:4 Eb:4 | F:8',
      parts: [
        { i: 'trumpets', n: 'F5:3 Bb4:1 D5:2 C5:2 | Eb5:3 D5:1 F5:4 | D5:3 Bb4:1 G5:4 | F5:8', v: 0.9 },
        { i: 'horns', n: 'D4:4 F4:4 | G4:4 F4:4 | Bb4:4 G4:4 | A4:8', v: 0.7 }, { i: 'trombones', pat: '[012]:4 [012]:4', lo: 'Bb2', v: 0.55 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.55 },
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
        { i: 'trombones', pat: '[012]:8', lo: 'Bb2', v: 0.36 }, violas(0.5), ...step(0.5), marchSnare(0.24), { ...softTimpani, v: 0.36 }, crash(0.4),
      ],
    },
  },
};

const defeat = {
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
        { i: 'horn', n: 'G4:3 C4:1 Eb4:4 | Eb4:3 D4:1 C4:4 | F4:4 D4:2 B3:2 | C4:8', v: 1.15 }, { i: 'choir', pat: '[012]:8', lo: 'G3', v: 0.4 },
        violas(0.45, 'G3'), ...lowStrings(0.6), { i: 'bassdrum', d: 'x.......|x.....x.', v: 0.45 }, { i: 'tubular', n: 'C4:8 | -:8 | -:8 | C4:8', v: 0.4 },
      ],
    },
  },
};

// ---- Ending card ------------------------------------------------------------------------

const ending = {
  mood: 'The first page is written. The title theme, at peace.',
  form: ['open', 'A', 'B', 'C', 'A2', 'open'],
  loopFrom: 1,
  sections: {
    open: { key: 'D major', meter: FOUR, bpm: 80, chords: 'D:8 | G/D:8', parts: [harp(0.6, 'A3'), violas(0.5, 'F#3', { cresc: [0.5, 1] }), { i: 'basses', pat: 'r:8', lo: 'D1', v: 0.5 }] },
    A: {
      key: 'D major', meter: FOUR, bpm: 80, chords: DAWN.chords,
      parts: [double('oboe', DAWN.n, 1), violas(0.45), harp(0.45, 'F#3'), ...lowStrings(0.5), { i: 'horn', n: 'F#4:8 | D4:8 | G4:8 | E4:4 C#4:4 | F#4:4 D4:4 | D4:8 | E4:4 G4:4 | F#4:8', v: 0.42 }],
    },
    B: {
      key: 'D major', meter: FOUR, bpm: 80, chords: 'Bm:8 | F#m:8 | G:8 | D/F#:8 | Em:8 | Bm:8 | G:4 E:4 | A7:8',
      parts: [
        { i: 'violins', n: 'F#5:4 D5:4 | C#5:3 B4:1 A4:4 | B4:2 D5:2 G5:4 | F#5:3 E5:1 D5:4 | E5:2 G5:2 B5:4 | F#5:3 E5:1 D5:4 | D5:4 E5:2 G#5:2 | A5:4 E5:4', v: 0.95 },
        { i: 'celli', n: 'B2:4 F#3:4 | A3:4 F#3:4 | G3:4 B3:4 | A3:8 | G3:4 E3:4 | D3:4 F#3:4 | G3:4 B3:4 | C#4:4 A3:4', v: 0.65 },
        violas(0.55), harp(0.42, 'F#3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.55 }, { i: 'horns', pat: '[01]:8', lo: 'A3', v: 0.3, cresc: [0.7, 1.4] },
      ],
    },
    C: {
      key: 'D major', meter: FOUR, bpm: 80, chords: 'G:8 | F#m:8 | Em:8 | A:8 | D/F#:8 | G:8 | Em7:4 A7:4 | D:8',
      parts: [
        { i: 'flute', n: 'B4:6 D5:2 | C#5:4 A4:4 | G4:2 B4:2 E5:4 | C#5:6 E5:2 | D5:2 F#5:2 A5:4 | B5:3 A5:1 G5:4 | E5:4 C#5:4 | D5:8', v: 1 },
        { i: 'clarinet', n: 'D4:8 | F#4:8 | E4:8 | A4:4 E4:4 | F#4:8 | D4:8 | G4:8 | F#4:8', v: 0.6 },
        { i: 'choir', pat: '[012]:8', lo: 'A3', v: 0.32 }, harp(0.5, 'F#3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.5 },
        { i: 'swell', d: '........|........|........|........|........|........|........|...x....', v: 0.45 },
      ],
    },
    A2: {
      key: 'D major', meter: FOUR, bpm: 80, chords: DAWN.chords,
      parts: [
        double('violins', DAWN.n, 0.8, 1), double('horns', DAWN.n, 0.75), { i: 'celli', n: 'D3:4 F#3:4 | G3:4 D3:4 | E3:4 G3:4 | A3:4 C#4:4 | A3:4 B3:4 | G3:4 D3:4 | E3:4 G3:4 | F#3:8', v: 0.7 },
        violas(0.55), harp(0.45, 'F#3'), { i: 'trombones', pat: '[012]:8', lo: 'A2', v: 0.34 }, { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:8 | r:4 r:2 r r', lo: 'D2', v: 0.4 }, crash(0.4),
      ],
    },
  },
};

export const TRACKS = { title, questionnaire, camp, map1, map2, battle, battle_boss, card, liberation, victory, defeat, ending };

/** Other names in use. The second group keeps older content playing until it is rewritten. */
export const ALIASES = {
  world: 'camp', army: 'camp', march: 'map1', march_pressing: 'map2', boss: 'battle_boss', card_drawn: 'card', town_freed: 'liberation', stage_won: 'victory', stage_lost: 'defeat',
  briefing: 'camp', resolve: 'camp', dialogue: 'camp', hearth: 'camp', dread: 'questionnaire', grief: 'questionnaire', revelation: 'card',
  map3: 'map2', side1: 'map1', side2: 'map1', side2_broken: 'map2', side3: 'map2', finale: 'battle_boss', king: 'battle_boss',
  ending_hearth: 'ending', ending_crown: 'ending', ending_ashes: 'ending',
};
