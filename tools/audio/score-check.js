// Checks the written score, before any sound is made: key, harmony on strong beats, ranges, form.

import { SCALES, pitchClass } from '../../src/audio/theory.js';

/** Eighth positions in a bar that carry the harmony. */
function strongBeats(meter) {
  if (meter.length === 2) return [0, meter[0]];
  if (meter.length === 4) return [0, meter[0] + meter[1]]; // 12/8
  if (meter[0] === 3) return [0, meter[0], meter[0] + meter[1]]; // 3+3+2
  return meter.at(-1) === 3 ? [0, meter[0] + meter[1]] : [0];
}

/** Sounding ranges (MIDI) that real players could cover; the reason a part sounds like its instrument. */
export const RANGES = {
  violins: [55, 96], violas: [48, 84], celli: [36, 74], basses: [26, 60], spiccato: [40, 88], tremolo: [48, 88],
  horns: [41, 77], horn: [41, 77], trumpets: [54, 84], trombones: [38, 72], tuba: [26, 58], choir: [48, 81], organ: [36, 96],
  flute: [60, 96], oboe: [58, 89], clarinet: [50, 91], bassoon: [34, 74],
  harp: [28, 103], celesta: [60, 108], pizz: [36, 84], tubular: [60, 77], timpani: [38, 57], timproll: [38, 57], piccolo: [74, 105], mutes: [54, 82], glock: [79, 108],
};

const clash = (a, b) => [1, 11].includes(Math.abs(a - b) % 12);

export function checkScore(flat) {
  const problems = [];
  let strong = 0;
  let consonant = 0;
  for (const s of flat.sections) {
    const [tonic, mode] = s.sec.key.split(' ');
    const scale = SCALES[mode].map((i) => (i + pitchClass(tonic)) % 12);
    const events = flat.events.filter((e) => e.m !== null && e.t >= s.start - 1e-6 && e.t < s.end - 1e-6 && e.sec === s.name);
    const chordAt = (u) => s.spans.find((c) => u >= c.from - 1e-6 && u < c.to - 1e-6).chord;
    for (const e of events) {
      const pc = (((e.m - s.tr) % 12) + 12) % 12;
      if (!e.free && !scale.includes(pc) && !chordAt(e.u).pcs.includes(pc)) problems.push(`${s.name} bar ${e.bar + 1} ${e.i}: pitch class ${pc} is outside ${s.sec.key} and the chord`);
      const [low, high] = RANGES[e.i];
      if (e.m < low || e.m > high) problems.push(`${s.name} bar ${e.bar + 1} ${e.i}: pitch ${e.m} is out of range`);
    }
    for (let bar = 0; bar < s.bars; bar++) {
      for (const beat of strongBeats(s.meter)) {
        const u = bar * s.units + beat;
        const chord = chordAt(u);
        const inChord = (e) => chord.pcs.includes((((e.m - s.tr) % 12) + 12) % 12);
        const on = events.filter((e) => e.u <= u + 1e-6 && e.u + e.len > u + 1e-6);
        for (const e of on.filter((x) => x.role === 'melody')) {
          strong++;
          if (inChord(e)) consonant++;
          else if (!e.free) problems.push(`${s.name} bar ${bar + 1} beat ${beat + 1} ${e.i}: ${e.m - s.tr} is not in ${chord.name}`);
        }
        for (const a of on) {
          for (const b of on) {
            if (a.m < b.m && clash(a.m, b.m) && !(inChord(a) && inChord(b)) && !a.free && !b.free) problems.push(`${s.name} bar ${bar + 1} beat ${beat + 1}: ${a.i} and ${b.i} clash`);
          }
        }
      }
    }
  }
  return { problems, strong, consonant };
}

/** The leading tune of every section: the first written melody of each, as [{ m, u, len }]. */
export function tunes(flat, lay = 'day') {
  return flat.sections.map((s) => {
    const own = flat.events.filter((e) => e.role === 'melody' && e.sec === s.name && (!e.lay || e.lay === lay) && e.t >= s.start - 1e-6 && e.t < s.end - 1e-6);
    const first = Math.min(...own.map((e) => e.p));
    const lead = own.filter((e) => e.p === first).sort((a, b) => a.u - b.u);
    return { section: s, notes: lead };
  }).filter(({ notes }) => notes.length > 8);
}

/** How singable a tune is: mostly steps and thirds, leaps that turn back, and one clear high point. */
export function tuneShape(notes) {
  const moves = notes.slice(1).map((n, i) => n.m - notes[i].m).filter((d) => d !== 0);
  const size = moves.map(Math.abs);
  const leaps = moves.slice(0, -1).map((d, i) => [d, moves[i + 1]]).filter(([d]) => Math.abs(d) > 5);
  const pitches = notes.map((n) => n.m);
  const top = Math.max(...pitches);
  return {
    range: top - Math.min(...pitches),
    steps: size.filter((d) => d <= 2).length / size.length,
    small: size.filter((d) => d <= 4).length / size.length,
    largest: Math.max(...size),
    recovered: leaps.length ? leaps.filter(([d, next]) => Math.sign(d) !== Math.sign(next) || Math.abs(next) <= 4).length / leaps.length : 1,
    peaks: notes.filter((n, i) => n.m === top && notes[i - 1]?.m !== top).length,
  };
}

/** Four-note figures (steps and lengths) of a piece's tunes, to tell how much two pieces share. */
export function figures(flat) {
  const out = new Set();
  for (const { notes } of tunes(flat)) {
    for (let i = 0; i + 4 < notes.length; i++) {
      out.add(notes.slice(i, i + 4).map((n, k) => `${notes[i + k + 1].m - n.m}:${n.len.toFixed(2)}`).join(' '));
    }
  }
  return out;
}

/** Share of the time in a pass of the loop that repeats an earlier section with the same tune and the same players. */
export function repetition(track) {
  const seen = new Set();
  const names = track.form.slice(track.loopFrom ?? 0);
  return names.filter((n) => seen.has(n) || !seen.add(n)).length / names.length;
}

/** Parallel fifths and octaves between the tune and the bass from one strong beat to the next. */
export function parallels(flat) {
  let found = 0;
  let moves = 0;
  for (const { section, notes } of tunes(flat)) {
    const low = flat.events.filter((e) => e.role === 'bass' && e.i === 'basses' && e.sec === section.name && e.t >= section.start - 1e-6 && e.t < section.end - 1e-6);
    let last = null;
    for (let bar = 0; bar < section.bars; bar++) {
      for (const beat of strongBeats(section.meter)) {
        const u = bar * section.units + beat;
        const at = (list) => list.find((e) => e.u <= u + 1e-6 && e.u + e.len > u + 1e-6)?.m;
        const [m, b] = [at(notes), at(low)];
        if (m === undefined || b === undefined) { last = null; continue; }
        if (last && last.m !== m && last.b !== b) {
          moves++;
          const gap = (m - b) % 12;
          if ((gap === 0 || gap === 7) && (last.m - last.b) % 12 === gap && Math.sign(m - last.m) === Math.sign(b - last.b)) found++;
        }
        last = { m, b };
      }
    }
  }
  return { found, moves };
}
