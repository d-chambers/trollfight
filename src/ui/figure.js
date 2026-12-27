// Units as pictures: which drawing shows whom, small figures for lists, and drawing ahead of need.
import { getAnim, getPortrait, getSprite, headOf, lookOf } from '../art/index.js';
import { DETAIL, drawFrame } from '../core/draw.js';
import { faded, icon, outline, rect } from './paint.js';
import { C } from './theme.js';

/** The figure of a unit in the class it is in now. @param {{class: string, character?: string|null, sex?: string}} unit */
export const lookId = (unit, form = unit.class) => lookOf({ character: unit.character, class: form, female: unit.sex === 'f' });
export const portraitId = lookId;

const heads = new Map();
/** Head and shoulders of a figure, cut out of its picture at full size, so that no detail is lost. Drawn from the middle of its lower edge. */
function headCut(id, side, w, h) {
  const key = `${id}|${side}|${w}|${h}`;
  if (!heads.has(key)) {
    const frame = getSprite(id, { side, facing: 'front', anim: 'idle', frame: 0 });
    const head = headOf(id);
    // The head lies a little above the middle; a hat may lose its tip.
    const [sx, sy] = [frame.ax + head.x - w / 2, frame.ay + head.y - h * 0.45].map((v) => Math.round(v * DETAIL));
    heads.set(key, { image: frame.image, sx, sy, sw: w * DETAIL, sh: h * DETAIL, w, h, ax: w / 2, ay: h });
  }
  return heads.get(key);
}

/** Head and shoulders in a small cell, standing on its lower edge at (x, y). The fallen are pale, under a skull. */
export function mini(ctx, id, x, y, { side = 'player', width = 26, height = 24, dead = false } = {}) {
  drawFrame(ctx, headCut(id, side, width, height), x, y, { alpha: dead ? 0.35 : 1 });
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

/**
 * Pictures are drawn on first use, which can take a few frames' time, so scenes ask for them ahead. Those wanted `soon` come
 * before all the others.
 */
export function createWarmer() {
  const done = new Set();
  const soon = new Map();
  const later = new Map();
  const add = (key, make, isSoon = false) => {
    if (done.has(key) || soon.has(key)) return;
    if (isSoon) later.delete(key);
    (isSoon ? soon : later).set(key, make);
  };
  return {
    add,
    /** How many are wanted soon. */
    get soon() {
      return soon.size;
    },
    /** Every drawing a fighter needs, or those of some `anims`. */
    fighter(id, side, isSoon, anims = ['idle', 'attack', 'cast', 'hurt', 'dead']) {
      const facing = side === 'player' ? 'back' : 'front';
      for (const anim of anims) {
        for (let frame = 0; frame < getAnim(id, anim).frames; frame++) add(`${id}:${side}:${anim}:${frame}`, () => getSprite(id, { side, facing, anim, frame }), isSoon);
      }
    },
    effect(id) {
      for (let frame = 0; frame < getAnim(id, 'fx').frames; frame++) add(`${id}:${frame}`, () => getSprite(id, { frame }), true);
    },
    portrait: (id, side = 'player', mood) => add(`face:${id}:${side}:${mood}`, () => getPortrait(id, { side, mood }), true),
    /** Draws for about `ms`; at least one picture. */
    run(ms) {
      const until = performance.now() + ms;
      do {
        const queue = soon.size ? soon : later;
        const next = queue.entries().next();
        if (next.done) return;
        const [key, make] = next.value;
        queue.delete(key);
        done.add(key);
        make();
      } while (performance.now() < until);
    },
  };
}
