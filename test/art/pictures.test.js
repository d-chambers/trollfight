// Large pictures. They are slow to draw, so they have a file of their own that runs beside the others.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { content } from '../../src/data/index.js';

const whole = (made, what) => { assert.equal(made.bmp.w, 1280, what); assert.equal(made.bmp.h, 720, what); assert.ok(made.bmp.px.every((c) => c >>> 24 === 255), `${what} has holes`); };
for (const time of ['day', 'dusk', 'night']) test(`every battle ground by ${time}`, () => { for (const id of Object.keys(content.terrain)) whole(lib.renderField(id, time), `${id} ${time}`); });
test('grounds under a roof, and every picture behind a scene or an ending', () => { for (const id of ['hall', 'sanctum', 'court', 'pit']) whole(lib.renderField(id, 'night'), id); for (const id of ['sky_blue', 'sky_sunset', 'sky_blood', 'throne_room', 'temple_inside', 'harbour', 'road', 'chart']) { assert.ok(lib.hasBackground(id), id); whole(lib.renderBackground(id), id); } });
test('title, camp and a scene for an unknown name', () => { for (const id of ['title', 'camp', 'forest_night', 'something']) whole(lib.renderBackground(id), id); assert.ok(lib.renderLogo().bmp.px.some(Boolean)); });
