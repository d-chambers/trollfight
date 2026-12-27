// Plays maps to the end and prints how it went: `tools/limited.sh node tools/bot.mjs [stage01|trial] [games] [difficulty]`.
import { createRng } from '../src/core/rng.js';
import { begin, content, playMap, sim } from './players.mjs';

if (process.argv[2] === 'check') {
  // `node tools/bot.mjs check stage03`: what is wrong with one stage and its scenes. Stages nobody has written yet are not counted.
  const [, , , id = ''] = process.argv;
  const problems = sim.validateContent(content).filter((problem) => problem.includes(id) && !/unknown maps '(stage\d\d|skyholm|cloudmoor|stormrest|underhall|wyrmrock)'/.test(problem));
  console.log(problems.join('\n') || `${id || 'everything'}: nothing wrong`);
  process.exit(problems.length > 0 ? 1 : 0);
}

const [mapId = 'trial', games = '20', difficulty = 'normal'] = process.argv.slice(2);
const types = ['sword', 'dark', 'ice', 'beast'];
const results = [];
for (let seed = 1; seed <= Number(games); seed++) {
  const session = begin({ seed, difficulty, mode: mapId === 'trial' ? 'trial' : 'campaign', leaderType: types[seed % 4] });
  const { result, days, noons } = playMap(session, mapId, { rng: createRng(seed) });
  const { game } = session;
  const seconds = Math.round(game.steps / 20);
  results.push({ seed, type: game.leaderType, result, reason: game.map?.reason, days, noons, minutes: Math.round(seconds / 6) / 10, battles: game.stats.battles, won: game.stats.won, losses: game.stats.losses, freed: game.stats.freed, gold: game.gold, reputation: game.reputation, level: Math.max(...Object.values(game.units).map(({ level }) => level)) });
}
console.table(results);
const won = results.filter(({ result }) => result === 'victory');
const mean = (key) => (won.reduce((sum, entry) => sum + entry[key], 0) / Math.max(1, won.length)).toFixed(1);
console.log(`${mapId} ${difficulty}: won ${won.length} of ${results.length}; won games took ${mean('days')} days, ${mean('minutes')} minutes at normal speed, ${mean('battles')} battles`);
