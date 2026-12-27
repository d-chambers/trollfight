// Browser side of the audio checks: renders tracks and effects offline and measures them.

import { Player, createMixer, flatTrack } from '../../src/audio/engine.js';
import { INSTRUMENTS, createChannel, isDrum, playNote, preparation } from '../../src/audio/instruments.js';
import { SFX, startSfx } from '../../src/audio/sfx.js';
import { SCALES, pitchClass } from '../../src/audio/theory.js';

const RATE = 44100;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const round = (x, n = 1) => Number(x.toFixed(n));

function offline(seconds) {
  return new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
}

/** Render from the top through the first repeat, using the same look-ahead path as the game. */
export async function renderTrack(id, { layers = ['day'], after = 5, seconds, only } = {}) {
  const flat = flatTrack(id);
  const length = seconds ?? flat.loopEnd + after;
  const ctx = offline(length);
  const mixer = createMixer(ctx, { limit: false });
  const player = new Player(ctx, id, mixer.music, new Set(layers));
  if (only) player.flat = { ...flat, events: flat.events.filter(only) };
  player.start(0);
  player.schedule(1.5);
  const step = (t) => {
    if (t >= length) return;
    ctx.suspend(t).then(() => {
      player.schedule(t + 1.5);
      step(t + 1);
      ctx.resume();
    });
  };
  step(1);
  const buffer = await ctx.startRendering();
  return { buffer, flat, voices: player.peakVoices, dropped: player.dropped };
}

export async function renderSfx(id, seconds = 4) {
  const ctx = offline(seconds);
  const mixer = createMixer(ctx, { limit: false });
  const voice = startSfx(ctx, id, mixer.sfx.out, mixer.sfx.hall, 0.01);
  return { buffer: await ctx.startRendering(), end: voice.end };
}

/** ITU-R BS.1770 K-weighting; returns the mean square of each 100 ms block, both channels summed. */
function kBlocks(buffer, blockSeconds = 0.1) {
  const rate = buffer.sampleRate;
  const shelf = biquadShelf(rate);
  const high = biquadHigh(rate);
  const size = Math.round(blockSeconds * rate);
  const blocks = new Float64Array(Math.floor(buffer.length / size));
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const x = buffer.getChannelData(c);
    const s1 = [0, 0]; const s2 = [0, 0];
    for (let i = 0; i < blocks.length * size; i++) {
      const y = step2(shelf, s1, x[i]);
      const z = step2(high, s2, y);
      blocks[Math.floor(i / size)] += (z * z) / size;
    }
  }
  return blocks;
}
function step2([b0, b1, b2, a1, a2], s, x) {
  const y = b0 * x + s[0];
  s[0] = b1 * x - a1 * y + s[1];
  s[1] = b2 * x - a2 * y;
  return y;
}
function biquadShelf(rate) {
  const A = 10 ** (4 / 40); const w = (2 * Math.PI * 1682) / rate; const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * 0.707); const r = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 - (A - 1) * cos + r;
  return [(A * (A + 1 + (A - 1) * cos + r)) / a0, (-2 * A * (A - 1 + (A + 1) * cos)) / a0, (A * (A + 1 + (A - 1) * cos - r)) / a0, (2 * (A - 1 - (A + 1) * cos)) / a0, (A + 1 - (A - 1) * cos - r) / a0];
}
function biquadHigh(rate) {
  const w = (2 * Math.PI * 38) / rate; const cos = Math.cos(w); const alpha = Math.sin(w) / (2 * 0.5); const a0 = 1 + alpha;
  return [(1 + cos) / 2 / a0, -(1 + cos) / a0, (1 + cos) / 2 / a0, (-2 * cos) / a0, (1 - alpha) / a0];
}
const lufs = (power) => -0.691 + 10 * Math.log10(Math.max(power, 1e-12));
function windowed(blocks, n) {
  const out = [];
  for (let i = 0; i + n <= blocks.length; i++) {
    let sum = 0;
    for (let k = 0; k < n; k++) sum += blocks[i + k];
    out.push(sum / n);
  }
  return out;
}
const average = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
function integrated(blocks) {
  const loud = windowed(blocks, 4).filter((p) => lufs(p) > -70);
  const gate = lufs(average(loud)) - 10;
  return lufs(average(loud.filter((p) => lufs(p) > gate)));
}

function mono(buffer) {
  const l = buffer.getChannelData(0); const r = buffer.getChannelData(1);
  return Float32Array.from(l, (x, i) => (x + r[i]) / 2);
}

function fftPower(x, start, n) {
  const re = new Float64Array(n); const im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = (x[start + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j]] = [re[j], re[i]];
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let k = 0; k < len / 2; k++) {
      const cr = Math.cos(a * k); const ci = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const tr = re[j] * cr - im[j] * ci; const ti = re[j] * ci + im[j] * cr;
        re[j] = re[i] - tr; im[j] = im[i] - ti; re[i] += tr; im[i] += ti;
      }
    }
  }
  return Float64Array.from({ length: n / 2 }, (_, i) => re[i] ** 2 + im[i] ** 2);
}

const BANDS = [90, 300, 1200, 4000, Infinity]; // Hz, upper edges

/** Share of tonal energy (100 to 1100 Hz) that lands on pitches the score allows at that moment. */
function inKeyShare(x, flat) {
  const n = 16384;
  let inside = 0; let total = 0; let all = 0;
  const bands = [0, 0, 0, 0, 0];
  for (const s of flat.sections) {
    const [tonic, mode] = s.sec.key.split(' ');
    const allowed = new Set(SCALES[mode].map((i) => (i + pitchClass(tonic) + s.tr + 24) % 12));
    for (const c of s.spans) for (const p of c.chord.pcs) allowed.add((p + s.tr + 24) % 12);
    for (let t = s.start + 0.8; t < s.end - 0.4; t += 0.75) {
      const p = fftPower(x, Math.round(t * RATE), n);
      for (let k = 2; k < p.length; k++) {
        const f = (k * RATE) / n;
        all += p[k];
        bands[BANDS.findIndex((top) => f < top)] += p[k];
        // Only clear spectral peaks count; noise and percussion have none.
        if (f < 100 || f > 1100 || p[k] < p[k - 1] || p[k] < p[k + 1]) continue;
        const [a, b, c] = [Math.log(p[k - 1] + 1e-12), Math.log(p[k] + 1e-12), Math.log(p[k + 1] + 1e-12)];
        const fine = ((k + (0.5 * (a - c)) / (a - 2 * b + c || 1)) * RATE) / n;
        const midi = 69 + 12 * Math.log2(fine / 440);
        total += p[k];
        if (allowed.has(((Math.round(midi) % 12) + 12) % 12)) inside += p[k];
      }
    }
  }
  return { inKey: inside / total, bands: bands.map((b) => Math.round(10 * Math.log10(b / all + 1e-9))) };
}

function maxJump(buffer, from, to) {
  let jump = 0;
  for (let c = 0; c < 2; c++) {
    const x = buffer.getChannelData(c);
    // Third difference: steady tones nearly vanish, a step does not.
    for (let i = Math.max(3, Math.round(from * RATE)); i < Math.min(x.length, to * RATE); i++) jump = Math.max(jump, Math.abs(x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3]));
  }
  return jump;
}

function correlation(a, b) {
  const ma = average(a); const mb = average(b);
  let ab = 0; let aa = 0; let bb = 0;
  for (let i = 0; i < a.length; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; }
  return ab / Math.sqrt(aa * bb || 1);
}

/** Loop seam: the join must not click, and what follows it must match what follows the loop start. */
function seam(buffer, flat) {
  const { loopStart, loopEnd, sections } = flat;
  const at = maxJump(buffer, loopEnd - 0.03, loopEnd + 0.03);
  const downbeats = sections.flatMap((s) => s.barTimes).filter((t) => t > 0.1 && t < loopEnd - 0.1)
    .map((t) => maxJump(buffer, t - 0.03, t + 0.03)).sort((a, b) => a - b);
  // Steps in the 50 ms before the join, where no new note starts, would be a cut-off tail.
  const before = maxJump(buffer, loopEnd - 0.05, loopEnd - 0.002);
  const x = mono(buffer);
  const envelope = (from) => Array.from({ length: 160 }, (_, i) => {
    let sum = 0;
    const a = Math.round((from + i * 0.025) * RATE);
    for (let k = 0; k < 0.025 * RATE; k++) sum += (x[a + k] ?? 0) ** 2;
    return Math.sqrt(sum);
  });
  return { ratio: at / downbeats.at(-1), before: before / downbeats.at(-1), match: correlation(envelope(loopStart), envelope(loopEnd)) };
}

function peakOf(buffer) {
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c++) for (const v of buffer.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  return peak;
}

export async function measureTrack(id, options = {}) {
  const started = performance.now();
  const { buffer, flat, voices, dropped } = await renderTrack(id, options);
  const blocks = kBlocks(buffer);
  const body = blocks.slice(0, Math.floor(flat.loopEnd * 10));
  let quiet = 0; let longest = 0;
  for (const p of body) { quiet = lufs(p) < -55 ? quiet + 0.1 : 0; longest = Math.max(longest, quiet); }
  const short = windowed(body, 30).map(lufs);
  const x = mono(buffer);
  const result = {
    id, seconds: round(flat.loopEnd), loop: flat.loop ? round(flat.loopEnd - flat.loopStart) : 0,
    lufs: round(integrated(body), 2), peak: round(db(peakOf(buffer)), 2),
    loudest: round(Math.max(...short)), softest: round(Math.min(...short)), gap: round(longest),
    sections: flat.sections.map((s) => `${s.name.split('.')[1]} ${round(integrated(blocks.slice(Math.round(s.start * 10), Math.round(s.end * 10))))}`),
    voices, dropped, dc: round(Math.abs(average(x)), 5),
    ...Object.fromEntries(Object.entries(inKeyShare(x, flat)).map(([k, v]) => [k, Array.isArray(v) ? v : round(v, 3)])),
    ...(flat.loop ? { seam: Object.fromEntries(Object.entries(seam(buffer, flat)).map(([k, v]) => [k, round(v, 3)])) } : {}),
    ms: Math.round(performance.now() - started),
  };
  if (options.wav) result.wav = toWav(buffer);
  return result;
}

/** Processor cost: share of one core needed to play a track in real time. Run it with nothing else going on. */
export async function measureCost(id, options = {}) {
  await renderTrack(id, { ...options, seconds: 2 }); // builds the script's caches
  const started = performance.now();
  const { flat, voices } = await renderTrack(id, options);
  return { id, percent: round((performance.now() - started) / (flat.loopEnd + 5) / 10, 2), voices };
}

/** Longest single preparation step on the main thread, and the total, in milliseconds. */
export async function measureBuild(id) {
  const steps = preparation(offline(1), flatTrack(id).events).map((job) => { const t = performance.now(); job.run(); return performance.now() - t; });
  return { id, samples: steps.length, longest: round(Math.max(...steps)), total: round(steps.reduce((a, b) => a + b, 0)) };
}

export async function measureSfx(id) {
  const { buffer, end } = await renderSfx(id);
  const tail = maxAfter(buffer, 3.95);
  return { id, seconds: round(end, 2), lufs: round(lufs(Math.max(...windowed(kBlocks(buffer, 0.025), 4))), 2), peak: round(db(peakOf(buffer)), 2), tail: round(db(tail)) };
}
/**
 * The tune, with everyone who doubles it, against everything else, section by section: loudness in LU,
 * and the share of its notes that are heard clearly, meaning that two of their first six harmonics
 * stand at least 3 dB above all that sounds at the same pitch.
 */
export async function measureBalance(id, layers = ['day']) {
  const { sections } = flatTrack(id);
  const tuneOf = new Map(sections.map(({ name, sec }) => {
    const own = sec.parts.filter((p) => p.n && !p.role && (!p.lay || layers.includes(p.lay)));
    return [name, own[0]?.n];
  }));
  const parts = new Map(sections.map((s) => [s.name, s.sec.parts]));
  const isTune = (e) => e.role === 'melody' && parts.get(e.sec)[e.p].n === tuneOf.get(e.sec);
  const stems = await Promise.all([isTune, (e) => !isTune(e)].map((only) => renderTrack(id, { only, layers, after: 0 })));
  const blocks = stems.map((s) => kBlocks(s.buffer));
  const [tune, rest] = stems.map((s) => mono(s.buffer));
  const n = 8192;
  const near = (p, hz) => {
    let sum = 0;
    for (let k = Math.floor((hz * 0.985 * n) / RATE); k <= Math.ceil((hz * 1.015 * n) / RATE); k++) sum += p[k];
    return sum;
  };
  return { id, layers, sections: sections.map((s) => {
    const [a, b] = blocks.map((x) => integrated(x.slice(Math.round(s.start * 10), Math.round(s.end * 10))));
    const notes = flatTrack(id).events.filter((e) => e.sec === s.name && e.t >= s.start && e.t < s.end && (!e.lay || layers.includes(e.lay)) && isTune(e));
    const clear = notes.filter((e) => {
      const at = Math.round((e.t + 0.03) * RATE);
      const [p, q] = [fftPower(tune, at, n), fftPower(rest, at, n)];
      const hz = 440 * 2 ** ((e.m - 69) / 12);
      return [1, 2, 3, 4, 5, 6].filter((h) => near(p, hz * h) > 2 * near(q, hz * h)).length >= 2;
    }).length;
    return [s.name.split('.')[1], round(a - b), round(clear / Math.max(1, notes.length), 2)];
  }).filter(([, d]) => Number.isFinite(d)) };
}

function maxAfter(buffer, from) {
  let m = 0;
  for (const v of buffer.getChannelData(0).subarray(Math.round(from * RATE))) m = Math.max(m, Math.abs(v));
  return m;
}

/** Sounding pitch against written pitch, in cents, for one held note. */
export async function measureTuning(name, midi) {
  const ctx = offline(2);
  const channel = createChannel(ctx, name, ctx.destination, ctx.createGain());
  playNote(ctx, channel, name, midi, 0.05, 1.6, 1);
  const x = mono(await ctx.startRendering());
  const n = 65536;
  const p = fftPower(x, Math.round(0.07 * RATE), n);
  const target = 440 * 2 ** ((midi - 69) / 12);
  // Centre of energy within a semitone of the fundamental.
  let sum = 0; let weight = 0;
  for (let k = Math.floor((target * 0.95 * n) / RATE); k <= (target * 1.055 * n) / RATE; k++) { sum += k * p[k]; weight += p[k]; }
  return { name, midi, cents: round(1200 * Math.log2(((sum / weight) * RATE) / n / target)), level: round(db(peakOf({ numberOfChannels: 1, getChannelData: () => x }))) };
}
export const pitched = () => Object.keys(INSTRUMENTS).filter((n) => !isDrum(n));
export const effects = () => Object.keys(SFX);

export function toWav(buffer) {
  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
  const bytes = new Uint8Array(44 + buffer.length * 4);
  const view = new DataView(bytes.buffer);
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, bytes.length - 44, true);
  for (let i = 0, at = 44; i < buffer.length; i++) for (const c of channels) { view.setInt16(at, Math.round(Math.max(-1, Math.min(1, c[i])) * 32767), true); at += 2; }
  let out = '';
  for (let i = 0; i < bytes.length; i += 32766) out += btoa(String.fromCharCode(...bytes.subarray(i, i + 32766)));
  return out;
}
