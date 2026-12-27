// The real game on its real screen, for AI testers: one command a call, with one browser kept open between calls.
// It uses the `?test=1` hook of docs/ARCHITECTURE.md section 10. How to use it: docs/PLAYING.md.
// `open` starts a keeper process that holds the browser and listens on a socket in .scratch/screen; the other calls talk to it.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SCRIPT), '..');
const FOLDER = path.join(ROOT, '.scratch/screen');
/** The browser may have to wait for a free slot of tools/limited.sh. */
const OPEN_WAIT = 120000;
const START_WAIT = 30000;
/** A browser that nobody has used for this long closes itself. */
const IDLE = 20 * 60000;
const SETTLE = 20;
/** Draws the picture again without moving time, so that a run ends exactly where it stopped. */
const DRAW = 0;

class Refusal extends Error {}

const HELP = `The Raven Empress on its real screen. One command a call:  node tools/screen.mjs <command>
  open [--seed 7] [--size 1280x720] [--url address]   start the game in a hidden browser that stays open
  list [words]               what can be clicked: id, label, position; only those with these words
  click <id, label or x,y> [--right] [--shift]        positions are in the game's own 640x360
  move <x,y>                 put the mouse there, for tips
  drag <x,y> <x,y>
  type <text>     key <name> such as Escape, Enter, Space, h
  frames [n]                 let the picture run n frames (60 are a second); 20 run after every click
  step [n]                   run n steps of the rules (120 are an hour on the map, 1 is a turn in battle)
  until <event or activity> [most steps]              such as: until battle, until noon, until siteFreed
  live on|off                let real time run between calls; off at first, so nothing moves while you think
  shot [file]                save a picture and say where
  look                       scene, activity and errors   errors   every error since open   view   the scene's own data
  replay [file]              save what was played; play.mjs can load it
  close                      close the browser. It also closes by itself after 20 minutes without a call
Add --as <name> to keep more than one open, and --json for programs.`;

// ---------------------------------------------------------------- the caller

const VALUES = ['seed', 'size', 'url', 'as'];
const SWITCHES = ['json', 'right', 'shift', 'help'];

function readArguments(argv) {
  const words = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const [, name, value] = /^--([a-z]+)(?:=(.*))?$/s.exec(argv[i]) ?? [];
    if (!name) words.push(argv[i]);
    else if (SWITCHES.includes(name)) flags[name] = true;
    else if (VALUES.includes(name) && (value ?? argv[i + 1]) !== undefined) flags[name] = value ?? argv[++i];
    else throw new Refusal(VALUES.includes(name) ? `--${name} needs a value.` : `There is no --${name}. See: node tools/screen.mjs help`);
  }
  return { words, flags };
}

const placeOf = (name, tail) => path.join(FOLDER, `${name}.${tail}`);

/** Asks the keeper. Rejects with ENOENT or ECONNREFUSED when there is none. */
function ask(name, request) {
  return new Promise((resolve, reject) => {
    const call = http.request({ socketPath: placeOf(name, 'sock'), method: 'POST' }, (response) => {
      let text = '';
      response.on('data', (part) => { text += part; });
      response.on('end', () => { try { resolve(JSON.parse(text)); } catch (error) { reject(error); } });
    });
    call.on('error', reject);
    call.end(JSON.stringify(request));
  });
}

const isAbsent = ({ code }) => ['ENOENT', 'ECONNREFUSED', 'ECONNRESET'].includes(code);

async function open(name, flags) {
  if (flags.seed !== undefined && !/^\d+$/.test(flags.seed)) throw new Refusal('--seed takes a whole number.');
  if (flags.size !== undefined && !/^\d+x\d+$/.test(flags.size)) throw new Refusal('--size is written like 1280x720.');
  const running = await ask(name, { command: 'look', words: [], flags }).catch((error) => { if (isAbsent(error)) return null; throw error; });
  if (running) throw new Refusal(`A browser is open already. Go on with it, or: node tools/screen.mjs close${name === 'default' ? '' : ` --as ${name}`}`);
  fs.mkdirSync(FOLDER, { recursive: true });
  const token = randomUUID();
  const log = fs.openSync(placeOf(name, 'log'), 'w');
  const keeper = spawn(path.join(ROOT, 'tools/limited.sh'), [process.execPath, SCRIPT, 'keep', JSON.stringify({ ...flags, as: name, token })], { cwd: ROOT, detached: true, stdio: ['ignore', log, log] });
  fs.closeSync(log);
  let gone = false;
  keeper.on('exit', () => { gone = true; });
  keeper.on('error', () => { gone = true; });
  const until = Date.now() + OPEN_WAIT;
  while (Date.now() < until && !gone) {
    try {
      const answer = await ask(name, { command: 'opened', words: [], flags, token });
      keeper.unref();
      return answer;
    } catch (error) {
      if (!isAbsent(error)) throw error;
    }
    await new Promise((resolve) => { setTimeout(resolve, 200); });
  }
  if (!gone) process.kill(-keeper.pid, 'SIGTERM'); // Ours, and still waiting for a slot.
  throw new Refusal(`The browser did not start.\n${fs.readFileSync(placeOf(name, 'log'), 'utf8').slice(-2000)}`);
}

async function call(argv) {
  const { words: [command, ...words], flags } = readArguments(argv);
  if (!command || command === 'help' || flags.help) return { text: HELP };
  const name = flags.as ?? 'default';
  if (!/^[\w-]{1,30}$/.test(name)) throw new Refusal('--as takes a short name of letters, digits, _ and -.');
  if (command === 'open') return open(name, flags);
  if (!COMMANDS[command] || command === 'opened') throw new Refusal(`There is no command "${command}".\n${HELP}`);
  // The keeper has its own folder, so paths are made whole here.
  if (['shot', 'replay'].includes(command) && words[0]) words[0] = path.resolve(words[0]);
  try {
    return await ask(name, { command, words, flags });
  } catch (error) {
    if (!isAbsent(error)) throw error;
    if (command === 'close') return { text: 'No browser was open.' };
    throw new Refusal('No browser is open. Start one: node tools/screen.mjs open');
  }
}

// ---------------------------------------------------------------- the keeper

/** What the keeper does for each command. `at` holds the page, the errors so far and whether time runs by itself. */
const COMMANDS = {
  opened: async (at) => ({ text: ['The game is open. Time stands still between calls.', ...await status(at), ...await targetLines(at)] }),
  look: async (at) => ({ text: await status(at) }),
  list: async (at, words) => ({ text: await targetLines(at, words.join(' '), Infinity), targets: await targets(at) }),
  async click(at, words, { right, shift }) {
    const what = words.join(' ');
    if (!what) throw new Refusal('Click what? A label or id from `list`, or x,y.');
    const point = readPoint(what) ?? await findTarget(at, what);
    const { x, y } = await toPage(at, point);
    if (shift) await at.page.keyboard.down('Shift');
    try {
      await at.page.mouse.click(x, y, { button: right ? 'right' : 'left' });
    } finally {
      if (shift) await at.page.keyboard.up('Shift');
    }
    return after(at, `Clicked ${point.label ? `"${point.label}" ` : ''}at ${Math.round(point.x)},${Math.round(point.y)}.`);
  },
  async move(at, [to]) {
    const { x, y } = await toPage(at, needPoint(to));
    await at.page.mouse.move(x, y);
    return after(at, `The mouse is at ${to}.`);
  },
  async drag(at, [from, to]) {
    const [a, b] = [await toPage(at, needPoint(from)), await toPage(at, needPoint(to))];
    await at.page.mouse.move(a.x, a.y);
    await at.page.mouse.down();
    await settle(at, 2);
    await at.page.mouse.move(b.x, b.y, { steps: 5 });
    await settle(at, 2);
    await at.page.mouse.up();
    return after(at, `Dragged from ${from} to ${to}.`);
  },
  async type(at, words) {
    if (words.length === 0) throw new Refusal('Type what?');
    await at.page.keyboard.type(words.join(' '));
    return after(at, `Typed ${words.join(' ')}.`);
  },
  async key(at, [name]) {
    if (!name) throw new Refusal('Which key? Such as Escape, Enter, Space, ArrowLeft, h.');
    try {
      await at.page.keyboard.press(name);
    } catch (error) {
      throw new Refusal(`"${name}" is no key: ${error.message.split('\n')[0]}`);
    }
    return after(at, `Pressed ${name}.`);
  },
  async frames(at, [count = '60']) {
    const frames = needCount(count, 36000);
    if (at.live) await at.page.waitForTimeout(Math.min(60000, (frames * 1000) / 60));
    else await settle(at, frames);
    return after(at, `${frames} frames later.`, null);
  },
  async step(at, [count = '1']) {
    const result = await at.page.evaluate((steps) => window.__game.step(steps), needCount(count, 1e6));
    return after(at, ran(result), DRAW, result);
  },
  async until(at, [event, most = '20000']) {
    if (!event) throw new Refusal('Until what? An activity (march battle dialogue questionnaire victory defeat camp) or an event type (noon, siteFreed, arrived ...).');
    const result = await at.page.evaluate((options) => window.__game.fastForward(options), { until: event, maxSteps: needCount(most, 1e6) });
    return after(at, `${result.matched ? `Reached ${event}.` : `${event} was not reached.`} ${ran(result)}`, DRAW, result);
  },
  async live(at, [on]) {
    if (!['on', 'off'].includes(on)) throw new Refusal('live takes on or off.');
    at.live = on === 'on';
    await at.page.evaluate((running) => window.__game.setLoop(running), at.live);
    return { text: at.live ? 'Real time runs, also while you think.' : 'Time stands still between calls.' };
  },
  async shot(at, [file]) {
    const to = file ?? path.join(FOLDER, `${at.name}-${String(++at.shots).padStart(3, '0')}.png`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    await at.page.screenshot({ path: to });
    return { text: `Picture: ${to}`, file: to };
  },
  errors: async (at) => {
    const errors = await allErrors(at);
    return { text: errors.length ? errors : 'No errors.', errors };
  },
  view: async (at) => {
    const view = await at.page.evaluate(() => window.__game.view);
    return { text: JSON.stringify(view, null, 1), view };
  },
  async replay(at, [file]) {
    const replay = await at.page.evaluate(() => window.__game.replay());
    if (!replay) throw new Refusal('No game has begun yet.');
    const to = file ?? path.join(FOLDER, `${at.name}-replay.json`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(`${to}.tmp`, JSON.stringify(replay));
    fs.renameSync(`${to}.tmp`, to);
    return { text: [`Replay: ${to}`, `Open it in words: node tools/play.mjs <new game file> load ${to}`], file: to };
  },
  close: async () => ({ text: 'Closed.' }),
};

const ran = ({ steps, activity, events }) => {
  const seen = {};
  for (const { type, event } of events) { const name = type === 'battle' ? `battle:${event.type}` : type; seen[name] = (seen[name] ?? 0) + 1; }
  return `${steps} steps; now ${activity ?? 'no game'}.${events.length ? ` Events: ${Object.entries(seen).map(([type, count]) => `${type}${count > 1 ? ` x${count}` : ''}`).join(', ')}.` : ''}`;
};

function readPoint(text) {
  const found = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(text ?? '');
  return found && { x: Number(found[1]), y: Number(found[2]) };
}

function needPoint(text) {
  const point = readPoint(text);
  if (!point) throw new Refusal('A position is written x,y in the game\'s own 640x360, such as 320,180.');
  return point;
}

function needCount(text, most) {
  const count = Number(text);
  if (!Number.isInteger(count) || count < 1 || count > most) throw new Refusal(`"${text}" is not a whole number from 1 to ${most}.`);
  return count;
}

const targets = (at) => at.page.evaluate(() => window.__game.targets.map(({ id, label, x, y, w, h, enabled }) => ({ id, label, x, y, w, h, enabled })));
const toPage = (at, { x, y }) => at.page.evaluate((point) => window.__game.toPage(point.x, point.y), { x, y });

/** Lets clicks and keys reach the game and the picture catch up. With real time running, only waits a moment. */
async function settle(at, frames = SETTLE) {
  if (at.live) await at.page.waitForTimeout(150);
  else await at.page.evaluate((count) => window.__game.runFrames(count), frames);
}

async function after(at, text, frames = SETTLE, more = {}) {
  if (frames !== null) await settle(at, frames);
  return { text: [text, ...await status(at), ...await targetLines(at)], ...more };
}

const plain = (text) => String(text ?? '').toLowerCase().trim();

async function findTarget(at, wanted) {
  const all = await targets(at);
  const centre = ({ id, label, x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2, label: label || id });
  for (const fits of [({ id }) => id === wanted, ({ label }) => plain(label) === plain(wanted), ({ id, label }) => plain(label).includes(plain(wanted)) || plain(id).includes(plain(wanted))]) {
    const found = all.filter(fits);
    const ready = found.filter(({ enabled }) => enabled);
    if (ready.length === 1) return centre(ready[0]);
    if (ready.length > 1) throw new Refusal(`"${wanted}" could be: ${ready.slice(0, 15).map(({ id, label }) => `${id} "${label}"`).join(', ')}. Use the id.`);
    if (found.length > 0) throw new Refusal(`${found[0].id} "${found[0].label}" is switched off now.`);
  }
  throw new Refusal([`Nothing here is called "${wanted}".`, ...await targetLines(at)].join('\n'));
}

async function targetLines(at, words = '', limit = 30) {
  const all = await targets(at);
  const fit = all.filter(({ id, label }) => plain(`${id} ${label}`).includes(plain(words)));
  const line = ({ id, label, x, y, w, h, enabled }) => `  ${id}${label && label !== id ? `  "${label}"` : ''}  at ${Math.round(x + w / 2)},${Math.round(y + h / 2)}${enabled ? '' : '  (off)'}`;
  return fit.length === 0 ? [words ? `Nothing to click has "${words}" in it.` : 'Nothing to click here.'] : ['Can be clicked:', ...fit.slice(0, limit).map(line), ...(fit.length > limit ? [`  ... ${fit.length - limit} more: list, or list <words>`] : [])];
}

/** What the page's hook caught and what the browser reported. The same fault can be in both. */
const allErrors = async (at) => [...at.problems, ...await at.page.evaluate(() => window.__game?.errors ?? [])];

async function status(at) {
  const { scenes, activity, seed, failed } = await at.page.evaluate(() => ({
    scenes: window.__game.scenes, activity: window.__game.activity, seed: window.__game.seed, failed: !document.getElementById('failure').hidden,
  }));
  const errors = await allErrors(at);
  const fresh = errors.slice(at.told);
  at.told = errors.length;
  return [
    `Screen: ${scenes?.join(' > ') || 'none'}. Activity: ${activity ?? 'no game'}.${seed === null ? '' : ` Seed ${seed}.`}`,
    ...(failed ? ['THE GAME HAS STOPPED and shows its failure message.'] : []),
    ...(fresh.length ? [`NEW ERRORS (${fresh.length}):`, ...fresh.slice(0, 5).map((text) => `  ${text.slice(0, 600)}`)] : []),
  ];
}

async function keep(options) {
  // Held until this keeper closes, and let go by the system if it is killed: only one keeper has a name.
  const claim = net.createServer().listen(`\0raven-screen:${ROOT}:${options.as}`);
  await once(claim, 'listening').catch(() => { console.error('Another call is opening this browser already.'); process.exit(1); });
  fs.rmSync(placeOf(options.as, 'sock'), { force: true });
  const { serve } = await import('./serve.js');
  const { chromium } = await import('playwright');
  const [width, height] = (options.size ?? '1280x720').split('x').map(Number);
  const site = options.url ? { url: options.url, close: async () => {} } : await serve();
  const browser = await chromium.launch();
  const socket = placeOf(options.as, 'sock');
  const at = { name: options.as, problems: [], told: 0, live: false, shots: 0 };
  let last = Date.now();
  let isClosing = false;
  const shut = async (code = 0) => {
    if (isClosing) return;
    isClosing = true;
    server.close();
    claim.close(); // After the socket is gone, so that the next browser can have the name while this one shuts down.
    await browser.close().catch(() => {});
    await site.close().catch(() => {});
    process.exit(code);
  };
  const ready = (async () => {
    at.page = await (await browser.newContext({ viewport: { width, height } })).newPage();
    at.page.on('console', (message) => { if (message.type() === 'error') at.problems.push(`console: ${message.text()}`); });
    at.page.on('pageerror', (error) => at.problems.push(`page: ${error.stack ?? error}`));
    at.page.on('requestfailed', (request) => { if (request.failure()?.errorText !== 'net::ERR_ABORTED') at.problems.push(`request: ${request.url()}`); });
    at.page.on('response', (response) => { if (response.status() >= 400) at.problems.push(`${response.status()}: ${response.url()}`); });
    const address = new URL(site.url);
    address.searchParams.set('test', '1');
    if (options.seed !== undefined) address.searchParams.set('seed', options.seed);
    await at.page.goto(address.href);
    await at.page.waitForFunction(() => window.__game?.scene || !document.getElementById('failure').hidden, null, { timeout: START_WAIT }).catch(() => {});
    if (!await at.page.evaluate(() => Boolean(window.__game?.scene))) {
      const errors = await allErrors(at);
      throw new Refusal(['The page did not start.', ...(errors.length ? errors : ['It gave no error.'])].join('\n'));
    }
    await at.page.evaluate(() => { window.__game.setLoop(false); window.__game.runFrames(1); });
  })();
  ready.catch(() => {}); // Told to whoever asks first.
  // One request after another, so that two calls at once do not mix their clicks.
  let queue = Promise.resolve();
  const server = http.createServer((request, response) => {
    let text = '';
    request.on('data', (part) => { text += part; });
    request.on('end', () => {
      queue = queue.then(async () => {
        last = Date.now();
        const { command, words, flags, token } = JSON.parse(text);
        let answer;
        if (command === 'opened' && token !== options.token) {
          response.end(JSON.stringify({ ok: false, text: 'A browser is open already, by another call at the same time.' }));
          return;
        }
        let isOver = command === 'close';
        try {
          if (!isOver) await ready;
          answer = { ok: true, ...await COMMANDS[command](at, words, flags) };
        } catch (error) {
          answer = { ok: false, text: error instanceof Refusal ? error.message : `The browser says: ${error.message}` };
          // Nothing can be done with a page that never started.
          if (command === 'opened') isOver = true;
        }
        response.end(JSON.stringify(answer), () => { if (isOver) shut(); });
      });
    });
  });
  server.listen(socket);
  setInterval(() => { if (Date.now() - last > IDLE) shut(); }, 30000).unref();
  browser.on('disconnected', () => shut(1));
  for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(signal, () => shut());
}

// ---------------------------------------------------------------- start

const [first, ...others] = process.argv.slice(2);
if (first === 'keep') await keep(JSON.parse(others[0]));
else {
  const isJson = process.argv.includes('--json');
  let answer;
  try {
    answer = await call(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    answer = { ok: false, text: error.message };
  }
  console.log(isJson ? JSON.stringify(answer) : [answer.text].flat().join('\n'));
  process.exitCode = answer.ok === false ? 1 : 0;
}
