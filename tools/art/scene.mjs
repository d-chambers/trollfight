// The real game, for judging art in place: tools/limited.sh node tools/art/scene.mjs [all|map|strip] [class,class]
// The classes replace two of the first squad's troops, so that any unit can be seen in a fight.
// `strip` takes a picture every few frames of a fight, to judge motion.
import { mkdirSync } from 'node:fs';
import { gameInCamp, startPlayer } from '../../test/browser/player.mjs';
const game = gameInCamp(), troops = process.argv[3]?.split(',') || [];
if (troops.length) game.squads.s1.members = [{ unitId: 'u2', row: 0, col: 0 }, { unitId: 'u4', row: 1, col: 1 }, { unitId: 'u3', row: 0, col: 2 }]; // two large units and a leader fill a squad
['u2', 'u4'].forEach((id, i) => { if (troops[i]) { const u = game.units[id]; u.class = troops[i]; u.stats = { ...u.stats, hp: 400, str: 60 }; u.hp = 400; } });
const tag = troops[0] || '';
const p = await startPlayer({ game, viewport: { width: 1280, height: 720 } });
mkdirSync('.scratch/art', { recursive: true });
const mode = process.argv[2] || 'all';
const shot = (name) => p.page.screenshot({ path: `.scratch/art/scene_${tag}${name}.png` });
try {
  // A second copy of the module, so that nothing is cached yet.
  console.log(await p.page.evaluate(async () => { const t0 = performance.now(), art = await import('/src/art/index.js?cold'), t1 = performance.now(); await art.initArt(); const t2 = performance.now(); art.getBackground('title'); return `load ${Math.round(t1 - t0)} ms, initArt ${Math.round(t2 - t1)} ms, title picture ${Math.round(performance.now() - t2)} ms`; }));
  await p.frames(20); await shot('camp');
  await p.click('march'); await p.story(); await p.until(({ scene }) => scene === 'map', { what: 'the map' }); await p.frames(10);
  await p.sendOut(null, 'pennywade'); await p.frames(30); await shot('map');
  if (mode === 'map') { console.log(await p.trouble()); await p.close(); process.exit(0); }
  await p.marchTo('battle'); await p.frames(110); await shot('battle');
  if (mode === 'strip') for (let i = 0; i < 60; i++) { await p.frames(5); await shot(`strip${String(i).padStart(2, '0')}`); }
  else for (let i = 0; i < 6; i++) { await p.frames(24); await shot(`battle${i}`); }
  console.log(await p.trouble());
} catch (e) { await shot('failed'); console.log(e.message.slice(0, 600)); } finally { await p.close(); }
