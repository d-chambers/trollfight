// Plays the real game the way a person does, with the mouse, but on a clock that runs as fast as the machine allows.
import assert from 'node:assert/strict';
import { openGame } from './harness.mjs';

/** Opens the game with its loop stopped. Time passes only in `frames` and in the helpers below. */
export async function walk(options) {
  const game = await openGame(options);
  const { page } = game;
  const see = (wanted) => page.evaluate((id) => window.__game.targets.find((one) => (id.endsWith('*') ? one.id.startsWith(id.slice(0, -1)) : one.id === id) && one.enabled)?.id ?? null, wanted);
  const now = () => page.evaluate(() => ({ scene: window.__game.scene, scenes: window.__game.scenes, activity: window.__game.activity, view: window.__game.view }));
  const g = {
    ...game, see, now,
    state: () => page.evaluate(() => window.__game.state),
    stop: () => page.evaluate(() => window.__game.setLoop(false)),
    frames: (n = 2) => page.evaluate((count) => window.__game.runFrames(count), n),
    /** Waits for something to be clickable, letting pictures load and time pass. `id*` takes the first that begins so. */
    async wait(id, tries = 600) {
      for (let i = 0; i < tries; i++) {
        const found = await see(id);
        if (found) return found;
        await g.frames(2);
        await page.waitForTimeout(i > 20 ? 20 : 2);
      }
      const { scenes } = await now();
      const reason = await page.evaluate((wanted) => window.__game.targets.find((one) => one.id === wanted)?.reason, id);
      throw new Error(`Nothing to click called "${id}" in ${scenes.join(' > ')}${reason ? `: ${reason}` : ''}`);
    },
    async go(id) {
      const found = await g.wait(id);
      await game.click(found);
      await g.frames(3);
      return found;
    },
    async press(key) {
      await page.keyboard.press(key);
      await g.frames(3);
    },
    /** Clicks through talk, taking the first answer to anything asked. */
    async talk() {
      for (let i = 0; i < 200 && (await now()).scene === 'story'; i++) {
        const id = await see('answer:*') ?? await see('skip');
        if (id) await game.click(id);
        await g.frames(4);
      }
      assert.notEqual((await now()).scene, 'story', 'the talk comes to an end');
    },
    /** From the title to the first stage's map. `answers` are letters, one a question. */
    async newGame(answers = 'aaaaaa', card = 4) {
      await g.go('new');
      await g.go('start');
      await g.go('skip');
      for (const letter of answers) {
        await g.wait('answer:*');
        const ids = await page.evaluate(() => window.__game.targets.filter(({ id }) => id.startsWith('answer:')).map(({ id }) => id));
        await g.go(ids['abc'.indexOf(letter)]);
      }
      await g.go(`card:${card}`);
      await g.go('continue');
      await g.go('continue');
      await g.talk();
      await g.go('start');
      await g.go('begin');
      await g.talk();
    },
    async trial() {
      await g.go('trial');
      await g.go('start');
      await g.go('start');
      await g.go('begin');
      await g.talk();
    },
    /** Clicks a point of the map, in tiles, having brought it into view with the overview. */
    async ground(x, y, button = 'left') {
      const at = () => page.evaluate(async ([mx, my]) => {
        const { project, TILE } = await import(new URL('src/art/index.js', document.baseURI).href);
        const p = project(window.__game.view.camera, mx * TILE, my * TILE);
        const under = window.__game.targets.some((one) => !one.id.startsWith('site:') && p.x > one.x - 4 && p.x < one.x + one.w + 4 && p.y > one.y - 4 && p.y < one.y + one.h + 4);
        return { ...window.__game.toPage(p.x, p.y), clear: !under && p.x > 20 && p.x < 500 && p.y > 40 && p.y < 320 };
      }, [x, y]);
      let point = await at();
      if (!point.clear) {
        const spot = await page.evaluate(async ([mx, my]) => {
          const map = window.__game.targets.find(({ id }) => id === 'overview');
          const { content } = await import(new URL('src/data/index.js', document.baseURI).href);
          const { width, height } = content.maps[window.__game.state.map.id];
          return window.__game.toPage(map.x + (mx / width) * map.w, map.y + (my / height) * map.h);
        }, [x, y]);
        await page.mouse.click(spot.x, spot.y);
        await g.frames(60);
        point = await at();
        assert.ok(point.clear, `the ground at ${x}, ${y} can be clicked`);
      }
      await page.mouse.click(point.x, point.y, { button });
      await g.frames(3);
    },
    /** Sends a squad to a point, in tiles. */
    async march(squadId, x, y) {
      await g.go(`squad:${squadId}`);
      await g.go('march');
      await g.ground(x, y);
    },
    /**
     * Lets the map run, clicking away what comes up, until `done(now)` says so. Battles are played by `fight`, or skipped.
     * @returns {Promise<{battles: number, freed: number}>}
     */
    async until(done, { fight = null, frames = 20000 } = {}) {
      const seen = { battles: 0, freed: 0 };
      for (let ran = 0; ran < frames;) {
        const it = await now();
        if (await done(it, seen)) return seen;
        if (it.scene === 'story') await g.talk();
        else if (it.scene === 'battle') {
          if (fight) await fight(seen.battles);
          if ((await now()).scene === 'battle' && await see('skip')) await game.click('skip');
          await g.frames(4);
        } else if (it.scene === 'result') {
          seen.battles++;
          await g.go('continue');
        } else if (it.scene === 'freed') {
          seen.freed++;
          await g.go('continue');
        } else if (it.scene === 'accounts') await g.go('continue');
        else if (it.scene === 'map') {
          if (it.view.paused || it.view.holding) await g.press('Space');
          await g.frames(30);
          ran += 30;
        } else throw new Error(`Stuck in ${it.scenes.join(' > ')}`);
      }
      throw new Error('It never came to that');
    },
  };
  return g;
}
