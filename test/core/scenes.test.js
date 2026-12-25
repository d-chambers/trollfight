import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSceneManager } from '../../src/core/scenes.js';

function scene(name, log, extra = {}) {
  const note = (what) => (value) => log.push(value === undefined ? `${name}.${what}` : `${name}.${what}:${value}`);
  return {
    name,
    enter: note('enter'),
    exit: note('exit'),
    covered: note('covered'),
    uncovered: note('uncovered'),
    update: () => log.push(`${name}.update`),
    draw: () => log.push(`${name}.draw`),
    ...extra,
  };
}

test('push, pop and replace call the right hooks in order', () => {
  const log = [];
  const scenes = createSceneManager();
  scenes.replace(scene('map', log), 1);
  scenes.push(scene('menu', log), 2);
  assert.deepEqual(scenes.names, ['map', 'menu']);
  scenes.pop('done');
  scenes.push(scene('menu', log));
  scenes.replace(scene('title', log));
  assert.deepEqual(log, [
    'map.enter:1', 'map.covered', 'menu.enter:2', 'menu.exit', 'map.uncovered:done',
    'map.covered', 'menu.enter', 'menu.exit', 'map.exit', 'title.enter',
  ]);
});

test('all scenes draw, only the top one updates', () => {
  const log = [];
  const scenes = createSceneManager();
  scenes.replace(scene('map', log));
  scenes.push(scene('menu', log));
  log.length = 0;
  scenes.update(1 / 60, []);
  scenes.draw(null);
  assert.deepEqual(log, ['menu.update', 'map.draw', 'menu.draw']);
});

test('input after a scene change goes to the new top scene', () => {
  const log = [];
  const scenes = createSceneManager();
  const menu = scene('menu', log, { onInput: (event) => log.push(`menu:${event.key}`) });
  scenes.replace(scene('map', log, { onInput: () => scenes.push(menu) }));
  log.length = 0;
  scenes.update(1 / 60, [{ key: 'a' }, { key: 'b' }]);
  assert.deepEqual(log, ['map.covered', 'menu.enter', 'menu:b', 'menu.update']);
});

test('the last scene cannot be popped', () => {
  const scenes = createSceneManager();
  scenes.replace({ name: 'title' });
  assert.throws(() => scenes.pop(), /last scene/);
  assert.equal(scenes.top.name, 'title');
});
