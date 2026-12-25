// Walks story scenes. The UI only draws `dialogueView`.

import { applyEffects, test } from './script.js';
import { emit } from './state.js';

const nodeOf = (content, dialogue) => content.story.scenes[dialogue.sceneId].nodes[dialogue.nodeId];

const causeOf = ({ squadId }) => (squadId ? { squadId } : {});

/** Starts the next waiting scene if none is running. */
export function pumpDialogue(content, game) {
  if (game.dialogue || game.dialogueQueue.length === 0) return;
  const { sceneId, squadId } = game.dialogueQueue.shift();
  const scene = content.story.scenes[sceneId];
  game.dialogue = {
    sceneId,
    nodeId: scene.start,
    line: 0,
    background: scene.background ?? null,
    music: scene.music ?? null,
    squadId,
  };
  emit(game, { type: 'dialogueStarted', sceneId });
  enterNode(content, game, scene.start);
}

function enterNode(content, game, nodeId) {
  const { dialogue } = game;
  dialogue.nodeId = nodeId;
  dialogue.line = 0;
  const node = nodeOf(content, dialogue);
  if (node.background !== undefined) dialogue.background = node.background;
  if (node.music !== undefined) dialogue.music = node.music;
  applyEffects(content, game, node.effects, causeOf(dialogue));
}

function leaveNode(content, game, nodeId) {
  if (nodeId !== undefined) return enterNode(content, game, nodeId);
  const { sceneId } = game.dialogue;
  game.dialogue = null;
  emit(game, { type: 'dialogueEnded', sceneId });
}

const choicesOf = (content, game) =>
  (nodeOf(content, game.dialogue).choices ?? []).filter((choice) => !choice.when || test(content, game, choice.when));

const isChoosing = (content, game) => {
  const node = nodeOf(content, game.dialogue);
  return Boolean(node.choices?.length) && game.dialogue.line >= node.lines.length;
};

export function planNext(content, game) {
  if (isChoosing(content, game)) return 'bad_value';
  return () => {
    const node = nodeOf(content, game.dialogue);
    game.dialogue.line++;
    if (game.dialogue.line < node.lines.length || node.choices?.length) return;
    const branch = node.branches?.find((option) => test(content, game, option.when));
    leaveNode(content, game, branch ? branch.next : node.next);
  };
}

export function planChoose(content, game, { choiceId }) {
  if (!isChoosing(content, game)) return 'bad_value';
  const choice = choicesOf(content, game).find((option) => option.id === choiceId);
  if (!choice) return 'not_found';
  return () => {
    applyEffects(content, game, choice.effects, causeOf(game.dialogue));
    leaveNode(content, game, choice.next);
  };
}

/** @returns {import('../core/types.js').DialogueView|null} */
export function dialogueView(content, game) {
  if (!game.dialogue) return null;
  const { sceneId, line, background, music } = game.dialogue;
  const node = nodeOf(content, game.dialogue);
  const fill = (text) => text.replaceAll('{leader}', game.leaderName);
  const shown = node.lines[Math.min(line, node.lines.length - 1)];
  const choices = isChoosing(content, game)
    ? choicesOf(content, game).map(({ id, text }) => ({ id, text: fill(text) }))
    : [];
  const view = { sceneId, music, line: { ...shown, text: fill(shown.text) }, choices };
  if (background !== null) view.background = background;
  return view;
}
