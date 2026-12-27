// Checks the written score, before any sound is made: key, harmony on strong beats, ranges, form.

import { SCALES, pitchClass } from '../../src/audio/theory.js';

/** Eighth positions in a bar that carry the harmony. */
function strongBeats(meter) {
  if (meter.length === 2) return [0, meter[0]];
  if (meter[0] === 3) return [0, meter[0], meter[0] + meter[1]]; // 3+3+2
  return meter.at(-1) === 3 ? [0, meter[0] + meter[1]] : [0];
}

/** Sounding ranges (MIDI) that real players could cover; the reason a part sounds like its instrument. */
export const RANGES = {
  violins: [55, 96], violas: [48, 84], celli: [36, 74], basses: [26, 60], spiccato: [40, 88], tremolo: [48, 88],
  horns: [41, 77], horn: [41, 77], trumpets: [54, 84], trombones: [38, 72], tuba: [26, 58], choir: [48, 81], organ: [36, 96],
  flute: [60, 96], oboe: [58, 89], clarinet: [50, 91], bassoon: [34, 74],
  harp: [28, 103], celesta: [60, 108], pizz: [36, 84], tubular: [60, 77], timpani: [38, 57],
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
      if (!scale.includes(pc) && !chordAt(e.u).pcs.includes(pc)) problems.push(`${s.name} bar ${e.bar + 1} ${e.i}: pitch class ${pc} is outside ${s.sec.key} and the chord`);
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
