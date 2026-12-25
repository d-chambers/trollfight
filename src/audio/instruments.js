// Instruments: short synthesized samples and small looped waveforms, in the manner of a 16-bit
// console's sample chip. Everything is generated from numbers here; there are no audio files.

const RATE = 32000;

/** Small seeded generator, so every render of a sound is identical. */
export function noiseSource(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) / 2147483648) - 1;
  };
}

// ---- Sustained voices -------------------------------------------------------------------

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const pulse = (duty, n = 20) => range(n).map((h) => Math.sin(Math.PI * h * duty) / h);
const saw = (tilt = 1, n = 24) => range(n).map((h) => 1 / h ** tilt);

// wave: harmonic levels; form: resonances [Hz, width, gain] that stay put as pitch moves.
// g: level, a/d/s/r: envelope, two: cents between paired oscillators, vib: [Hz, cents, delay],
// lp: channel low-pass in Hz, chiff: breath noise at the attack, send: reverb, pan: stereo place.
const VOICES = {
  fiddle: { wave: saw(1.05), form: [[480, 200, 1.2], [1250, 400, 1], [2700, 700, 0.8]], g: 0.24, a: 0.045, d: 0.25, s: 0.82, r: 0.12, vib: [5.6, 13, 0.18], lp: 7000, chiff: 0.05, send: 0.3, pan: 0.15 },
  concertina: { wave: pulse(0.3), g: 0.25, a: 0.03, d: 0.3, s: 0.85, r: 0.09, two: 9, lp: 4800, send: 0.22, pan: -0.15 },
  whistle: { wave: [1, 0.28, 0.1, 0.03], g: 0.22, a: 0.025, d: 0.2, s: 0.85, r: 0.1, vib: [5.2, 14, 0.22], lp: 7000, chiff: 0.16, send: 0.38, pan: 0.1 },
  flute: { wave: [1, 0.42, 0.2, 0.07, 0.03], g: 0.22, a: 0.05, d: 0.3, s: 0.85, r: 0.16, vib: [4.8, 11, 0.25], lp: 5000, chiff: 0.1, send: 0.42, pan: -0.1 },
  clarinet: { wave: [1, 0.05, 0.55, 0.05, 0.3, 0.04, 0.14, 0.02, 0.07], g: 0.2, a: 0.04, d: 0.3, s: 0.85, r: 0.12, vib: [4.6, 5, 0.3], lp: 3600, send: 0.3, pan: -0.2 },
  bassoon: { wave: saw(1.2, 16), form: [[450, 180, 1.8], [1100, 300, 0.7]], g: 0.24, a: 0.035, d: 0.2, s: 0.8, r: 0.1, vib: [4.6, 5, 0.3], lp: 2600, send: 0.25, pan: 0.2 },
  horn: { wave: [1, 0.72, 0.45, 0.24, 0.12, 0.06, 0.03], g: 0.24, a: 0.07, d: 0.3, s: 0.85, r: 0.2, vib: [4.4, 5, 0.4], lp: 3000, send: 0.42, pan: -0.25 },
  trumpet: { wave: [0.8, 1, 0.92, 0.7, 0.5, 0.36, 0.24, 0.16, 0.1, 0.06], g: 0.21, a: 0.025, d: 0.16, s: 0.8, r: 0.1, vib: [5.2, 8, 0.3], lp: 6800, send: 0.32, pan: 0.2 },
  brass: { wave: saw(1.15, 18), g: 0.22, a: 0.04, d: 0.25, s: 0.78, r: 0.14, two: 8, lp: 3000, send: 0.34, pan: -0.1 },
  tuba: { wave: [1, 0.6, 0.35, 0.16, 0.07], g: 0.34, a: 0.03, d: 0.2, s: 0.75, r: 0.1, lp: 1100, send: 0.12, pan: 0 },
  strings: { wave: saw(1.25), g: 0.12, a: 0.16, d: 0.5, s: 0.88, r: 0.4, two: 11, lp: 4200, send: 0.42, pan: 0 },
  spiccato: { wave: saw(1.1), g: 0.17, a: 0.008, d: 0.09, s: 0.3, r: 0.07, two: 9, lp: 5200, send: 0.26, pan: -0.2 },
  tremolo: { wave: saw(1.25), g: 0.12, a: 0.12, d: 0.5, s: 0.9, r: 0.3, two: 14, trem: [9, 0.4], lp: 2600, send: 0.4, pan: 0 },
  choir: { wave: saw(1, 26), form: [[620, 160, 2.2], [1080, 200, 1.2], [2600, 450, 0.35]], g: 0.18, a: 0.2, d: 0.6, s: 0.9, r: 0.45, two: 10, vib: [4.9, 9, 0.3], lp: 4200, send: 0.5, pan: 0 },
  organ: { wave: [1, 0.8, 0.3, 0.55, 0.08, 0.2, 0.03, 0.3], g: 0.15, a: 0.05, d: 0.2, s: 0.95, r: 0.2, two: 4, lp: 3800, send: 0.5, pan: 0 },
  chip: { wave: pulse(0.25), g: 0.13, a: 0.006, d: 0.12, s: 0.6, r: 0.06, vib: [6, 10, 0.2], lp: 6500, send: 0.2, pan: 0.25 },
  drone: { wave: saw(1.3, 14), g: 0.16, a: 0.3, d: 0.5, s: 0.95, r: 0.5, two: 6, lp: 900, send: 0.2, pan: 0 },
};

// ---- Struck and plucked voices ----------------------------------------------------------

const string = (pluck, decay, damp, n = 14) => range(n).map((h) => [h * Math.sqrt(1 + 0.00012 * h * h), Math.abs(Math.sin(Math.PI * h * pluck)) / h, decay / (1 + damp * (h - 1))]);

// partials: [frequency ratio, level, decay seconds]. ring: release after the note ends.
const PLUCKS = {
  lute: { partials: string(0.18, 0.9, 0.28), len: 1.6, click: 0.12, g: 0.42, ring: 0.18, send: 0.24, pan: -0.3 },
  harp: { partials: string(0.36, 1.5, 0.45, 10), len: 2.4, click: 0.04, g: 0.42, ring: 0.7, send: 0.42, pan: 0.3 },
  pizz: { partials: string(0.24, 0.32, 0.35, 9), len: 0.8, click: 0.1, g: 0.55, ring: 0.2, send: 0.32, pan: -0.15 },
  bass: { partials: string(0.3, 0.85, 0.5, 9), len: 1.8, click: 0.1, g: 0.62, ring: 0.09, send: 0.06, pan: 0 },
  dulcimer: { partials: string(0.11, 0.8, 0.14, 16), len: 1.6, click: 0.22, g: 0.36, ring: 0.3, send: 0.3, pan: 0.35 },
  celesta: { partials: [[1, 1, 1.1], [2, 0.12, 0.7], [4, 0.34, 0.3], [9.2, 0.06, 0.07]], len: 2, click: 0.03, g: 0.4, ring: 0.6, send: 0.45, pan: 0.2 },
  musicbox: { partials: [[1, 1, 1.4], [3, 0.12, 0.5], [6.24, 0.2, 0.16], [11.5, 0.06, 0.05]], len: 2.2, click: 0.05, g: 0.4, ring: 0.9, send: 0.4, pan: 0 },
  marimba: { partials: [[1, 1, 0.45], [3.93, 0.28, 0.12], [9.6, 0.08, 0.04]], len: 1, click: 0.06, g: 0.5, ring: 0.3, send: 0.26, pan: 0.25 },
  bell: { partials: [[0.5, 0.35, 3], [1, 1, 2.6], [1.19, 0.28, 1.6], [2, 0.6, 1.4], [2.99, 0.25, 0.8], [4.07, 0.18, 0.5], [5.4, 0.08, 0.3]], len: 4, click: 0.05, g: 0.36, ring: 1.6, send: 0.55, pan: -0.1 },
  timpani: { partials: [[1, 1, 0.75], [1.5, 0.5, 0.5], [1.98, 0.32, 0.36], [2.44, 0.16, 0.24]], len: 1.6, click: 0.2, g: 0.6, ring: 0.7, send: 0.35, pan: 0.1 },
};

// ---- Unpitched percussion ---------------------------------------------------------------
// tone: [start Hz, end Hz, sweep time, decay, level]; hiss: [low cut, high cut, decay, level].

const DRUMS = {
  kick: { len: 0.4, tone: [150, 46, 0.035, 0.13, 1], hiss: [0, 1500, 0.008, 0.3], g: 0.75, send: 0.04 },
  tom: { len: 0.6, tone: [170, 88, 0.06, 0.2, 1], hiss: [200, 2000, 0.03, 0.2], g: 0.6, send: 0.2, pan: -0.25 },
  bodhran: { len: 0.45, tone: [128, 82, 0.03, 0.14, 1], hiss: [300, 2600, 0.022, 0.4], g: 0.6, send: 0.16, pan: 0.05 },
  wardrum: { len: 1.3, tone: [96, 48, 0.05, 0.42, 1], hiss: [40, 700, 0.06, 0.5], g: 0.8, send: 0.35 },
  snare: { len: 0.4, tone: [230, 175, 0.02, 0.07, 0.6], hiss: [1100, 9000, 0.1, 0.9], g: 0.42, send: 0.16, pan: 0.05 },
  drag: { len: 0.4, tone: [260, 205, 0.02, 0.05, 0.4], hiss: [1700, 9000, 0.13, 0.8], g: 0.32, send: 0.3, pan: -0.1 },
  hat: { len: 0.12, hiss: [6500, 14000, 0.025, 1], g: 0.4, send: 0.04, pan: 0.3 },
  shaker: { len: 0.16, hiss: [4200, 11000, 0.04, 1], soft: 0.02, g: 0.34, send: 0.1, pan: -0.35 },
  tambourine: { len: 0.4, hiss: [5200, 13000, 0.08, 0.8], jingle: true, g: 0.34, send: 0.18, pan: 0.35 },
  stomp: { len: 0.35, tone: [98, 58, 0.03, 0.1, 1], hiss: [80, 900, 0.045, 0.8], g: 0.62, send: 0.14 },
  clap: { len: 0.35, hiss: [900, 5200, 0.07, 1], flam: true, g: 0.36, send: 0.26, pan: 0.12 },
  wood: { len: 0.16, tone: [980, 900, 0.01, 0.028, 1], hiss: [600, 4000, 0.006, 0.4], g: 0.32, send: 0.24, pan: -0.3 },
  chisel: { len: 0.9, tone: [3150, 3040, 0.01, 0.02, 0.8], hiss: [1800, 9000, 0.005, 0.7], ping: [[2870, 0.4, 0.09], [4410, 0.22, 0.06], [7020, 0.1, 0.03]], g: 0.26, send: 0.75, pan: -0.35 },
  crash: { len: 2.2, hiss: [3000, 12000, 0.6, 0.9], jingle: true, g: 0.3, send: 0.35, pan: -0.2 },
  wind: { len: 7, hiss: [250, 900, 2.4, 1], soft: 2.2, g: 0.24, send: 0.4 },
};

export const INSTRUMENTS = { ...VOICES, ...PLUCKS, ...DRUMS };
export const isDrum = (name) => name in DRUMS;
export const isPluck = (name) => name in PLUCKS;

// ---- Sample generation ------------------------------------------------------------------

/** Add a decaying sine to `out` with a two-multiply resonator, so building samples is cheap. */
function addPartial(out, freq, level, decay, phase = 0) {
  if (freq > RATE * 0.45) return;
  const w = (2 * Math.PI * freq) / RATE;
  const r = Math.exp(-1 / (decay * RATE));
  const k = 2 * r * Math.cos(w);
  let y1 = level * Math.sin(phase - w) / r;
  let y2 = level * Math.sin(phase - 2 * w) / (r * r);
  for (let i = 0; i < out.length; i++) {
    const y = k * y1 - r * r * y2;
    out[i] += y;
    y2 = y1; y1 = y;
  }
}

function normalize(out, fadeOut = 0.02) {
  let peak = 0;
  for (const x of out) peak = Math.max(peak, Math.abs(x));
  const n = Math.min(out.length, Math.round(fadeOut * RATE));
  for (let i = 0; i < out.length; i++) out[i] /= peak || 1;
  for (let i = 0; i < n; i++) out[out.length - 1 - i] *= i / n;
  return out;
}

function pluckData({ partials, len, click }, midi) {
  const out = new Float32Array(Math.round(len * RATE));
  const f = 440 * 2 ** ((midi - 69) / 12);
  // Low notes ring longer than high ones, as on a real string or bar.
  const stretch = Math.min(1.8, Math.max(0.45, (261 / f) ** 0.35));
  for (const [ratio, level, decay] of partials) addPartial(out, f * ratio, level, decay * stretch);
  const rnd = noiseSource(midi * 7919);
  const n = Math.round(0.012 * RATE);
  for (let i = 0; i < n; i++) out[i] += rnd() * click * (1 - i / n) ** 2;
  const attack = Math.round(0.0015 * RATE);
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  return normalize(out, len * 0.25);
}

function drumData(spec, name) {
  const out = new Float32Array(Math.round(spec.len * RATE));
  const rnd = noiseSource([...name].reduce((h, c) => h * 31 + c.charCodeAt(0), 7));
  if (spec.tone) {
    const [f0, f1, sweep, decay, level] = spec.tone;
    let phase = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / RATE;
      phase += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t / sweep))) / RATE;
      out[i] += level * Math.sin(phase) * Math.exp(-t / decay);
    }
  }
  if (spec.hiss) {
    const [lo, hi, decay, level] = spec.hiss;
    const a = 1 - Math.exp((-2 * Math.PI * Math.min(hi, RATE * 0.45)) / RATE);
    const b = 1 - Math.exp((-2 * Math.PI * lo) / RATE);
    let l1 = 0; let l2 = 0; let h1 = 0; let h2 = 0; let peak = 0;
    const h = new Float32Array(out.length);
    for (let i = 0; i < out.length; i++) {
      l1 += a * (rnd() - l1); l2 += a * (l1 - l2);
      h1 += b * (l2 - h1);
      const x = l2 - h1;
      h2 += b * (x - h2);
      h[i] = x - h2;
      peak = Math.max(peak, Math.abs(h[i]));
    }
    for (let i = 0; i < out.length; i++) {
      const t = i / RATE;
      let env = spec.soft ? Math.min(1, t / spec.soft) * Math.exp(-Math.max(0, t - spec.soft) / decay) : Math.exp(-t / decay);
      if (spec.flam && t < 0.03) env = Math.exp(-(t % 0.01) / 0.004) * 0.8;
      out[i] += (level * env * h[i]) / peak;
    }
  }
  if (spec.jingle) for (const [f, v] of [[5130, 0.12], [6470, 0.1], [7890, 0.09], [9240, 0.06]]) addPartial(out, f, v, spec.len * 0.18);
  for (const [f, v, decay] of spec.ping ?? []) addPartial(out, f, v, decay);
  if (!spec.soft) for (let i = 0; i < 24; i++) out[i] *= i / 24;
  return normalize(out, spec.len * 0.2);
}

const samples = new Map(); // sample data is context-independent, so share it
const contexts = new WeakMap(); // buffers and waves belong to one context

function cacheFor(ctx) {
  if (!contexts.has(ctx)) contexts.set(ctx, { buffers: new Map(), waves: new Map() });
  return contexts.get(ctx);
}

function toBuffer(ctx, data) {
  const buffer = ctx.createBuffer(1, data.length, RATE);
  buffer.copyToChannel(data, 0);
  return buffer;
}

function sampleFor(ctx, name, midi) {
  const { buffers } = cacheFor(ctx);
  // One sample per four semitones; playback rate covers the notes between.
  const root = isDrum(name) ? 60 : Math.round(midi / 4) * 4;
  const key = `${name}${root}`;
  if (!buffers.has(key)) {
    if (!samples.has(key)) samples.set(key, isDrum(name) ? drumData(DRUMS[name], name) : pluckData(PLUCKS[name], root));
    buffers.set(key, toBuffer(ctx, samples.get(key)));
  }
  return { buffer: buffers.get(key), rate: isDrum(name) ? 1 : 2 ** ((midi - root) / 12) };
}

export function noiseBuffer(ctx) {
  const { buffers } = cacheFor(ctx);
  if (!buffers.has('noise')) {
    const rnd = noiseSource(20261225);
    buffers.set('noise', toBuffer(ctx, Float32Array.from({ length: RATE * 2 }, rnd)));
  }
  return buffers.get('noise');
}

function waveFor(ctx, name, midi) {
  const { waves } = cacheFor(ctx);
  const { wave, form } = VOICES[name];
  const key = form ? `${name}${midi}` : name;
  if (!waves.has(key)) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const amps = wave.map((v, i) => {
      if (!form) return v;
      const hz = f * (i + 1);
      return v * form.reduce((sum, [c, w, g]) => sum + g * Math.exp(-(((hz - c) / w) ** 2)), 0.35);
    });
    const power = Math.sqrt(amps.reduce((s, v) => s + v * v, 0));
    const imag = Float32Array.from([0, ...amps.map((v) => (v / power) * 1.1)]);
    waves.set(key, ctx.createPeriodicWave(new Float32Array(imag.length), imag, { disableNormalization: true }));
  }
  return waves.get(key);
}

/** Build everything a list of events needs, so nothing is generated mid-phrase. */
export function prepare(ctx, events) {
  for (const { i, m } of events) {
    if (i in VOICES) {
      waveFor(ctx, i, m);
      if (VOICES[i].chiff) noiseBuffer(ctx);
    } else sampleFor(ctx, i, m);
  }
}

/** Hall impulse with a few distinct early echoes, like a console's echo buffer smoothed out. */
export function hallImpulse(ctx, seconds = 1.7) {
  const rate = ctx.sampleRate; // a convolver only accepts its context's own rate
  const n = Math.round(seconds * rate);
  const buffer = ctx.createBuffer(2, n, rate);
  for (let ch = 0; ch < 2; ch++) {
    const rnd = noiseSource(ch ? 991 : 613);
    const data = buffer.getChannelData(ch);
    let lp = 0; let energy = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      const cut = 1 - Math.exp((-2 * Math.PI * (2400 * Math.exp(-t * 1.4) + 260)) / rate);
      lp += cut * (rnd() - lp);
      data[i] = lp * Math.exp(-t * 3.6) * Math.min(1, t / 0.018);
    }
    for (const [t, v] of ch ? [[0.031, 0.5], [0.19, 0.3], [0.31, 0.18]] : [[0.023, 0.5], [0.16, 0.32], [0.27, 0.2]]) data[Math.round(t * rate)] += v;
    for (const x of data) energy += x * x;
    const k = 1 / Math.sqrt(energy);
    for (let i = 0; i < n; i++) data[i] *= k * Math.min(1, (n - i) / (0.1 * rate));
  }
  return buffer;
}

// ---- Playing ----------------------------------------------------------------------------

/** One mixer strip per instrument: filter, pan, dry and reverb sends, shared vibrato. */
export function createChannel(ctx, name, dry, wet, pan) {
  const spec = INSTRUMENTS[name];
  const input = ctx.createGain();
  let node = input;
  if (spec.lp) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = spec.lp; f.Q.value = 0.5;
    node.connect(f); node = f;
  }
  const p = ctx.createStereoPanner();
  p.pan.value = pan ?? spec.pan ?? 0;
  node.connect(p);
  p.connect(dry);
  const send = ctx.createGain();
  send.gain.value = spec.send ?? 0.2;
  p.connect(send);
  send.connect(wet);
  const channel = { input, lfo: null, trem: null };
  if (spec.vib) {
    channel.lfo = ctx.createOscillator();
    channel.lfo.frequency.value = spec.vib[0];
    channel.lfo.start();
  }
  if (spec.trem) {
    channel.trem = ctx.createOscillator();
    channel.trem.frequency.value = spec.trem[0];
    const depth = ctx.createGain();
    depth.gain.value = spec.trem[1];
    channel.trem.connect(depth).connect(input.gain);
    channel.trem.start();
  }
  channel.close = () => {
    channel.lfo?.stop();
    channel.trem?.stop();
    p.disconnect(); send.disconnect();
  };
  return channel;
}

/** Schedule one note. Returns a handle with its end time and a fast stop. */
export function playNote(ctx, channel, name, midi, t, dur, vel, onended) {
  const spec = INSTRUMENTS[name];
  const amp = ctx.createGain();
  const level = Math.max(0.0001, vel * spec.g);
  const sources = [];
  let end;
  if (name in VOICES) {
    const a = Math.min(spec.a, dur * 0.4);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + a);
    amp.gain.setTargetAtTime(level * spec.s, t + a, spec.d / 3);
    amp.gain.setTargetAtTime(0, t + dur, spec.r / 5);
    end = t + dur + spec.r * 1.6;
    let depth = null;
    if (spec.vib && dur > spec.vib[2]) {
      depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t + spec.vib[2]);
      depth.gain.linearRampToValueAtTime(spec.vib[1], t + spec.vib[2] + 0.25);
      channel.lfo.connect(depth);
    }
    for (const cents of spec.two ? [-spec.two / 2, spec.two / 2] : [0]) {
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(waveFor(ctx, name, midi));
      osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      osc.detune.value = cents;
      depth?.connect(osc.detune);
      if (spec.two) {
        const half = ctx.createGain();
        half.gain.value = 0.62;
        osc.connect(half).connect(amp);
      } else osc.connect(amp);
      sources.push(osc);
    }
    if (spec.chiff) {
      const breath = ctx.createBufferSource();
      breath.buffer = noiseBuffer(ctx);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass'; band.Q.value = 1.5;
      band.frequency.value = Math.min(6000, 880 * 2 ** ((midi - 69) / 12) * 1.5);
      const puff = ctx.createGain();
      puff.gain.setValueAtTime(0, t);
      puff.gain.linearRampToValueAtTime(level * spec.chiff * 2, t + 0.012);
      puff.gain.setTargetAtTime(level * spec.chiff * 0.12, t + 0.015, 0.03);
      puff.gain.setTargetAtTime(0, t + dur, 0.02);
      breath.connect(band).connect(puff).connect(channel.input);
      breath.start(t, (midi % 12) * 0.09);
      breath.stop(t + dur + 0.15);
    }
    if (depth) sources[0].addEventListener('ended', () => { channel.lfo.disconnect(depth); });
  } else {
    const { buffer, rate } = sampleFor(ctx, name, midi);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    amp.gain.setValueAtTime(level, t);
    end = t + buffer.duration / rate;
    if (spec.ring && t + dur + spec.ring < end) {
      amp.gain.setTargetAtTime(0, t + dur, spec.ring / 4);
      end = Math.min(end, t + dur + spec.ring * 1.6);
    }
    src.connect(amp);
    sources.push(src);
  }
  amp.connect(channel.input);
  for (const s of sources) { s.start(t); s.stop(end); }
  const handle = {
    end,
    stop(at) {
      amp.gain.cancelScheduledValues(at);
      amp.gain.setTargetAtTime(0, at, 0.008);
      for (const s of sources) s.stop(at + 0.06);
    },
  };
  sources[0].addEventListener('ended', () => { amp.disconnect(); onended?.(handle); });
  return handle;
}
