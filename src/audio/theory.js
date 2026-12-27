// Notation parsing, chord voicing and flattening of score data into timed events.
// Pure functions: no Web Audio here, so the score can be checked in Node.
//
// Melody:  'A4:2 F#4 -:1 | ...'  pitch[:length in eighths], '-' is a rest, bars split by '|'.
//          Lengths may be fractions, so 'A4:2/3' is one note of a triplet. Suffixes: '*' marks an intended
//          dissonance or a note from outside the key, '!' an accent, "'" a short, detached note.
// Chords:  'Dm:4 G/B:4 | A7:8'
// Pattern: '0:2 [12]:2 r f | ...' indexes the voiced chord; r = bass note, f = fifth, R = bass an octave up,
//          w = a step that leads into the bass of the next chord.
//          A part with `led: true` moves its voices to the nearest notes of the next chord, like players
//          would, within an octave and a half above `lo`; without it they are stacked from `lo` up.
// Drums:   'X..x..o.' one character per eighth. A bar with 2, 1.5 or 3 times as many characters is in
//          sixteenths, triplets or sixteenth triplets. 'X', 'x', 'o' loud to soft, 'd' a drag into the beat,
//          'r---' a roll held as long as the dashes go.
// Loudness: `level` makes a whole section louder or softer. `cresc: [0.5, 1, 0.8]` runs through any number of levels, evenly spaced over the section.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  sus4: [0, 5, 7], sus2: [0, 2, 7], 6: [0, 4, 7, 9], add9: [0, 2, 4, 7], 5: [0, 7], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
  aug: [0, 4, 8], m6: [0, 3, 7, 9], 9: [0, 2, 4, 7, 10], '7b9': [0, 1, 4, 7, 10], m9: [0, 2, 3, 7, 10], maj9: [0, 2, 4, 7, 11],
};
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  hijaz: [0, 1, 4, 5, 7, 8, 10],
};

/** Seconds the two small strokes of a drag come before its beat. */
export const DRAG_LEAD = 0.085;
const ROLL_OF = { snare: 'snareroll', crash: 'cymbalroll', bassdrum: 'bassroll' };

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
    fifth: (root + QUALITY[m[2]].find((i) => i >= 6 && i <= 8)) % 12,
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
      const [top, under = 1] = len === undefined ? [1] : len.split('/').map(Number);
      const n = top / under;
      if (!sym || !(n > 0)) throw new Error(`Bad token "${tok}" in "${body}"`);
      return { sym, len: n };
    }));
  }
  return bars;
}

/** The scale step beside the next bass note, on the side it is approached from. */
function leadIn(from, chord, floor, scale) {
  const target = lowest(chord.bass, floor);
  const side = from > target ? 1 : -1;
  const steps = target + side * 2 < floor ? [-side, -side * 2, -side * 3] : [side * 2, side, side * 3];
  return target + (steps.find((s) => scale.includes((target + s) % 12)) ?? steps[0]);
}

const barLength = (bar) => bar.reduce((sum, t) => sum + t.len, 0);
const lowest = (pc, floor) => floor + ((((pc - floor) % 12) + 12) % 12);

/** Chord tones upwards from a floor pitch, so consecutive chords stay close together. */
export function voice(chord, floor, count = 8) {
  const out = [];
  for (let m = floor; out.length < count; m++) if (chord.pcs.includes(m % 12)) out.push(m);
  return out;
}

/**
 * One voicing per chord, each voice going to the nearest useful note. Weighs the total distance moved,
 * parallel fifths and octaves with each other and the bass, and doubled or missing thirds.
 */
export function leadVoices(chords, floor, count) {
  let last = null;
  let lastBass = null;
  return chords.map((chord) => {
    const pool = voice(chord, floor, 12).filter((m) => m <= floor + 18);
    const third = chord.pcs.find((p) => [3, 4].includes((p - chord.root + 12) % 12));
    let best = null;
    const pick = (from, chosen) => {
      if (chosen.length === count) {
        const pcs = new Set(chosen.map((m) => m % 12));
        let cost = 6 * (Math.min(count, chord.pcs.length) - pcs.size);
        if (third !== undefined) cost += 7 * Math.abs(chosen.filter((m) => m % 12 === third).length - 1);
        if (chord.pcs.length > 3 && !pcs.has(chord.pcs.at(-1))) cost += 5;
        if (chosen.at(-1) - chosen[0] > 16) cost += 4;
        if (last) {
          chosen.forEach((m, i) => {
            cost += Math.abs(m - last[i]);
            const pairs = [...last.slice(0, i).map((o, k) => [o, chosen[k]]), [lastBass, chord.bass]];
            for (const [was, is] of pairs) {
              const gap = (((last[i] - was) % 12) + 12) % 12;
              if (m !== last[i] && was !== is && (gap === 0 || gap === 7) && (((m - is) % 12) + 12) % 12 === gap) cost += 5;
            }
          });
        } else cost += Math.abs(chosen.reduce((a, b) => a + b, 0) / count - floor - 7);
        if (!best || cost < best.cost) best = { cost, chosen: [...chosen] };
        return;
      }
      for (let i = from; i < pool.length; i++) pick(i + 1, [...chosen, pool[i]]);
    };
    pick(0, []);
    last = best.chosen;
    lastBass = chord.bass;
    return last;
  });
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

  const [tonic, mode] = sec.key.split(' ');
  const scale = SCALES[mode].map((i) => (i + pitchClass(tonic)) % 12);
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
    let swell = 1;
    if (cresc) {
      const x = (u / total) * (cresc.length - 1);
      const k = Math.min(cresc.length - 2, Math.floor(x));
      swell = cresc[k] + (cresc[k + 1] - cresc[k]) * (x - k);
    }
    // A tune breathes over four bars: it leans into the middle of the phrase and relaxes at its end.
    if (role === 'melody') swell *= 0.94 + 0.12 * Math.sin((Math.PI * (u % (4 * units))) / (4 * units));
    const inBar = u % units;
    const accent = inBar === 0 ? 1.08 : groupStarts.has(inBar) ? 1 : 0.92;
    // Players are never perfectly together: up to 9 ms late, 5% louder or softer, the same every time.
    const loose = Math.abs(Math.sin((out.length + 1) * 12.9898) * 43758.5453) % 1;
    const t = time(u) + (role === 'drum' ? 0.003 : 0.009) * loose;
    vel *= 0.95 + 0.1 * loose;
    out.push({
      t: Math.max(start, t - (flags.early ?? 0)), d: Math.max(0.03, (time(u + len) - time(u)) * (flags.gate ?? part.gate ?? 1)),
      i: flags.i ?? part.i, m: midi === null ? null : midi + tr + 12 * (part.oct ?? 0),
      v: (part.v ?? 1) * (sec.level ?? 1) * vel * swell * accent, lay: part.lay ?? '', pan: part.pan,
      role, u, len, bar: Math.floor(u / units), sec: name, p: sec.parts.indexOf(part), free: Boolean(flags.free),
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
        if (sym !== '-') {
          const [, note, marks] = /^(.*?)([*!']*)$/.exec(sym);
          emit(part, u, len, noteToMidi(note), marks.includes('!') ? 1.2 : 1, part.role ?? 'melody', { free: marks.includes('*'), gate: marks.includes("'") ? 0.5 : undefined });
        }
        u += len;
      }
    } else if (part.pat) {
      // A pattern shorter than the bar goes round until the bar is full.
      const bars = parseBars(part.pat).map((bar) => {
        const times = Math.round(units / barLength(bar));
        return Math.abs(barLength(bar) * times - units) < 1e-6 ? Array.from({ length: times }, () => bar).flat() : bar;
      });
      const floor = noteToMidi(part.lo);
      bars.forEach((bar, b) => {
        if (Math.abs(barLength(bar) - units) > 1e-6) throw new Error(`${label}: pattern bar ${b + 1} has ${barLength(bar)} eighths, wants ${units}`);
      });
      const until = (part.to ?? chordBars.length) * units;
      const highest = Math.max(2, ...bars.flat().flatMap(({ sym }) => [...sym].map(Number).filter((c) => c >= 0)));
      const led = part.led ? leadVoices(spans.map((s) => s.chord), floor, highest + 1) : null;
      for (let b = 0, u = from; u < until - 1e-6; b++, u = from + b * units) {
        for (const { sym, len } of bars[b % bars.length]) {
          if (sym !== '-') {
            // A held pattern note is re-struck where the harmony changes under it.
            for (let p = u; p < u + len - 1e-6;) {
              const span = chordAt(p);
              const { chord, to } = span;
              const end = Math.min(u + len, to);
              const tones = led ? led[spans.indexOf(span)] : voice(chord, floor);
              for (const c of sym.replace(/[[\]]/g, '')) {
                const base = lowest(chord.bass, floor);
                const m = c === 'r' ? base : c === 'w' ? leadIn(base, (spans[spans.indexOf(span) + 1] ?? spans[0]).chord, floor, scale) : c === 'R' ? base + 12 : c === 'f' ? lowest(chord.fifth, floor) : tones[Number(c)];
                if (m === undefined || Number.isNaN(m)) throw new Error(`${label}: bad pattern symbol "${c}"`);
                emit(part, p, end - p, m, 1, 'rfRw'.includes(c) ? 'bass' : 'harmony');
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
        if (![1, 1 / 2, 2 / 3, 1 / 3].some((s) => Math.abs(s - step) < 1e-6)) throw new Error(`${label}: drum bar "${row}" does not fit ${units} eighths`);
        [...row].forEach((c, k) => {
          if (c === '-') return;
          if (c === 'r') {
            const held = /^r-*/.exec(row.slice(k))[0].length;
            emit(part, b * units + k * step, held * step, null, 1, 'drum', { i: ROLL_OF[part.i] ?? part.i });
            return;
          }
          if (c === 'd') {
            const first = k === 0 && b === 0; // nothing may sound before the section
            emit(part, b * units + k * step, step, null, 0.85, 'drum', first ? {} : { i: 'drag', early: DRAG_LEAD });
            return;
          }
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
