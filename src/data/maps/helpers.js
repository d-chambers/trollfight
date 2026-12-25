// Short forms for map files. Everything returned is plain data.
import { places } from '../story/index.js';

/** Members of a squad at one level: each entry is [class or character, row, col, equip?]; the first one leads. */
export const line = (level, ...entries) =>
  entries.map(([who, row, col, equip], i) => {
    const member = NAMED.has(who) ? { character: who } : { class: who, level };
    return { ...member, row, col, ...(i === 0 && { leader: true }), ...(equip && { equip }) };
  });
const NAMED = new Set(['marrable', 'harrow', 'linnet', 'prim']);

/** A site whose name, type and flavour come from Narrative. */
export const site = (id, x, y, owner, more = {}) => {
  const { name, type, text } = places[id];
  return { id, name, type, text, x, y, owner, ...(type === 'hidden' && { hiddenUntilFound: true }), ...more };
};

/** A buried find: a hidden site with no scene. */
export const buried = (id, name, x, y, text, effects) => ({
  id, name, type: 'hidden', x, y, owner: 'neutral', text, hiddenUntilFound: true, searchRadius: 1, onReveal: [{ type: 'message', text }, ...effects],
});

export const scene = (sceneId) => ({ type: 'dialogue', sceneId });
export const gold = (amount) => ({ type: 'gold', amount });
export const item = (itemId, count = 1) => ({ type: 'item', itemId, count });

/** First liberation of a town: extras, then the scene. The cards depend on who frees it (rules.reputation.fitCards). */
export const freed = (sceneId, ...more) => [...more, scene(sceneId)];

/** Reputation lost for dawdling, on the seventh, eighth and ninth mornings and never after. */
export const deadlines = [7, 8, 9].map((day) => ({ day, reputation: -2 }));

const say = (text) => ({ type: 'message', text });
const at = (day, hour = 6) => ({ type: 'time', day, hour });
const volunteers = (level, classes) => classes.map((cls) => ({ type: 'recruitClass', class: cls, level }));

/** A plain warning each time an enemy squad comes near the player's base. */
export const watch = (siteId, name) => ({
  id: 'watch', once: false, when: { type: 'enemyNear', siteId, radius: 8 }, effects: [say(`The Parade is close to ${name}. If nobody stands there, it falls in six hours.`)],
});

/** A garrison goes to take back a town the player has freed, from the given day. It never goes for the base. */
export const sortie = (squadId, siteId, day, text) => ({
  id: `sortie_${squadId}`, once: true, when: { type: 'all', of: [at(day, 9), { type: 'siteOwner', siteId, side: 'player' }] }, effects: [
    { type: 'order', squadId, order: { type: 'capture', sites: [siteId] } }, say(text)],
});

/** Help for a player who is losing: comes at once when no more than `left` percent of the army is alive, or on a set morning. */
export const relief = (id, { left, day, level, classes, money }) => ({
  id: `relief_${id}`, once: true, when: left ? { type: 'armyLeft', max: left } : at(day), effects: [
    ...volunteers(level, classes), gold(money),
    say(`Word of your trouble has gone round. ${classes.length} volunteers are at the base, with ${money} gold from a whip-round. Make them a squad.`)],
});

/** The commander loses patience and marches on the player's base with his escort, so a stalemate ends one way or the other. */
export const lastMarch = (squadIds, siteId, name, day) => [
  { id: 'march_warning', once: true, when: at(day - 1, 8), effects: [say(`${name} is done waiting, and marches on your base tomorrow at eight, with everyone at the gates.`)] },
  { id: 'march', once: true, when: at(day, 8), effects: [
    ...squadIds.map((squadId) => ({ type: 'order', squadId, order: { type: 'capture', sites: [siteId] } })),
    say(`${name} has left the gates, and is coming for your base.`)] },
];
