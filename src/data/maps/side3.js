// The Quiet Quarry, an optional journey between the Long White Road and the finale.
// One road winds down from the rim to the floor, with cliffs between the turns that only flyers and hill troops can climb.
// The cutter at the bottom never comes up. Whoever finds both name-stones can walk up to her without a fight.
// Going slowly costs no reputation here: looking for the stones is the kinder way to play it.
import { terrain, overlay } from './side3_terrain.js';
import { line, site, buried, scene, gold, item, freed, watch, sortie, relief } from './helpers.js';

const rime = { accessory: 'rime_bead' };
const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const at = (day, hour) => ({ type: 'time', day, hour });
const down = (squadId) => ({ type: 'squadDefeated', squadId });
const found = (siteId) => ({ type: 'siteFound', siteId });
const say = (text) => ({ type: 'message', text });
const calm = not({ type: 'inBattle' });
const bothStones = all(found('stone_drift'), found('stone_ledge'));
/** Once both stones have been read everybody but the cutter goes up to Halt, so nobody new sets out after that. */
const gangAt = (day, hour) => all(at(day, hour), not(bothStones));
const reached = { type: 'any', of: [down('cutters_own'), { type: 'flag', flag: 'side3_yielded' }] };

/** A name-stone: read aloud, it lets one squad of the steady lie down. */
const stone = (id, x, y, squadId) => site(id, x, y, 'neutral', { searchRadius: 1.5, onReveal: [scene(`side3_${id}`), { type: 'removeSquad', squadId }] });

const enemies = [
  { id: 'rim_pickets', name: 'Rim Pickets', x: 20.5, y: 3.5, order: { type: 'guard', radius: 4 }, gold: 180, members: line(15, ['paradesman', 0, 1], ['tollwarden', 0, 0], ['paradesman', 0, 2], ['thornbow', 2, 0], ['souptender', 2, 1]) },
  { id: 'wedge_drivers', name: 'The Wedge Drivers', x: 35.5, y: 3.5, order: { type: 'guard', radius: 3 }, gold: 220, members: line(15, ['stonefist', 0, 1], ['ragemaw', 0, 0], ['stonefist', 0, 2], ['hedgewitch', 2, 0], ['drummer', 2, 2]) },
  { id: 'chisel_dolls', name: 'Chisel and Dolls', x: 38.5, y: 19.5, order: { type: 'guard', radius: 3 }, gold: 240, members: line(16, ['dollwright', 2, 2], ['cragling', 0, 0], ['cragling', 1, 0]) },
  { id: 'shed_steady', name: 'The Night Shift', x: 25.5, y: 26.5, order: { type: 'hold' }, gold: 240, members: line(16, ['pale_guard', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['mourner', 2, 0], ['candlebearer', 2, 2]) },
  { id: 'yard_haulers', name: 'The Haulers', x: 10.5, y: 16.5, order: { type: 'guard', radius: 4 }, gold: 260, members: line(16, ['tollwarden', 0, 2], ['barrow_giant', 0, 0], ['stormcaller', 2, 0, rime], ['hearthmother', 2, 1]) },
  { id: 'loft_banner', name: 'The Loft Banner', x: 27.5, y: 10.5, order: { type: 'guard', radius: 4 }, gold: 260, members: line(16, ['banneret', 0, 1], ['duskblade', 0, 0], ['duskblade', 0, 2], ['thornbow', 2, 0], ['stormcaller', 2, 2, rime]) },
  { id: 'rope_crew', name: 'The Rope Crew', x: 10.5, y: 16.5, order: { type: 'capture', sites: ['lip_house'] }, when: gangAt(2, 8), tactic: 'weak', gold: 240, members: line(14, ['stonefist', 0, 1], ['ragemaw', 0, 0], ['stonefist', 0, 2], ['thornbow', 2, 0], ['souptender', 2, 1]) },
  { id: 'foreman', name: 'The Foreman', x: 18.5, y: 15.5, order: { type: 'capture', sites: ['wedge_row', 'lip_house'] }, when: gangAt(3, 8), tactic: 'strong', gold: 320, members: line(17, ['ragemaw', 0, 2], ['barrow_giant', 0, 0], ['drummer', 2, 0], ['hearthmother', 2, 1]) },
  { id: 'floor_line', name: 'The First Row', x: 24.5, y: 15.5, order: { type: 'guard', radius: 3 }, gold: 300, members: line(17, ['candlebearer', 2, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 1], ['pale_guard', 0, 2], ['mourner', 2, 0]) },
  { id: 'cutters_own', name: 'The Cutter\'s Own', x: 18.5, y: 15.5, order: { type: 'hold' }, boss: true, gold: 400, members: [{ character: 'orla', row: 0, col: 1, leader: true }, ...line(17, ['tollwarden', 0, 0], ['stonefist', 0, 2], ['stormcaller', 2, 0], ['hearthmother', 2, 2]).map(({ leader, ...member }) => member)] },
];
const others = enemies.filter(({ boss }) => !boss).map(({ id }) => id);

export const side3 = {
  id: 'side3', name: 'The Quiet Quarry',
  briefing: 'One road goes round and down to the cutter on the floor. Hill troops and flyers can climb the cliffs, and so can hers: keep a squad at Lip House. Two name-stones lie off the road. Read both, and she need not fight.',
  width: 42, height: 30, terrain, overlay, theme: 'quarry', music: 'side3', startHour: 8,
  opens: { after: 'map3', before: 'finale' },
  sites: [
    site('lip_house', 3, 5, 'player', { income: 200 }),
    site('quarry_floor', 18, 15, 'enemy', { income: 0, look: 'cutting' }),
    site('wedge_row', 35, 3, 'enemy', { income: 160, alignment: 60, shop: ['warm_scarf', 'soup_flask', 'second_helping', 'honest_bread'], hire: ['stonefist', 'ragemaw'], onLiberate: freed('lib_wedge_row') }),
    site('cold_chisel', 38, 19, 'enemy', { income: 180, alignment: 35, shop: ['pier_maul', 'gate_shield', 'soup_flask', 'bitter_root'], hire: ['tollwarden'], onLiberate: freed('lib_cold_chisel') }),
    site('lantern_shed', 25, 26, 'enemy', { income: 40, alignment: 80, onLiberate: [scene('lib_lantern_shed')] }),
    site('sledge_yard', 10, 16, 'enemy', { income: 160, alignment: 45, shop: ['iron_harness', 'pier_plate', 'soup_flask'], onLiberate: freed('lib_sledge_yard') }),
    site('dust_loft', 27, 10, 'enemy', { income: 180, alignment: 75, shop: ['star_staff', 'grandmothers_ladle', 'second_helping'], hire: ['hearthmother'], onLiberate: freed('lib_dust_loft') }),
    stone('stone_drift', 1, 10, 'shed_steady'),
    stone('stone_ledge', 32, 20, 'floor_line'),
    buried('cutters_lunch', 'A Cutter\'s Lunch', 41, 1, 'A lunch tin, shut for thirty-one years. The onions have only got stronger.', [item('sharp_onion', 2)]),
  ],
  enemies,
  events: [
    once('ropes_warning', gangAt(1, 20), say('Ropes are being laid out at the west cliff. Climbers will be up it tomorrow at eight, and Lip House is at the top.')),
    once('ropes_seen', gangAt(2, 8), say('The Rope Crew is climbing straight for Lip House.')),
    once('foreman_warning', gangAt(2, 20), say('The foreman is shouting on the quarry floor. He comes up tomorrow at eight, for Wedge Row first and then Lip House.')),
    once('foreman_seen', gangAt(3, 8), say('The foreman has left the floor with a giant. Neither of them needs the road. Beaten off, they go back down to rest.')),
    sortie('yard_haulers', 'wedge_row', 4, 'The Haulers have left Sledge Yard. They want Wedge Row back.'),
    once('stones_read', all(bothStones, not(down('cutters_own')), calm), ...others.map((squadId) => ({ type: 'removeSquad', squadId })),
      say('Both stones have been read, and the whole quarry has heard. The foreman, the pickets and all the rest have packed up and gone on to Halt. Only the cutter is left, on the floor. Walk a squad down to her. Nobody will stop you.')),
    once('boss', { type: 'inBattle', squadId: 'cutters_own' }, scene('side3_boss')),
    once('yield', all(bothStones, { type: 'squadNear', siteId: 'quarry_floor', radius: 2 }, not(down('cutters_own')), calm),
      { type: 'flag', flag: 'side3_yielded', value: true }, scene('side3_yield')),
    watch('lip_house', 'Lip House'),
    ...relief('side3_early', { base: 'lip_house', left: 60, level: 15, classes: ['tollwarden', 'stonefist', 'thornbow', 'hearthmother'], money: 1000 }),
    ...relief('side3_late', { base: 'lip_house', after: 'side3_early', left: 50, level: 16, classes: ['tollwarden', 'stonefist', 'thornbow', 'hearthmother'], money: 1000 }),
  ],
  goals: [
    { text: 'Reach the cutter on the quarry floor', when: reached },
    { text: 'Optional: read the two name-stones, so she need not fight', when: bothStones },
  ],
  win: reached,
  lose: { type: 'siteOwner', siteId: 'lip_house', side: 'enemy' },
  onWin: [gold(1500), item('orlas_maul'), { type: 'reputation', amount: 2 }],
  intro: 'side3_intro', outro: 'side3_outro', camp: 'sidecamp3', unlocks: [],
};
