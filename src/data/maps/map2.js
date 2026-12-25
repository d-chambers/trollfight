// The Turnip Hills. Design notes in docs/GDD.md section 10.
import { terrain, overlay } from './map2_terrain.js';
import { line, site, buried, scene, gold, item, freed, deadlines, watch, sortie, relief, lastMarch, levies, baseTaken } from './helpers.js';

const bead = (id) => ({ accessory: id });
const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });

const LEVIES = {
  hollowell: [13, 10, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  rootmarket: [14, 24, ['stonefist', 0, 1], ['paradesman', 0, 0], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  great_turnip: [25, 18, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  lesser_turnip: [28, 8, ['stonefist', 0, 1], ['paradesman', 0, 0], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  cider_end: [30, 30, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
  fallow_cross: [41, 21, ['stonefist', 0, 1], ['paradesman', 0, 0], ['candlebearer', 2, 2], ['drummer', 2, 0]],
  stooped_oak: [39, 10, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['thornbow', 2, 0], ['mourner', 2, 2]],
};

export const map2 = {
  id: 'map2', name: 'The Turnip Hills',
  briefing: 'Cross the hills to Harrow Grange and relieve Marshal Harrow of it. Raiders are already on the road to Stygate, so leave a strong squad there before you send the rest.',
  width: 56, height: 36, terrain, overlay, theme: 'hills', music: 'map2', startHour: 8,
  sites: [
    site('sty_gate', 4, 18, 'player', { income: 150 }),
    site('harrow_grange', 51, 17, 'enemy', { income: 0 }),
    site('hollowell', 13, 10, 'enemy', { income: 120, alignment: 62, hire: ['bridgehand', 'stonefist'], onLiberate: freed('map2_rush') }),
    site('rootmarket', 14, 24, 'enemy', { income: 170, alignment: 28, shop: ['hill_axe', 'thorn_bow', 'willow_staff', 'silver_ladle', 'quilted_coat', 'ember_bead', 'rime_bead', 'sky_bead', 'clay_bead', 'soup_flask', 'second_helping'], hire: ['cragling', 'mudcaller'], onLiberate: freed('map2_mump') }),
    site('great_turnip', 25, 18, 'enemy', { income: 180, alignment: 84, shop: ['pier_hammer', 'iron_knuckles', 'chain_apron', 'soup_flask', 'bitter_root'], hire: ['ragemaw', 'duskblade'], onLiberate: freed('lib_great_turnip') }),
    site('lesser_turnip', 28, 8, 'enemy', { income: 120, alignment: 92, onLiberate: freed('lib_lesser_turnip') }),
    site('cider_end', 30, 30, 'enemy', { income: 140, alignment: 38, shop: ['toll_shield', 'moss_robe', 'warm_scarf', 'songbook', 'honest_bread', 'soup_flask'], hire: ['beastkeeper', 'souptender'], onLiberate: freed('lib_cider_end') }),
    site('fallow_cross', 41, 21, 'enemy', { income: 160, alignment: 22, shop: ['ember_staff', 'sky_staff', 'hearth_charm', 'grave_ribbon', 'old_banner', 'second_helping'], hire: ['tollwarden', 'hedgewitch'], onLiberate: freed('lib_fallow_cross') }),
    site('good_spade', 20, 25, 'neutral', { income: 30, alignment: 55, onLiberate: [scene('lib_good_spade')] }),
    site('stooped_oak', 39, 10, 'enemy', { income: 30, alignment: 82, onLiberate: [scene('lib_stooped_oak')] }),
    site('sextons_rest', 24, 33, 'neutral', { searchRadius: 1.5, onReveal: [scene('map2_isk')] }),
    site('dry_cellar', 36, 26, 'neutral', { searchRadius: 1.5, onReveal: [gold(400), item('silver_ladle'), scene('map2_dry_cellar')] }),
    buried('prize_turnip', 'The Prize Turnip', 8, 11, 'You dig up the largest turnip anyone here has seen. Two of them.', [item('giant_turnip', 2)]),
    buried('ash_pit', 'An Old Hearth', 33, 2, 'Under a cold hearth, wrapped in sacking: a blade that is still warm.', [item('hearth_blade')]),
  ],
  enemies: [
    { id: 'hollowell_band', name: 'Hollowell Band', x: 13.5, y: 10.5, order: { type: 'hold' }, gold: 120, members: line(8, ['paradesman', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['slinger', 2, 0], ['drummer', 2, 2]) },
    { id: 'root_steady', name: 'Rootmarket Steady', x: 14.5, y: 24.5, order: { type: 'hold' }, gold: 120, members: line(8, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['paleling', 0, 2], ['candlebearer', 2, 1]) },
    { id: 'red_clay', name: 'Red Clay Boys', x: 25.5, y: 18.5, order: { type: 'capture', sites: ['great_turnip', 'hollowell', 'rootmarket', 'sty_gate'] }, tactic: 'weak', gold: 140, members: line(9, ['ragemaw', 0, 1], ['ragemaw', 0, 0], ['slinger', 2, 0], ['slinger', 2, 1]) },
    { id: 'hedge_knives', name: 'Hedge Knives', x: 28.5, y: 8.5, order: { type: 'hunt', target: 'nearest' }, tactic: 'leader', gold: 150, members: line(9, ['duskblade', 0, 1], ['duskblade', 0, 0], ['paradesman', 0, 2], ['hedgewitch', 2, 1]) },
    { id: 'white_wyrm', name: 'The Frost Wyrm', x: 33.5, y: 16.5, order: { type: 'patrol', points: [{ x: 29.5, y: 25.5 }, { x: 40.5, y: 20.5 }] }, gold: 160, drops: ['rime_bead'], members: line(9, ['beastkeeper', 0, 2], ['bridgewyrm', 0, 0, bead('rime_bead')], ['slinger', 2, 0]) },
    { id: 'night_choir', name: 'Night Choir', x: 41.5, y: 21.5, order: { type: 'hunt', target: 'nearest' }, when: { type: 'time', day: 1, hour: 20 }, gold: 170, members: line(10, ['candlebearer', 2, 0], ['paleling', 0, 0], ['paleling', 0, 1], ['paleling', 0, 2], ['mourner', 2, 1]) },
    { id: 'turnip_toll', name: 'Borrowed Bridge Guard', x: 28.5, y: 8.5, order: { type: 'guard', radius: 4 }, gold: 170, members: line(10, ['tollwarden', 0, 1], ['tollwarden', 0, 0], ['mudcaller', 2, 0, bead('sky_bead')], ['mudcaller', 2, 1, bead('rime_bead')], ['souptender', 2, 2]) },
    { id: 'first_wagon', name: 'First Wagon', x: 51.5, y: 17.5, order: { type: 'capture', sites: ['fallow_cross', 'cider_end', 'good_spade', 'rootmarket', 'sty_gate'] }, when: { type: 'time', day: 2, hour: 8 }, gold: 180, members: line(10, ['pale_guard', 0, 2], ['bonewagon', 0, 0], ['candlebearer', 2, 1], ['mourner', 2, 0]) },
    { id: 'cider_giant', name: 'Cider End Giant', x: 30.5, y: 30.5, order: { type: 'guard', radius: 3 }, gold: 190, drops: ['sharp_onion'], members: line(11, ['paradesman', 0, 2], ['barrow_giant', 0, 0], ['drummer', 2, 1], ['slinger', 2, 0]) },
    { id: 'fist_club', name: 'The Wrestling Club', x: 51.5, y: 17.5, order: { type: 'capture', sites: ['stooped_oak', 'lesser_turnip', 'hollowell', 'sty_gate'] }, when: { type: 'time', day: 3, hour: 8 }, tactic: 'strong', gold: 190, members: line(11, ['stonefist', 0, 1], ['stonefist', 0, 0], ['paradesman', 0, 2], ['souptender', 2, 1], ['drummer', 2, 2]) },
    { id: 'high_watch', name: 'High Watch', x: 39.5, y: 10.5, order: { type: 'hunt', target: 'leader' }, when: { type: 'any', of: [{ type: 'siteOwner', siteId: 'fallow_cross', side: 'player' }, { type: 'siteOwner', siteId: 'stooped_oak', side: 'player' }, { type: 'time', day: 3, hour: 8 }] }, tactic: 'leader', gold: 200, members: line(11, ['duskblade', 0, 2], ['gloomgriff', 0, 0], ['slinger', 2, 1], ['souptender', 2, 2]) },
    { id: 'fallow_steady', name: 'Fallow Cross Steady', x: 41.5, y: 21.5, order: { type: 'guard', radius: 3 }, gold: 200, members: line(11, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['candlebearer', 2, 1], ['mourner', 2, 0]) },
    { id: 'cart_escort', name: 'Cart Escort', x: 51.5, y: 17.5, order: { type: 'capture', sites: ['fallow_cross', 'great_turnip', 'hollowell', 'sty_gate'] }, when: { type: 'time', day: 2, hour: 8 }, tactic: 'weak', gold: 180, members: line(10, ['paradesman', 0, 1], ['ragemaw', 0, 0], ['paradesman', 0, 2], ['slinger', 2, 0], ['souptender', 2, 1]) },
    { id: 'club_seconds', name: 'The Seconds', x: 51.5, y: 17.5, order: { type: 'hunt', target: 'leader' }, when: { type: 'time', day: 5, hour: 8 }, gold: 190, members: line(11, ['tollwarden', 0, 1], ['stonefist', 0, 0], ['paradesman', 0, 2], ['souptender', 2, 1], ['slinger', 2, 0]) },
    { id: 'grange_yard', name: 'The Threshing Floor', x: 48.5, y: 18.5, order: { type: 'guard', radius: 4 }, gold: 220, members: line(12, ['pale_guard', 0, 1], ['tollwarden', 0, 0], ['pale_guard', 0, 2], ['mudcaller', 2, 0, bead('sky_bead')], ['candlebearer', 2, 1]) },
    { id: 'harrow_guard', name: 'The Grange', x: 51.5, y: 17.5, order: { type: 'hold' }, boss: true, gold: 500, drops: ['pier_maul'], members: line(12, ['harrow', 0, 1], ['tollwarden', 0, 0], ['tollwarden', 0, 2], ['candlebearer', 2, 1], ['drummer', 2, 0]) },
    { id: 'wild_griff', name: 'A Gloomgriff, Nesting', side: 'neutral', x: 44.5, y: 6.5, order: { type: 'guard', radius: 2 }, members: line(10, ['gloomgriff', 0, 1]) },
    { id: 'strays', name: 'Hungry Strays', side: 'neutral', x: 7.5, y: 30.5, order: { type: 'guard', radius: 2 }, gold: 60, members: line(8, ['slinger', 2, 1], ['slinger', 2, 0], ['ragemaw', 0, 1]) },
    ...levies(LEVIES, 'sty_gate', 11, 14),
  ],
  events: [
    once('dob', { type: 'time', day: 2, hour: 18 }, scene('map2_dob')),
    once('choir_seen', { type: 'time', day: 1, hour: 20 }, { type: 'message', text: 'Something is singing at Fallow Cross, far to the east, by Harrow Grange. It is coming to find you.' }),
    once('wagon_seen', { type: 'time', day: 2, hour: 8 }, { type: 'message', text: 'A bonewagon has left Harrow Grange by the south road.' }),
    once('club_seen', { type: 'time', day: 3, hour: 8 }, { type: 'message', text: 'The Wrestling Club has left Harrow Grange by the north road.' }),
    once('seconds_warning', { type: 'time', day: 4, hour: 18 }, { type: 'message', text: 'The Seconds are limbering up at Harrow Grange. They have asked which squad is the reeve\'s. They leave tomorrow at eight.' }),
    once('seconds_seen', { type: 'time', day: 5, hour: 8 }, { type: 'message', text: 'The Seconds have left Harrow Grange. They are looking for the reeve\'s squad, and nobody else.' }),
    once('griff_tamed', all({ type: 'squadDefeated', squadId: 'wild_griff' }, { type: 'reputation', min: 50 }), { type: 'recruitClass', class: 'gloomgriff', level: 8 }, { type: 'message', text: 'The gloomgriff has decided you are hers.' }),
    once('strays_join', all({ type: 'squadDefeated', squadId: 'strays' }, { type: 'reputation', min: 45 }), { type: 'recruitClass', class: 'ragemaw', level: 6 }, { type: 'message', text: 'One of the strays asks what is in the pot, and stays.' }),
    once('boss', { type: 'inBattle', squadId: 'harrow_guard' }, scene('map2_boss')),
    sortie('turnip_toll', 'hollowell', 2, 'The toll at Lesser Turnip has packed up its table and is walking to Hollowell.'),
    sortie('cider_giant', 'rootmarket', 6, 'Something large has left Cider End. It is going to Rootmarket.'),
    watch('sty_gate', 'Stygate'),
    relief('map2_early', { base: 'sty_gate', left: 60, level: 7, classes: ['tollwarden', 'tollwarden', 'slinger', 'souptender'], money: 500 }),
    relief('map2_late', { base: 'sty_gate', after: 'map2_early', left: 50, level: 9, classes: ['tollwarden', 'stonefist', 'thornbow', 'souptender'], money: 700 }),
    baseTaken('map2_base_taken', 'harrow_grange', 'harrow_guard'),
    ...lastMarch(['harrow_guard', 'grange_yard', 'fallow_steady'], 'sty_gate', 'Marshal Harrow', 11),
  ],
  goals: [
    { text: 'Defeat Marshal Harrow', when: { type: 'squadDefeated', squadId: 'harrow_guard' } },
    { text: 'Optional: hold four towns or temples', when: { type: 'sitesOwned', side: 'player', min: 5 } },
  ],
  win: { type: 'squadDefeated', squadId: 'harrow_guard' },
  lose: { type: 'siteOwner', siteId: 'sty_gate', side: 'enemy' },
  onWin: [gold(1800), { type: 'reputation', amount: 3 }],
  intro: 'map2_intro', outro: 'map2_outro', camp: 'camp2', unlocks: ['map3'], deadlines,
};
