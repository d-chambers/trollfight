// Keeps one game open so a playtester can look, think and act, step by step.
//   tools/limited.sh node tools/playtest.mjs <name> ["&seed=7"]        (run in the background)
//   curl -s --unix-socket .scratch/playtest/<name>.sock http://x/ --data 'await p.click("deploy")'
// The body is JavaScript with `p`, the player from test/browser/player.mjs. Each reply has the result, what is on
// screen and any errors, and the screen is saved to .scratch/playtest/<name>.png. "quit" ends the session.
import { mkdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { startPlayer } from '../test/browser/player.mjs';

const [name, query = ''] = process.argv.slice(2);
if (!/^[\w-]+$/.test(name ?? '')) throw new Error('Give the session a name');
const IDLE_MS = 15 * 60_000;
const socket = `.scratch/playtest/${name}.sock`;
mkdirSync('.scratch/playtest', { recursive: true });
rmSync(socket, { force: true });
const p = await startPlayer({ query });
const Run = Object.getPrototypeOf(async () => {}).constructor;

async function quit() {
  server.close();
  rmSync(socket, { force: true });
  await p.close();
  process.exit(0);
}
let idle = setTimeout(quit, IDLE_MS);

const server = createServer(async (request, response) => {
  clearTimeout(idle);
  let body = '';
  for await (const chunk of request) body += chunk;
  if (body.trim() === 'quit') {
    response.end('bye\n');
    return quit();
  }
  const reply = {};
  try {
    reply.result = await new Run('p', body)(p);
  } catch (error) {
    reply.failed = error.message;
  }
  try {
    await p.page.screenshot({ path: `.scratch/playtest/${name}.png` });
    const { scene, activity, targets } = await p.look();
    reply.scene = scene;
    reply.activity = activity;
    reply.targets = targets.map((t) => `${t.id}${t.enabled ? '' : ' (off)'}`).join(' ');
    reply.trouble = await p.trouble();
  } catch (error) {
    reply.broken = error.message;
  }
  response.end(`${JSON.stringify(reply, null, 1)}\n`);
  idle = setTimeout(quit, IDLE_MS);
});
server.listen(socket, () => console.log(`Ready: ${socket}`));
