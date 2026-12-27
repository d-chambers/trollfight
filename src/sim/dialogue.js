// Walks story scenes. The UI only draws `dialogueView`.

import { welcome } from './mapstate.js';
import { applyEffects, test } from './script.js';
import { emit } from './state.js';

const nodeOf = (content, { sceneId, nodeId }) => content.story.scenes[sceneId].nodes[nodeId];

/** Starts the next waiting scene if none is running. */
export function pumpDialogue(content, game) {
  while (!game.dialogue && game.dialogueQueue.length > 0) {
    // Visits wait until all scenes are over.
    const index = game.dialogueQueue.findIndex((one) => one.sceneId);
    const [next] = game.dialogueQueue.splice(Math.max(0, index), 1);
    if (!next.sceneId) { welcome(content, game, next); continue; }
    const { sceneId, squadId } = next;
    const { start, background = null, music = null } = content.story.scenes[sceneId];
    game.dialogue = { sceneId, nodeId: start, line: 0, background, music, squadId };
    emit(game, { type: 'dialogueStarted', sceneId });
    enterNode(content, game, start);
  }
}

function enterNode(content, game, nodeId) {
  Object.assign(game.dialogue, { nodeId, line: 0 });
  const node = nodeOf(content, game.dialogue);
  applyEffects(content, game, node.effects, game.dialogue);
  if (node.lines.length === 0) goOn(content, game);
}

/** Past the last line: the choices stay up, or the scene goes to its next node, or it ends. */
function goOn(content, game) {
  const { choices, branches = [], next } = nodeOf(content, game.dialogue);
  if (choices) return;
  leaveNode(content, game, branches.find(({ when }) => test(content, game, when, game.dialogue))?.next ?? next);
}

function leaveNode(content, game, nodeId) {
  if (nodeId !== undefined) return enterNode(content, game, nodeId);
  const { sceneId } = game.dialogue;
  game.dialogue = null;
  emit(game, { type: 'dialogueEnded', sceneId });
}

const isChoosing = (content, { dialogue }) => dialogue.line >= nodeOf(content, dialogue).lines.length;

const choicesOf = (content, game) => (isChoosing(content, game)
  ? nodeOf(content, game.dialogue).choices.filter(({ when }) => !when || test(content, game, when, game.dialogue)) : []);

export function planNext(content, game) {
  if (isChoosing(content, game)) return 'no_effect';
  return () => {
    game.dialogue.line++;
    if (isChoosing(content, game)) goOn(content, game);
  };
}

export function planChoose(content, game, { choiceId }) {
  const choice = choicesOf(content, game).find(({ id }) => id === choiceId);
  if (!choice) return 'not_found';
  return () => {
    // Whoever has just had an answer does not ask again at once, as a visitor would be asked.
    for (const one of game.dialogueQueue) if (one.visit) one.asked = true;
    applyEffects(content, game, choice.effects, game.dialogue);
    leaveNode(content, game, choice.next);
  };
}

/** While choosing, the last line stays up. @returns {import('../core/types.js').DialogueView|null} */
export function dialogueView(content, game) {
  if (!game.dialogue) return null;
  const { sceneId, line, background, music } = game.dialogue;
  const { lines } = nodeOf(content, game.dialogue);
  const fill = (text) => text.replaceAll('{leader}', game.leaderName);
  const shown = lines[Math.min(line, lines.length - 1)];
  return {
    sceneId, music, ...(background !== null && { background }),
    line: { ...shown, text: fill(shown.text) },
    choices: choicesOf(content, game).map(({ id, text }) => ({ id, text: fill(text) })),
  };
}
