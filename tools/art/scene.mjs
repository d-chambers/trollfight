// The real game, for judging art in place: tools/limited.sh node tools/art/scene.mjs [map|strip]
// `strip` takes a picture every few frames of a fight, to judge motion.
import { mkdirSync } from 'node:fs';
import { gameInCamp, startPlayer } from '../../test/browser/player.mjs';
const p = await startPlayer({ game: gameInCamp(), viewport: { width: 1280, height: 720 } });
mkdirSync('.scratch/art', { recursive: true });
const mode = process.argv[2] || 'all';
const shot = (name) => p.page.screenshot({ path: `.scratch/art/scene_${name}.png` });
try {
  await p.frames(20); await shot('camp');
  await p.click('march'); await p.story(); await p.until(({ scene }) => scene === 'map', { what: 'the map' }); await p.frames(10);
  await p.sendOut(null, 'pennywade'); await p.frames(30); await shot('map');
  if (mode === 'map') { console.log(await p.trouble()); await p.close(); process.exit(0); }
  await p.marchTo('battle'); await p.frames(110); await shot('battle');
  if (mode === 'strip') for (let i = 0; i < 40; i++) { await p.frames(4); await shot(`strip${String(i).padStart(2, '0')}`); }
  else for (let i = 0; i < 6; i++) { await p.frames(24); await shot(`battle${i}`); }
  console.log(await p.trouble());
} catch (e) { await shot('failed'); console.log(e.message.slice(0, 600)); } finally { await p.close(); }
