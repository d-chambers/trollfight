// Every map, in the order of the campaign.

import { stage01 } from './stage01.js';
import { stage02 } from './stage02.js';
import { stage03 } from './stage03.js';
import { stage04 } from './stage04.js';
import { stage05 } from './stage05.js';
import { stage06 } from './stage06.js';
import { stage07 } from './stage07.js';
import { stage08 } from './stage08.js';
import { stage09 } from './stage09.js';
import { stage10 } from './stage10.js';
import { stage11 } from './stage11.js';
import { stage12 } from './stage12.js';
import { stage13 } from './stage13.js';
import { stage14 } from './stage14.js';
import { stage15 } from './stage15.js';
import { stage16 } from './stage16.js';
import { stage17 } from './stage17.js';
import { stage18 } from './stage18.js';
import { stage19 } from './stage19.js';
import { stage20 } from './stage20.js';
import { stage21 } from './stage21.js';
import { stage22 } from './stage22.js';
import { stage23 } from './stage23.js';
import { stage24 } from './stage24.js';
import { stage25 } from './stage25.js';
import { skyholm } from './skyholm.js';
import { cloudmoor } from './cloudmoor.js';
import { stormrest } from './stormrest.js';
import { underhall } from './underhall.js';
import { wyrmrock } from './wyrmrock.js';
import { trial } from './trial.js';

const list = [
  stage01, stage02, stage03, stage04, stage05, stage06, stage07, stage08,
  stage09, stage10, stage11, stage12, stage13, stage14, stage15, stage16,
  stage17, stage18, stage19, stage20, stage21, stage22, stage23, stage24,
  stage25, skyholm, cloudmoor, stormrest, underhall, wyrmrock, trial,
];

export const maps = Object.fromEntries(list.filter(Boolean).map((map) => [map.id, map]));
