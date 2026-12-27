// What the opening questions can make of the player (LeaderTypeDef). Ties use the paired comparisons in newgame.js.
const reserve = [...Array(3).fill('fighter'), ...Array(3).fill('amazon'), 'griffin', 'griffin', 'octopus', 'octopus'];
export const leaders = {
  sword: { id: 'sword', name: 'The Blade', text: 'Steady in front. From the back row, a far-reaching cut at one foe.', class: 'lord_sword', own: 'own_sword', squads: ['oath_guard', 'long_reach', 'market_watch'], reserve },
  dark: { id: 'dark', name: 'The Shadow', text: 'Works from a distance, with things best not looked at.', class: 'lord_dark', own: 'own_dark', squads: ['night_ledger', 'lodgers', 'back_door'], reserve },
  ice: { id: 'ice', name: 'The Lantern', text: 'Light in front, and a whole winter from the back row.', class: 'lord_ice', own: 'own_ice', squads: ['soup_kitchen', 'white_feathers', 'lamp_bearers'], reserve },
  beast: { id: 'beast', name: 'The Drover', text: 'Strong in front; from behind, calls lightning upon every foe.', class: 'lord_beast', own: 'own_beast', squads: ['kennel', 'hill_folk', 'high_road'], reserve },
};
