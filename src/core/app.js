// The platform handed to every scene.
import { createInput } from './input.js';
import { createSceneManager } from './scenes.js';
import { createScreen } from './screen.js';
import { browserStorage, createStorage } from './storage.js';

/** @param {HTMLCanvasElement} canvas @param {URLSearchParams} params */
export function createApp(canvas, params) {
  const screen = createScreen(canvas);
  return {
    screen,
    input: createInput(screen),
    scenes: createSceneManager(),
    storage: createStorage(browserStorage()),
    /** Set by src/scenes/index.js. @type {ReturnType<import('./session.js').createSession>|null} */
    session: null,
    test: params.get('test') === '1',
    /** The last click on a widget, to recognise the second half of a double click. @type {{ui: any, id: string, x: number, y: number, time: number}|null} */
    lastClick: null,
    /** The game has stopped on an error. */
    broken: false,
    /** Seed for a new game: `&seed=` in test mode, otherwise random. */
    seed() {
      if (this.test && params.has('seed')) return Number(params.get('seed')) >>> 0;
      return Math.floor(Math.random() * 4294967296);
    },
  };
}
