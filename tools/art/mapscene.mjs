// node tools/art/mapscene.mjs [out] [map] [hours] [zooms] [x,y]: a stage drawn without a browser, as the game would show it.
// `map` is the id of a stage, or `sample`; `hours` and `zooms` may be lists, and give a sheet; x,y is in tiles. Zoom 0 is the whole land,
// `flat` the painted picture itself.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { savePng } from './png.js';
import { Bitmap } from '../../src/art/raster.js';
import * as lib from '../../src/art/library.js';
import { makeCamera, clampCamera, mistAt, project, unproject, FINE } from '../../src/art/land.js';
import { GROUNDS, SAMPLE } from './samplemap.js';
import { townOf } from '../../src/art/standing.js';
import { over, multiply } from './compose.js';

const [out = '.scratch/land/map', which = 'sample', hours = '12', zooms = '1.6', pos] = process.argv.slice(2), D = 2, W = 640, H = 360, T = 16;
/** A stage of the game in the form the art takes, with its places. */
async function stage(id) {
  if (id === 'sample' || id === 'grounds') return id === 'sample' ? SAMPLE : GROUNDS;
  const { default: found, [id]: def = found } = await import(`../../src/data/maps/${id}.js`), { terrain } = await import('../../src/data/terrain.js');
  const byChar = Object.fromEntries(Object.values(terrain).map((t) => [t.char, t.id])), road = (x, y) => def.overlay[y]?.[x] === '#';
  const look = (s) => s.look ?? (s.type === 'base' ? (s.owner === 'player' ? 'camp' : 'keep') : s.type === 'temple' ? 'temple' : s.type === 'gate' ? 'stones' : townOf(s, (x, y) => byChar[def.terrain[y]?.[x]]));
  return {
    width: def.width, height: def.height, seed: def.width * 7 + def.height, idAt: (x, y) => byChar[def.terrain[y]?.[x]], road,
    busy: (x, y) => road(x, y) || def.sites.some((s) => Math.abs(s.x - x) <= 1 && Math.abs(s.y - y) <= 1),
    sites: def.sites.map((s) => ({ id: look(s), side: s.owner, x: (s.x + 0.5) * T, y: (s.y + 0.5) * T + 3 })), places: def.sites, squads: [],
  };
}
const map = await stage(which), size = [map.width * T, map.height * T], t0 = performance.now(), made = lib.renderLand({ ...map, sites: map.places }), land = made.bmp;
console.log(which, 'land', Math.round(performance.now() - t0), 'ms', land.w, land.h);
mkdirSync(dirname(out), { recursive: true });
const cache = new Map(), pic = (id, o) => { const k = id + JSON.stringify(o); if (!cache.has(k)) cache.set(k, lib.renderStanding(id, o)); return cache.get(k); };
const all = [...lib.planStanding(map), ...map.sites].sort((a, b) => a.y - b.y);
/** The land under one pixel of the screen, over the mist: the mean of four, as the canvas would smooth it. */
const under = (x, y, back) => { let r = 0, g = 0, b = 0, a = 0; for (const [i, j] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]]) { const c = land.get(Math.floor(x * FINE + i), Math.floor(y * FINE + j)), k = (c >>> 24) / 1020; r += (c & 255) * k; g += ((c >> 8) & 255) * k; b += ((c >> 16) & 255) * k; a += k; } const [R, G, B] = back.map((v) => v * (1 - a)); return (0xff000000 | ((b + B) << 16) | ((g + G) << 8) | (r + R)) >>> 0; };
function view(hour, zoom) {
  let cam = makeCamera({ x: size[0] / 2, y: size[1] / 2, zoom: zoom || 1.6 });
  if (pos) { const [x, y] = pos.split(',').map(Number); cam.x = x * T; cam.y = y * T; } else if (zoom && map.sites[0]) { cam.x = map.sites[0].x; cam.y = map.sites[0].y; }
  if (!zoom) while (cam.zoom > 0.3) { cam = clampCamera({ ...cam, x: size[0] / 2, y: size[1] / 2 }, ...size); if (project(cam, 0, size[1]).y - project(cam, 0, 0).y <= 316 && project(cam, 0, size[1]).x >= -30) break; cam.zoom -= 0.02; }
  cam = clampCamera(cam, ...size);
  const scr = new Bitmap(W * D, H * D, D), place = (f, p) => over(scr, f.bmp, Math.round(p.x * D - f.ax * D), Math.round(p.y * D - f.ay * D)), night = hour >= 18 || hour < 6;
  for (let Y = 0; Y < H * D; Y++) { const a = unproject(cam, 0, Y / D), b = unproject(cam, W, Y / D); for (let X = 0; X < W * D; X++) scr.px[Y * W * D + X] = under(a.x + ((b.x - a.x) * X) / (W * D), a.y, mistAt(X / W / D, Y / H / D)); }
  const seen = all.map((q) => ({ q, p: project(cam, q.x, q.y) })).filter(({ p }) => p.x > -60 && p.x < W + 60 && p.y > -10 && p.y < H + 70);
  for (const { q, p } of seen) place(pic(q.id, { side: q.side, scale: lib.stepScale(p.scale) }), p);
  multiply(scr, lib.lightAt(hour));
  if (night) for (let i = 0; i < scr.px.length; i++) { const c = scr.px[i], m = (s, v) => Math.round(((c >> s) & 255) * 0.86 + v * 0.14); scr.px[i] = (0xff000000 | (m(16, 104) << 16) | (m(8, 30) << 8) | m(0, 34)) >>> 0; }
  if (night) for (const { q, p } of seen) if (map.sites.includes(q)) place(pic(q.id, { side: q.side, scale: lib.stepScale(p.scale), lit: true }), p);
  for (const q of (map.squads ?? []).toSorted((a, b) => a.y - b.y)) place(lib.renderMarker(q.id, { side: q.side, role: q.role, facing: q.facing }), project(cam, q.x, q.y));
  return scr;
}
if (zooms === 'flat') savePng(`${out}.png`, land);
else {
  const rows = hours.split(',').map((h) => zooms.split(',').map((z) => view(+h, +z))), sheet = new Bitmap(W * D * rows[0].length, H * D * rows.length);
  rows.forEach((row, j) => row.forEach((one, i) => sheet.draw(one, i * W * D, j * H * D)));
  savePng(`${out}.png`, sheet);
}
console.log('standing', all.length, 'in all,', cache.size, 'pictures; whole run', Math.round(performance.now() - t0), 'ms');
