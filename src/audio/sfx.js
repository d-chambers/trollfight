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

// Dialogue voices: a short vowel-like grunt. The engine varies pitch slightly per blip.
const grunt = (hz, vowel, d = 0.075, o = 'sawtooth') => [
  { o, f: [hz * 1.08, hz * 0.94], bp: vowel, q: 2.2, d, a: 0.008, v: 1, hold: true },
  { o: 'triangle', f: [hz, hz * 0.95], d, a: 0.008, v: 0.35, hold: true },
];

// prio: which voices survive when too many sound at once. gap: shortest time between repeats.
// loud: offset from the common loudness target, in dB. vary: random pitch spread in cents.
export const SFX = {
  ui_move: { prio: 1, loud: -8, layers: [{ i: 'wood', d: 0.05, v: 0.6 }, { o: 'triangle', f: 587, d: 0.03, v: 0.4 }] },
  ui_confirm: { prio: 3, loud: -4, layers: run('marimba', 'A4 D5', 0.06, { d: 0.2 }) },
  ui_cancel: { prio: 3, loud: -5, layers: run('marimba', 'D5 G4', 0.06, { d: 0.18 }) },
  ui_error: { prio: 3, loud: -4, layers: [{ i: 'bassoon', m: 'Eb3', d: 0.09, v: 0.9 }, { i: 'bassoon', m: 'D3', t: 0.12, d: 0.16, v: 0.9 }] },

  squad_select: { prio: 3, loud: -4, layers: [{ i: 'bodhran', v: 0.6 }, ...run('lute', 'D4 A4', 0.05, { d: 0.25 })] },
  squad_deploy: { prio: 5, loud: -1, layers: [{ i: 'stomp', v: 1 }, { i: 'stomp', t: 0.14, v: 0.8 }, ...run('horn', 'A3 D4 F#4', 0.12, { t: 0.05, d: 0.2 }), { i: 'horn', m: 'A4', t: 0.41, d: 0.4, v: 0.9 }] },
  march_order: { prio: 4, loud: -3, layers: [{ i: 'drag', v: 0.8 }, { i: 'drag', t: 0.12, v: 0.5 }, { i: 'stomp', t: 0.24, v: 0.9 }, { i: 'lute', m: 'D4', t: 0.24, d: 0.3, v: 0.6 }] },
  town_captured: { prio: 7, loud: 1, layers: [...run('trumpet', 'D4 F#4 A4', 0.11, { d: 0.12 }), { i: 'trumpet', m: 'D5', t: 0.33, d: 0.6, v: 0.9 }, { i: 'brass', m: 'D3', t: 0.33, d: 0.6, v: 0.8 }, { i: 'brass', m: 'A3', t: 0.33, d: 0.6, v: 0.8 }, { i: 'bell', m: 'D5', t: 0.33, d: 0.9, v: 0.6 }, { i: 'snare', v: 0.6 }, { i: 'crash', t: 0.33, v: 0.5 }] },
  town_lost: { prio: 7, loud: 0, layers: [{ i: 'bell', m: 'D3', d: 1.2, v: 1 }, ...run('brass', 'F3 D3', 0.24, { d: 0.22 }), { i: 'brass', m: 'C#3', t: 0.48, d: 0.7, v: 0.9 }, { i: 'drag', t: 0.48, v: 0.7 }, { i: 'wardrum', t: 0.48, v: 0.8 }] },

  card_draw: { prio: 5, loud: -3, layers: [swish(1800, 6000, 0.12, 0.8), { o: 'noise', hp: 3000, t: 0.13, d: 0.03, v: 0.8 }, ...run('celesta', 'A5 D6 E6', 0.07, { t: 0.14, d: 0.5, v: 0.5 })] },
  card_play: { prio: 7, loud: 1, layers: [{ o: 'noise', hp: 1800, d: 0.05, v: 0.9 }, thump(150, 0.7), ...run('harp', 'D4 A4 D5 E5 A5 D6', 0.045, { t: 0.05, d: 0.8, v: 0.7 }), { i: 'choir', m: 'D4', t: 0.12, d: 0.7, v: 0.8 }, { i: 'choir', m: 'A4', t: 0.12, d: 0.7, v: 0.8 }, { i: 'bell', m: 'D5', t: 0.3, d: 1, v: 0.5 }] },

  melee_light: { prio: 5, loud: -2, vary: 90, layers: [swish(900, 3200, 0.09, 0.5), crack(0.8, 0.06), { ...thump(190, 0.8, 0.06), d: 0.09 }] },
  melee_heavy: { prio: 6, loud: 1, vary: 70, layers: [swish(400, 1500, 0.16, 0.6), crack(0.8, 0.13), { ...thump(120, 1, 0.13), d: 0.28 }, { o: 'noise', lp: [900, 120], t: 0.13, d: 0.28, v: 0.9 }] },
  arrow: { prio: 5, loud: -3, vary: 120, layers: [{ o: 'triangle', f: [240, 130], d: 0.07, v: 0.7 }, swish(5200, 1800, 0.16, 0.7, 0.02), { ...crack(0.7, 0.19), d: 0.035 }, { ...thump(260, 0.6, 0.19), d: 0.06 }] },
  guard: { prio: 5, loud: -3, vary: 60, layers: [crack(0.5), ...[1180, 1770, 2930].map((f, k) => ({ o: 'triangle', f, d: 0.22 - k * 0.05, v: 0.4 - k * 0.1 })), { ...thump(160, 0.6), d: 0.08 }] },
  miss: { prio: 4, loud: -7, vary: 120, layers: [swish(700, 2600, 0.2, 0.8)] },
  critical: { prio: 7, loud: 2, vary: 40, layers: [crack(1), { ...thump(140, 1), d: 0.35 }, { o: 'noise', lp: [3000, 200], d: 0.35, v: 0.8 }, { o: 'square', f: [1480, 1480], lp: 4000, t: 0.02, d: 0.16, v: 0.25 }, { o: 'square', f: [2217, 2217], lp: 5000, t: 0.06, d: 0.22, v: 0.2 }, { i: 'crash', t: 0.01, v: 0.6 }] },
  death: { prio: 7, loud: -1, vary: 60, layers: [{ o: 'sawtooth', f: [220, 70], lp: [1600, 300], d: 0.55, a: 0.02, v: 0.6, vib: [9, 40] }, { ...thump(90, 0.9, 0.34), d: 0.25 }, { o: 'noise', lp: [700, 100], t: 0.34, d: 0.35, v: 0.7 }] },

  hit_fire: { prio: 6, loud: 0, vary: 60, layers: [{ o: 'noise', lp: [500, 4200, 700], d: 0.6, a: 0.07, v: 1 }, { o: 'noise', bp: [2400, 3600], q: 6, t: 0.12, d: 0.35, v: 0.5 }, { ...thump(110, 0.8, 0.08), d: 0.35 }] },
  hit_frost: { prio: 6, loud: -1, vary: 40, layers: [{ o: 'noise', hp: 5000, d: 0.4, a: 0.02, v: 0.45 }, ...run('celesta', 'D7 A6 F6 D6 A6', 0.045, { d: 0.4, v: 0.7 }), { o: 'triangle', f: [2637, 2349], t: 0.05, d: 0.5, v: 0.25 }, { ...crack(0.7, 0.2), d: 0.07 }] },
  hit_storm: { prio: 6, loud: 1, vary: 60, layers: [{ o: 'noise', hp: 2200, d: 0.08, v: 1 }, { o: 'sawtooth', f: [1800, 160], lp: 5000, d: 0.13, v: 0.5, vib: [55, 500] }, { o: 'noise', hp: 1500, t: 0.1, d: 0.06, v: 0.7 }, { o: 'noise', lp: [900, 90], t: 0.12, d: 0.75, v: 1 }] },
  hit_earth: { prio: 6, loud: 1, vary: 60, layers: [{ o: 'sine', f: [85, 38], d: 0.5, v: 1 }, { o: 'noise', lp: [600, 150], d: 0.5, a: 0.03, v: 1 }, ...[0.08, 0.17, 0.24, 0.35].map((t, k) => ({ o: 'noise', bp: 420 + k * 130, q: 3, t, d: 0.07, v: 0.8 - k * 0.12 }))] },
  hit_light: { prio: 6, loud: -1, vary: 0, layers: [...run('celesta', 'D5 F#5 A5 D6 F#6', 0.05, { d: 0.6, v: 0.6 }), { i: 'choir', m: 'D5', d: 0.4, v: 0.7 }, { i: 'choir', m: 'A5', d: 0.4, v: 0.5 }, { o: 'noise', hp: [3000, 7000], d: 0.35, a: 0.12, v: 0.3 }] },
  hit_dark: { prio: 6, loud: 0, vary: 0, layers: [{ o: 'sawtooth', f: [62, 98, 46], lp: [300, 1400, 200], d: 0.65, a: 0.12, v: 0.8 }, { i: 'choir', m: 'D3', d: 0.45, v: 0.8 }, { i: 'choir', m: 'G#3', d: 0.45, v: 0.7 }, { o: 'noise', bp: [1600, 200], q: 2, d: 0.5, a: 0.2, v: 0.6 }] },

  heal: { prio: 6, loud: -2, layers: [...run('harp', 'D5 F#5 A5 B5 D6', 0.07, { d: 0.6, v: 0.7 }), { i: 'flute', m: 'A5', t: 0.14, d: 0.45, v: 0.5 }, { i: 'celesta', m: 'F#6', t: 0.38, d: 0.7, v: 0.5 }] },
  buff: { prio: 5, loud: -3, layers: [...run('chip', 'D4 F#4 A4 D5', 0.055, { d: 0.07 }), { i: 'horn', m: 'D4', t: 0.16, d: 0.3, v: 0.7 }, { i: 'horn', m: 'A4', t: 0.16, d: 0.3, v: 0.6 }] },
  debuff: { prio: 5, loud: -3, layers: [...run('chip', 'D5 C5 Ab4 F4', 0.07, { d: 0.09 }), { o: 'sawtooth', f: [240, 90], lp: 700, t: 0.1, d: 0.4, v: 0.5, vib: [8, 60] }] },
  raise_dead: { prio: 7, loud: 0, layers: [{ i: 'bell', m: 'D3', d: 1.2, v: 0.7 }, { o: 'sawtooth', f: [48, 73], lp: [200, 800], d: 0.9, a: 0.3, v: 0.6 }, { i: 'choir', m: 'D4', t: 0.25, d: 0.6, v: 0.8 }, { i: 'choir', m: 'Eb4', t: 0.45, d: 0.4, v: 0.5 }, { i: 'drag', t: 0.7, v: 0.8 }, { i: 'drag', t: 0.86, v: 0.5 }, { i: 'drag', t: 0.94, v: 0.8 }] },

  level_up: { prio: 7, loud: 0, layers: [...run('trumpet', 'D4 F#4 A4 D5', 0.08, { d: 0.09, v: 0.8 }), { i: 'trumpet', m: 'F#5', t: 0.32, d: 0.4, v: 0.8 }, { i: 'horn', m: 'D4', t: 0.32, d: 0.4, v: 0.8 }, { i: 'horn', m: 'A4', t: 0.32, d: 0.4, v: 0.7 }, { i: 'celesta', m: 'D6', t: 0.34, d: 0.6, v: 0.4 }] },
  // The first two bars of the Hearthfolk tune, as a flourish.
  promotion: { prio: 8, loud: 1, layers: [...['A4 0 .2', 'F#4 .2 .2', 'G4 .4 .1', 'B4 .5 .2', 'A4 .7 .2', 'D5 .9 .8'].map((s) => { const [m, t, d] = s.split(' '); return { i: 'trumpet', m, t: Number(t), d: Number(d), v: 0.9 }; }), { i: 'brass', m: 'D3', t: 0, d: 0.35, v: 0.8 }, { i: 'brass', m: 'G3', t: 0.4, d: 0.28, v: 0.8 }, { i: 'brass', m: 'D3', t: 0.9, d: 0.8, v: 0.9 }, { i: 'brass', m: 'A3', t: 0.9, d: 0.8, v: 0.9 }, { i: 'horn', m: 'F#4', t: 0.9, d: 0.8, v: 0.9 }, { i: 'stomp', t: 0, v: 1 }, { i: 'stomp', t: 0.4, v: 0.8 }, { i: 'crash', t: 0.9, v: 0.6 }] },
  item_found: { prio: 7, loud: -2, layers: [...run('dulcimer', 'A4 B4 D5 E5', 0.09, { d: 0.25 }), { i: 'dulcimer', m: 'F#5', t: 0.4, d: 0.8, v: 0.9 }, { i: 'celesta', m: 'A5', t: 0.4, d: 0.8, v: 0.6 }] },
  coin: { prio: 4, loud: -5, layers: [{ o: 'triangle', f: 1976, d: 0.09, v: 0.8 }, { o: 'triangle', f: 2637, t: 0.06, d: 0.32, v: 0.8 }, { o: 'sine', f: 5274, t: 0.06, d: 0.12, v: 0.25 }] },

  day_break: { prio: 5, loud: -3, layers: [{ i: 'flute', m: 'A4', d: 0.25, v: 0.8 }, { i: 'flute', m: 'D5', t: 0.25, d: 0.25, v: 0.8 }, { i: 'flute', m: 'F#5', t: 0.5, d: 0.8, v: 0.8 }, { i: 'strings', m: 'D4', t: 0.2, d: 1, v: 0.9 }, { i: 'strings', m: 'A4', t: 0.2, d: 1, v: 0.8 }, ...[0.55, 0.75, 0.83].map((t) => ({ o: 'sine', f: [3300, 4100, 3500], t, d: 0.07, v: 0.12 }))] },
  night_fall: { prio: 5, loud: -3, layers: [{ i: 'bell', m: 'D4', d: 1.4, v: 0.8 }, { i: 'clarinet', m: 'A4', t: 0.1, d: 0.3, v: 0.7 }, { i: 'clarinet', m: 'F4', t: 0.4, d: 0.3, v: 0.7 }, { i: 'clarinet', m: 'D4', t: 0.7, d: 0.7, v: 0.7 }, { o: 'noise', bp: [300, 700, 300], d: 1.4, a: 0.5, v: 0.25 }] },
  battle_start: { prio: 8, loud: 2, layers: [{ i: 'wardrum', v: 1 }, { i: 'wardrum', t: 0.2, v: 0.8 }, { i: 'wardrum', t: 0.4, v: 1 }, { i: 'crash', t: 0.4, v: 0.8 }, ...['D3', 'A3', 'D4', 'F4'].map((m) => ({ i: 'brass', m, t: 0.4, d: 0.55, v: 0.9 })), { i: 'brass', m: 'D3', d: 0.12, v: 0.9 }, { i: 'brass', m: 'D3', t: 0.2, d: 0.12, v: 0.9 }] },
  pushback: { prio: 6, loud: -1, vary: 40, layers: [{ ...thump(120, 1), d: 0.18 }, { o: 'noise', bp: [900, 260], q: 1, t: 0.05, d: 0.5, a: 0.06, v: 0.9 }, { i: 'stomp', t: 0.3, v: 0.5 }, { i: 'stomp', t: 0.42, v: 0.35 }] },
  save: { prio: 4, loud: -5, layers: run('musicbox', 'A5 F#5 D6', 0.09, { d: 0.5, v: 0.7 }) },

  blip_gruff: { prio: 2, gap: 0.045, loud: -8, vary: 160, layers: grunt(98, [420, 620]) },
  blip_warm: { prio: 2, gap: 0.045, loud: -8, vary: 160, layers: grunt(147, [620, 900]) },
  blip_small: { prio: 2, gap: 0.045, loud: -9, vary: 220, layers: grunt(262, [900, 1500], 0.055, 'square') },
  blip_old: { prio: 2, gap: 0.045, loud: -8, vary: 200, layers: grunt(120, [350, 480], 0.095) },
  blip_huge: { prio: 2, gap: 0.06, loud: -6, vary: 90, layers: grunt(58, [260, 420], 0.12) },
  blip_pale: { prio: 2, gap: 0.045, loud: -9, vary: 0, layers: [{ i: 'choir', m: 'D4', d: 0.07, v: 1 }, { o: 'sine', f: 587, d: 0.07, a: 0.01, v: 0.3 }] },
};

export const SFX_ALIASES = { hit_physical: 'melee_light' };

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
