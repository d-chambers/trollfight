import { savePng, sheet, zoom, fill } from './png.js';
import { drawToken, UNIT_IDS } from '../../src/art/units.js';
const rows = []; for (let i = 0; i < UNIT_IDS.length; i += 10) for (const palette of ['hearth', 'parade']) rows.push(UNIT_IDS.slice(i, i + 10).map((id) => drawToken(id, { palette }).bitmap()));
rows.push(...['bridgehand', 'gloomgriff'].map((id) => [0, 1, 2, 3].map((frame) => drawToken(id, { anim: 'walk', frame }).bitmap())));
savePng('.scratch/art/tokens.png', zoom(sheet(rows, { bg: '5f7a45' }), 4)); void fill;
