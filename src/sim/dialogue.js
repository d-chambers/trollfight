// Walks story scenes. The UI only draws `dialogueView`.

import { applyEffects, test } from './script.js';
import { characterUnit, emit } from './state.js';

const nodeOf = (content, dialogue) => content.story.scenes[dialogue.sceneId].nodes[dialogue.nodeId];

const causeOf = ({ squadId }) => ({ ...(squadId && { squadId }), from: { cause: 'talk' } });

/** What is said in a line's place: `or` takes over from a speaker who is not alive in the army. Null when nobody speaks. */
function spokenBy(game, line) {
  while (line?.or !== undefined && line.speaker !== null && !(characterUnit(game, line.speaker)?.hp > 0)) line = line.or;
  if (!line) return null;
  const { or, ...spoken } = line;
  return spoken;
}

/**
 * Finds a loaded game a place in the script as it is now, which may have lost the scene or node it was saved at. A scene is
 * played again from its start: hearing something twice is better than missing a choice. Scenes that are gone are passed over.
 */
export function repairDialogue(content, game) {
  const { scenes } = content.story;
  const { dialogue } = game;
  game.dialogueQueue = game.dialogueQueue.filter(({ sceneId }) => scenes[sceneId]);
  if (!dialogue || scenes[dialogue.sceneId]?.nodes[dialogue.nodeId]) return;
  game.dialogue = null;
  if (scenes[dialogue.sceneId]) game.dialogueQueue.unshift({ sceneId: dialogue.sceneId, squadId: dialogue.squadId });
  pumpDialogue(content, game);
}

/** Starts the next waiting scene if none is running, passing over any in which there turns out to be nothing to say. */
export function pumpDialogue(content, game) {
  while (!game.dialogue && game.dialogueQueue.length > 0) startScene(content, game);
}

function startScene(content, game) {
  const { sceneId, squadId } = game.dialogueQueue.shift();
  const scene = content.story.scenes[sceneId];
  game.dialogue = {
    sceneId,
    nodeId: scene.start,
    line: 0,
    shown: null,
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
  play(content, game);
}

/** Goes to the next line that somebody speaks, from the current one on. After the last come the choices, or the next node. */
function play(content, game) {
  const { dialogue } = game;
  const node = nodeOf(content, dialogue);
  for (; dialogue.line < node.lines.length; dialogue.line++) {
    const spoken = spokenBy(game, node.lines[dialogue.line]);
    if (!spoken) continue;
    dialogue.shown = spoken;
    return;
  }
  if (node.choices?.length) return;
  const branch = node.branches?.find((option) => test(content, game, option.when));
  leaveNode(content, game, branch ? branch.next : node.next);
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
    game.dialogue.line++;
    play(content, game);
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
  const { sceneId, line, shown: last, background, music } = game.dialogue;
  const node = nodeOf(content, game.dialogue);
  const fill = (text) => text.replaceAll('{leader}', game.leaderName);
  // While choosing, the last line spoken stays up. A save from before `shown` existed has only the script to go by.
  const shown = spokenBy(game, node.lines[line]) ?? last
    ?? node.lines.map((entry) => spokenBy(game, entry)).findLast(Boolean) ?? { speaker: null, text: '' };
  const choices = isChoosing(content, game)
    ? choicesOf(content, game).map(({ id, text }) => ({ id, text: fill(text) }))
    : [];
  const view = { sceneId, music, line: { ...shown, text: fill(shown.text) }, choices };
  if (background !== null) view.background = background;
  return view;
}
