// A new game, by mouse, from the title to the first map: name, questions, cards, leader, talk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './walk.mjs';

test('a new game goes through every question to the first map', { timeout: 150000 }, async () => {
  const g = await walk({ query: '&seed=11', viewport: { width: 1366, height: 768 } });
  try {
    await g.stop();
    await g.go('new');
    await g.go('start');
    await g.go('skip');
    const asked = [];
    for (let i = 0; i < 6; i++) {
      await g.wait('answer:*');
      const answers = await g.page.evaluate(() => window.__game.targets.filter(({ id }) => id.startsWith('answer:')));
      assert.equal(answers.length, 3);
      assert.ok(answers.every(({ label }) => label.length > 3), 'answers are readable by a tool');
      asked.push(answers.map(({ label }) => label).join());
      await g.go(answers[i % 3].id);
    }
    assert.equal(new Set(asked).size, 6, 'six different questions');
    await g.go('card:4');
    await g.go('continue');
    await g.go('continue');
    await g.talk();
    const { leaderId, units } = await g.state();
    assert.ok(units[leaderId] && Object.keys(units).length >= 5, 'a leader with a squad');
    await g.go('start');
    await g.go('begin');
    await g.talk();
    assert.equal((await g.now()).scene, 'map');
    assert.equal((await g.state()).map.id, 'stage01');
    assert.deepEqual(g.problems, []);
  } finally {
    await g.close();
  }
});
