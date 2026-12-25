// What the opening reading can make of the player (LeaderTypeDef). GDD section 8.
const front = [{ action: 'bridge_blade', count: 2 }, { action: 'bridge_cut', count: 2 }];

export const leaders = {
  ember: {
    id: 'ember', name: 'Reeve of the Ember', description: 'Does it now. Their hand sets a whole row alight, which the risen do not get up from.',
    alignment: 52, charisma: 58, stats: { str: 2, int: 1, men: -1 }, rows: [...front, { action: 'ember_hand', count: 2 }],
    squads: ['start_leader', 'start_hodd', 'start_nettle', 'start_ember'], reserve: ['bridgehand'],
    items: { soup_flask: 2, old_cleaver: 1 }, cards: ['magician'],
  },
  sky: {
    id: 'sky', name: 'Reeve of the Weather', description: 'Goes and looks. One hard stroke of lightning at a time, and friends who fly.',
    alignment: 55, charisma: 56, stats: { agi: 2, dex: 2, hp: -4 }, rows: [...front, { action: 'sky_finger', count: 2 }],
    squads: ['start_leader', 'start_hodd', 'start_nettle', 'start_sky'], reserve: ['slinger'],
    items: { soup_flask: 2, yew_sling: 1 }, cards: ['chariot'],
  },
  stone: {
    id: 'stone', name: 'Reeve of the Pier', description: 'Stands there. Hard to shift, well thought of, and able to bring the ground up in a line.',
    alignment: 60, charisma: 60, stats: { hp: 10, vit: 2, agi: -2 }, rows: [...front, { action: 'stone_word', count: 2 }],
    squads: ['start_leader', 'start_hodd', 'start_nettle', 'start_stone'], reserve: ['bridgehand'],
    items: { soup_flask: 2, oilskin: 1 }, cards: ['star'],
  },
  dusk: {
    id: 'dusk', name: 'Reeve of the Long Evening', description: 'Waits, and watches. Weakens a row at a word, and is not at their worst in the dark.',
    alignment: 46, charisma: 56, stats: { int: 2, men: 2, hp: -4 }, rows: [...front, { action: 'dusk_word', count: 2 }],
    squads: ['start_leader', 'start_hodd', 'start_nettle', 'start_dusk'], reserve: ['slinger'],
    items: { soup_flask: 2, rime_bead: 1 }, cards: ['moon'],
  },
};
