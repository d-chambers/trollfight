// Named people (CharacterDef). Names, titles and classes come from Narrative; the numbers are here.
import { people } from './story/index.js';

const numbers = {
  leader: { level: 3, alignment: 55, charisma: 58, luck: 50, stats: {}, canLead: true },
  grumma: { level: 3, alignment: 68, charisma: 56, luck: 50, stats: { int: 2, hp: 6 }, essential: true },
  hodd: { level: 3, alignment: 60, charisma: 55, luck: 50, stats: { vit: 2 }, essential: true },
  nettle: { level: 2, alignment: 52, charisma: 52, luck: 60, stats: { agi: 2, dex: 2 }, essential: true },
  pell: { level: 3, alignment: 50, charisma: 46, luck: 65, stats: { int: 1 }, essential: true },
  tansy: { level: 4, alignment: 62, charisma: 58, luck: 55, stats: { hp: 8 } },
  isk: { level: 9, alignment: 45, charisma: 48, luck: 40, stats: { dex: 2 }, equip: { weapon: 'sextons_spade' } },
  mump: { level: 8, alignment: 45, charisma: 44, luck: 60, stats: { int: 3 } },
  rush: { level: 8, alignment: 55, charisma: 56, luck: 50, stats: { agi: 2 } },
  ottoline: { level: 12, alignment: 64, charisma: 76, luck: 45, stats: { vit: 3, hp: -10 } },
  olm: { level: 13, alignment: 55, charisma: 30, luck: 50, stats: { hp: 40, agi: -3 }, canLead: false },
  marrable: { level: 6, alignment: 45, charisma: 70, luck: 50, stats: {} },
  mags: { level: 10, alignment: 54, charisma: 50, luck: 70, stats: { agi: 2 } },
  verity: { level: 14, alignment: 40, charisma: 68, luck: 50, stats: { hp: 60, int: 4 } },
  lull: { level: 8, alignment: 45, charisma: 68, luck: 50, stats: {} },
  sib: { level: 6, alignment: 55, charisma: 54, luck: 50, stats: { int: 1, hp: 6 } },
  plumb: { level: 17, alignment: 48, charisma: 60, luck: 50, stats: {} },
  patience: { level: 16, alignment: 62, charisma: 50, luck: 60, stats: { hp: 30, agi: -2 } },
  harrow: { level: 13, alignment: 42, charisma: 72, luck: 50, stats: { hp: 30, str: 2, agi: -3 } },
  linnet: { level: 18, alignment: 38, charisma: 74, luck: 50, stats: { agi: 4, dex: 4, hp: -10 } },
  prim: { level: 19, alignment: 45, charisma: 66, luck: 50, stats: { int: 6, str: -4 } },
  white_king: { level: 20, alignment: 50, charisma: 90, luck: 50, stats: {} },
};

export const characters = Object.fromEntries(
  Object.entries(people).map(([id, { pronouns, ...person }]) => [id, { ...person, ...numbers[id] }]),
);
