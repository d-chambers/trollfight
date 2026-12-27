// Squad markers: a painted miniature on a base under its side's banner. Ours stand on a round base under a square, forked
// banner; theirs on a pointed base under a long pennant. The captain-general and enemy bosses are larger and crowned.
import { SIDES, sideOf } from './palette.js';
import { Solid, FRONT, BACK } from './solid.js';
import { shadow } from './standing.js';
import { LOOKS, lookId, pose, FINISH } from './figures.js';

const BOX = { w: 60, h: 62, ax: 28, ay: 50 }, TAU = Math.PI * 2;
export function renderMarker(id, { side = 'player', role = null, facing = 'front', frame = 0 } = {}) {
  const look = LOOKS[lookId(id)] || LOOKS.fighter, k = role ? 0.82 : 0.68, sd = sideOf(side), enemy = sd === 'enemy', bob = [0, 0.6, 1, 0.6][frame & 3];
  const s = new Solid(BOX.w, BOX.h, { ox: BOX.ax, oy: BOX.ay, yaw: facing === 'back' ? BACK : FRONT, pitch: 0.52, scale: k, swap: SIDES[sd], ambient: 0.3, finish: FINISH });
  // The base and banner keep their place on the screen whichever way the figure faces.
  s.push().rot('y', -s.yaw);
  const seg = enemy ? 4 : 18, ring = (y, R) => ({ y, rx: R, rz: R });
  s.part('trim', { metal: true }).loft([ring(-0.4, 0.1), ring(-0.4, 9.4), ring(-2.4, 10.4)], { seg, flat: enemy, from: 0, to: TAU }); s.part('team', { line: false, bias: 0.05 }).loft([ring(-0.2, 0.1), ring(-0.2, 7.6)], { seg });
  const X = -9.2, H = role ? 47 : 42; s.part('trim', { metal: true }).limb([X, -1, -3], 0.75, [X, H, -3], 0.65).ball(X, H + 1, -3, 1.3);
  const n = 6, L = role ? 15 : 12, tall = role ? 13 : 10, wave = (i) => Math.sin(i * 1.1 + bob * 2) * 0.9;
  for (const [ramp, grow, z] of [['trim', 0.9, -3.4], ['team', 0, -3]]) s.part(ramp, { line: ramp === 'trim', bias: 0.16 }).mesh(Array.from({ length: n + 1 }, (_, i) => [0, 1, 2].map((j) => { const J = j / 2, y = H - 1 - (enemy ? tall / 2 + (tall / 2 + grow) * (1 - i / n) * (J * 2 - 1) : J * tall + (J - 0.5) * 2 * grow), fork = !enemy && i === n ? (j === 1 ? -4 : 0.4) : 0; return [X - 0.6 - (i / n) * (L + grow) + (fork < 0 ? 4 : 0), y, z + wave(i)]; })), { open: true });
  if (role) s.part('light', { bias: 0.2, line: false }).ball(X - 5.4, H - 1 - tall / 2, -1.6, 1.9, 1.9, 0.6);
  s.pop();
  // Big heads and big creatures made small: a marker has to be known at a glance.
  s.push(); if (look.large) s.size(look.draw ? 0.62 : 0.74); pose(s, look.large ? look : { ...look, floats: look.floats && 2, build: { ...look.build, head: (look.build?.head || 1) * 1.22 } }, { anim: 'idle', key: frame & 3 }); s.pop();
  const bmp = s.resolve(); shadow(bmp, BOX.ax + 2, BOX.ay + 1, 10.5 * k + 1, 5.4 * k);
  return { bmp, ax: BOX.ax, ay: BOX.ay };
}
export const MARKER_BOX = BOX;
