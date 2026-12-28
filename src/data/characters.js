// Named people (CharacterDef). Those with a class have exactly these numbers at that level, by day and by night.
//
// Somebody who is met more than once keeps one id, one name and one picture. `later` holds what they are at higher levels,
// and the `level` a squad gives them says which it is:
//   { character: 'corvane', level: 12 }  stage 8       { character: 'corvane', level: 21 }  stage 17
//   { character: 'corvane', level: 26 }  stages 24 and 25, his copies and himself
//   { character: 'casimir_dray', level: 11 }  the boss of stage 7       level: 18  when he joins in stage 17
// Everybody else needs no `level` in a squad. `class` may be left out too.
//
// `resist`, `affinity`, `rows` and `hires` take the place of what the class has. `side` is for conversations only.
export const characters = {
  leader: { id: 'leader', name: 'The Commander', title: 'whom the cards foretold' },

  // ---- those who can join
  osmer: {
    id: 'osmer', name: 'Osmer', title: 'Seer of Greywatch', class: 'wizard', level: 4, unique: true, faithful: true,
    stats: { hp: 102, str: 49, agi: 65, int: 75, cha: 51, ali: 42, luk: 54 },
  },
  aldous_fenn: {
    id: 'aldous_fenn', name: 'Aldous Fenn', title: 'Knight of Averne, in hiding', class: 'knight', level: 4, unique: true, faithful: true, side: 'neutral',
    stats: { hp: 98, str: 67, agi: 66, int: 57, cha: 60, ali: 65, luk: 53 },
  },
  kestrin: {
    id: 'kestrin', name: 'Kestrin', title: 'Rider of the wind', class: 'eagleman', level: 5, unique: true, side: 'neutral',
    stats: { hp: 105, str: 72, agi: 87, int: 81, cha: 71, ali: 62, luk: 68 },
  },
  halvard_brock: {
    id: 'halvard_brock', name: 'Halvard Brock', title: 'Lord of Twinroads', class: 'beast_tamer', level: 6, unique: true,
    stats: { hp: 120, str: 79, agi: 70, int: 56, cha: 53, ali: 54, luk: 46 },
  },
  morwen_thistle: {
    id: 'morwen_thistle', name: 'Morwen Thistle', title: 'Witch of the Briar Garden', class: 'witch', level: 10, unique: true,
    stats: { hp: 125, str: 74, agi: 94, int: 121, cha: 59, ali: 47, luk: 68 },
  },
  garrick_stroud: {
    id: 'garrick_stroud', name: 'Garrick Stroud', title: 'Once captain of the king\'s guard', class: 'knight', level: 9, unique: true, side: 'neutral',
    stats: { hp: 132, str: 96, agi: 89, int: 76, cha: 55, ali: 65, luk: 50 },
  },
  baruk: {
    id: 'baruk', name: 'Baruk', title: 'Beast tamer for hire', class: 'beast_tamer', level: 9, unique: true, side: 'neutral',
    stats: { hp: 141, str: 98, agi: 86, int: 69, cha: 53, ali: 43, luk: 41 },
  },
  ilse_faraday: {
    id: 'ilse_faraday', name: 'Ilse Faraday', title: 'Priestess of Saint Orra', class: 'priestess', level: 10, unique: true, side: 'neutral',
    stats: { hp: 137, str: 87, agi: 110, int: 120, cha: 59, ali: 72, luk: 61 },
  },
  vesna: {
    id: 'vesna', name: 'Vesna', title: 'Priestess of Shackle Heights', class: 'priestess', level: 12, unique: true,
    stats: { hp: 149, str: 97, agi: 123, int: 134, cha: 63, ali: 53, luk: 53 },
  },
  casimir_dray: {
    id: 'casimir_dray', name: 'Casimir Dray', title: 'One of the four generals', class: 'general', level: 11, unique: true,
    stats: { hp: 148, str: 116, agi: 122, int: 104, cha: 62, ali: 82, luk: 56 }, affinity: 55,
    resist: { physical: 55, fire: 39, ice: 45, lightning: 41, dark: 31, holy: 74 },
    rows: [{ action: 'slash', count: 2 }, { action: 'sonic_blade', count: 1 }],
    hires: ['black_knight', 'puppet_master', 'valkyrie', 'crowman', 'demon'],
    later: [{ level: 18, stats: { hp: 216, str: 158, agi: 164, int: 139, cha: 62, ali: 82, luk: 56 } }],
  },
  rosalind_hask: {
    id: 'rosalind_hask', name: 'Rosalind Hask', title: 'A general\'s daughter', class: 'battle_maiden', level: 14, unique: true, side: 'neutral',
    stats: { hp: 159, str: 110, agi: 129, int: 132, cha: 58, ali: 60, luk: 59 },
  },
  selwyn_marsh: {
    id: 'selwyn_marsh', name: 'Selwyn Marsh', title: 'Once a pupil of Malvern', class: 'mage', level: 15, unique: true, side: 'neutral',
    stats: { hp: 157, str: 98, agi: 124, int: 158, cha: 50, ali: 50, luk: 48 },
  },
  tristam: {
    id: 'tristam', name: 'Tristam', title: 'Prince of Averne', class: 'general', level: 16, unique: true, side: 'neutral',
    stats: { hp: 200, str: 145, agi: 151, int: 128, cha: 63, ali: 65, luk: 61 }, affinity: 60,
    resist: { physical: 58, fire: 41, ice: 37, lightning: 43, dark: 25, holy: 55 },
    hires: ['knight', 'swordsman', 'mage', 'priestess', 'mermaid'],
  },
  liriel: {
    id: 'liriel', name: 'Liriel', title: 'An angel, looking for her sister', class: 'cherub', level: 18, unique: true, side: 'neutral',
    stats: { hp: 173, str: 129, agi: 130, int: 173, cha: 65, ali: 75, luk: 56 },
  },
  ser_ignace: {
    id: 'ser_ignace', name: 'Ser Ignace', title: 'Dragon knight of Skyholm', class: 'dragoon', level: 17, unique: true,
    stats: { hp: 198, str: 149, agi: 131, int: 128, cha: 62, ali: 78, luk: 60 }, hires: ['fire_giant', 'red_dragon'],
  },
  dame_halla: {
    id: 'dame_halla', name: 'Dame Halla', title: 'Dragon knight of Cloudmoor', class: 'dragoon', level: 17, unique: true,
    stats: { hp: 176, str: 137, agi: 139, int: 140, cha: 62, ali: 75, luk: 64 }, hires: ['ice_giant', 'silver_dragon'],
  },
  ser_anselm: {
    id: 'ser_anselm', name: 'Ser Anselm', title: 'Dragon knight of Stormrest', class: 'dragoon', level: 21, unique: true,
    stats: { hp: 230, str: 177, agi: 155, int: 148, cha: 58, ali: 50, luk: 63 }, hires: ['fire_drake', 'ice_drake', 'dark_drake', 'wyvern'],
  },
  azgarth: {
    id: 'azgarth', name: 'Azgarth', title: 'Lord of the Underhall', class: 'archfiend', level: 18, unique: true,
    stats: { hp: 206, str: 164, agi: 153, int: 177, cha: 72, ali: 0, luk: 53 },
  },

  // ---- those who only stand in the way
  ysolt_marr: {
    id: 'ysolt_marr', name: 'Ysolt Marr', title: 'Marshal of the Lenn', class: 'brawler', level: 5, unique: true,
    stats: { hp: 120, str: 76, agi: 72, int: 57, cha: 57, ali: 43, luk: 59 },
  },
  rusk_tolland: {
    id: 'rusk_tolland', name: 'Rusk Tolland', title: 'Brigand, by the Empress\'s leave', class: 'brawler', level: 5, unique: true,
    stats: { hp: 120, str: 76, agi: 72, int: 57, cha: 57, ali: 43, luk: 59 },
  },
  mordane: {
    id: 'mordane', name: 'Mordane', title: 'The mage in Wailing Wood', class: 'mage', level: 8, unique: true,
    stats: { hp: 116, str: 63, agi: 81, int: 103, cha: 57, ali: 32, luk: 48 },
  },
  lorcan_vale: {
    id: 'lorcan_vale', name: 'Lorcan Vale', title: 'Keeper of Moonmere', class: 'werewolf', level: 7, unique: true,
    stats: { hp: 112, str: 91, agi: 92, int: 70, cha: 70, ali: 48, luk: 49 },
  },
  corvane: {
    id: 'corvane', name: 'Corvane', title: 'The Black Prince', class: 'dark_prince', level: 12, unique: true,
    stats: { hp: 162, str: 124, agi: 111, int: 104, cha: 59, ali: 46, luk: 57 }, affinity: 45,
    resist: { physical: 54, fire: 46, ice: 40, lightning: 39, dark: 55, holy: 36 },
    later: [{
      level: 21, stats: { hp: 211, str: 178, agi: 156, int: 149, cha: 63, ali: 36, luk: 57 }, affinity: 40,
      resist: { physical: 56, fire: 48, ice: 42, lightning: 41, dark: 65, holy: 26 },
    }, {
      level: 26, stats: { hp: 242, str: 208, agi: 181, int: 174, cha: 67, ali: 26, luk: 57 }, affinity: 35,
      resist: { physical: 58, fire: 50, ice: 44, lightning: 43, dark: 75, holy: 16 },
    }],
  },
  nerissa: {
    id: 'nerissa', name: 'Nerissa', title: 'Queen of the Gannet Sea', class: 'nixie', level: 13, unique: true,
    stats: { hp: 169, str: 123, agi: 127, int: 141, cha: 59, ali: 63, luk: 51 },
  },
  osric_hale: {
    id: 'osric_hale', name: 'Osric Hale', title: 'One of the four generals', class: 'general', level: 15, unique: true,
    stats: { hp: 167, str: 140, agi: 146, int: 124, cha: 61, ali: 53, luk: 59 }, affinity: 42,
    resist: { physical: 58, fire: 45, ice: 41, lightning: 49, dark: 55, holy: 37 },
    rows: [{ action: 'slash', count: 3, turns: [['slash'], ['slash'], ['falcon_stoop']] }, { action: 'slash', count: 3, turns: [['slash'], ['slash'], ['falcon_stoop']] }],
  },
  skarn: {
    id: 'skarn', name: 'Skarn', title: 'Warden of the Three Rivers', class: 'crowman', level: 16, unique: true,
    stats: { hp: 215, str: 142, agi: 167, int: 145, cha: 56, ali: 38, luk: 62 },
  },
  silvane: {
    id: 'silvane', name: 'Silvane', title: 'Mistress of Drowned Carrow', class: 'puppet_master', level: 17, unique: true,
    stats: { hp: 158, str: 102, agi: 153, int: 153, cha: 62, ali: 70, luk: 48 },
  },
  baron_loach: {
    id: 'baron_loach', name: 'Baron Loach', title: 'Governor of Marrowick', class: 'noble', level: 18, unique: true,
    stats: { hp: 221, str: 123, agi: 159, int: 159, cha: 51, ali: 31, luk: 49 }, affinity: 35,
    resist: { physical: 29, fire: 46, ice: 42, lightning: 29, dark: 69, holy: 21 },
  },
  azhira: {
    id: 'azhira', name: 'Azhira', title: 'A fallen angel', class: 'fallen_seraph', level: 19, unique: true,
    stats: { hp: 184, str: 139, agi: 157, int: 186, cha: 70, ali: 67, luk: 50 },
  },
  malachar: {
    id: 'malachar', name: 'Malachar', title: 'Master of the dead at Sealfen', class: 'sorcerer', level: 20, unique: true,
    stats: { hp: 168, str: 115, agi: 142, int: 189, cha: 60, ali: 21, luk: 45 },
  },
  bram: {
    id: 'bram', name: 'Bram', title: 'The elder of the two giants', class: 'gemini', level: 22, unique: true,
    stats: { hp: 275, str: 200, agi: 154, int: 120, cha: 54, ali: 40, luk: 45 }, affinity: 60,
    resist: { physical: 48, fire: 27, ice: 35, lightning: 39, dark: 50, holy: 30 },
  },
  bors: {
    id: 'bors', name: 'Bors', title: 'The younger of the two giants', class: 'gemini', level: 22, unique: true,
    stats: { hp: 275, str: 210, agi: 147, int: 132, cha: 58, ali: 60, luk: 55 }, affinity: 40,
    resist: { physical: 32, fire: 53, ice: 45, lightning: 41, dark: 30, holy: 50 },
  },
  iwaro: {
    id: 'iwaro', name: 'Iwaro', title: 'The shadow in the Sere', class: 'ninja_master', level: 23, unique: true,
    stats: { hp: 231, str: 183, agi: 216, int: 187, cha: 56, ali: 22, luk: 56 },
  },
  cardinal_voss: {
    id: 'cardinal_voss', name: 'Cardinal Voss', title: 'Master of Lake Hesper', class: 'noble', level: 24, unique: true,
    stats: { hp: 282, str: 153, agi: 195, int: 195, cha: 59, ali: 39, luk: 45 }, affinity: 64,
    resist: { physical: 28, fire: 47, ice: 41, lightning: 30, dark: 51, holy: 29 },
  },
  general_sabran: {
    id: 'general_sabran', name: 'General Sabran', title: 'One of the four generals', class: 'general', level: 25, unique: true,
    stats: { hp: 258, str: 200, agi: 206, int: 174, cha: 60, ali: 34, luk: 54 }, affinity: 82,
    resist: { physical: 51, fire: 54, ice: 43, lightning: 27, dark: 72, holy: 52 },
    rows: [{ action: 'slash', count: 3, turns: [['slash'], ['slash'], ['meteor']] }, { action: 'slash', count: 3, turns: [['slash'], ['slash'], ['meteor']] }],
  },
  general_thorold: {
    id: 'general_thorold', name: 'General Thorold', title: 'One of the four generals', class: 'general', level: 26, unique: true,
    stats: { hp: 276, str: 206, agi: 212, int: 179, cha: 65, ali: 62, luk: 51 }, affinity: 40,
    resist: { physical: 68, fire: 24, ice: 67, lightning: 73, dark: 63, holy: 61 },
    rows: [{ action: 'slash', count: 3, turns: [['slash'], ['slash'], ['last_toll']] }, { action: 'slash', count: 3, turns: [['slash'], ['slash'], ['last_toll']] }],
  },
  edmund_hask: {
    id: 'edmund_hask', name: 'Edmund Hask', title: 'High general of the Empire', class: 'highlander', level: 27, unique: true,
    stats: { hp: 275, str: 212, agi: 185, int: 181, cha: 64, ali: 72, luk: 50 },
  },
  ysolde: {
    id: 'ysolde', name: 'Ysolde', title: 'The Raven Empress', class: 'black_queen', level: 28, unique: true,
    stats: { hp: 287, str: 146, agi: 184, int: 247, cha: 69, ali: 45, luk: 63 },
  },
  malvern: {
    id: 'malvern', name: 'Malvern', title: 'Wisest of the mages', class: 'wise_man', level: 29, unique: true,
    stats: { hp: 328, str: 168, agi: 203, int: 255, cha: 70, ali: 37, luk: 65 },
  },
  baalgrim: {
    id: 'baalgrim', name: 'Baalgrim', title: 'The god beneath', class: 'dark_god', level: 30, unique: true,
    stats: { hp: 410, str: 255, agi: 195, int: 145, cha: 80, ali: 0, luk: 63 },
  },
  baalgrim_right: {
    id: 'baalgrim_right', name: 'The Burning Head', title: 'A head of Baalgrim', class: 'dark_god_right', level: 30, unique: true,
    stats: { hp: 412, str: 253, agi: 169, int: 176, cha: 80, ali: 0, luk: 56 },
  },
  baalgrim_left: {
    id: 'baalgrim_left', name: 'The Frozen Head', title: 'A head of Baalgrim', class: 'dark_god_left', level: 30, unique: true,
    stats: { hp: 415, str: 250, agi: 167, int: 178, cha: 80, ali: 0, luk: 53 },
  },

  // ---- those who only talk
  wrenna: { id: 'wrenna', name: 'Wrenna', title: 'Kestrin\'s sister', side: 'neutral' },
  nan_tilly: { id: 'nan_tilly', name: 'Nan Tilly', title: 'Nurse to the prince', side: 'neutral' },
  pim: { id: 'pim', name: 'Pim', title: 'A child of Shackle Heights', side: 'neutral' },
  sage_bede: { id: 'sage_bede', name: 'Bede', title: 'A wise man in Wailing Wood', side: 'neutral' },
  sage_ferran: { id: 'sage_ferran', name: 'Ferran', title: 'A wise man in the Sere', side: 'neutral' },
  witch_quince: { id: 'witch_quince', name: 'Mother Quince', title: 'A wise woman of Lake Hesper', side: 'neutral' },
  witch_damson: { id: 'witch_damson', name: 'Mother Damson', title: 'A witch of Twinroads', side: 'neutral' },
  witch_medlar: { id: 'witch_medlar', name: 'Mother Medlar', title: 'A witch of the Gannet Sea', side: 'neutral' },
  hedge_mage: { id: 'hedge_mage', name: 'Batt Underhill', title: 'Hedge mage of the Saltmarch', side: 'neutral' },
  tobit: { id: 'tobit', name: 'Tobit', title: 'Pedlar', side: 'neutral' },
  collector: { id: 'collector', name: 'Master Penhallow', title: 'Collector of rare things', side: 'neutral' },
  aelune: { id: 'aelune', name: 'Aelune', title: 'Goddess of Highwing', side: 'neutral' },
  king_ghost: { id: 'king_ghost', name: 'The First King', title: 'A ghost of Dorne', side: 'neutral' },
  ser_gawen: { id: 'ser_gawen', name: 'Ser Gawen', title: 'A holy knight', side: 'neutral' },
};
