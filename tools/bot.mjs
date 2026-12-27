// Plays without a screen and prints how it went:
//   tools/limited.sh node tools/bot.mjs stage07 [games] [difficulty] [firstSeed]   one stage, with the army that is usual at that point
//   tools/limited.sh node tools/bot.mjs campaign [seed] [difficulty] [until]       stage after stage with one army
//   node tools/bot.mjs check [stage07]                                             what is wrong with a stage and its scenes
import { createRng } from '../src/core/rng.js';
import { begin, campaign, content, playMap, sim, suited } from './players.mjs';

const TYPES = ['sword', 'dark', 'ice', 'beast'];
/** First from a safe base; if that goes wrong, once more straight for the boss. */
const WAYS = { patient: { hold: 6 }, bold: { rush: true } };
const [mode = 'trial', ...rest] = process.argv.slice(2);
if (mode === 'check') check(...rest);
else if (mode === 'campaign') playAll(...rest);
else playOne(mode, ...rest);

/** Stages nobody has written yet are not counted. */
function check(id = '') {
  const problems = sim.validateContent(content).filter((problem) => problem.includes(id) && !/unknown maps '(stage\d\d|skyholm|cloudmoor|stormrest|underhall|wyrmrock)'/.test(problem));
  console.log(problems.join('\n') || `${id || 'everything'}: nothing wrong`);
  process.exitCode = problems.length > 0 ? 1 : 0;
}

function start(mapId, seed, difficulty) {
  if (mapId === 'trial') return begin({ seed, difficulty, mode: 'trial', leaderType: TYPES[seed % 4] });
  if (mapId === content.rules.firstMap) return begin({ seed, difficulty });
  const { army } = content.maps[mapId];
  return army ? begin({ seed, difficulty, leaderName: army.password }) : suited(mapId, { seed, difficulty });
}

function playOne(mapId, games = '20', difficulty = 'normal', first = '1') {
  if (!content.maps[mapId]) throw new Error(`There is no map '${mapId}'`);
  const results = [];
  for (let seed = Number(first); seed < Number(first) + Number(games); seed++) {
    let session;
    let end;
    let way;
    for (way of Object.keys(WAYS)) {
      session = start(mapId, seed, difficulty);
      end = playMap(session, mapId, { rng: createRng(seed), informed: true, ...WAYS[way] });
      if (end.result === 'victory') break;
    }
    const { result, days, noons } = end;
    const { game } = session;
    results.push({ seed, type: game.leaderType, way, result, reason: game.map?.reason, days, noons, minutes: Math.round(game.steps / 120) / 10, battles: game.stats.battles, won: game.stats.won, losses: game.stats.losses, freed: game.stats.freed, gold: game.gold, reputation: game.reputation, level: Math.max(...Object.values(game.units).map(({ level }) => level)) });
  }
  console.table(results);
  const won = results.filter(({ result }) => result === 'victory');
  const mean = (key) => (won.reduce((sum, entry) => sum + entry[key], 0) / Math.max(1, won.length)).toFixed(1);
  console.log(`${mapId} ${difficulty}: won ${won.length} of ${results.length}, ${won.filter(({ way }) => way === 'bold').length} of them only by a bold march on the boss; won games took ${mean('days')} days, ${mean('minutes')} minutes at normal speed, ${mean('battles')} battles`);
}

function playAll(seed = '1', difficulty = 'normal', until = undefined) {
  const { game } = campaign({ seed: Number(seed), difficulty, until, tell: (entry) => console.log(Object.entries(entry).filter(([, value]) => value !== null && value !== undefined && value.length !== 0).map(([key, value]) => `${key} ${value}`).join(', ')) });
  const problems = sim.validateGame(content, JSON.parse(JSON.stringify(game)));
  if (problems.length > 0) throw new Error(problems.join('; '));
  console.log(game.ended ? `The end: ${game.ended.id}, ${game.ended.points} points, ${game.ended.days} days, scenes of ${game.ended.partings.join(', ') || 'nobody'}` : `Stopped with ${game.mapsWon.length} stages won: ${game.mapsWon.join(' ')}`);
}
