import { opening } from './opening.js';
import { map1 } from './map1.js';
import { map2 } from './map2.js';
import { map3 } from './map3.js';
import { finale } from './finale.js';
import { endings } from './endings.js';
import { places, liberations } from './towns.js';
import { names } from './names.js';
import { questionnaire } from './questionnaire.js';
import { text } from './text.js';

export { people } from './people.js';
export { places };

export const story = {
  scenes: { ...opening, ...map1, ...map2, ...map3, ...finale, ...endings, ...liberations },
  questionnaire,
  text,
  names,
};
