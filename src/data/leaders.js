// What the opening questions can make of the player (LeaderTypeDef). On equal points the earlier one here wins.
export const leaders = {
  sword: { id: 'sword', name: 'The Blade', text: 'Steady in front. From the back row, one wide cut at everybody.', class: 'lord_sword', own: 'own_sword', squads: ['oath_guard', 'long_reach', 'market_watch'], reserve: ['fighter', 'amazon', 'cleric'] },
  dark: { id: 'dark', name: 'The Shadow', text: 'Works from a distance, with things best not looked at.', class: 'lord_dark', own: 'own_dark', squads: ['night_ledger', 'lodgers', 'back_door'], reserve: ['fighter', 'wizard', 'skeleton'] },
  ice: { id: 'ice', name: 'The Lantern', text: 'Light in front, and a whole winter from the back row.', class: 'lord_ice', own: 'own_ice', squads: ['soup_kitchen', 'white_feathers', 'lamp_bearers'], reserve: ['fighter', 'amazon', 'hawkman'] },
  beast: { id: 'beast', name: 'The Drover', text: 'Strong, quick, and followed about by large animals.', class: 'lord_beast', own: 'own_beast', squads: ['kennel', 'hill_folk', 'high_road'], reserve: ['fighter', 'hellhound', 'amazon'] },
};
