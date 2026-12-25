// The Standing Court. Design notes in docs/GDD.md section 10.
import { terrain, overlay } from './finale_terrain.js';
import { line, site, scene, watch, relief } from './helpers.js';

const rime = { accessory: 'rime_bead' };
const all = (...of) => ({ type: 'all', of });
const down = (squadId) => ({ type: 'squadDefeated', squadId });
const not = (of) => ({ type: 'not', of });
/** Set when the hall marches. Prim keeps the hour: if they have been beaten by then, nobody gives the word. */
const struck = { type: 'flag', flag: 'finale_struck' };
/** Set when the King sets out for the door. */
const out = { type: 'flag', flag: 'finale_king_out' };
const calm = not({ type: 'inBattle' });
const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const flag = (name) => ({ type: 'flag', flag: name });
const march = (squadId) => ({ type: 'order', squadId, order: { type: 'capture', sites: ['court_door'] } });
const quarried = { type: 'mapWon', mapId: 'side3' };
const say = (text) => ({ type: 'message', text });
const king = (row) => ({ character: 'white_king', row, col: 0, leader: true });

const HALL = ['door_steady', 'court_wagons', 'pupils', 'rush_drums', 'quarry_gang', 'prim_guard', 'left_aisle', 'right_aisle', 'black_guard', 'late_arrivals'];

/** Once the hall has marched the King reads on: from noon the next day, two squads more every six hours, each stronger. */
const pages = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => ({ day: 10 + Math.floor((index + 2) / 4), hour: (12 + 6 * index) % 24, level: 21 + index }));
const page = ({ day, hour, level }, index) => [
  { id: `page_${index}_steady`, name: 'The Next Page', x: 24.5, y: 9.5, order: { type: 'capture', sites: ['court_door'] }, when: all({ type: 'time', day, hour }, struck), gold: 0, members: line(level, ['banneret', 0, 1], ['pale_guard', 0, 0], ['gravedancer', 0, 2], ['thornbow', 1, 0], ['mourner', 1, 1]) },
  { id: `page_${index}_drums`, name: 'The Same Page, Read Twice', x: 24.5, y: 9.5, order: { type: 'capture', sites: ['court_door'] }, when: all({ type: 'time', day, hour }, struck), tactic: 'weak', gold: 0, members: line(level, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['candlebearer', 1, 2], ['drummer', 1, 0]) },
];

export const finale = {
  id: 'finale', name: 'The Standing Court',
  briefing: 'Get past the Keeper of the Hour and reach the King. He will not fall once. Bring everyone.',
  width: 28, height: 18, terrain, overlay, theme: 'court', music: 'finale', startHour: 8,
  sites: [site('court_door', 3, 9, 'player', { income: 400, revives: true }), site('standing_court', 24, 9, 'enemy', { income: 0 })],
  enemies: [
    { id: 'door_steady', name: 'The First Hundred', x: 12.5, y: 7.5, order: { type: 'guard', radius: 4 }, gold: 0, members: line(18, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['mourner', 1, 0], ['candlebearer', 1, 2]) },
    { id: 'court_wagons', name: 'The Carts', x: 12.5, y: 11.5, order: { type: 'guard', radius: 4 }, gold: 0, members: line(18, ['candlebearer', 1, 2], ['bonewagon', 0, 0], ['bonewagon', 1, 0]) },
    { id: 'pupils', name: 'Seven Pupils, by Height', x: 16.5, y: 11.5, order: { type: 'guard', radius: 3 }, when: flag('story_class_walks'), gold: 0, members: line(16, ['paleling', 0, 1], ['paleling', 0, 0], ['paleling', 0, 2], ['paleling', 1, 0], ['paleling', 1, 2]) },
    { id: 'rush_drums', name: 'The Drums', x: 16.5, y: 7.5, order: { type: 'guard', radius: 3 }, when: flag('story_rush_refused'), gold: 0, members: line(17, ['drummer', 1, 1], ['stonefist', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['drummer', 1, 0]) },
    // Only for those who won the quarry, and come here stronger for it.
    { id: 'quarry_gang', name: 'The Quarry Gang', x: 15.5, y: 9.5, order: { type: 'guard', radius: 3 }, when: quarried, gold: 0, members: line(17, ['stonefist', 0, 2], ['barrow_giant', 0, 0], ['stormcaller', 1, 0, rime], ['hearthmother', 1, 1]) },
    { id: 'black_guard', name: 'Those Who Stayed', x: 19.5, y: 6.5, order: { type: 'hunt', target: 'nearest' }, when: { type: 'time', day: 1, hour: 18 }, tactic: 'leader', gold: 0, members: line(18, ['banneret', 0, 1], ['gravedancer', 0, 0], ['gravedancer', 0, 2], ['stormcaller', 1, 0, rime], ['hearthmother', 1, 2]) },
    { id: 'prim_guard', name: 'The Hour', x: 18.5, y: 9.5, order: { type: 'guard', radius: 2 }, tactic: 'strong', gold: 500, members: line(19, ['prim', 1, 1], ['tollwarden', 0, 0], ['tollwarden', 0, 1], ['stormcaller', 1, 0, rime], ['drummer', 1, 2]) },
    { id: 'left_aisle', name: 'The Left Aisle', x: 21.5, y: 7.5, order: { type: 'guard', radius: 3 }, when: { type: 'not', of: flag('story_linnet_sent') }, gold: 0, members: line(18, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['tollwarden', 0, 2], ['hearthmother', 1, 1], ['thornbow', 1, 0]) },
    { id: 'right_aisle', name: 'The Right Aisle', x: 21.5, y: 11.5, order: { type: 'guard', radius: 3 }, gold: 0, members: line(18, ['stonefist', 0, 1], ['pale_guard', 0, 0], ['stonefist', 0, 2], ['stormcaller', 1, 1, rime], ['mourner', 1, 0]) },
    { id: 'late_arrivals', name: 'Late Arrivals', x: 24.5, y: 9.5, order: { type: 'capture', sites: ['court_door'] }, when: { type: 'time', day: 2, hour: 6 }, gold: 0, members: line(18, ['banneret', 0, 1], ['gravedancer', 0, 0], ['gravedancer', 0, 2], ['thornbow', 1, 0], ['hearthmother', 1, 1]) },
    { id: 'king_first', name: 'The White King', x: 24.5, y: 9.5, order: { type: 'hold' }, boss: true, gold: 0, members: [king(0), { class: 'pale_guard', level: 20, row: 0, col: 2 }, { class: 'candlebearer', level: 20, row: 1, col: 2 }] },
    { id: 'king_last', name: 'Osk Underspan', x: 24.5, y: 9.5, order: { type: 'capture', sites: ['court_door'] }, boss: true, tactic: 'best', when: { type: 'squadDefeated', squadId: 'king_first' }, gold: 0, members: [king(1), { class: 'pale_guard', level: 20, row: 0, col: 0 }, { class: 'pale_guard', level: 20, row: 0, col: 1 }, { class: 'pale_guard', level: 20, row: 0, col: 2 }] },
    ...pages.flatMap(page),
  ],
  events: [
    once('gang_seen', quarried, say('The gang from the quarry got to Halt before you. They have been put in the middle of the hall, and asked to mind their boots.')),
    once('prim_down', { type: 'squadDefeated', squadId: 'prim_guard' }, scene('finale_prim')),
    once('boss', { type: 'inBattle', squadId: 'king_first' }, scene('finale_king')),
    once('king_rises', all(down('king_first'), not(down('king_last')), not(out), calm), scene('finale_rises')),
    // Beaten on his way to us, he is carried back to his place, where he appears.
    once('king_carried', all(down('king_first'), not(down('king_last')), out, calm), scene('finale_rises_far')),
    once('drums_dusk', { type: 'time', day: 1, hour: 18 }, say('It is dark in the hall. Someone who was standing still has begun to walk.')),
    watch('court_door', 'the Court Door'),
    ...relief('finale_early', { base: 'court_door', left: 60, level: 18, classes: ['tollwarden', 'tollwarden', 'thornbow', 'hearthmother'], money: 1000 }),
    ...relief('finale_late', { base: 'court_door', after: 'finale_early', left: 50, level: 18, classes: ['banneret', 'stonefist', 'thornbow', 'hearthmother'], money: 1000 }),
    once('glass', all({ type: 'time', day: 5, hour: 8 }, not(down('prim_guard')), not(down('king_first')), calm), scene('finale_glass')),
    once('king_warning', all({ type: 'time', day: 8, hour: 20 }, not(struck), not(down('prim_guard')), not(down('king_first')), calm), scene('finale_warning')),
    once('hall_empties', all({ type: 'time', day: 9, hour: 20 }, not(down('prim_guard')), not(down('king_first'))), ...HALL.map(march), { type: 'flag', flag: 'finale_struck', value: true }, say('The reading has stopped. All down the hall the rows have turned round to face the door. They are coming together. The King has stayed behind, with his paper.')),
    once('king_alone', all({ type: 'time', day: 9, hour: 20 }, down('prim_guard'), not(struck), not(down('king_first')), calm), scene('finale_alone')),
    once('king_walks', all({ type: 'time', day: 10, hour: 20 }, not(down('king_first'))), march('king_first'), { type: 'flag', flag: 'finale_king_out', value: true }, say('The King is walking to the Court Door, reading.')),
    once('king_walks_seen', all({ type: 'time', day: 10, hour: 20 }, not(down('king_first')), calm), scene('finale_walks')),
    ...pages.map(({ day, hour }, index) => once(`page_${index + 1}`, all({ type: 'time', day, hour }, struck),
      say(index === 0 ? 'The King has begun again. Every name he reads gets up, a little stronger than the last. It will not stop while he can read.' : 'Down the hall, another page turns.'))),
  ],
  goals: [
    { text: 'Get past the Keeper of the Hour', when: { type: 'squadDefeated', squadId: 'prim_guard' } },
    { text: 'Defeat the White King', when: { type: 'squadDefeated', squadId: 'king_last' } },
  ],
  win: { type: 'squadDefeated', squadId: 'king_last' },
  lose: { type: 'siteOwner', siteId: 'court_door', side: 'enemy' },
  intro: 'finale_intro', outro: 'finale_outro', unlocks: [],
};
