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

/** First liberation of a town: a card, then the scene. */
export const freed = (sceneId, ...more) => [{ type: 'drawCard' }, ...more, scene(sceneId)];

/** Reputation lost for dawdling: 2 for each day after the sixth, up to a month. */
export const deadlines = Array.from({ length: 24 }, (_, i) => ({ day: i + 7, reputation: -2 }));
