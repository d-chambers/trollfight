// The land: one painted picture of a whole map, and the tilted view of it.
//
// Map pixels are 16 to a tile, x to the right and y down, as in the rules. The picture holds FINE image pixels to each of them.
import { hash2, Bitmap } from './raster.js';
import { RAMPS, pack } from './palette.js';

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
/** Paints the tilted land: one strip of the picture for every canvas row. `image` is the canvas from the land frame. */
export function paintLand(ctx, land, c, { density = 2, sky = '#101626' } = {}) {
  const { image, sw, sh } = land, f = sw / land.w, rows = Math.round(c.h * density);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, c.w, c.h);
  const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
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
const vnoise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash2(i, j, s) * (1 - a) + hash2(i + 1, j, s) * a) * (1 - b) + (hash2(i, j + 1, s) * (1 - a) + hash2(i + 1, j + 1, s) * a) * b; };
export const fbm = (x, y, s, n = 4) => { let a = 0, k = 0.5, t = 0; for (let i = 0; i < n; i++) { a += vnoise(x, y, s + i * 7) * k; t += k; x *= 2.03; y *= 2.03; k *= 0.5; } return a / t; };
/** A tiling block of noise in 0..1, quick to read. */
function block(n, cell, s, oct = 4) { const o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, k = 0.5, t = 0, c = cell; for (let i = 0; i < oct; i++) { const m = n / c, X = x / c, Y = y / c, p = Math.floor(X), q = Math.floor(Y), u = X - p, v = Y - q, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), h = (g, j) => hash2(((g % m) + m) % m, ((j % m) + m) % m, s + i); a += ((h(p, q) * (1 - e) + h(p + 1, q) * e) * (1 - f) + (h(p, q + 1) * (1 - e) + h(p + 1, q + 1) * e) * f) * k; t += k; k *= 0.55; c = Math.max(2, c / 2); } o[y * n + x] = a / t; } return o; }

// ramp: [colour ramp, darkest step, brightest step]; h: height for the relief; rough: how much the relief ripples.
export const GROUND = {
  plain: { ramp: ['grass', 2.1, 4.2], h: 0.34, rough: 0.5 }, town: { ramp: ['earth', 2.6, 4], h: 0.35, rough: 0.1 }, forest: { ramp: ['leaf', 1, 3], h: 0.42, rough: 0.5 }, hill: { ramp: ['grass', 2, 4.6], h: 0.62, rough: 0.9 },
  waste: { ramp: ['moor', 2, 4], h: 0.36, rough: 0.5 }, desert: { ramp: ['sand', 2.6, 4.4], h: 0.34, rough: 0.35 }, swamp: { ramp: ['moor', 1, 3], h: 0.2, rough: 0.3 },
  snow: { ramp: ['snow', 3, 5], h: 0.36, rough: 0.25 }, snow_forest: { ramp: ['snow', 2.6, 4.6], h: 0.42, rough: 0.4 }, snow_hill: { ramp: ['snow', 2.4, 5], h: 0.62, rough: 0.9 }, snow_peak: { ramp: ['snow', 1.6, 5], h: 1, rough: 1.4 },
  volcano: { ramp: ['ember', 1, 4], h: 0.9, rough: 1.3 }, cliff: { ramp: ['rock', 1.4, 4.4], h: 0.95, rough: 1.3 }, mountain: { ramp: ['rock', 1.4, 4.4], h: 0.95, rough: 1.3 },
  shallows: { ramp: ['water', 2.6, 4], h: 0.06, rough: 0, wet: 1 }, reef: { ramp: ['water', 2, 3.8], h: 0.04, rough: 0.1, wet: 1 }, deep: { ramp: ['water', 1, 2.7], h: -0.2, rough: 0, wet: 2 },
  sky: { ramp: ['slate', 1, 3], h: -0.2, rough: 0, wet: 2 }, wall: { ramp: ['stone', 2, 3.6], h: 0.4, rough: 0.1 }, road: { ramp: ['earth', 3, 4.6], h: 0.34, rough: 0.1 }, snow_road: { ramp: ['earth', 3.4, 4.8], h: 0.34, rough: 0.1 },
};
/** Older names for the same ground. */
const ALIAS = { water: 'deep', sea: 'deep', deep_sea: 'deep', marsh: 'swamp', farm: 'plain', stone: 'town', peak: 'cliff', bridge: 'road', wasteland: 'waste', river: 'shallows', ice: 'snow', mountain: 'cliff' };
export const groundId = (id) => (GROUND[id] ? id : ALIAS[id] || 'plain');
const ROAD = new Set(['road', 'snow_road', 'bridge']);

/**
 * Paints the land of a whole map. `idAt(x, y)` is a tile's terrain id, or undefined outside; `road(x, y)` is true on a road,
 * for maps that keep roads apart from the ground. The borders wander, so that no square shows.
 */
export function renderLand({ width, height, idAt, road = () => false, seed = 1, fine = FINE }) {
  const W = width * TILE * fine, H = height * TILE * fine, bmp = new Bitmap(W, H, fine), N = 256, warp = block(N, 64, seed + 1), warp2 = block(N, 64, seed + 21), grain = block(N, 32, seed + 41, 5), speck = block(N, 8, seed + 61, 3), at = (b, x, y) => b[((y | 0) & 255) * N + ((x | 0) & 255)];
  const cx = (v) => clamp(v, 0, width - 1), cy = (v) => clamp(v, 0, height - 1);
  const isRoad = (x, y) => ROAD.has(idAt(x, y)) || road(x, y);
  /** What lies under a road or a town: the commonest neighbour. */
  const base = (x, y) => { const id = idAt(x, y); if (id && !ROAD.has(id) && id !== 'town' && id !== 'wall') return groundId(id); const n = {}; let best = id === 'snow_road' ? 'snow' : 'plain', most = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = idAt(x + i, y + j); if (!q || ROAD.has(q) || q === 'town' || q === 'wall' || GROUND[groundId(q)].wet) continue; const g = groundId(q); n[g] = (n[g] || 0) + (i && j ? 1 : 2); if (n[g] > most) { most = n[g]; best = g; } } return best; };
  const kinds = Object.keys(GROUND), map = new Uint8Array(width * height); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) map[y * width + x] = kinds.indexOf(base(x, y));
  const defs = kinds.map((k) => GROUND[k]);
  // Which ground, on a grid of half map pixels: weights of the four nearest tiles, sharpened, after a wandering step.
  const step = fine, gw = Math.ceil(W / step) + 2, gh = Math.ceil(H / step) + 2, kind = new Uint8Array(gw * gh), high = new Float32Array(gw * gh), wet = new Float32Array(gw * gh), rough = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const mx = (x * step) / fine, my = (y * step) / fine, wx = (at(warp, mx * 2.1, my * 2.1) - 0.5) * 22 + (at(warp, mx * 7 + 90, my * 7) - 0.5) * 7, wy = (at(warp2, mx * 2.1, my * 2.1) - 0.5) * 22 + (at(warp2, mx * 7, my * 7 + 70) - 0.5) * 7;
    const tx = (mx + wx) / TILE - 0.5, ty = (my + wy) / TILE - 0.5, ix = Math.floor(tx), iy = Math.floor(ty), u = tx - ix, v = ty - iy, vote = [];
    let H0 = 0, water = 0, R = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const k = map[cy(iy + j) * width + cx(ix + i)], w = (i ? u : 1 - u) * (j ? v : 1 - v), d = defs[k]; H0 += d.h * w; R += d.rough * w; if (d.wet) water += w; const q = vote.find((e) => e[0] === k); if (q) q[1] += w; else vote.push([k, w]); }
    vote.sort((a, b) => b[1] - a[1]); let k = vote[0][0];
    // Land or water is settled by the shoreline, so that both agree on where it runs.
    if (water > 0.5 !== !!defs[k].wet) k = (vote.find((e) => !!defs[e[0]].wet === water > 0.5) || vote[0])[0];
    const i = y * gw + x; kind[i] = k; high[i] = H0; wet[i] = water; rough[i] = R;
  }
  for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) high[y * gw + x] += rough[y * gw + x] * ((at(grain, x * 0.9, y * 0.9) - 0.5) * 0.55 + (at(grain, x * 3.1 + 40, y * 3.1) - 0.5) * 0.2);
  // Roads: soft lines from the middle of each road tile to its neighbours.
  const way = new Float32Array(gw * gh).fill(9), line = (ax, ay, bx, by) => { const r = 5, bend = (hash2(ax | 0, ay | 0, 5) - 0.5) * 5, mx = (ax + bx) / 2 + ((by - ay) / 16) * bend, my = (ay + by) / 2 - ((bx - ax) / 16) * bend; for (let y = Math.floor(Math.min(ay, by) - r - 4); y <= Math.max(ay, by) + r + 4; y++) for (let x = Math.floor(Math.min(ax, bx) - r - 4); x <= Math.max(ax, bx) + r + 4; x++) { if (x < 0 || y < 0 || x >= gw || y >= gh) continue; let best = 99; for (let q = 0; q <= 6; q++) { const t = q / 6, px = (1 - t) ** 2 * ax + 2 * t * (1 - t) * mx + t * t * bx, py = (1 - t) ** 2 * ay + 2 * t * (1 - t) * my + t * t * by; best = Math.min(best, Math.hypot(x - px, y - py)); } if (best < way[y * gw + x]) way[y * gw + x] = best; } };
  const mid = (x, y) => [x * TILE + 8 + (hash2(x, y, 31) - 0.5) * 5, y * TILE + 8 + (hash2(x, y, 32) - 0.5) * 5];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (isRoad(x, y)) for (const [i, j] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { if (!isRoad(x + i, y + j) || (i && j && (isRoad(x + i, y) || isRoad(x, y + j)))) continue; line(...mid(x, y), ...mid(x + i, y + j)); }
  const table = defs.map((d) => RAMPS[d.ramp[0]].map((c) => pack(c))), roadC = RAMPS.earth.map((c) => pack(c)), sandC = RAMPS.sand.map((c) => pack(c)), foam = pack('d8ece0'), foam2 = pack('8fc0bc'), rockC = RAMPS.rock.map((c) => pack(c)), leafC = RAMPS.leaf.map((c) => pack(c)), mudC = RAMPS.teal.map((c) => pack(c));
  const lerpG = (g, x, y) => { const X = x / step, Y = y / step, i = X | 0, j = Y | 0, u = X - i, v = Y - j, q = j * gw + i; return (g[q] * (1 - u) + g[q + 1] * u) * (1 - v) + (g[q + gw] * (1 - u) + g[q + gw + 1] * u) * v; };
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gx = (x / step) | 0, gy = (y / step) | 0, i = gy * gw + gx, fr = at(speck, x * 1.7, y * 1.7), water = lerpG(wet, x, y) + (fr - 0.5) * 0.07;
    let k = kind[i]; const jag = at(speck, x + 99, y + 9); if (jag > 0.62 && gx) k = kind[i - 1]; else if (jag < 0.38 && gy) k = kind[i - gw];
    let d = defs[k]; const sea = water > 0.5; if (sea !== !!d.wet) { const near = [i + 1, i - 1, i + gw, i - gw, i + 2, i - 2].find((q) => !!defs[kind[q]]?.wet === sea); if (near !== undefined) { k = kind[near]; d = defs[k]; } }
    const g1 = at(grain, x * 0.33, y * 0.33), g2 = at(grain, x * 1.3 + 30, y * 1.3), dith = (B[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.55, [, lo, hi] = d.ramp; let c;
    if (sea) {
      const depth = clamp((water - 0.5) * 2, 0, 1), rip = at(grain, x * 0.35, y * 1.15), t = mix(hi, lo, depth * 0.85) + (g1 - 0.5) * 1.1 + (rip > 0.63 ? 0.7 : 0) + dith * 0.7;
      c = table[k][clamp(Math.round(t), 0, 5)];
      if (water < 0.56 + (g2 - 0.5) * 0.08) c = foam; else if (water > 0.66 && water < 0.7 + (g1 - 0.5) * 0.12 && fr > 0.42) c = foam2;
      if (kinds[k] === 'reef' && g2 > 0.62) c = rockC[2 + (fr > 0.5)];
    } else {
      const e = lerpG(high, x + 1.5, y) - lerpG(high, x - 1.5 < 0 ? 0 : x - 1.5, y), s = lerpG(high, x, y + 1.5) - lerpG(high, x, y - 1.5 < 0 ? 0 : y - 1.5), slopeL = (e * 0.8 + s) * 26; // the light comes from the upper left
      const wide = at(warp, x * 0.11 + 50, y * 0.11), t = mix(lo, hi, 0.5 + (g1 - 0.5) * 0.9 + (wide - 0.5) * 1.3) + slopeL + (g2 - 0.5) * 0.9 + dith;
      const shore = water > 0.34 + (g1 - 0.5) * 0.16, name = kinds[k];
      if (shore && name !== 'swamp' && !name.startsWith('snow')) c = sandC[clamp(Math.round(3.6 + slopeL * 0.3 + (fr - 0.5) * 1.6 - (water > 0.46 ? 1 : 0)), 1, 5)];
      else if (name === 'swamp' && g1 > 0.52 + (fr - 0.5) * 0.06) c = mudC[clamp(Math.round(2 + (g1 - 0.52) * 6 + (at(grain, x * 0.4, y * 1.4) > 0.6 ? 1 : 0)), 1, 4)];
      else if (name === 'hill' && slopeL < -0.9 && fr > 0.5) c = rockC[2]; else if (name === 'plain' && g1 > 0.6 && fr > 0.55) c = leafC[3]; else if (name === 'waste' && g2 > 0.66) c = rockC[2 + (fr > 0.5)];
      else c = table[k][clamp(Math.round(t), 0, 5)];
    }
    const wd = way[i] < 8 ? lerpG(way, x, y) + (fr - 0.5) * 1.5 : 9;
    if (wd < 2.6) { const plank = sea; c = plank ? RAMP_PLANK[wd > 1.9 ? 1 : ((x + y) >> 2) % 3 ? 4 : 2] : roadC[clamp(Math.round(4.4 - (wd > 1.7 ? 1.4 : 0) + (g2 - 0.5) * 1.6 + (Math.abs(wd - 1) < 0.35 ? -0.7 : 0)), 1, 5)]; } else if (wd < 3.3 && !sea) c = darker(c);
    bmp.px[y * W + x] = c;
  }
  return { bmp, ax: 0, ay: 0 };
}
const RAMP_PLANK = RAMPS.wood.map((c) => pack(c));
const darker = (c) => ((0xff << 24) | (((((c >> 16) & 255) * 0.72) | 0) << 16) | (((((c >> 8) & 255) * 0.68) | 0) << 8) | (((c & 255) * 0.66) | 0)) >>> 0;
