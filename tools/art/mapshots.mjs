// A map in the real game: tools/limited.sh node tools/art/mapshots.mjs finale [hours to skip] [screens]. Writes .scratch/art/real_<map>_<hours>_<n>.png
import { gameInCamp, startPlayer, talkThrough } from '../../test/browser/player.mjs';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
const [id = 'finale', hours = 0, screens = 1] = process.argv.slice(2), game = gameInCamp(7);
game.mapsOpen = [id]; sim.issue(content, game, { type: 'startMap', mapId: id }); talkThrough(game);
game.map.tick += hours * content.rules.ticksPerHour;
const p = await startPlayer({ game, viewport: { width: 1280, height: 720 } });
try {
  await p.frames(40); if ((await p.look()).scene === 'dialogue') await p.story();
  for (let i = 0; i < screens; i++) {
    await p.press('Escape'); if ((await p.look()).scene !== 'map') await p.press('Escape'); await p.frames(5);
    await p.page.screenshot({ path: `.scratch/art/real_${id}_${hours}_${i}.png` });
    const keys = ['ArrowRight', i % 2 ? 'ArrowUp' : 'ArrowDown']; for (const k of keys) await p.page.keyboard.down(k); await p.frames(60); for (const k of keys) await p.page.keyboard.up(k);
  }
  console.log(id, hours, await p.trouble());
} catch (e) { console.log(e.message.slice(0, 500)); } finally { await p.close(); }
