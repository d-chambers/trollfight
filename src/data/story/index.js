import { names } from './names.js';
import { questions } from './questions.js';
import { scenes as common } from './scenes.js';
import { scenes as stage01 } from './stage01.js';
import { scenes as stage02 } from './stage02.js';
import { scenes as stage03 } from './stage03.js';
import { scenes as stage04 } from './stage04.js';
import { scenes as stage05 } from './stage05.js';
import { scenes as stage06 } from './stage06.js';
import { scenes as stage07 } from './stage07.js';
import { scenes as stage08 } from './stage08.js';
import { scenes as stage09 } from './stage09.js';
import { scenes as stage10 } from './stage10.js';
import { scenes as stage11 } from './stage11.js';
import { scenes as stage12 } from './stage12.js';
import { scenes as stage13 } from './stage13.js';
import { scenes as stage14 } from './stage14.js';
import { scenes as stage15 } from './stage15.js';
import { scenes as stage16 } from './stage16.js';
import { scenes as stage17 } from './stage17.js';
import { scenes as stage18 } from './stage18.js';
import { scenes as stage19 } from './stage19.js';
import { scenes as stage20 } from './stage20.js';
import { scenes as stage21 } from './stage21.js';
import { scenes as stage22 } from './stage22.js';
import { scenes as stage23 } from './stage23.js';
import { scenes as stage24 } from './stage24.js';
import { scenes as stage25 } from './stage25.js';
import { scenes as skyholm } from './skyholm.js';
import { scenes as cloudmoor } from './cloudmoor.js';
import { scenes as stormrest } from './stormrest.js';
import { scenes as underhall } from './underhall.js';
import { scenes as wyrmrock } from './wyrmrock.js';

const list = [
  stage01, stage02, stage03, stage04, stage05, stage06, stage07, stage08,
  stage09, stage10, stage11, stage12, stage13, stage14, stage15, stage16,
  stage17, stage18, stage19, stage20, stage21, stage22, stage23, stage24,
  stage25, skyholm, cloudmoor, stormrest, underhall, wyrmrock,
].flat();

export const story = { scenes: { ...common, ...Object.fromEntries(list.map((scene) => [scene.id, scene])) }, questions, names };
