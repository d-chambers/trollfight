import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { createStorage } from '../../src/core/storage.js';

/** localStorage with a size limit. */
class FakeStorage {
  items = new Map();
  limit = Infinity;
  get length() { return this.items.size; }
  key(index) { return [...this.items.keys()][index] ?? null; }
  getItem(key) { return this.items.get(key) ?? null; }
  removeItem(key) { this.items.delete(key); }
  setItem(key, value) {
    let used = value.length;
    for (const [other, text] of this.items) if (other !== key) used += text.length;
    if (used > this.limit) throw new DOMException('full', 'QuotaExceededError');
    this.items.set(key, value);
  }
}

const MAIN = 'raven.save.1';
const BACKUP = 'raven.backup.1';
const options = { version: 1 };
let backend;
let storage;
const save = (data, version = 1) => storage.save('1', { version, data, meta: { gold: data.gold } });

beforeEach(() => {
  mock.method(console, 'warn', () => {});
  backend = new FakeStorage();
  storage = createStorage(backend);
});

test('round trip', () => {
  assert.deepEqual(save({ gold: 5, name: 'Üna\n"x"' }), { ok: true });
  const { savedAt, ...loaded } = storage.load('1', options);
  assert.ok(savedAt > 0);
  assert.deepEqual(loaded, { ok: true, data: { gold: 5, name: 'Üna\n"x"' }, start: null, meta: { gold: 5 } });
  assert.deepEqual(storage.load('2', options), { ok: false, reason: 'empty' });
});

test('any damage to the newest save falls back to the previous one', () => {
  for (const damage of [
    (text) => text.slice(0, -4),
    (text) => text.replace('"gold":2}', '"gold":9}'),
    (text) => text.replace('"meta":{"gold":2}', '"meta":{"gold":9}'),
    () => 'nonsense',
    () => '',
  ]) {
    save({ gold: 1 });
    save({ gold: 2 });
    const damaged = damage(backend.getItem(MAIN));
    assert.notEqual(damaged, backend.getItem(MAIN));
    backend.setItem(MAIN, damaged);
    const loaded = storage.load('1', options);
    assert.equal(loaded.recovered, true);
    assert.equal(loaded.data.gold, 1);
    storage.remove('1');
  }
});

test('a damaged save never replaces a good backup', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'nonsense');
  save({ gold: 3 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.load('1', options).data.gold, 1);
});

test('two damaged copies are reported and kept', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'x');
  backend.setItem(BACKUP, 'y');
  assert.deepEqual(storage.load('1', options), { ok: false, reason: 'corrupt' });
  assert.deepEqual([backend.getItem(MAIN), backend.getItem(BACKUP)], ['x', 'y']);
  assert.equal(storage.list()[0].ok, false);
});

test('a save that fails validation falls back too', () => {
  save({ gold: 1 });
  save({ gold: -2 });
  const validate = (data) => (data.gold < 0 ? ['negative gold'] : []);
  assert.equal(storage.load('1', { version: 1, validate }).data.gold, 1);
});

test('recovering keeps the good copy through the next save', () => {
  const strict = { version: 1, validate: (data) => (data.gold < 0 ? ['negative gold'] : []) };
  save({ gold: 1 });
  save({ gold: -2 });
  assert.equal(storage.load('1', strict).recovered, true);
  save({ gold: 3 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.load('1', strict).data.gold, 1);
});

test('old saves migrate one version at a time; newer ones are refused', () => {
  save({ gold: 1 });
  const migrations = { 1: (d) => ({ ...d, silver: 2 }), 2: (d) => ({ ...d, total: d.gold + d.silver }) };
  assert.deepEqual(storage.load('1', { version: 3, migrations }).data, { gold: 1, silver: 2, total: 3 });
  assert.deepEqual(storage.load('1', { version: 3 }), { ok: false, reason: 'corrupt' });
  save({ gold: 1 }, 5);
  assert.deepEqual(storage.load('1', options), { ok: false, reason: 'too_new' });
});

test('full storage gives up the backup first, then keeps the old save', () => {
  save({ gold: 1 });
  backend.limit = backend.getItem(MAIN).length + 20; // the tab's mark, and a longer checksum
  assert.deepEqual(save({ gold: 2 }), { ok: true });
  assert.equal(storage.load('1', options).data.gold, 2);
  assert.deepEqual(save({ gold: 3, extra: 'x'.repeat(500) }), { ok: false, reason: 'full' });
  assert.equal(storage.load('1', options).data.gold, 2);
});

test('a bigger save takes the room of its backup', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.limit = 2 * backend.getItem(MAIN).length + 30;
  assert.deepEqual(save({ gold: 3, extra: 'x'.repeat(50) }), { ok: true });
  assert.equal(storage.load('1', options).data.gold, 3);
});

test('a failed save never costs the last good copy', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'nonsense');
  backend.limit = 0;
  assert.equal(save({ gold: 3 }).reason, 'full');
  assert.equal(storage.load('1', options).data.gold, 1);
});

test('the start of the map is kept with the game, and migrated with it', () => {
  storage.save('1', { version: 1, data: { gold: 9 }, start: { gold: 1 }, meta: {} });
  assert.deepEqual(storage.load('1', options).start, { gold: 1 });
  const migrations = { 1: (d) => ({ ...d, silver: 2 }) };
  assert.deepEqual(storage.load('1', { version: 2, migrations }).start, { gold: 1, silver: 2 });
  const picky = { version: 1, validate: (data) => (data.gold === 1 ? ['one'] : []) };
  const loaded = storage.load('1', picky);
  assert.deepEqual([loaded.ok, loaded.start], [true, null], 'a bad start does not spoil the game');
});

test('reading changes nothing, loading repairs', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.read('1', options).recovered, true);
  assert.equal(backend.getItem(MAIN), 'nonsense');
  storage.load('1', options);
  assert.equal(backend.getItem(MAIN), backend.getItem(BACKUP));
});

test('only the tab that claimed last can save', () => {
  const other = createStorage(backend);
  storage.claim();
  assert.equal(save({ gold: 1 }).ok, true);
  other.claim();
  assert.deepEqual([storage.owned, other.owned], [false, true]);
  assert.deepEqual(save({ gold: 2 }), { ok: false, reason: 'elsewhere' });
  assert.equal(other.load('1', options).data.gold, 1);
  storage.claim();
  assert.equal(save({ gold: 3 }).ok, true);
  assert.equal(other.save('1', { version: 1, data: {}, meta: {} }).reason, 'elsewhere');
  assert.deepEqual(storage.list().map(({ slot }) => slot), ['1']);
});

test('a full store still changes hands', () => {
  for (let i = 0; i < 50; i++) {
    const other = createStorage(backend);
    storage.claim();
    backend.limit = 0;
    for (const [key, value] of backend.items) backend.limit += key === 'x' ? 0 : value.length;
    other.claim();
    assert.deepEqual([storage.owned, other.owned], [false, true]);
    backend.limit = Infinity;
  }
});

test('without room to say which tab plays, no tab saves until there is some', () => {
  const other = createStorage(backend);
  const theirs = () => other.save('1', { version: 1, data: { gold: 7 }, meta: {} });
  backend.setItem('x', 'x'.repeat(100));
  backend.limit = 100;
  storage.claim();
  other.claim();
  assert.deepEqual([save({ gold: 2 }), theirs()], [{ ok: false, reason: 'full' }, { ok: false, reason: 'full' }]);
  backend.limit = Infinity;
  assert.equal(save({ gold: 3 }).ok, true);
  assert.equal(theirs().reason, 'elsewhere');
});

test('a save that would not load never costs a usable backup', () => {
  const strict = { version: 1, validate: (data) => (data.gold < 0 ? ['negative gold'] : []) };
  const put = (data) => storage.save('1', { ...strict, data, meta: {} });
  put({ gold: 1 });
  put({ gold: -2 });
  const { limit } = backend;
  backend.limit = 0; // the repair after loading fails
  assert.equal(storage.load('1', strict).recovered, true);
  assert.equal(put({ gold: 3 }).reason, 'full');
  assert.equal(storage.load('1', strict).data.gold, 1);
  backend.limit = limit;
  put({ gold: 4 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.load('1', strict).data.gold, 1);
});

test('storage that becomes blocked is reported and never throws', () => {
  storage.claim();
  save({ gold: 1 });
  assert.equal(storage.available, true);
  const deny = () => { throw new DOMException('denied', 'SecurityError'); };
  const { getItem, setItem, removeItem, key } = FakeStorage.prototype;
  Object.assign(backend, { getItem: deny, setItem: deny, removeItem: deny, key: deny });
  storage.claim();
  assert.equal(storage.available, false);
  assert.equal(save({ gold: 2 }).reason, 'unavailable');
  assert.equal(storage.load('1', options).reason, 'unavailable');
  assert.deepEqual(storage.list(), []);
  assert.equal(storage.owned, true, 'no other tab is to blame');
  storage.remove('1');
  storage.saveSettings({});
  assert.deepEqual(storage.loadSettings({ a: 1 }), { a: 1 });
  // Only writing is refused: the good copies stay.
  Object.assign(backend, { getItem, removeItem, key });
  assert.equal(save({ gold: 2 }).reason, 'unavailable');
  Object.assign(backend, { setItem });
  assert.equal(storage.load('1', options).data.gold, 1);
  assert.equal(save({ gold: 3 }).ok, true);
});

test('list shows each slot once, newest first', () => {
  const now = mock.method(Date, 'now', () => 100);
  save({ gold: 1 });
  save({ gold: 2 });
  now.mock.mockImplementation(() => 200);
  storage.save('auto', { version: 1, data: {}, meta: { gold: 7 } });
  now.mock.restore();
  storage.saveSettings({ music: 1 });
  assert.deepEqual(storage.list(), [
    { slot: 'auto', ok: true, meta: { gold: 7 }, savedAt: 200 },
    { slot: '1', ok: true, meta: { gold: 2 }, savedAt: 100 },
  ]);
});

test('settings ignore unknown keys, wrong types and damage', () => {
  const defaults = { music: 0.5, tips: true };
  storage.saveSettings({ music: 'loud', tips: false, junk: 1 });
  assert.deepEqual(storage.loadSettings(defaults), { music: 0.5, tips: false });
  for (const text of ['{', 'null', '3']) {
    backend.setItem('raven.settings', text);
    assert.deepEqual(storage.loadSettings(defaults), defaults);
  }
});

test('blocked storage never throws', () => {
  const blocked = createStorage(null);
  assert.deepEqual(blocked.save('1', { version: 1, data: {}, meta: {} }), { ok: false, reason: 'unavailable' });
  assert.deepEqual(blocked.load('1', options), { ok: false, reason: 'empty' });
  assert.deepEqual(blocked.list(), []);
  blocked.claim();
  assert.equal(blocked.owned, true);
  blocked.remove('1');
  blocked.saveSettings({});
  assert.deepEqual(blocked.loadSettings({ a: 1 }), { a: 1 });
});

test('a save file opens in another browser, and a damaged or foreign one does not', () => {
  const other = createStorage(new FakeStorage());
  const packed = storage.pack({ version: 1, data: { gold: 7 }, start: { gold: 1 }, meta: {}, savedAt: 5 });
  assert.deepEqual(other.unpack(packed, options), { ok: true, data: { gold: 7 }, start: { gold: 1 }, meta: {}, savedAt: 5 });
  for (const text of ['', '{}', '{"game":"pigeon-city"}', packed.replace('7', '8')]) assert.deepEqual(other.unpack(text, options), { ok: false, reason: 'corrupt' });
  assert.equal(other.unpack(storage.pack({ version: 2, data: {}, meta: {} }), options).reason, 'too_new');
});
