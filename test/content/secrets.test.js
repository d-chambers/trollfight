// The hidden extras: what they say, that they stay hidden until looked for, and that they are nothing but talk.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { CARD_BOX, CARD_CLICKS, CARD_WORDS, heard, isLongNight, knock, nameRemark, PORTRAIT_BOX, prodded, prodding, PRODS, RECEIPT_AT, SIGNS, signSpot, spareCard, titleSecrets, LANTERNS, LANTERN, wayside } from '../../src/scenes/secrets.js';

/** A canvas that takes anything and shows nothing. */
const ctx = new Proxy({}, { get: (_, key) => (key === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
const down = (box, button = 0) => ({ type: 'down', button, x: box.x + 3, y: box.y + 3 });
// Letters are drawn on canvases of their own.
globalThis.OffscreenCanvas = class { getContext = () => ctx; };
globalThis.ImageData = class { constructor(w, h) { this.data = new Uint8ClampedArray(w * h * 4); } };
/** What is on screen now, or null. */
const shown = (draw) => {
  heard.text = null;
  draw();
  return heard.text;
};

test('the title charges for knocking from the third knock, and gives a receipt', () => {
  const title = titleSecrets(new Date(2026, 5, 1));
  const said = (time) => shown(() => title.draw(ctx, time));
  const at = (time) => title.late(down({ x: 300, y: 270 }), { time });
  at(0);
  at(0);
  title.late(down({ x: 300, y: 270 }, 2), { time: 0 });
  assert.equal(said(0), null, 'nobody is bothered by two clicks');
  at(0);
  assert.equal(said(1), knock(3));
  assert.equal(said(6), null, 'it goes away by itself');
  for (let i = 4; i <= RECEIPT_AT; i++) at(10);
  assert.equal(said(11), 'receipt');
});

test('turnip lanterns hang out on the longest nights only', () => {
  for (const [month, day, lit] of [[11, 19, false], [11, 20, true], [11, 25, true], [11, 31, true], [0, 1, false], [5, 25, false]]) assert.equal(isLongNight(new Date(2026, month, day)), lit);
  const winter = titleSecrets(new Date(2026, 11, 25));
  LANTERN.forEach((line, i) => {
    winter.late(down(LANTERNS[i]), { time: i });
    assert.equal(shown(() => winter.draw(ctx, i)), line);
  });
  const summer = titleSecrets(new Date(2026, 5, 25));
  summer.late(down(LANTERNS[0]), { time: 0 });
  assert.equal(shown(() => summer.draw(ctx, 0)), null);
});

test('Pell knows some names, however they are typed, and says nothing of others', () => {
  assert.ok(nameRemark(' OSK '));
  assert.equal(nameRemark('The White King'), nameRemark('white  king'));
  for (const name of ['', 'Moss', 'Bramble', 'constructor', 'Oskar']) assert.equal(nameRemark(name), null);
});

test('the spare card turns up after five clicks on one card, and is in no deck', () => {
  const spare = spareCard();
  const said = (time) => shown(() => spare.draw(ctx, time));
  const click = (step, time = 0) => spare.early(down(CARD_BOX), { time }, step);
  for (let i = 1; i < CARD_CLICKS; i++) click(0);
  click(1);
  assert.equal(said(0), null, 'clicks on two cards do not add up');
  for (let i = 1; i < CARD_CLICKS; i++) click(1);
  assert.equal(said(0), `Pell: ${CARD_WORDS[0]}`);
  assert.equal(said(9), null, 'the real card comes back');
  assert.equal(Object.keys(content.cards).length, 22);
  assert.ok(!JSON.stringify(content.cards).includes('Door Handle'));
});

test('a portrait answers the fifth click, but never for the fallen', () => {
  const hodd = { id: 'u1', name: 'Hodd Causey', character: 'hodd', hp: 9 };
  assert.equal(prodded(hodd, PRODS - 1), null);
  assert.match(prodded(hodd, PRODS), /no charge/);
  assert.equal(prodded(hodd, 99), prodded(hodd, PRODS + 2));
  assert.equal(prodded({ ...hodd, hp: 0 }, 99), null);
  for (const character of [undefined, null, 'constructor']) assert.equal(prodded({ id: 'u2', name: 'Reed', character, hp: 1 }, PRODS), 'Reed moves out of reach.');
  const prods = prodding();
  for (let i = 0; i < PRODS; i++) prods.early(down(PORTRAIT_BOX), { time: 0 }, hodd);
  assert.match(shown(() => prods.draw(ctx, 1, hodd)), /no charge/);
  assert.equal(shown(() => prods.draw(ctx, 1, { ...hodd, id: 'u3' })), null, 'the next one along said nothing');
  prods.early(down({ x: 300, y: 300 }), { time: 1 }, hodd);
  assert.equal(shown(() => prods.draw(ctx, 1, hodd)), null);
});

test('signs stand on open ground, clear of roads and places, and turn a line with each click', () => {
  for (const id of ['map1', 'map2', 'map3']) assert.ok(signSpot(content.maps[id]), id);
  for (const id of Object.keys(SIGNS)) {
    const def = content.maps[id];
    if (!def) continue; // a side map that is not in yet
    const spot = signSpot(def);
    assert.ok(spot, id);
    assert.ok(['.', 'f', '_'].includes(def.terrain[spot.y][spot.x]), `${id}: ${def.terrain[spot.y][spot.x]}`);
    assert.equal(def.overlay[spot.y][spot.x], '.', id);
    for (const site of def.sites) assert.ok(Math.hypot(site.x - spot.x, site.y - spot.y) >= 2, `${id}: ${site.id}`);
    const sign = wayside(def);
    const point = { x: spot.x + 0.4, y: spot.y + 0.6 };
    assert.equal(sign.read({ x: spot.x + 1.1, y: spot.y }), null);
    for (const line of [...SIGNS[id].lines, SIGNS[id].lines.at(-1)]) {
      assert.equal(sign.read(point), line);
      assert.equal(shown(() => sign.tell(ctx, point, (at) => at, { x: 0, y: 0, w: 506, h: 336 })), line);
      sign.click(point);
    }
  }
  assert.equal(signSpot(content.maps.finale), null);
  assert.equal(wayside(content.maps.finale).read({ x: 0, y: 0 }), null);
});

test('secrets cannot reach the game: they import nothing but drawing', () => {
  const code = readFileSync(new URL('../../src/scenes/secrets.js', import.meta.url), 'utf8');
  assert.deepEqual([...code.matchAll(/from '([^']+)'/g)].map(([, from]) => from), ['../ui/paint.js', '../ui/text.js', '../ui/theme.js']);
  assert.doesNotMatch(code, /Math\.random|localStorage|session\b|issue\(|seed/);
});
