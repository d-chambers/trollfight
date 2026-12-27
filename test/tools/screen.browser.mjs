// tools/screen.mjs against the real test hook on a page of its own, so that it does not depend on the game's screens.
// Not part of `npm test`, since it needs Chromium: npm run test:screen
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { serve } from '../../tools/serve.js';
import { ROOT } from './helpers.js';

const NAME = `test-${process.pid}`;
let site;
let folder;

/** Not execFileSync: this process also serves the page. */
const run = (script, ...words) => new Promise((resolve) => {
  execFile(process.execPath, [path.join(ROOT, 'tools', script), ...words], (error, stdout, stderr) => resolve({ ok: !error, text: stdout + stderr }));
});
const screen = (...words) => run('screen.mjs', ...words, '--as', NAME);
const view = async () => JSON.parse((await screen('view')).text);

before(async () => {
  site = await serve();
  folder = mkdtempSync(path.join(tmpdir(), 'raven-screen-'));
});
after(async () => {
  await screen('close');
  await site.close();
  rmSync(folder, { recursive: true, force: true });
});

test('one browser stays open between calls, and does all that is promised', async () => {
  assert.match((await screen('list')).text, /No browser is open/);
  const opened = await screen('open', '--seed', '7', '--url', `${site.url}test/tools/screen-page.html`);
  assert.ok(opened.ok, opened.text);
  assert.match(opened.text, /Screen: title\. Activity: no game\./);
  assert.match(opened.text, /new {2}"New game" {2}at 140,60/);
  assert.match(opened.text, /old .*\(off\)/);
  assert.match((await screen('open')).text, /open already/);

  // Time stands still between calls.
  const { frames } = await view();
  assert.equal((await view()).frames, frames);
  await screen('frames', '30');
  assert.equal((await view()).frames, frames + 30);

  await screen('click', '320,200', '--right');
  assert.deepEqual((await view()).clicks, [[320, 200, 2]]);
  assert.match((await screen('click', 'continue')).text, /switched off/);
  assert.match((await screen('click', 'nothing like it')).text, /Nothing here is called[^]*New game/);
  assert.match((await screen('click', 'break it')).text, /Clicked "Break it"[^]*NEW ERRORS/, 'an exact label wins over a longer one');
  const { text } = await screen('errors');
  assert.match(text, /a plank creaks/);
  assert.match(text, /the bridge gave way/);
  assert.doesNotMatch((await screen('look')).text, /NEW ERRORS/, 'errors are news once');
  await screen('type', 'Wren');
  await screen('key', 'Escape');
  assert.equal((await view()).keys, 'WrenEscape');

  assert.match((await screen('click', 'trial')).text, /Activity: march\. Seed 7\./);
  const stepsNow = async () => {
    const file = path.join(folder, 'steps.json');
    await screen('replay', file);
    return JSON.parse(readFileSync(file, 'utf8')).steps;
  };
  const stepsBefore = await stepsNow();
  assert.match((await screen('step', '5')).text, /5 steps; now march/);
  assert.equal(await stepsNow(), stepsBefore + 5, 'and not one more');
  assert.match((await screen('until', 'noon')).text, /Reached noon\..*noon/);
  const picture = path.join(folder, 'shot.png');
  assert.ok((await screen('shot', picture)).ok);
  assert.ok(statSync(picture).size > 100);

  // What was played on the screen can be opened in words.
  const replay = path.join(folder, 'replay.json');
  await screen('replay', replay);
  const loaded = await run('play.mjs', path.join(folder, 'game.json'), 'load', replay);
  assert.match(loaded.text, /The Three Fords, day 1, 12:\d\d/);
  assert.equal(JSON.parse(readFileSync(path.join(folder, 'game.json'), 'utf8')).state.steps, JSON.parse(readFileSync(replay, 'utf8')).steps);

  assert.match((await screen('close')).text, /Closed/);
  assert.match((await screen('list')).text, /No browser is open/);
  assert.equal(existsSync(path.join(ROOT, `.scratch/screen/${NAME}.sock`)), false);
});

test('a page that does not start is reported with its errors, and leaves no browser behind', async () => {
  const { ok, text } = await screen('open', '--url', `${site.url}no-such-page.html`);
  assert.equal(ok, false);
  assert.match(text, /did not start[^]*404/);
  assert.match((await screen('list')).text, /No browser is open/);
});

test('two calls that open at once get one browser between them', async () => {
  const url = `${site.url}test/tools/screen-page.html`;
  const both = await Promise.all([screen('open', '--url', url), screen('open', '--url', url)]);
  assert.equal(both.filter(({ ok }) => ok).length, 1, both.map(({ text }) => text).join('\n---\n'));
  assert.match((await screen('list')).text, /New game/);
  assert.match((await screen('close')).text, /Closed/);
  assert.match((await screen('list')).text, /No browser is open/);
});
