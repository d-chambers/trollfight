// Units as pictures: which drawing shows whom, small figures for lists, and drawing ahead of need.
import { getAnim, getPortrait, getSprite, lookOf } from '../art/index.js';
import { DETAIL, drawFrame, snap } from '../core/draw.js';
import { faded, icon, outline, rect } from './paint.js';
import { C } from './theme.js';

/** The figure of a unit in the class it is in now. @param {{class: string, character?: string|null, sex?: string}} unit */
export const lookId = (unit, form = unit.class) => lookOf({ character: unit.character, class: form, female: unit.sex === 'f' });
export const portraitId = lookId;

const smalls = new Map();
/** A figure shrunk to `height` logical pixels, drawn once. */
function small(id, side, height) {
  const key = `${id}|${side}|${height}`;
  if (smalls.has(key)) return smalls.get(key);
  const frame = getSprite(id, { side, facing: 'front', anim: 'idle', frame: 0 });
  const scale = Math.min(1, height / frame.ay, (height * 1.25) / frame.w);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(frame.w * scale * DETAIL);
  canvas.height = Math.ceil(frame.h * scale * DETAIL);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, canvas.width, canvas.height);
  const made = { image: canvas, sx: 0, sy: 0, sw: canvas.width, sh: canvas.height, w: canvas.width / DETAIL, h: canvas.height / DETAIL, ax: frame.ax * scale, ay: frame.ay * scale };
  smalls.set(key, made);
  return made;
}

/** A small figure with its feet at (x, y). The fallen are pale, under a skull. */
export function mini(ctx, id, x, y, { side = 'player', height = 24, dead = false, flip = false } = {}) {
  drawFrame(ctx, small(id, side, height), snap(x), snap(y), { alpha: dead ? 0.35 : 1, flip });
  if (dead) icon(ctx, 'dead', x - 6, y - height / 2 - 6, 12);
}

/** A figure in battle size. `time` runs an animation from its start. */
export function figure(ctx, id, x, y, { side = 'player', facing = 'front', anim = 'idle', time = 0, alpha = 1, scale = 1 } = {}) {
  const { frames, fps, loop } = getAnim(id, anim);
  const n = Math.floor(time * fps);
  drawFrame(ctx, getSprite(id, { side, facing, anim, frame: loop ? n % frames : Math.min(frames - 1, n) }), x, y, { alpha, scale });
}

export function portrait(ctx, id, x, y, { size = 64, side = 'player', mood, framed = true, alpha = 1 } = {}) {
  const frame = getPortrait(id, { side, mood });
  faded(ctx, alpha, () => ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, x, y, size, size));
  if (!framed) return;
  outline(ctx, x - 1, y - 1, size + 2, size + 2, C.edgeLit);
  outline(ctx, x - 1.5, y - 1.5, size + 3, size + 3, C.ink, 0.5);
}

/** A little crown over whoever leads. */
export function crownMark(ctx, x, y) {
  rect(ctx, x - 0.5, y - 0.5, 8, 6, C.ink);
  ['#..#..#', '##.#.##', '#######', '#######'].forEach((line, j) => [...line].forEach((c, i) => c === '#' && rect(ctx, x + i, y + j + 0.5, 1, 1, j === 3 ? '#e0a83c' : C.gold)));
}

// ---------------------------------------------------------------- drawing ahead

/** Pictures are drawn on first use, which can take a few frames' time, so scenes ask for them ahead. */
export function createWarmer() {
  const done = new Set();
  let queue = [];
  const add = (key, make) => {
    if (done.has(key)) return;
    done.add(key);
    queue.push(make);
  };
  return {
    add,
    get left() {
      return queue.length;
    },
    /** Every drawing a fighter needs. */
    fighter(id, side) {
      const facing = side === 'player' ? 'back' : 'front';
      for (const anim of ['idle', 'attack', 'cast', 'hurt', 'dead']) {
        for (let frame = 0; frame < getAnim(id, anim).frames; frame++) add(`${id}:${side}:${anim}:${frame}`, () => getSprite(id, { side, facing, anim, frame }));
      }
    },
    portrait: (id, side = 'player', mood) => add(`face:${id}:${side}:${mood}`, () => getPortrait(id, { side, mood })),
    /** Draws for about `ms`; at least one picture. */
    run(ms) {
      const until = performance.now() + ms;
      while (queue.length) {
        queue.shift()();
        if (performance.now() >= until) break;
      }
    },
    clear() {
      queue = [];
    },
  };
}
