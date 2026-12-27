// Instruments, all generated from numbers: there are no audio files. Three kinds:
// orchestral sections (looped stereo ensemble samples), solo winds (oscillators with vibrato),
// and struck, plucked and unpitched samples.

const RATE = 32000;

/** Small seeded generator, so every render of a sound is identical. */
export function noiseSource(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) / 2147483648) - 1;
  };
}

// ---- Sections ---------------------------------------------------------------------------
// One looped sample stands for a whole section, so a chord costs one source per note.
// wave: harmonic levels; form: resonances [Hz, width, gain] that stay put as pitch moves;
// spread: how far the players differ in tuning, in cents; g: level; a/d/s/r: envelope;
// lp: low-pass in Hz; bloom: the low-pass opens over this many seconds, further for loud notes;
// send: reverb; pan: seat in the hall.

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const saw = (tilt = 1, n = 24) => range(n).map((h) => 1 / h ** tilt);

const BOWED = [[420, 180, 0.7], [1050, 380, 0.7], [2700, 900, 0.9]];
const SECTIONS = {
  violins: { wave: saw(1.05, 30), form: BOWED, spread: 17, g: 0.62, a: 0.09, d: 0.4, s: 0.88, r: 0.28, lp: 7200, send: 0.4, pan: -0.35 },
  violas: { wave: saw(1.12, 28), form: BOWED, spread: 17, g: 0.5, a: 0.14, d: 0.5, s: 0.9, r: 0.38, lp: 4600, send: 0.42, pan: 0.1 },
  celli: { wave: saw(1.1, 30), form: [[260, 120, 0.8], [620, 260, 0.7], [1500, 600, 0.6]], spread: 13, g: 0.6, a: 0.07, d: 0.4, s: 0.86, r: 0.24, lp: 3800, send: 0.32, pan: 0.35 },
  basses: { wave: saw(1.15, 24), form: [[130, 70, 0.6], [420, 220, 0.6]], spread: 9, g: 0.7, a: 0.05, d: 0.3, s: 0.8, r: 0.16, lp: 1700, send: 0.16, pan: 0.25 },
  spiccato: { wave: saw(1.05, 26), form: BOWED, spread: 15, g: 0.72, a: 0.008, d: 0.13, s: 0.22, r: 0.09, lp: 5600, send: 0.3, pan: -0.1 },
  tremolo: { wave: saw(1.1, 26), form: BOWED, spread: 22, g: 0.5, a: 0.12, d: 0.5, s: 0.92, r: 0.3, trem: [11, 0.38], lp: 3800, send: 0.4, pan: -0.15 },
  horns: { wave: [1, 0.95, 0.72, 0.46, 0.29, 0.18, 0.11, 0.07, 0.04], spread: 8, g: 0.62, a: 0.055, d: 0.3, s: 0.84, r: 0.2, lp: 2600, bloom: 0.09, send: 0.46, pan: -0.3 },
  trumpets: { wave: [0.75, 1, 0.95, 0.8, 0.62, 0.47, 0.34, 0.24, 0.17, 0.11, 0.07, 0.04], spread: 7, g: 0.5, a: 0.022, d: 0.18, s: 0.78, r: 0.11, lp: 6200, bloom: 0.05, send: 0.34, pan: 0.22 },
  trombones: { wave: [0.85, 1, 0.9, 0.74, 0.56, 0.42, 0.3, 0.2, 0.13, 0.08], spread: 7, g: 0.6, a: 0.035, d: 0.22, s: 0.8, r: 0.14, lp: 3400, bloom: 0.07, send: 0.32, pan: 0.38 },
  tuba: { wave: [1, 0.75, 0.45, 0.22, 0.1, 0.05], spread: 5, g: 0.7, a: 0.035, d: 0.2, s: 0.78, r: 0.12, lp: 1200, send: 0.18, pan: 0.3 },
  choir: { wave: saw(0.95, 26), form: [[620, 160, 2.2], [1080, 200, 1.2], [2600, 450, 0.35]], spread: 24, g: 0.5, a: 0.2, d: 0.6, s: 0.92, r: 0.5, lp: 4200, send: 0.55, pan: 0 },
  organ: { wave: [1, 0.8, 0.3, 0.55, 0.08, 0.2, 0.03, 0.3], spread: 5, g: 0.42, a: 0.05, d: 0.2, s: 0.96, r: 0.2, lp: 3600, send: 0.5, pan: 0 },
};

// ---- Solo winds -------------------------------------------------------------------------
// vib: [Hz, cents, delay]; chiff: breath noise at the attack. The rest is as above.

const VOICES = {
  flute: { wave: [1, 0.42, 0.2, 0.07, 0.03], g: 0.22, a: 0.05, d: 0.3, s: 0.85, r: 0.16, vib: [4.8, 11, 0.25], lp: 5000, chiff: 0.1, send: 0.42, pan: -0.12 },
  oboe: { wave: [0.62, 0.85, 1, 0.72, 0.42, 0.26, 0.2, 0.13, 0.08, 0.05], form: [[1150, 420, 1.1], [2900, 700, 0.6]], g: 0.18, a: 0.035, d: 0.25, s: 0.85, r: 0.12, vib: [5.1, 9, 0.28], lp: 5200, send: 0.36, pan: 0.06 },
  clarinet: { wave: [1, 0.05, 0.55, 0.05, 0.3, 0.04, 0.14, 0.02, 0.07], g: 0.2, a: 0.04, d: 0.3, s: 0.85, r: 0.12, vib: [4.6, 4, 0.35], lp: 3600, send: 0.34, pan: -0.2 },
  bassoon: { wave: saw(1.2, 16), form: [[450, 180, 1.8], [1100, 300, 0.7]], g: 0.24, a: 0.035, d: 0.2, s: 0.8, r: 0.1, vib: [4.6, 5, 0.3], lp: 2600, send: 0.28, pan: 0.18 },
  horn: { wave: [1, 0.72, 0.45, 0.24, 0.12, 0.06, 0.03], g: 0.24, a: 0.07, d: 0.3, s: 0.85, r: 0.2, vib: [4.4, 4, 0.45], lp: 2600, send: 0.5, pan: -0.28 },
};

// ---- Struck and plucked voices ----------------------------------------------------------

const string = (pluck, decay, damp, n = 14) => range(n).map((h) => [h * Math.sqrt(1 + 0.00012 * h * h), Math.abs(Math.sin(Math.PI * h * pluck)) / h, decay / (1 + damp * (h - 1))]);

// partials: [frequency ratio, level, decay seconds]. ring: release after the note ends.
const PLUCKS = {
  harp: { partials: string(0.36, 1.5, 0.45, 10), len: 2.4, click: 0.04, g: 0.42, ring: 0.7, send: 0.42, pan: 0.3 },
  pizz: { partials: string(0.24, 0.32, 0.35, 9), len: 0.8, click: 0.1, g: 0.55, ring: 0.2, send: 0.32, pan: -0.15 },
  celesta: { partials: [[1, 1, 1.1], [2, 0.12, 0.7], [4, 0.34, 0.3], [9.2, 0.06, 0.07]], len: 2, click: 0.03, g: 0.4, ring: 0.6, send: 0.45, pan: 0.2 },
  tubular: { partials: [[0.5, 0.35, 3], [1, 1, 2.6], [1.19, 0.28, 1.6], [2, 0.6, 1.4], [2.99, 0.25, 0.8], [4.07, 0.18, 0.5], [5.4, 0.08, 0.3]], len: 4, click: 0.05, g: 0.36, ring: 1.6, send: 0.55, pan: -0.1 },
  timpani: { partials: [[1, 1, 0.75], [1.5, 0.5, 0.5], [1.98, 0.32, 0.36], [2.44, 0.16, 0.24]], len: 1.6, click: 0.2, g: 0.6, ring: 0.7, send: 0.35, pan: 0.1 },
};

// ---- Unpitched percussion ---------------------------------------------------------------
// tone: [start Hz, end Hz, sweep time, decay, level]; hiss: [low cut, high cut, decay, level].
// soft: seconds of swell; roll: seconds between the strokes of a crescendo roll.

const DRUMS = {
  bassdrum: { len: 1.3, tone: [82, 44, 0.05, 0.4, 1], hiss: [40, 500, 0.05, 0.4], g: 0.8, send: 0.3 },
  tenordrum: { len: 0.7, tone: [150, 104, 0.04, 0.17, 1], hiss: [200, 1900, 0.04, 0.4], g: 0.55, send: 0.26, pan: 0.2 },
  snare: { len: 0.4, tone: [215, 178, 0.02, 0.06, 0.5], hiss: [1300, 9000, 0.09, 0.9], g: 0.4, send: 0.22, pan: 0.12 },
  snareroll: { len: 1.25, hiss: [1300, 8500, 0.09, 0.9], roll: 0.046, g: 0.34, send: 0.26, pan: 0.12 },
  crash: { len: 2.6, hiss: [2600, 12000, 0.75, 0.9], jingle: true, g: 0.3, send: 0.35, pan: -0.15 },
  swell: { len: 2.4, hiss: [2400, 11000, 0.35, 0.9], soft: 1.7, g: 0.26, send: 0.4, pan: -0.15 },
  gong: { len: 3.2, tone: [70, 66, 0.3, 1.2, 0.5], hiss: [120, 1500, 0.9, 0.5], ping: [[147, 0.4, 1.6], [211, 0.3, 1.3], [353, 0.25, 1], [587, 0.14, 0.7]], g: 0.45, send: 0.5 },
  wood: { len: 0.16, tone: [980, 900, 0.01, 0.028, 1], hiss: [600, 4000, 0.006, 0.4], g: 0.32, send: 0.24, pan: -0.3 },
};

export const INSTRUMENTS = { ...SECTIONS, ...VOICES, ...PLUCKS, ...DRUMS };
export const isDrum = (name) => name in DRUMS;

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
      if (spec.roll) env = Math.exp(-(t % spec.roll) / 0.035) * (0.25 + (0.75 * t) / spec.len);
      out[i] += (level * env * h[i]) / peak;
    }
  }
  if (spec.jingle) for (const [f, v] of [[5130, 0.12], [6470, 0.1], [7890, 0.09], [9240, 0.06]]) addPartial(out, f, v, spec.len * 0.18);
  for (const [f, v, decay] of spec.ping ?? []) addPartial(out, f, v, decay);
  if (!spec.soft) for (let i = 0; i < 24; i++) out[i] *= i / 24;
  return normalize(out, spec.len * 0.2);
}

const FFT = 65536; // one loop of a section sample, about two seconds

/** Inverse transform in place, unscaled. */
const twiddles = [];
function inverseFft(re, im) {
  const n = re.length;
  if (!twiddles.length) for (let k = 0; k < n / 2; k++) twiddles.push(Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let x = re[i]; re[i] = re[j]; re[j] = x;
      x = im[i]; im[i] = im[j]; im[j] = x;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len / 2;
    const step = (n / len) * 2;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < half; k++) {
        const cr = twiddles[k * step]; const ci = twiddles[k * step + 1];
        const a = i + k; const b = a + half;
        const tr = re[b] * cr - im[b] * ci; const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
}

/**
 * A section playing one note: every harmonic is a narrow band of random phases, which beats like
 * many players and joins its own start exactly. Left and right come out of a single transform.
 */
function sectionData({ wave, form, spread }, midi, name) {
  const re = new Float32Array(FFT); const im = new Float32Array(FFT);
  const rnd = noiseSource([...name].reduce((h, c) => h * 31 + c.charCodeAt(0), midi * 97 + 11));
  const f = 440 * 2 ** ((midi - 69) / 12);
  const bin = RATE / FFT;
  wave.forEach((amp, i) => {
    const hz = f * (i + 1);
    if (hz > RATE * 0.42) return;
    const level = form ? amp * form.reduce((sum, [c, w, g]) => sum + g * Math.exp(-(((hz - c) / w) ** 2)), 0.35) : amp;
    const width = Math.max(0.3, (hz * (2 ** (spread / 1200) - 1)) / bin);
    const centre = hz / bin;
    const from = Math.max(1, Math.floor(centre - width * 2.5)); const to = Math.ceil(centre + width * 2.5);
    let power = 0;
    for (let k = from; k <= to; k++) power += Math.exp(-2 * (((k - centre) / width) ** 2));
    for (let k = from; k <= to; k++) {
      const a = (level * Math.exp(-(((k - centre) / width) ** 2))) / Math.sqrt(power);
      const p = Math.PI * rnd(); const q = Math.PI * rnd();
      const lr = a * Math.cos(p); const li = a * Math.sin(p); const rr = a * Math.cos(q); const ri = a * Math.sin(q);
      re[k] += lr - ri; im[k] += li + rr;
      re[FFT - k] += lr + ri; im[FFT - k] += rr - li;
    }
  });
  inverseFft(re, im);
  let energy = 0;
  for (let i = 0; i < FFT; i++) energy += re[i] ** 2 + im[i] ** 2;
  const k = 0.25 / Math.sqrt(energy / (2 * FFT));
  for (let i = 0; i < FFT; i++) { re[i] *= k; im[i] *= k; }
  return [re, im];
}

const buffers = new Map(); // audio buffers can be shared between contexts
const contexts = new WeakMap(); // periodic waves belong to one context

function toBuffer(ctx, channels) {
  const buffer = ctx.createBuffer(channels.length, channels[0].length, RATE);
  channels.forEach((data, i) => buffer.copyToChannel(data, i));
  return buffer;
}

// One sample per four semitones; playback rate covers the notes between.
const rootOf = (name, midi) => (isDrum(name) ? 60 : Math.round(midi / 4) * 4);

function sampleFor(ctx, name, midi) {
  const root = rootOf(name, midi);
  const key = `${name}${root}`;
  if (!buffers.has(key)) {
    const data = isDrum(name) ? [drumData(DRUMS[name], name)] : name in PLUCKS ? [pluckData(PLUCKS[name], root)] : sectionData(SECTIONS[name], root, name);
    buffers.set(key, toBuffer(ctx, data));
  }
  return { buffer: buffers.get(key), rate: isDrum(name) ? 1 : 2 ** ((midi - root) / 12) };
}

export function noiseBuffer(ctx) {
  if (!buffers.has('noise')) {
    const rnd = noiseSource(20261225);
    buffers.set('noise', toBuffer(ctx, [Float32Array.from({ length: RATE * 2 }, rnd)]));
  }
  return buffers.get('noise');
}

function waveFor(ctx, name, midi) {
  if (!contexts.has(ctx)) contexts.set(ctx, new Map());
  const waves = contexts.get(ctx);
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

/** What a list of events needs, as small jobs in order of first use. Each job takes a few milliseconds. */
export function preparation(ctx, events) {
  const seen = new Set();
  const jobs = [];
  for (const { i, m, t = 0 } of events) {
    const key = `${i}${i in VOICES ? m : rootOf(i, m)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    jobs.push({ t, run: () => {
      if (!(i in VOICES)) sampleFor(ctx, i, m);
      else {
        waveFor(ctx, i, m);
        if (VOICES[i].chiff) noiseBuffer(ctx);
      }
    } });
  }
  return jobs;
}

export function prepare(ctx, events) {
  for (const job of preparation(ctx, events)) job.run();
}

/** Hall impulse with a few distinct early echoes. */
export function hallImpulse(ctx, seconds = 2.2) {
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
      data[i] = lp * Math.exp((-t * 6.1) / seconds) * Math.min(1, t / 0.018);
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
  if (spec.lp && !spec.bloom) {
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

/** Schedule one note. Returns a handle with its end time and a fast stop. `seed` picks where a section sample starts. */
export function playNote(ctx, channel, name, midi, t, dur, vel, onended, seed = t) {
  const spec = INSTRUMENTS[name];
  const amp = ctx.createGain();
  const level = Math.max(0.0001, vel * spec.g);
  const sources = [];
  let offset = 0;
  let end;
  const sustained = name in VOICES || name in SECTIONS;
  if (sustained) {
    const a = Math.min(spec.a, dur * 0.4);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + a);
    amp.gain.setTargetAtTime(level * spec.s, t + a, spec.d / 3);
    amp.gain.setTargetAtTime(0, t + dur, spec.r / 5);
    end = t + dur + spec.r * 1.6;
  }
  if (name in SECTIONS) {
    const { buffer, rate } = sampleFor(ctx, name, midi);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = rate;
    // Start somewhere else each time, so repeated notes are not copies of each other.
    offset = ((seed * 7.31 + midi * 0.37) % 1) * buffer.duration;
    if (spec.bloom) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.Q.value = 0.5;
      const open = Math.min(12000, spec.lp * (0.55 + 0.6 * vel) * Math.max(0.8, 2 ** ((midi - 62) / 24)));
      f.frequency.setValueAtTime(open * 0.35, t);
      f.frequency.linearRampToValueAtTime(open, t + spec.bloom);
      src.connect(f).connect(amp);
    } else src.connect(amp);
    sources.push(src);
  } else if (name in VOICES) {
    let depth = null;
    if (spec.vib && dur > spec.vib[2]) {
      depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t + spec.vib[2]);
      depth.gain.linearRampToValueAtTime(spec.vib[1], t + spec.vib[2] + 0.25);
      channel.lfo.connect(depth);
    }
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(waveFor(ctx, name, midi));
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    depth?.connect(osc.detune);
    osc.connect(amp);
    sources.push(osc);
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
  for (const s of sources) {
    if (offset) s.start(t, offset);
    else s.start(t);
    s.stop(end);
  }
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
