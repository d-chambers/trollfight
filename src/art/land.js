// The land: one painted picture of a whole map, and the tilted view of it.
//
// Map pixels are 16 to a tile, x to the right and y down, as in the rules. The picture holds FINE image pixels to each of them.
//
// It is made like a relief: every map pixel gets a ground, a height and a tone; one light from the upper left shades the heights and
// throws their shadows; then all is seen a little from the front, so that a mountain stands before what is behind it. Trees,
// boulders and reeds are stamped on it from the back to the front. What each terrain wants is told by `map` in terrains.js.
import { hash2, Bitmap } from './raster.js';
import { LAND, LAND_NAMES, RAMPS, pack } from './palette.js';
import { press, shade, stamps } from './strew.js';
import { TERRAINS, terrainId } from './terrains.js';

export const TILE = 16, FINE = 3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;

// --- The view -------------------------------------------------------------------------------------------------------
/** The horizon is far above the screen, so the land always fills it. Values are in logical pixels. */
const VIEW = { w: 640, h: 360, focus: 214, eye: 520 };
/**
 * A camera over the map. `x`, `y` is the map point at the middle of the screen, a little below its centre; `zoom` is screen
 * pixels per map pixel there; `tilt` 0 looks straight down, 1 is the normal slope.
 */
export function makeCamera({ x = 0, y = 0, zoom = 1.6, tilt = 1, w = VIEW.w, h = VIEW.h } = {}) { return { x, y, zoom, tilt, w, h }; }
const slope = (c) => { const a = 0.78 * c.tilt; return [Math.cos(a), Math.sin(a) / VIEW.eye]; };
const focus = (c) => (VIEW.focus * c.h) / VIEW.h;
/** Map to screen: { x, y, scale }. Multiply a standing picture's size by `scale`. */
export function project(c, mx, my, height = 0) {
  const [co, si] = slope(c), dy = (my - c.y) * c.zoom, k = 1 / (1 - dy * si), scale = k * c.zoom;
  return { x: c.w / 2 + (mx - c.x) * scale, y: focus(c) + dy * co * k - height * scale * Math.min(1, 0.2 + c.tilt), scale };
}
/** Screen to the map point under it. */
export function unproject(c, sx, sy) {
  const [co, si] = slope(c), q = sy - focus(c), dy = q / (co + q * si), k = 1 / (1 - dy * si);
  return { x: c.x + (sx - c.w / 2) / (k * c.zoom), y: c.y + dy / c.zoom };
}
/** Keeps the view on the map; when all of it fits, it is centred. */
export function clampCamera(c, width, height) {
  const at = (sx, sy) => unproject({ ...c, x: 0, y: 0 }, sx, sy), top = at(0, 0), low = at(0, c.h), n = { ...c };
  const y0 = -top.y, y1 = height - low.y; n.y = y0 > y1 ? (y0 + y1) / 2 : clamp(c.y, y0, y1);
  const half = -at(0, c.h * 0.45).x; n.x = half * 2 > width ? width / 2 : clamp(c.x, half, width - half);
  return n;
}
let veil = null;
/** One colour of the mist round the known world, at a point of the screen from 0 to 1. */
export function mistAt(u, v) {
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = a * a * (3 - 2 * a), f = b * b * (3 - 2 * b); return (hash2(i, j, 88) * (1 - e) + hash2(i + 1, j, 88) * e) * (1 - f) + (hash2(i, j + 1, 88) * (1 - e) + hash2(i + 1, j + 1, 88) * e) * f; };
  const k = 0.62 + (n(u * 5, v * 9) - 0.5) * 0.5 + (n(u * 12, v * 23) - 0.5) * 0.24 - v * 0.2;
  return [66, 78, 84].map((c) => Math.round(c * k));
}
/** The mist, small: it is stretched over the screen, which makes it soft. */
function mist() {
  if (veil) return veil;
  veil = typeof document === 'undefined' ? new OffscreenCanvas(160, 90) : Object.assign(document.createElement('canvas'), { width: 160, height: 90 });
  const g = veil.getContext('2d'), data = g.createImageData(160, 90);
  for (let y = 0, i = 0; y < 90; y++) for (let x = 0; x < 160; x++, i += 4) data.data.set([...mistAt(x / 160, y / 90), 255], i);
  g.putImageData(data, 0, 0);
  return veil;
}
/** Paints the tilted land: one strip of the picture for every canvas row. `image` is the canvas from the land frame. */
export function paintLand(ctx, land, c, { density = 2 } = {}) {
  const { image, sw, sh } = land, f = sw / land.w, rows = Math.round(c.h * density);
  const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(mist(), 0, 0, c.w, c.h);
  for (let r = 0; r < rows; r++) {
    const y = r / density, a = unproject(c, 0, y), b = unproject(c, c.w, y), next = unproject(c, 0, y + 1 / density).y;
    let sy = a.y * f, th = Math.max(1, (next - a.y) * f), sx = a.x * f, w = (b.x - a.x) * f, dx = 0, dw = c.w;
    if (sy < 0 || sy + 1 > sh) continue; if (sy + th > sh) th = sh - sy;
    if (sx < 0) { dx = (-sx / w) * c.w; dw -= dx; w += sx; sx = 0; } if (sx + w > sw) { dw *= (sw - sx) / w; w = sw - sx; }
    if (w > 0 && dw > 0) ctx.drawImage(image, sx, sy, w, th, dx, y, dw, 1 / density + 0.02);
  }
  ctx.imageSmoothingEnabled = was;
}

// --- The picture ----------------------------------------------------------------------------------------------------
/** Every ramp as packed colours: C.leaf[3]. */
export const COLORS = Object.fromEntries(Object.entries(RAMPS).map(([name, steps]) => [name, steps.map((c) => pack(c))]));
const N = 256, R = Object.fromEntries(LAND_NAMES.map((name, i) => [name, i]));
const { sea: SEA, lagoon: LAGOON, lava: LAVA, crag: CRAG, scree: SCREE, murk: MURK, dune: DUNE, cloud: CLOUD, below: BELOW } = R;
const soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** A tiling block of noise, stretched to fill 0..1 with its middle at a half. */
function block(cell, s, oct = 4) {
  const o = new Float32Array(N * N);
  let c = cell, k = 1;
  for (let i = 0; i < oct; i++, c = Math.max(1, c >> 1), k *= 0.55) {
    const m = N / c;
    for (let y = 0; y < N; y++) {
      const q = (y / c) | 0, v = y / c - q, f = v * v * (3 - 2 * v);
      for (let p = 0; p < m; p++) {
        const a = hash2(p, q, s + i) - 0.5, b = hash2((p + 1) % m, q, s + i) - 0.5, d = hash2(p, (q + 1) % m, s + i) - 0.5, e = hash2((p + 1) % m, (q + 1) % m, s + i) - 0.5;
        for (let x = 0; x < c; x++) { const u = x / c, g = u * u * (3 - 2 * u); o[y * N + p * c + x] += k * ((a + (b - a) * g) * (1 - f) + (d + (e - d) * g) * f); }
      }
    }
  }
  let most = 0;
  for (const v of o) most = Math.max(most, Math.abs(v));
  for (let i = 0; i < o.length; i++) o[i] = 0.5 + (o[i] / most) * 0.5;
  return o;
}
const at = (b, x, y) => b[((y & 255) << 8) | (x & 255)];
const flow = (b, x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(b, i, j) * (1 - u) + at(b, i + 1, j) * u) * (1 - v) + (at(b, i, j + 1) * (1 - u) + at(b, i + 1, j + 1) * u) * v; };
/** A block at half its pace, worked out ahead: 512 to a side. */
const slow = (b) => { const o = new Float32Array(512 * 512); for (let y = 0, i = 0; y < 512; y++) for (let x = 0; x < 512; x++, i++) o[i] = flow(b, x / 2, y / 2); return o; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 15 - 0.5);

/** The tiles: what lies under roads and places, how far each is from the edge of its kind, and where the peaks are. */
function survey({ width, height, idAt, road, busy, seed }) {
  const lookAt = (x, y) => { const id = idAt(x, y); return id ? TERRAINS[terrainId(id)] : null; }, ids = Object.keys(TERRAINS), kinds = Object.values(TERRAINS), n = width * height;
  /** What lies under a road or a town: the commonest neighbour. */
  const base = (x, y) => {
    const own = lookAt(x, y);
    if (own && !own.road && !own.built) return terrainId(idAt(x, y));
    const count = {};
    let best = own?.road && own.snowy ? 'snow' : 'plain', most = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const near = lookAt(x + i, y + j);
      if (!near || near.road || near.built || near.wet) continue;
      const g = terrainId(idAt(x + i, y + j));
      count[g] = (count[g] || 0) + (i && j ? 1 : 2);
      if (count[g] > most) { most = count[g]; best = g; }
    }
    return best;
  };
  const kind = new Uint8Array(n), same = new Uint8Array(n), open = new Uint8Array(n), clear = new Float32Array(n);
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) { kind[i] = ids.indexOf(base(x, y)); clear[i] = busy(x, y) ? 1 : 0; }
  // The corners of a clearing are let go, or it would be a square.
  for (let y = 1, all = clear.slice(); y < height - 1; y++) for (let x = 1; x < width - 1; x++) { const i = y * width + x; if (all[i] && !road(x, y) && all[i - 1] + all[i + 1] < 2 && all[i - width] + all[i + width] < 2) clear[i] = 0.35; }
  const look = (list, x, y) => list[clamp(y, 0, height - 1) * width + clamp(x, 0, width - 1)];
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
    let one = 1, free = 1;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { if (a * a < 4 && b * b < 4 && look(kind, x + a, y + b) !== kind[i]) one = 0; if (look(clear, x + a, y + b)) free = 0; }
    same[i] = one; open[i] = free;
  }
  /** Tiles to the nearest one that is not `is`, up to `most`. */
  const depth = (is, most) => {
    const d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = is(kinds[kind[i]]) ? most : 0;
    const pass = (x, y, steps) => { const i = y * width + x; for (const [a, b, c] of steps) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < width && Y < height) d[i] = Math.min(d[i], d[Y * width + X] + c); } };
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) pass(x, y, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.4], [1, -1, 1.4]]);
    for (let y = height - 1; y >= 0; y--) for (let x = width - 1; x >= 0; x--) pass(x, y, [[1, 0, 1], [0, 1, 1], [1, 1, 1.4], [-1, 1, 1.4]]);
    return d;
  };
  const far = depth((k) => k.wet, 6), inside = depth((k) => k.map.relief === 'peaks', 4), hills = depth((k) => k.map.relief === 'downs', 3), burns = depth((k) => k.map.relief === 'crater', 4);
  // Peaks stand closer and higher towards the middle of a range, so that it has a spine.
  const peaks = Array.from({ length: n }, () => null), r = (x, y, k) => hash2(x, y, seed * 17 + k);
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
    const fire = burns[i] > 0, hill = hills[i] > 0, d = fire ? burns[i] : hill ? hills[i] : inside[i];
    if (!d || clear[i]) continue;
    const top = fire && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => { const e = look(burns, x + a, y + b); return e < d || (e === d && (b > 0 || (b === 0 && a > 0))); });
    if (!top && r(x, y, 1) > (hill ? 0.6 : d > 1.5 ? 0.66 : 0.5)) continue;
    const tall = top ? 25 + d * 4 : (hill ? 5.5 + d * 2.2 : fire ? 6 + d * 4 : 9 + Math.min(d, 3) * 5.4) * (0.72 + r(x, y, 2) * 0.62), faces = 5, turn = r(x, y, 3) * 6.28, wide = hill ? tall * 0.8 + 11 : tall * (top ? 1.15 : 0.98) + 4;
    peaks[i] = {
      x: (x + 0.5 + (r(x, y, 4) - 0.5) * 0.8) * TILE, y: (y + 0.62 + (r(x, y, 5) - 0.5) * 0.7) * TILE, tall, round: hill, reach: wide * 1.4, crater: top ? 5 + d : 0,
      faces: Array.from({ length: faces }, (_, k) => { const a = turn + (k / faces) * 6.283 + (r(x, y, 6 + k) - 0.5) * 0.7, w = wide * (0.72 + r(x, y, 12 + k) * 0.55); return [Math.cos(a) / w, (Math.sin(a) / w) * 1.12]; }).flat(),
    };
  }
  return { kinds, kind, same, open, clear, far, peaks, look };
}

/**
 * Paints the land of a whole map. `idAt(x, y)` is a tile's terrain id, or undefined outside; `road(x, y)` is true on a road,
 * for maps that keep roads apart from the ground; `busy(x, y)` where a place or a road needs level, open ground. The borders
 * wander, so that no square shows. `glows` are the fires that are seen at night, [x, y, radius] in map pixels.
 * `sites`, [{ x, y, type, walled }], get firm ground under their whole foot, though the coast or a cliff runs close by.
 * `rows`, [from, to] in tiles, paints that band only, the same to the pixel, so that several workers can share a map.
 */
export function renderLand({ width, height, idAt, road = () => false, busy = road, sites = [], seed = 1 }, [from, to] = [0, height]) {
  const W = width * TILE * FINE, H = height * TILE * FINE, bmp = new Bitmap(W, H, FINE), { px } = bmp, tiles = survey({ width, height, idAt, road, busy, seed }), { kinds, kind, same, open, clear, far, peaks, look } = tiles;
  const broad = block(64, seed + 1), wander = block(64, seed + 21), grain = block(16, seed + 41), speck = block(4, seed + 61, 3);
  const gw = width * TILE + 2, gh = height * TILE + 52, cells = gw * gh; // some rows below the edge, for heights that reach up into the picture
  // A band needs more than itself: the rock that hangs over the sky above it, trees that reach up from below it, the shadows
  // of heights above and the heights below that hide its ground. T0 to T1 is what is painted, y0 to y1 the ground for it.
  const top0 = from * TILE * FINE, end = to * TILE * FINE, T0 = Math.max(0, top0 - (kinds.some((d, k) => d.sky && kind.includes(k)) ? 96 : 24)), T1 = Math.min(H, end + 84), y0 = Math.max(0, Math.floor(T0 / FINE) - 72), y1 = Math.min(gh, Math.ceil(T1 / FINE) + 64);
  const cover = new Uint8Array(cells), ramp = new Uint8Array(cells), high = new Float32Array(cells), tone = new Float32Array(cells), wet = new Float32Array(cells), deep = new Float32Array(cells), wood = new Float32Array(cells), bareness = new Float32Array(cells), firm = footings({ sites, width, height, kind, kinds, gw, gh, broad, grain });
  const isRoad = (x, y) => { const id = idAt(x, y); return road(x, y) || !!(id && TERRAINS[terrainId(id)].road); }, way = roads({ width, height, isRoad, gw, gh, wander });
  const weights = new Float32Array(kinds.length), used = new Uint8Array(9), glows = [], broad2 = slow(broad), wander2 = slow(wander), wx = new Float32Array(3), wy = new Float32Array(3);
  const looks = kinds.map((d) => ({ wet: d.wet ?? 0, map: d.map, relief: d.map.relief ? 1 : 0, grove: d.map.grove ? 1 : 0, sky: !!d.sky, snowy: !!d.snowy, ramps: d.map.ramps.map((name) => R[name]) }));
  const thirds = (out, t) => { out[0] = (1 - t) * (1 - t) * 0.5; out[2] = t * t * 0.5; out[1] = 1 - out[0] - out[2]; };
  /** How much of the neighbourhood must be level and open. */
  const bareAt = (x, y) => { const X = (x / TILE) | 0, Y = (y / TILE) | 0; let c = 0; thirds(wx, x / TILE - X); thirds(wy, y / TILE - Y); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c += look(clear, X + i - 1, Y + j - 1) * wx[i] * wy[j]; return c; };

  // 1. Ground and height.
  for (let y = y0, i = y0 * gw; y < y1; y++) for (let x = 0; x < gw; x++, i++) {
    const n = ((y & 511) << 9) | (x & 511), a = broad2[n], b = wander2[n], g = at(grain, x, y), g2 = at(grain, x + 91, y + 37);
    const tx = (x + (a - 0.5) * 21 + (g - 0.5) * 11) / TILE, ty = (y + (b - 0.5) * 21 + (g2 - 0.5) * 11) / TILE, ix = clamp(Math.floor(tx), 0, width - 1), iy = clamp(Math.floor(ty), 0, height - 1), t = iy * width + ix;
    let k = kind[t], share = 1, water = 0, shoal = 0, rise = 0, grove = 0, off = 0;
    if (same[t] && !kinds[k].wet) { rise = looks[k].relief; grove = looks[k].grove; } else {
      thirds(wx, clamp(tx - ix, 0, 1)); thirds(wy, clamp(ty - iy, 0, 1));
      let n = 0;
      for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) {
        const e = clamp(iy + q - 1, 0, height - 1) * width + clamp(ix + p - 1, 0, width - 1), w = wx[p] * wy[q], c = kind[e], l = looks[c];
        if (!weights[c]) used[n++] = c;
        weights[c] += w * (0.05 + at(grain, (x >> 1) + c * 37, (y >> 1) + c * 91) * 0.5 + broad2[(((y * 3 + c * 53) & 511) << 9) | ((x * 3 + c * 97) & 511)] ** 3 * 5);
        if (l.wet) { water += w; off += far[e] * w; if (l.wet === 1) shoal += w; }
        rise += l.relief * w; grove += l.grove * w;
      }
      // Under a place the land is firm, and reaches as far as its walls.
      if (firm && firm.much[i] > 0) { const c = firm.under[i]; water = Math.min(water, 0.5 - firm.much[i] * 0.55); if (!weights[c]) used[n++] = c; weights[c] += firm.much[i]; }
      // Land or water is settled by the shore, so that both agree on where it runs.
      const SHORE = 16; // more than all weights together
      let most = -1, sum = 0;
      for (let q = 0; q < n; q++) sum += weights[used[q]];
      for (let q = 0; q < n; q++) { const c = used[q], w = weights[c] + (looks[c].wet > 0 === water > 0.5 ? SHORE : 0); weights[c] = 0; if (w > most) { most = w; k = c; } }
      share = Math.min(1, (most % SHORE || 1) / sum);
    }
    const d = looks[k], m = d.map;
    // A wood frays: glades open in it, and it sends stragglers out.
    grove = grove && grove + (flow(broad, x * 1.9 + 60, y * 2.2 + 20) - 0.5) * 1.9 - (grove < 1 ? 0.06 : 0);
    cover[i] = k; wet[i] = water; wood[i] = grove; deep[i] = off;
    let level = m.tone, r = d.ramps[0], h = 0;
    // Broad patches: each ground has a second and a third colour that come and go.
    if (d.ramps.length > 1) { const p = a * 0.62 + g * 0.38; if (p > 0.6) r = d.ramps[1]; else if (d.ramps.length > 2 && p < 0.4) r = d.ramps[2]; }
    level += (b - 0.5) * 2.2 * (m.mottle ?? 1);
    if (d.wet) {
      if (d.sky) h = 0;
      else {
        h = -2.4;
        const pale = water ? shoal / water : 0, edge = soft(0.95, 0.5, water);
        r = pale * 0.8 + edge * 0.5 + (g - 0.5) * 0.35 > 0.62 ? LAGOON : SEA;
        level = (r === SEA ? 3.3 - Math.min(off, 5) * 0.34 + pale * 0.8 : 2.1 + pale * 0.5) + edge * 1.3 + (b - 0.5) * 1.1 + (a - 0.5) * 0.8;
        if (m.reef && g + a * 0.5 > 0.86) { h = 0.6 + g * 1.6; r = CRAG; level = 3; }
      }
    } else {
      const bare = open[t] ? 0 : clamp(bareAt(clamp(x + (a - 0.5) * 34 + (g - 0.5) * 16, 0, width * TILE - 1), clamp(y + (b - 0.5) * 34 + (g2 - 0.5) * 16, 0, height * TILE - 1)) + (g - 0.5) * 0.5, 0, 1);
      bareness[i] = bare;
      const free = 1 - soft(0.25, 0.75, bare), up = soft(0, 0.34, rise) * free;
      h = (a - 0.5) * 5 + (g - 0.5) * 1.1; // even flat land rolls a little
      if (up > 0 && m.relief !== 'dunes') {
        let top = 0, hole = 0, X = x + (b - 0.5) * 16 + (g - 0.5) * 9, Y = y + (a - 0.5) * 16 + (g2 - 0.5) * 9;
        const cx = (x / TILE) | 0, cy = (y / TILE) | 0;
        for (let q = cy - 2; q <= cy + 2; q++) for (let p = cx - 2; p <= cx + 2; p++) {
          const peak = p >= 0 && q >= 0 && p < width && q < height ? peaks[q * width + p] : null;
          if (!peak) continue;
          const dx = X - peak.x, dy = Y - peak.y;
          if (Math.abs(dx) > peak.reach || Math.abs(dy) > peak.reach) continue;
          let s = 0;
          for (let f = 0; f < 10; f += 2) s = Math.max(s, dx * peak.faces[f] + dy * peak.faces[f + 1]);
          if (s >= 1) continue;
          let e = peak.tall * (peak.round ? (1 - s) ** 2 * (1 + 2 * s) : 1 - s);
          if (peak.crater) { const c = Math.hypot(dx, dy); if (c < peak.crater) { hole = 1; e = Math.min(e, peak.tall * (1 - peak.crater * 0.03) - (peak.crater - c) * 0.9); } }
          if (e > top) top = e;
        }
        const sharp = Math.abs(g - 0.5) * 2, cut = Math.abs(a - 0.5) * 2;
        h += (top + (top > 1 ? ((0.32 - sharp) * 4.4 + (0.3 - cut) * 3) * Math.min(1, top / 13) : 0)) * up;
        if (hole && up > 0.6) { r = LAVA; level = 5.4 + (g - 0.5) * 4; if (!(x & 7) && !(y & 7)) glows.push([x, y - h, 16, y]); }
      }
      if (m.relief === 'dunes') { const p = (x * 0.55 + y + (a - 0.5) * 90 + (b - 0.5) * 34) / 19, q = p - Math.floor(p); h += (q < 0.74 ? q / 0.74 : (1 - q) / 0.26) * 4.6 * up; }
      if (m.pools && flow(wander, x * 1.7, y * 2.3) * 0.7 + g * 0.3 > 0.52 + (1 - share) * 0.16 + Math.max(0, water - 0.1) * 0.5 && bare < 0.4) { r = MURK; h = -1.4; level = 2.6 + (at(grain, x >> 2, y * 2) - 0.5) * 3; }
      if (m.cracks && r !== LAVA) { const c = Math.abs(flow(wander, x * 1.7 + (g - 0.5) * 9, y * 0.55) - 0.5); if (c < 0.011 && h > 7 && at(broad, x * 2, y * 2) > 0.42) { r = LAVA; level = 4.6 - c * 120 + (g - 0.5); if (!(x & 7) && !(y & 7)) glows.push([x, y - h, 9, y]); } }
      if (m.grove) { if (free < 0.5 || grove < 0.4) { r = R[d.snowy ? 'drift' : 'turf']; level = d.snowy ? 5 : 3.6; } else level -= Math.min(1, grove) * (d.snowy ? 0.7 : 1.2); } // a clearing
      if (water > 0.3 && !m.noBeach && !d.snowy) { const s = a * 0.7 + b * 0.3; if (s > 0.5 && water > 0.52 - (s - 0.5) * 2.2) { r = DUNE; level = 3.9 + (g - 0.5) * 1.6 - (water > 0.45 ? 1 : 0); } }
      if (way[i] < 6 && r !== LAVA) h *= 0.55;
    }
    // A bridge is land that crosses water.
    if (d.wet && !d.sky && way[i] < 2.4) h = 0.6;
    ramp[i] = r; high[i] = h; tone[i] = level;
  }

  // 2. Light. `dark` remembers how high the shadow of what stands to the upper left still reaches.
  const lit = new Float32Array(cells), dark = new Float32Array(cells);
  for (let y = y0, i = y0 * gw; y < y1; y++) for (let x = 0; x < gw; x++, i++) {
    const h = high[i], l = x ? high[i - 1] : h, r = x < gw - 1 ? high[i + 1] : h, u = y > y0 ? high[i - gw] : h, d = y < y1 - 1 ? high[i + gw] : h, look2 = looks[cover[i]], m = look2.map, sea = look2.wet && h < 0;
    const cast = x && y > y0 ? Math.max(dark[i - gw - 1], dark[i - 1] * 0.5 + dark[i - gw - 1] * 0.5) - 0.62 : -9;
    dark[i] = Math.max(h, cast);
    let t = tone[i], fall = (r - l) * 0.62 + (d - u) * 0.3;
    if (!sea) {
      t += clamp(fall, -2.1, 1.9) * (m.shine ?? 1.15);
      if (h > 9) t += Math.min(1.1, (h - 9) * 0.045);
      if (m.relief === 'peaks' && fall < -0.25 && ramp[i] !== LAVA) { if (ramp[i] === CRAG) ramp[i] = SCREE; else if (d.snowy || ramp[i] === R.drift) { if (fall < -0.75 - (at(grain, x, y) - 0.5) * 2) { ramp[i] = SCREE; t = 3 + fall * 0.6; } } }
    }
    const under = cast - h;
    if (under > 0.4 && ramp[i] !== LAVA) t -= Math.min(1.5, 0.5 + under * 0.2);
    lit[i] = t;
  }

  // 3. Seen a little from the front: for each point of the picture, the row of the ground that is seen there, in 16ths.
  const seen = new Uint16Array(W * H);
  for (let X = 0; X < W; X++) {
    const gx = X / FINE, x = gx | 0, f = gx - x;
    let low = H, last = y1 - 1;
    for (let y = y1 - 1; y >= y0; y--) {
      const i = y * gw + x, top = (y - (high[i] + (high[i + 1] - high[i]) * f)) * FINE;
      if (top >= low) continue;
      const stop = Math.max(T0, Math.ceil(top)), span = low - top;
      for (let Y = Math.min(T1, Math.ceil(low)) - 1; Y >= stop; Y--) seen[Y * W + X] = clamp((y + ((Y - top) / span) * (last - y)) * 16, 0, 65535);
      low = top; last = y;
      if (low <= T0) break;
    }
  }

  // 4. Colour.
  // Per map pixel: 1 water, 2 ground of a water kind, 4 sky, 8 reef; and all ramps in one row.
  const flags = new Uint8Array(cells), paint = new Uint32Array(LAND.length * 8);
  LAND.forEach((steps, k) => paint.set(steps, k * 8));
  for (let i = y0 * gw; i < y1 * gw; i++) { const d = looks[cover[i]]; flags[i] = d.wet ? (d.sky ? 6 : high[i] < 0 ? 3 : 2) | (d.map.reef ? 8 : 0) : 0; }
  const rock = LAND[CRAG], foam = LAND[LAGOON], dust = LAND[R.dust], planks = LAND[R.planks], skyEdge = new Int32Array(W).fill(-999);
  for (let Y = T0, o = T0 * W; Y < T1; Y++) for (let X = 0; X < W; X++, o++) {
    const gy = seen[o] / 16, gx = X / FINE, y = gy | 0, x = gx | 0, u = gx - x, v = gy - y, i = y * gw + x, sp = at(speck, X, Y), gr = at(grain, X, Y);
    // The border between two grounds is ragged.
    const f = flags[i], near = flags[i + 1] | flags[i + gw] | f, j = i + (sp > 0.6 && x < gw - 1 ? 1 : 0) + (gr > 0.56 && y < gh - 1 ? gw : 0);
    const w = near ? (wet[i] * (1 - u) + wet[i + 1] * u) * (1 - v) + (wet[i + gw] * (1 - u) + wet[i + gw + 1] * u) * v : 0, sea = w + (sp - 0.5) * 0.05 > 0.5;
    if (f & 4 && sea) {
      const down = Y - skyEdge[X], hang = 9 + at(broad, X * 0.7, 9) * 66 * at(grain, X * 0.5, 77) + sp * 10;
      if (down < hang) { px[o] = rock[clamp(Math.round(3.4 - (down / hang) * 2.6 + (at(grain, X * 1.4, Y * 0.35) - 0.5) * 5), 0, 5)]; continue; }
      px[o] = heavens(X, Y, sp, broad, wander, grain);
      continue;
    }
    if (!(f & 4)) skyEdge[X] = Y;
    let r = ramp[sea === (flags[j] & 2) > 0 ? j : i], l = (lit[i] * (1 - u) + lit[i + 1] * u) * (1 - v) + (lit[i + gw] * (1 - u) + lit[i + gw + 1] * u) * v;
    const path = way[i] < 4 ? (way[i] * (1 - u) + way[i + 1] * u) * (1 - v) + (way[i + gw] * (1 - u) + way[i + gw + 1] * u) * v + (sp - 0.5) * 0.7 : 9;
    const water = f & 1, crest = Y && seen[o] - seen[o - W] > 40 && !water;
    if (path < 2.05 && (!water || path < 1.6)) {
      px[o] = f & 2 ? planks[clamp(Math.round((path > 1.35 ? 1.6 : ((X + (Y >> 1)) % 6 < 1 ? 2.6 : 4.4)) + (sp - 0.5) * 1.4), 0, 7)] : path > 1.55 ? dust[clamp(Math.round(2.2 + (gr - 0.5) * 3), 1, 4)] : dust[clamp(Math.round(4.7 + (lit[i] - tone[i]) * 0.5 + (gr - 0.5) * 2.6 - (Math.abs(path - 0.7) < 0.2 ? 0.8 : 0)), 2, 7)];
      continue;
    }
    if (water) {
      const long = at(grain, X * 0.55 + 31, Y * 2.1), wave = at(broad, X * 0.8, Y * 2.4);
      if (w < 0.53 + (gr - 0.5) * 0.16) { px[o] = foam[clamp(Math.round(5.3 + (sp - 0.5) * 3), 4, 7)]; continue; }
      if (w > 0.62 && w < 0.655 + (wave - 0.5) * 0.12 && long > 0.45) l += 1.2;
      if (long > 0.62 + (wave - 0.5) * 0.3) l += 0.9; else if (long < 0.36) l -= 0.6;
      l += (sp - 0.5) * 0.7;
    } else {
      l += (sp - 0.5) * 1.15 + (gr - 0.5) * 1.5;
      if (crest) l = l > 3.4 ? 6.4 : l - 1.6; // the line of a ridge against what lies behind it
      else if (seen[o] === (Y ? seen[o - W] : -1) && high[i] < 4) { r = CRAG; l = 2.1 + (gr - 0.5) * 2; } // the bank of a shore
      if ((f & 10) === 2) { r = CRAG; l = 1.8 + (gr - 0.5) * 2.4; }
    }
    const step = (l + BAYER[(Y & 3) * 4 + (X & 3)] * 0.55 + 0.5) | 0;
    px[o] = paint[r * 8 + (step < 0 ? 0 : step > 7 ? 7 : step)];
  }

  // 5. What grows and lies on it.
  const kit = stamps(), step = 5.4, picture = { w: W, h: H, px }, rnd = (a, b, k) => hash2(a, b, seed * 31 + k);
  for (let q = Math.floor(T0 / FINE / step); q * step < y1; q++) for (let p = 0; p * step < gw - 2; p++) {
    const x = (p + 0.5 + (rnd(p, q, 1) - 0.5) * 0.9 + (q & 1) * 0.5) * step, y = (q + 0.5 + (rnd(p, q, 2) - 0.5) * 0.8) * step, i = (y | 0) * gw + (x | 0);
    if (x >= gw - 2 || y >= y1 - 1 || (kinds[cover[i]].wet && !kinds[cover[i]].map.reef) || way[i] < 4.6 || ramp[i] === LAVA || ramp[i] === MURK) continue;
    const tx = (x / TILE) | 0, ty = Math.min(height - 1, (y / TILE) | 0), m = kinds[cover[i]].map, X = Math.round(x * FINE), Y = Math.round((y - high[i]) * FINE);
    if (Y < T0 || Y > (T1 < H ? T1 - 1 : H + 30) || (Y < H && Math.abs(seen[Y * W + Math.min(W - 1, X)] / 16 - y) > 3)) continue; // hidden behind a height
    const chance = rnd(p, q, 3), empty = bareness[i], taken = empty > 0.5 + (rnd(p, q, 7) - 0.5) * 0.5, single = taken && empty < 0.86 && chance < 0.12, near = flow(broad, x * 0.9 + 40, y * 0.9), which = rnd(p, q, 4), hue = Math.round((flow(wander, x * 0.8, y * 0.8) - 0.5) * 5 + (rnd(p, q, 6) - 0.5) * 1.3 - (dark[i] - high[i] > 0.5 ? 1 : 0));
    const put = (name, ramp1, lift, ramp2) => { const list = kit[name]; press(picture, list[(rnd(p, q, 5) * list.length) | 0], X, Y, LAND[R[ramp1]], lift, ramp2 && LAND[R[ramp2]]); };
    if (wood[i] > 0.02 && looks[cover[i]].snowy) continue; // these stand on the map as pictures, or they would lean with the ground
    if ((!taken && wood[i] > 0.42 + (chance - 0.5) * 0.3) || ((!taken || single) && wood[i] > 0.02 && chance < 0.13)) {
      const fir = looks[cover[i]].snowy ? 'whitefir' : near + (which - 0.5) * 0.3 > 0.54 ? 'fir' : 'leaf';
      shade(picture, X + 5, Y - 1, 13, 5);
      put(fir, 'needle', clamp(hue, -1, 1) + (wood[i] < 0.75 ? 1 : 0), 'drift');
      continue;
    }
    if (taken) continue;
    for (const [name, ramp1, share, crowd = 0, ramp2] of m.strew ?? []) {
      // `crowd` gathers them: 0 is even, 1 only in clusters.
      if (chance > share * (1 - crowd + crowd * 5 * Math.max(0, near - 0.5) * 2)) continue;
      if (name === 'leaf' || name === 'bush' || name.includes('fir')) shade(picture, X + 4, Y - 1, name === 'bush' ? 7 : 12, name === 'bush' ? 3 : 4);
      put(name, ramp1, clamp(hue, -1, 1), ramp2);
      break;
    }
  }
  // 6. The known world ends in mist: the picture frays and thins out towards its edge, and `paintLand` shows the mist behind.
  const fray = 26 * FINE;
  for (let Y = top0; Y < end; Y++) for (let X = 0; X < W; X++) {
    const edge = Math.min(X, Y, W - 1 - X, H - 1 - Y);
    if (edge >= fray) { if (Y >= fray && Y < H - fray) X = W - 1 - fray; continue; }
    const t = soft(0.05, 0.95, edge / fray * 1.25 - 0.25 + (flow(broad, X * 0.35, Y * 0.35) - 0.5) * 0.9 * (1 - edge / fray) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.06), o = Y * W + X;
    px[o] = ((Math.round((edge ? t : 0) * 255) << 24) | (px[o] & 0xffffff)) >>> 0;
  }
  const mine = glows.filter(([, , , y]) => y >= from * TILE && y < to * TILE || (y >= height * TILE && to === height)).map(([x, y, reach]) => [x, y, reach]);
  if (from === 0 && to === height) return { bmp, ax: 0, ay: 0, glows: mine };
  const band = new Bitmap(W, end - top0, FINE);
  band.px.set(px.subarray(top0 * W, end * W));
  return { bmp: band, ax: 0, ay: 0, glows: mine };
}
/** Cuts `height` rows of tiles into `n` bands for `renderLand`. */
export const bandsOf = (height, n) => Array.from({ length: n }, (_, i) => [Math.round((i * height) / n), Math.round(((i + 1) * height) / n)]);
/** Clouds, and through the gaps the plain far below. */
function heavens(X, Y, sp, broad, wander, grain) {
  const a = flow(broad, X * 0.22, Y * 0.36), b = flow(wander, X * 0.5 + 60, Y * 0.85), c = a * 0.6 + b * 0.4 + (at(grain, X >> 1, Y >> 1) - 0.5) * 0.1, up = flow(broad, X * 0.22 - 3, Y * 0.36 - 5) * 0.6 + flow(wander, X * 0.5 + 56, Y * 0.85 - 7) * 0.4;
  const dith = BAYER[(Y & 3) * 4 + (X & 3)] * 0.7;
  if (c > 0.5) return LAND[CLOUD][clamp(Math.round(3.1 + (c - 0.5) * 11 + (c - up) * 22 + (sp - 0.5) + dith), 1, 7)];
  const land = flow(broad, X * 0.4 + 120, Y * 0.62 + 30), stream = Math.abs(flow(wander, X * 0.3 + 9, Y * 0.45) - 0.5);
  if (stream < 0.006) return LAND[BELOW][1];
  return LAND[BELOW][clamp(Math.round((land > 0.5 ? 3.4 : 2.2) + (at(grain, X, Y) - 0.5) * 2 - soft(0.42, 0.5, c) * 1.5 + dith), 0, 6)];
}
/** Where places need land under them, and the kind of ground that is: the place's own, or if it was built in the water, the nearest shore's; null where there are none. */
function footings({ sites, width, height, kind, kinds, gw, gh, broad, grain }) {
  if (!sites.length) return null;
  const much = new Float32Array(gw * gh), under = new Uint8Array(gw * gh);
  for (const { x, y, type, walled } of sites) {
    const [rx, ry] = walled || type === 'base' ? [50, 34] : type === 'temple' ? [34, 23] : [31, 21], cx = (x + 0.5) * TILE + 2, cy = (y + 0.5) * TILE + 2;
    let shore = -1, nearest = 1e9;
    for (let q = Math.max(0, y - 5); q <= Math.min(height - 1, y + 5); q++) for (let p = Math.max(0, x - 5); p <= Math.min(width - 1, x + 5); p++) { const far = (p - x) ** 2 + (q - y) ** 2, c = kind[q * width + p]; if (far < nearest && !kinds[c].wet) { nearest = far; shore = c; } }
    if (shore < 0) continue;
    for (let Y = Math.max(0, cy - ry * 1.4) | 0; Y < Math.min(gh, cy + ry * 1.4); Y++) for (let X = Math.max(0, cx - rx * 1.4) | 0; X < Math.min(gw, cx + rx * 1.4); X++) {
      const e = 1.12 - Math.hypot((X - cx) / rx, (Y - cy) / ry) + (at(broad, X * 3, Y * 3) - 0.5) * 0.4 + (at(grain, X, Y) - 0.5) * 0.18, i = Y * gw + X;
      if (e > much[i]) { much[i] = Math.min(1, e); under[i] = shore; }
    }
  }
  return { much, under };
}
/** How far each map pixel is from the middle of a road. The lines wander with the land and cut their corners. */
function roads({ width, height, isRoad, gw, gh, wander }) {
  const way = new Float32Array(gw * gh).fill(9), nodes = new Map(), key = (x, y) => y * 1000 + x;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (isRoad(x, y)) nodes.set(key(x, y), { x: x * TILE + 8, y: y * TILE + 8, next: [], end: false });
  for (const [k, node] of nodes) {
    const x = k % 1000, y = (k - x) / 1000;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      if (!nodes.has(key(x + i, y + j)) || (i && j && (nodes.has(key(x + i, y)) || nodes.has(key(x, y + j))))) continue;
      node.next.push(nodes.get(key(x + i, y + j)));
    }
    node.end = node.next.length === 1;
  }
  const list = [...nodes.values()];
  for (let turn = 0; turn < 5; turn++) {
    const to = list.map((n) => (n.end ? [n.x, n.y] : [n.x * 0.4 + (n.next.reduce((s, m) => s + m.x, 0) / (n.next.length || 1)) * 0.6, n.y * 0.4 + (n.next.reduce((s, m) => s + m.y, 0) / (n.next.length || 1)) * 0.6]));
    list.forEach((n, i) => { if (n.next.length) [n.x, n.y] = to[i]; });
  }
  for (const n of list) if (!n.end) { n.x += (flow(wander, n.x * 1.1, n.y * 1.1) - 0.5) * 22; n.y += (flow(wander, n.x * 1.1 + 128, n.y * 1.1 + 70) - 0.5) * 22; }
  const line = (ax, ay, bx, by) => {
    const r = 7, dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(gh - 1, Math.max(ay, by) + r); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(gw - 1, Math.max(ax, bx) + r); x++) {
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / len, 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < way[y * gw + x]) way[y * gw + x] = d;
    }
  };
  for (const n of list) for (const m of n.next) if (n.y < m.y || (n.y === m.y && n.x < m.x)) {
    // Through the middles of the stretches before and after, so that no corner is left.
    const a = n.next.length === 2 ? n.next.find((o) => o !== m) : null, b = m.next.length === 2 ? m.next.find((o) => o !== n) : null, P = [a ?? n, n, m, b ?? m];
    let old = [n.x, n.y];
    for (let s = 1; s <= 4; s++) {
      const t = s / 4, q = (k) => 0.5 * (2 * P[1][k] + (P[2][k] - P[0][k]) * t + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * t * t + (3 * P[1][k] - P[0][k] - 3 * P[2][k] + P[3][k]) * t ** 3), now = [q('x'), q('y')];
      line(...old, ...now);
      old = now;
    }
  }
  return way;
}
