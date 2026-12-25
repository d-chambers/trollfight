// Public audio interface. See docs/ARCHITECTURE.md section 8 and docs/AUDIO.md.
// Every function is safe at any time: before the first gesture, without Web Audio, with bad ids.

import { LOOKAHEAD, Player, SfxVoices, createMixer } from './engine.js';
import { SFX, SFX_ALIASES, prepareSfx } from './sfx.js';
import { ALIASES, TRACKS } from './tracks.js';

const TICK_MS = 60;
// Coming back to a map after a battle picks its music up where it left off.
const REMEMBERED = new Set(['map1', 'map2', 'map3', 'side1', 'side2', 'side3', 'camp']);

const volumes = { master: 0.8, music: 0.7, sfx: 0.8 };
const layers = new Set(['day']);
const positions = new Map();
const warned = new Set();

let ctx = null;
let mixer = null;
let voices = null;
let timer = null;
let unavailable = false;
let paused = false;
let muted = false;
let wanted = null; // music asked for before audio was ready
let current = null; // the Player being heard
let resumeId = null; // what a one-shot track interrupted
const fading = new Set();

export const MUSIC_IDS = [...Object.keys(TRACKS), ...Object.keys(ALIASES)];
export const SFX_IDS = [...Object.keys(SFX), ...Object.keys(SFX_ALIASES)];

function warnOnce(key, message) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`audio: ${message}`);
}

/** Audio problems are reported once and swallowed: sound must never stop the game. */
function safely(name, fn) {
  try {
    return fn();
  } catch (error) {
    warnOnce(name, `${name} failed: ${error?.message ?? error}`);
    return undefined;
  }
}

const curve = (v) => v * v; // even-sounding slider steps
const clamp = (v) => Math.min(1, Math.max(0, Number(v) || 0));

function applyVolumes() {
  if (!mixer) return;
  const t = ctx.currentTime;
  mixer.master.gain.setTargetAtTime(muted ? 0 : curve(volumes.master), t, 0.02);
  mixer.music.out.gain.setTargetAtTime(curve(volumes.music), t, 0.02);
  mixer.sfx.out.gain.setTargetAtTime(curve(volumes.sfx), t, 0.02);
}

function tick() {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (current) {
    current.schedule(now + LOOKAHEAD);
    if (current.done) {
      const back = resumeId;
      retire(0.5);
      resumeId = null;
      if (back) startMusic(back, 1, true);
    }
  }
  for (const f of fading) {
    if (f.until < now) {
      f.player.close();
      fading.delete(f);
    } else f.player.schedule(Math.min(now + LOOKAHEAD, f.until));
  }
  voices.sweep(now);
}

/** Fade out whatever is playing, remembering its place. */
function retire(fade) {
  if (!current) return;
  const now = ctx.currentTime;
  positions.set(current.id, current.barPosition(now));
  fading.add({ player: current, until: current.stop(now, fade) });
  current = null;
}

function startMusic(id, fade, resume = false) {
  const had = current !== null;
  retire(fade);
  current = new Player(ctx, id, mixer.music, layers);
  const from = resume || REMEMBERED.has(id) ? positions.get(id) ?? 0 : 0;
  // Slightly late, so the outgoing piece makes room; opening notes keep their attack from silence.
  current.start(ctx.currentTime + 0.06, { from, fade: had || from ? fade : 0 });
  current.schedule(ctx.currentTime + LOOKAHEAD);
}

function resumeContext() {
  // Resume even if the state says 'running': a suspend() may still be on its way.
  if (!ctx || paused) return Promise.resolve();
  return Promise.resolve(ctx.resume()).catch(() => {});
}

/** Call from the first click or key press. Safe to repeat. Never rejects. */
export async function initAudio() {
  if (unavailable) return;
  if (!ctx) {
    try {
      const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Context) throw new Error('Web Audio is not supported');
      const created = new Context({ latencyHint: 'interactive' });
      const m = createMixer(created);
      for (const g of [m.master, m.music.out, m.sfx.out]) g.gain.value = 0;
      ctx = created;
      mixer = m;
      voices = new SfxVoices(ctx, mixer.sfx);
      applyVolumes();
      timer = setInterval(() => safely('music', tick), TICK_MS);
      // One effect at a time, so the first click does not drop frames.
      const waiting = Object.keys(SFX);
      const warmUp = () => {
        if (!waiting.length) return;
        safely('prepare', () => prepareSfx(ctx, waiting.shift()));
        setTimeout(warmUp, 20);
      };
      warmUp();
      if (paused) setPaused(true);
      // A browser may suspend audio again (device change, phone call); the next gesture revives it.
      for (const type of ['pointerdown', 'keydown']) globalThis.addEventListener?.(type, () => { resumeContext(); });
    } catch (error) {
      warnOnce('init', `no sound: ${error?.message ?? error}`);
      if (timer) clearInterval(timer);
      ctx = mixer = voices = timer = null;
      unavailable = true;
      return;
    }
  }
  // Without a real gesture resume() can stay pending forever, so do not make the caller wait on it.
  await Promise.race([resumeContext(), new Promise((r) => { setTimeout(r, 300); })]);
  if (wanted) {
    const { id, fade } = wanted;
    wanted = null;
    playMusic(id, { fade });
  }
}

/** Crossfade to a track. One-shot tracks (liberation) return to what they interrupted. */
export function playMusic(id, { fade = 1 } = {}) {
  safely('playMusic', () => {
    const real = Object.hasOwn(ALIASES, id) ? ALIASES[id] : id;
    if (!Object.hasOwn(TRACKS, real)) {
      if (id === 'silence') stopMusic({ fade });
      else warnOnce(`music ${id}`, `unknown music "${id}"`);
      return;
    }
    if (unavailable) return;
    if (!ctx) {
      wanted = { id: real, fade };
      return;
    }
    wanted = null; // a newer request replaces one made before audio was ready
    if (current?.id === real || (current && resumeId === real)) return;
    const jingle = TRACKS[real].loop === false;
    resumeId = jingle ? (resumeId ?? current?.id ?? null) : null;
    startMusic(real, jingle ? Math.min(fade, 0.3) : fade);
  });
}

export function stopMusic({ fade = 1 } = {}) {
  safely('stopMusic', () => {
    wanted = null;
    resumeId = null;
    if (ctx) retire(fade);
  });
}

export function playSfx(id, { volume = 1, pan = 0 } = {}) {
  safely('playSfx', () => {
    const real = Object.hasOwn(SFX_ALIASES, id) ? SFX_ALIASES[id] : id;
    if (!Object.hasOwn(SFX, real)) {
      warnOnce(`sfx ${id}`, `unknown effect "${id}"`);
      return;
    }
    if (!ctx || ctx.state !== 'running' || muted) return;
    voices.play(real, { volume: clamp(volume), pan: Number(pan) || 0 });
  });
}

/** Each 0 to 1; omitted ones are unchanged. */
export function setVolumes(next = {}) {
  safely('setVolumes', () => {
    for (const key of ['master', 'music', 'sfx']) if (next?.[key] !== undefined) volumes[key] = clamp(next[key]);
    applyVolumes();
  });
}

export function setMuted(value) {
  safely('setMuted', () => {
    muted = Boolean(value);
    applyVolumes();
  });
}

/** Freeze all sound, for example while the tab is hidden. Music continues where it stopped. */
export function setPaused(value) {
  safely('setPaused', () => {
    paused = Boolean(value);
    if (!ctx) return;
    if (paused) Promise.resolve(ctx.suspend()).catch(() => {});
    else resumeContext();
  });
}

/** Map tracks swap to softer instruments at night, without restarting. */
export function setNight(night) {
  layers.delete(night ? 'day' : 'night');
  layers.add(night ? 'night' : 'day');
}

/** 0 to 3: how close the drums are in `questionnaire`. */
export function setIntensity(level) {
  for (const n of [1, 2, 3]) {
    if (level >= n) layers.add(`i${n}`);
    else layers.delete(`i${n}`);
  }
}

/** Jump within the current track; negative counts back from the loop end. For the jukebox and tests. */
export function seekMusic(seconds) {
  safely('seekMusic', () => {
    if (!current) return;
    const { id, flat } = current;
    retire(0.1);
    current = new Player(ctx, id, mixer.music, layers);
    current.start(ctx.currentTime + 0.06, { from: seconds < 0 ? flat.loopEnd + seconds : seconds });
  });
}

/** For the jukebox and tests. */
export function audioStatus() {
  return {
    state: unavailable ? 'unavailable' : ctx?.state ?? 'waiting',
    time: ctx?.currentTime ?? 0,
    music: current?.id ?? wanted?.id ?? null,
    position: current ? current.position(ctx.currentTime) : 0,
    musicVoices: current?.voices.size ?? 0,
    sfxVoices: voices?.voices.length ?? 0,
  };
}
