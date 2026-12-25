// The two leitmotifs, stored as scale degrees so one tune can be danced or marched.
//
// HEARTH is the Hearthfolk's tune (the children's song about Osk). Its natural form is `lop`:
// 7/8, major. The Parade's march is the same degrees through `straight`: 4/4, minor, every
// lopsided step ironed flat. The `king` track plays both and gives the game away.

const HALF = '/';
// Each bar is a list of degrees. 7 is the raised leading tone, b7 the flat one, 0 is a rest.
export const HEARTH_A = [
  ['5', '3', '4', '6'], ['5', '2', '3'], ['4', '2', '1', '3'], ['2', '-5'],
  ['5', '3', '4', '6'], ['8', 'b7', '5'], ['6', '4', '2', '-7'], ['1'],
];
export const HEARTH_B = [
  ['10', '8', '9', '7'], ['8', '6', '5'], ['6', '4', '5', '3'], ['4', '3', '2'],
  ['10', '8', '9', '11'], ['10', '9', '8'], ['6', '8', '7', '5'], ['8'],
];
// Two chords per bar.
export const HARMONY = {
  A: {
    major: 'D/G A/D Em/D A/A D/G D7/D7 G/A D/D',
    minor: 'Dm/Gm Am/F C/Dm A/A Dm/Gm Bb/F Gm/A7 Dm/Dm',
    // The minor march, ending on a bright, cold major chord.
    crown: 'Dm/Gm Am/F C/Dm A/A Dm/Gm Bb/F Gm/A7 D/D',
  },
  B: {
    major: 'Bm/A G/D Em/D G/A Bm/Em D/G G/A D/D',
    minor: 'Dm/A Bb/F Gm/F C/A Dm/C F/Bb Gm/A Dm/Dm',
  },
};

// Note lengths in eighths for bars of 4, 3, 2 and 1 notes.
export const RHYTHMS = {
  lop: { bar: 7, half: 4, lens: { 4: [2, 2, 1, 2], 3: [2, 2, 3], 2: [4, 3], 1: [7] } },
  straight: { bar: 8, half: 4, lens: { 4: [2, 2, 2, 2], 3: [2, 2, 4], 2: [4, 4], 1: [8] } },
  waltz: { bar: 6, half: 3, lens: { 4: [2, 1, 2, 1], 3: [2, 1, 3], 2: [3, 3], 1: [6] } },
  reel: { bar: 8, half: 4, lens: { 4: [3, 1, 2, 2], 3: [3, 1, 4], 2: [4, 4], 1: [8] } },
};

const NAMES = {
  major: { 1: 'D4', 2: 'E4', 3: 'F#4', 4: 'G4', 5: 'A4', 6: 'B4', b7: 'C5', 7: 'C#5', 8: 'D5', 9: 'E5', 10: 'F#5', 11: 'G5', '-5': 'A3', '-7': 'C#4' },
  minor: { 1: 'D4', 2: 'E4', 3: 'F4', 4: 'G4', 5: 'A4', 6: 'Bb4', b7: 'C5', 7: 'C#5', 8: 'D5', 9: 'E5', 10: 'F5', 11: 'G5', '-5': 'A3', '-7': 'C#4' },
};

/** Spell a motif in D. `take` picks a range of bars. */
export function tune(motif, rhythm, mode, [from, to] = [0, motif.length]) {
  const { lens } = RHYTHMS[rhythm];
  return motif.slice(from, to)
    .map((bar) => bar.map((deg, i) => `${NAMES[mode][deg]}:${lens[bar.length][i]}`).join(' '))
    .join(' | ');
}

/** Play only the notes a mask keeps, or with `missing` only the ones it drops. '1' keeps, '0' drops, 'x' is never played. */
export function broken(motif, rhythm, mode, mask, missing = false) {
  const keep = missing ? '0' : '1';
  const flags = mask.split(' ');
  return tune(motif, rhythm, mode).split(' | ')
    .map((bar, b) => bar.split(' ').map((n, i) => (flags[b][i] === keep ? n : n.replace(/^[^:]+/, '-'))).join(' '))
    .join(' | ');
}

/** The same line one eighth late, cut off at each bar line: an echo that cannot keep up. */
export function late(text, bar) {
  return text.split(' | ').map((line) => {
    let at = 1;
    const out = ['-:1'];
    for (const token of line.split(' ')) {
      const [sym, len = '1'] = token.split(':');
      const room = Math.min(Number(len), bar - at);
      if (room > 0) out.push(`${sym === '-' ? sym : `${sym.replace('*', '')}*`}:${room}`);
      at += Number(len);
    }
    return out.join(' ');
  }).join(' | ');
}

export function harmony(key, rhythm, mode, [from, to] = [0, 8]) {
  const { bar, half } = RHYTHMS[rhythm];
  return HARMONY[key][mode].split(' ').slice(from, to).map((pair) => {
    const [a, b] = pair.split(HALF);
    return a === b ? `${a}:${bar}` : `${a}:${half} ${b}:${bar - half}`;
  }).join(' | ');
}

/** Augment to half speed: each 4/4 bar becomes two. Used for the march over fast drums. */
export function broadTune(motif, mode, [from, to] = [0, motif.length]) {
  return motif.slice(from, to).map((bar) => {
    const n = bar.map((deg) => NAMES[mode][deg]);
    if (n.length === 4) return `${n[0]}:4 ${n[1]}:4 | ${n[2]}:4 ${n[3]}:4`;
    if (n.length === 3) return `${n[0]}:4 ${n[1]}:4 | ${n[2]}:8`;
    if (n.length === 2) return `${n[0]}:8 | ${n[1]}:8`;
    return `${n[0]}:8 | ${n[0]}:6 -:2`;
  }).join(' | ');
}

// At half speed some passing notes last long enough to need a chord of their own.
const BROAD_BARS = {
  'A minor 5': 'Bb:4 C:4 | F:8',
  'B minor 3': 'C:4 F:4 | A:8',
  'B minor 5': 'F:4 C:4 | Bb:8',
};

export function broadHarmony(key, mode, [from, to] = [0, 8]) {
  return HARMONY[key][mode].split(' ')
    .map((pair, i) => BROAD_BARS[`${key} ${mode} ${i}`] ?? pair.split(HALF).map((c) => `${c}:8`).join(' | '))
    .slice(from, to).join(' | ');
}
