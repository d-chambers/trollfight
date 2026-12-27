// The tilted map, its standing pictures and the battle grounds.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { makeCamera, clampCamera, project, unproject } from '../../src/art/land.js';
import { content } from '../../src/data/index.js';
import { SAMPLE } from '../../tools/art/samplemap.js';

test('a point goes to the screen and back', () => {
  for (const tilt of [0, 1]) for (const zoom of [1, 1.6, 2.4]) { const cam = makeCamera({ x: 340, y: 300, zoom, tilt }); for (const [x, y] of [[340, 300], [200, 220], [480, 380]]) { const p = project(cam, x, y), q = unproject(cam, p.x, p.y); assert.ok(Math.hypot(q.x - x, q.y - y) < 0.01, `${tilt} ${zoom}`); } }
});
test('what is nearer is lower on the screen and larger', () => { const cam = makeCamera({ x: 300, y: 300 }), a = project(cam, 300, 200), b = project(cam, 300, 380); assert.ok(b.y > a.y && b.scale > a.scale); });
test('the camera stays inside the map', () => { const cam = clampCamera(makeCamera({ x: -500, y: 9999 }), 800, 700), c = unproject(cam, 320, 180); assert.ok(c.x >= 0 && c.x <= 800 && c.y >= 0 && c.y <= 700); });
test('the land is painted all over and is the same each time', () => {
  const ids = Object.keys(content.terrain), small = { width: 20, height: 12, idAt: (x, y) => (x < 0 || y < 0 || x > 19 || y > 11 ? undefined : ids[(Math.floor(x / 2) + Math.floor(y / 3) * 7) % ids.length]), seed: 3 }, { bmp } = lib.renderLand(small);
  assert.equal(bmp.w, 20 * 16 * 3); assert.ok(bmp.px.every((c) => c >>> 24 === 255)); assert.deepEqual(lib.renderLand(small).bmp.px, bmp.px);
  const rows = { width: 20, height: 12, seed: 3, ids: [], roads: [] }; for (let y = -2; y < 14; y++) for (let x = -2; x < 22; x++) { rows.ids.push(small.idAt(x, y) ?? null); rows.roads.push(false); } assert.deepEqual(lib.renderLand(lib.landOf(rows)).bmp.px, bmp.px, 'as the worker paints it');
});
test('every standing picture for every side, and the names stages use', () => {
  for (const id of [...lib.catalogue().standing, 'base', 'castle', 'town', 'village', 'temple', 'treasure']) for (const side of ['player', 'enemy', 'neutral']) { const p = lib.renderStanding(id, { side }); assert.ok(p?.bmp.px.some(Boolean), `${id} ${side}`); }
  assert.equal(lib.renderStanding('nothing'), null);
});
test('nothing is planted on a road or a site', () => {
  const plan = lib.planStanding(SAMPLE); assert.ok(plan.length > 20); assert.deepEqual(plan, lib.planStanding(SAMPLE)); for (const { id, x, y } of plan) assert.ok(!SAMPLE.busy?.(Math.floor(x / 16), Math.floor(y / 16)), `${id} at ${x},${y}`);
});
test('markers show either side, a leader, and both ways of facing', () => { for (const id of ['fighter', 'dragon', 'cleric', 'lord_sword']) for (const side of ['player', 'enemy']) for (const role of [null, 'leader']) for (const facing of ['front', 'back']) assert.ok(lib.renderMarker(id, { side, role, facing }).bmp.px.some(Boolean)); });
test('ten places to stand, apart from each other and on the screen', () => {
  const all = []; for (const side of ['player', 'enemy']) for (const row of [0, 1]) for (const col of [0, 1, 2]) all.push(lib.fieldSpot(side, row, col)); assert.equal(all.length, 12);
  for (const a of all) { assert.ok(a.x > 30 && a.x < 610 && a.y > 50 && a.y < 345); for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 24); }
});
test('daylight is white at noon and dim blue at midnight', () => { assert.equal(lib.lightAt(12), 'rgb(255,255,255)'); const [r, , b] = lib.lightAt(0).match(/\d+/g).map(Number); assert.ok(b > r); assert.equal(lib.lightAt(24), lib.lightAt(0)); });
