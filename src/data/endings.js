// How the campaign can end (Endings in src/core/types.js), tested from the top after the last battle. The words are in story/endings.js.
// Points are reputation, the leader's alignment, and one for each treasure and seal in the army.
import { partings, tales } from './story/endings.js';

const treasures = ['dawnbringer', 'kings_cup', 'queens_bracelet'];
const seals = ['agate', 'beryl', 'lapis', 'amber', 'cross', 'onyx', 'turquoise', 'malachite', 'sardonyx', 'amethyst', 'garnet', 'jade'].map((stone) => `seal_${stone}`);

const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const points = (min) => ({ type: 'endingPoints', min });
const has = (characterId) => ({ type: 'hasCharacter', characterId });
const carries = (items) => items.map((itemId) => ({ type: 'hasItem', itemId }));
const man = { type: 'sex', is: 'm' };
const woman = { type: 'sex', is: 'f' };
const GOOD = 125;
const FAIR = 50;

export const endings = {
  maps: ['stage25', 'wyrmrock'],
  points: [...treasures, ...seals],
  list: [
    { id: 'fortune', card: 'fortune', kind: 'middling', title: 'The War Begins', when: { type: 'mapWon', mapId: 'wyrmrock' } },
    { id: 'world', card: 'world', kind: 'good', title: 'Two Crowns, One Road', when: all(points(GOOD), ...carries([...treasures, ...seals]), has('tristam'), has('rosalind_hask'), not(has('azgarth'))) },
    { id: 'emperor', card: 'emperor', kind: 'good', title: 'The King Who Came from Nowhere', when: all(points(GOOD), ...carries(treasures), man) },
    { id: 'empress', card: 'empress', kind: 'good', title: 'The Queen Who Came from Nowhere', when: all(points(GOOD), ...carries(treasures), woman) },
    { id: 'hierophant', card: 'hierophant', kind: 'good', title: 'The General\'s Daughter', when: all(points(GOOD), man, has('rosalind_hask')) },
    { id: 'priestess', card: 'priestess', kind: 'good', title: 'The Prince and the Commander', when: all(points(GOOD), woman, has('tristam')) },
    { id: 'sun', card: 'sun', kind: 'good', title: 'East, in the Morning', when: all(points(GOOD), man, not(has('rosalind_hask'))) },
    { id: 'moon', card: 'moon', kind: 'good', title: 'East, by Night', when: all(points(GOOD), woman, not(has('tristam'))) },
    { id: 'chariot', card: 'chariot', kind: 'middling', title: 'Commander of the Host', when: all(points(FAIR), has('tristam')) },
    { id: 'hanged_man', card: 'hanged_man', kind: 'middling', title: 'A Quiet Room', when: points(FAIR) },
    { id: 'devil', card: 'devil', kind: 'bad', title: 'The Bargain Kept', when: has('azgarth') },
    { id: 'death', card: 'death', kind: 'bad', title: 'The Black Armour', when: { type: 'leaderCharisma', min: FAIR } },
    { id: 'tower', card: 'tower', kind: 'bad', title: 'One Year', when: { type: 'always' } },
  ].map((ending) => ({ ...ending, text: tales[ending.id] })),
  partings,
};
