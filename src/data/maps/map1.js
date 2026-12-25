// The Low Bridges: the tutorial map. Design notes in docs/GDD.md section 10.
import { terrain, overlay } from './map1_terrain.js';
import { line, site, buried, scene, gold, item, freed, deadlines, watch, sortie, relief, lastMarch, levies, baseTaken } from './helpers.js';

const frost = { accessory: 'rime_bead' };
const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
/** A lesson, shown once and only when no battle is waiting. */
const lesson = (id, when) => once(`lesson_${id}`, id === 'tut_battle' ? when : all(when, { type: 'not', of: { type: 'inBattle' } }), scene(id));

const LEVIES = {
  soakham: [9, 10, ['bridgehand', 0, 1], ['paleling', 0, 0], ['pale_guard', 0, 2], ['slinger', 2, 1]],
  pennywade: [11, 22, ['paradesman', 0, 1], ['paradesman', 0, 0], ['mourner', 2, 1], ['slinger', 2, 2]],
  eelmarket: [20, 8, ['bridgehand', 0, 1], ['paleling', 0, 0], ['pale_guard', 0, 2], ['slinger', 2, 1]],
  crook_ferry: [22, 19, ['paradesman', 0, 1], ['paradesman', 0, 0], ['mourner', 2, 1], ['slinger', 2, 2]],
  nether_tilt: [32, 25, ['bridgehand', 0, 1], ['paleling', 0, 0], ['pale_guard', 0, 2], ['slinger', 2, 1]],
  upper_ditch: [33, 9, ['paradesman', 0, 1], ['paradesman', 0, 0], ['mourner', 2, 1], ['slinger', 2, 2]],
  second_helping: [36, 18, ['bridgehand', 0, 1], ['paleling', 0, 0], ['pale_guard', 0, 2], ['slinger', 2, 1]],
};

export const map1 = {
  id: 'map1', name: 'The Low Bridges',
  briefing: 'Free the towns along the two rivers, then drive Marshal Marrable out of the Widewater School. Always leave a squad at Mudwick Span: if the Parade holds it for six hours, we have lost.',
  width: 48, height: 32, terrain, overlay, theme: 'marsh', music: 'map1', startHour: 8,
  sites: [
    site('mudwick_span', 4, 16, 'player', { income: 100 }),
    site('widewater_school', 43, 15, 'enemy', { income: 0 }),
    site('soakham', 9, 10, 'enemy', { income: 70, alignment: 45, shop: ['old_cleaver', 'yew_sling', 'oilskin', 'pot_lid', 'soup_flask'], hire: ['bridgehand', 'slinger'], onLiberate: freed('lib_soakham') }),
    site('pennywade', 11, 22, 'enemy', { income: 70, alignment: 25, onLiberate: freed('lib_pennywade') }),
    site('eelmarket', 20, 8, 'enemy', { income: 100, alignment: 55, shop: ['bridge_iron', 'knuckle_rags', 'thick_shawl', 'saddle_bells', 'soup_flask', 'honest_bread'], hire: ['mudcaller'], onLiberate: freed('map1_tansy') }),
    site('crook_ferry', 22, 19, 'enemy', { income: 80, alignment: 80, shop: ['ash_staff', 'good_ladle', 'ember_bead', 'sky_bead', 'clay_bead', 'soup_flask'], hire: ['souptender'], onLiberate: freed('lib_crook_ferry') }),
    site('nether_tilt', 32, 25, 'enemy', { income: 90, alignment: 30, onLiberate: freed('lib_nether_tilt') }),
    site('upper_ditch', 33, 9, 'enemy', { income: 90, alignment: 88, shop: ['lucky_penny', 'ember_bead', 'soup_flask', 'second_helping', 'songbook'], onLiberate: freed('lib_upper_ditch') }),
    site('drowned_bell', 12, 16, 'neutral', { income: 20, alignment: 65, onLiberate: [scene('lib_drowned_bell')] }),
    site('second_helping', 36, 18, 'enemy', { income: 20, alignment: 78, onLiberate: [scene('lib_second_helping')] }),
    site('toll_house_under', 24, 28, 'neutral', { searchRadius: 1.5, onReveal: [gold(300), scene('map1_toll_house')] }),
    site('grudge_island', 22, 3, 'neutral', { searchRadius: 1, onReveal: [{ type: 'drawCard' }, scene('map1_grudge_island')] }),
    buried('buried_lunch', 'Somebody\'s Lunch', 3, 27, 'Under the tree roots: a lunch box, a four-leaf nettle and a note saying HANDS OFF.', [item('four_leaf_nettle')]),
  ],
  enemies: [
    { id: 'soakham_watch', name: 'Soakham Watch', x: 9.5, y: 10.5, order: { type: 'hold' }, gold: 40, members: line(2, ['paleling', 0, 1], ['paleling', 0, 0], ['paleling', 0, 2]) },
    { id: 'pennywade_walkers', name: 'Pennywade Walkers', x: 11.5, y: 22.5, order: { type: 'hold' }, gold: 50, members: line(2, ['paradesman', 0, 1], ['paleling', 0, 0], ['paleling', 0, 2]) },
    { id: 'river_walk', name: 'River Walk', x: 23.5, y: 11.5, order: { type: 'patrol', points: [{ x: 20.5, y: 8.5 }, { x: 22.5, y: 18.5 }] }, gold: 60, members: line(3, ['paleling', 0, 1], ['paleling', 0, 0], ['paleling', 0, 2], ['slinger', 2, 1]) },
    { id: 'collectors', name: 'The Collectors', x: 22.5, y: 8.5, order: { type: 'capture', sites: ['eelmarket', 'soakham', 'drowned_bell', 'mudwick_span'] }, when: { type: 'time', day: 1, hour: 14 }, tactic: 'weak', gold: 80, drops: ['pale_ribbon'], members: line(3, ['paradesman', 0, 1], ['paradesman', 0, 0], ['slinger', 2, 0], ['slinger', 2, 2]) },
    { id: 'ferry_guard', name: 'Ferry Guard', x: 22.5, y: 19.5, order: { type: 'guard', radius: 3 }, gold: 80, members: line(3, ['pale_guard', 0, 1], ['paleling', 0, 0], ['paleling', 0, 2], ['paleling', 1, 1]) },
    { id: 'candle_walk', name: 'Candle Walk', x: 32.5, y: 25.5, order: { type: 'guard', radius: 3 }, gold: 100, members: line(4, ['candlebearer', 2, 1], ['paleling', 0, 0], ['paleling', 0, 1], ['paleling', 0, 2], ['paradesman', 1, 1]) },
    { id: 'ditch_herd', name: 'The Ditch Herd', x: 33.5, y: 9.5, order: { type: 'guard', radius: 3 }, gold: 100, drops: ['giant_turnip'], members: line(4, ['beastkeeper', 0, 2], ['mossback', 0, 0], ['slinger', 2, 1]) },
    { id: 'second_bell', name: 'Second Bell', x: 43.5, y: 15.5, order: { type: 'capture', sites: ['second_helping', 'upper_ditch', 'eelmarket', 'crook_ferry', 'mudwick_span'] }, when: all({ type: 'time', day: 2, hour: 10 }, { type: 'not', of: { type: 'flag', flag: 'story_night_watch' } }), gold: 110, members: line(4, ['paradesman', 0, 1], ['pale_guard', 0, 0], ['paradesman', 0, 2], ['mudcaller', 2, 1, frost]) },
    { id: 'late_scholars', name: 'Late Scholars', x: 43.5, y: 15.5, order: { type: 'capture', sites: ['nether_tilt', 'crook_ferry', 'pennywade', 'mudwick_span'] }, when: { type: 'time', day: 2, hour: 16 }, gold: 110, members: line(4, ['paradesman', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['slinger', 2, 0], ['drummer', 2, 1]) },
    { id: 'school_yard', name: 'The Yard Line', x: 40.5, y: 17.5, order: { type: 'guard', radius: 4 }, gold: 120, members: line(5, ['pale_guard', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['candlebearer', 2, 1], ['mourner', 2, 0]) },
    { id: 'marrable_guard', name: 'The Schoolhouse', x: 43.5, y: 15.5, order: { type: 'hold' }, boss: true, tactic: 'best', gold: 250, drops: ['chalk_slate'], members: line(5, ['marrable', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['candlebearer', 2, 1], ['slinger', 2, 0]) },
    { id: 'wild_mossback', name: 'A Mossback, Annoyed', side: 'neutral', x: 9.5, y: 27.5, order: { type: 'guard', radius: 2 }, gold: 0, members: line(4, ['mossback', 0, 1]) },
    ...levies(LEVIES, 'mudwick_span', 12, 7),
  ],
  events: [
    lesson('tut_deploy', { type: 'time', day: 1, hour: 8 }),
    lesson('tut_move', { type: 'playerDeployed', min: 1 }),
    lesson('tut_battle', { type: 'inBattle' }),
    lesson('tut_result', { type: 'battlesFought', min: 1 }),
    lesson('tut_liberate', { type: 'siteOwner', siteId: 'soakham', side: 'player' }),
    // With the second town, so that it does not follow tut_liberate at once.
    lesson('tut_card', { type: 'sitesOwned', side: 'player', min: 3 }),
    lesson('tut_formation', { type: 'battlesFought', min: 3 }),
    lesson('tut_income', { type: 'time', day: 1, hour: 12 }),
    lesson('tut_night', { type: 'time', day: 1, hour: 18 }),
    lesson('tut_temple', { type: 'any', of: [{ type: 'siteOwner', siteId: 'drowned_bell', side: 'player' }, { type: 'siteOwner', siteId: 'second_helping', side: 'player' }] }),
    lesson('tut_shop', { type: 'any', of: [{ type: 'siteOwner', siteId: 'eelmarket', side: 'player' }, { type: 'siteOwner', siteId: 'crook_ferry', side: 'player' }] }),
    lesson('tut_base_empty', all({ type: 'playerDeployed', min: 1 }, { type: 'time', day: 1, hour: 11 }, { type: 'not', of: { type: 'squadNear', siteId: 'mudwick_span', radius: 1.5 } })),
    lesson('tut_enemy_near', { type: 'enemyNear', siteId: 'mudwick_span', radius: 7 }),
    once('collectors_seen', { type: 'time', day: 1, hour: 14 }, { type: 'message', text: 'Paraders have set out from Eelmarket. They are taking towns back.' }),
    once('second_bell_seen', all({ type: 'time', day: 2, hour: 10 }, { type: 'not', of: { type: 'flag', flag: 'story_night_watch' } }), { type: 'message', text: 'The school bell rings. A second squad is coming west.' }),
    once('rout', { type: 'squadDefeated', squadId: 'collectors' }, scene('map1_rout')),
    once('mossback_tamed', all({ type: 'squadDefeated', squadId: 'wild_mossback' }, { type: 'reputation', min: 40 }), { type: 'recruitClass', class: 'mossback', level: 3 }, { type: 'message', text: 'The mossback gets up, thinks it over, and follows you.' }),
    once('boss', { type: 'inBattle', squadId: 'marrable_guard' }, scene('map1_boss')),
    sortie('candle_walk', 'crook_ferry', 2, 'The candles have left Nether Tilt. They are walking to Crook Ferry.'),
    once('night_watch', all({ type: 'time', day: 1, hour: 21 }, { type: 'not', of: { type: 'inBattle' } }), scene('map1_night_watch')),
    watch('mudwick_span', 'Mudwick Span'),
    relief('map1_early', { base: 'mudwick_span', left: 60, level: 3, classes: ['bridgehand', 'bridgehand', 'slinger', 'souptender'], money: 300 }),
    relief('map1_late', { base: 'mudwick_span', after: 'map1_early', left: 50, level: 5, classes: ['tollwarden', 'bridgehand', 'slinger', 'souptender'], money: 400 }),
    baseTaken('map1_base_taken', 'widewater_school', 'marrable_guard'),
    ...lastMarch(['marrable_guard', 'school_yard'], 'mudwick_span', 'Marshal Marrable', 12),
  ],
  goals: [
    { text: 'Defeat Marshal Marrable', when: { type: 'squadDefeated', squadId: 'marrable_guard' } },
    { text: 'Optional: hold four towns or temples', when: { type: 'sitesOwned', side: 'player', min: 5 } },
  ],
  win: { type: 'squadDefeated', squadId: 'marrable_guard' },
  lose: { type: 'siteOwner', siteId: 'mudwick_span', side: 'enemy' },
  onWin: [gold(1000), { type: 'reputation', amount: 3 }],
  intro: 'map1_intro', outro: 'map1_outro', camp: 'camp1', unlocks: ['map2'], deadlines,
};
