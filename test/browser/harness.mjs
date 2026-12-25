// Opens the real game in Chromium for browser tests and playtest agents.
import { chromium } from 'playwright';
import { serve } from '../../tools/serve.js';

/**
 * @param {{query?: string, viewport?: {width: number, height: number}}} [options]
 * `problems` collects console errors, uncaught errors and failed requests. Always call `close`.
 */
export async function openGame({ query = '', viewport = { width: 1280, height: 720 } } = {}) {
  const server = await serve();
  let browser;
  try {
    browser = await chromium.launch();
    // A context of its own, so that a test can open a second tab beside this one.
    const page = await (await browser.newContext({ viewport })).newPage();
    /** @type {string[]} */
    const problems = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error.stack}`));
    // Leaving the page cancels what its picture worker was still loading, which is no fault.
    page.on('requestfailed', (request) => {
      if (request.failure()?.errorText !== 'net::ERR_ABORTED') problems.push(`request: ${request.url()}`);
    });
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
    });
    await page.goto(`${server.url}?test=1${query}`);
    await page.waitForFunction(() => window.__game?.scene || !document.getElementById('failure').hidden);

    return {
      page,
      problems,
      /** Click a target from `__game.targets` by id, with the real mouse. */
      async click(id) {
        const point = await page.evaluate((wanted) => {
          const target = window.__game.targets.find((t) => t.id === wanted);
          if (!target) throw new Error(`No target "${wanted}" in scene ${window.__game.scene}`);
          if (!target.enabled) throw new Error(`Target "${wanted}" is disabled`);
          return window.__game.toPage(target.x + target.w / 2, target.y + target.h / 2);
        }, id);
        await page.mouse.click(point.x, point.y);
      },
      async close() {
        await browser.close();
        await server.close();
      },
    };
  } catch (error) {
    await browser?.close();
    await server.close();
    throw error;
  }
}
