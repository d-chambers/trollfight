// The Long White Road. Design notes in docs/GDD.md section 10.
import { terrain, overlay } from './map3_terrain.js';
import { line, site, buried, scene, gold, item, freed, deadlines, watch, sortie, relief, lastMarch, levies, baseTaken } from './helpers.js';

const rime = { accessory: 'rime_bead' };
const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const inBattle = { type: 'inBattle' };
const at = (day, hour) => ({ type: 'time', day, hour });
const say = (text) => ({ type: 'message', text });

const LEVIES = {
  coldkettle: [12, 12, ['banneret', 0, 1], ['pale_guard', 0, 0], ['gravedancer', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  mile_nine: [19, 17, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  candle_row: [31, 9, ['banneret', 0, 1], ['pale_guard', 0, 0], ['gravedancer', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  oxbell: [33, 24, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  frostpenny: [48, 8, ['banneret', 0, 1], ['pale_guard', 0, 0], ['gravedancer', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  sledgewright: [49, 24, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  folded_hands: [21, 8, ['banneret', 0, 1], ['pale_guard', 0, 0], ['gravedancer', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  warm_stone: [38, 15, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['candlebearer', 2, 2], ['drummer', 2, 0]],
};

export const map3 = {
  id: 'map3', name: 'The Long White Road',
  briefing: 'The causeway is quick and straight, for them as well. Keep a strong squad at Last Chimney, take the towns on either side, and then Halt Gate, where Marshal Rook is waiting.',
  width: 64, height: 32, terrain, overlay, theme: 'snow', music: 'map3', startHour: 8,
  sites: [
    site('last_chimney', 4, 16, 'player', { income: 250 }),
    site('halt_gate', 59, 16, 'enemy', { income: 0 }),
    site('coldkettle', 12, 12, 'enemy', { income: 200, alignment: 60, shop: ['warm_scarf', 'soup_flask', 'second_helping', 'songbook'], hire: ['tollwarden', 'souptender'], onLiberate: freed('map3_ottoline') }),
    site('mile_nine', 19, 17, 'enemy', { income: 180, alignment: 26, onLiberate: freed('lib_mile_nine') }),
    site('candle_row', 31, 9, 'enemy', { income: 240, alignment: 18, shop: ['star_staff', 'ember_staff', 'sky_staff', 'hearth_charm', 'bitter_root', 'grave_ribbon'], hire: ['hedgewitch', 'duskblade'], onLiberate: freed('lib_candle_row') }),
    site('oxbell', 33, 24, 'enemy', { income: 220, alignment: 94, shop: ['iron_harness', 'moon_bow', 'soup_flask', 'honest_bread'], hire: ['mossback', 'beastkeeper'], onLiberate: freed('lib_oxbell') }),
    site('frostpenny', 48, 8, 'enemy', { income: 280, alignment: 38, shop: ['snow_cloak', 'grandmothers_ladle', 'sharp_onion', 'second_helping', 'old_banner'], onLiberate: freed('lib_frostpenny') }),
    site('sledgewright', 49, 24, 'enemy', { income: 260, alignment: 30, shop: ['pier_maul', 'causeway_blade', 'pier_plate', 'gate_shield', 'soup_flask'], hire: ['cragling'], onLiberate: freed('lib_sledgewright') }),
    site('folded_hands', 21, 8, 'enemy', { income: 40, alignment: 88, onLiberate: [scene('lib_folded_hands')] }),
    site('warm_stone', 38, 15, 'enemy', { income: 40, alignment: 64, onLiberate: [scene('lib_warm_stone')] }),
    site('olms_barrow', 14, 28, 'neutral', { searchRadius: 1.5, onReveal: [scene('map3_olm')] }),
    site('first_camp', 56, 29, 'neutral', { searchRadius: 1.5, onReveal: [item('hearth_charm'), scene('map3_first_camp')] }),
    buried('courier_bag', 'A Courier\'s Bag', 9, 4, 'A courier\'s bag, frozen shut. The onions inside have kept beautifully.', [item('sharp_onion', 2)]),
    buried('snowed_cart', 'A Snowed-in Cart', 38, 4, 'A cart under the drift. The paint says SECOND BEST. There is a fine coat in it.', [item('snow_cloak'), gold(300)]),
  ],
  enemies: [
    { id: 'coldkettle_line', name: 'Coldkettle Line', x: 12.5, y: 12.5, order: { type: 'hold' }, gold: 220, members: line(13, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['paradesman', 0, 2], ['thornbow', 2, 0], ['drummer', 2, 2]) },
    { id: 'white_axes', name: 'White Axes', x: 24.5, y: 16.5, order: { type: 'capture', sites: ['mile_nine', 'coldkettle', 'last_chimney'] }, tactic: 'weak', gold: 240, members: line(12, ['paradesman', 0, 1], ['ragemaw', 0, 0], ['ragemaw', 0, 2], ['thornbow', 2, 1], ['souptender', 2, 2]) },
    { id: 'nine_candles', name: 'Nine Candles', x: 19.5, y: 17.5, order: { type: 'hold' }, gold: 260, members: line(13, ['candlebearer', 2, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 1], ['pale_guard', 0, 2], ['candlebearer', 2, 0]) },
    { id: 'long_wagon', name: 'The Long Wagon', x: 59.5, y: 16.5, order: { type: 'capture', sites: ['warm_stone', 'mile_nine', 'last_chimney'] }, when: at(2, 8), gold: 260, members: line(13, ['pale_guard', 0, 2], ['bonewagon', 0, 0], ['mourner', 2, 0], ['drummer', 2, 1]) },
    { id: 'black_ribbons', name: 'Black Ribbons', x: 31.5, y: 9.5, order: { type: 'hunt', target: 'nearest' }, tactic: 'leader', gold: 280, members: line(13, ['gravedancer', 0, 1], ['duskblade', 0, 0], ['duskblade', 0, 2], ['hedgewitch', 2, 1], ['thornbow', 2, 0]) },
    { id: 'the_line', name: 'The Line in the Snow', x: 38.5, y: 15.5, order: { type: 'hunt', target: 'nearest' }, when: at(2, 20), gold: 300, members: line(14, ['candlebearer', 2, 2], ['pale_guard', 0, 0], ['pale_guard', 0, 1], ['pale_guard', 0, 2], ['mourner', 2, 1]) },
    { id: 'ice_menagerie', name: 'Ice Menagerie', x: 33.5, y: 24.5, order: { type: 'patrol', points: [{ x: 33.5, y: 23.5 }, { x: 32.5, y: 16.5 }] }, gold: 320, members: line(14, ['beastkeeper', 0, 2], ['bridgewyrm', 0, 0, rime], ['thornbow', 2, 2]) },
    { id: 'row_wardens', name: 'Candle Row Wardens', x: 31.5, y: 9.5, order: { type: 'guard', radius: 4 }, gold: 320, members: line(14, ['tollwarden', 0, 1], ['tollwarden', 0, 0], ['stormcaller', 2, 0, rime], ['hearthmother', 2, 1], ['thornbow', 2, 2]) },
    { id: 'high_patrol', name: 'High Patrol', x: 48.5, y: 8.5, order: { type: 'hunt', target: 'leader' }, when: at(2, 20), tactic: 'leader', gold: 320, members: line(14, ['gravedancer', 0, 2], ['gloomgriff', 0, 0], ['thornbow', 2, 1], ['hearthmother', 2, 2]) },
    { id: 'gatehouse_dolls', name: 'Sledgewright Dolls', x: 49.5, y: 24.5, order: { type: 'guard', radius: 3 }, gold: 340, members: line(15, ['dollwright', 2, 2], ['cragling', 0, 0], ['cragling', 1, 0]) },
    { id: 'drum_giant', name: 'Drum and Giant', x: 59.5, y: 16.5, order: { type: 'capture', sites: ['sledgewright', 'oxbell', 'mile_nine', 'last_chimney'] }, when: at(4, 8), tactic: 'strong', gold: 360, members: line(15, ['paradesman', 0, 2], ['barrow_giant', 0, 0], ['drummer', 2, 1], ['stormcaller', 2, 0]) },
    { id: 'two_wagons', name: 'Two Wagons', x: 45.5, y: 16.5, order: { type: 'guard', radius: 3 }, gold: 380, members: line(15, ['candlebearer', 2, 2], ['bonewagon', 0, 0], ['bonewagon', 1, 0]) },
    { id: 'frost_banner', name: 'The Frostpenny Banner', x: 48.5, y: 8.5, order: { type: 'guard', radius: 4 }, gold: 400, drops: ['star_staff'], members: line(15, ['banneret', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['stormcaller', 2, 0, rime], ['hearthmother', 2, 2]) },
    { id: 'last_hunters', name: 'Last Hunters', x: 59.5, y: 16.5, order: { type: 'hunt', target: 'nearest' }, when: { type: 'any', of: [{ type: 'siteOwner', siteId: 'sledgewright', side: 'player' }, { type: 'siteOwner', siteId: 'frostpenny', side: 'player' }, at(3, 18)] }, tactic: 'weak', gold: 400, members: line(16, ['gravedancer', 0, 1], ['gravedancer', 0, 0], ['pale_guard', 0, 2], ['mourner', 2, 1], ['candlebearer', 2, 0]) },
    { id: 'wagon_push', name: 'Those Who Push', x: 59.5, y: 16.5, order: { type: 'capture', sites: ['oxbell', 'coldkettle', 'last_chimney'] }, when: at(2, 8), tactic: 'weak', gold: 260, members: line(13, ['paradesman', 0, 1], ['pale_guard', 0, 0], ['paradesman', 0, 2], ['thornbow', 2, 0], ['drummer', 2, 1]) },
    { id: 'drum_second', name: 'Second Drum', x: 59.5, y: 16.5, order: { type: 'hunt', target: 'leader' }, when: at(5, 8), gold: 360, members: line(15, ['stonefist', 0, 1], ['tollwarden', 0, 0], ['stonefist', 0, 2], ['hearthmother', 2, 1], ['drummer', 2, 0]) },
    { id: 'gate_post', name: 'Halt Gate, Outer Post', x: 55.5, y: 16.5, order: { type: 'guard', radius: 4 }, gold: 400, members: line(16, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['tollwarden', 0, 2], ['stormcaller', 2, 0, rime], ['hearthmother', 2, 1]) },
    { id: 'linnet_guard', name: 'Halt Gate', x: 59.5, y: 16.5, order: { type: 'hold' }, boss: true, gold: 900, drops: ['gate_shield'], members: line(17, ['linnet', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['stormcaller', 2, 0, rime], ['candlebearer', 2, 2]) },
    { id: 'wild_wyrm', name: 'A Bridgewyrm, Cold', side: 'neutral', x: 57.5, y: 5.5, order: { type: 'guard', radius: 2 }, members: line(14, ['bridgewyrm', 0, 1]) },
    ...levies(LEVIES, 'last_chimney', 7, 17),
  ],
  events: [
    once('wagon_seen', at(2, 8), say('A bonewagon is on the causeway, heading west.')),
    once('line_seen', at(2, 20), say('A line of the steady is coming down the road in the dark, and a gloomgriff is up over Frostpenny. It is looking for the reeve.')),
    once('giant_seen', at(4, 8), say('A giant has left Halt Gate by the south road.')),
    once('drum_warning', at(4, 18), say('A second drum is practising at Halt Gate. It keeps the time of the reeve\'s squad. It leaves tomorrow at eight.')),
    once('drum_seen', at(5, 8), say('The second drum has left Halt Gate. It is walking to wherever the reeve is.')),
    once('letter', all(at(3, 19), not(inBattle)), scene('map3_letter')),
    once('drummer', all(at(4, 14), not(inBattle)), scene('map3_drummer')),
    once('reading', all(at(5, 21), not(inBattle)), scene('map3_reading')),
    once('mittens', all(at(6, 15), not(inBattle), not({ type: 'squadDefeated', squadId: 'linnet_guard' })), scene('map3_mittens')),
    once('wyrm_tamed', all({ type: 'squadDefeated', squadId: 'wild_wyrm' }, { type: 'reputation', min: 50 }), { type: 'recruitClass', class: 'bridgewyrm', level: 11 }, say('The wyrm was only cold. It gets behind you, out of the wind.')),
    once('boss', { type: 'inBattle', squadId: 'linnet_guard' }, scene('map3_boss')),
    sortie('row_wardens', 'coldkettle', 4, 'The wardens have left their row. They want Coldkettle back.'),
    sortie('gatehouse_dolls', 'oxbell', 4, 'The dolls at Sledgewright are walking to Oxbell. Nobody is with them.'),
    once('call', all({ type: 'armyFallen', min: 30 }, not(inBattle)), scene('map3_call')),
    watch('last_chimney', 'Last Chimney'),
    relief('map3_early', { base: 'last_chimney', left: 60, level: 13, classes: ['tollwarden', 'tollwarden', 'thornbow', 'souptender'], money: 1500 }),
    relief('map3_late', { base: 'last_chimney', after: 'map3_early', left: 50, level: 14, classes: ['tollwarden', 'stonefist', 'thornbow', 'hearthmother'], money: 1500 }),
    baseTaken('map3_base_taken', 'halt_gate', 'linnet_guard'),
    ...lastMarch(['linnet_guard', 'gate_post', 'two_wagons', 'frost_banner'], 'last_chimney', 'Marshal Rook', 7),
  ],
  goals: [
    { text: 'Defeat Marshal Rook', when: { type: 'squadDefeated', squadId: 'linnet_guard' } },
    { text: 'Optional: hold four towns or temples', when: { type: 'sitesOwned', side: 'player', min: 5 } },
  ],
  win: { type: 'squadDefeated', squadId: 'linnet_guard' },
  lose: { type: 'siteOwner', siteId: 'last_chimney', side: 'enemy' },
  onWin: [gold(2500), { type: 'reputation', amount: 3 }],
  intro: 'map3_intro', outro: 'map3_outro', camp: 'camp3', unlocks: ['finale'], deadlines,
};
