// Every image the game can ask for exists and has something in it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../../src/art/library.js';
import { ANIMS } from '../../src/art/rig.js';
import { tileEdges } from '../../src/art/tiles.js';
import { content } from '../../src/data/index.js';
import { people } from '../../src/data/story/index.js';

const palettes = ['hearth', 'parade'];
const filled = (frame, what, least = 20) => {
  assert.ok(frame, `${what} is missing`);
  const { bmp, ax, ay } = frame;
  assert.ok(Number.isFinite(ax) && Number.isFinite(ay), `${what} has no anchor`);
  assert.ok(bmp.px.reduce((n, p) => n + (p !== 0), 0) >= least, `${what} is nearly empty`);
};

for (const id of Object.keys(content.classes)) {
  test(`class ${id}`, () => {
    for (const palette of palettes) {
      filled(lib.renderPortrait(id, { palette }), `portrait of ${id}`, 1000);
      for (const size of ['battle', 'map']) for (const facing of ['left', 'right']) filled(lib.renderSprite(id, { palette, size, facing }), `${palette} ${size} ${id}`, 100);
      for (const [anim, { frames }] of Object.entries(ANIMS)) for (let frame = 0; frame < frames; frame++) filled(lib.renderSprite(id, { palette, anim, frame }), `${id} ${anim} ${frame}`, 100);
    }
  });
}
test('a figure on the ground is not cut off by its frame', () => {
  for (const id of Object.keys(content.classes)) for (const anim of ['idle', 'dead']) {
    const { bmp } = lib.renderSprite(id, { anim }), { w, h, px } = bmp;
    for (let y = 0; y < h; y++) assert.ok(!px[y * w] && !px[y * w + w - 1], `${id} ${anim} touches a side`);
    for (let x = 0; x < w; x++) assert.ok(!px[x] && !px[(h - 1) * w + x], `${id} ${anim} touches the top or bottom`);
  }
});
test('every terrain in every theme', () => {
  for (const id of Object.keys(content.terrain)) for (const theme of lib.catalogue().themes) for (const mask of [0, 5, 10, 15, 255]) filled(lib.renderTile(id, { theme, mask }), `${theme} ${id}`);
  for (const map of Object.values(content.maps)) assert.ok(lib.catalogue().themes.includes(map.theme), `theme ${map.theme}`);
});
test('water, shallows and marsh share a bank, and grass does not join them', () => {
  assert.deepEqual(tileEdges('water', (dx) => (dx > 0 ? 'marsh' : 'water')), { mask: 15, same: 13 });
  assert.equal(tileEdges('water', (dx) => (dx > 0 ? 'plain' : 'water')).mask, 13);
  assert.equal(tileEdges('water', (dx, dy) => (dx === 1 && dy === -1 ? 'plain' : 'water')).mask, 15 | 16);
});
test('items, elements, statuses and interface icons', () => {
  const statuses = ['poison', 'sleep', 'stun', 'charm', 'weaken', 'shielded', 'inspired'], elements = ['physical', 'fire', 'frost', 'storm', 'earth', 'light', 'dark'];
  for (const id of [...Object.keys(content.items), ...statuses, ...elements, ...lib.catalogue().icons]) filled(lib.renderIcon(id), `icon ${id}`, 10);
});
test('cards', () => {
  assert.equal(Object.keys(content.cards).length, 22);
  for (const id of Object.keys(content.cards)) filled(lib.renderIcon(id), `card ${id}`, 3000);
});
test('portraits of everyone who speaks, in every mood', () => {
  for (const id of Object.keys(people)) for (const mood of ['neutral', 'alarmed', 'grim', 'pale']) filled(lib.renderPortrait(id, { mood }), `${mood} ${id}`, 1000);
});
test('backgrounds fill the screen', () => {
  const text = JSON.stringify(content), named = [...text.matchAll(/"(?:background|backdrop)":"(\w+)"/g)].map((m) => m[1]);
  assert.ok(named.length > 20);
  for (const id of new Set([...named, ...lib.catalogue().backgrounds])) filled(lib.renderBackground(id), `background ${id}`, 640 * 360);
});
test('effects used by actions, on every frame', () => {
  for (const id of new Set([...Object.values(content.actions).map((a) => a.fx).filter(Boolean), ...lib.catalogue().effects])) for (let frame = 0; frame < lib.animOf(id).frames; frame++) filled(lib.renderEffect(id, frame), `${id} ${frame}`, 3);
});
test('an unknown id gives nothing', () => {
  for (const fn of [lib.renderSprite, lib.renderTile, lib.renderIcon, lib.renderPortrait, lib.renderBackground]) assert.equal(fn('nobody'), null);
});

test('every piece of scenery has a picture, and none lands on a road, a site or the wrong ground', () => {
  for (const id of lib.catalogue().scenery) assert.ok(lib.renderScenery(id).bmp.px.some((c) => c >>> 24), id);
  const idAt = (x, y) => (x < 0 || y < 0 || x > 39 || y > 29 ? undefined : x < 12 ? 'forest' : x < 24 ? 'hill' : 'plain'), busy = (x, y) => y === 14 || x === 30;
  for (const theme of ['marsh', 'hills', 'snow']) {
    const plan = lib.planScenery({ theme, width: 40, height: 30, idAt, busy });
    assert.ok(plan.length > 20, theme); assert.deepEqual(plan, lib.planScenery({ theme, width: 40, height: 30, idAt, busy }));
    for (const { id, x, y } of plan) { const foot = Math.floor(y / 16); assert.ok(!busy(Math.floor(x / 16), foot) && !busy(Math.floor(x / 16) - 1, foot), `${theme} ${id}`); }
  }
});

test('a side map has scenery of its own, off its roads', () => {
  const ground = { drowned: ['water', 'shallows', 'marsh', 'plain'], fair: ['plain', 'stone', 'plain', 'farm'], quarry: ['snow', 'stone', 'snow', 'mountain'] };
  const own = { drowned: ['sunk_roof', 'ferry', 'chain_posts'], fair: ['fair_tent', 'fair_stall', 'lantern_rope'], quarry: ['headstones', 'cut_blocks', 'quarry_crane'] }, busy = (x, y) => y === 14;
  for (const [theme, ids] of Object.entries(ground)) {
    const plan = lib.planScenery({ theme, width: 40, height: 30, idAt: (x, y) => (x < 0 || y < 0 || x > 39 || y > 29 ? undefined : ids[Math.floor(x / 10)]), busy });
    for (const id of own[theme]) assert.ok(plan.some((q) => q.id === id), `${theme} ${id}`);
    for (const { id, y } of plan) assert.notEqual(Math.floor(y / 16), 14, `${theme} ${id}`);
  }
});

test('held frames share a drawing and the blow lands at 0.3 seconds', () => {
  assert.equal(lib.spriteFrame('attack', 1), lib.spriteFrame('attack', 2));
  const { fps } = lib.animOf('bridgehand', 'attack'), at = Math.round(0.3 * fps);
  assert.notEqual(lib.spriteFrame('attack', at), lib.spriteFrame('attack', at - 2));
  assert.equal(lib.spriteFrame('dead'), 3);
});

test('the Standing Court is built from its terrain, and its crowd keeps off the road', () => {
  const def = content.maps.finale, id = Object.fromEntries(Object.values(content.terrain).map((t) => [t.char, t.id])), idAt = (x, y) => id[def.terrain[y]?.[x]], busy = (x, y) => (def.overlay[y]?.[x] ?? '.') !== '.';
  const plan = lib.planScenery({ theme: def.theme, width: def.width, height: def.height, idAt, busy }), count = (name) => plan.filter((q) => q.id === `court_${name}`).length;
  assert.deepEqual([count('corner'), count('gate'), count('column')], [4, 2, 6]);
  const crowd = plan.filter((q) => q.id.startsWith('court_people')); assert.ok(crowd.length > 8);
  for (const { id: name, x, y } of crowd) { assert.ok(lib.renderScenery(name)); for (const dx of [-20, 0, 20]) assert.ok(!busy(Math.floor((x + dx) / 16), Math.floor(y / 16))); }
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
