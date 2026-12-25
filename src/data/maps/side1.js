// The Drowned Toll: optional, after the Low Bridges. A lake with a road round each side, and the chain house in the middle.
import { terrain, overlay } from './side1_terrain.js';
import { line, site, buried, scene, gold, item, freed, watch, relief, baseTaken } from './helpers.js';

const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const say = (text) => ({ type: 'message', text });
const standing = (squadId) => not({ type: 'squadDefeated', squadId });
/** Squads are never sent home out of the middle of a fight. */
const IDLE = not({ type: 'inBattle' });
const frost = { accessory: 'rime_bead' };

const CREWS = ['chain_gang', 'night_walk', 'night_ferry'];
/** Later than on the main maps: this one is a detour, and may take a week. */
const deadlines = [9, 10, 11].map((day) => ({ day, reputation: -2 }));
const MARCH = { type: 'time', day: 5, hour: 19 };
const DUSK = { type: 'time', hour: 19 };
/** A squad that hunts from 19:00 and is back at its post from 06:00, every day it lasts. */
const nightly = (squadId, out, back) => [
  { id: `${squadId}_out`, once: false, when: all(DUSK, standing(squadId), not(MARCH)), effects: [{ type: 'order', squadId, order: { type: 'hunt', target: 'nearest' } }, say(out)] },
  { id: `${squadId}_back`, once: false, when: all({ type: 'time', day: 2 }, { type: 'time', hour: 6 }, not(DUSK), standing(squadId), not(MARCH)),
    effects: [{ type: 'order', squadId, order: { type: 'guard', radius: 2 } }, say(back)] },
];
/** Letting down one chain sends home the crew that stood behind it. */
const chain = (side, squadId, text) => once(`chain_${side}`, all({ type: 'flag', flag: 'side1_chain', is: side }, standing(squadId), IDLE), { type: 'removeSquad', squadId }, say(text));

/** Two places were held at once, besides the landing, even if they are lost again. */
const BEEN_OUT = { type: 'flag', flag: 'side1_out' };
/** The scene says that the warden is just outside, so it is not for the day he marches. */
const walkedIn = baseTaken('side1_base_taken', 'drowned_toll', 'lull_guard');

/** A far town that the Parade still holds on the second evening sends a squad against the landing. A freed one does not. */
const levyLeaves = (siteId) => all({ type: 'time', day: 2, hour: 19 }, { type: 'siteOwner', siteId, side: 'enemy' }, not({ type: 'siteOwner', siteId: 'drowned_toll', side: 'player' }));

export const side1 = {
  id: 'side1', name: 'The Drowned Toll',
  briefing: 'Get round the lake, or over it, and drive Warden Lull out of the Drowned Toll. A crew holds each crossing. Take the chain house in the middle and one of them has to go home. Rest hurt squads in the Chapel of the Dry Foot before the last fight. Keep a squad at the Low Landing, above all at night.',
  width: 40, height: 28, terrain, overlay, theme: 'drowned', music: 'side1', startHour: 8,
  opens: { after: 'map1', before: 'map2' },
  sites: [
    site('low_landing', 3, 13, 'player', { income: 120 }),
    site('drowned_toll', 36, 13, 'enemy', { income: 0 }),
    // Neutral, so that holding it is not holding the enemy's stronghold: it is a second landing for whoever has it.
    site('chain_house', 19, 13, 'neutral', { look: 'chain', income: 60 }),
    site('reedwick', 10, 5, 'enemy', { income: 90, alignment: 62, shop: ['oilskin', 'thick_shawl', 'yew_sling', 'soup_flask', 'second_helping'], hire: ['bridgehand', 'mudcaller'], onLiberate: freed('lib_reedwick') }),
    site('mudlark_hythe', 12, 22, 'enemy', { income: 90, alignment: 50, shop: ['bridge_iron', 'ash_staff', 'pot_lid', 'soup_flask'], hire: ['slinger', 'hedgewitch'], onLiberate: freed('side1_ferrier') }),
    site('stilt_row', 25, 4, 'enemy', { income: 110, alignment: 34, shop: ['toll_shield', 'lucky_penny', 'soup_flask'], hire: ['duskblade'], onLiberate: freed('lib_stilt_row') }),
    site('lantern_quay', 24, 23, 'enemy', { income: 110, alignment: 76, shop: ['hill_axe', 'thorn_bow', 'soup_flask', 'second_helping'], hire: ['tollwarden', 'souptender'], onLiberate: freed('lib_lantern_quay') }),
    site('dry_foot', 34, 19, 'enemy', { income: 20, alignment: 70, onLiberate: [scene('lib_dry_foot')] }),
    site('dunnocks_mooring', 14, 9, 'neutral', { searchRadius: 1, onReveal: [gold(300), item('lucky_penny'), scene('side1_mooring')] }),
    buried('eel_trap', 'Somebody\'s Eel Trap', 23, 18, 'An eel trap, with a jar in it, with a nettle in it. The eel has gone.', [item('four_leaf_nettle')]),
  ],
  enemies: [
    { id: 'reed_watch', name: 'Reedwick Watch', x: 10.5, y: 5.5, order: { type: 'hold' }, gold: 70, members: line(5, ['paradesman', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['slinger', 1, 0], ['drummer', 1, 2]) },
    { id: 'hythe_watch', name: 'Hythe Watch', x: 12.5, y: 22.5, order: { type: 'hold' }, gold: 70, members: line(5, ['pale_guard', 0, 1], ['paleling', 0, 0], ['pale_guard', 0, 2], ['drummer', 1, 1], ['mourner', 1, 0]) },
    { id: 'chain_gang', name: 'The Chain Gang', x: 18.5, y: 13.5, order: { type: 'guard', radius: 2 }, gold: 110, members: line(6, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['mudcaller', 1, 0, frost], ['souptender', 1, 1]) },
    { id: 'night_walk', name: 'The Night Walk', x: 25.5, y: 4.5, order: { type: 'guard', radius: 2 }, gold: 120, members: line(6, ['candlebearer', 1, 1], ['paleling', 0, 0], ['pale_guard', 0, 1], ['paleling', 0, 2], ['mourner', 1, 0]) },
    { id: 'night_ferry', name: 'The Night Ferry', x: 13.5, y: 17.5, order: { type: 'guard', radius: 2 }, gold: 120, members: line(6, ['hedgewitch', 1, 1], ['mossback', 0, 0], ['paradesman', 0, 2], ['mudcaller', 1, 0, frost]) },
    { id: 'quay_watch', name: 'Lantern Watch', x: 24.5, y: 23.5, order: { type: 'hold' }, gold: 100, members: line(6, ['paradesman', 0, 1], ['ragemaw', 0, 0], ['paradesman', 0, 2], ['slinger', 1, 0], ['souptender', 1, 1]) },
    { id: 'north_crew', name: 'North Chain Crew', x: 32.5, y: 4.5, order: { type: 'guard', radius: 2 }, gold: 130, members: line(7, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['slinger', 1, 0], ['candlebearer', 1, 1]) },
    { id: 'south_crew', name: 'South Chain Crew', x: 32.5, y: 23.5, order: { type: 'guard', radius: 2 }, gold: 130, members: line(7, ['stonefist', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['mudcaller', 1, 1], ['drummer', 1, 0]) },
    { id: 'collectors_low', name: 'Low Collectors', x: 36.5, y: 13.5, order: { type: 'capture', sites: ['chain_house', 'mudlark_hythe', 'reedwick', 'low_landing'] }, when: { type: 'time', day: 1, hour: 15 }, tactic: 'weak', gold: 120, drops: ['sharp_onion'], members: line(7, ['paradesman', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['mudcaller', 1, 1], ['souptender', 1, 0]) },
    { id: 'toll_yard', name: 'The Queue', x: 34.5, y: 13.5, order: { type: 'guard', radius: 3 }, gold: 150, members: line(6, ['pale_guard', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['mudcaller', 1, 1, frost]) },
    { id: 'stilt_levy', name: 'Stilt Row Levy', x: 25.5, y: 4.5, order: { type: 'capture', sites: ['low_landing'] }, when: levyLeaves('stilt_row'), tactic: 'strong', gold: 130, members: line(7, ['ragemaw', 0, 1], ['pale_guard', 0, 0], ['paradesman', 0, 2], ['slinger', 1, 0], ['mourner', 1, 1]) },
    { id: 'quay_levy', name: 'Lantern Quay Levy', x: 24.5, y: 23.5, order: { type: 'capture', sites: ['low_landing'] }, when: levyLeaves('lantern_quay'), tactic: 'weak', gold: 130, members: line(7, ['stonefist', 0, 1], ['pale_guard', 0, 0], ['tollwarden', 0, 2], ['mudcaller', 1, 1], ['souptender', 1, 0]) },
    { id: 'lull_guard', name: 'The Toll House', x: 36.5, y: 13.5, order: { type: 'hold' }, boss: true, tactic: 'best', gold: 300, drops: ['pier_hammer'], members: [
      { character: 'lull', row: 0, col: 1, leader: true }, ...line(6, ['pale_guard', 0, 0], ['paradesman', 0, 2], ['candlebearer', 1, 1], ['slinger', 1, 0]).map(({ leader, ...member }) => member)] },
  ],
  events: [
    once('night', all({ type: 'time', day: 1, hour: 18 }, not({ type: 'inBattle' })), scene('side1_night')),
    ...nightly('night_walk', 'Seven o\'clock. The Night Walk has left its post, and hunts whoever is nearest until six.', 'Six o\'clock. The Night Walk is going home. It is weaker by day.'),
    ...nightly('night_ferry', 'The Night Ferry is out on the lake. It lands where it likes until six.', 'The Night Ferry is rowing back to its islet, south of the causeway.'),
    once('collectors_seen', { type: 'time', day: 1, hour: 15 }, say('The Low Collectors have left the Drowned Toll. They go to the chain house first, then to the towns, then to your landing.')),
    // The winches are worked in peace: not while the gang, or anybody else, still stands about the house.
    once('chain_house_ours', all({ type: 'siteOwner', siteId: 'chain_house', side: 'player' }, IDLE, not({ type: 'enemyNear', siteId: 'chain_house', radius: 3 })), scene('side1_chain')),
    once('mooring_hint', { type: 'any', of: [{ type: 'flag', flag: 'side1_sib' }, { type: 'flag', flag: 'side1_chain', is: 'north' }, { type: 'flag', flag: 'side1_chain', is: 'south' }] },
      say('Something is moored under the lake, half way from the chain house to Reedwick. Only a squad that walks on water can go and look.')),
    chain('north', 'north_crew', 'The north chain is down. The crew by Stilt Row has nothing to guard, and goes home. That road is open.'),
    chain('south', 'south_crew', 'The south chain is down. The crew past Lantern Quay has nothing to guard, and goes home. That road is open.'),
    once('boss', { type: 'inBattle', squadId: 'lull_guard' }, scene('side1_boss')),
    watch('low_landing', 'the Low Landing'),
    ...relief('side1_early', { base: 'low_landing', left: 60, level: 5, classes: ['tollwarden', 'bridgehand', 'slinger', 'souptender'], money: 300 }),
    ...relief('side1_late', { base: 'low_landing', after: 'side1_early', left: 50, level: 6, classes: ['tollwarden', 'stonefist', 'slinger', 'souptender'], money: 400 }),
    { ...walkedIn, when: all(walkedIn.when, not({ type: 'flag', flag: 'side1_marched' })) },
    once('levy_warning', all({ type: 'time', day: 1, hour: 21 }, { type: 'any', of: ['stilt_row', 'lantern_quay'].map((siteId) => ({ type: 'siteOwner', siteId, side: 'enemy' })) }),
      say('Warden Lull is calling up the far towns. Stilt Row and Lantern Quay each send a squad against your landing tomorrow at seven in the evening, unless you free them first.')),
    once('stilt_levy_seen', levyLeaves('stilt_row'), { type: 'flag', flag: 'side1_stilt_levy', value: true }, say('The Stilt Row Levy has set out for your landing, by the north road.')),
    once('quay_levy_seen', levyLeaves('lantern_quay'), { type: 'flag', flag: 'side1_quay_levy', value: true }, say('The Lantern Quay Levy has set out for your landing, by the south road.')),
    // Farmers, not soldiers: they do not crowd round the toll house for the rest of the map.
    ...['stilt', 'quay'].map((side) => once(`${side}_levy_home`, all({ type: 'time', day: 4, hour: 6 }, { type: 'flag', flag: `side1_${side}_levy` }, standing(`${side}_levy`), IDLE),
      { type: 'removeSquad', squadId: `${side}_levy` }, say(`The ${side === 'stilt' ? 'Stilt Row' : 'Lantern Quay'} Levy has done its two days, and gone home to its nets.`))),
    // Waiting brings the crews to you, but not the warden: somebody has to go and fetch him.
    once('march_warning', all({ type: 'time', day: 4, hour: 19 }, { type: 'any', of: CREWS.map(standing) }), say('Tomorrow at seven in the evening Warden Lull sends the Chain Gang and the night walkers against your landing, if they still stand. The crews on the crossings stay where they are.')),
    once('march', MARCH, ...CREWS.map((squadId) => ({ type: 'order', squadId, order: { type: 'capture', sites: ['low_landing'] } }))),
    once('march_seen', all(MARCH, { type: 'any', of: CREWS.map(standing) }), say('The Chain Gang and the night walkers, those that still stand, are coming to your landing.')),
    // Somebody who has been out and is stuck gets an end: he comes after all. Somebody who never left the landing does not.
    once('been_out', { type: 'sitesOwned', side: 'player', min: 3 }, { type: 'flag', flag: 'side1_out', value: true }),
    once('lull_stays', all({ type: 'time', day: 5, hour: 20 }, not(BEEN_OUT)), say('Warden Lull has heard that you are still at the landing. He says he is in no hurry, and will wait for you at the toll house.')),
    once('lull_warning', all({ type: 'time', day: 5, hour: 20 }, DUSK, BEEN_OUT), { type: 'flag', flag: 'side1_warned', value: true }, say('Warden Lull has put his hat on. Tomorrow at seven in the evening he marches on your landing himself, with the Queue.')),
    once('lull_ready', all({ type: 'flag', flag: 'side1_warned' }, not(DUSK)), { type: 'flag', flag: 'side1_ready', value: true }),
    once('lull_march', all({ type: 'flag', flag: 'side1_ready' }, DUSK), { type: 'flag', flag: 'side1_marched', value: true },
      ...['lull_guard', 'toll_yard'].map((squadId) => ({ type: 'order', squadId, order: { type: 'capture', sites: ['low_landing'] } })), say('Warden Lull has left the toll house, and is coming to your landing.')),
  ],
  goals: [
    { text: 'Defeat Warden Lull', when: { type: 'squadDefeated', squadId: 'lull_guard' } },
    { text: 'Optional: take the chain house and let down a chain', when: { type: 'any', of: ['north', 'south'].map((is) => ({ type: 'flag', flag: 'side1_chain', is })) } },
  ],
  win: { type: 'squadDefeated', squadId: 'lull_guard' },
  lose: { type: 'siteOwner', siteId: 'low_landing', side: 'enemy' },
  onWin: [gold(900), { type: 'reputation', amount: 2 }],
  intro: 'side1_intro', outro: 'side1_outro', camp: 'sidecamp1', unlocks: [], deadlines,
};
