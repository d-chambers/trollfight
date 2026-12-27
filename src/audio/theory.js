// Notation parsing, chord voicing and flattening of score data into timed events.
// Pure functions: no Web Audio here, so the score can be checked in Node.
//
// Melody:  'A4:2 F#4 -:1 | ...'  pitch[:length in eighths], '-' is a rest, bars split by '|'.
//          Suffix '*' marks an intended strong-beat dissonance.
// Chords:  'Dm:4 G/B:4 | A7:8'
// Pattern: '0:2 [12]:2 r f | ...' indexes the voiced chord; r = bass note, f = fifth, R = bass an octave up.
// Drums:   'X..x..o.' one character per eighth (or per sixteenth when the bar has twice the length).

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  sus4: [0, 5, 7], sus2: [0, 2, 7], 6: [0, 4, 7, 9], add9: [0, 2, 4, 7], 5: [0, 7], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
};
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
};

export function pitchClass(name) {
  let pc = PC[name[0]];
  if (pc === undefined) throw new Error(`Bad pitch name "${name}"`);
  for (const c of name.slice(1)) pc += c === '#' ? 1 : -1;
  return (pc + 12) % 12;
}

export function noteToMidi(note) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(note);
  if (!m) throw new Error(`Bad note "${note}"`);
  return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (Number(m[3]) + 1);
}

export function parseChord(name) {
  const m = /^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/.exec(name);
  if (!m || !QUALITY[m[2]]) throw new Error(`Bad chord "${name}"`);
  const root = pitchClass(m[1]);
  return {
    name,
    root,
    bass: m[3] ? pitchClass(m[3]) : root,
    pcs: QUALITY[m[2]].map((i) => (root + i) % 12),
    fifth: (root + QUALITY[m[2]].find((i) => i === 7 || i === 6)) % 12,
  };
}

/** Split bars; '%' repeats the previous bar. Returns [[{ sym, len }]]. */
export function parseBars(text) {
  const bars = [];
  for (const raw of text.trim().split('|')) {
    const body = raw.trim();
    if (body === '%') {
      bars.push(bars.at(-1));
      continue;
    }
    bars.push(body.split(/\s+/).map((tok) => {
      const [sym, len] = tok.split(':');
      const n = len === undefined ? 1 : Number(len);
      if (!sym || !(n > 0)) throw new Error(`Bad token "${tok}" in "${body}"`);
      return { sym, len: n };
    }));
  }
  return bars;
}

const barLength = (bar) => bar.reduce((sum, t) => sum + t.len, 0);
const lowest = (pc, floor) => floor + ((((pc - floor) % 12) + 12) % 12);

/** Chord tones upwards from a floor pitch, so consecutive chords stay close together. */
export function voice(chord, floor, count = 8) {
  const out = [];
  for (let m = floor; out.length < count; m++) if (chord.pcs.includes(m % 12)) out.push(m);
  return out;
}

/** Eighth-note position to seconds, with an optional linear tempo change across the section. */
function clock(bpm, bpmEnd, units) {
  if (!bpmEnd || bpmEnd === bpm) return (u) => (u * 30) / bpm;
  const k = (bpmEnd - bpm) / units;
  return (u) => (30 / k) * Math.log(1 + (k * u) / bpm);
}

function sectionBars(sec, name) {
  const chords = parseBars(sec.chords);
  const units = sec.meter.reduce((a, b) => a + b, 0);
  chords.forEach((bar, i) => {
    if (Math.abs(barLength(bar) - units) > 1e-6) throw new Error(`${name}: chord bar ${i + 1} has ${barLength(bar)} eighths, wants ${units}`);
  });
  return { chords, units };
}

function flattenSection(sec, name, start, out) {
  const { chords: chordBars, units } = sectionBars(sec, name);
  const total = units * chordBars.length;
  const at = clock(sec.bpm, sec.bpmEnd, total);
  const tr = sec.tr ?? 0;
  const groupStarts = new Set();
  sec.meter.reduce((u, g) => (groupStarts.add(u), u + g), 0);
  // Lilt: groups of two eighths lean on the first one.
  const lilt = (u) => {
    const s = sec.swing;
    if (!s) return u;
    const pair = Math.floor(u / 2) * 2;
    const f = (u - pair) / 2;
    return pair + 2 * (f < 0.5 ? f * 2 * s : s + (f - 0.5) * 2 * (1 - s));
  };
  const time = (u) => start + at(sec.swing ? lilt(u) : u);

  const spans = [];
  chordBars.forEach((bar, b) => {
    let u = b * units;
    for (const { sym, len } of bar) {
      spans.push({ chord: parseChord(sym), from: u, to: u + len });
      u += len;
    }
  });
  const chordAt = (u) => spans.find((s) => u >= s.from - 1e-6 && u < s.to - 1e-6);

  const emit = (part, u, len, midi, vel, role, flags = {}) => {
    const cresc = part.cresc ?? sec.cresc;
    const swell = cresc ? cresc[0] + ((cresc[1] - cresc[0]) * u) / total : 1;
    const inBar = u % units;
    const accent = inBar === 0 ? 1.08 : groupStarts.has(inBar) ? 1 : 0.92;
    // Players are never perfectly together: up to 9 ms late, 5% louder or softer, the same every time.
    const loose = Math.abs(Math.sin((out.length + 1) * 12.9898) * 43758.5453) % 1;
    const t = time(u) + (role === 'drum' ? 0.003 : 0.009) * loose;
    vel *= 0.95 + 0.1 * loose;
    out.push({
      t, d: Math.max(0.03, (time(u + len) - time(u)) * (part.gate ?? 1)),
      i: part.i, m: midi === null ? null : midi + tr + 12 * (part.oct ?? 0),
      v: (part.v ?? 1) * vel * swell * accent, lay: part.lay ?? '', pan: part.pan,
      role, u, len, bar: Math.floor(u / units), sec: name, ...flags,
    });
  };

  for (const part of sec.parts) {
    const label = `${name}/${part.i}`;
    const from = (part.from ?? 0) * units;
    if (part.n) {
      const bars = parseBars(part.n);
      bars.forEach((bar, b) => {
        if (Math.abs(barLength(bar) - units) > 1e-6) throw new Error(`${label}: bar ${b + 1} has ${barLength(bar)} eighths, wants ${units}`);
      });
      if (from + bars.length * units > total) throw new Error(`${label}: ${bars.length} bars overrun the section`);
      let u = from;
      for (const { sym, len } of bars.flat()) {
        if (sym !== '-') emit(part, u, len, noteToMidi(sym.replace('*', '')), 1, 'melody', { free: sym.endsWith('*') });
        u += len;
      }
    } else if (part.pat) {
      const bars = parseBars(part.pat);
      const floor = noteToMidi(part.lo);
      bars.forEach((bar, b) => {
        if (Math.abs(barLength(bar) - units) > 1e-6) throw new Error(`${label}: pattern bar ${b + 1} has ${barLength(bar)} eighths, wants ${units}`);
      });
      const until = (part.to ?? chordBars.length) * units;
      for (let b = 0, u = from; u < until; b++) {
        for (const { sym, len } of bars[b % bars.length]) {
          if (sym !== '-') {
            // A held pattern note is re-struck where the harmony changes under it.
            for (let p = u; p < u + len - 1e-6;) {
              const { chord, to } = chordAt(p);
              const end = Math.min(u + len, to);
              const tones = voice(chord, floor);
              for (const c of sym.replace(/[[\]]/g, '')) {
                const base = lowest(chord.bass, floor);
                const m = c === 'r' ? base : c === 'R' ? base + 12 : c === 'f' ? lowest(chord.fifth, floor) : tones[Number(c)];
                if (m === undefined || Number.isNaN(m)) throw new Error(`${label}: bad pattern symbol "${c}"`);
                emit(part, p, end - p, m, 1, 'rfR'.includes(c) ? 'bass' : 'harmony');
              }
              p = end;
            }
          }
          u += len;
        }
      }
    } else if (part.d) {
      const bars = part.d.split('|').map((s) => s.trim());
      for (let b = part.from ?? 0; b < (part.to ?? chordBars.length); b++) {
        const row = bars[(b - (part.from ?? 0)) % bars.length];
        const step = units / row.length;
        if (step !== 1 && step !== 0.5) throw new Error(`${label}: drum bar "${row}" does not fit ${units} eighths`);
        [...row].forEach((c, k) => {
          const vel = { X: 1, x: 0.7, o: 0.4, '.': 0 }[c];
          if (vel === undefined) throw new Error(`${label}: bad drum symbol "${c}"`);
          if (vel) emit(part, b * units + k * step, step, null, vel, 'drum');
        });
      }
    } else throw new Error(`${label}: part needs n, pat or d`);
  }
  const barTimes = chordBars.map((_, b) => time(b * units));
  return { start, end: start + at(total), barTimes, bars: chordBars.length, units, meter: sec.meter, spans, tr, name, sec };
}

/** Turn a track into sorted events in seconds plus its loop points. */
export function flatten(track, id = 'track') {
  const events = [];
  const sections = [];
  let t = 0;
  let loopStart = 0;
  track.form.forEach((name, i) => {
    if (i === (track.loopFrom ?? 0)) loopStart = t;
    const sec = track.sections[name];
    if (!sec) throw new Error(`${id}: no section "${name}"`);
    const info = flattenSection(sec, `${id}.${name}`, t, events);
    sections.push(info);
    t = info.end;
  });
  events.sort((a, b) => a.t - b.t);
  return { id, events, sections, loop: track.loop !== false, loopStart, loopEnd: t };
}
