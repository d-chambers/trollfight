import { opening } from './opening.js';
import { map1 } from './map1.js';
import { map2 } from './map2.js';
import { map3 } from './map3.js';
import { finale } from './finale.js';
import { endings } from './endings.js';
import * as side1 from './side1.js';
import * as side2 from './side2.js';
import * as side3 from './side3.js';
import * as side4 from './side4.js';
import { places as townPlaces, liberations } from './towns.js';
import { names } from './names.js';
import { questionnaire } from './questionnaire.js';
import { text } from './text.js';
import { people as cast } from './people.js';

const sides = [side1, side2, side3, side4];
const merged = (own, key) => Object.assign({}, own, ...sides.map((side) => side[key]));

export const people = merged(cast, 'people');
export const places = merged(townPlaces, 'places');

export const story = {
  scenes: merged(merged({ ...opening, ...map1, ...map2, ...map3, ...finale, ...endings, ...liberations }, 'scenes'), 'liberations'),
  questionnaire,
  text: merged(text, 'text'),
  names,
};
