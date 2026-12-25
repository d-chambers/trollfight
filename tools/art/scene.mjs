// The real game, for judging art in place: tools/limited.sh node tools/art/scene.mjs [squad tiles to pan east]
import { mkdirSync } from 'node:fs';
import { gameInCamp, startPlayer } from '../../test/browser/player.mjs';
const p = await startPlayer({ game: gameInCamp(), viewport: { width: 1280, height: 720 } });
mkdirSync('.scratch/art', { recursive: true });
const shot = (name) => p.page.screenshot({ path: `.scratch/art/scene_${name}.png` });
try {
  await p.frames(20); await shot('camp');
  await p.click('march'); await p.story(); await p.until(({ scene }) => scene === 'map', { what: 'the map' }); await p.frames(10);
  await p.sendOut(null, 'pennywade'); await p.frames(30); await shot('map');
  await p.marchTo('battle'); await p.frames(110); await shot('battle');
  for (let i = 0; i < 6; i++) { await p.frames(24); await shot(`battle${i}`); }
  console.log(await p.trouble());
} catch (e) { await shot('failed'); console.log(e.message.slice(0, 600)); } finally { await p.close(); }
