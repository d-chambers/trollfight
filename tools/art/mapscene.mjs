// node tools/art/mapscene.mjs [out] [hour] [zoom] [x,y]: a sample stage drawn without a browser, as the game would show it.
import { savePng, zoom as big } from './png.js';
import { Bitmap } from '../../src/art/raster.js';
import * as lib from '../../src/art/library.js';
import { makeCamera, clampCamera, project, unproject } from '../../src/art/land.js';
import { SAMPLE } from './samplemap.js';
import { over, multiply } from './compose.js';
const [out = 'map', hour = '12', zoom = '1.6', pos = '340,300'] = process.argv.slice(2), D = 2, W = 640, H = 360;
const t0 = performance.now(), land = lib.renderLand(SAMPLE).bmp; console.log('land', Math.round(performance.now() - t0), 'ms', land.w, land.h);
const [x, y] = pos.split(',').map(Number), cam = clampCamera(makeCamera({ x, y, zoom: +zoom }), SAMPLE.width * 16, SAMPLE.height * 16), scr = new Bitmap(W * D, H * D, D);
for (let Y = 0; Y < H * D; Y++) { const a = unproject(cam, 0, Y / D), b = unproject(cam, W, Y / D); for (let X = 0; X < W * D; X++) scr.px[Y * W * D + X] = land.get(Math.floor((a.x + ((b.x - a.x) * X) / (W * D)) * 3), Math.floor(a.y * 3)) || 0xff261610; }
const place = (f, p) => over(scr, f.bmp, Math.round(p.x * D - f.ax * D), Math.round(p.y * D - f.ay * D));
const cache = new Map(), pic = (id, o) => { const k = id + JSON.stringify(o); if (!cache.has(k)) cache.set(k, lib.renderStanding(id, o)); return cache.get(k); };
const t1 = performance.now(), all = [...lib.planStanding(SAMPLE), ...SAMPLE.sites].sort((a, b) => a.y - b.y); let n = 0;
for (const q of all) { const p = project(cam, q.x, q.y); if (p.x < -60 || p.x > W + 60 || p.y < -10 || p.y > H + 70) continue; n++; const k = Math.round(p.scale * 8) / 8; place(pic(q.id, { side: q.side, scale: k }), p); }
console.log('standing', n, 'shown,', cache.size, 'drawn in', Math.round(performance.now() - t1), 'ms');
if (lib.lightAt) multiply(scr, lib.lightAt(+hour));
if (+hour > 18.5 || +hour < 6) for (const q of SAMPLE.sites) { const p = project(cam, q.x, q.y); if (p.x > -60 && p.x < W + 60 && p.y > -10 && p.y < H + 70) place(lib.renderStanding(q.id, { side: q.side, scale: p.scale, lit: true }), p); }
for (const q of (SAMPLE.squads || []).slice().sort((a, b) => a.y - b.y)) { const p = project(cam, q.x, q.y); place(lib.renderMarker(q.id, { side: q.side, role: q.role, facing: q.facing }), p); }
savePng(`.scratch/art/${out}.png`, scr);
