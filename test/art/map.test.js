// The tilted map, its standing pictures and the battle grounds.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { makeCamera, clampCamera, project, unproject } from '../../src/art/land.js';
import { content } from '../../src/data/index.js';
import { bandsOf } from '../../src/art/land.js';
import { townOf } from '../../src/art/standing.js';
import { GROUNDS } from '../../tools/art/samplemap.js';

test('a point goes to the screen and back', () => {
  for (const tilt of [0, 1]) for (const zoom of [1, 1.6, 2.4]) { const cam = makeCamera({ x: 340, y: 300, zoom, tilt }); for (const [x, y] of [[340, 300], [200, 220], [480, 380]]) { const p = project(cam, x, y), q = unproject(cam, p.x, p.y); assert.ok(Math.hypot(q.x - x, q.y - y) < 0.01, `${tilt} ${zoom}`); } }
});
test('what is nearer is lower on the screen and larger', () => { const cam = makeCamera({ x: 300, y: 300 }), a = project(cam, 300, 200), b = project(cam, 300, 380); assert.ok(b.y > a.y && b.scale > a.scale); });
test('the camera stays inside the map', () => { const cam = clampCamera(makeCamera({ x: -500, y: 9999 }), 800, 700), c = unproject(cam, 320, 180); assert.ok(c.x >= 0 && c.x <= 800 && c.y >= 0 && c.y <= 700); });
test('the land is painted all over and is the same each time', () => {
  const ids = Object.keys(content.terrain), small = { width: 20, height: 12, idAt: (x, y) => (x < 0 || y < 0 || x > 19 || y > 11 ? undefined : ids[(Math.floor(x / 2) + Math.floor(y / 3) * 7) % ids.length]), seed: 3 }, { bmp } = lib.renderLand(small);
  assert.equal(bmp.w, 20 * 16 * 3); for (let y = 26 * 3; y < bmp.h - 26 * 3; y += 5) for (let x = 26 * 3; x < bmp.w - 26 * 3; x += 5) assert.equal(bmp.px[y * bmp.w + x] >>> 24, 255, `a hole at ${x},${y}`); assert.deepEqual(lib.renderLand(small).bmp.px, bmp.px);
  const rows = { width: 20, height: 12, seed: 3, ids: [], roads: [] }; for (let y = -2; y < 14; y++) for (let x = -2; x < 22; x++) { rows.ids.push(small.idAt(x, y) ?? null); rows.roads.push(false); } assert.deepEqual(lib.renderLand(lib.landOf(rows)).bmp.px, bmp.px, 'as the worker paints it');
});
test('every standing picture for every side, and the names stages use', () => {
  for (const id of [...lib.catalogue().standing, 'base', 'castle', 'town', 'village', 'temple', 'treasure']) for (const side of ['player', 'enemy', 'neutral']) { const p = lib.renderStanding(id, { side }); assert.ok(p?.bmp.px.some(Boolean), `${id} ${side}`); }
  assert.equal(lib.renderStanding('nothing'), null);
});
/** Isles in the sky, for what hangs below them. */
const SKY = { sites: [{ x: 9, y: 8, type: 'temple' }, { x: 20, y: 16, walled: true }], width: 30, height: 32, seed: 5, idAt: (x, y) => (x < 0 || y < 0 || x > 29 || y > 31 ? undefined : (x * 7 + (y >> 2) * 5) % 23 < 9 ? ['plain', 'cliff', 'forest', 'volcano'][(y >> 3) % 4] : 'sky') };
test('walls and the firs of the snow stand where the map has them, off roads and places', () => {
  const plan = lib.planStanding(GROUNDS), ids = lib.catalogue().standing; assert.ok(plan.length > 10); assert.deepEqual(plan, lib.planStanding(GROUNDS));
  for (const { id, x, y } of plan) { const near = [-1, 0, 1].flatMap((j) => [-1, 0, 1].map((i) => GROUNDS.idAt(Math.floor(x / 16) + i, Math.floor(y / 16) + j))); assert.ok(ids.includes(id), id); assert.ok(id.startsWith('wall') ? near[4] === 'wall' : near.some((ground) => ground?.startsWith('snow')), `${id} at ${x},${y}`); }
  assert.ok(lib.planStanding({ width: 9, height: 9, idAt: () => 'snow_forest', busy: () => true }).length === 0);
});
test('a place on a tiny isle has land under all of its foot', () => {
  const isle = { width: 12, height: 10, seed: 3, idAt: (x, y) => (x < 0 || y < 0 || x > 11 || y > 9 ? undefined : x === 6 && y === 5 ? 'plain' : 'deep') }, green = ({ bmp }, x, y) => { const c = bmp.px[y * 3 * bmp.w + x * 3]; return (c & 255) > ((c >> 16) & 255); };
  const made = lib.renderLand({ ...isle, sites: [{ x: 6, y: 5, type: 'temple' }] }); for (const [x, y] of [[84, 90], [124, 90], [104, 100]]) assert.ok(green(made, x, y), `water at ${x},${y}`);
});
test('a town keeps its picture, and one by the sea is a harbour', () => {
  const inland = () => 'plain'; for (const id of ['a', 'saltern', 'millbank', 'reedham', 'x_y']) { const look = townOf({ id, x: 5, y: 5 }, inland); assert.equal(look, townOf({ id, x: 5, y: 5 }, inland)); assert.ok(lib.catalogue().standing.includes(look)); }
  assert.ok(new Set(['averne', 'greywatch', 'saltern', 'millbank', 'reedham', 'orlo', 'thorn', 'wick'].map((id) => townOf({ id, x: 5, y: 5, walled: true }, inland))).size > 2);
  assert.equal(townOf({ id: 'a', x: 5, y: 5 }, () => 'deep'), 'harbour'); assert.equal(townOf({ id: 'a', x: 5, y: 5 }, () => 'cliff'), 'hilltown');
});
test('every stage of the campaign has a place of its own on the chart', () => {
  const spots = Object.entries(lib.CHART_SPOTS); for (const id of Object.keys(content.maps)) assert.ok(lib.CHART_SPOTS[id], id);
  for (const [id, a] of spots) { assert.ok(a.x > 90 && a.x < 550 && a.y > 60 && a.y < 320, id); for (const [other, b] of spots) if (id !== other) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 34, `${id} and ${other} are too close`); }
});
test('markers show either side, a leader, and both ways of facing', () => { for (const id of ['fighter', 'dragon', 'cleric', 'lord_sword']) for (const side of ['player', 'enemy']) for (const role of [null, 'leader']) for (const facing of ['front', 'back']) assert.ok(lib.renderMarker(id, { side, role, facing }).bmp.px.some(Boolean)); });
test('ten places to stand, apart from each other and on the screen', () => {
  const all = []; for (const side of ['player', 'enemy']) for (const row of [0, 1]) for (const col of [0, 1, 2]) all.push(lib.fieldSpot(side, row, col)); assert.equal(all.length, 12);
  for (const a of all) { assert.ok(a.x > 30 && a.x < 610 && a.y > 50 && a.y < 345); for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 24); }
});
test('beasts stand further apart than people, and clear of the readouts', () => {
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), places = [-0.3, 0.5, 1.5, 2.3]; // as standsAt in ui/rows.js gives them
  for (const side of ['player', 'enemy']) {
    const spot = (row, at) => lib.fieldSpot(side, row, at, false, true);
    assert.ok(far(spot(0, 0.5), spot(1, 0.5)) > far(lib.fieldSpot(side, 0, 0), lib.fieldSpot(side, 1, 0)) + 15);
    for (const row of [0, 1]) for (const at of places) { const { x, y } = spot(row, at); assert.ok(x > 60 && x < 580 && y > 90 && y < 320, `${side} ${row} ${at}: ${x} ${y}`); assert.ok(x < 418 - 40 || y > 124 + 72 || side === 'enemy'); assert.ok(x > 222 + 40 || y < 236 || side === 'player'); }
  }
});
test('daylight is white at noon and dim blue at midnight', () => { assert.equal(lib.lightAt(12), 'rgb(255,255,255)'); const [r, , b] = lib.lightAt(0).match(/\d+/g).map(Number); assert.ok(b > r); assert.equal(lib.lightAt(24), lib.lightAt(0)); });
test('a land painted in bands is the same land', () => {
  for (const map of [GROUNDS, SKY]) {
    const whole = lib.renderLand(map), parts = bandsOf(map.height, 4).map((rows) => lib.renderLand(map, rows)); let at = 0, off = 0;
    for (const { bmp } of parts) for (const c of bmp.px) if (whole.bmp.px[at++] !== c) off++;
    assert.equal(at, whole.bmp.px.length); assert.equal(off, 0, `${off} of ${at} differ`); assert.deepEqual(parts.flatMap(({ glows }) => glows), whole.glows);
  }
});
