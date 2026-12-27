// npm run export:art -- <folder> [kinds] [ids]: sprite sheets as PNG files and art.json, for use outside this game.
// Kinds: figures,portraits,icons,cards (all of them when left out). Ids: a list such as knight,dragon.
// art.json: { density, sheets: { <file>: { kind, id?, side?, frames: { <name>: { x, y, w, h, ax, ay } }, anims? } } }.
// Rectangles and anchors are in pixels of the sheet, `density` of them to a logical pixel. An anim is { fps, loop, frames: [name] }.
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { Bitmap } from '../../src/art/raster.js';
import * as lib from '../../src/art/library.js';
import { ANIMS } from '../../src/art/rig.js';
import { DETAIL } from '../../src/core/draw.js';
import { savePng } from './png.js';

const KINDS = ['figures', 'portraits', 'icons', 'cards'];
const SIDES = ['player', 'enemy'];
const WIDTH = 1024;

/** Every sheet as a small job, so that several threads can share them. */
function jobs(kinds, ids) {
  const known = lib.catalogue();
  const pick = (list) => (ids.length ? list.filter((id) => ids.includes(id)) : list);
  const list = [];
  for (const side of SIDES) {
    if (kinds.includes('figures')) for (const id of pick(known.units)) list.push({ file: `figures/${id}_${side}.png`, kind: 'figure', id, side });
    if (kinds.includes('portraits')) for (const id of pick(known.portraits)) list.push({ file: `portraits/${id}_${side}.png`, kind: 'portrait', id, side });
  }
  if (kinds.includes('icons')) list.push({ file: 'icons.png', kind: 'icon', ids: pick(known.icons) });
  if (kinds.includes('cards')) list.push({ file: 'cards.png', kind: 'card', ids: pick(known.cards) });
  return list.filter((job) => job.id || job.ids.length);
}

function cellsOf({ kind, id, ids, side }) {
  if (kind === 'icon') return { cells: ids.map((name) => ({ name, ...lib.renderIcon(name) })) };
  if (kind === 'card') return { cells: ids.map((name) => ({ name, ...lib.renderCard(name) })) };
  if (kind === 'portrait') return { cells: lib.catalogue().moods.map((mood) => ({ name: mood, ...lib.renderPortrait(id, { side, mood }) })) };
  const cells = [];
  const anims = {};
  for (const facing of ['front', 'back']) {
    for (const anim of Object.keys(ANIMS)) {
      const { frames, fps, loop } = lib.animOf(id, anim);
      const names = Array.from({ length: frames }, (_, frame) => `${anim}_${facing}_${lib.spriteFrame(anim, frame)}`);
      names.forEach((name, frame) => {
        if (names.indexOf(name) === frame) cells.push({ name, ...lib.renderSprite(id, { side, facing, anim, frame }) });
      });
      anims[`${anim}_${facing}`] = { fps, loop, frames: names };
    }
  }
  return { cells, anims };
}

/** Lays the cells out in rows, saves the sheet and returns its entry for art.json. */
function make(folder, job) {
  const { cells, anims } = cellsOf(job);
  const frames = {};
  let [x, y, row, width] = [0, 0, 0, 0];
  for (const { name, bmp, ax, ay } of cells) {
    if (x + bmp.w > WIDTH) [x, y, row] = [0, y + row, 0];
    frames[name] = { x, y, w: bmp.w, h: bmp.h, ax: ax * DETAIL, ay: ay * DETAIL };
    x += bmp.w;
    row = Math.max(row, bmp.h);
    width = Math.max(width, x);
  }
  const sheet = new Bitmap(width, y + row);
  for (const { name, bmp } of cells) {
    const at = frames[name];
    for (let line = 0; line < bmp.h; line++) sheet.px.set(bmp.px.subarray(line * bmp.w, (line + 1) * bmp.w), (at.y + line) * width + at.x);
  }
  const path = join(folder, job.file);
  mkdirSync(dirname(path), { recursive: true });
  savePng(path, sheet);
  const { kind, id, side } = job;
  return [job.file, { kind, id, side, frames, anims }];
}

if (isMainThread) {
  const [folder, kindList, idList] = process.argv.slice(2);
  const kinds = kindList ? kindList.split(',') : KINDS;
  if (!folder || kinds.some((kind) => !KINDS.includes(kind))) {
    console.error(`Usage: npm run export:art -- <folder> [${KINDS.join(',')}] [ids]`);
    process.exit(1);
  }
  const start = performance.now();
  const list = jobs(kinds, idList ? idList.split(',') : []);
  if (!list.length) {
    console.error('Nothing has these ids.');
    process.exit(1);
  }
  const threads = Math.min(list.length, 6, availableParallelism());
  const parts = await Promise.all(Array.from({ length: threads }, (_, n) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { folder, list: list.filter((__, i) => i % threads === n) } });
    worker.once('message', resolve);
    worker.once('error', reject);
  })));
  const made = new Map(parts.flat());
  const sheets = Object.fromEntries(list.map(({ file }) => [file, made.get(file)]));
  writeFileSync(join(folder, 'art.json'), `${JSON.stringify({ density: DETAIL, sheets }, null, 1)}\n`);
  const count = Object.values(sheets).reduce((sum, { frames }) => sum + Object.keys(frames).length, 0);
  console.log(`${count} pictures on ${list.length} sheets in ${folder}, ${((performance.now() - start) / 1000).toFixed(1)} s`);
} else parentPort.postMessage(workerData.list.map((job) => make(workerData.folder, job)));
