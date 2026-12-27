// Mixer, music player and effect voices. Works on a live AudioContext or an offline one, so what
// the checks measure is what the game plays.

import { createChannel, hallImpulse, playNote, preparation } from './instruments.js';
import { flatten } from './theory.js';
import { TRACKS } from './tracks.js';
import { SFX, startSfx } from './sfx.js';
import { TRACK_LEVELS } from './levels.js';

export const LOOKAHEAD = 0.35; // seconds of music queued ahead
const LATE = 0.05; // notes missed by more than this are dropped instead of bunching up
const MAX_MUSIC_VOICES = 64;
const MAX_SFX = 14;
const MAX_SAME_SFX = 3;

const flats = new Map();
export function flatTrack(id) {
  if (!flats.has(id)) flats.set(id, flatten(TRACKS[id], id));
  return flats.get(id);
}

/** Straight line up to 0.8, then a curve that never reaches 1. Input is halved to allow overshoot. */
function softClip(ctx) {
  const pre = ctx.createGain();
  pre.gain.value = 0.5;
  const shaper = ctx.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i / 2048 - 1) * 2;
    const m = Math.abs(x);
    return m <= 0.8 ? x : Math.sign(x) * (0.8 + 0.19 * Math.tanh((m - 0.8) / 0.19));
  });
  pre.connect(shaper);
  return { input: pre, output: shaper };
}

/** Music and effects have separate buses and reverbs, so neither can change the other. */
export function createMixer(ctx, { limit = true } = {}) {
  const master = ctx.createGain();
  if (limit) {
    const clip = softClip(ctx);
    master.connect(clip.input);
    clip.output.connect(ctx.destination);
  } else master.connect(ctx.destination);
  const bus = (seconds) => {
    const out = ctx.createGain();
    out.connect(master);
    const hall = ctx.createConvolver();
    hall.normalize = false;
    hall.buffer = hallImpulse(ctx, seconds);
    hall.connect(out);
    return { out, hall };
  };
  const music = bus(2.2);
  // A little air, as the sections are generated without the top octave.
  const air = ctx.createBiquadFilter();
  air.type = 'highshelf'; air.frequency.value = 2800; air.gain.value = 3;
  music.out.disconnect();
  music.out.connect(air).connect(master);
  return { master, music, sfx: bus(1.1) };
}

export class Player {
  /** `layers` is a shared Set of active layer names; parts without a layer always play. */
  constructor(ctx, id, bus, layers) {
    this.ctx = ctx;
    this.id = id;
    this.flat = flatTrack(id);
    this.layers = layers;
    this.level = 10 ** ((TRACK_LEVELS[id] ?? 0) / 20);
    this.dry = ctx.createGain();
    this.wet = ctx.createGain();
    this.dry.gain.value = 0;
    this.wet.gain.value = 0;
    this.dry.connect(bus.out);
    this.wet.connect(bus.hall);
    this.channels = new Map();
    this.voices = new Set();
    this.peakVoices = 0;
    this.dropped = 0;
    this.done = false;
    this.looped = false;
    this.jobs = preparation(ctx, this.flat.events);
  }

  start(at, { from = 0, fade = 0 } = {}) {
    this.origin = at - from;
    const { events } = this.flat;
    this.next = events.findIndex((e) => e.t >= from - 1e-4);
    if (this.next < 0) this.next = events.length;
    this.fadeTo(1, at, fade);
  }

  fadeTo(value, at, seconds) {
    for (const { gain } of [this.dry, this.wet]) {
      const target = value * this.level;
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(at);
      else { gain.cancelScheduledValues(at); gain.setValueAtTime(gain.value, at); }
      if (seconds > 0.01) gain.setTargetAtTime(target, at, seconds / 4);
      else gain.setValueAtTime(target, at);
    }
  }

  /** Build samples a few at a time, well before they are needed, so starting a track does not hitch. */
  build(ms) {
    const stop = performance.now() + ms;
    while (this.jobs.length && performance.now() < stop) this.jobs.shift().run();
  }

  /** Queue every note that starts before `until` (context time). */
  schedule(until) {
    this.build(4);
    const { events, loop, loopStart, loopEnd } = this.flat;
    const now = this.ctx.currentTime;
    while (!this.done) {
      if (this.next >= events.length) {
        const end = this.origin + loopEnd;
        if (!loop) {
          if (now > end) this.done = true;
          return;
        }
        if (end >= until) return;
        this.origin += loopEnd - loopStart;
        this.looped = true;
        this.next = events.findIndex((e) => e.t >= loopStart - 1e-6);
      }
      const e = events[this.next];
      const t = this.origin + e.t;
      if (t >= until) return;
      this.next++;
      if (e.lay && !this.layers.has(e.lay)) continue;
      if (t < now - LATE) continue;
      this.play(e, Math.max(t, now));
    }
  }

  play(e, t) {
    if (this.voices.size >= MAX_MUSIC_VOICES && e.role !== 'melody' && e.role !== 'bass') {
      let sounding = 0;
      for (const v of this.voices) if (v.end > t) sounding++;
      if (sounding >= MAX_MUSIC_VOICES) { this.dropped++; return; }
    }
    const key = `${e.i}|${e.pan ?? ''}`;
    if (!this.channels.has(key)) this.channels.set(key, createChannel(this.ctx, e.i, this.dry, this.wet, e.pan));
    const voice = playNote(this.ctx, this.channels.get(key), e.i, e.m, t, e.d, e.v, (v) => this.voices.delete(v), e.t);
    this.voices.add(voice);
    this.peakVoices = Math.max(this.peakVoices, this.voices.size);
  }

  /** Seconds into the track. Scheduling crosses the loop join before the listener does. */
  position(at) {
    const { loopStart, loopEnd } = this.flat;
    const pos = at - this.origin;
    return this.looped && pos < loopStart ? pos + loopEnd - loopStart : pos;
  }

  /** Position moved back to the start of its bar. */
  barPosition(at) {
    const pos = this.position(at);
    let bar = 0;
    for (const s of this.flat.sections) for (const t of s.barTimes) if (t <= pos + 0.02) bar = t;
    return bar;
  }

  /** Fade out. Keep calling schedule() until the returned time, then close(). */
  stop(at, fade) {
    this.fadeTo(0, at, fade);
    return at + Math.max(0.05, fade * 1.5); // the fade is exponential: below -50 dB by then
  }

  close() {
    this.done = true;
    for (const v of this.voices) v.stop(this.ctx.currentTime);
    for (const c of this.channels.values()) c.close();
    this.dry.disconnect();
    this.wet.disconnect();
  }
}

/** Effect voices, limited in number. Effects compete only with each other, never with music. */
export class SfxVoices {
  constructor(ctx, bus) {
    this.ctx = ctx;
    this.bus = bus;
    this.voices = [];
    this.last = new Map();
  }

  play(id, options = {}) {
    const spec = SFX[id];
    const now = this.ctx.currentTime;
    if (now - (this.last.get(id) ?? -1) < (spec.gap ?? 0.03)) return false;
    this.sweep(now);
    const same = this.voices.filter((v) => v.id === id && !v.stopping);
    if (same.length >= MAX_SAME_SFX) this.steal(same[0], now);
    const live = this.voices.filter((v) => !v.stopping);
    if (live.length >= MAX_SFX) {
      const victim = live.reduce((a, b) => (b.prio < a.prio ? b : a));
      if (victim.prio > spec.prio) return false;
      this.steal(victim, now);
    }
    this.last.set(id, now);
    const cents = spec.vary ? (Math.random() * 2 - 1) * spec.vary : 0;
    const voice = startSfx(this.ctx, id, this.bus.out, this.bus.hall, now + 0.005, { cents, ...options });
    this.voices.push(Object.assign(voice, { id, prio: spec.prio, stopping: false }));
    return true;
  }

  steal(voice, now) {
    voice.stopping = true;
    voice.stop(now);
  }

  sweep(now) {
    this.voices = this.voices.filter((v) => {
      if (v.end > now) return true;
      v.close();
      return false;
    });
  }
}
