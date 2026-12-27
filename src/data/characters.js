// Named people (CharacterDef). Those with numbers have exactly these at that level.
export const characters = {
  leader: { id: 'leader', name: 'The Courier', title: 'who read the letter' },
  osmer: {
    id: 'osmer', name: 'Osmer', title: 'Keeper of the toll at Greywatch', class: 'wizard', level: 4, unique: true,
    stats: { hp: 104, str: 46, agi: 62, int: 72, cha: 54, ali: 48, luk: 52 },
  },
  aldous_fenn: {
    id: 'aldous_fenn', name: 'Aldous Fenn', title: 'Knight and mapmaker, retired', class: 'knight', level: 3, unique: true,
    stats: { hp: 97, str: 57, agi: 58, int: 49, cha: 61, ali: 68, luk: 58 },
  },
  ysolt_marr: {
    id: 'ysolt_marr', name: 'Ysolt Marr', title: 'Marshal of the Lenn', class: 'black_knight', level: 5, unique: true,
    stats: { hp: 112, str: 66, agi: 60, int: 52, cha: 64, ali: 38, luk: 55 },
  },
};
