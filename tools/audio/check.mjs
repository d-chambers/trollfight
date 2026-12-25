// Renders and measures the whole score and every effect in Chromium. Run it through the limiter:
//   tools/limited.sh node tools/audio/check.mjs [--write-levels] [--wav] [--only id,id]
// --write-levels  measure, then rewrite src/audio/levels.js so everything meets its loudness target
// --wav           also write the tracks to .scratch/audio/

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { SFX } from '../../src/audio/sfx.js';
import { SFX_LEVELS, TRACK_LEVELS } from '../../src/audio/levels.js';
import { TRACKS } from '../../src/audio/tracks.js';
import { serve } from '../serve.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const MUSIC_TARGET = -17; // integrated LUFS
export const SFX_TARGET = -14; // loudest 100 ms
// Intended departures from the common level, in LU.
const OFFSET = { battle: 1, battle_boss: 1.5, finale: 1.5, victory: 0.5, liberation: 1.5, story_quiet: -2, story_tense: -2, story_grief: -3, questionnaire: -1, defeat: -1, ending_ashes: -2, side2: -1.5, side2_broken: 1, side3: -2.5, revelation: -1.5 };
/** Tracks with separate parts for night. */
export const NIGHT_TRACKS = Object.keys(TRACKS).filter((id) => Object.values(TRACKS[id].sections).some((s) => s.parts.some((p) => p.lay === 'night')));
const trackTarget = (id) => MUSIC_TARGET + (OFFSET[id] ?? 0);

/** Run jobs across several pages of one browser. Each job is [function name in render.js, ...args]. */
export async function measure(jobs, { pages = 6, onResult } = {}) {
  const server = await serve();
  let browser;
  const queue = jobs.map((job, i) => ({ job, i }));
  const results = [];
  try {
    browser = await chromium.launch();
    await Promise.all(Array.from({ length: Math.min(pages, jobs.length) }, async () => {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto(`${server.url}tools/audio/blank.html`);
      for (let next = queue.shift(); next; next = queue.shift()) {
        const [fn, ...args] = next.job;
        const result = await page.evaluate(async ([name, a]) => (await import('/tools/audio/render.js'))[name](...a), [fn, args]);
        results[next.i] = onResult ? await onResult(result, next.job) : result;
      }
    }));
  } finally {
    await browser?.close();
    await server.close();
  }
  return results;
}

export function trackProblems(r, target) {
  const p = [];
  if (!(r.lufs > -40)) p.push('silent');
  if (r.peak > -0.3) p.push(`peak ${r.peak} dB`);
  if (target !== undefined && Math.abs(r.lufs - target) > 0.7) p.push(`loudness ${r.lufs}, wants ${target}`);
  if (r.gap > 1.5) p.push(`${r.gap} s of silence`);
  if (r.dropped) p.push(`${r.dropped} notes dropped`);
  if (r.dc > 0.002) p.push(`DC offset ${r.dc}`);
  if (r.inKey < 0.93) p.push(`only ${r.inKey} of tonal energy in key`);
  if (r.seam && r.seam.ratio > 1.3) p.push(`step at the loop join, ${r.seam.ratio} of the largest downbeat`);
  if (r.seam && r.seam.match < 0.75) p.push(`loop does not repeat, match ${r.seam.match}`);
  return p;
}
export function sfxProblems(r, target) {
  const p = [];
  if (!(r.lufs > -45)) p.push('silent');
  if (r.peak > -0.3) p.push(`peak ${r.peak} dB`);
  if (target !== undefined && Math.abs(r.lufs - target) > 0.7) p.push(`loudness ${r.lufs}, wants ${target}`);
  if (r.tail > -60) p.push('never ends');
  return p;
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write-levels');
  const wav = args.includes('--wav');
  const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
  const wanted = (id) => !only || only.includes(id);
  const tracks = Object.keys(TRACKS).filter(wanted).sort((a, b) => (b.startsWith('battle') ? 1 : 0) - (a.startsWith('battle') ? 1 : 0));
  const dir = path.join(ROOT, '.scratch/audio');
  await mkdir(dir, { recursive: true });
  const jobs = [
    ...tracks.map((id) => ['measureTrack', id, { wav, ...(id === 'questionnaire' ? { layers: ['i1', 'i2', 'i3'] } : {}) }]),
    ...(write ? [] : NIGHT_TRACKS.filter(wanted).map((id) => ['measureTrack', id, { wav, layers: ['night'] }])),
    ...Object.keys(SFX).filter(wanted).map((id) => ['measureSfx', id]),
  ];
  if (!only) for (const name of ['fiddle', 'concertina', 'whistle', 'flute', 'clarinet', 'bassoon', 'horn', 'trumpet', 'brass', 'tuba', 'strings', 'spiccato', 'tremolo', 'choir', 'organ', 'chip', 'drone', 'lute', 'harp', 'pizz', 'bass', 'dulcimer', 'celesta', 'musicbox', 'marimba', 'bell', 'timpani']) for (const midi of [50, 63, 73]) jobs.push(['measureTuning', name, midi]);
  const started = Date.now();
  const results = await measure(jobs, {
    async onResult(r, [fn, id, options]) {
      if (r.wav) {
        await writeFile(path.join(dir, `${id}${options.layers?.[0] === 'night' ? '_night' : ''}.wav`), Buffer.from(r.wav, 'base64'));
        delete r.wav;
      }
      return { fn, options, ...r };
    },
  });
  let bad = 0;
  const levels = { TRACK_LEVELS: { ...TRACK_LEVELS }, SFX_LEVELS: { ...SFX_LEVELS } };
  for (const r of results) {
    if (r.fn === 'measureTuning') {
      const ok = Math.abs(r.cents) <= 12 && r.level > -40 && r.level < -1;
      if (!ok) { bad++; console.log(`TUNING ${r.name} ${r.midi}: ${r.cents} cents, ${r.level} dB`); }
      continue;
    }
    const isTrack = r.fn === 'measureTrack';
    const night = r.options?.layers?.[0] === 'night';
    const target = isTrack ? trackTarget(r.id) : SFX_TARGET + (SFX[r.id].loud ?? 0);
    const table = isTrack ? levels.TRACK_LEVELS : levels.SFX_LEVELS;
    if (write) table[r.id] = Number(((table[r.id] ?? 0) + target - r.lufs).toFixed(2));
    const problems = isTrack ? trackProblems(r, night ? undefined : target) : sfxProblems(r, target);
    if (problems.length) bad++;
    const { fn, options, ...shown } = r;
    console.log(`${problems.length ? 'BAD ' : 'ok  '}${night ? '(night) ' : ''}${JSON.stringify(shown).replaceAll('"', '')}${problems.length ? `  <- ${problems.join('; ')}` : ''}`);
  }
  console.log(`${results.length} renders in ${Math.round((Date.now() - started) / 1000)} s, ${bad} with problems`);
  if (write) {
    const table = (name) => `export const ${name} = {\n${Object.entries(levels[name]).map(([k, v]) => `  ${k}: ${v},`).join('\n')}\n};\n`;
    await writeFile(path.join(ROOT, 'src/audio/levels.js'), `// Generated by \`node tools/audio/check.mjs --write-levels\`: measured loudness trims in dB. Do not edit.\n${table('TRACK_LEVELS')}${table('SFX_LEVELS')}`);
    console.log('wrote src/audio/levels.js; run again without --write-levels to verify');
  } else if (bad) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
