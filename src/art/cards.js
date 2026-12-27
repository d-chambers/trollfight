// The twenty-two cards, 48 by 80 logical pixels, and their back. Every picture is a scene from this world, composed for this
// game: ravens, mist and moonlight run through all of them.
import { hash2 } from './raster.js';
import { ground, model, actor, ridge, raven, badge, glowAt, tone, wave } from './scene.js';
import * as w from './wardrobe.js';
import { skull } from './people.js';

export const CARD = { w: 48, h: 80 };
const { sin, cos, PI, hypot, abs, max, min } = Math, TAU = PI * 2;
const base = (at) => ground(CARD.w, CARD.h, at);
const star = (x, y, seed) => hash2(Math.floor(x), Math.floor(y), seed) > 0.985;
/** Sky over hills: [ramp, light at the top, light at the horizon], horizon y, ground [ramp, step]. */
const vista = (sky, y0, land, { seed = 1, tall = 10, stars = false, light = null, far = null } = {}) => base((x, y) => {
  if (y > y0 + (wave(x, seed + 9, 11) - 0.5) * 3) return [land[0], land[1] - (y - y0) * 0.02 + (hash2(Math.floor(x * 2), Math.floor(y * 2), seed) > 0.86 ? 0.8 : 0) + (wave(x + y * 2, seed, 6) - 0.5)];
  if (far && y > ridge(x, seed, y0 - 1, tall)) return [far[0], far[1] - (y - y0 + tall) * -0.05];
  const g = light ? glowAt(x, y, light[0], light[1], light[2], light[3] ?? 2) : 0; if (g > 1) return [light[4] || 'light', 5]; if (stars && star(x, y, seed)) return ['light', 5];
  return [sky[0], sky[1] + (sky[2] - sky[1]) * (y / y0) + g * 1.6 + (wave(x * 0.6 + y * 3, seed + 3, 9) - 0.5) * 0.5];
});
const N = { line: false };
/** Three layers of a flame, the hottest in front. */
const flame = (s, x, y, k, z = 0) => { for (const [r, h, l, front] of [[1.5, 3.6, 0.45, 0], [1, 2.4, 0.72, 2], [0.5, 1.3, 0.99, 4]]) s.part('fire', { glow: l, soft: true, line: false }).loft([{ y: y + h * k, x, z: z + front, rx: 0.02 }, { y: y + h * k * 0.4, x, z: z + front, rx: r * k * 0.8 }, { y, x, z: z + front, rx: r * k }, { y: y - r * k * 0.7, x, z: z + front, rx: 0.02 }], { seg: 8 }); };
const ringOf = (s, r, n, fn) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; fn(sin(a) * r, cos(a) * r, a, i); } };
const circle = (r, w, n = 36) => Array.from({ length: n + 1 }, (_, i) => [sin((i / n) * TAU) * r, cos((i / n) * TAU) * r, 0, w]);

/** Death: bones in a ragged black robe, the blade of the scythe turned away from the hood. */
const REAPER = {
  style: 'staff', skin: 'bone',
  dress(f) {
    w.robe(f, 'charcoal', { flare: 3.6, belt: 'umber' });
    w.arms(f, 'charcoal', { sleeve: 2.8 });
    w.cape(f, 'charcoal', { len: 26, rag: 3.6 });
    skull(f);
    w.hood(f, 'charcoal', { deep: 0.6, point: 1.2 });
    w.staff(f, { len: 19, back: 15, ramp: 'umber' });
    w.inHand(f, 'R', (s) => s.part('steel', { metal: true }).tube([[0, 18.6, 0, 1.3], [4, 21, 0, 1.6, 0.5], [9, 20.6, 0, 1.5, 0.5], [13, 17.6, 0, 1, 0.5], [15.4, 13, 0, 0.1]], { seg: 7 }), [-1, 0, 0]);
  },
};
const CARDS = {
  // A player crosses the gorge on a rope and looks at the raven, not at his feet.
  fool() { const b = vista(['azure', 1, 4], 80, ['azure', 4], { seed: 3, light: [36, 14, 5, 2.4], far: ['cobalt', 2], tall: 26 }); model(b, 24, 58, (s) => { s.part('leather', N).tube([[-26, 5, 0, 0.45], [-8, 0.4, 0, 0.45], [6, 0.2, 0, 0.45], [26, 7, 0, 0.45]], { seg: 6 }); }); actor(b, 'puppeteer', 21, 58, 0.98, { anim: 'walk', key: 1, yaw: 1.1, pitch: 0.05 }); return raven(b, 40, 50, 0.8, 0.9); },
  // Seven flames answer one hand.
  magician() { const b = base((x, y) => ['violet', 0.6 + glowAt(x, y, 24, 34, 6, 4.5) * 2.3 + (y > 66 ? -0.4 : 0)]); model(b, 24, 34, (s) => ringOf(s, 18, 7, (x, y) => flame(s, x, y * 1.12 - 1, 1.15, -30))); actor(b, 'mage', 24, 70, 1.18, { yaw: 0.25, own: { R: [-8, -3, 6], L: [8, 4, 5], w: [-0.1, 1, 0.1] } }); return b; },
  // The still pool shows a full moon, though the sky has none.
  priestess() { const b = base((x, y) => { if (y < 54) return ['cobalt', 0.3 + y * 0.028 + (abs(((x + 4) % 14) - 7) < 1.6 ? 1 : 0)]; const g = glowAt(x, 54 + (y - 54) * 2.1, 24, 86, 13, 0.8), rip = sin(y * 3.1 + sin(x * 0.4)) * 0.4; return g > 1 ? ['light', 4.6 + rip] : ['azure', 1.3 + g * 2 + rip]; }); actor(b, 'cleric', 24, 57, 1.2, { yaw: 0.05, pitch: 0.1 }); return b; },
  // Her cloak is the harvest and ravens keep it.
  empress() { const b = vista(['ochre', 5, 3], 52, ['ochre', 3], { seed: 6, light: [24, 26, 15, 1.4], far: ['tawny', 3], tall: 7 }); actor(b, 'princess', 24, 70, 1.24, { yaw: -0.1, pitch: 0.12, side: 'neutral' }); model(b, 24, 80, (s) => { for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 2, h = 11 + hash2(i, 2, 4) * 7 + abs(x) * 0.36, l = (hash2(i, 3, 4) - 0.5) * 4; s.part('gold').limb([x, 0, 0], 0.35, [x + l, h, 0], 0.3).limb([x + l, h - 2, 1], 0.9, [x + l * 1.3, h + 2.6, 1], 0.4); } }); raven(b, 8, 22, 0.9, 1); return raven(b, 40, 14, 0.7, 0.4); },
  // A crowned giant holds up the hall.
  emperor() { const b = base((x, y) => ['wine', (y < 60 ? 1.1 + glowAt(x, y, 24, 20, 8, 3) * 1.8 : 2.4 - (Math.floor((y - 60) / 5) % 2) * 0.8) + (y < 60 && abs(((x + 2) % 11) - 5) < 0.6 ? -0.9 : 0)]); model(b, 24, 80, (s) => { for (const d of [-1, 1]) s.part('stone').loft([{ y: 80, x: d * 21, rx: 6 }, { y: 70, x: d * 21, rx: 3.4 }, { y: 14, x: d * 21, rx: 3.8 }, { y: 10, x: d * 21, rx: 6 }, { y: 0, x: d * 21, rx: 6 }], { seg: 14, folds: 7, deep: 0.05 }); }); actor(b, 'titan', 24, 73, 1.22, { yaw: 0.12, pitch: 0.1, side: 'enemy' }); return b; },
  // Three windows of light and an old man asleep on his staff.
  hierophant() { const b = base((x, y) => { const c = abs(x - 24), w = min(abs(c), abs(c - 14)), win = w < 4.4 && y > 9 + w * w * 0.5 + (c > 7 ? 7 : 0) && y < 40; if (win) return ['light', 4.7 - (y - 9) * 0.03 + (abs(w) < 0.5 || abs(y - 25) < 0.5 ? -3 : 0)]; const beam = max(0, 1 - abs(x - 24 + (y - 40) * 0.24) / 15); return ['teal', 0.8 + (y > 40 ? beam * 2 : 0) + (y > 66 ? 0.8 : 0)]; }); actor(b, 'osmer', 25, 74, 1.24, { yaw: -0.3, pitch: 0.14, side: 'neutral' }); return b; },
  // Two banners, two people, no swords.
  lovers() { const b = vista(['coral', 1, 4.4], 60, ['moor', 2], { seed: 11, light: [24, 26, 9, 1.8], far: ['wine', 2], tall: 8 }), joined = { R: [-2, -4.6, 9.4], L: [2, -4.6, 9.4] }; for (const [x, side] of [[3, 'crimson'], [45, 'azure']]) model(b, x, 72, (s) => { const d = x < 24 ? 1 : -1; s.part('wood').limb([0, 0, 0], 0.6, [0, 64, 0], 0.6); s.part(side).mesh([0, 1, 2].map((r) => Array.from({ length: 6 }, (_, i) => [d * i * 2.5, 63 - r * 5 + sin(i) * 0.8 - i * 0.5, sin(i * 1.2) * 1.6])), { open: true }); }); actor(b, 'swordsman', 13, 69, 1.16, { yaw: 1.3, pitch: 0.1, side: 'enemy', bare: true, own: joined }); actor(b, 'princess', 35, 69, 1.16, { yaw: -1.3, pitch: 0.1, bare: true, own: joined }); return b; },
  // The black knight drives, seen from the ditch. What draws the car is out of the picture already.
  chariot() {
    const b = vista(['ember', 1, 4], 66, ['earth', 2], { seed: 13, light: [11, 24, 7, 3, 'fire'], tall: 6, far: ['umber', 1] }), metal = { metal: true };
    actor(b, 'black_knight', 29, 53, 1.06, { yaw: -0.7, pitch: 0, side: 'enemy', own: { R: [-5, -4, 8], L: [5, -4, 8], w: [-0.1, 1, 0.1] } });
    model(b, 24, 60, (s) => {
      s.part('umber').limb([-8, 1, 4], 1.4, [-30, 5, 8], 1.1);
      s.part('crimson').plate([[-13, -2], [15, -2], [17, 12], [6, 9], [-6, 13], [-15, 21], [-18, 20], [-16, 8]], { thick: 3, z: 8 });
      s.part('gold', metal).tube([[17, 12.6, 10, 1.1], [6, 9.6, 10, 1.1], [-6, 13.6, 10, 1.1], [-15, 21.4, 10, 1.1], [-19, 20, 10, 1.3]], { seg: 6 });
      s.part('gold', metal).limb([-14, -2, 11], 1.1, [16, -2, 11], 1.1).ball(-7, 6, 11, 2.2);
      s.stroke([[-2, 21, 12], [-14, 24, 12], [-28, 15, 12]], 'leather', 4, { over: 9, wide: 2 });
    });
    model(b, 28, 63, (s) => {
      s.rot('y', 0.35).move(0, 0, 16);
      s.part('iron', metal).tube(circle(12, 1.6), { seg: 8 });
      s.part('wood').tube(circle(10, 0.9), { seg: 8 });
      ringOf(s, 1, 8, (x, y) => s.part('wood').limb([x * 2, y * 2, 0], 0.9, [x * 10, y * 10, 0], 0.8));
      s.part('bronze', metal).ball(0, 0, 1.5, 2.8);
    });
    return b;
  },
  // The wrestler and the boulder: neither will be moved.
  strength() { const b = vista(['ochre', 4.4, 3], 62, ['sand', 3], { seed: 15, tall: 14, far: ['rock', 3] }); model(b, 24, 80, (s) => { const r = []; for (let i = 0; i <= 7; i++) { const a = (i / 7) * PI; r.push({ y: 58 + cos(a) * 15 * (0.9 + hash2(i, 1, 3) * 0.2), rx: max(0.1, sin(a) * 21 * (0.9 + hash2(i, 2, 3) * 0.2)) }); } s.part('rock').loft(r, { seg: 9, flat: true }); }); actor(b, 'brawler', 24, 72, 1.12, { yaw: 0.1, pitch: 0.05, own: { R: [-7.4, 11, 1], L: [7.4, 11, 1], drop: 1.5 } }); return b; },
  // A lamp on the last ledge, and the storm looking for it.
  hermit() { const b = vista(['slate', 0.6, 2.6], 72, ['snow', 4], { seed: 17, light: [15, 46, 2, 6], tall: 30, far: ['slate', 2] }); model(b, 40, 0, (s) => { let p = [-35, 2, 0]; for (let i = 0; i < 7; i++) { const q = [p[0] + 1 + (i % 2 ? 5 : -4), p[1] - 6, 0]; s.part('storm', { glow: 0.97, soft: true, line: false }).limb(p, 0.9 - i * 0.08, q, 0.7 - i * 0.08); p = q; } }); actor(b, 'sorcerer', 27, 75, 1.2, { yaw: -0.8, pitch: 0.1, side: 'neutral' }); model(b, 13, 48, (s) => { s.part('bronze', { metal: true }).loft([{ y: 4, rx: 0.4 }, { y: 2.6, rx: 2.4 }], { seg: 8 }); s.part('light', { glow: 0.99, line: false }).ball(0, 0, 0, 2.1, 2.6, 2.1); s.part('bronze', { metal: true }).loft([{ y: -2.4, rx: 2.4 }, { y: -3.6, rx: 2 }], { seg: 8 }); }); return b; },
  // The raven turns it. Nobody asked the raven.
  fortune() { const b = base((x, y) => ['teal', 0.8 + glowAt(x, y, 24, 40, 10, 3) * 2 + (((Math.atan2(y - 40, x - 24) / TAU * 16 + 32) % 2) < 1 ? 0.6 : 0)]); model(b, 24, 43, (s) => { const hue = ['crimson', 'gold', 'azure', 'white', 'violet', 'gold', 'forest', 'white']; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, c = ((i + 1) / 8) * TAU; s.part(hue[i]).fan([[0, 0, 0], [sin(a) * 17, cos(a) * 17, 0], [sin((a + c) / 2) * 17.6, cos((a + c) / 2) * 17.6, 0], [sin(c) * 17, cos(c) * 17, 0]]); } s.part('gold', { metal: true }).tube(circle(18, 1.8), { seg: 8 }); ringOf(s, 18, 8, (x, y) => s.part('gold', { metal: true }).ball(x, y, 1.6, 1.8)); s.part('gold', { metal: true }).ball(0, 0, 2, 4); s.part('ink', { bias: 0.15 }).ball(0, 0, 5.6, 1.6); s.part('wood').limb([-9, -36, -4], 1.7, [0, 0, -4], 1.4).limb([9, -36, -4], 1.7, [0, 0, -4], 1.4); }); return raven(b, 24, 20, 1.5, 0.9, 'charcoal'); },
  // Scales of ice; the spear is upright and so is she.
  justice() { const b = vista(['frost', 1, 4], 66, ['snow', 4], { seed: 21, tall: 18, far: ['cobalt', 3] }); model(b, 24, 80, (s) => { s.part('frost').limb([-19, 60, 0], 1.1, [19, 66, 0], 1.1).ball(0, 63, 1, 2.6); for (const [x, y] of [[-19, 60], [19, 66]]) { for (const d of [-5, 0, 5]) s.stroke([[x, y, 0], [x + d, y - 15, 2]], 'steel', 4, { over: 1 }); s.part('frost').loft([{ y: y - 15, x, rx: 6.4 }, { y: y - 18.6, x, rx: 3 }, { y: y - 19, x, rx: 0.1 }], { seg: 16 }); } s.part('snow').ball(-19, 46, 0, 3.6); s.part('gold', { metal: true }).ball(19, 52, 0, 2.6); }); actor(b, 'valkyrie', 24, 74, 1.3, { yaw: 0.05, pitch: 0.12 }); return b; },
  // The bell-ringer let go of everything but the rope.
  hanged_man() { const b = base((x, y) => ['olive', 1 + glowAt(x, y, 24, 52, 7, 4) * 1.8 + (abs(((y + Math.floor(x / 8) * 3) % 9) - 4) < 0.5 || x % 8 < 0.5 ? -0.8 : 0)]); model(b, 24, 0, (s) => { s.part('bronze', { metal: true }).loft([{ y: 4, rx: 6 }, { y: -6, rx: 9 }, { y: -12, rx: 14 }, { y: -15, rx: 16 }], { seg: 26 }); s.part('ink', { bias: 0.12 }).ball(0, -15, 0, 14, 1.6, 6); s.part('bronze', { metal: true }).ball(0, -17, 4, 3); s.part('cream').limb([0, -18, 2], 0.7, [0, -30, 2], 0.7); }); actor(b, 'fighter', 24, 29, 1.06, { yaw: 0.2, pitch: 0, turn: PI, side: 'neutral', own: { R: [-8, 6, 2], L: [8, 6, 2], stride: 0.2 } }); return b; },
  // The reaper works a field of stones, and the ravens wait.
  death() { const b = vista(['crimson', 0.6, 3], 58, ['umber', 1], { seed: 25, light: [36, 17, 8, 1.6, 'scarlet'], tall: 8, far: ['charcoal', 1] }); model(b, 24, 80, (s) => { for (let i = 0; i < 9; i++) { const x = (hash2(i, 1, 9) - 0.5) * 44, y = 3 + hash2(i, 2, 9) * 17; s.part('stone').loft([{ y: y + 5, x, rx: 1.4, rz: 0.6 }, { y: y + 3, x, rx: 2, rz: 0.8 }, { y: y - 1, x, rx: 2.2, rz: 1 }], { seg: 10 }); } }); actor(b, REAPER, 27, 75, 1.24, { yaw: -0.35, pitch: 0.1, side: 'neutral', own: { R: [-7.4, -5, 5], w: [-0.12, 1, 0.05] } }); raven(b, 9, 18, 0.8, 1); return raven(b, 42, 44, 0.6, 0.5); },
  // She pours the evening into the morning.
  temperance() { const b = base((x, y) => { const m = x + (wave(y, 4, 13) - 0.5) * 6; if (y > 62) return ['water', 2.4 + sin(y * 2.4 + sin(x * 0.5) * 1.4) * 0.9]; return m < 24 ? ['violet', 1 + y * 0.03 + (star(x, y, 8) ? 4 : 0)] : ['coral', 2.4 + y * 0.032]; }); actor(b, 'angel', 24, 62, 1.02, { yaw: 0, pitch: 0.1, own: { R: [-8, -1, 6], L: [8, -5, 6], w: [0, 1, 0] } }); model(b, 24, 62, (s) => { s.part('gold', { metal: true }).loft([{ y: 25, x: -9, z: 12, rx: 3.4 }, { y: 21.4, x: -9, z: 12, rx: 1 }], { seg: 12 }).loft([{ y: 19, x: 9, z: 12, rx: 3.4 }, { y: 15.4, x: 9, z: 12, rx: 1 }], { seg: 12 }); s.part('frost', { glow: 0.9, line: false }).tube([[-6, 24.6, 13, 0.5], [0, 26, 13, 0.7], [5, 23, 13, 0.7], [8, 18, 13, 0.8]], { seg: 6 }); }); return b; },
  // His hands are empty; the strings go to somebody smaller.
  devil() { const b = base((x, y) => ['ember', 0.6 + glowAt(x, y, 24, 82, 12, 3.6) * 2.4 + (wave(x * 2 + y, 3, 7) - 0.5) * 0.7]); actor(b, 'demon', 24, 58, 1.14, { yaw: 0.05, pitch: 0.05, side: 'enemy', anim: 'cast', key: 3 }); model(b, 24, 76, (s) => { for (const x of [-12, 0, 12]) s.stroke([[x * 0.8, 46, 20], [x, 14, 20]], 'cream', 4, { over: 4 }); }); for (const [id, x] of [['fighter', 12], ['cleric', 24], ['knight', 36]]) actor(b, id, x, 77, 0.42, { yaw: 0.2, own: { R: [-7, 3, 3], L: [7, 3, 3] } }); return b; },
  // The watch-tower is struck, and the crows were right to leave.
  tower() { const b = vista(['violet', 0.5, 2.4], 70, ['charcoal', 2], { seed: 31, tall: 8, far: ['slate', 1], light: [30, 18, 3, 6, 'storm'] }); model(b, 24, 74, (s) => { s.part('stone').loft([{ y: 26, rx: 9 }, { y: -2, rx: 11.6 }], { seg: 14, flat: true }); for (let r = 0; r < 4; r++) for (let i = -3; i < 4; i++) s.stroke([[i * 3 + (r % 2) * 1.5, 4 + r * 6, 14], [i * 3 + 1.8 + (r % 2) * 1.5, 4 + r * 6, 14]], 'stone', 1, { over: 3 }); s.push().move(2, 28, 0).rot('z', -0.34); s.part('stone').loft([{ y: 20, rx: 10 }, { y: 16, rx: 10 }, { y: 14, rx: 8 }, { y: 0, rx: 9 }], { seg: 14, flat: true }); for (const x of [-7, -2, 3, 8]) s.part('stone').limb([x, 20, 4], 1.4, [x, 23, 4], 1.4); s.part('ink', { bias: 0.1 }).ball(-1, 9, 9, 1.4, 2.6, 1); s.pop(); flame(s, -4, 28, 2, 9); flame(s, 2, 27, 1.6, 9); for (let i = 0; i < 7; i++) s.part('stone').limb([-14 + hash2(i, 1, 2) * 34, 8 + hash2(i, 2, 2) * 34, 10], 1 + hash2(i, 3, 2), [-13 + hash2(i, 1, 2) * 34, 9 + hash2(i, 2, 2) * 34, 10], 1.2); let p = [14, 76, 12]; for (const q of [[8, 64, 12], [13, 60, 12], [4, 44, 12], [8, 40, 12], [0, 28, 12]]) { s.part('storm', { glow: 0.98, soft: true, line: false }).limb(p, 1.2, q, 0.8); p = q; } }); return raven(b, 9, 20, 0.7, 1); },
  // A small one lights the big ones.
  star() { const b = vista(['cobalt', 0.4, 2.6], 58, ['water', 2], { seed: 33, stars: true, tall: 9, far: ['cobalt', 1], light: [30, 20, 3, 5] }); model(b, 30, 20, (s) => { ringOf(s, 1, 8, (x, y, a, i) => { const L = i % 2 ? 7 : 14; s.part('light', { glow: i % 2 ? 0.72 : 0.99, soft: true, line: false }).fan([[0, 0, 1], [sin(a + 0.35) * 2.6, cos(a + 0.35) * 2.6, 1], [x * L, y * L, 1], [sin(a - 0.35) * 2.6, cos(a - 0.35) * 2.6, 1]]); }); }); actor(b, 'sylph', 20, 68, 1.12, { yaw: 0.7, pitch: 0.05, own: { R: [-5, 8, 7], L: [6, -5, 3], w: [0, 1, 0] } }); return b; },
  // Something on the hill sings back.
  moon() { const b = base((x, y) => { const a = hypot(x - 24, y - 25), c = hypot(x - 30, y - 21); if (a < 18 && c > 14.6) return ['light', 4.8 - (hash2(Math.floor(x / 2), Math.floor(y / 2), 5) > 0.84 ? 1 : 0)]; if (y > ridge(x, 41, 74, 12, 30)) return ['ink', 1.4]; if (y > ridge(x, 44, 66, 9, 18)) return ['cobalt', 1]; return star(x, y, 13) ? ['light', 5] : ['cobalt', 1.4 + max(0, 1 - a / 40) * 1.6 + y * 0.01]; }); actor(b, 'werewolf', 25, 71, 0.98, { yaw: 1.2, pitch: 0, anim: 'cast', key: 1, side: 'neutral' }); raven(b, 9, 40, 0.7, 1); return raven(b, 40, 46, 0.6, 0.5); },
  // The sun rises as a mask of gold over the barley.
  sun() { const b = base((x, y) => { const a = Math.atan2(y - 32, x - 24), d = hypot(x - 24, y - 32), ray = cos(a * 12) * 0.5 + 0.5; if (y > 62 + (wave(x, 3, 9) - 0.5) * 3) return ['leaf', 3.4 - (y - 62) * 0.06 + (hash2(Math.floor(x * 2), Math.floor(y), 5) > 0.7 ? 1 : 0)]; return ['sulphur', 2.2 + ray * 1.5 + max(0, 1 - d / 36) * 1.8]; }); model(b, 24, 32, (s) => { ringOf(s, 1, 12, (x, y, a, i) => { const L = i % 2 ? 17 : 21; s.part(i % 2 ? 'fire' : 'gold').fan([[sin(a + 0.24) * 11, cos(a + 0.24) * 11, 0], [x * L, y * L, 0], [sin(a - 0.24) * 11, cos(a - 0.24) * 11, 0]]); }); s.part('gold', { metal: true }).ball(0, 0, 0, 12, 12, 5, 28); for (const d of [-1, 1]) { s.part('gold', { metal: true, bias: -0.1 }).limb([d * 2.6, 3.8, 4.8], 0.9, [d * 6.6, 3.4, 4], 0.6); s.part('gold', { bias: 0.1 }).ball(d * 4.4, 1.2, 4.6, 2.1, 1.3, 1.2); s.stroke([[d * 2.6, 0.9, 6], [d * 4.4, 0.4, 6], [d * 6.3, 1.1, 6]], 'leather', 1, { over: 2, wide: 2 }); s.part('coral', { ...N, bias: 0.06 }).ball(d * 6.4, -2.6, 4, 1.7, 1.1, 0.8); } s.part('gold', { bias: 0.12 }).limb([0, 3.2, 5.4], 0.8, [0, -1.8, 6.4], 1.3); s.stroke([[-3.4, -4.6, 6], [-1.6, -5.8, 6], [1.6, -5.8, 6], [3.4, -4.6, 6]], 'crimson', 1, { over: 2, wide: 2 }); }); model(b, 24, 80, (s) => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 10 + (i % 2) * 2, h = 9 + (i % 2) * 5; s.part('leaf').limb([x, 0, 0], 0.6, [x, h, 0], 0.6); ringOf(s, 3, 9, (u, v) => s.part('sulphur').ball(x + u, h + v, 0.4, 1.3)); s.part('umber').ball(x, h, 1, 2.1); } }); return b; },
  // The horn is heard under the ground.
  judgement() { const b = base((x, y) => { const beam = max(0, 1 - abs(x - 24) / (6 + y * 0.28)); return y > 64 ? ['stone', 2 + beam - (abs(((x + y) % 10) - 5) < 0.6 ? 1 : 0)] : ['light', 1.4 + beam * 2.6 - y * 0.012]; }); actor(b, 'seraph', 24, 46, 0.92, { yaw: 0.5, pitch: -0.1, own: { R: [-2, 6, 9], L: [5, 2, 6], w: [0.4, 0.3, 0.9] } }); for (const [x, y, k] of [[10, 76, 0.62], [38, 77, 0.62], [24, 80, 0.74]]) actor(b, 'ghost', x, y, k, { yaw: x < 24 ? 0.6 : -0.5, pitch: 0.1, side: 'neutral', own: { R: [-5, 6, 5], L: [5, 6, 5] } }); return b; },
  // The land, as the raven sees it.
  world() { const b = base((x, y) => (star(x, y, 23) ? ['light', 5] : ['ink', 1.2 + glowAt(x, y, 24, 40, 16, 0.9) * 1.6])); model(b, 24, 40, (s) => { s.rot('z', 0.3); s.part('water').mesh(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * PI, r = max(0.01, sin(a)) * 14.5; return Array.from({ length: 40 }, (_, j) => { const t = (j / 40) * TAU; return [sin(t) * r, cos(a) * 14.5, cos(t) * r]; }); }), { paint: (i, j) => { const n = wave(j + sin(i * 0.5) * 3, 3 + (i >> 2), 6) + wave(i * 1.7, 9, 5) * 0.6; return i < 3 || i > 21 ? 'snow' : n > 0.95 ? 'grass' : n > 0.85 ? 'sand' : null; } }); }); model(b, 24, 40, (s) => { ringOf(s, 1, 22, (x, y, a, i) => { const t = a + 0.34; s.part(i % 11 === 0 ? 'gold' : 'raven').limb([x * 19, y * 23, 4], 1.5, [sin(t) * 21, cos(t) * 26, 4], 0.4, { flat: 0.5 }); }); s.part('gold', { metal: true }).ball(0, 25, 7, 2.4).ball(0, -25, 7, 2.4); }); return raven(b, 24, 9, 1.1, 0.8, 'charcoal'); },
};
export const CARD_IDS = Object.keys(CARDS);
/** A gold edge with cut corners, and a dark line inside it. */
function frameIt(b) {
  const { w, h } = b; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = min(x, y, w - 1 - x, h - 1 - y), c = min(x, w - 1 - x) + min(y, h - 1 - y), i = y * w + x; if (c < 3) b.px[i] = 0; else if (e < 1 || c < 5) b.px[i] = tone('ink', 1, x, y, 0); else if (e < 4 || c < 11) b.px[i] = tone('gold', e === 1 || (c < 11 && c > 8) ? 4.4 : (y / h) * -1.4 + 3.4, x, y, 0.5); else if (e < 5 || c < 13) b.px[i] = tone('ink', 0, x, y, 0); }
  return b;
}
export function renderCard(id) {
  if (id === 'card_back') { // the badge on a moon
    const b = base((x, y) => { const u = abs(((x + y) % 8) - 4) + abs(((x - y + 80) % 8) - 4); return ['cobalt', u < 2 ? 2.6 : 1.2]; });
    model(b, 24, 40, (s) => { s.part('gold', { metal: true }).tube(circle(17, 1.1), { seg: 6 }); s.part('cream', { ...N, min: 4 }).ball(0, 0, -3, 16.4, 16.4, 1, 32); });
    model(b, 24, 40, (s) => badge(s, { span: 25, up: 20, wide: 3.6, tail: 2.6, bias: -0.14 }), { scale: 0.56 });
    return { bmp: frameIt(b), ax: 0, ay: 0 };
  }
  if (!CARDS[id]) return null; return { bmp: frameIt(CARDS[id]()), ax: 0, ay: 0 };
}
