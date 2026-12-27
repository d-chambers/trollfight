// Sound effects as data. Each effect is a list of layers, either:
//   { i: 'celesta', m: 'D5', t, d, v }            an instrument from the score, so effects match the music
//   { o: 'sine'|'triangle'|'square'|'sawtooth'|'noise', f: [Hz, ...], t, d, a, v, lp, hp, bp, q, vib }
// t start, d length, a attack (seconds); f, lp, hp, bp take one value or a sweep; `hold` keeps the
// level up instead of decaying. Tuned effects use D major or D minor, like most of the score.

import { INSTRUMENTS, createChannel, noiseBuffer, playNote, prepare } from './instruments.js';
import { noteToMidi } from './theory.js';
import { SFX_LEVELS } from './levels.js';

const run = (i, notes, step, opt = {}) => notes.split(' ').map((m, k) => ({ i, m, t: (opt.t ?? 0) + k * step, d: opt.d ?? step * 1.5, v: opt.v ?? 0.8 }));
const thump = (f = 120, v = 0.9, t = 0) => ({ o: 'sine', f: [f, f * 0.4], t, d: 0.16, v });
const swish = (from, to, d = 0.14, v = 0.5, t = 0) => ({ o: 'noise', bp: [from, to], q: 1.2, t, d, a: d * 0.35, v });
const crack = (v = 0.8, t = 0) => ({ o: 'noise', hp: 1200, lp: 7000, t, d: 0.05, v });

// A pen on paper under dialogue, higher or lower with the speaker.
const quill = (hz, v = 0.8) => [
  { o: 'noise', bp: [hz * 9, hz * 6], q: 1.4, d: 0.035, a: 0.004, v },
  { o: 'triangle', f: [hz * 1.05, hz], d: 0.04, a: 0.004, v: 0.35 },
];
/** Steel: inharmonic high partials that ring for a moment. */
const ring = (f, d = 0.25, v = 0.35, t = 0) => [1, 1.52, 2.41, 3.37].map((r, k) => ({ o: 'triangle', f: f * r, t, d: d * (1 - k * 0.18), v: v * (1 - k * 0.2) }));
const chord = (i, notes, t, d, v) => notes.split(' ').map((m) => ({ i, m, t, d, v }));

/** Feet of a squad: not quite together, with a little harness. */
const feet = (t, v) => [0, 0.017, 0.031].flatMap((late, k) => [
  { o: 'noise', lp: [900 - k * 160, 180], t: t + late, d: 0.075, a: 0.004, v: v * (1 - k * 0.2) },
  { ...thump(105 + k * 14, v * 0.5, t + late), d: 0.06 },
]).concat({ o: 'noise', bp: [5200, 4300], q: 3, t: t + 0.03, d: 0.05, a: 0.01, v: v * 0.14 });
/** One throat in a crowd: a buzz through an open mouth, rising and falling. */
const shout = (hz, t, d, v) => ({ o: 'sawtooth', f: [hz * 0.8, hz * 1.12, hz * 1.05, hz * 0.72], bp: [620, 1050, 980, 700], q: 1.6, t, d, a: 0.09, v, hold: true, vib: [5 + (hz % 3), 45] });
const crowd = [147, 175, 196, 233, 262, 311, 349, 415].flatMap((hz, k) => [shout(hz, (k * 0.037) % 0.15, 0.75 + (k % 3) * 0.12, 0.3), shout(hz * 1.06, 0.62 + ((k * 0.053) % 0.17), 0.8 + (k % 3) * 0.14, 0.34)]);

// prio: which voices survive when too many sound at once. gap: shortest time between repeats.
// loud: offset from the common loudness target, in dB. vary: random pitch spread in cents.
export const SFX = {
  ui_move: { prio: 1, loud: -8, layers: [{ i: 'wood', d: 0.05, v: 0.6 }, { o: 'triangle', f: 587, d: 0.03, v: 0.3 }] },
  ui_confirm: { prio: 3, loud: -4, layers: run('harp', 'A4 D5', 0.055, { d: 0.25 }) },
  ui_cancel: { prio: 3, loud: -5, layers: run('harp', 'D5 A4', 0.055, { d: 0.2 }) },
  ui_error: { prio: 3, loud: -4, layers: [{ i: 'bassoon', m: 'Eb3', d: 0.09, v: 0.9 }, { i: 'bassoon', m: 'D3', t: 0.12, d: 0.16, v: 0.9 }] },
  save: { prio: 4, loud: -5, layers: run('celesta', 'A5 F#5 D6', 0.09, { d: 0.5, v: 0.7 }) },

  squad_select: { prio: 3, loud: -4, layers: [{ i: 'tenordrum', v: 0.5 }, ...run('pizz', 'D4 A4', 0.05, { d: 0.25 })] },
  march_order: { prio: 4, loud: -3, layers: [{ i: 'snare', v: 0.8 }, { i: 'snare', t: 0.09, v: 0.5 }, { i: 'snare', t: 0.18, v: 0.9 }, { i: 'horns', m: 'D4', t: 0.18, d: 0.25, v: 0.7 }, { i: 'horns', m: 'A3', t: 0.18, d: 0.25, v: 0.6 }] },
  marching: { prio: 2, gap: 0.5, loud: -9, vary: 90, layers: [...feet(0, 0.9), ...feet(0.27, 0.7), ...feet(0.54, 0.85), ...feet(0.81, 0.65)] },
  enemy_sighted: { prio: 7, loud: 0, layers: [{ i: 'horns', m: 'A3', d: 0.14, v: 0.9 }, { i: 'horns', m: 'A3', t: 0.18, d: 0.1, v: 0.8 }, { i: 'horns', m: 'E4', t: 0.3, d: 0.85, v: 1.1 }, { i: 'horn', m: 'A3', t: 0.3, d: 0.85, v: 0.7 }, { i: 'timpani', m: 'A2', t: 0.3, v: 0.5 }] },
  squad_deploy: { prio: 5, loud: -1, layers: [{ i: 'bassdrum', v: 0.8 }, { i: 'snareroll', t: 0, d: 0.4, v: 0.4 }, ...run('horns', 'A3 D4', 0.14, { t: 0.05, d: 0.13 }), { i: 'horns', m: 'F#4', t: 0.33, d: 0.5, v: 0.9 }, { i: 'horns', m: 'D4', t: 0.33, d: 0.5, v: 0.7 }] },
  contact: { prio: 8, loud: 2, layers: [{ i: 'timpani', m: 'D2', v: 1 }, { i: 'timpani', m: 'D2', t: 0.18, v: 0.7 }, { i: 'timpani', m: 'D2', t: 0.36, v: 1 }, { i: 'crash', t: 0.36, v: 0.8 }, { i: 'trombones', m: 'D3', d: 0.12, v: 0.9 }, { i: 'trombones', m: 'D3', t: 0.18, d: 0.12, v: 0.9 }, ...chord('trombones', 'D3 A3', 0.36, 0.55, 0.9), ...chord('trumpets', 'D4 F4', 0.36, 0.55, 0.8)] },
  town_freed: { prio: 7, loud: 1, layers: [...run('trumpets', 'D4 F#4 A4', 0.11, { d: 0.11 }), { i: 'trumpets', m: 'D5', t: 0.33, d: 0.6, v: 0.9 }, ...chord('trombones', 'D3 A3 F#4', 0.33, 0.6, 0.7), { i: 'tubular', m: 'D5', t: 0.33, d: 0.9, v: 0.6 }, { i: 'snare', v: 0.6 }, { i: 'crash', t: 0.33, v: 0.5 }] },
  cheer: { prio: 7, loud: -2, layers: [...crowd, { o: 'noise', bp: [900, 1500, 1200, 800], q: 0.8, d: 1.6, a: 0.25, v: 0.5, hold: true }] },
  town_lost: { prio: 7, loud: 0, layers: [{ i: 'tubular', m: 'D4', d: 1.2, v: 1 }, ...run('trombones', 'F3 D3', 0.24, { d: 0.22 }), { i: 'trombones', m: 'C#3', t: 0.48, d: 0.7, v: 0.9 }, { i: 'bassdrum', t: 0.48, v: 0.8 }] },
  day_break: { prio: 5, loud: -3, layers: [...run('flute', 'A4 D5', 0.25, { d: 0.25 }), { i: 'flute', m: 'F#5', t: 0.5, d: 0.8, v: 0.8 }, ...chord('violas', 'D4 A4', 0.2, 1, 0.7), { i: 'harp', m: 'D4', t: 0.5, d: 0.8, v: 0.5 }] },
  night_fall: { prio: 5, loud: -3, layers: [{ i: 'tubular', m: 'D4', d: 1.4, v: 0.8 }, ...run('clarinet', 'A4 F4', 0.3, { t: 0.1, d: 0.3, v: 0.7 }), { i: 'clarinet', m: 'D4', t: 0.7, d: 0.7, v: 0.7 }, { i: 'basses', m: 'D2', t: 0.1, d: 1.2, v: 0.5 }] },
  item_found: { prio: 7, loud: -2, layers: [...run('harp', 'A4 B4 D5 E5', 0.09, { d: 0.4 }), { i: 'harp', m: 'F#5', t: 0.4, d: 0.8, v: 0.9 }, { i: 'celesta', m: 'A5', t: 0.4, d: 0.8, v: 0.6 }] },
  coin: { prio: 4, loud: -5, layers: [...ring(1850, 0.1, 0.5), ...ring(2350, 0.3, 0.6, 0.07)] },

  page: { prio: 3, loud: -8, vary: 70, layers: [swish(2200, 5200, 0.16, 0.7), swish(4200, 1700, 0.12, 0.5, 0.13), { ...crack(0.3, 0.24), d: 0.03 }] },
  card_draw: { prio: 5, loud: -3, layers: [swish(1800, 6000, 0.12, 0.8), { o: 'noise', hp: 3000, t: 0.13, d: 0.03, v: 0.8 }, ...run('celesta', 'A5 D6 E6', 0.07, { t: 0.14, d: 0.5, v: 0.5 })] },
  card_play: { prio: 7, loud: 1, layers: [{ o: 'noise', hp: 1800, d: 0.05, v: 0.9 }, thump(150, 0.7), ...run('harp', 'D4 A4 D5 E5 A5 D6', 0.045, { t: 0.05, d: 0.8, v: 0.7 }), ...chord('choir', 'D4 A4', 0.12, 0.7, 0.8), { i: 'tubular', m: 'D5', t: 0.3, d: 1, v: 0.5 }] },

  sword: { prio: 5, loud: -1, vary: 80, layers: [swish(1200, 4200, 0.09, 0.5), crack(0.8, 0.06), ...ring(1240, 0.2, 0.3, 0.06), { ...thump(180, 0.7, 0.06), d: 0.09 }] },
  blunt: { prio: 6, loud: 1, vary: 70, layers: [swish(350, 1200, 0.15, 0.5), { ...thump(115, 1, 0.12), d: 0.28 }, { o: 'noise', lp: [1100, 140], t: 0.12, d: 0.24, v: 0.9 }, { i: 'wood', t: 0.12, v: 0.4 }] },
  arrow: { prio: 5, loud: -3, vary: 120, layers: [{ o: 'triangle', f: [240, 130], d: 0.07, v: 0.7 }, swish(5200, 1800, 0.16, 0.7, 0.02), { ...crack(0.7, 0.19), d: 0.035 }, { ...thump(260, 0.6, 0.19), d: 0.06 }] },
  claw: { prio: 5, loud: -1, vary: 100, layers: [0, 0.05, 0.1].flatMap((t, k) => [swish(3800 - k * 500, 1300, 0.08, 0.9 - k * 0.15, t)]).concat({ o: 'sawtooth', f: [130, 85], lp: [900, 300], d: 0.2, a: 0.02, v: 0.45, vib: [32, 180] }) },
  bite: { prio: 5, loud: 0, vary: 80, layers: [{ o: 'sawtooth', f: [95, 150], lp: [400, 1100], d: 0.12, a: 0.03, v: 0.5, vib: [28, 200] }, crack(1, 0.13), { ...crack(0.6, 0.17), d: 0.03 }, { ...thump(150, 0.9, 0.13), d: 0.12 }] },
  guard: { prio: 5, loud: -3, vary: 60, layers: [crack(0.5), ...ring(880, 0.24, 0.4), { ...thump(160, 0.6), d: 0.08 }] },
  miss: { prio: 4, loud: -7, vary: 120, layers: [swish(700, 2600, 0.2, 0.8)] },
  critical: { prio: 7, loud: 2, vary: 40, layers: [crack(1), { ...thump(140, 1), d: 0.35 }, { o: 'noise', lp: [3000, 200], d: 0.35, v: 0.8 }, ...ring(1480, 0.35, 0.3, 0.02), { i: 'crash', t: 0.01, v: 0.6 }] },

  // The special attacks of bosses: a breath, then something very heavy comes down.
  special: { prio: 9, loud: 3, layers: [{ i: 'cymbalroll', d: 0.42, v: 0.7 }, { o: 'sawtooth', f: [40, 92], lp: [160, 900], d: 0.42, a: 0.3, v: 0.5, hold: true }, { o: 'sine', f: [105, 34], t: 0.44, d: 0.9, v: 1.2 }, { i: 'bassdrum', t: 0.44, v: 1 }, { i: 'gong', t: 0.44, v: 0.8 }, { o: 'noise', lp: [2600, 110], t: 0.44, d: 0.9, v: 0.9 }, ...chord('trombones', 'D2 A2 Eb3', 0.44, 0.7, 0.9), { i: 'crash', t: 0.45, v: 0.5 }] },

  fire: { prio: 6, loud: 0, vary: 60, layers: [{ o: 'noise', lp: [500, 4200, 700], d: 0.7, a: 0.07, v: 1 }, { o: 'noise', bp: [2400, 3600], q: 6, t: 0.12, d: 0.4, v: 0.5 }, { ...thump(110, 0.8, 0.08), d: 0.35 }] },
  ice: { prio: 6, loud: -1, vary: 40, layers: [{ o: 'noise', hp: 5000, d: 0.4, a: 0.02, v: 0.45 }, ...run('celesta', 'D7 A6 F6 D6 A6', 0.045, { d: 0.4, v: 0.7 }), ...ring(2637, 0.4, 0.18, 0.05), { ...crack(0.7, 0.2), d: 0.07 }] },
  lightning: { prio: 6, loud: 1, vary: 60, layers: [{ o: 'noise', hp: 2200, d: 0.08, v: 1 }, { o: 'sawtooth', f: [1800, 160], lp: 5000, d: 0.13, v: 0.5, vib: [55, 500] }, { o: 'noise', hp: 1500, t: 0.1, d: 0.06, v: 0.7 }, { o: 'noise', lp: [900, 90], t: 0.12, d: 0.75, v: 1 }] },
  dark: { prio: 6, loud: 0, layers: [{ o: 'sawtooth', f: [62, 98, 46], lp: [300, 1400, 200], d: 0.65, a: 0.12, v: 0.8 }, ...chord('choir', 'D3 G#3', 0, 0.45, 0.8), { o: 'noise', bp: [1600, 200], q: 2, d: 0.5, a: 0.2, v: 0.6 }] },
  holy: { prio: 6, loud: -1, layers: [...run('celesta', 'D5 F#5 A5 D6 F#6', 0.05, { d: 0.6, v: 0.6 }), ...chord('choir', 'D5 A5', 0, 0.5, 0.7), { i: 'tubular', m: 'D5', t: 0.05, d: 0.8, v: 0.4 }, { o: 'noise', hp: [3000, 7000], d: 0.35, a: 0.12, v: 0.25 }] },
  earth: { prio: 6, loud: 1, vary: 60, layers: [{ o: 'sine', f: [85, 38], d: 0.5, v: 1 }, { o: 'noise', lp: [600, 150], d: 0.5, a: 0.03, v: 1 }, ...[0.08, 0.17, 0.24, 0.35].map((t, k) => ({ o: 'noise', bp: 420 + k * 130, q: 3, t, d: 0.07, v: 0.8 - k * 0.12 }))] },

  heal: { prio: 6, loud: -2, layers: [...run('harp', 'D5 F#5 A5 B5 D6', 0.07, { d: 0.6, v: 0.7 }), { i: 'flute', m: 'A5', t: 0.14, d: 0.45, v: 0.5 }, { i: 'celesta', m: 'F#6', t: 0.38, d: 0.7, v: 0.5 }] },
  stun: { prio: 5, loud: -2, vary: 40, layers: [{ ...thump(210, 0.8), d: 0.1 }, ...ring(1100, 0.5, 0.3), { o: 'triangle', f: [740, 660, 740, 660, 700], t: 0.08, d: 0.5, a: 0.03, v: 0.35, vib: [9, 90] }] },
  charm: { prio: 5, loud: -3, layers: [...run('harp', 'E5 G#5 B5 D#6', 0.08, { d: 0.6, v: 0.6 }), { i: 'oboe', m: 'B4', t: 0.05, d: 0.3, v: 0.6 }, { i: 'oboe', m: 'C5', t: 0.35, d: 0.45, v: 0.6 }] },
  buff: { prio: 5, loud: -3, layers: [...run('horns', 'D4 A4', 0.1, { d: 0.1 }), ...chord('horns', 'D4 F#4', 0.2, 0.35, 0.7), { i: 'timpani', m: 'D3', t: 0.2, v: 0.6 }] },
  debuff: { prio: 5, loud: -3, layers: [...run('tremolo', 'D4 C#4 C4 B3', 0.09, { d: 0.12 }), { o: 'sawtooth', f: [240, 90], lp: 700, t: 0.1, d: 0.4, v: 0.4, vib: [8, 60] }] },
  raise_dead: { prio: 7, loud: 0, layers: [{ i: 'gong', v: 0.7 }, { o: 'sawtooth', f: [48, 73], lp: [200, 800], d: 0.9, a: 0.3, v: 0.5 }, { i: 'choir', m: 'D4', t: 0.25, d: 0.6, v: 0.8 }, { i: 'choir', m: 'Eb4', t: 0.45, d: 0.4, v: 0.5 }] },

  level_up: { prio: 7, loud: 0, layers: [...run('trumpets', 'D4 F#4 A4', 0.09, { d: 0.09, v: 0.8 }), { i: 'trumpets', m: 'D5', t: 0.27, d: 0.45, v: 0.8 }, ...chord('horns', 'F#4 A4', 0.27, 0.45, 0.7), { i: 'celesta', m: 'D6', t: 0.29, d: 0.6, v: 0.4 }] },
  // The motif of the score in major, as a flourish.
  class_change: { prio: 8, loud: 1, layers: [{ i: 'snareroll', d: 0.5, v: 0.4 }, { i: 'trumpets', m: 'A4', d: 0.36, v: 0.9 }, { i: 'trumpets', m: 'D4', t: 0.36, d: 0.12, v: 0.9 }, { i: 'trumpets', m: 'F#4', t: 0.48, d: 0.24, v: 0.9 }, { i: 'trumpets', m: 'A4', t: 0.72, d: 0.9, v: 0.9 }, { i: 'trumpets', m: 'D5', t: 0.72, d: 0.9, v: 0.8 }, ...chord('trombones', 'D3 A3', 0, 0.4, 0.7), ...chord('trombones', 'D3 A3 F#4', 0.72, 0.9, 0.7), { i: 'timpani', m: 'D3', t: 0.72, v: 0.9 }, { i: 'crash', t: 0.72, v: 0.6 }] },
  death: { prio: 7, loud: -1, vary: 60, layers: [{ o: 'noise', bp: [900, 260], q: 1.5, d: 0.3, a: 0.03, v: 0.6 }, { ...thump(90, 0.9, 0.26), d: 0.25 }, { o: 'noise', lp: [700, 100], t: 0.26, d: 0.35, v: 0.8 }, ...ring(620, 0.25, 0.14, 0.28)] },
  squad_beaten: { prio: 8, loud: 1, layers: [{ i: 'bassdrum', v: 1 }, { i: 'gong', v: 0.5 }, ...run('trombones', 'A3 F3 E3', 0.22, { d: 0.21, v: 0.8 }), ...chord('trombones', 'D3 A3', 0.66, 0.8, 0.9), { i: 'timpani', m: 'D2', t: 0.66, v: 0.9 }] },
  knockback: { prio: 6, loud: -1, vary: 40, layers: [{ ...thump(120, 1), d: 0.18 }, { o: 'noise', bp: [900, 260], q: 1, t: 0.05, d: 0.5, a: 0.06, v: 0.9 }, { ...thump(90, 0.6, 0.3), d: 0.1 }, { ...thump(80, 0.4, 0.42), d: 0.1 }] },

  text_low: { prio: 2, gap: 0.045, loud: -10, vary: 160, layers: quill(150) },
  text_mid: { prio: 2, gap: 0.045, loud: -10, vary: 160, layers: quill(230) },
  text_high: { prio: 2, gap: 0.045, loud: -11, vary: 160, layers: quill(340) },
};

/** Other names in use. */
export const SFX_ALIASES = {
  order: 'march_order', squad_depart: 'squad_deploy', battle_start: 'contact', town_captured: 'town_freed', promotion: 'class_change', pushback: 'knockback',
  blade: 'sword', blow: 'blunt', enemy_horn: 'enemy_sighted', march_feet: 'marching', boss_special: 'special',
  physical: 'sword', poison: 'debuff', slash: 'sword',
};

const DB = (x) => 10 ** (x / 20);

function ramp(param, value, t, d) {
  const points = Array.isArray(value) ? value : [value];
  param.setValueAtTime(points[0], t);
  points.slice(1).forEach((v, k) => param.exponentialRampToValueAtTime(v, t + (d * (k + 1)) / (points.length - 1)));
}

/** Build what one effect needs, so its first use does not hitch. */
export function prepareSfx(ctx, id) {
  noiseBuffer(ctx);
  prepare(ctx, SFX[id].layers.filter((l) => l.i).map((l) => ({ i: l.i, m: l.m ? noteToMidi(l.m) : null })));
}

/** Start an effect. Returns { end, stop(at) }; everything is torn down when it finishes. */
export function startSfx(ctx, id, dry, wet, t, { volume = 1, pan = 0, cents = 0 } = {}) {
  const spec = SFX[id];
  const out = ctx.createGain();
  out.gain.value = volume * DB(SFX_LEVELS[id] ?? 0);
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  out.connect(panner).connect(dry);
  const small = ctx.createGain();
  small.gain.value = 0.35 * out.gain.value;
  small.connect(wet);

  const sources = [];
  const notes = [];
  const channels = new Map();
  let end = t;
  for (const l of spec.layers) {
    const at = t + (l.t ?? 0);
    if (l.i) {
      if (!channels.has(l.i)) channels.set(l.i, createChannel(ctx, l.i, out, small, 0));
      const dur = l.d ?? INSTRUMENTS[l.i].len;
      const n = playNote(ctx, channels.get(l.i), l.i, l.m ? noteToMidi(l.m) : null, at, dur, l.v ?? 1);
      notes.push(n);
      end = Math.max(end, n.end);
      continue;
    }
    const d = l.d;
    const a = l.a ?? 0.002;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(l.v, at + a);
    if (l.hold) {
      amp.gain.setValueAtTime(l.v, at + d * 0.7);
      amp.gain.linearRampToValueAtTime(0, at + d);
    } else {
      amp.gain.setTargetAtTime(0, at + a, d / 4);
    }
    const stop = at + a + (l.hold ? d : d * 1.6);
    let src;
    if (l.o === 'noise') {
      src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx);
      src.loop = true;
      src.start(at, ((l.t ?? 0) * 0.37) % 1);
    } else {
      src = ctx.createOscillator();
      src.type = l.o;
      ramp(src.frequency, l.f, at, d);
      src.detune.value = cents;
      if (l.vib) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = l.vib[0];
        const depth = ctx.createGain();
        depth.gain.value = l.vib[1];
        lfo.connect(depth).connect(src.detune);
        lfo.start(at);
        lfo.stop(stop);
        sources.push(lfo);
      }
      src.start(at);
    }
    src.stop(stop);
    let node = src;
    for (const [key, type] of [['lp', 'lowpass'], ['hp', 'highpass'], ['bp', 'bandpass']]) {
      if (!l[key]) continue;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.Q.value = l.q ?? 0.7;
      ramp(f.frequency, l[key], at, d);
      if (cents && l.o === 'noise') f.detune.value = cents;
      node = node.connect(f);
    }
    node.connect(amp).connect(out);
    sources.push(src);
    end = Math.max(end, stop);
  }
  const close = () => {
    for (const c of channels.values()) c.close();
    out.disconnect(); panner.disconnect(); small.disconnect();
  };
  return {
    end,
    close,
    stop(at) {
      out.gain.setTargetAtTime(0, at, 0.006);
      small.gain.setTargetAtTime(0, at, 0.006);
      for (const s of sources) s.stop(at + 0.05);
      for (const n of notes) n.stop(at);
      this.end = at + 0.07;
    },
  };
}
