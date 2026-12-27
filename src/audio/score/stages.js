// Music for the stages, one piece for each kind of land. Every piece has parts for day and for night;
// at night the drums and the heavy brass are silent and solo winds take the tunes.

import { FOUR, THREE, bass, crash, day, lines, lowBass, marchSnare, night, nightBed, pad, section, softTimpani, tuba } from './parts.js';

// ---- March: the war in the open field ----------------------------------------------------
// D minor, a sixteen-bar tune; F major for the strings; a brass bridge through A flat; a hymn in B flat.

export const MARCH_A = 'A4:3 D4:1 F4:2 A4:2 | Bb4:3 A4:1 G4:2 D5:2 | C5:3 Bb4:1 A4:2 C5:2 | D5:3 B4*:1 C#5:2 E5:2 | F5:3 E5:1 D5:2 Bb4:2 | G4:2 Bb4:2 E5:3 D5:1 | C5:3 A4:1 D5:2 F5:2 | E5:3 D5:1 C#5:4';
export const MARCH_A_CHORDS = 'Dm:8 | Gm/D:8 | C:4 F:4 | Bb:4 A:4 | Dm:4 Bb:4 | Gm:4 C7:4 | F:4 Bb:4 | Em7b5:4 A7:4';
const MARCH_A_TENOR = 'D4:4 A3:4 | G3:2 A3:2 Bb3:4 | G3:4 C4:4 | Bb3:2 F3:2 A3:4 | D4:4 F4:2 D4:2 | Bb3:4 G3:2 Bb3:2 | A3:4 F3:4 | G3:4 A3:2 G3:2';
const MARCH_A_BASS = 'D3:2 A2:2 D3:2 F3:2 | D3:2 D3:2 G2:2 Bb2:2 | C3:2 Bb2:2 A2:2 F2:2 | Bb2:4 A2:4 | D3:2 C3:2 Bb2:4 | G2:4 C3:2 Bb2:2 | A2:4 Bb2:4 | G2:4 A2:2 C#3:2';
export const MARCH_A2 = 'A4:3 D4:1 F4:2 A4:2 | D5:3 C5:1 Bb4:2 G4:2 | E5:3 D5:1 C5:2 Bb4:2 | A4:4 F5:4 | D5:3 C5:1 Bb4:2 D5:2 | C5:3 A4:1 G4:2 Bb4:2 | A4:2 F5:2 E5:3 C#5:1 | D5:6 -:2';
export const MARCH_A2_CHORDS = 'Dm:8 | Gm:8 | C7:8 | F:8 | Bb:4 Gm:4 | F/C:4 C#dim7:4 | Dm/A:4 A7:4 | Dm:8';
const MARCH_A2_TENOR = 'F3:4 D3:2 E3:2 | G3:4 Bb3:2 D4:2 | C4:4 G3:4 | C4:2 Bb3:2 A3:2 C4:2 | Bb3:4 D4:4 | C4:4 E4:4 | D4:4 A3:4 | F3:2 G3 A3 D4:4';
const MARCH_A2_BASS = 'D3:2 A2:2 D3:2 F3:2 | G3:2 D3:2 G2:2 Bb2:2 | C3:2 G2:2 C3:2 E3:2 | F3:2 E3:2 D3:2 C3:2 | Bb2:4 G2:4 | C3:4 C#3:4 | A2:4 A2:2 C#3:2 | D3:2 A2:2 D2:4';
const MARCH_B = 'C5:4 F5:3 G5:1 | G5:3 E5:1 C5:4 | D5:2 F5:2 A5:4 | A5:3 G5:1 E5:4 | F5:3 D5:1 Bb4:2 D5:2 | C5:4 F#5:2 A5:2 | Bb5:3 A5:1 G5:2 E5:2 | F5:8';
const MARCH_B_CHORDS = 'F:8 | C/E:8 | Dm:8 | Am/C:8 | Bb:8 | F/A:4 D7:4 | Gm:4 C7:4 | F:8';
const MARCH_B_HORN = 'A3:4 C4:4 | E4:4 G4:4 | F4:4 D4:4 | C4:4 E4:4 | D4:4 F4:4 | F4:4 D4:4 | D4:4 E4:4 | C4:2 D4:2 F4:4';
const MARCH_B_BASS = 'F3:4 C3:2 F2:2 | E3:4 C3:4 | D3:4 A2:2 D3:2 | C3:4 A2:4 | Bb2:4 C3:2 D3:2 | A2:4 D3:4 | G2:4 C3:4 | F2:2 A2:2 C3:2 F3:2';
const MARCH_CALL = 'F4:3 C4:1 Ab4:2/3 Bb4:2/3 C5:2/3 F5:2 | Db5:3 Ab4:1 F4:4 | Bb4:3 F4:1 Db5:2/3 Eb5:2/3 F5:2/3 Ab5:2 | G5:3 Eb5:1 Bb4:4 | C5:3 Ab4:1 Eb5:2/3 F5:2/3 G5:2/3 Ab5:2 | Ab5:3 F5:1 C5:4 | Gb5:3 Eb5:1 C5:2 Eb5:2 | F5:4 A4:2/3 C5:2/3 Eb5:2/3 F5:2';
const MARCH_CALL_CHORDS = 'Fm:8 | Db:8 | Bbm7:8 | Eb7:8 | Ab:8 | Fm:8 | Cm7b5:8 | F7:8';
const MARCH_CALL_BASS = 'F3:4 Eb3:4 | Db3:4 F3:4 | Bb2:4 Ab2:4 | G2:4 Eb3:4 | Ab2:4 C3:4 | F3:4 F2:4 | Gb2:4 Gb3:4 | F3:4 Eb3:4';
export const HYMN = 'D5:6 C5:2 | Bb4:4 D5:4 | G5:4 F5:2 Eb5:2 | D5:8 | Eb5:4 G5:4 | G5:2 E5:2 Bb5:4 | F5:4 D5:4 | C5:6 F4:2';
export const HYMN_CHORDS = 'Bb:8 | Gm:8 | Eb:4 F:4 | Bb/D:8 | Eb:8 | Edim7:8 | Bb/F:8 | F7:8';
export const HYMN_TENOR = 'Bb3:4 F3:4 | G3:4 Bb3:4 | Bb3:4 A3:4 | Bb3:4 F3:2 G3:2 | G3:4 Bb3:4 | Bb3:4 G3:4 | F3:4 Bb3:4 | A3:4 C4:2 Eb4:2';
export const HYMN_BASS = 'Bb2:4 D3:4 | G3:4 D3:4 | Eb3:4 F3:4 | D3:4 Bb2:4 | Eb3:4 G3:4 | E3:8 | F3:8 | F3:4 Eb3:4';
export const HYMN2 = 'D5:6 F5:2 | A5:3 G5:1 F#5:4 | G5:4 Bb5:4 | Bb5:3 G5:1 Eb5:4 | D5:4 G5:2 F5:2 | Eb5:3 C5:1 A4:2 C5:2 | Bb4:8';
export const HYMN2_CHORDS = 'Bb:8 | D7/F#:8 | Gm:8 | Eb:8 | Bb/F:4 Gm:4 | Cm7:4 F7:4 | Bb:8';
export const HYMN2_TENOR = 'D4:4 Bb3:4 | A3:4 C4:4 | D4:4 G3:4 | G3:4 Bb3:4 | Bb3:4 D4:4 | C4:4 Eb4:4 | D4:4 Bb3:4';
export const HYMN2_BASS = 'Bb2:4 D3:4 | F#3:4 D3:4 | G3:4 F3:4 | Eb3:4 G3:4 | F3:4 G3:4 | C3:4 F3:4 | Bb2:4 F2:4';
const tread = { gate: 0.72 };
const callSnare = (v) => ({ i: 'snare', d: 'X..xxxx..xxx|X..xxxx..xxx|X..xxxx..xxx|X..xxxr-----', v });
const bright = (n, ...seats) => day(lines(n, ...seats));
const M = [FOUR, 112];
export const march = {
  resume: true,
  mood: 'The war in the open field: horns, then all the brass, and a hymn in the middle.',
  form: ['open', 'A', 'A2', 'B', 'call', 'hymn', 'hymn2', 'A3', 'A4', 'turn'],
  loopFrom: 1,
  sections: {
    open: section('D minor', ...M, 'Dm:8 | Dm:8 | Bb:8 | A7:8', [
      day(marchSnare(0.36, { cresc: [0.4, 1.1] }), { i: 'timpani', pat: 'r:3 r f:4', lo: 'D2', v: 0.5 }, lowBass('D3:2 -:2 A2:2 -:2 | D3:2 -:2 A2:2 -:2 | Bb2:2 -:2 F2:2 -:2 | A2:2 -:2 A2:2 G2:2', 0.6),
        { i: 'horns', n: '-:8 | A3:3 A3!:1 D4:2/3 E4:2/3 F4:2/3 A4:2 | -:8 | A3:3 A3!:1 E4:2/3 F4:2/3 G4:2/3 A4:2', v: 0.8 }),
      night(lines('-:8 | A3:3 A3:1 D4:2/3 E4:2/3 F4:2/3 A4:2 | -:8 | A3:3 A3:1 E4:2/3 F4:2/3 G4:2/3 A4:2', ['horn', 0.7])), nightBed(),
    ], { level: 1.4 }),
    A: section('D minor', ...M, MARCH_A_CHORDS, [
      bright(MARCH_A, ['horns', 0.95], ['clarinet', 0.5]),
      day(lines(MARCH_A_TENOR, ['bassoon', 0.6]), pad('violas', 2, 'F3', 0.42, { gate: 0.5 }), bass(MARCH_A_BASS, 0.6, tread), marchSnare(0.27), softTimpani),
      night(lines(MARCH_A, ['clarinet', 1]), lines(MARCH_A_TENOR, ['bassoon', 0.5])), nightBed(),
    ]),
    A2: section('D minor', ...M, MARCH_A2_CHORDS, [
      bright(MARCH_A2, ['trumpets', 0.75], ['violins', 0.6, 1]),
      day(lines(MARCH_A2_TENOR, ['trombones', 0.62], ['celli', 0.5]), pad('violas', 4, 'F3', 0.5), lowBass(MARCH_A2_BASS, 0.65, tread), tuba(MARCH_A2_BASS, 0.4, tread), marchSnare(0.34), softTimpani, crash(0.4)),
      night(lines(MARCH_A2, ['oboe', 0.95]), lines(MARCH_A2_TENOR, ['horn', 0.5])), nightBed(),
    ]),
    B: section('F major', ...M, MARCH_B_CHORDS, [
      bright(MARCH_B, ['violins', 1.05]),
      day(lines(MARCH_B_HORN, ['horns', 0.55]), pad('violas', 4, 'F3', 0.5), bass(MARCH_B_BASS, 0.62), { i: 'flute', n: '-:8 | -:4 C6:2/3 B5*:2/3 C6:2/3 G5:2 | -:8 | -:4 E6:2/3 D6:2/3 C6:2/3 A5:2 | -:8 | -:8 | -:8 | -:4 A5:2/3 C6:2/3 F6:2/3 C6:2', v: 0.5 },
        { i: 'snare', d: '................|............d.x.|................|........x..xd.xx', v: 0.26 }, { i: 'timpani', pat: 'r:8 | -:8 | r:8 | -:4 r:4 | r:8 | -:8 | r:4 r:4 | r:2 r:2 r r r r', lo: 'E2', v: 0.42 }),
      night(lines(MARCH_B, ['flute', 1]), lines(MARCH_B_HORN, ['horn', 0.5])), nightBed(),
    ]),
    call: section('Ab major', ...M, MARCH_CALL_CHORDS, [
      bright(MARCH_CALL, ['trumpets', 0.95], ['horns', 0.6, -1]),
      day(pad('trombones', 4, 'Ab2', 0.44, { gate: 0.8 }), { i: 'spiccato', pat: '0:2/3 1:2/3 2:2/3 1:2/3 0:2/3 1:2/3 0:2/3 1:2/3 2:2/3 1:2/3 0:2/3 1:2/3', lo: 'Ab3', v: 0.42 }, bass(MARCH_CALL_BASS, 0.6), tuba(MARCH_CALL_BASS, 0.4), callSnare(0.36), softTimpani,
        { i: 'crash', d: '........|........|........|........|........|........|........|r-------', v: 0.6 }),
      night(lines(MARCH_CALL, ['horn', 0.85, -1])), nightBed('Ab3'),
    ]),
    hymn: section('Bb major', ...M, HYMN_CHORDS, [
      bright(HYMN, ['violins', 0.85], ['horns', 0.55, -1]),
      day(lines(HYMN_TENOR, ['celli', 0.62]), pad('violas', 8, 'F3', 0.5), lowBass(HYMN_BASS, 0.6), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F3', v: 0.42 }, { i: 'snare', d: '........|........|........|....xxxx|........|........|........|r-------', v: 0.18 }),
      night(lines(HYMN, ['violins', 0.55], ['clarinet', 0.5, -1])), nightBed(),
    ]),
    hymn2: section('Bb major', ...M, `${HYMN2_CHORDS} | A7:8`, [
      bright(`${HYMN2} | A4:4 C#5:2 E5:2`, ['violins', 0.85, 0], ['trumpets', 0.55], ['horns', 0.5, -1]),
      day(lines(`${HYMN2_TENOR} | E4:4 C#4:4`, ['celli', 0.6], ['trombones', 0.42]), pad('violas', 4, 'F3', 0.52), lowBass(`${HYMN2_BASS} | A2:4 A2:2 C#3:2`, 0.65), tuba(`${HYMN2_BASS} | A2:4 A2:2 C#3:2`, 0.4), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F3', v: 0.4 },
        { i: 'timpani', pat: 'r:8 | r:4 r:4 | r:8 | r:4 r:4 | r:8 | r:4 r:4 | r:8 | -:8', lo: 'E2', v: 0.42 }, { i: 'timproll', n: 'A2:8', from: 7, v: 0.6 }, { i: 'snare', d: '........|........|........|........|........|........|x..xd.x.x..xd.x.|r-------', v: 0.34 }, crash(0.35)),
      night(lines(`${HYMN2} | A4:4 C#5:2 E5:2`, ['oboe', 0.85]), lines(`${HYMN2_TENOR} | E4:4 C#4:4`, ['horn', 0.5])), nightBed(),
    ]),
    A3: section('D minor', ...M, MARCH_A_CHORDS, [
      bright(MARCH_A, ['trumpets', 0.85], ['violins', 0.72, 1], ['horns', 0.45]),
      day(lines(MARCH_A_TENOR, ['trombones', 0.7], ['celli', 0.5]), pad('violas', 2, 'F3', 0.46, { gate: 0.6 }), lowBass(MARCH_A_BASS, 0.65, tread), tuba(MARCH_A_BASS, 0.5, tread), marchSnare(0.38), { ...softTimpani, v: 0.52 }, crash(0.5),
        { i: 'piccolo', n: '-:8 | -:4 D6:2/3 Eb6*:2/3 D6:2/3 Bb5:2 | -:4 F6:2/3 E6:2/3 D6:2/3 C6:2 | -:8 | -:4 F6:2/3 Eb6*:2/3 D6:2/3 Bb5:2 | -:8 | -:4 D6:2/3 E6:2/3 F6:2/3 D6:2 | -:4 A6:2/3 G6:2/3 E6:2/3 C#6:2', v: 0.5 }),
      night(lines(MARCH_A, ['flute', 0.85, 1], ['bassoon', 0.6, -1]), lines(MARCH_A_TENOR, ['horn', 0.4])), nightBed(),
    ]),
    A4: section('D minor', ...M, MARCH_A2_CHORDS, [
      bright(MARCH_A2, ['trumpets', 0.9], ['violins', 0.8, 1]),
      day(lines(MARCH_A2_TENOR, ['trombones', 0.7], ['horns', 0.62]), pad('violas', 2, 'F3', 0.48, { gate: 0.6 }), bass(MARCH_A2_BASS, 0.62, tread), tuba(MARCH_A2_BASS, 0.5, tread), marchSnare(0.42), { ...softTimpani, v: 0.55 }, crash(0.55), { i: 'glock', n: MARCH_A2, oct: 2, v: 0.35 }),
      night(lines(MARCH_A2, ['oboe', 0.85]), lines(MARCH_A2_TENOR, ['horn', 0.5])), nightBed(),
    ]),
    turn: section('D minor', ...M, 'Dm:8 | Bb:8 | Gm:8 | A7:8', [
      day(lines('F4:3 D4:1 A4:4 | -:8 | G4:3 D4:1 Bb4:4 | -:8', ['trumpets', 0.8], ['horns', 0.6]), lines('-:8 | F3:3 D3:1 Bb3:4 | -:8 | G3:3 E3:1 C#4:4', ['trombones', 0.8]), bass('D3:2 A2:2 F2:2 A2:2 | Bb2:2 A2:2 F2:2 D2:2 | G2:2 A2:2 Bb2:2 D3:2 | C#3:2 B2*:2 A2:4', 0.62, tread), pad('violas', 4, 'F3', 0.48),
        marchSnare(0.36, { cresc: [1.1, 0.7] }), softTimpani),
      night(lines('F4:3 D4:1 A4:4 | -:8 | G4:3 D4:1 Bb4:4 | -:8', ['oboe', 0.7]), lines('-:8 | F4:3 D4:1 Bb4:4 | -:8 | G4:3 E4:1 C#4:4', ['horn', 0.7])), nightBed(),
    ]),
  },
};

// ---- Advance: pressing on under a bad sky -------------------------------------------------
// C minor over galloping strings; the middle is in A flat, then leaps to E major and falls back.

const DRIVE_A = 'G4:3 C4:1 Eb4:2 D4:2 | G4:3 Ab4:1 G4:4 | C5:3 Bb4:1 Ab4:2 Eb4:2 | D4:4 G4:4 | G4:3 C4:1 Eb4:2 G4:2 | Ab4:3 G4:1 F4:2 C5:2 | Db5:3 C5:1 B4:2 G4:2 | C5:6 -:2';
const DRIVE_A_CHORDS = 'Cm:8 | Cm:8 | Ab:8 | G:8 | Cm:8 | Fm:8 | Db:4 G7:4 | Cm:8';
const DRIVE_A_HIGH = 'Eb5:6 D5:2 | Eb5:4 G5:4 | Eb5:4 C5:4 | B4:4 D5:4 | C5:4 Eb5:4 | F5:4 Ab5:4 | F5:4 D5:4 | Eb5:6 -:2';
const DRIVE_A2 = 'G4:3 C4:1 Eb4:2 G4:2 | Ab4:3 G4:1 F4:2 C5:2 | D5:3 C5:1 Bb4:2 Ab4:2 | G4:4 Eb5:4 | Eb5:3 C5:1 Ab4:2 C5:2 | F4:2 Ab4:2 C5:2 A4:2 | G4:2 Eb5:2 D5:3 B4:1 | C5:6 -:2';
const DRIVE_A2_CHORDS = 'Cm:8 | Fm:8 | Bb7:8 | Eb:8 | Ab:8 | Fm:4 D7:4 | Cm/G:4 G7:4 | Cm:8';
const DRIVE_A2_TENOR = 'Eb4:4 C4:4 | C4:4 Ab3:4 | F3:4 Bb3:2 D4:2 | Eb4:4 G3:4 | Ab3:4 Eb4:4 | C4:4 F#3:4 | G3:4 F4:4 | Eb4:3 D4:1 C4:4';
const DRIVE_B = 'Bb4:2 Eb5:3 D5:1 Bb4:2 | F5:3 Eb5:1 D5:4 | Eb5:2 C5:2 G5:4 | D5:3 C5:1 Bb4:4 | C5:2 Ab4:2 Eb5:4 | Eb5:3 D5:1 Bb4:4 | Ab4:2 C5:2 F5:2 Eb5:2 | D5:4 B4:2 G4:2';
const DRIVE_B_CHORDS = 'Eb:8 | Bb/D:8 | Cm:8 | Gm/Bb:8 | Ab:8 | Eb/G:8 | Fm:8 | G7:8';
const DRIVE_C = 'F5 Ab5 G5 F5 C5:4 | F5 Ab5 G5 F5 Db5:4 | G5 Bb5 Ab5 G5 Eb5:4 | G5 Eb5 D5 C5 G4:4 | F5:2 Db5:2 Ab4:4 | F5:2 Db5:2 Bb4:4 | B4:2 D5:2 F5:2 G5:2 | G5:2 Ab5:2 F5:2 D5:2';
const DRIVE_C_CHORDS = 'Fm:8 | Db:8 | Eb:8 | Cm:8 | Db:8 | Bbm:8 | G7:8 | G7:8';
const DRIVE_D = 'C5:4 Eb5:4 | F5:3 Eb5:1 Db5:4 | Eb5:3 Db5:1 Bb4:4 | C5:8 | Ab4:2 C5:2 F5:4 | Ab5:3 F5:1 Db5:4 | F5:2 Db5:2 Eb5:2 G5:2 | Ab5:8';
const DRIVE_D_CHORDS = 'Ab:8 | Db/Ab:8 | Eb/G:8 | Ab:8 | Fm:8 | Db:8 | Bbm:4 Eb:4 | Ab:8';
const DRIVE_D_TENOR = 'Ab3:4 C4:4 | Db4:4 Ab3:4 | G3:4 Bb3:2 Db4:2 | C4:2 Bb3:2 Ab3:2 G3:2 | F3:4 Ab3:4 | Db4:4 F4:4 | Db4:4 Bb3:4 | C4:2 Db4:2 Eb4:4';
const DRIVE_E = 'B4:4 E5:4 | F#5:3 E5:1 D#5:4 | E5:2 C#5:2 G#5:4 | A5:3 G#5:1 E5:4 | C#5:4 F#5:4 | A5:3 F#5:1 D5:4 | D5:2 B4:2 G5:4 | F5:4 D5:2 B4:2';
const DRIVE_E_CHORDS = 'E:8 | B/D#:8 | C#m:8 | A:8 | F#m:8 | D:8 | G:8 | G7:8';
const DRIVE_E_TENOR = 'G#3:4 B3:4 | B3:4 F#3:4 | G#3:4 E4:2 D#4:2 | C#4:4 A3:4 | A3:4 C#4:4 | D4:4 F#4:4 | G4:4 D4:4 | B3:4 F4:4';
const gallop = (v = 0.6) => [
  { i: 'spiccato', pat: 'r r:.5 r:.5 1 r r r:.5 r:.5 2 1', lo: 'C3', v: v * 0.8 },
  { i: 'basses', pat: 'r:2 r:2 f:2 w:2', lo: 'E1', v, gate: 0.7 },
];
const driveSnare = (v = 0.36, extra) => ({ i: 'snare', d: 'X.xxx.x.X.xxd.x.|X.xxx.x.X.xxd.x.|X.xxx.x.X.xxd.x.|X.xxd.x.r-------', v, ...extra });
const driveTimpani = { i: 'timpani', pat: 'r:3 r r:2 f:2', lo: 'E2', v: 0.46 };
const creep = { i: 'spiccato', pat: 'r:2 1 r:2 r 2 1', lo: 'C3', v: 0.34 };
const D = [FOUR, 132];
export const advance = {
  resume: true,
  mood: 'A forced march under a bad sky.',
  form: ['open', 'A', 'A2', 'B', 'C', 'D', 'E', 'A3', 'A4'],
  loopFrom: 1,
  sections: {
    open: section('C minor', ...D, 'Cm:8 | Cm:8 | Ab/C:8 | G:8', [
      day(gallop(0.6), driveSnare(0.32, { cresc: [0.4, 1.1] }), driveTimpani, { i: 'trombones', n: '-:8 | G3:3 C3:1 Eb3:4 | -:8 | D3:3 G3:1 B3:4', v: 0.7 }),
      night(creep, lines('-:8 | G3:3 C3:1 Eb3:4 | -:8 | D3:3 G3:1 B3:4', ['bassoon', 0.7])), nightBed(),
    ], { level: 1.8 }),
    A: section('C minor', ...D, DRIVE_A_CHORDS, [
      bright(DRIVE_A, ['horns', 0.95], ['bassoon', 0.4, -1]),
      day(pad('violas', 8, 'G3', 0.42), gallop(0.55), driveSnare(0.28), driveTimpani),
      night(lines(DRIVE_A, ['bassoon', 1]), creep), nightBed('G3'),
    ]),
    A2: section('C minor', ...D, DRIVE_A2_CHORDS, [
      bright(DRIVE_A2, ['trumpets', 0.8], ['violins', 0.6, 1]),
      day(lines(DRIVE_A2_TENOR, ['trombones', 0.6], ['celli', 0.5]), pad('violas', 4, 'G3', 0.45), gallop(0.55), driveSnare(0.34), driveTimpani, crash(0.4)),
      night(lines(DRIVE_A2, ['clarinet', 1]), lines(DRIVE_A2_TENOR, ['horn', 0.45]), creep), nightBed('G3'),
    ]),
    B: section('Eb major', ...D, DRIVE_B_CHORDS, [
      bright(DRIVE_B, ['violins', 1], ['flute', 0.45, 1]),
      day({ i: 'horns', pat: '[12]:3 [12]:1 [12]:4', lo: 'G3', v: 0.4 }, pad('violas', 4, 'G3', 0.45), bass('Eb3:4 G3:2 Eb3:2 | D3:4 Bb2:4 | C3:4 Eb3:2 C3:2 | Bb2:4 G2:4 | Ab2:4 C3:2 Ab2:2 | G2:4 Eb3:4 | F3:4 Ab2:4 | G2:4 B2:2 D3:2', 0.62), { i: 'snare', d: '........|x...x.xx|........|x.x.xxxx', v: 0.26 },
        { i: 'timpani', pat: 'r:8 | -:4 r:4', lo: 'E2', v: 0.42 }),
      night(lines(DRIVE_B, ['oboe', 0.95])), nightBed('G3'),
    ]),
    C: section('C minor', ...D, DRIVE_C_CHORDS, [
      bright(DRIVE_C, ['violins', 0.85], ['trumpets', 0.6, 0, { gate: 0.8 }]),
      day({ i: 'trombones', pat: '[012]:1 -:2 [012]:1 [012]:2 -:2', lo: 'Ab2', v: 0.55 }, pad('tremolo', 8, 'G3', 0.42), gallop(0.6), driveSnare(0.36, { cresc: [0.8, 1.2] }), driveTimpani, { i: 'crash', d: 'x.......|........|........|........|........|........|r---------------|........', v: 0.45 }),
      night(lines(DRIVE_C, ['clarinet', 0.8]), creep), nightBed('G3'),
    ]),
    D: section('Ab major', ...D, DRIVE_D_CHORDS, [
      bright(DRIVE_D, ['violins', 0.7], ['horns', 0.85, -1]),
      day(lines(DRIVE_D_TENOR, ['celli', 0.65]), pad('violas', 8, 'Ab3', 0.5), { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'Ab3', v: 0.42 }, { i: 'basses', pat: 'r:4 f:2 w:2', lo: 'E1', v: 0.55 }, { i: 'snare', d: 'o..oo.o.o..oo.o.|o..oo.o.o..oo.o.|o..oo.o.o..oo.o.|o..oo.o.r-------', v: 0.24 }, softTimpani),
      night(lines(DRIVE_D, ['violins', 0.55], ['horn', 0.6, -1])), nightBed('Ab3'),
    ]),
    E: section('E major', ...D, DRIVE_E_CHORDS, [
      bright(DRIVE_E, ['trumpets', 0.75], ['violins', 0.8]),
      day(lines(DRIVE_E_TENOR, ['trombones', 0.5], ['horns', 0.55]), pad('violas', 4, 'G#3', 0.5), { i: 'spiccato', pat: 'r r:.5 r:.5 1 r r r:.5 r:.5 2 1', lo: 'C3', v: 0.42 }, { i: 'basses', pat: 'r:4 f:2 w:2', lo: 'E1', v: 0.62 }, { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.45 },
        driveSnare(0.3, { cresc: [0.7, 0.8, 1.3] }), driveTimpani, { i: 'crash', d: 'x.......|........|........|........|........|........|........|r-------', v: 0.5 }),
      night(lines(DRIVE_E, ['flute', 0.9]), lines(DRIVE_E_TENOR, ['horn', 0.45])), nightBed('G#3'),
    ]),
    A3: section('C minor', ...D, DRIVE_A_CHORDS, [
      bright(DRIVE_A, ['trumpets', 0.8], ['trombones', 0.72, -1], ['horns', 0.4]),
      day(lines(DRIVE_A_HIGH, ['violins', 0.72]), pad('violas', 4, 'G3', 0.45), gallop(0.6), { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 }, driveSnare(0.38), { ...driveTimpani, v: 0.52 }, crash(0.5)),
      night(lines(DRIVE_A, ['horn', 0.95]), lines(DRIVE_A_HIGH, ['flute', 0.45]), creep), nightBed('G3'),
    ]),
    A4: section('C minor', ...D, DRIVE_A2_CHORDS, [
      bright(DRIVE_A2, ['trumpets', 0.85], ['violins', 0.75, 1], ['horns', 0.4]),
      day(lines(DRIVE_A2_TENOR, ['trombones', 0.7]), pad('violas', 4, 'G3', 0.45), gallop(0.6), { i: 'tuba', pat: 'r:4 r:4', lo: 'E1', v: 0.5 }, driveSnare(0.4), { ...driveTimpani, v: 0.55 }, crash(0.5)),
      night(lines(DRIVE_A2, ['bassoon', 0.95, -1]), creep), nightBed('G3'),
    ]),
  },
};

// ---- Siege: walls ------------------------------------------------------------------------
// E minor, in a heavy three. A passacaglia: the bass walks down the same eight bars under almost
// everything, and each time more of the army is on the ladders.

const WALL_BASS = 'E3:4 E2:2 | D3:4 D2:2 | C3:4 E2:2 | B2:4 G2:2 | A2:4 C3:2 | F2:4 A2:2 | F#2:4 A2:2 | B2:4 B2:2';
const WALL_CHORDS = 'Em:6 | Bm/D:6 | C:6 | G/B:6 | Am:6 | F:6 | F#m7b5:6 | B7:6';
const WALL_A = 'E4:3 B3:1 G4:2 | F#4:4 D4:2 | E4:3 G4:1 C5:2 | B4:6 | A4:3 B4:1 C5:2 | A4:4 F4:2 | A4:2 F#4:2 E4:2 | D#4:6';
const WALL_B = 'B4:4 E5:2 | D5:3 C5:1 B4:2 | C5:2 E5:2 G5:2 | G5:4 D5:2 | C5:3 D5:1 E5:2 | F5:4 C5:2 | E5:3 C5:1 A4:2 | B4:6';
const WALL_C = 'D5:4 B4:2 | A4:4 D5:2 | G5:4 E5:2 | D5:3 C5:1 B4:2 | E5:4 G5:2 | C5:3 D5:1 E5:2 | F#5:4 A5:2 | F#5:4 D#5:2';
const WALL_C_CHORDS = 'G:6 | D/F#:6 | Em:6 | Bm:6 | C:6 | Am:6 | D#dim7:6 | B7:6';
const WALL_C_TENOR = 'B3:4 G3:2 | F#3:4 A3:2 | B3:4 G3:2 | F#3:4 D3:2 | G3:4 C4:2 | A3:4 C4:2 | C4:4 A3:2 | B3:4 A3:2';
const WALL_D = 'E4:2 G4:2/3 B4:2/3 E5:2/3 G5:2 | G4:2 Bb4:2/3 D5:2/3 G5:2/3 Bb5:2 | Bb4:2 Db5:2/3 F5:2/3 Bb5:2/3 F5:2 | G#5:4 E5:2 | E5:3 C5:1 A4:2 | C5:3 A4:1 F5:2 | E5:2 C5:2 A4:2 | B4:2 D#5:2 F#5:2';
const WALL_D_CHORDS = 'Em:6 | Gm:6 | Bbm:6 | C#m:6 | Am:6 | F:6 | F#m7b5:6 | B7:6';
const WALL_D_BASS = 'E3:4 D3:2 | G2:4 A2:2 | Bb2:4 C3:2 | C#3:4 G#2:2 | A2:4 E2:2 | F2:4 A2:2 | F#2:4 A2:2 | B2:2 A2:2 F#2:2';
const hammers = (v = 0.4) => [{ i: 'bassdrum', d: 'X.....|X...x.', v: v * 1.4 }, { i: 'anvil', d: '..x...|..x.x.', v }];
const wallTimpani = (v = 0.45) => ({ i: 'timpani', pat: 'r:3 r r:2', lo: 'D2', v });
const wallSnare = (v = 0.3) => ({ i: 'snare', d: 'X..xd.x.d.x.|X..xd.x.d.x.|X..xd.x.d.x.|X..xd.r-----', v });
const nightThree = (lo) => nightBed(lo, 6, '0 1 2 3 2 1');
const W = [THREE, 72];
export const siege = {
  resume: true,
  mood: 'Before the walls: a bass that walks down the same steps again and again, hammers, low brass.',
  form: ['open', 'A', 'B', 'C', 'D', 'AB', 'quiet'],
  loopFrom: 1,
  sections: {
    open: section('E minor', ...W, 'Em:6 | Em:6 | F:6 | B7:6', [
      day(hammers(0.4), wallTimpani(0.45), { i: 'celli', pat: 'r:6', lo: 'E2', v: 0.5 }, { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.65 }, pad('tremolo', 6, 'G3', 0.42, { cresc: [0.3, 1.2] })), nightThree('G3'),
      night(lines('-:6 | B3:4 E4:2 | C4:6 | D#4:6', ['horn', 0.7])),
    ], { level: 1.6 }),
    A: section('E minor', ...W, WALL_CHORDS, [
      bright(WALL_A, ['trombones', 0.9, -1], ['horns', 0.62], ['bassoon', 0.4, -1]),
      day(bass(WALL_BASS, 0.72), pad('violas', 6, 'G3', 0.42), hammers(0.36), wallTimpani(0.4)),
      night(lines(WALL_A, ['bassoon', 1]), lines('-:6 | -:6 | -:4 G5:2 | D5:6 | -:6 | -:4 A5:2 | -:6 | F#5:4 B4:2', ['flute', 0.5])), nightThree('G3'),
    ]),
    B: section('E minor', ...W, WALL_CHORDS, [
      bright(WALL_B, ['violins', 0.95], ['oboe', 0.4]),
      day(bass(WALL_BASS, 0.7), { i: 'horns', pat: '[012]:3 [012]:1 [012]:2', lo: 'G3', v: 0.42, led: true }, { i: 'spiccato', pat: '0:2/3 1:2/3 2:2/3 1:2/3 0:2/3 1:2/3 2:2/3 1:2/3 0:2/3', lo: 'E3', v: 0.42 }, hammers(0.32), wallTimpani(0.42), { i: 'snare', d: '............|........d.x.', v: 0.28 }),
      night(lines(WALL_B, ['oboe', 0.95]), lines(WALL_A, ['horn', 0.4])), nightThree('G3'),
    ]),
    C: section('E minor', ...W, WALL_C_CHORDS, [
      bright(WALL_C, ['choir', 0.9], ['violins', 0.5]),
      day(lines(WALL_C_TENOR, ['celli', 0.6], ['trombones', 0.35]), pad('violas', 6, 'G3', 0.46), { i: 'basses', pat: 'r:4 w:2', lo: 'E1', v: 0.6 }, { i: 'tubular', n: 'G4:6 | -:6 | E4:6 | -:6 | G4:6 | -:6 | -:6 | B4:6', v: 0.4 }, { i: 'harp', pat: '0 1 2 3 2 1', lo: 'G3', v: 0.4 },
        { i: 'timproll', n: 'B2:6', from: 7, v: 0.6 }, { i: 'crash', d: '......|......|......|......|......|......|......|r-----', v: 0.6 }),
      night(lines(WALL_C, ['violins', 0.6]), lines(WALL_C_TENOR, ['horn', 0.45])), nightThree('G3'),
    ]),
    D: section('E minor', ...W, WALL_D_CHORDS, [
      bright(WALL_D, ['trumpets', 0.9], ['horns', 0.6, -1]),
      day(bass(WALL_D_BASS, 0.7), tuba(WALL_D_BASS, 0.45), pad('trombones', 6, 'A2', 0.5, { cresc: [0.7, 1.1, 0.9] }), { i: 'spiccato', pat: 'r:2/3 1:2/3 r:2/3 2:2/3 1:2/3 r:2/3 r:2/3 1:2/3 2:2/3', lo: 'E3', v: 0.5 }, pad('tremolo', 6, 'G3', 0.4), hammers(0.42), wallTimpani(0.48), wallSnare(0.34)),
      night(lines(WALL_D, ['clarinet', 0.85])), nightThree('G3'),
    ]),
    AB: section('E minor', ...W, WALL_CHORDS, [
      bright(WALL_B, ['trumpets', 0.8], ['violins', 0.75, 1]), bright(WALL_A, ['trombones', 0.9, -1], ['horns', 0.7]),
      day(bass(WALL_BASS, 0.72), tuba(WALL_BASS, 0.55), pad('choir', 6, 'G3', 0.42), pad('violas', 6, 'G3', 0.42), hammers(0.45), wallTimpani(0.52), wallSnare(0.38), { i: 'crash', d: 'x.....|......|......|......|x.....|......|......|......', v: 0.5 }),
      night(lines(WALL_B, ['flute', 0.8]), lines(WALL_A, ['bassoon', 0.75, -1])), nightThree('G3'),
    ]),
    quiet: section('E minor', ...W, WALL_CHORDS, [
      bright(WALL_A, ['bassoon', 1.1]),
      day(bass(WALL_BASS, 0.55), pad('tremolo', 6, 'G3', 0.32, { cresc: [0.6, 0.6, 1.5] }), { i: 'anvil', d: '..x...|......', v: 0.22 }, { i: 'clarinet', n: '-:6 | -:4 F#4:2 | G4:6 | D4:4 G4:2 | E4:6 | C4:6 | C4:4 E4:2 | F#4:6', v: 0.55 }, { i: 'timpani', pat: 'r:6 | -:6', lo: 'D2', v: 0.35 }, { i: 'timproll', n: 'B2:6', from: 7, v: 0.6 }, { i: 'snare', d: '......|......|......|......|......|......|......|r-----', v: 0.34 }),
      night(lines(WALL_A, ['horn', 0.9])), nightThree('G3'),
    ]),
  },
};

// ---- Sea and islands ---------------------------------------------------------------------
// E flat, four slow swings of three to a bar. G major for the winds, a squall in C minor.

const SWELL = [3, 3, 3, 3];
const SEA_A = 'Bb4:5 C5:1 Eb5:6 | G5:5 F5:1 Eb5:3 C5:3 | C5:3 Eb5:3 Ab5:6 | F5:9 D5:3 | D5:3 Bb4:3 G5:6 | Eb5:3 C5:3 F5:5 Eb5:1 | G5:5 F5:1 D5:3 F5:3 | Eb5:9 -:3';
const SEA_A_CHORDS = 'Eb:12 | Cm:12 | Ab:12 | Bb:12 | Gm:12 | Ab:6 Fm:6 | Eb/Bb:6 Bb7:6 | Eb:12';
const SEA_A_TENOR = 'G3:6 Bb3:6 | C4:6 G3:6 | Ab3:6 C4:6 | D4:3 C4:3 Bb3:6 | Bb3:6 D4:6 | C4:6 Ab3:6 | Bb3:6 Ab3:6 | G3:3 Ab3:3 Bb3:6';
const SEA_A_BASS = 'Eb3:9 Bb2:3 | C3:9 G2:3 | Ab2:9 C3:3 | Bb2:6 Bb2:3 F2:3 | G2:9 Bb2:3 | Ab2:6 F2:6 | Bb2:6 Bb2:3 D3:3 | Eb3:6 Bb2:3 Eb2:3';
const SEA_B = 'D5:6 B4:3 D5:3 | F#5:5 E5:1 D5:6 | G5:6 E5:3 G5:3 | E5:9 C5:3 | C5:3 E5:3 A5:6 | A5:5 G5:1 F5:6 | Ab5:6 F5:3 C5:3 | D5:3 F5:3 Ab5:3 F5:3';
const SEA_B_CHORDS = 'G:12 | Bm/F#:12 | Em:12 | C:12 | Am:12 | F:12 | Fm/Ab:12 | Bb7:12';
const SEA_B_TENOR = 'B3:6 G3:6 | F#3:6 B3:6 | B3:3 A3:3 G3:6 | G3:6 E3:6 | E3:6 C4:6 | C4:6 A3:6 | Ab3:6 F3:6 | F3:6 Bb3:6';
const SEA_C = 'C5:5 D5:1 Eb5:3 C5:3 | G5:5 F5:1 Eb5:6 | F5:5 Eb5:1 C5:3 A4:3 | Ab4:3 C5:3 F5:6 | Ab5:5 F5:1 Db5:6 | F5:3 D5:3 C5:3 Ab4:3 | B4:3 D5:3 G5:6 | Ab5:6 F5:3 D5:3';
const SEA_C_CHORDS = 'Cm:12 | Cm/Bb:12 | F7/A:12 | Fm/Ab:12 | Db:12 | Dm7b5:12 | G7:12 | Bb7:12';
const SEA_C_BASS = 'C3:3 G2:3 C3:3 G2:3 | Bb2:3 G2:3 Bb2:3 G2:3 | A2:3 F2:3 A2:3 C3:3 | Ab2:3 F2:3 Ab2:3 C3:3 | Db3:3 Ab2:3 Db3:3 F3:3 | D3:3 Ab2:3 D3:3 F3:3 | G2:3 D3:3 G3:3 F3:3 | Bb2:3 D3:3 F3:3 Ab2:3';
const wave = (v, lo = 'Bb3') => ({ i: 'harp', pat: '0 1 2 3 4 5 4 3 2 1 2 1', lo, v });
const surf = (v) => ({ i: 'crash', d: '............|......r-----', v });
const nightSea = (lo) => nightBed(lo, 12, '0 1 2 3 4 5 4 3 2 1 2 1');
const O = [SWELL, 96];
export const sea = {
  resume: true,
  mood: 'Open water: a long tune over a slow swell, and a squall.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('Eb major', ...O, 'Eb:12 | Ab/Eb:12', [
      day(wave(0.55), pad('violas', 12, 'G3', 0.5, { cresc: [0.4, 1] }), { i: 'basses', pat: 'r:12', lo: 'E1', v: 0.55 }, { i: 'timproll', n: 'Eb3:12 | Eb3:12', v: 0.3 }, lines('-:12 | -:6 Eb4:5 Bb3:1', ['horn', 0.6])),
      night(lines('-:12 | -:6 Eb4:5 Bb3:1', ['horn', 0.6])), nightSea('Bb3'),
    ], { level: 1.6 }),
    A: section('Eb major', ...O, SEA_A_CHORDS, [
      bright(SEA_A, ['violins', 0.6], ['horns', 0.85, -1]),
      day(lines(SEA_A_TENOR, ['celli', 0.6]), pad('violas', 6, 'G3', 0.48), lowBass(SEA_A_BASS, 0.6), wave(0.45), { i: 'timpani', pat: 'r:12 | -:9 r:3', lo: 'E2', v: 0.32 }, { ...surf(0.3), to: 8 }),
      night(lines(SEA_A, ['clarinet', 0.95])), nightSea('Bb3'),
    ]),
    B: section('G major', ...O, SEA_B_CHORDS, [
      bright(SEA_B, ['flute', 1], ['oboe', 0.55]),
      day(lines(SEA_B_TENOR, ['horn', 0.62]), { i: 'violas', pat: '[012]:2 [012]:1 [012]:2 [012]:1 [012]:2 [012]:1 [012]:2 [012]:1', lo: 'G3', v: 0.36, led: true, gate: 0.7 }, { i: 'pizz', pat: 'r:3 1:3 f:3 1:3', lo: 'G2', v: 0.6 }, { i: 'basses', pat: 'r:9 w:3', lo: 'E1', v: 0.5 }, wave(0.4, 'B3'), { i: 'triangle', d: 'x.....x.....|............', v: 0.3 }),
      night(lines(SEA_B, ['oboe', 0.85]), lines(SEA_B_TENOR, ['horn', 0.4])), nightSea('B3'),
    ]),
    C: section('C minor', ...O, SEA_C_CHORDS, [
      bright(SEA_C, ['trumpets', 0.72], ['violins', 0.75]),
      day({ i: 'trombones', pat: '[012]:5 [012]:1 [012]:6', lo: 'G2', v: 0.5, led: true }, { i: 'spiccato', pat: '0 1 2 0 1 2 0 1 2 2 1 0', lo: 'C4', v: 0.5 }, pad('tremolo', 12, 'G3', 0.42, { cresc: [0.7, 1.2, 0.9] }), bass(SEA_C_BASS, 0.65), { i: 'timpani', pat: 'r:5 r r:3 f:3', lo: 'E2', v: 0.45 }, { i: 'snare', d: 'x..x.xx..xxx|x..x.xx.xr--', v: 0.28 },
        { i: 'crash', d: 'x...........|............|......r-----|............|x...........|............|............|r-----------', v: 0.5 }),
      night(lines(SEA_C, ['bassoon', 0.8, -1], ['clarinet', 0.55])), nightSea('Bb3'),
    ]),
    A2: section('Eb major', ...O, SEA_A_CHORDS, [
      bright(SEA_A, ['violins', 0.85, 1], ['trumpets', 0.45], ['horns', 0.75, -1]),
      day(lines(SEA_A_TENOR, ['celli', 0.65], ['trombones', 0.42]), pad('violas', 6, 'G3', 0.5), lowBass(SEA_A_BASS, 0.65), tuba(SEA_A_BASS, 0.4), wave(0.5), { i: 'timpani', pat: 'r:9 r:3', lo: 'E2', v: 0.42 }, surf(0.45), { i: 'snare', d: 'o..o.oo..o.o|o..o.oo..ooo', v: 0.24 }),
      night(lines(SEA_A, ['violins', 0.5, 0], ['horn', 0.6, -1])), nightSea('Bb3'),
    ]),
  },
};

// ---- Sands -------------------------------------------------------------------------------
// Five beats, three and two, in the mode with the wide second step on A; strings broaden it to D minor.

const FIVE = [6, 4];
const SAND_A = 'E5:3 F5:1 E5 D5 C#5:2 A4:2 | C#5:2 D5 E5 F5:2 E5:4 | D5:3 F5:1 D5:2 Bb4:4 | A4:3 Bb4:1 C#5:2 E5:4 | D5:3 Bb4:1 D5:2 G5:4 | F5:3 E5:1 D5:2 A4:4 | Bb4:3 D5:1 F5:2 D5:2 Bb4:2 | A4:6 -:4';
const SAND_A_CHORDS = 'A:10 | A:10 | Bb:10 | A:10 | Gm:10 | Dm:10 | Bb:6 Gm:4 | A:10';
const SAND_A_TENOR = 'A3:6 E4:4 | A3:6 C#4:4 | D4:6 F4:2 D4:2 | C#4:6 A3:4 | Bb3:6 D4:4 | D4:6 F4:4 | F4:6 D4:4 | C#4:3 D4:1 E4:2 C#4:4';
const SAND_B = 'A4:3 D5:3 F5:4 | E5:4 G5:2 E5:4 | D5:3 F5:3 Bb5:4 | A5:6 E5:2 C#5:2 | D5:3 F5:3 A5:4 | C6:4 A5:2 F5:4 | Bb5:4 G5:2 F5:2 D5:2 | E5:6 C#5:4';
const SAND_B_CHORDS = 'Dm:10 | C:10 | Bb:10 | A:10 | Dm:10 | F:10 | Gm:6 Bb:4 | A:10';
const SAND_B_TENOR = 'F3:6 A3:4 | G3:6 C4:4 | Bb3:6 F3:4 | E3:6 A3:2 G3:2 | F3:6 D4:4 | C4:6 A3:4 | Bb3:6 D4:4 | C#4:6 A3:4';
const SAND_B_BASS = 'D3:6 A2:4 | C3:6 G2:4 | Bb2:6 D3:4 | A2:6 C#3:4 | D3:6 F3:4 | A2:6 C3:4 | G2:6 Bb2:4 | A2:6 E2:2 A2:2';
const SAND_C = 'B4:2 C5 B4 A4:2 G#4:4 | A4:2 C5:2 A4:2 F4:4 | G#4:2 A4 B4 C5:2 B4:4 | A4:2 F4:2 D4:2 F4:4 | G#4:3 B4:1 D5:2 E5:4 | C5:3 A4:1 F4:2 A4:4 | D5:3 A4:1 F4:2 A4:4 | G#4:2 B4:2 E5:2 B4:4';
const SAND_C_CHORDS = 'E:10 | F:10 | E:10 | Dm:10 | E7:10 | F:10 | Dm:10 | E:10';
const skins = (v = 0.5) => [{ i: 'dum', d: 'X..x..X...|X..x..X.x.', v }, { i: 'tek', d: '..x.xx..xx|..x.xx..xx', v: v * 0.8 }, { i: 'tambourine', d: 'o.....x...', v: v * 0.7 }];
const plucked = (v = 0.55) => ({ i: 'pizz', pat: 'r:2 1 2:2 1 r:2 2 1', lo: 'A2', v });
const nightSand = (lo) => [nightBed(lo, 10, '0 1 2 3 2 1 0 1 2 1'), night({ i: 'dum', d: 'x.....x...', v: 0.3 }, { i: 'tek', d: '...o....o.', v: 0.26 })].flat();
const N = [FIVE, 126];
export const sands = {
  resume: true,
  mood: 'Heat and distance: five beats, hand drums, an oboe.',
  form: ['open', 'A', 'A2', 'B', 'C', 'B2', 'A3'],
  loopFrom: 1,
  sections: {
    open: section('A hijaz', ...N, 'A:10 | A:10 | Dm/A:10 | A:10', [
      day(skins(0.5), plucked(0.5), { i: 'basses', pat: 'r:10', lo: 'E1', v: 0.5 }, { i: 'celli', pat: '[rf]:10', lo: 'A2', v: 0.35 }), night(lines('-:10 | E4:6 C#4:4 | D4:10 | C#4:10', ['clarinet', 0.6])), nightSand('A3'),
    ], { level: 1.5 }),
    A: section('A hijaz', ...N, SAND_A_CHORDS, [
      bright(SAND_A, ['oboe', 1.1]),
      day(plucked(0.55), skins(0.45), { i: 'celli', pat: '[rf]:10', lo: 'G2', v: 0.42 }, { i: 'basses', pat: 'r:6 f:2 w:2', lo: 'E1', v: 0.55 }),
      night(lines(SAND_A, ['clarinet', 0.95])), nightSand('A3'),
    ]),
    A2: section('A hijaz', ...N, SAND_A_CHORDS, [
      bright(SAND_A, ['violins', 0.75], ['clarinet', 0.6], ['piccolo', 0.45, 1]),
      day(lines(SAND_A_TENOR, ['horns', 0.6]), pad('violas', 10, 'A3', 0.4), plucked(0.6), skins(0.5), { i: 'basses', pat: 'r:6 f:2 w:2', lo: 'E1', v: 0.6 }, { i: 'timpani', pat: 'r:6 r:4', lo: 'E2', v: 0.36 }),
      night(lines(SAND_A, ['flute', 0.9]), lines(SAND_A_TENOR, ['horn', 0.45])), nightSand('A3'),
    ]),
    B: section('D minor', ...N, SAND_B_CHORDS, [
      bright(SAND_B, ['violins', 1]),
      day(lines(SAND_B_TENOR, ['celli', 0.65]), pad('violas', 10, 'F3', 0.48), lowBass(SAND_B_BASS, 0.6), { i: 'harp', pat: '0 1 2 3 4 5 4 3 2 1', lo: 'F3', v: 0.42 }, { i: 'dum', d: 'x.....x...', v: 0.4 }, { i: 'tek', d: '..o.o...oo', v: 0.34 }, { i: 'horns', n: '-:10 | -:6 G4:4 | -:10 | E4:6 C#4:4 | -:10 | -:6 A4:4 | -:10 | A4:3 B4*:1 C#5:2 A4:4', v: 0.5 }),
      night(lines(SAND_B, ['violins', 0.6]), lines(SAND_B_TENOR, ['bassoon', 0.5])), nightSand('F3'),
    ]),
    C: section('E hijaz', ...N, SAND_C_CHORDS, [
      bright(SAND_C, ['mutes', 0.95], ['bassoon', 0.7, -1]),
      day({ i: 'spiccato', pat: 'r:2 1 2 1:2 r:2 2 1', lo: 'E3', v: 0.42 }, plucked(0.45), skins(0.6), { i: 'snare', d: '..........|..........|..........|......x.xx', v: 0.2 }, { i: 'basses', pat: 'r:6 r:2 w:2', lo: 'E1', v: 0.6, gate: 0.7 }, { i: 'oboe', n: '-:6 E5 F5 E5 D5 | -:10 | -:6 B4 C5 D5:2 | -:10 | -:10 | -:6 F5 E5 D5 C5 | -:10 | E5:10', v: 0.5 }),
      night(lines(SAND_C, ['bassoon', 0.9, -1])), nightSand('G#3'),
    ]),
    B2: section('D minor', ...N, SAND_B_CHORDS, [
      bright(SAND_B, ['trumpets', 0.65, 0], ['violins', 0.85], ['horns', 0.5, -1]),
      day(lines(SAND_B_TENOR, ['trombones', 0.6], ['celli', 0.55]), pad('violas', 4, 'F3', 0.46, { pat: '[012]:3 [012]:3 [012]:4' }), lowBass(SAND_B_BASS, 0.65), tuba(SAND_B_BASS, 0.45), skins(0.6), { i: 'timpani', pat: 'r:3 r:3 r:2 r r', lo: 'E2', v: 0.42 }, { i: 'snare', d: 'x..xd.x..xx.d.x.xxxx', v: 0.26 },
        { i: 'crash', d: 'x.........|..........|..........|..........|x.........|..........|..........|r---------', v: 0.45 }),
      night(lines(SAND_B, ['flute', 0.9])), nightSand('F3'),
    ]),
    A3: section('A hijaz', ...N, SAND_A_CHORDS, [
      bright(SAND_A, ['oboe', 1.15], ['flute', 0.5, 1]),
      day(lines(SAND_A_TENOR, ['bassoon', 0.6]), plucked(0.55), skins(0.42), { i: 'harp', pat: '[03]:6 [14]:4', lo: 'A3', v: 0.4 }, { i: 'basses', pat: 'r:6 f:2 w:2', lo: 'E1', v: 0.55 }, pad('violas', 10, 'A3', 0.34)),
      night(lines(SAND_A, ['oboe', 0.85])), nightSand('A3'),
    ]),
  },
};

// ---- Frost -------------------------------------------------------------------------------
// F sharp minor, slow. A horn alone, glass above it, a tread in the snow, B flat minor at the darkest.

const FROST_A = 'C#5:3 F#4:1 A4:4 | A4:3 G#4:1 F#4:4 | B4:3 C#5:1 D5:4 | C#5:4 G#4:4 | C#5:3 F#4:1 A4:2 C#5:2 | B4:3 A4:1 G#4:4 | F#4:4 B4:4 | G#4:4 F4:4';
const FROST_A_CHORDS = 'F#m:8 | D:8 | Bm:8 | C#:8 | F#m:8 | E:8 | D:4 G:4 | C#7:8';
const FROST_A_TENOR = 'A3:4 F#3:4 | F#3:4 A3:4 | F#3:4 B3:4 | G#3:4 F4:4 | F#4:4 C#4:4 | E4:4 B3:4 | A3:4 G3:4 | G#3:4 B3:4';
const FROST_A_BASS = 'F#3:4 E3:4 | D3:4 F#2:4 | B2:4 A2:4 | G#2:4 C#3:4 | F#3:4 C#3:4 | E3:4 G#2:4 | F#2:4 G2:4 | C#3:8';
const FROST_B = 'F#5:4 A5:4 | E5:6 C#5:2 | D5:4 F#5:4 | C#5:3 B4:1 A4:4 | B4:4 D5:2 G5:2 | F#5:4 A5:4 | G5:3 F#5:1 E5:4 | F5:4 G#5:4';
const FROST_B_CHORDS = 'D:8 | A/C#:8 | Bm:8 | F#m:8 | G:8 | D/F#:8 | Em:8 | C#7:8';
const FROST_B_TENOR = 'A3:4 D4:4 | C#4:4 A3:4 | B3:4 D4:4 | A3:4 C#4:4 | D4:4 B3:4 | A3:4 D4:4 | B3:4 G3:4 | G#3:4 B3:4';
const FROST_C = 'F4:3 Bb3:1 Db4:4 | Db4:3 C4:1 Bb3:4 | Gb4:4 Eb4:4 | F4:4 A3:4 | Bb3:2 Db4:2 F4:4 | Ab4:3 Gb4:1 F4:4 | E4:4 A4:4 | G#4:4 F4:4';
const FROST_C_CHORDS = 'Bbm:8 | Gb:8 | Ebm:8 | F:8 | Bbm:8 | Db:8 | A:8 | C#7:8';
const FROST_C_BASS = 'Bb2:4 F2:4 | Gb2:4 Bb2:4 | Eb3:4 Gb2:4 | F2:4 A2:4 | Bb2:4 Ab2:4 | F2:4 Ab2:4 | A2:4 E2:4 | G#2:4 C#3:4';
const FROST_C_HIGH = '-:8 | -:4 Gb5:2 Db5:2 | -:8 | -:4 C5:2 F5:2 | -:8 | -:4 Ab5:2 F5:2 | -:4 E5:2 C#5:2 | B4:4 G#5:4';
const ice = (v = 0.36) => ({ i: 'celesta', pat: '-:2 3 4 -:2 5 3', lo: 'A4', v });
const snow = (v = 0.3) => ({ i: 'snare', d: 'o.......o.....oo|o.......o...o.oo', v });
const F = [FOUR, 66];
export const frost = {
  resume: true,
  mood: 'Snow and empty land: a horn far off, glass, a slow tread.',
  form: ['open', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  sections: {
    open: section('F# minor', ...F, 'F#m:8 | D/F#:8', [
      day(pad('tremolo', 8, 'C#4', 0.4, { cresc: [0.4, 1] }), ice(0.36), { i: 'basses', pat: 'r:8', lo: 'E1', v: 0.5 }, snow(0.24)), night(lines('-:8 | -:4 D4:3 A3:1', ['horn', 0.6])), nightBed('F#3'),
    ], { level: 2 }),
    A: section('F# minor', ...F, FROST_A_CHORDS, [
      bright(FROST_A, ['horn', 1.25]),
      day(pad('tremolo', 8, 'C#4', 0.32), bass(FROST_A_BASS, 0.5), ice(0.3), snow(0.26), { i: 'timpani', pat: 'r:8 | -:8', lo: 'E2', v: 0.3 }, lines('-:8 | -:4 D5:2 F#5:2 | -:8 | -:4 C#5:2 G#5:2 | -:8 | -:4 B4:2 E5:2 | -:8 | -:4 G#5:2 C#5:2', ['flute', 0.45])),
      night(lines(FROST_A, ['oboe', 0.9])), nightBed('F#3'),
    ]),
    B: section('D major', ...F, FROST_B_CHORDS, [
      bright(FROST_B, ['violins', 0.95]),
      day(lines(FROST_B_TENOR, ['celli', 0.62]), pad('violas', 8, 'F#3', 0.5), { i: 'basses', pat: 'r:6 w:2', lo: 'E1', v: 0.55 }, { i: 'harp', pat: '0 1 2 3 4 3 2 1', lo: 'F#3', v: 0.44 }, { i: 'horns', pat: '-:4 [01]:4', lo: 'A3', v: 0.34, led: true }, { i: 'crash', d: '........|........|........|........|........|........|........|r-------', v: 0.4 }),
      night(lines(FROST_B, ['violins', 0.55]), lines(FROST_B_TENOR, ['horn', 0.4])), nightBed('F#3'),
    ]),
    C: section('Bb minor', ...F, FROST_C_CHORDS, [
      bright(FROST_C, ['trombones', 0.8], ['bassoon', 0.7]),
      day(lines(FROST_C_HIGH, ['oboe', 0.55]), bass(FROST_C_BASS, 0.62), tuba(FROST_C_BASS, 0.4), pad('violas', 8, 'F3', 0.4), pad('choir', 8, 'F3', 0.36), { i: 'bassdrum', d: 'x...o...', v: 0.4 }, { i: 'snare', d: 'o...x.o.o...x.oo|o...x.o.d...r---', v: 0.3 }, { i: 'tubular', n: 'F4:8 | -:8 | -:8 | -:8 | F4:8 | -:8 | -:8 | -:8', v: 0.32 }, { i: 'timproll', n: 'C#3:8', from: 7, v: 0.55 }),
      night(lines(FROST_C, ['clarinet', 0.9, 0], ['bassoon', 0.6])), nightBed('F3'),
    ]),
    A2: section('F# minor', ...F, FROST_A_CHORDS, [
      bright(FROST_A, ['violins', 0.8, 1], ['horns', 0.8]),
      day(lines(FROST_A_TENOR, ['celli', 0.6], ['trombones', 0.36]), pad('violas', 4, 'F#3', 0.46), pad('choir', 8, 'F#3', 0.36), lowBass(FROST_A_BASS, 0.6), ice(0.32), { i: 'snare', d: 'x..xx...x..xd...|x..xx...x..xd.xx', v: 0.24 }, { i: 'timpani', pat: 'r:4 r:4', lo: 'E2', v: 0.4 }, crash(0.35)).map((p) => ({ ...p, cresc: [1, 1.1, 1.1, 0.6] })),
      night(lines(FROST_A, ['horn', 0.9]), lines(FROST_A_TENOR, ['bassoon', 0.45])), nightBed('F#3'),
    ]),
  },
};

// ---- Sky ---------------------------------------------------------------------------------
// E major with a bright raised fourth, a quick three: long lines over running strings.

export const SKY_A = 'B4:4 E5:2 | G#5:6 | F#5:4 E5:2 | C#5:6 | A4:4 C#5:2 | E5:6 | D#5:4 C#5:2 | B4:6 | C#5:4 E5:2 | G#5:6 | B5:4 G#5:2 | D#5:6 | E5:4 C#5:2 | A5:4 F#5:2 | F#5:4 D#5:2 | B5:6';
export const SKY_A_CHORDS = 'E:6 | % | F#/E:6 | % | A/E:6 | % | B/D#:6 | % | C#m:6 | % | G#m/B:6 | % | A:6 | F#m:6 | B:6 | B7:6';
const SKY_A_HORN = 'G#3:6 | B3:6 | C#4:6 | F#4:6 | E4:6 | C#4:6 | B3:6 | D#4:6 | E4:6 | G#3:6 | B3:6 | G#4:6 | E4:6 | C#4:6 | D#4:6 | A3:6';
export const SKY_A2 = 'B4:4 E5:2 | G#5:6 | F#5:4 E5:2 | C#5:6 | A4:4 C#5:2 | E5:6 | D#5:4 C#5:2 | B4:6 | C5:4 E5:2 | G5:6 | B5:4 G5:2 | D5:6 | E5:4 F#5:2 | A5:4 F#5:2 | E5:6 | -:6';
export const SKY_A2_CHORDS = 'E:6 | % | F#/E:6 | % | A/E:6 | % | B/D#:6 | % | C:6 | % | G/B:6 | % | F#m7:6 | B7:6 | E:6 | E:6';
const SKY_A2_HORN = 'G#3:6 | B3:6 | C#4:6 | F#4:6 | E4:6 | C#4:6 | B3:6 | D#4:6 | E4:6 | C4:6 | B3:6 | D4:6 | C#4:6 | D#4:6 | B3:4 E4:2 | G#4:6';
const SKY_B = 'D5:4 B4:2 | G4:6 | A4:4 D5:2 | F#5:6 | G5:4 E5:2 | B4:6 | D5:4 C5:2 | B4:6 | C5:4 E5:2 | G5:6 | D5:4 G5:2 | B5:6 | A5:4 E5:2 | C5:4 E5:2 | D#5:6 | F#5:4 B4:2';
const SKY_B_CHORDS = 'G:6 | % | D/F#:6 | % | Em:6 | % | Bm/D:6 | % | C:6 | % | G/B:6 | % | Am:6 | C:6 | B:6 | B7:6';
const SKY_B_TENOR = 'G3:6 | B3:6 | F#3:6 | A3:6 | B3:6 | G3:6 | F#3:6 | D4:6 | E4:6 | C4:6 | B3:6 | G3:6 | A3:6 | G3:6 | F#3:6 | A3:6';
const SKY_C = 'G#5:6 | E5:4 C#5:2 | A5:4 G#5:2 | E5:6 | F#5:4 A5:2 | C#6:6 | C6:4 G#5:2 | D#5:6 | E5:4 G#5:2 | C#6:6 | B5:4 G#5:2 | E5:6 | C#5:4 E5:2 | A5:4 F#5:2 | D#5:6 | F#5:6';
const SKY_C_CHORDS = 'C#m:6 | % | A:6 | % | F#m:6 | % | G#:6 | % | C#m:6 | % | E/B:6 | % | A:6 | F#m:6 | B:6 | B7:6';
const SKY_C_LOW = 'E4:6 | G#4:6 | E4:6 | C#4:6 | A3:6 | F#4:6 | D#4:6 | C4:6 | C#4:6 | E4:6 | G#4:6 | B3:6 | E4:6 | C#4:6 | B3:6 | D#4:6';
const wings = (v = 0.45, lo = 'B3') => ({ i: 'spiccato', pat: '0 1 2 1 2 1 | 2 1 0 1 0 1', lo, v });
const skyBass = (v = 0.6) => [{ i: 'basses', pat: 'r:4 -:2', lo: 'E1', v }, { i: 'celli', pat: 'r:2 f:2 r:2', lo: 'E2', v: v * 0.55 }];
const skyDrums = (v = 0.3) => [{ i: 'snare', d: 'x.....x.x.x.|x...d...x...|x.....x.x.x.|x...x.xxr---', v }, { i: 'timpani', pat: 'r:6 | -:4 r:2', lo: 'E2', v: v * 1.4 }];
const nightSky = (lo) => nightBed(lo, 6, '0 1 2 3 2 1');
const K = [THREE, 168];
export const sky = {
  resume: true,
  mood: 'Above the clouds: long lines over running strings, wide and bright.',
  form: ['open', 'A', 'A2', 'B', 'C', 'B2', 'A3', 'A4'],
  loopFrom: 1,
  sections: {
    open: section('E lydian', ...K, 'E:6 | % | F#/E:6 | % | E:6 | % | B:6 | B7:6', [
      day(wings(0.45), { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.5 }, { i: 'harp', pat: '0 1 2 3 4 5', lo: 'E3', v: 0.5 }, { i: 'crash', d: '......|......|......|......|......|......|r-----|x.....', v: 0.4 }), night({ ...wings(0.3) }), nightSky('B3'),
    ], { level: 1.9 }),
    A: section('E lydian', ...K, SKY_A_CHORDS, [
      bright(SKY_A, ['violins', 0.95], ['flute', 0.4, 1]),
      day(lines(SKY_A_HORN, ['horns', 0.5]), wings(0.42), pad('violas', 6, 'G#3', 0.42), skyBass(0.55), { i: 'timpani', pat: 'r:6 | -:6', lo: 'E2', v: 0.3 }),
      night(lines(SKY_A, ['flute', 1]), lines(SKY_A_HORN, ['horn', 0.4]), wings(0.26)), nightSky('G#3'),
    ]),
    A2: section('E major', ...K, SKY_A2_CHORDS, [
      bright(SKY_A2, ['trumpets', 0.7], ['violins', 0.75, 1]),
      day(lines(SKY_A2_HORN, ['horns', 0.6], ['trombones', 0.4]), wings(0.42), pad('violas', 6, 'G#3', 0.45), skyBass(0.6), skyDrums(0.3), { i: 'crash', d: 'x.....|......|......|......|......|......|......|......|x.....|......|......|......|......|......|......|......', v: 0.42 }, { i: 'piccolo', n: 'B5 G#5 B5 E6:3', from: 14, v: 0.45 }),
      night(lines(SKY_A2, ['violins', 0.55]), lines(SKY_A2_HORN, ['horn', 0.4])), nightSky('G#3'),
    ]),
    B: section('E minor', ...K, SKY_B_CHORDS, [
      bright(SKY_B, ['clarinet', 0.55], ['horns', 0.95, -1]),
      day(lines(SKY_B_TENOR, ['celli', 0.62]), { ...wings(0.36, 'D4') }, pad('violas', 6, 'G3', 0.45), { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.55 }, { i: 'timpani', pat: 'r:6 | -:6', lo: 'E2', v: 0.32 }),
      night(lines(SKY_B, ['horn', 0.9, -1])), nightSky('G3'),
    ]),
    C: section('C# minor', ...K, SKY_C_CHORDS, [
      bright(SKY_C, ['flute', 1.05]),
      day(lines(SKY_C_LOW, ['clarinet', 0.6]), { i: 'harp', pat: '0 1 2 3 4 5 | 5 4 3 2 1 0', lo: 'C#4', v: 0.45 }, { i: 'celesta', pat: '-:4 4:2 | -:6', lo: 'G#4', v: 0.3 }, pad('violas', 6, 'G#3', 0.38), { i: 'pizz', pat: 'r:2 1:2 2:2', lo: 'E2', v: 0.5 }, { i: 'basses', pat: 'r:6', lo: 'E1', v: 0.42 }, { i: 'crash', d: `${'......|'.repeat(14)}r-----|......`, v: 0.35 }),
      night(lines(SKY_C, ['celesta', 0.8], ['oboe', 0.55])), nightSky('G#3'),
    ]),
    B2: section('E minor', ...K, SKY_B_CHORDS, [
      bright(SKY_B, ['trumpets', 0.75], ['horns', 0.6, -1], ['violins', 0.7]),
      day(lines(SKY_B_TENOR, ['trombones', 0.6], ['celli', 0.5]), wings(0.42, 'D4'), pad('violas', 6, 'G3', 0.42), skyBass(0.62), { i: 'tuba', pat: 'r:6', lo: 'E1', v: 0.42 }, skyDrums(0.32), { i: 'timproll', n: 'B2:6 | B2:6', from: 14, v: 0.55 }),
      night(lines(SKY_B, ['clarinet', 0.95])), nightSky('G3'),
    ]),
    A3: section('E lydian', ...K, SKY_A_CHORDS, [
      bright(SKY_A, ['violins', 0.85, 1], ['trumpets', 0.65]),
      day(lines(SKY_A_HORN, ['horns', 0.7], ['trombones', 0.42]), wings(0.44), pad('violas', 6, 'G#3', 0.45), skyBass(0.6), { i: 'tuba', pat: 'r:6', lo: 'E1', v: 0.4 }, skyDrums(0.32), { i: 'crash', d: 'x.....|......|......|......|......|......|......|......', v: 0.45 }),
      night(lines(SKY_A, ['violins', 0.5], ['flute', 0.6])), nightSky('G#3'),
    ]),
    A4: section('E major', ...K, SKY_A2_CHORDS, [
      bright(SKY_A2, ['violins', 0.85, 1], ['trumpets', 0.72], ['horns', 0.45, -1]),
      day(lines(SKY_A2_HORN, ['trombones', 0.6], ['celli', 0.5]), wings(0.44), pad('violas', 6, 'G#3', 0.45), skyBass(0.6), { i: 'tuba', pat: 'r:6', lo: 'E1', v: 0.45 }, skyDrums(0.34), { i: 'crash', d: 'x.....|......|......|......|......|......|......|......', v: 0.5 }, { i: 'glock', n: SKY_A2, oct: 1, v: 0.3 }),
      night(lines(SKY_A2, ['flute', 0.95]), lines(SKY_A2_HORN, ['horn', 0.4])), nightSky('G#3'),
    ]),
  },
};
