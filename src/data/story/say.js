// Short ways to write a scene (DialogueScene). A line is [speaker, text]; the speaker null tells the story.
export const lines = (list) => list.map(([speaker, text]) => ({ speaker, text }));
/** A scene in which people only talk. */
export const talk = (id, list, rest = {}) => ({ id, start: 'a', ...rest, nodes: { a: { lines: lines(list) } } });
/** A scene that ends in one question. `choices` are [id, text, effects, answering lines, condition]. */
export const ask = (id, list, choices, rest = {}) => ({
  id, start: 'a', ...rest, nodes: {
    a: { lines: lines(list), choices: choices.map(([choice, text, effects, answer, when]) => ({ id: choice, text, ...(when ? { when } : {}), ...(effects?.length ? { effects } : {}), ...(answer ? { next: choice } : {}) })) },
    ...Object.fromEntries(choices.filter(([, , , answer]) => answer).map(([choice, , , answer]) => [choice, { lines: lines(answer) }])),
  },
});
