// Metres, and the ways of accompanying that several pieces share. The notation is described at the
// top of ../theory.js.

export const FOUR = [4, 4];
export const THREE = [2, 2, 2];

export const section = (key, meter, bpm, chords, parts, extra) => ({ key, meter, bpm, chords, parts: parts.flat(), ...extra });

/** Parts heard only by day or only by night, on the maps. */
export const day = (...parts) => parts.flat().map((p) => ({ ...p, lay: 'day' }));
export const night = (...parts) => parts.flat().map((p) => ({ ...p, lay: 'night' }));

/** One line for several instruments: seats are [instrument, loudness, octaves up, more]. */
export const lines = (n, ...seats) => seats.map(([i, v, oct = 0, extra]) => ({ i, n, v, oct, ...extra }));

/** Held chords whose voices move as little as they can. `beat` is the length of each in eighths. */
export const pad = (i, beat, lo, v, extra) => ({ i, pat: `[012]:${beat}`, lo, v, led: true, ...extra });

/** A written bass line, notated for the cellos; the basses play an octave below. */
export const bass = (n, v = 0.6, extra) => [
  { i: 'celli', n, v: v * 0.72, role: 'bass', ...extra },
  { i: 'basses', n, oct: -1, v, role: 'bass', ...extra },
];
/** The same line for the basses alone, when the cellos have something better to do. */
export const lowBass = (n, v = 0.6, extra) => ({ i: 'basses', n, oct: -1, v, role: 'bass', ...extra });
export const tuba = (n, v = 0.5, extra) => ({ i: 'tuba', n, oct: -1, v, role: 'bass', ...extra });

export const violas = (v = 0.5, lo = 'F3', extra) => pad('violas', 8, lo, v, extra);
export const lowStrings = (v = 0.6, extra) => [
  { i: 'celli', pat: 'r:8', lo: 'C2', oct: 1, v: v * 0.7, ...extra },
  { i: 'basses', pat: 'r:8', lo: 'E1', v, ...extra },
];
export const harp = (v = 0.5, lo = 'A3', extra) => ({ i: 'harp', pat: '0 1 2 3 4 3 2 1', lo, v, ...extra });
export const crash = (v = 0.5, extra) => ({ i: 'crash', d: 'x.......|........|........|........|........|........|........|........', v, ...extra });
export const double = (i, n, v, oct = 0, extra) => ({ i, n, v, oct, ...extra });

export const step = (v = 0.65) => [
  { i: 'basses', pat: 'r:2 -:2 f:2 w:2', lo: 'E1', v, gate: 0.8 },
  { i: 'celli', pat: 'r:2 [12]:2 f:2 [12]:2', lo: 'F2', v: v * 0.62, gate: 0.6 },
];

// Field drum. A bar in sixteenths, with drags, and a fill every fourth bar.
export const marchSnare = (v = 0.36, extra) => ({ i: 'snare', d: 'X..xd.x.x..xd.x.|X..xd.x.x.xxd.x.|X..xd.x.x..xd.x.|X..xx.x.d.x.xxxx', v, ...extra });
export const softTimpani = { i: 'timpani', pat: 'r:4 f:4', lo: 'E2', v: 0.42 };

/** Under the solo winds of the night: held violas, a harp, long basses. `len` is the bar in eighths. */
export const nightBed = (lo = 'F3', len = 8, harpPat = '0 1 2 3 4 3 2 1') => night(
  pad('violas', len, lo, 0.35), { i: 'harp', pat: harpPat, lo, v: 0.35 },
  { i: 'basses', pat: `r:${len}`, lo: 'E1', v: 0.38 }, { i: 'timpani', pat: `r:${len} | -:${len}`, lo: 'E2', v: 0.22 },
);
