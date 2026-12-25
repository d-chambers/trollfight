// tools/limited.sh node tools/art/shots.mjs name=query [name=query ...]: screenshots of the contact sheet into .scratch/art/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const root = process.cwd(), types = { '.js': 'text/javascript', '.html': 'text/html' };
const server = createServer(async (req, res) => {
  try {
    const f = normalize(join(root, new URL(req.url, 'http://x').pathname)); if (!f.startsWith(root)) throw new Error('outside root');
    const b = await readFile(f); res.setHeader('content-type', types[extname(f)] || 'text/plain'); res.end(b);
  } catch { res.statusCode = 404; res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on('console', (m) => console.log(m.type(), m.text())); page.on('pageerror', (e) => console.log('ERROR', e.message));
  for (const a of process.argv.slice(2)) {
    const i = a.indexOf('='), name = a.slice(0, i), t = Date.now();
    await page.goto(`http://127.0.0.1:${server.address().port}/tools/art/sheet.html?${a.slice(i + 1)}`);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
    await page.screenshot({ path: `.scratch/art/${name}.png`, fullPage: true }); console.log(name, Date.now() - t, 'ms');
  }
} finally { await browser.close(); server.close(); }
