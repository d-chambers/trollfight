// Turns a class recipe, an animation frame and a palette into a sprite.
import { Sculpt } from './raster.js';
import { PALE_SWAP } from './palette.js';
import { ANIMS, poseFor, solve } from './rig.js';
import { smear, streak, charge } from './gear.js';
import { candle } from './dress.js';
import { HEARTH } from './units_hearth.js';
import { PARADE } from './units_parade.js';
import { BEASTS } from './units_large.js';

export const SMALL = { w: 108, h: 94, ax: 50, ay: 68 };
export const LARGE = { w: 156, h: 142, ax: 74, ay: 106 };
export const UNITS = { ...HEARTH, ...BEASTS, ...PARADE };
/** Named people who do not look like the rest of their trade; `people.js` fills this in. */
export const NAMED = {};
export const LOOKS = 4;
/** An id is a class (`slinger`), one of its other looks (`slinger~2`) or a named person (`nettle`). */
export function unitOf(id) {
  if (Object.hasOwn(UNITS, id)) return { u: UNITS[id], v: 0 };
  if (Object.hasOwn(NAMED, id)) return { u: NAMED[id], v: 0 };
  const [base, v] = String(id).split('~'), u = Object.hasOwn(UNITS, base) && UNITS[base];
  return u && +v > 0 && +v < LOOKS ? { u, v: u.build && !u.large ? +v : 0 } : null;
}
const SKINS = ['moss', 'clay', 'slate', 'plum', 'bark'];
/** Colour changes for a look. Among the Parade only the old front door differs; everything else has been made to match. */
export function swapOf(u, v, pale) {
  if (pale) return { ...PALE_SWAP, ...u.pale };
  if (!v) return null;
  if (u.parade) return { teal: ['teal', 'russet', 'indigo', 'mustard'][v] };
  return Object.fromEntries(SKINS.map((s, i) => [s, SKINS[(i + v) % SKINS.length]]));
}
export const UNIT_IDS = Object.keys(UNITS);
export const unitBox = (id) => (unitOf(id).u.large ? LARGE : SMALL);

/** Paraders stand straight: the same class loses its hunch as well as its colour. */
const upright = (b) => ({ ...b, headX: Math.min(1.4, b.headX ?? 3), headY: (b.headY ?? -5) - 1.4, leg: (b.leg ?? 10) + 0.8, stance: Math.min(b.stance ?? 4, 3.4) });

export function drawUnit(id, { anim = 'idle', frame = 0, palette = 'hearth', mirror = false } = {}) {
  const { u, v } = unitOf(id), box = unitBox(id), pale = palette === 'parade' && !u.parade;
  const S = new Sculpt(box.w, box.h, { mirror, swap: swapOf(u, v, pale) }); S.vary = v;
  const p = poseFor(u.style, anim, frame);
  p.pale = pale;
  S.push(box.ax, box.ay);
  if (!u.build) { u.draw(S, p, { anim, frame, pale }); S.pop(); return S.outline(); }
  if (p.fall) S.push([2, 10, 17, 17][frame] * (u.tall || 1), [0, -1, -6, -5][frame], p.fall);
  const j = solve(pale ? upright(u.build) : u.build, p);
  u.draw(S, j, p);
  if (pale && !p.fall && u.wick !== 0) S.at(j.head[0], j.head[1], j.lean * 0.5, (s) => candle(s, ...(u.wick || [-1, -8]), 3, 0.9));
  if (p.fall) S.pop();
  S.pop(); S.outline(); S.push(box.ax, box.ay);
  if (p.smear) smear(S, j.chest[0] + 1, j.chest[1] + 1, u.reach || 25, p.smear === 1 ? -0.7 : 0.5, p.smear === 1 ? 1.15 : 2.15, u.arc || 'steel', u.arcW || 6);
  if (p.thrust === 2) streak(S, j.nearH[0] + (u.style === 'pole' ? 20 : 3), j.nearH[1], u.tall ? 40 : 26);
  if (p.charge && u.magic) {
    const near = u.focus === 'near', h = near ? j.nearH : j.farH;
    charge(S, h[0] + (near ? Math.sin(p.ang) * u.top : 3), h[1] - (near ? Math.cos(p.ang) * u.top : 2), p.charge, u.magic);
  }
  S.pop();
  return S;
}

/** A unit drawn straight into a larger picture at any size. */
export function drawUnitInto(S, id, x, y, k = 1, { anim = 'idle', frame = 0, face = 1, palette = 'hearth' } = {}) {
  const { u, v } = unitOf(id), pale = palette === 'parade' && !u.parade, p = poseFor(u.style, anim, frame), swap = S.swap; p.pale = pale; S.vary = v;
  if (pale || v) S.swap = swapOf(u, v, pale);
  S.push(x, y, 0, k * face, k);
  if (u.build) { const j = solve(pale ? upright(u.build) : u.build, p); u.draw(S, j, p); if (pale && u.wick !== 0) S.at(j.head[0], j.head[1], j.lean * 0.5, (s) => candle(s, ...(u.wick || [-1, -8]), 3, 0.9)); } else u.draw(S, p, { anim, frame, pale });
  S.pop(); S.swap = swap; S.vary = 0;
}

export const TOKEN = { w: 52, h: 46, ax: 26, ay: 40 };
/** A squad marker about 24 px tall: the leader at reduced scale, big-headed, on a base that shows the side. */
export function drawToken(id, { anim = 'idle', frame = 0, palette = 'hearth', mirror = false } = {}) {
  const { u, v } = unitOf(id), pale = palette === 'parade' && !u.parade, side = u.parade || pale ? 'parade' : palette === 'neutral' ? 'neutral' : 'hearth';
  const S = new Sculpt(TOKEN.w, TOKEN.h, { mirror }); S.vary = v;
  const p = poseFor(u.style, anim, frame), k = u.token || (u.large ? (u.build ? 0.4 : 0.44) : 0.6);
  p.pale = pale; if (anim === 'walk' && p.stride) p.stride *= 1.4;
  S.push(TOKEN.ax, TOKEN.ay);
  const [rim, top] = { hearth: ['russet', 'mosstuft'], parade: ['gold', 'shroud'], neutral: ['wood', 'leather'] }[side], w = u.large ? 12 : 8.5;
  S.swap = null;
  S.part(rim, (s) => s.ball(0, 0.4, w, 3.6), { flat: 3 }); S.part(top, (s) => s.ball(0, -0.4, w - 1, 2.8), { flat: 3, line: false, shade: false });
  S.swap = swapOf(u, v, pale);
  S.push(u.large ? 0 : -0.5, u.flying ? -2 - (frame % 2) : -1, 0, k);
  if (!u.build) u.draw(S, p, { anim, frame, pale });
  else {
    const b = pale ? upright(u.build) : u.build, j = solve({ ...b, head: (b.head ?? 1) * (u.large ? 1.1 : 1.24), headY: (b.headY ?? -5) - 1 }, p);
    u.draw(S, j, p);
    if (pale && u.wick !== 0) S.at(j.head[0], j.head[1], 0, (s) => candle(s, ...(u.wick || [-1, -8]), 4, 1.4));
  }
  S.pop(); S.pop();
  return S.outline();
}
