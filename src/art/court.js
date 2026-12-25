// The Standing Court on the finale map: walls, towers, gate, columns and the people who stand there.
// Every piece is placed from the terrain, over plain paving, and hangs from the foot of its tile.
import { Bitmap, hash2 } from './raster.js';
import { pack } from './palette.js';

const T = 16, cols = (s) => s.split(' ').map((c) => pack(c));
const LINE = pack('24222e'), W = cols('55535f 7f7d8c a3a1ae c1bfc9 dbd9de f3f1ee'), PANE = cols('2f5d86 5f9fc4 9ad3e6 d9f2f4'), CLOTH = cols('2b2a36 3f3e4c 5a5964'), GOLD = cols('8a5f22 cf9a3a f3d77c'), FIRE = cols('c8502a f59b3a ffe79a');
const box = (b, x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) b.set(x, y, typeof c === 'function' ? c(x, y) : c); };
/** Dressed stone in courses of five, seamless every 16 pixels. */
const ashlar = (shift = 0) => (x, y) => { const r = Math.floor(y / 5), X = x + (r & 1 ? 4 : 0) + shift; return y % 5 === 4 || X % 8 === 7 ? W[2] : y % 5 === 0 ? W[4] : W[3]; };
/** The walk on top of a wall that runs east to west. */
const walk = (b, x0, x1, y, h) => { box(b, x0, y, x1, y + h, W[4]); box(b, x0, y, x1, y + 1, LINE); box(b, x0, y + 1, x1, y + 2, W[5]); for (let x = x0; x < x1; x++) if (x % 8 === 7) box(b, x, y + 2, x + 1, y + h, W[3]); box(b, x0, y + h - 1, x1, y + h, W[5]); box(b, x0, y + h, x1, y + h + 1, W[0]); };
const flame = (b, x, y) => { box(b, x - 1, y - 3, x + 2, y + 1, FIRE[1]); box(b, x, y - 5, x + 1, y - 2, FIRE[0]); box(b, x, y - 2, x + 1, y + 1, FIRE[2]); };

/** A square tower: lit walk on top with corner stones, face below. */
function tower(b, x0, y0, w, h, top, gold = false) {
  box(b, x0, y0, x0 + w, y0 + h, LINE); box(b, x0 + 1, y0 + 1, x0 + w - 1, y0 + top, W[4]); box(b, x0 + 3, y0 + 3, x0 + w - 3, y0 + top - 2, W[2]); box(b, x0 + 3, y0 + 3, x0 + w - 3, y0 + 4, W[1]);
  for (const x of [x0 + 1, x0 + w - 4]) for (const y of [y0 + 1, y0 + top - 3]) box(b, x, y, x + 3, y + 2, W[5]);
  box(b, x0 + 1, y0 + top, x0 + w - 1, y0 + top + 1, gold ? GOLD[1] : W[0]); box(b, x0 + 1, y0 + top + 1, x0 + w - 1, y0 + h - 1, ashlar());
  box(b, x0 + w - 4, y0 + top + 1, x0 + w - 1, y0 + h - 1, (x, y) => (y % 5 === 4 ? W[1] : W[2])); box(b, x0 + 1, y0 + h - 3, x0 + w - 1, y0 + h - 1, W[1]);
}
const face = (b, y0, y1) => { box(b, 0, y0, T, y1, ashlar()); box(b, 0, y0, T, y0 + 2, W[2]); box(b, 0, y1 - 4, T, y1 - 3, W[5]); box(b, 0, y1 - 3, T, y1 - 1, W[2]); box(b, 0, y1 - 1, T, y1, LINE); };
const NORTH = 30;
/** [width, height, painter, how far the foot lies below the tile] */
const PIECES = {
  window: [T, NORTH, (b) => { walk(b, 0, T, 0, 7); face(b, 8, NORTH); for (let y = 10; y < 25; y++) { const half = Math.min(4, 1 + (y - 10)); for (let x = 8 - half - 1; x < 8 + half + 1; x++) { const edge = x < 8 - half || x >= 8 + half; b.set(x, y, edge || y === 24 ? W[0] : x === 8 || y === 17 ? W[1] : PANE[Math.max(1, 3 - ((x + y) >> 2) % 3)]); } } box(b, 3, 25, 13, 26, W[5]); }],
  banner: [T, NORTH, (b) => { walk(b, 0, T, 0, 7); face(b, 8, NORTH); box(b, 2, 9, 14, 10, GOLD[0]); for (let y = 10; y < 26; y++) { const cut = Math.max(0, y - 21); for (let x = 3; x < 13; x++) if (Math.abs(x - 7.5) + cut < 5.5 || y < 22) b.set(x, y, x === 3 || x === 12 ? GOLD[1] : (x + (y >> 2)) % 4 === 0 ? CLOTH[2] : CLOTH[1]); } box(b, 7, 15, 9, 21, W[5]); box(b, 7, 12, 9, 15, FIRE[1]); b.set(7, 12, FIRE[2]); b.set(7, 14, FIRE[2]); }],
  south: [T, 22, (b) => { walk(b, 0, T, 0, 9); face(b, 10, 22); }],
  buttress: [T, 24, (b) => { walk(b, 0, T, 0, 9); face(b, 10, 22); box(b, 4, 8, 12, 24, LINE); box(b, 5, 9, 11, 11, W[5]); box(b, 5, 11, 11, 23, W[4]); box(b, 9, 11, 11, 23, W[2]); }, 2],
  side: [T, 22, (b) => { box(b, 1, 0, 15, T, W[4]); box(b, 1, 0, 2, T, LINE); box(b, 2, 0, 4, T, W[5]); box(b, 12, 0, 14, T, W[2]); box(b, 14, 0, 15, T, LINE); box(b, 4, 7, 12, 8, W[3]); box(b, 4, 15, 12, 16, W[3]); }],
  side_end: [T, 22, (b) => { PIECES.side[2](b); box(b, 1, 13, 15, 14, W[5]); box(b, 1, 14, 15, 22, LINE); box(b, 2, 15, 14, 21, ashlar()); box(b, 2, 14, 14, 15, W[1]); box(b, 11, 15, 14, 21, W[2]); }],
  corner: [24, 38, (b) => { tower(b, 0, 4, 24, 34, 15); for (const x of [6, 17]) flame(b, x, 7); box(b, 9, 24, 15, 34, LINE); box(b, 10, 25, 14, 34, PANE[1]); box(b, 10, 25, 11, 33, PANE[2]); box(b, 10, 29, 14, 30, W[1]); }, 1],
  gate: [22, 26, (b) => { tower(b, 0, 7, 22, 19, 11, true); box(b, 7, 9, 15, 14, GOLD[0]); box(b, 8, 10, 14, 13, GOLD[1]); flame(b, 11, 8); flame(b, 10, 10); flame(b, 12, 10); }, 1],
  // Gilt strips let into the floor on both sides of an opening; the road runs through between them.
  threshold: [T, T, (b) => { for (const x of [1, 13]) { box(b, x, 0, x + 1, T, GOLD[0]); box(b, x + 1, 0, x + 2, T, (_, y) => (y % 4 === 3 ? GOLD[0] : GOLD[1])); } }],
  column: [20, 36, (b) => {
    const round = (y0, y1, half) => { for (let y = y0; y < y1; y++) for (let x = 10 - half; x < 10 + half; x++) { const u = (x + 0.5 - 10) / half; b.set(x, y, Math.abs(u) > 1 - 0.9 / half ? LINE : u < -0.5 ? W[4] : u < -0.05 ? W[5] : u < 0.4 ? W[3] : u < 0.7 ? W[2] : W[1]); } };
    for (let y = 29; y < 36; y++) for (let x = 6; x < 20; x++) if (((x - 13) / 7) ** 2 + ((y - 32.4) / 3) ** 2 < 1) b.set(x, y, 0x60140a0d);
    round(7, 29, 4); for (let y = 8; y < 28; y++) { b.set(8, y, W[3]); b.set(11, y, W[2]); }
    round(28, 30, 5); round(30, 32, 6); round(32, 34, 7); box(b, 4, 34, 16, 35, LINE);
    round(5, 7, 5); box(b, 3, 1, 17, 5, LINE); box(b, 4, 2, 16, 4, W[5]); box(b, 4, 4, 16, 5, W[2]); box(b, 5, 0, 15, 1, LINE);
  }, 1],
};
const ROW = 4, STEP = 12, SKIN = cols('6f7480 9aa0ab bcc1c8'), ROBES = ['6a6875 8e8c99 b3b1bb', '66604f 8c8571 aea78f', '4b4a57 696876 868592', '707a86 929daa b3bcc6'].map(cols), KEPT = ['8c4a3a', '8a7238', '3f7470', '5a6a44', '7a5478'].map((c) => pack(c));
/** One of them, set pixel by pixel because a shrunken battle sprite turns to specks. x is the middle, y the floor. */
function small(b, x, y, n) {
  const r = (k) => hash2(n, k, 77), robe = ROBES[Math.floor(r(1) * 4)], kept = KEPT[Math.floor(r(2) * 5)], tall = r(3) > 0.85 ? 4 : 6 + Math.floor(r(4) * 3), wide = r(5) > 0.6 ? 4 : 3, top = y - 2 - tall, head = top - 5;
  box(b, x - 3, y - 1, x - 1, y, CLOTH[0]); box(b, x + 1, y - 1, x + 3, y, CLOTH[0]);
  box(b, x - wide, top, x + wide, y - 1, (q) => (q < x - wide + 2 ? robe[2] : q >= x + wide - 2 ? robe[0] : robe[1])); b.set(x - wide, top, 0); b.set(x + wide - 1, top, 0);
  if (r(6) > 0.55) box(b, x - wide + 1, top, x + wide - 1, top + 2, kept); // a scarf kept from before
  box(b, x, top + 3, x + 3, top + 5, SKIN[1]); // hands folded
  box(b, x - 3, head, x + 3, top, SKIN[1]); box(b, x - 3, head, x - 1, top, SKIN[2]); box(b, x + 3, head + 2, x + 5, head + 4, SKIN[2]); b.set(x + 1, head + 2, CLOTH[0]); b.set(x - 4, head + 1, SKIN[1]);
  const hat = Math.floor(r(7) * 7); let up = head; // straw hat, hood, top hat, cap, bun, kerchief, bare
  if (hat === 0) { box(b, x - 5, head, x + 5, head + 1, ROBES[1][2]); box(b, x - 2, head - 2, x + 2, head, ROBES[1][1]); up -= 2; }
  if (hat === 1) { box(b, x - 4, head - 1, x + 2, head + 1, robe[2]); box(b, x - 4, head, x - 2, top + 1, robe[1]); up -= 1; }
  if (hat === 2) { box(b, x - 4, head, x + 4, head + 1, CLOTH[0]); box(b, x - 2, head - 4, x + 2, head, CLOTH[2]); up -= 4; }
  if (hat === 3) { box(b, x - 3, head - 1, x + 4, head + 1, kept); up -= 1; }
  if (hat === 4) { box(b, x - 3, head - 1, x + 2, head + 1, W[4]); box(b, x - 5, head, x - 3, head + 2, W[4]); up -= 1; }
  if (hat === 5) { box(b, x - 3, head - 1, x + 2, head + 1, kept); box(b, x - 4, head, x - 3, head + 4, kept); up -= 1; }
  box(b, x - 1, up - 2, x, up, W[5]); b.set(x - 1, up - 3, FIRE[1]); b.set(x - 1, up - 4, FIRE[2]);
}
/** Four people on a plain dark runner: small and grey in the big room, with no ring, badge or health bar. */
function people(n) {
  const b = new Bitmap(ROW * STEP, 27); box(b, 0, 11, b.w, 27, CLOTH[1]);
  for (let i = 0; i < ROW; i++) small(b, 5 + i * STEP, 24, 7000 + n * ROW + i);
  return { bmp: b.doubled(), ax: b.w / 2, ay: 24 };
}
export const COURT_IDS = [...Object.keys(PIECES).map((id) => `court_${id}`), 'court_people_0'];
export function renderCourt(id) {
  const name = id.slice(6); if (name.startsWith('people_')) return people(+name.slice(7));
  if (!Object.hasOwn(PIECES, name)) return null;
  const [w, h, draw, below = 0] = PIECES[name], b = new Bitmap(w, h); draw(b); return { bmp: b.doubled(), ax: w >> 1, ay: h - below };
}
/** Reads the building out of the terrain: `mountain` is wall or column, `stone` is floor. */
export function planCourt({ width, height, idAt, busy }) {
  const out = [], wall = (x, y) => idAt(x, y) === 'mountain', floor = (x, y) => idAt(x, y) === 'stone';
  const add = (id, x, y, dy = 0) => out.push({ id: `court_${id}`, x: x * T + 8, y: (y + 1) * T + dy });
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (floor(x, y) && idAt(x - 1, y) === 'snow') { out.push({ id: 'court_threshold', x: x * T + 8, y: (y + 1) * T }); continue; }
    if (!wall(x, y)) continue;
    const n = wall(x, y - 1), e = wall(x + 1, y), s = wall(x, y + 1), w = wall(x - 1, y);
    if ((n || s) && (e || w)) { add('corner', x, y); out.at(-1).x += x === 0 ? 4 : x === width - 1 ? -4 : 0; }
    else if (e || w) add(floor(x, y + 1) ? (x % 2 ? 'window' : 'banner') : x % 4 ? 'south' : 'buttress', x, y);
    else if (n || s) add(s ? 'side' : 'side_end', x, y);
    else add(idAt(x - 1, y) === 'snow' ? 'gate' : 'column', x, y);
  }
  // Still rows along the north and south walls, clear of the road, the sites and the columns.
  let n = 0;
  for (let y = 0; y < height; y++) if ([-1, -2].some((d) => wall(5 + (width >> 1), y + d)) || [1, 2].some((d) => wall(5 + (width >> 1), y + d))) for (let x = 0; x + 3 <= width; x++) {
    if (![-1, 0, 1, 2, 3].every((i) => floor(x + i, y) && !busy(x + i, y))) continue;
    out.push({ id: `court_people_${n++}`, x: x * T + 24, y: (y + 1) * T - 3 }); x += 2;
  }
  const order = ({ id, y }) => (id === 'court_threshold' ? 0 : id === 'court_corner' ? y + 1 : y); // towers stand proud of the walls they join
  return out.sort((a, b) => order(a) - order(b));
}
