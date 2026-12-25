// The Night Fair, an optional journey after map2. The middle of the map is under a truce until its lamps go out at 04:00 on
// day 2, or until the player strikes first. So the night is for buying and for choosing where to stand.
import { terrain, overlay } from './side2_terrain.js';
import { site, line, buried, scene, gold, item, freed, watch, relief, lastMarch, baseTaken } from './helpers.js';

const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
const any = (...of) => ({ type: 'any', of });
const not = (of) => ({ type: 'not', of });
const at = (day, hour) => ({ type: 'time', day, hour });
const say = (text) => ({ type: 'message', text });
const inBattle = { type: 'inBattle' };
const beaten = (squadId) => ({ type: 'squadDefeated', squadId });
const ours = (siteId) => ({ type: 'siteOwner', siteId, side: 'player' });
const order = (squadId, value) => ({ type: 'order', squadId, order: value });
const capture = (...sites) => ({ type: 'capture', sites });

const lampsOut = at(2, 4);
/** The player ended the truce. `side2_truce_broken` is true from the end of the truce on, whoever ended it, and changes the music. */
const struckFirst = { type: 'flag', flag: 'side2_struck_first' };
/** Whoever stands at the fair by night. Touching any of them ends the truce. */
const guests = ['long_list', 'lamp_snuffers', 'pale_porters', 'fair_wardens'];
const stalls = ['soup_lane', 'sharp_row', 'coat_market', 'odd_corner'];

export const side2 = {
  id: 'side2', name: 'The Night Fair',
  briefing: 'The fair keeps a truce until its lamps go out at four in the morning. Buy what you need, then stand where you want to be at four. Hold all four stalls at that hour and a warden of the fair joins you. Leave a squad at Lantern Steps. Mistress Quill drives home at four, and must be followed east.',
  width: 54, height: 28, terrain, overlay, theme: 'fair', music: 'side2', startHour: 18,
  musicWhen: [{ when: { type: 'flag', flag: 'side2_truce_broken' }, music: 'side2_broken' }],
  opens: { after: 'map2', before: 'map3' },
  sites: [
    site('lantern_steps', 4, 15, 'player', { income: 200 }),
    site('roll_wagon', 49, 14, 'enemy', { income: 0 }),
    { id: 'wagon_stand', name: 'The Wagon Stand', type: 'town', text: 'Wheel ruts, a trestle and a scale. The paper wagon stands here on fair nights, and is gone before it is light.', x: 35, y: 14, owner: 'enemy', income: 80, alignment: 45 },
    site('soup_lane', 13, 15, 'neutral', { look: 'fair', income: 60, alignment: 70, shop: ['soup_flask', 'second_helping', 'honest_bread', 'bitter_root', 'songbook', 'toll_shield'], hire: ['tollwarden', 'souptender'], onLiberate: freed('lib_soup_lane') }),
    site('sharp_row', 18, 10, 'neutral', { look: 'fair', income: 70, alignment: 40, shop: ['causeway_blade', 'moon_bow', 'pier_hammer', 'thorn_bow', 'ember_staff', 'sky_staff', 'silver_ladle', 'iron_knuckles'], onLiberate: freed('lib_sharp_row') }),
    site('coat_market', 23, 15, 'neutral', { look: 'fair', income: 80, alignment: 50, shop: ['snow_cloak', 'gate_shield', 'quilted_coat', 'chain_apron', 'moss_robe', 'toll_shield'], onLiberate: freed('lib_coat_market') }),
    site('odd_corner', 18, 20, 'neutral', { look: 'fair', income: 60, alignment: 30, shop: ['lucky_penny', 'hearth_charm', 'warm_scarf', 'saddle_bells', 'ember_bead', 'sky_bead', 'sharp_onion', 'grave_ribbon', 'old_banner'], hire: ['hedgewitch', 'duskblade'], onLiberate: freed('lib_odd_corner') }),
    site('quiet_lamp', 31, 5, 'enemy', { income: 40, alignment: 80, onLiberate: [scene('lib_quiet_lamp')] }),
    site('penny_farm', 31, 22, 'enemy', { income: 140, alignment: 60, onLiberate: freed('lib_penny_farm') }),
    site('receipt_box', 10, 22, 'neutral', { searchRadius: 1.5, onReveal: [scene('side2_receipts')] }),
    buried('sold_twice', 'Sold Twice', 7, 6, 'A sack in the wood with two buyers\' names on it. Neither came back. Two sharp onions and some money.', [item('sharp_onion', 2), gold(200)]),
  ],
  enemies: [
    { id: 'long_list', name: 'Buyers with a Long List', x: 25.5, y: 9.5, order: { type: 'hold' }, tactic: 'strong', gold: 150, members: line(11, ['paradesman', 0, 1], ['ragemaw', 0, 0], ['paradesman', 0, 2], ['slinger', 1, 0], ['drummer', 1, 1]) },
    { id: 'lamp_snuffers', name: 'The Lamp-Snuffers', x: 25.5, y: 20.5, order: { type: 'hold' }, tactic: 'leader', gold: 150, members: line(11, ['duskblade', 0, 1], ['duskblade', 0, 0], ['paradesman', 0, 2], ['hedgewitch', 1, 1], ['souptender', 1, 0]) },
    { id: 'pale_porters', name: 'Pale Porters', x: 25.5, y: 14.5, order: { type: 'hold' }, gold: 170, members: line(11, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['paleling', 0, 2], ['mourner', 1, 1]) },
    { id: 'night_clerks', name: 'The Night Clerks', x: 31.5, y: 14.5, order: { type: 'guard', radius: 4 }, gold: 170, members: line(13, ['candlebearer', 1, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 1], ['pale_guard', 0, 2], ['mourner', 1, 0]) },
    { id: 'high_errand', name: 'The High Errand', x: 49.5, y: 14.5, order: { type: 'hunt', target: 'leader' }, when: at(2, 10), tactic: 'leader', gold: 190, members: line(14, ['duskblade', 0, 2], ['gloomgriff', 0, 0], ['thornbow', 1, 1], ['souptender', 1, 2]) },
    { id: 'fair_wagon', name: 'The Big Delivery', x: 49.5, y: 14.5, order: capture('coat_market', 'soup_lane', 'lantern_steps'), when: at(2, 10), gold: 190, members: line(14, ['pale_guard', 0, 2], ['bonewagon', 0, 0], ['mourner', 1, 0], ['candlebearer', 1, 1]) },
    { id: 'wagon_walkers', name: 'Those Who Walk Behind', x: 49.5, y: 14.5, order: capture('odd_corner', 'sharp_row', 'lantern_steps'), when: at(2, 10), tactic: 'weak', gold: 180, members: line(14, ['stonefist', 0, 1], ['stonefist', 0, 0], ['paradesman', 0, 2], ['thornbow', 1, 0], ['souptender', 1, 1]) },
    { id: 'lamp_keepers', name: 'Keepers of the Lamp', x: 31.5, y: 5.5, order: { type: 'guard', radius: 3 }, gold: 190, members: line(13, ['tollwarden', 0, 1], ['tollwarden', 0, 0], ['mudcaller', 1, 0, { accessory: 'sky_bead' }], ['mudcaller', 1, 1, { accessory: 'rime_bead' }], ['souptender', 1, 2]) },
    { id: 'farm_giant', name: 'The Farm Hand', x: 31.5, y: 22.5, order: { type: 'guard', radius: 3 }, gold: 200, drops: ['sharp_onion'], members: line(13, ['paradesman', 0, 2], ['barrow_giant', 0, 0], ['drummer', 1, 1], ['slinger', 1, 0]) },
    { id: 'roll_guard', name: 'The Paper Wagon', x: 35.5, y: 14.5, order: { type: 'hold' }, boss: true, gold: 400, members: [
      { character: 'verity', row: 0, col: 1, leader: true },
      ...['pale_guard', 'tollwarden'].map((id, i) => ({ class: id, level: 13, row: 0, col: i * 2 })),
      ...['drummer', 'candlebearer'].map((id, i) => ({ class: id, level: 13, row: 1, col: i }))] },
    { id: 'fair_wardens', name: 'Wardens of the Fair', side: 'neutral', x: 15.5, y: 7.5, order: { type: 'hold' }, members: line(10, ['tollwarden', 0, 1], ['stonefist', 0, 0], ['duskblade', 0, 2], ['slinger', 1, 1]) },
  ],
  events: [
    once('two_hours_left', all(at(2, 2), not(struckFirst), not(lampsOut)), say('The lamps burn low. The truce ends in two hours. Put your squads where you want them.')),
    once('struck_first', all(not(lampsOut), any(...guests.map((squadId) => ({ type: 'inBattle', squadId })))),
      { type: 'flag', flag: 'side2_struck_first', value: true }, { type: 'reputation', amount: -2 },
      say('You have struck under the lamps. The truce is over, and everybody saw who ended it.')),
    once('warden_joins', all(lampsOut, not(struckFirst), not({ type: 'flag', flag: 'side2_truce_broken' }), not(beaten('fair_wardens')), ...stalls.map(ours)),
      { type: 'removeSquad', squadId: 'fair_wardens' }, { type: 'recruitClass', class: 'tollwarden', level: 10 },
      say('All four stalls were yours at four, when the lamps went out. A warden of the fair joins you for that, and is waiting at your base.')),
    once('truce_over', all(any(lampsOut, struckFirst), not(inBattle)),
      { type: 'flag', flag: 'side2_truce_broken', value: true }, scene('side2_truce'),
      order('long_list', capture('sharp_row', 'lantern_steps')), order('pale_porters', capture('coat_market')), order('roll_guard', capture('roll_wagon')),
      say('Mistress Quill has whipped up the horses. The paper wagon is on the middle road, going home to the Paper Barn.')),
    // The breakers come in two steps: at four the buyers and the porters, at six the snuffers.
    once('snuffers_leave', all(at(2, 6), not(beaten('lamp_snuffers'))), order('lamp_snuffers', capture('odd_corner', 'lantern_steps')), say('It is light, and the Lamp-Snuffers want the Odd Corner. After that they go on to Lantern Steps.')),
    once('errand_warning', at(2, 6), say('Something with wings is being saddled at the Paper Barn. It leaves at ten to look for the reeve\'s squad.')),
    once('errand_seen', at(2, 10), say('The High Errand is in the air. It is looking for the reeve\'s squad.')),
    once('wagon_warning', at(2, 6), say('A bonewagon is being loaded at the Paper Barn. At ten it leaves with an escort, for the stalls and then for Lantern Steps.')),
    once('wagon_seen', at(2, 10), say('The Big Delivery is on the middle road, and its escort is making for the Odd Corner.')),
    once('giant_warning', all(at(2, 14), not(beaten('farm_giant'))), say('The Farm Hand at Penny Farm has been told to walk to Lantern Steps. He starts at eight this evening.')),
    once('giant_leaves', all(at(2, 20), not(beaten('farm_giant'))), order('farm_giant', capture('odd_corner', 'lantern_steps')), say('The Farm Hand has set out. He takes the south road.')),
    once('second_night_told', all(at(2, 5), not(inBattle)), say('From today the stallholders light the lamps again at eight every evening. The first evening that you hold all four stalls, they pay you 300 gold and a four-leaf nettle.')),
    // Any evening will do, so the goal can be met for as long as the map lasts.
    once('second_night', all(at(2, 20), { type: 'time', hour: 20 }, ...stalls.map(ours)), { type: 'flag', flag: 'side2_second_night', value: true }, gold(300), item('four_leaf_nettle'), say('The lamps are lit, and all four stalls are yours. The fair pays you 300 gold and a four-leaf nettle.')),
    once('boss', { type: 'inBattle', squadId: 'roll_guard' }, scene('side2_boss')),
    watch('lantern_steps', 'Lantern Steps'),
    ...relief('side2', { base: 'lantern_steps', left: 60, level: 10, classes: ['tollwarden', 'stonefist', 'thornbow', 'souptender'], money: 600 }),
    baseTaken('side2_base_taken', 'roll_wagon', 'roll_guard'),
    ...lastMarch(['roll_guard', 'pale_porters', 'lamp_keepers'], 'lantern_steps', 'Mistress Quill', 6),
  ],
  goals: [
    { text: 'Truce until 04:00: buy, look round, choose where to stand', when: { type: 'flag', flag: 'side2_truce_broken' } },
    { text: 'Defeat Mistress Quill', when: beaten('roll_guard') },
    { text: 'Optional: hold all four stalls at 20:00, any evening', when: { type: 'flag', flag: 'side2_second_night' } },
  ],
  win: beaten('roll_guard'),
  lose: { type: 'siteOwner', siteId: 'lantern_steps', side: 'enemy' },
  onWin: [gold(1000), { type: 'reputation', amount: 2 }],
  intro: 'side2_intro', outro: 'side2_outro', camp: 'sidecamp2', unlocks: [],
  deadlines: [8, 9, 10].map((day) => ({ day, reputation: -2 })),
};
