// Backgrounds behind the real text box: tools/limited.sh node tools/art/storyshot.mjs scene[:node[:background]],... Writes .scratch/art/story_<scene>_<node>.png
import { gameInCamp, startPlayer } from '../../test/browser/player.mjs';
import { content } from '../../src/data/index.js';
for (const item of process.argv[2].split(',')) {
  const [scene, nodeId, id] = item.split(':'), game = gameInCamp(7), node = content.story.scenes[scene];
  game.dialogue = { ...(game.dialogue ?? {}), sceneId: scene, nodeId: nodeId || node.start, line: 0, background: id || node.nodes[nodeId]?.background || node.background, music: null, squadId: null };
  const p = await startPlayer({ game, viewport: { width: 1280, height: 720 } });
  try { await p.frames(90); await p.page.screenshot({ path: `.scratch/art/story_${scene}_${nodeId || 'start'}.png` }); console.log(item, await p.trouble()); } catch (e) { console.log(item, e.message.slice(0, 400)); } finally { await p.close(); }
}
