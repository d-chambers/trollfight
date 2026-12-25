// The Bridge That Walked, an optional journey between the Long White Road and the finale. A small one, and a light one.
// A river with a village on both banks and no bridge: a slow ford in the north, a small bridge in the south.
// The bridge herself lies in the hills in the south-east. Whoever finds her gets the last squad on the camp road sat on.
import { terrain, overlay } from './side4_terrain.js';
import { line, site, scene, gold, freed, watch, relief } from './helpers.js';

const once = (id, when, ...effects) => ({ id, when, effects, once: true });
const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const at = (day, hour) => ({ type: 'time', day, hour });
const down = (squadId) => ({ type: 'squadDefeated', squadId });
const say = (text) => ({ type: 'message', text });
const met = { type: 'flag', flag: 'side4_met' };
const calm = not({ type: 'inBattle' });
/** On the second morning these leave their posts for the village, so that waiting brings a fight and not a rest. */
const FETCHERS = ['far_watch', 'harness_crew'];
const standing = { type: 'any', of: FETCHERS.map((squadId) => not(down(squadId))) };

export const side4 = {
  id: 'side4', name: 'The Bridge That Walked',
  briefing: 'A bridge has walked off, and the Parade wants to put a harness on it. Drive Surveyor Plumb out of his camp first. Cross by the ford in the north or the small bridge in the south, and keep a squad at home: he sends people for the planks.',
  width: 30, height: 22, terrain, overlay, theme: 'hills', music: 'side1', startHour: 8,
  opens: { after: 'map3', before: 'finale' },
  sites: [
    site('near_end', 3, 11, 'player', { income: 200 }),
    site('measuring_camp', 27, 11, 'enemy', { income: 0 }),
    site('goosewick', 9, 3, 'enemy', { income: 150, alignment: 65, shop: ['soup_flask', 'second_helping', 'honest_bread'], hire: ['tollwarden', 'thornbow'], onLiberate: freed('lib_goosewick') }),
    site('pigeon_mill', 9, 18, 'enemy', { income: 150, alignment: 45, shop: ['pier_plate', 'soup_flask', 'bitter_root'], hire: ['stonefist', 'hedgewitch'], onLiberate: freed('lib_pigeon_mill') }),
    site('far_end', 20, 11, 'enemy', { income: 180, alignment: 60, shop: ['causeway_blade', 'soup_flask', 'second_helping'], hire: ['hearthmother'], onLiberate: freed('lib_far_end') }),
    site('big_print', 6, 15, 'neutral', { searchRadius: 2, onReveal: [gold(120), scene('side4_print')] }),
    site('wyrm_bed', 25, 18, 'neutral', { searchRadius: 2, onReveal: [{ type: 'flag', flag: 'side4_met', value: true }, scene('side4_wyrm')] }),
  ],
  enemies: [
    { id: 'goose_watch', name: 'Goose Watch', x: 9.5, y: 3.5, order: { type: 'guard', radius: 2 }, gold: 160, members: line(14, ['paradesman', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['thornbow', 2, 0], ['drummer', 2, 2]) },
    { id: 'mill_watch', name: 'Mill Watch', x: 9.5, y: 18.5, order: { type: 'guard', radius: 2 }, gold: 160, members: line(14, ['tollwarden', 0, 1], ['paradesman', 0, 0], ['paradesman', 0, 2], ['hedgewitch', 2, 0], ['souptender', 2, 1]) },
    { id: 'rope_team', name: 'The Rope Team', x: 27.5, y: 11.5, order: { type: 'capture', sites: ['near_end'] }, when: at(1, 15), tactic: 'weak', gold: 200, members: line(14, ['ragemaw', 0, 1], ['stonefist', 0, 0], ['paradesman', 0, 2], ['souptender', 2, 1]) },
    { id: 'far_watch', name: 'Far End Watch', x: 20.5, y: 11.5, order: { type: 'guard', radius: 3 }, gold: 200, members: line(16, ['banneret', 0, 1], ['pale_guard', 0, 0], ['paradesman', 0, 2], ['thornbow', 2, 0], ['pale_bell', 2, 1]) },
    { id: 'harness_crew', name: 'The Harness Crew', x: 22.5, y: 15.5, order: { type: 'guard', radius: 2 }, gold: 220, members: line(15, ['stonefist', 0, 2], ['barrow_giant', 0, 0], ['drummer', 2, 0], ['souptender', 2, 1]) },
    { id: 'tape_line', name: 'The Tape Line', x: 25.5, y: 11.5, order: { type: 'guard', radius: 2 }, gold: 240, members: line(17, ['tollwarden', 0, 1], ['pale_guard', 0, 0], ['pale_guard', 0, 2], ['pale_bell', 2, 1], ['drummer', 2, 0]) },
    { id: 'spare_ladders', name: 'The Spare Ladders', x: 27.5, y: 11.5, order: { type: 'capture', sites: ['near_end'] }, when: at(4, 8), tactic: 'best', gold: 200, members: line(15, ['banneret', 0, 1], ['duskblade', 0, 0], ['paradesman', 0, 2], ['hedgewitch', 2, 0], ['souptender', 2, 1]) },
    { id: 'plumb_own', name: 'The Survey', x: 27.5, y: 11.5, order: { type: 'hold' }, boss: true, gold: 300, members: [{ character: 'plumb', row: 0, col: 1, leader: true }, ...line(17, ['tollwarden', 0, 0], ['duskblade', 0, 2], ['stormcaller', 2, 0], ['hearthmother', 2, 1]).map(({ leader, ...member }) => member)] },
  ],
  events: [
    once('rope_seen', at(1, 15), say('The Rope Team has left the camp for Near End. They have heard that there are planks left.')),
    once('wyrm_up', all(met, calm, not(down('tape_line'))), { type: 'removeSquad', squadId: 'tape_line' },
      say('The bridge has walked to the camp road, and lain down on it. The Tape Line was on it at the time. They are mostly unhurt, and entirely underneath.')),
    once('fetch_warning', all(at(1, 20), standing), say('Plumb wants the rest of the planks. Tomorrow at eight, whoever he still has at Far End and in the hills marches on Near End.')),
    once('fetch', at(2, 8), ...FETCHERS.map((squadId) => ({ type: 'order', squadId, order: { type: 'capture', sites: ['near_end'] } }))),
    once('fetch_seen', all(at(2, 8), standing), say('They have left their posts, and are coming to Near End for the planks.')),
    once('boss', { type: 'inBattle', squadId: 'plumb_own' }, scene('side4_boss')),
    watch('near_end', 'Near End'),
    // Waiting brings the others to you, but never Plumb: somebody has to go and fetch him.
    once('last_warning', at(3, 20), say('Plumb is sending the Spare Ladders tomorrow at eight for whatever is left of Near End. He stays in the camp himself. He is still measuring it.')),
    once('last', at(4, 8), say('The Spare Ladders are on their way to Near End.')),
    ...relief('side4', { base: 'near_end', left: 60, level: 14, classes: ['tollwarden', 'stonefist', 'thornbow', 'hearthmother'], money: 800 }),
  ],
  goals: [
    { text: 'Defeat Surveyor Plumb', when: down('plumb_own') },
    { text: 'Optional: find the bridge in the hills to the south-east', when: met },
  ],
  win: down('plumb_own'),
  lose: { type: 'siteOwner', siteId: 'near_end', side: 'enemy' },
  onWin: [gold(800)],
  intro: 'side4_intro', outro: 'side4_outro', camp: 'sidecamp4', unlocks: [],
};
