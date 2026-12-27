// Named people (CharacterDef). Those with numbers have exactly these at that level.
export const characters = {
  leader: { id: 'leader', name: 'The Courier', title: 'who read the letter' },
  osmer: {
    id: 'osmer', name: 'Osmer', title: 'Keeper of the toll at Greywatch', class: 'wizard', level: 4, unique: true,
    stats: { hp: 102, str: 49, agi: 65, int: 75, cha: 51, ali: 42, luk: 54 },
  },
  aldous_fenn: {
    id: 'aldous_fenn', name: 'Aldous Fenn', title: 'Knight and mapmaker, retired', class: 'knight', level: 4, unique: true,
    stats: { hp: 98, str: 67, agi: 66, int: 57, cha: 60, ali: 65, luk: 53 },
  },
  ysolt_marr: {
    id: 'ysolt_marr', name: 'Ysolt Marr', title: 'Marshal of the Lenn', class: 'brawler', level: 5, unique: true,
    stats: { hp: 120, str: 76, agi: 72, int: 57, cha: 57, ali: 43, luk: 59 },
  },
};
