// Plays the real interface: every action is a mouse click or key press on something the scene offers.
// The loop is stopped and frames are run by hand, so tests are quick and repeatable.
import { mkdirSync } from 'node:fs';
import { createStorage } from '../../src/core/storage.js';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { openGame } from './harness.mjs';

/** The localStorage entries of a game saved in a slot, made by the game's own code. */
export function saved(slot, game, start = null) {
  const items = new Map();
  const storage = createStorage({
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  });
  const result = storage.save(slot, { version: sim.SAVE_VERSION, data: game, start, meta: { leaderName: game.leaderName, mapId: game.map?.id ?? null, day: 1, reputation: 50, activity: sim.activity(game) } });
  if (!result.ok) throw new Error(result.reason);
  items.delete('trollfight.tab'); // the saves only, not who made them
  return [...items];
}

/** Take the first choice not taken yet until nobody is talking. Some scenes let you ask the same thing for ever. */
export function talkThrough(game) {
  const taken = new Set();
  while (sim.activity(game) === 'dialogue') {
    const { choices } = sim.dialogueView(content, game);
    const choiceId = (choices.find((choice) => !taken.has(choice.id)) ?? choices.at(-1))?.id;
    taken.add(choiceId);
    const result = sim.issue(content, game, choiceId ? { type: 'dialogueChoose', choiceId } : { type: 'dialogueNext' });
    if (!result.ok) throw new Error(result.reason);
  }
  return game;
}
/** A game led to its first camp without anyone at the keyboard. */
export const gameInCamp = (seed = 7) => talkThrough(sim.createGame(content, { seed, leaderName: 'Moss', answers: content.story.questionnaire.map((question) => question.answers[0].id) }));

/** A map with these squads sent out, each to a point, or left at the base when it is null. */
export function gameOnMap(orders, { ticks = 0, seed = 7, mapId = 'map1' } = {}) {
  const game = gameInCamp(seed);
  const issue = (command) => {
    const result = sim.issue(content, game, command);
    if (!result.ok) throw new Error(`${command.type}: ${result.reason}`);
    talkThrough(game);
  };
  issue({ type: 'startMap', mapId });
  const base = content.maps[mapId].sites.find((site) => site.type === 'base' && site.owner === 'player').id;
  const squads = Object.keys(game.squads);
  orders.forEach((to, i) => {
    issue({ type: 'deploy', squadId: squads[i], siteId: base });
    if (to) issue({ type: 'move', squadId: squads[i], to });
  });
  for (let i = 0; i < ticks && sim.activity(game) !== 'victory'; i++) {
    sim.step(content, game);
    talkThrough(game);
  }
  return game;
}

/**
 * @param {{query?: string, viewport?: {width: number, height: number}, settings?: object, game?: object, stored?: [string, string][], profile?: string}} [options]
 *   game: a state to load from the first save slot before the test begins
 *   stored: what the browser's storage holds at the start
 */
export async function startPlayer({ query = '&seed=7', viewport, settings, game: state, stored = [], profile } = {}) {
  const game = await openGame({ query, profile, ...(viewport && { viewport }) });
  const { page } = game;
  if (settings || state || stored.length) {
    const items = [...stored, ...(state ? saved('1', state) : []), ...(settings ? [['trollfight.settings', JSON.stringify(settings)]] : [])];
    await page.evaluate((entries) => entries.forEach(([key, value]) => localStorage.setItem(key, value)), items);
    await page.reload();
    await page.waitForFunction(() => window.__game?.scene);
  }
  await page.evaluate(() => window.__game.setLoop(false));

  const player = {
    ...game,
    frames: (count = 1) => page.evaluate((n) => window.__game.runFrames(n), count),
    look: () => page.evaluate(() => {
      const { scene, scenes, view, activity, targets } = window.__game;
      return { scene, scenes, view, activity, targets };
    }),
    state: () => page.evaluate(() => window.__game.state),
    async clickAt(x, y, options) {
      const point = await page.evaluate(([px, py]) => window.__game.toPage(px, py), [x, y]);
      await page.mouse.move(point.x, point.y);
      await player.frames(1);
      await page.mouse.down(options);
      await page.mouse.up(options);
      await player.frames(1);
    },
    /** Click a widget by id. Fails when it is missing or disabled. */
    async click(id) {
      const { scene, targets } = await player.look();
      const target = targets.find((t) => t.id === id);
      if (!target) throw new Error(`No "${id}" in ${scene}. There is: ${targets.map((t) => t.id).join(' ')}`);
      if (!target.enabled) throw new Error(`"${id}" in ${scene} is disabled: ${target.reason}`);
      await player.clickAt(target.x + target.w / 2, target.y + target.h / 2);
    },
    async press(code, frames = 1) {
      await page.keyboard.press(code);
      await player.frames(frames);
    },
    async drag(from, to) {
      const { targets } = await player.look();
      const middle = (id) => {
        const t = targets.find((entry) => entry.id === id);
        if (!t) throw new Error(`No "${id}" to drag. There is: ${targets.map((entry) => entry.id).join(' ')}`);
        return [t.x + t.w / 2, t.y + t.h / 2];
      };
      const [a, b] = await page.evaluate(([p, q]) => [window.__game.toPage(...p), window.__game.toPage(...q)], [middle(from), middle(to)]);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await player.frames(1);
      await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2);
      await player.frames(1);
      await page.mouse.move(b.x, b.y);
      await player.frames(1);
      await page.mouse.up();
      await player.frames(1);
    },
    /** Run frames until `test(look)` holds. */
    async until(test, { tries = 400, frames = 10, what = String(test) } = {}) {
      for (let i = 0; i < tries; i++) {
        const now = await player.look();
        if (test(now)) return now;
        await player.frames(frames);
      }
      const { scenes, activity, view } = await player.look();
      throw new Error(`Never happened: ${what}. In ${scenes} (${activity}): ${JSON.stringify(view)}`);
    },
    /** Read a story scene to its end with clicks, taking the first choice not taken yet, or one named. */
    async read(choices = []) {
      const taken = new Set();
      for (let i = 0; i < 400; i++) {
        const { scene, view, targets } = await player.look();
        if (scene !== 'dialogue') return;
        const offered = targets.filter((t) => t.id.startsWith('choice:'));
        if (offered.length) {
          const { id } = offered.find((t) => choices.includes(t.id.slice(7))) ?? offered.find((t) => !taken.has(t.id)) ?? offered.at(-1);
          taken.add(id);
          await player.click(id);
        }
        else await player.clickAt(320, view.typed ? 300 : 250);
      }
      throw new Error('The story never ended');
    },
    /** From the title to camp. */
    async newGame({ name = 'Moss', skip = true } = {}) {
      await player.click('new');
      if ((await player.look()).scene === 'confirm') await player.click('yes');
      await player.frames(5);
      await page.keyboard.type(name);
      await player.frames(1);
      await player.press('Enter', 5);
      await player.story(skip);
      for (let i = 0; i < 6; i++) {
        await player.until(({ targets }) => targets.some((t) => t.id.startsWith('choice:')), { what: 'answers to choose from' });
        const { targets } = await player.look();
        await player.click(targets.filter((t) => t.id.startsWith('choice:'))[i % 4].id);
      }
      await player.click('begin');
      await player.story(skip);
      await player.until(({ scene }) => scene === 'camp', { what: 'camp' });
    },
    /** Get through whatever story is showing. */
    async story(skip = true) {
      for (let i = 0; i < 30; i++) {
        await player.frames(2);
        const { scene, targets } = await player.look();
        if (scene !== 'dialogue') return;
        if (skip && targets.some((t) => t.id === 'skip')) {
          await player.click('skip');
          if ((await player.look()).scene === 'confirm') await player.click('yes');
        } else await player.read();
      }
    },
    /** Send a squad out from the base, then point it at a place. */
    async sendOut(squadId, siteId) {
      await player.click('deploy');
      if (squadId) await player.click(`choose:${squadId}`);
      await player.click('send');
      await player.until(({ scene }) => scene === 'map', { what: 'the map after deploying' });
      await player.frames(40);
      await player.click(`site:${siteId}`);
    },
    /** Let map time run, waving on notices and stories, until the scene is `wanted`. */
    async marchTo(wanted, { tries = 600, frames = 20 } = {}) {
      for (let i = 0; i < tries; i++) {
        const { scene, targets, view } = await player.look();
        if (scene === wanted) return;
        if (scene === 'dialogue') await player.story();
        else if (scene === 'battle') await player.fight();
        else if (scene === 'liberation') {
          await player.takeCard();
        } else if (scene === 'giveUp') await player.click('later');
        else if (scene === 'map' && targets.some((t) => t.id === 'continue')) await player.click('continue');
        else if (scene === 'map' && view.paused) await player.click('pause');
        await player.frames(frames);
      }
      const { scenes, activity } = await player.look();
      throw new Error(`Never reached ${wanted}. In ${scenes} (${activity})`);
    },
    /** Let map time run until the controls of a battle can be used. */
    async marchToBattle() {
      await player.marchTo('battle');
      await player.until(({ scene, targets }) => scene === 'battle' && targets.some((t) => t.id === 'cards'), { frames: 2, what: 'the controls' });
    },
    /** Ask for the cards in a battle. They come once what has been decided has been seen. */
    async openCards() {
      await player.press('KeyC');
      return player.until(({ view, scene }) => scene !== 'battle' || view.hand !== null, { frames: 1, what: 'the cards' });
    },
    /** At a freed town: turn every card there is, and go on. */
    async takeCard() {
      while ((await player.look()).scene === 'liberation') {
        if ((await player.look()).targets.some((t) => t.id === 'draw')) await player.click('draw');
        await player.until(({ targets }) => targets.some((t) => t.id === 'continue'), { what: 'the card to turn' });
        await player.click('continue');
        await player.frames(2);
      }
    },
    /** Watch a battle to its result, then carry on. */
    async fight({ skip = false } = {}) {
      for (let i = 0; i < 900; i++) {
        const { scene, view, targets } = await player.look();
        if (scene === 'dialogue') await player.story();
        else if (scene !== 'battle') return;
        else if (view.result && targets.some((t) => t.id === 'continue')) {
          await player.click('continue');
          return;
        } else if (skip && targets.some((t) => t.id === 'skip' && t.enabled)) await player.click('skip');
        else await player.frames(20);
      }
      throw new Error('The battle never ended');
    },
    /** Leave and come back, as if the tab had been closed. */
    async reload() {
      await page.reload();
      await page.waitForFunction(() => window.__game?.scene);
      await page.evaluate(() => window.__game.setLoop(false));
      await player.frames(2);
    },
    /** Load a slot from the title, a menu or a defeat. */
    async load(slot) {
      await player.click('load');
      await player.click(`slot:${slot}`);
      if ((await player.look()).scene === 'confirm') await player.click('yes');
      await player.frames(10);
    },
    async save(slot) {
      await player.click('save');
      await player.click(`slot:${slot}`);
      if ((await player.look()).scene === 'confirm') await player.click('yes');
    },
    async shot(name) {
      mkdirSync('.scratch/ui', { recursive: true });
      await page.screenshot({ path: `.scratch/ui/${name}.png` });
    },
    /** Everything that went wrong. Placeholder art warns, which is not an error. */
    async trouble() {
      const cut = (await player.look()).view?.cut ?? [];
      return [...game.problems, ...await page.evaluate(() => window.__game.errors), ...cut.map((text) => `Text does not fit: ${text}`)];
    },
  };
  if (state) await player.load('1');
  return player;
}

/** Put a squad of the player's on the map as it stands, making up a new company when there are not enough. */
export function placeSquad(game, x, y) {
  const spare = Object.keys(game.squads).find((id) => !game.map.deployed[id]);
  let squad = game.squads[spare];
  if (!squad) {
    const model = Object.values(game.squads)[1];
    const names = new Map(model.members.map(({ unitId }) => [unitId, `u${game.nextId++}`]));
    for (const [from, id] of names) game.units[id] = { ...structuredClone(game.units[from]), id };
    const id = `s${game.nextId++}`;
    squad = { ...structuredClone(model), id, name: `Company ${id}`, leaderId: names.get(model.leaderId), members: model.members.map((member) => ({ ...member, unitId: names.get(member.unitId) })) };
    game.squads[id] = squad;
  }
  game.map.deployed[squad.id] = {
    id: squad.id, side: 'player', x, y, path: [], state: 'idle', facing: 'right', readyTick: 0, captureTick: 0, lastFoe: null, siteId: null, order: null,
    home: { x, y }, orderStep: 0, routed: false, losses: 0, restingSince: null, pursuing: null,
  };
  return squad.id;
}
