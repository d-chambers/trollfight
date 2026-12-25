// Plays many campaigns with the headless players of players.mjs, and reports how they went.
//
//   tools/limited.sh node tools/bot.mjs                      24 campaigns a style, to the end of the game
//   --seeds 40 --from 100      how many campaigns a style, and the first seed
//   --maps map2                stop after this map
//   --side                     also play the optional maps, as those named by --maps and --sits always are
//   --styles naive             any of cautious, aggressive, naive, separated by commas
//   --sits map2                on this map the player only waits at the base; the campaign ends there
//   --gift 12000               more gold for the player who waits, to prepare with
//   --tries 3                  attempts at a map before a campaign is given up
//   --jobs 6                   processes to share the work
//   --set map.breakAfter=3,exp.bench=0   try other values of src/data/rules.js, without touching the file
//   --enemies 2                add this many levels to every enemy (or take them off)
//   --use                      also report how often each class, tactic, card and squad shape is used, and how it does
//   --json                     print the raw records
//
// Every seed gets a different answer sheet, so all leader types appear.

import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { content } from '../src/data/index.js';
import { playCampaign, STYLES, VERSION } from './players.mjs';

async function main() {
  const { values } = parseArgs({ options: {
    seeds: { type: 'string', default: '24' },
    from: { type: 'string', default: '1' },
    maps: { type: 'string', default: 'finale' },
    styles: { type: 'string', default: Object.keys(STYLES).join(',') },
    sits: { type: 'string', default: '' },
    gift: { type: 'string', default: '0' },
    tries: { type: 'string', default: '3' },
    jobs: { type: 'string', default: String(Math.min(6, availableParallelism())) },
    set: { type: 'string', default: '' },
    enemies: { type: 'string', default: '0' },
    side: { type: 'boolean', default: false },
    use: { type: 'boolean', default: false },
    json: { type: 'boolean', default: false },
  } });
  const lastMap = values.sits || values.maps.split(',').at(-1);
  if (!content.maps[lastMap]) throw new Error(`There is no map ${lastMap}`);
  const side = values.side || Boolean(content.maps[lastMap].opens);
  const tasks = values.styles.split(',').flatMap((styleName) => Array.from({ length: Number(values.seeds) }, (_, index) =>
    ({ seed: Number(values.from) + index, styleName, lastMap, side, sitsOn: values.sits, gift: Number(values.gift), tries: Number(values.tries) })));
  const records = await share(tasks, Number(values.jobs), values);
  if (values.json) return console.log(JSON.stringify(records));
  if (values.set || values.enemies !== '0') console.log(`On trial: ${values.set || 'the rules as they are'}, enemy levels ${values.enemies}.`);
  report(records);
  if (values.use) reportUse(records);
}

/** Hands each free worker the next task. Records come back in the order of the tasks, whoever finishes first. */
async function share(tasks, jobs, changes) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, tasks.length) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { set: changes.set, enemies: Number(changes.enemies) } });
    let current;
    const give = () => {
      if (next >= tasks.length) return void worker.terminate().then(resolve);
      current = next++;
      worker.postMessage(tasks[current]);
    };
    worker.on('message', (records) => {
      results[current] = records;
      give();
    });
    worker.on('error', (error) => reject(new Error(`${JSON.stringify(tasks[current])}: ${error.stack}`)));
    give();
  })));
  return results.flat();
}

/** Puts the values on trial into this worker's own copy of the content. */
function change({ set, enemies }) {
  for (const entry of set.split(',').filter(Boolean)) {
    const [path, value] = entry.split('=');
    const keys = path.split('.');
    const last = keys.pop();
    const table = keys.reduce((inner, key) => inner?.[key], content.rules);
    if (typeof table?.[last] !== 'number' || !Number.isFinite(Number(value))) throw new Error(`--set ${entry}: no such number in the rules`);
    table[last] = Number(value);
  }
  if (enemies === 0) return;
  const members = Object.values(content.maps).flatMap((map) => map.enemies)
    .filter(({ side }) => side !== 'neutral')
    .flatMap((band) => band.members ?? content.squads[band.template].members);
  // A named character's level is in the character, and a template may serve several squads: each is raised once.
  for (const one of new Set(members.map((member) => (member.character ? content.characters[member.character] : member)))) {
    one.level = Math.max(1, one.level + enemies);
  }
}

// ---------------------------------------------------------------- the reports

const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const show = (value, digits = 1) => (Number.isFinite(value) ? value.toFixed(digits) : '-');
const percent = (part, whole) => show((100 * part) / whole, 0);
const isWin = ({ outcome }) => outcome === 'victory';

function report(records) {
  console.log(`Players version ${VERSION}. Days, minutes and the columns after them are for won maps.`);
  const groups = Object.groupBy(records, ({ map, style }) => `${map} ${style}`);
  const names = Object.keys(groups).sort((a, b) => Object.keys(content.maps).indexOf(a.split(' ')[0]) - Object.keys(content.maps).indexOf(b.split(' ')[0]));
  console.table(Object.fromEntries(names.map((name) => {
    const all = groups[name];
    const first = all.filter(({ attempt }) => attempt === 1);
    const won = all.filter(isWin);
    const of = (field) => mean(won.map((record) => record[field]));
    return [name, {
      runs: first.length,
      'win 1st %': percent(first.filter(isWin).length, first.length),
      'win any %': percent(won.length, first.length),
      lost: all.filter(({ outcome }) => outcome === 'defeat').length,
      stalled: all.filter(({ outcome }) => outcome === 'stalled').length,
      days: show(median(won.map(({ days }) => days))),
      minutes: show(of('minutes'), 0),
      battles: show(of('battles'), 0),
      'battles won %': percent(of('battlesWon'), of('battles')),
      fallen: show(of('losses')),
      gold: show(of('gold'), 0),
      rep: show(of('reputation'), 0),
      levels: `${show(of('levelStart'))}-${show(of('levelEnd'))}`,
      leader: show(of('leaderLevel')),
      army: show(of('army'), 0),
    }];
  })));
  const leaders = Object.groupBy(records.filter(({ attempt }) => attempt === 1), ({ leader }) => leader);
  console.log('Maps won at the first attempt, by leader type:', Object.entries(leaders)
    .map(([id, list]) => `${id} ${percent(list.filter(isWin).length, list.length)}% of ${list.length}`).join(', '));
}

/** Things nobody used are listed too: they are the ones to look at. */
function reportUse(records) {
  const total = {};
  for (const { use } of records) {
    for (const [group, entries] of Object.entries(use)) {
      for (const [id, entry] of Object.entries(entries)) {
        const sum = ((total[group] ??= {})[id] ??= {});
        for (const [key, value] of Object.entries(entry)) sum[key] = (sum[key] ?? 0) + value;
      }
    }
  }
  const known = {
    class: Object.values(content.classes).filter(({ side }) => side !== 'enemy').map(({ id }) => id),
    card: Object.keys(content.cards),
  };
  for (const group of ['class', 'tactic', 'card', 'shape']) {
    const entries = total[group] ?? {};
    const uses = Object.values(entries).reduce((sum, { n }) => sum + n, 0);
    const rows = Object.entries(entries).filter(([, { n }]) => group !== 'shape' || n >= uses / 200).sort(([, a], [, b]) => b.n - a.n);
    console.log(`\n${group}: ${uses} uses in battle`);
    console.table(Object.fromEntries(rows.map(([id, { n, won, dealt, fell, level }]) => [id, {
      'use %': show((100 * n) / uses),
      'won %': percent(won, n),
      ...(dealt === undefined ? {} : { 'done a battle': show(dealt / n, 0), 'fell %': show((100 * fell) / n), level: show(level / n) }),
    }])));
    const unused = known[group]?.filter((id) => !entries[id]) ?? [];
    if (unused.length > 0) console.log(`never used: ${unused.join(', ')}`);
  }
}

if (isMainThread) await main();
else {
  change(workerData);
  parentPort.on('message', (task) => parentPort.postMessage(playCampaign(content, task).records));
}
