// Keeps saved games of a build, so that later builds can prove they still load them (../saves.test.js).
// Run once for every build that players get, on the sources of that build:
//
//   node test/sim/saves/make.mjs <folder that holds src/> <commit>
//
// Writes <commit>.json: { version, saves: [{ when, data }] }, one save for each kind of moment in the first map.

import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [folder, commit] = process.argv.slice(2);
const load = (path) => import(pathToFileURL(resolve(folder, 'src', path)));
const { content } = await load('data/index.js');
const sim = await load('sim/index.js');

const answers = content.story.questionnaire.map((question) => question.answers[0].id);
const game = sim.createGame(content, { seed: 5, leaderName: 'Bo', answers });
const saves = [];
const keep = (when) => saves.push({ when, data: structuredClone(game) });
const issue = (command) => sim.issue(content, game, command).ok;
const has = (when) => saves.some((save) => save.when === when);

while (saves.length < 6) {
  const now = sim.activity(game);
  if (now === 'dialogue') {
    if (!has('dialogue') && game.map) keep('dialogue');
    const { choices } = sim.dialogueView(content, game);
    issue(choices.length ? { type: 'dialogueChoose', choiceId: choices.at(-1).id } : { type: 'dialogueNext' });
  } else if (now === 'camp') {
    keep('camp');
    issue({ type: 'startMap', mapId: game.mapsOpen[0] });
  } else if (now === 'march' || now === 'battle') {
    if (now === 'battle' && !has('battle') && game.map.battle.log.length > 3) keep('battle');
    const deployed = Object.values(game.map.deployed);
    if (now === 'march' && !has('pushed') && deployed.some((squad) => squad.state === 'pushed')) keep('pushed');
    if (!has('march') && game.map.tick === 400) keep('march');
    if (!has('late') && game.stats.battles === 8) keep('late');
    if (now === 'march' && game.map.tick % 400 === 0) {
      const { sites } = content.maps[game.map.id];
      Object.keys(game.squads).forEach((squadId, index) => {
        issue({ type: 'deploy', squadId, siteId: sites.find((site) => site.type === 'base').id });
        const { x, y } = sites[(index + 2) % 6];
        issue({ type: 'move', squadId, to: { x: x + 0.5, y: y + 0.5 } });
      });
    }
    sim.step(content, game);
    sim.drainEvents(game);
  } else {
    throw new Error(`Stopped at ${now} with ${saves.map((save) => save.when)}`);
  }
}
writeFileSync(new URL(`${commit}.json`, import.meta.url), `${JSON.stringify({ version: sim.SAVE_VERSION, saves })}\n`);
