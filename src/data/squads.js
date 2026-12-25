// Reusable squad line-ups (SquadTemplate). Written front row first; column 0 is the squad's own left.
const m = (cls, row, col, level, more = {}) => ({ class: cls, level, row, col, ...more });
const who = (character, row, col, more = {}) => ({ character, row, col, ...more });
const lead = { leader: true };

const fourth = (id, large) => ({
  id, name: "Pell's Company", members: [m(large, 0, 0, 2), m('bridgehand', 0, 2, 2), m('slinger', 1, 0, 2), who('pell', 1, 2, lead)],
});

export const squads = {
  start_leader: { id: 'start_leader', name: "The Reeve's Own", members: [m('bridgehand', 0, 0, 2), who('leader', 0, 1, lead), m('bridgehand', 0, 2, 2), who('grumma', 1, 1)] },
  start_hodd: { id: 'start_hodd', name: 'Bridge Office', members: [m('bridgehand', 0, 0, 2), who('hodd', 0, 1, lead), m('bridgehand', 0, 2, 2), m('slinger', 1, 0, 2)] },
  start_nettle: { id: 'start_nettle', name: 'First Across', members: [m('bridgehand', 0, 0, 2), m('bridgehand', 0, 1, 2), m('mudcaller', 1, 0, 2), who('nettle', 1, 1, lead)] },
  start_ember: fourth('start_ember', 'bridgewyrm'),
  start_sky: fourth('start_sky', 'gloomgriff'),
  start_stone: fourth('start_stone', 'cragling'),
  start_dusk: fourth('start_dusk', 'mossback'),
};
