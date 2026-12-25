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
import { map1 } from './maps/map1.js';
import { map2 } from './maps/map2.js';
import { map3 } from './maps/map3.js';
import { finale } from './maps/finale.js';
import { side1 } from './maps/side1.js';
import { side2 } from './maps/side2.js';
import { side3 } from './maps/side3.js';
import { side4 } from './maps/side4.js';
import { story } from './story/index.js';

export const content = {
  rules, classes, actions, items, cards, terrain, characters, leaders, squads,
  maps: { map1, side1, map2, side2, map3, side3, side4, finale },
  story,
};
