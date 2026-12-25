// Full-screen pictures. They are slow to draw, so they have a file of their own that runs beside the others.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { content } from '../../src/data/index.js';

test('backgrounds fill the screen', () => {
  const text = JSON.stringify(content), named = [...text.matchAll(/"(?:background|backdrop)":"(\w+)"/g)].map((m) => m[1]);
  assert.ok(named.length > 20);
  for (const id of new Set([...named, ...lib.catalogue().backgrounds])) assert.ok(lib.renderBackground(id)?.bmp.px.every((p) => p >>> 24), `background ${id}`);
});

test('story pictures of what has changed differ from the place before it changed', () => {
  const pairs = [['schoolhouse', 'schoolhouse_empty'], ['schoolhouse', 'schoolhouse_back_room'], ['bridge_night', 'bridge_parade'], ['bridge_parade', 'bridge_crown'], ['roadside_fallen', 'roadside_grumma'], ['camp_hills', 'camp_dob'], ['camp_dob', 'camp_dob_called'], ['halt_gate', 'halt_gate_open'], ['standing_court', 'court_roll'], ['standing_court', 'court_fallen'], ['standing_court', 'court_prim'], ['standing_court', 'standing_court_class'], ['court_fallen', 'court_fallen_last'], ['court_crown', 'court_crown_winter'], ['court_last_night', 'court_empty_dawn'], ['rook_snow', 'rook_coat'], ['causeway_row', 'causeway_called'], ['bridge_reeds', 'bridge_watch'], ['empty_bridges', 'bridge_eleven'], ['hill_grave', 'hill_grave_plain'], ['schoolhouse', 'schoolhouse_after'], ['standing_court', 'court_prim_hall'], ['night_fair', 'night_fair_broken'], ['quarry', 'quarry_night']];
  for (const [before, after] of pairs) {
    const [a, b] = [before, after].map((id) => lib.renderBackground(id)?.bmp.px);
    assert.ok(a && b, `${before} and ${after} are drawn`);
    let changed = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) changed++;
    assert.ok(changed > 300, `${after} shows a change from ${before}`);
  }
});
