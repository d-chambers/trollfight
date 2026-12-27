// The endings, the credits and the extra stage. The notation is described at the top of ../theory.js.

import { FOUR, THREE, bass, crash, double, harp, lines, lowBass, lowStrings, marchSnare, pad, section, tuba, violas } from './parts.js';
import { CAMP_A, CAMP_A_CHORDS, DAWN, DAWN_CELLI } from './scenes.js';
import { HYMN, HYMN2, HYMN2_BASS, HYMN2_CHORDS, HYMN2_TENOR, HYMN_BASS, HYMN_CHORDS, HYMN_TENOR, MARCH_A, MARCH_A2, MARCH_A2_CHORDS, MARCH_A_CHORDS, SKY_A2, SKY_A2_CHORDS } from './stages.js';

export const ending = {
  mood: 'The first page is written. The title theme, at peace.',
  form: ['open', 'A', 'B', 'C', 'A2', 'lift', 'last', 'open'],
  loopFrom: 1,
  sections: {
    open: { key: 'D major', meter: FOUR, bpm: 80, chords: 'D:8 | G/D:8', parts: [harp(0.6, 'A3'), violas(0.5, 'F#3', { cresc: [0.5, 1] }), { i: 'basses', pat: 'r:8', lo: 'D1', v: 0.5 }] },
    A: {
      key: 'D major', meter: FOUR, bpm: 80, chords: DAWN.chords,
      parts: [double('oboe', DAWN.n, 1.35), violas(0.45), harp(0.45, 'F#3'), ...lowStrings(0.5), { i: 'horn', n: 'F#4:8 | D4:8 | G4:8 | E4:4 C#4:4 | F#4:4 D4:4 | D4:8 | E4:4 G4:4 | F#4:8', v: 0.42 }],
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
        { i: 'choir', pat: '[012]:8', lo: 'A3', led: true, v: 0.32 }, harp(0.5, 'F#3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.5 },
        { i: 'swell', d: '........|........|........|........|........|........|........|...x....', v: 0.45 },
      ],
    },
    A2: {
      key: 'D major', meter: FOUR, bpm: 80, chords: DAWN.chords,
      parts: [
        double('violins', DAWN.n, 0.8, 1), double('horns', DAWN.n, 0.75), { i: 'celli', n: DAWN_CELLI, v: 0.7 },
        violas(0.55), harp(0.45, 'F#3'), { i: 'trombones', pat: '[012]:8', lo: 'A2', led: true, v: 0.34 }, { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.6 },
        { i: 'timpani', pat: 'r:8 | r:4 r:2 r r', lo: 'D2', v: 0.4 }, crash(0.4),
      ],
    },
    // Four bars that climb, and the theme once more a tone higher, with everybody.
    lift: section('D major', FOUR, 80, 'Gm:8 | Bb:8 | C:8 | B7:8', [
      lines('G4:2 Bb4:2 D5:4 | F5:3 D5:1 Bb4:4 | C5:2 E5:2 G5:4 | F#5:4 A5:4', ['violins', 0.85], ['horns', 0.6, -1]), pad('trombones', 8, 'Bb2', 0.42, { cresc: [0.6, 1.2] }), pad('violas', 8, 'F3', 0.5), lowStrings(0.6), harp(0.45, 'F3'),
      { i: 'timproll', n: 'B2:8', from: 3, v: 0.6 }, { i: 'crash', d: '........|........|........|r-------', v: 0.6 }, { i: 'snare', d: '........|........|........|r-------', v: 0.36 },
    ]),
    last: section('D major', FOUR, 80, DAWN.chords, [
      lines(DAWN.n, ['trumpets', 0.75], ['violins', 0.85, 1], ['horns', 0.5, -1]), lines(DAWN_CELLI, ['celli', 0.6], ['trombones', 0.6]), pad('choir', 8, 'F#3', 0.45), pad('violas', 4, 'F#3', 0.5), { i: 'basses', pat: 'r:4 f:2 w:2', lo: 'E1', v: 0.65 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 }, harp(0.4, 'F#3'),
      { i: 'timpani', pat: 'r:4 r:4 | r:4 r:2 r r', lo: 'D2', v: 0.5 }, { i: 'snare', d: 'x..xd.x.x..xd.x.|x..xd.x.x.d.xxxx', v: 0.3 }, crash(0.5), { i: 'tubular', n: 'D4:8 | -:8 | -:8 | -:8 | D4:8 | -:8 | -:8 | D4:8', v: 0.35 },
    ], { tr: 2, bpmEnd: 72 }),
  },
};

// ---- The other endings ------------------------------------------------------------------
// The leader walks away: G major that keeps looking back to E minor.

const ROAD_A = 'B4:3 E4:1 G4:2 F#4:2 | G4:2 C5:2 E5:4 | D5:3 C5:1 B4:4 | A4:6 D4:2 | B4:3 E4:1 G4:2 B4:2 | C5:2 E5:2 A5:4 | G5:3 E5:1 D5:2 A4:2 | B4:8';
const ROAD_A_CHORDS = 'Em:8 | C:8 | G/B:8 | D:8 | Em:8 | Am:8 | C:4 D:4 | G:8';
const ROAD_A_TENOR = 'G3:4 B3:4 | C4:4 G3:4 | G3:4 D4:4 | F#3:4 A3:4 | B3:4 G3:4 | A3:4 C4:4 | E4:4 F#3:4 | G3:8';
const ROAD_B = 'E5:4 G5:4 | D5:3 C5:1 B4:4 | C5:2 E5:2 A5:4 | G5:3 F#5:1 E5:4 | F5:2 A5:2 C6:4 | G5:3 F5*:1 E5:4 | F#5:4 A5:4 | D5:6 C5:2';
const ROAD_B_CHORDS = 'C:8 | G/B:8 | Am:8 | Em:8 | F:8 | C/E:8 | D:8 | D7:8';
const ROAD_B_TENOR = 'G3:4 C4:4 | B3:4 G3:4 | A3:4 C4:4 | B3:4 G3:4 | A3:4 C4:4 | C4:4 G3:4 | A3:4 F#3:4 | A3:8';
const ROAD_C = 'G5:4 Eb5:4 | D5:3 C5:1 Bb4:4 | C5:2 Eb5:2 G5:4 | D5:8 | C5:2 E5:2 A5:4 | G5:4 B4:4 | C5:4 E5:4 | D5:4 F#5:4';
const ROAD_C_CHORDS = 'Eb:8 | Bb/D:8 | Cm:8 | G:8 | Am:8 | Em:8 | Am7:8 | D7:8';
const Q = [FOUR, 76];
export const ending_middle = {
  mood: 'A road at dawn, and nobody to say goodbye to.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('G major', ...Q, 'Em:8 | C/E:8', [harp(0.5, 'G3'), violas(0.45, 'G3', { cresc: [0.5, 1] }), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.45 }]),
    A: section('G major', ...Q, ROAD_A_CHORDS, [lines(ROAD_A, ['clarinet', 1.05]), violas(0.42, 'G3'), harp(0.42, 'G3'), lowStrings(0.45)]),
    B: section('G major', ...Q, ROAD_B_CHORDS, [lines(ROAD_B, ['violins', 0.9]), lines(ROAD_B_TENOR, ['celli', 0.6]), violas(0.48, 'G3'), harp(0.4, 'G3'), { i: 'basses', pat: 'r:6 w:2', lo: 'E1', v: 0.52 }, { i: 'horns', pat: '-:4 [01]:4', lo: 'G3', v: 0.32, led: true }]),
    C: section('G major', ...Q, ROAD_C_CHORDS, [lines(ROAD_C, ['flute', 1]), lines('Bb3:4 G3:4 | F4:4 D4:4 | Eb4:4 C4:4 | B3:4 G3:4 | E4:4 C4:4 | B3:4 G3:4 | A3:4 C4:4 | A3:4 C4:4', ['horn', 0.5]), violas(0.42, 'G3'), harp(0.45, 'G3'), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.45 }]),
    A2: section('G major', ...Q, ROAD_A_CHORDS, [lines(ROAD_A, ['violins', 0.75, 0], ['oboe', 0.6]), lines(ROAD_A_TENOR, ['celli', 0.55], ['horns', 0.4]), violas(0.48, 'G3'), harp(0.42, 'G3'), { i: 'basses', pat: 'r:6 w:2', lo: 'E1', v: 0.52 }, { i: 'timpani', pat: 'r:8 | -:8', lo: 'E2', v: 0.26 }]),
  },
};

// The crown on the wrong head: C minor against A flat minor, bells, a slow tread.
const CROWN_A = 'G4:3 C4:1 Eb4:2 D4:2 | Eb4:3 Ab4:1 B4:4 | C5:3 Ab4:1 F4:4 | G4:4 B4:4 | C5:3 G4:1 Eb5:2 D5:2 | Db5:3 F5:1 Ab4:4 | C5:2 A4:2 F#4:2 D5:2 | B4:4 G4:4';
const CROWN_A_CHORDS = 'Cm:8 | Abm:8 | Fm:8 | G:8 | Cm:8 | Db:8 | D7:8 | G7:8';
const CROWN_A_BASS = 'C3:4 Bb2:4 | Ab2:4 Eb2:4 | F2:4 Ab2:4 | G2:4 B2:4 | C3:4 G2:4 | F2:4 Ab2:4 | F#2:4 A2:4 | G2:8';
const CROWN_B = 'C5:4 Eb5:4 | Bb4:3 Ab4:1 G4:4 | Ab4:2 C5:2 F5:4 | Eb5:3 D5:1 C5:4 | F5:4 Db5:4 | C5:3 Db5*:1 Eb5:4 | D5:4 Ab4:4 | B4:4 D5:4';
const CROWN_B_CHORDS = 'Ab:8 | Eb/G:8 | Fm:8 | Cm:8 | Db:8 | Ab/C:8 | Dm7b5:8 | G7:8';
const cortege = (v = 0.4) => [{ i: 'bassdrum', d: 'X...x...', v }, { i: 'snare', d: 'x..xd...x..xd...|x..xd...x.d.xxxx', v: v * 0.6 }, { i: 'timpani', pat: 'r:4 r:4', lo: 'D2', v }];
const X = [FOUR, 66];
export const ending_bad = {
  mood: 'The bells ring for a new master, and nobody cheers.',
  form: ['open', 'A', 'B', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('C minor', ...X, 'Cm:8 | Abm/Eb:8', [cortege(0.4), { i: 'tubular', n: 'C4:8 | -:8', v: 0.5 }, pad('choir', 8, 'G3', 0.45, { cresc: [0.5, 1] }), lowStrings(0.6)]),
    A: section('C minor', ...X, CROWN_A_CHORDS, [lines(CROWN_A, ['horns', 0.8], ['trombones', 0.75, -1]), bass(CROWN_A_BASS, 0.6), pad('tremolo', 8, 'G3', 0.36), cortege(0.38)]),
    B: section('C minor', ...X, CROWN_B_CHORDS, [lines(CROWN_B, ['choir', 0.95], ['violins', 0.5]), lines('Eb4:4 C4:4 | Bb3:4 Eb4:4 | C4:4 Ab3:4 | G3:4 Eb4:4 | Db4:4 F4:4 | Eb4:4 C4:4 | F4:4 D4:4 | D4:4 F4:4', ['celli', 0.55]), pad('organ', 8, 'G3', 0.26), violas(0.42, 'G3'), harp(0.36, 'G3'), { i: 'basses', pat: 'r:6 w:2', lo: 'E1', v: 0.55 }, { i: 'tubular', n: 'C5:8 | -:8 | C5:8 | -:8 | -:8 | C5:8 | -:8 | -:8', v: 0.3 }, { i: 'timproll', n: 'G2:8', from: 7, v: 0.6 }, { i: 'crash', d: '........|........|........|........|........|........|........|r-------', v: 0.5 }]),
    A2: section('C minor', ...X, CROWN_A_CHORDS, [lines(CROWN_A, ['trumpets', 0.75], ['trombones', 0.85, -1], ['violins', 0.55, 1]), lines('Eb4:8 | Eb4:8 | F4:8 | D4:8 | Eb4:4 G4:4 | F4:8 | F#4:8 | F4:8', ['horns', 0.6], ['choir', 0.6]), bass(CROWN_A_BASS, 0.65), tuba(CROWN_A_BASS, 0.5), pad('organ', 8, 'G3', 0.28), cortege(0.46), crash(0.4), { i: 'tubular', n: 'C5:8 | -:8 | -:8 | G4:8 | C5:8 | -:8 | -:8 | G4:8', v: 0.35 }]),
  },
};

// ---- Credits ----------------------------------------------------------------------------
// The tunes of the war, one after another, on the way home to D major.

const parade = (v = 0.34) => [marchSnare(v), { i: 'timpani', pat: 'r:4 f:4', lo: 'D2', v: v * 1.3 }, { i: 'basses', pat: 'r:2 f:2 r:2 w:2', lo: 'E1', v: 0.6, gate: 0.75 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.42 }];
export const credits = {
  mood: 'Everyone who marched, by name.',
  form: ['open', 'march', 'march2', 'hymn', 'hymn2', 'camp', 'sky', 'turn', 'dawn'],
  loopFrom: 1,
  sections: {
    open: section('D major', FOUR, 104, 'D:8 | Bb:8 | C:8 | A7:8', [lines('D5:3 A4:1 D5:2/3 E5:2/3 F#5:2/3 A5:2 | F5:4 D5:4 | E5:3 C5:1 E5:2/3 F#5:2/3 G5:2/3 E5:2 | A5:4 E5:2 C#5:2', ['trumpets', 0.85], ['horns', 0.6, -1]), pad('trombones', 4, 'A2', 0.5), pad('violas', 8, 'F3', 0.5), parade(0.34), crash(0.55)]),
    march: section('D minor', FOUR, 104, MARCH_A_CHORDS, [lines(MARCH_A, ['horns', 0.9], ['oboe', 0.4]), pad('violas', 4, 'F3', 0.46), { i: 'celli', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'F2', v: 0.4, gate: 0.6 }, parade(0.28)]),
    march2: section('D minor', FOUR, 104, MARCH_A2_CHORDS, [lines(MARCH_A2, ['trumpets', 0.8], ['violins', 0.7, 1]), pad('violas', 4, 'F3', 0.46), pad('trombones', 4, 'A2', 0.42), parade(0.34), crash(0.45)]),
    hymn: section('Bb major', FOUR, 96, HYMN_CHORDS, [lines(HYMN, ['violins', 0.85], ['horns', 0.5, -1]), lines(HYMN_TENOR, ['celli', 0.6]), violas(0.48), harp(0.42, 'F3'), lowBass(HYMN_BASS, 0.55)]),
    hymn2: section('Bb major', FOUR, 96, `${HYMN2_CHORDS} | D7:8`, [lines(`${HYMN2} | A4:4 C5:2 D5:2`, ['violins', 0.8, 0], ['trumpets', 0.5], ['horns', 0.5, -1]), lines(`${HYMN2_TENOR} | F#4:4 D4:4`, ['celli', 0.55], ['trombones', 0.45]), violas(0.5), harp(0.4, 'F3'), lowBass(`${HYMN2_BASS} | D3:4 F#2:4`, 0.6), { i: 'timpani', pat: 'r:8 | r:4 r:4', lo: 'D2', v: 0.4 }, crash(0.35)]),
    camp: section('G major', FOUR, 92, CAMP_A_CHORDS, [lines(CAMP_A, ['oboe', 0.95]), violas(0.42), harp(0.4, 'G3'), { i: 'pizz', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'G2', v: 0.55 }, { i: 'basses', pat: 'r:4 r:4', lo: 'E1', v: 0.45, gate: 0.7 }, { i: 'clarinet', n: '-:8 | -:8 | -:4 D4:4 | F#4:8 | -:8 | -:4 E4:4 | -:8 | D4:8', v: 0.5 }]),
    sky: section('E major', THREE, 160, SKY_A2_CHORDS, [lines(SKY_A2, ['violins', 0.85, 1], ['trumpets', 0.6]), { i: 'spiccato', pat: '0 1 2 1 2 1', lo: 'B3', v: 0.42 }, pad('violas', 6, 'G#3', 0.45), { i: 'horns', pat: '[012]:6', lo: 'G#3', v: 0.4, led: true }, { i: 'basses', pat: 'r:4 w:2', lo: 'E1', v: 0.6 }, { i: 'timpani', pat: 'r:6 | -:6', lo: 'E2', v: 0.36 }]),
    turn: section('D major', FOUR, 88, 'Em:8 | G:8 | Bb:8 | A7:8', [lines('G4:3 E4:1 B4:4 | D5:3 B4:1 G4:4 | D5:2 F5:2 Bb5:4 | A5:4 C#5:4', ['violins', 0.8], ['horns', 0.55, -1]), violas(0.5), harp(0.42, 'G3'), lowStrings(0.58), { i: 'timproll', n: 'A2:8', from: 3, v: 0.6 }, { i: 'crash', d: '........|........|........|r-------', v: 0.6 }, { i: 'snare', d: '........|........|........|r-------', v: 0.36 }]),
    dawn: section('D major', FOUR, 84, DAWN.chords, [lines(DAWN.n, ['trumpets', 0.8], ['violins', 0.85, 1], ['horns', 0.5]), lines(DAWN_CELLI, ['celli', 0.6], ['trombones', 0.55]), pad('choir', 8, 'F#3', 0.42), violas(0.5, 'F#3'), harp(0.4, 'F#3'), parade(0.32), crash(0.5)]),
  },
};

// ---- The extra stage --------------------------------------------------------------------
// D major, light on its feet: piccolo and bassoon two octaves apart, and a straight face in B flat.

const ROMP_A = 'F#5 G5 A5:2 D5:2 F#5:2 | G5 F#5 E5:2 A4:2 C#5:2 | D5 E5 F#5:2 B4:2 D5:2 | G#4:2 B4:2 C#5:4 | F#5 G5 A5:2 D6:2 A5:2 | B5 A5 G5:2 E5:2 G5:2 | F#5:2 A5:2 E5:2 C#5:2 | D5:4 -:4';
const ROMP_A_CHORDS = 'D:8 | Em:4 A:4 | D:4 Bm:4 | E7:4 A:4 | D:8 | G:4 Em:4 | D/A:4 A7:4 | D:8';
const ROMP_B = 'B4:3 D5:1 F#5:4 | C#5:3 B4:1 A4:4 | B4:2 D5:2 G5:4 | F#5:6 D5:2 | E5:2 G5:2 B5:4 | F#5:3 E5:1 D5:4 | G#4:2 B4:2 E5:4 | C#5:4 E5:4';
const ROMP_B_CHORDS = 'Bm:8 | F#m:8 | G:8 | D:8 | Em:8 | Bm:8 | E7:8 | A7:8';
const ROMP_C = 'D5:4 F5:4 | C5:3 Bb4:1 A4:4 | Bb4:2 D5:2 G5:4 | F#5:6 D5:2 | G5:3 F5:1 Eb5:4 | D5:2 F5:2 Bb5:4 | G#5:4 E5:4 | A5:4 C#5:2 E5:2';
const ROMP_C_CHORDS = 'Bb:8 | F/A:8 | Gm:8 | D:8 | Eb:8 | Bb/D:8 | E7:8 | A7:8';
const trot = (v = 0.55) => [{ i: 'pizz', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'A2', v }, { i: 'basses', pat: 'r:2 -:2 f:2 w:2', lo: 'E1', v, gate: 0.6 }, { i: 'wood', d: '..x...x.', v: v * 0.5 }];
const softBeat = (v) => ({ i: 'timpani', pat: 'r:4 f:4', lo: 'E2', v });
const J = [FOUR, 126];
export const bonus = {
  resume: true,
  mood: 'A stage off the map, and in good spirits.',
  form: ['open', 'A', 'B', 'A2', 'C', 'A3'],
  loopFrom: 1,
  sections: {
    open: section('D major', ...J, 'D:8 | A7:8', [trot(0.55), { i: 'snare', d: 'o..od.o.o..od.o.|o..od.o.o.d.oooo', v: 0.3 }]),
    A: section('D major', ...J, ROMP_A_CHORDS, [lines(ROMP_A, ['piccolo', 1, 1], ['bassoon', 0.8, -1]), trot(0.55), { i: 'triangle', d: 'x...x...', v: 0.3 }]),
    B: section('D major', ...J, ROMP_B_CHORDS, [lines(ROMP_B, ['clarinet', 1]), trot(0.5), pad('violas', 8, 'F#3', 0.36), lines('-:8 | -:4 C#4:2 F#4:2 | -:8 | -:4 A4:2 F#4:2 | -:8 | -:4 B4:2 F#4:2 | -:8 | C#4:4 G4:4', ['bassoon', 0.6])]),
    A2: section('D major', ...J, ROMP_A_CHORDS, [lines(ROMP_A, ['violins', 0.75], ['flute', 0.6]), lines('F#4:4 A4:4 | G4:4 E4:4 | F#4:4 D4:4 | D4:4 E4:4 | F#4:4 D4:4 | D4:4 G4:4 | F#4:4 G4:4 | F#4:4 -:4', ['horns', 0.5]), trot(0.55), marchSnare(0.2)]),
    C: section('Bb major', ...J, ROMP_C_CHORDS, [lines(ROMP_C, ['trumpets', 0.75], ['violins', 0.6]), pad('trombones', 4, 'A2', 0.42, { gate: 0.7 }), pad('violas', 4, 'F3', 0.42), { i: 'basses', pat: 'r:2 f:2 r:2 w:2', lo: 'E1', v: 0.6, gate: 0.75 }, marchSnare(0.3), softBeat(0.4), crash(0.35)]),
    A3: section('D major', ...J, ROMP_A_CHORDS, [lines(ROMP_A, ['piccolo', 0.9, 1], ['violins', 0.7], ['bassoon', 0.6, -1]), lines('F#4:4 A4:4 | G4:4 E4:4 | F#4:4 D4:4 | D4:4 E4:4 | F#4:4 D4:4 | D4:4 G4:4 | F#4:4 G4:4 | F#4:4 -:4', ['horns', 0.55]), trot(0.55), marchSnare(0.26), softBeat(0.42), { i: 'glock', n: ROMP_A, oct: 1, v: 0.35 }]),
  },
};
