// Every piece of music by id. The notes are in score/, in the notation described at the top of
// theory.js; docs/AUDIO.md says what each piece is for. One motif runs through the older pieces and the
// endings, a held note, a drop of a fifth and a step back up (`A4:3 D4:1 F4:2`), in minor for the war.
// `resume: true`: the track goes on where it stopped when it comes back. `loop: false`: it plays once.

import { battle, battle_boss, battle_losing, battle_winning, last_boss, villain } from './score/battle.js';
import { bonus, credits, ending, ending_bad, ending_middle } from './score/endings.js';
import { camp, chart, questionnaire, temple, title } from './score/scenes.js';
import { advance, frost, march, sands, sea, siege, sky } from './score/stages.js';
import { card, defeat, liberation, sorrow, victory } from './score/verdicts.js';

export const TRACKS = {
  title, questionnaire, camp, chart, temple,
  map1: march, map2: advance, siege, sea, sands, frost, sky, bonus,
  battle, battle_winning, battle_losing, battle_boss, villain, last_boss,
  card, liberation, sorrow, victory, defeat,
  ending, ending_middle, ending_bad, credits,
};

/** The pieces for stages, which change players at night. */
export const STAGE_TRACKS = ['map1', 'map2', 'siege', 'sea', 'sands', 'frost', 'sky'];

/** Other names in use. */
export const ALIASES = {
  world: 'camp', army: 'camp', march: 'map1', advance: 'map2', march_pressing: 'map2', battle_even: 'battle', boss: 'battle_boss', card_drawn: 'card',
  town_freed: 'liberation', stage_won: 'victory', stage_lost: 'defeat', ending_good: 'ending',
};
