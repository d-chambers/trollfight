// All game content. The shape is `Content` in src/core/types.js.
import { rules } from './rules.js';
import { classes } from './classes.js';
import { actions } from './actions.js';
import { items } from './items.js';
import { cards } from './cards.js';
import { terrain } from './terrain.js';
import { characters } from './characters.js';
import { leaders } from './leaders.js';
import { squads } from './squads.js';
import { stage01 } from './maps/stage01.js';
import { trial } from './maps/trial.js';
import { story } from './story/index.js';

export const content = { rules, classes, actions, items, cards, terrain, characters, leaders, squads, maps: { stage01, trial }, story };
