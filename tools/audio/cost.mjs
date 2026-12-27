// Prints what each track costs to play and to prepare, one at a time on one page.
// Run with: tools/limited.sh node tools/audio/cost.mjs [id ...]
import { TRACKS } from '../../src/audio/tracks.js';
import { measure } from './check.mjs';

const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TRACKS);
for (const r of await measure(ids.flatMap((id) => [['measureBuild', id], ['measureCost', id]]), { pages: 1 })) console.log(JSON.stringify(r).replaceAll('"', ''));
