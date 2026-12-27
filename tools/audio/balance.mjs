// Prints how far each section's tune sits above (+) or below (-) its accompaniment, in LU, and the share of its notes that are clearly heard.
// Run with: tools/limited.sh node tools/audio/balance.mjs [id ...]
import { TRACKS } from '../../src/audio/tracks.js';
import { NIGHT_TRACKS, measure } from './check.mjs';

const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TRACKS);
const jobs = ids.flatMap((id) => [['measureBalance', id], ...(NIGHT_TRACKS.includes(id) ? [['measureBalance', id, ['night']]] : [])]);
for (const { id, layers, sections } of await measure(jobs)) console.log(`${id} ${layers}: ${sections.map(([name, d, clear]) => `${name} ${d} (${clear})`).join(', ')}`);
