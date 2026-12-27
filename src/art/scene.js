// Painted backgrounds behind modelled figures: a sky function fills what the figures leave clear.
import { DETAIL as D } from '../core/draw.js';
import { Bitmap, hash2 } from './raster.js';
import { RAMPS, SIDES, pack } from './palette.js';
import { Solid } from './solid.js';
import { LOOKS, pose } from './figures.js';

const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], packed = {};
export const tone = (ramp, l, x, y, rough = 0.9) => { const r = (packed[ramp] ||= RAMPS[ramp].map((h) => pack(h))), v = Math.round(l + (B[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * rough); return r[v < 0 ? 0 : v > 5 ? 5 : v]; };
/** Fills a bitmap: at(x, y) in logical pixels returns [ramp, step]. */
export function ground(w, h, at) { const b = new Bitmap(w * D, h * D, D); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const [r, l, rough] = at(x / D, y / D, x, y); b.px[y * b.w + x] = tone(r, l, x, y, rough); } return b; }
export const lay = (dst, src, dx = 0, dy = 0) => { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.px[y * src.w + x]; if (c >>> 24) dst.set(x + dx, y + dy, c); } return dst; };
/** Models something on its own sheet and lays it on `dst`. Coordinates are logical pixels from (ox, oy), y up. */
export function model(dst, ox, oy, fn, { yaw = 0, pitch = 0, scale = 1, side = 'player', light, ambient, resolve } = {}) { const s = new Solid(dst.w / D, dst.h / D, { ox, oy, yaw, pitch, scale, swap: SIDES[side], light, ambient }); fn(s); return lay(dst, s.resolve(resolve)); }
/** A figure in a scene: the id of one, or a look made for the picture; `bare` leaves the weapons out. */
export const actor = (dst, id, ox, oy, scale, { yaw = 0.6, pitch = 0.2, side = 'player', anim = 'idle', key = 0, turn = 0, own, bare = false, light, after } = {}) => model(dst, ox, oy, (s) => { s.push(); if (turn) s.rot('z', turn); pose(s, LOOKS[id] ?? id, { anim, key, pose: own, close: bare }); s.pop(); after?.(s); }, { yaw, pitch, scale, side, light });
export const wave = (x, seed, step = 14) => { const i = Math.floor(x / step), f = x / step - i, u = f * f * (3 - 2 * f); return hash2(i, 0, seed) * (1 - u) + hash2(i + 1, 0, seed) * u; };
export const ridge = (x, seed, base, tall, step = 26) => base - tall * (wave(x, seed, step) * 0.7 + wave(x, seed + 5, step * 0.36) * 0.3);
/** A raven on the wing, drawn flat: `up` is the beat of the wings, from 1 raised to -1 at the bottom of the stroke. */
export function raven(dst, x, y, k = 1, up = 1, ramp = 'ink') {
  return model(dst, x, y, (s) => {
    s.part(ramp, { line: false, bias: ramp === 'ink' ? -0.4 : 0 }); const f = (...q) => s.fan(q.map(([a, b]) => [a * k, b * k, 0]));
    f([5.4, 0.7], [4, 1.7], [2.6, 1.5], [0, 1], [-3.4, 0.2], [-6.4, 0.6], [-6, -1.2], [-3, -0.9], [0.6, -0.8], [3, 0]);
    f([2.4, 0.8], [0.4, 3.2 * up], [-3, 7.4 * up], [-3.6, 5.6 * up], [-4.8, 5.6 * up], [-4.6, 4 * up], [-5.2, 3.2 * up], [-1.6, 0.6]); f([2.6, 0.8], [4.6, 3.6 * up], [4.4, 8 * up], [3.2, 6.6 * up], [2, 6.4 * up], [1.6, 4.6 * up], [0.4, 0.8]);
  }, { resolve: { outline: false } });
}
/** The badge of the game: a raven with open wings and a thin crown. `up` lifts the tips of the wings, `span` is their reach, `wide` the breadth of a feather, `tail` that of the tail. */
export function badge(s, { span = 52, up = 9, wide = 2.3, tail = 6, bias = 0 } = {}) {
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) s.part('raven', { bias: bias - 0.08 + (i % 2) * 0.05 }).limb([d * (4 + i * 1.2), 2.4 - i * 0.1, -i], wide, [d * (span - (i * 4.4 * span) / 52), up - i * 3.2, -i], 0.8, { flat: 0.5 });
  s.part('raven', { bias }).loft([{ y: 6, rx: 3, z: 3 }, { y: 0, rx: 5.4, z: 3 }, { y: -8, rx: 4, z: 3 }, { y: -16, rx: tail, z: 1, rz: 2 }], { seg: 14 });
  s.part('raven', { bias }).ball(0, 8.6, 5, 4);
  s.part('charcoal').loft([{ y: 9.6, x: 3, z: 6, rx: 1.8 }, { y: 7.4, x: 6, z: 6, rx: 1.4 }, { y: 5.6, x: 9, z: 6, rx: 0.1 }], { seg: 8 });
  s.part('fire', { glow: 0.99, line: false }).ball(1.6, 9.4, 9, 0.8);
  s.part('gold', { metal: true }).loft([{ y: 13.6, z: 5, rx: 3.6 }, { y: 11.4, z: 5, rx: 3.2 }], { seg: 14 });
  for (const x of [-3, 0, 3]) s.part('gold', { metal: true }).limb([x, 13, 7], 0.8, [x * 1.3, 17 + (x ? 0 : 1.6), 7], 0.3);
}
/** A round light with a soft edge, for moons, suns and lamps. */
export const glowAt = (x, y, cx, cy, r, soft = 1) => { const d = Math.hypot(x - cx, y - cy); return d < r ? 1 + (1 - d / r) : Math.max(0, 1 - (d - r) / (r * soft)); };
