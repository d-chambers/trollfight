// The opening, the trial battle, and the two shapes most scenes have. Each stage keeps its own scenes in a file of its name.

const line = ([speaker, text]) => ({ speaker, text });

/** A scene in which people only talk. `lines` are [speaker or null, words], or [recruit, words, what Osmer says if the recruit never joined]. */
export function talk(id, lines, rest = {}) {
  const guest = lines.find(([, , instead]) => instead)?.[0];
  const nodes = { a: { lines: lines.map(line) } };
  if (!guest) return { id, start: 'a', ...rest, nodes };
  nodes.b = { lines: lines.map(([speaker, text, instead]) => (instead ? { speaker: 'osmer', text: instead } : { speaker, text })) };
  return { id, start: 'who', ...rest, nodes: { who: { lines: [], branches: [{ when: { type: 'hasCharacter', characterId: guest }, next: 'a' }], next: 'b' }, ...nodes } };
}

/** Talk whose last words, `more`, are only said while the stage `mapId` is not won. */
export const told = (id, lines, mapId, more, rest = {}) => ({ id, start: 'a', ...rest, nodes: {
  a: { lines: lines.map(line), branches: [{ when: { type: 'not', of: { type: 'mapWon', mapId } }, next: 'more' }] }, more: { lines: more.map(line) } } });

/** Talk that ends in a choice. `answers` are {id, text, when?, effects?, lines?, next?}; `lines` are what follows the answer, and `more` holds further nodes, `{lines, answers?}`. */
export function ask(id, lines, answers, { more = {}, ...rest } = {}) {
  const nodes = {};
  const add = (name, words, choices) => {
    nodes[name] = { lines: words.map(line) };
    if (choices) nodes[name].choices = choices.map(({ lines: after, ...choice }) => {
      if (!after) return choice;
      const next = `${name}_${choice.id}`;
      add(next, after);
      return { ...choice, next };
    });
  };
  add('a', lines, answers);
  for (const [name, node] of Object.entries(more)) add(name, node.lines, node.answers);
  return { id, start: 'a', ...rest, nodes };
}

const list = [
  talk('opening', [
    [null, 'Twenty-five years ago there were five kingdoms, and five houses that had kept the peace between them since the first heroes.'],
    [null, 'Malvern, wisest of the mages, was the friend of King Edric of Averne. One night he opened the gates to the king\'s enemies.'],
    [null, 'He gave the northern queen, Ysolde, a power that no queen should have. In a single year she took all five kingdoms, and called them one: the Raven Empire.'],
    [null, 'There has been peace ever since. People speak of it quietly, and look over their shoulders first.'],
    [null, 'In the far west, where the road ends in the sea, the last knights of Averne have waited all that time for somebody to follow.'],
    ['osmer', 'So the cards were right about the evening, at least. Sit down. No, the other chair. I am Osmer, and I am going to ask you six things.'],
    ['osmer', 'There are no good answers. There are only yours.'],
  ], { background: 'title_empty', music: 'questionnaire' }),
  talk('departure', [
    ['osmer', 'And there you are. Hm. I had pictured somebody taller.'],
    ['osmer', 'The cards say what you may become, {leader}. They do not say that you will. For that I have an older test.'],
    ['osmer', 'I shall be in the keep at Greywatch. Land on the shore, and come and take it from me.'],
  ], { music: 'questionnaire' }),

  talk('trial_start', [
    [null, 'The river Lenn has three fords. Marshal Ysolt Marr has an army, and sends it over all of them.'],
    [null, 'She has only so many squads. Hold your camp, take the towns, look after your wounded, and go and see her when you are ready.'],
  ], { music: 'camp' }),
  talk('marr_meets', [
    ['ysolt_marr', 'So you are the one they sing about in the kitchens. I have heard the song. It is not good.'],
    ['ysolt_marr', 'I have soldiers to feed, and the Empress is the one who pays. Show me that you can do better.'],
  ], { music: 'boss' }),
  talk('trial_won', [
    ['ysolt_marr', 'Enough. My people go home tonight, with their pay. That was the bargain I made with myself.'],
    [null, 'The fords are open. The trial battle is won.'],
  ], { music: 'victory' }),
];

export const scenes = Object.fromEntries(list.map((scene) => [scene.id, scene]));
